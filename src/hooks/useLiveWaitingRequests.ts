import { useEffect, useMemo, useState } from 'react';
import { StaffAccessService } from '@/services/staffAccessService';
import { SupportRequestListItem } from '@/services/supportRequestService';
import { logger } from '@/utils/logger';

const POLL_INTERVAL_MS = 10000;
const CACHE_TTL_MS = 5000;

interface LiveTakeoverTargets {
  convIds: Set<string>;
  sessions: Set<string>;
}

const targetsCache = new Map<string, { data: LiveTakeoverTargets; ts: number }>();
const inFlightRequests = new Map<string, Promise<LiveTakeoverTargets>>();

async function fetchLiveTakeoverTargets(accessToken: string): Promise<LiveTakeoverTargets> {
  const cached = targetsCache.get(accessToken);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }

  const existing = inFlightRequests.get(accessToken);
  if (existing) {
    return existing;
  }

  const promise = StaffAccessService.listConversations(
    { page: 1, page_size: 100, is_escalated: true, is_human_takeover: false },
    accessToken,
  )
    .then((response) => {
      const waitingConvs = (response.conversations ?? []).filter(
        (conversation) => conversation.is_escalated && !conversation.is_human_takeover,
      );
      const data: LiveTakeoverTargets = {
        convIds: new Set(waitingConvs.map((conversation) => conversation.id).filter(Boolean)),
        sessions: new Set(waitingConvs.map((conversation) => conversation.session_id).filter(Boolean)),
      };
      targetsCache.set(accessToken, { data, ts: Date.now() });
      return data;
    })
    .finally(() => {
      inFlightRequests.delete(accessToken);
    });

  inFlightRequests.set(accessToken, promise);
  return promise;
}

/**
 * Conversation and session ids of conversations that are escalated and still waiting for a human.
 * Fails closed: if the poll fails, nothing is considered live.
 */
function useLiveTakeoverTargets(accessToken?: string): LiveTakeoverTargets {
  const [targets, setTargets] = useState<LiveTakeoverTargets>({
    convIds: new Set(),
    sessions: new Set(),
  });

  useEffect(() => {
    if (!accessToken) {
      setTargets({ convIds: new Set(), sessions: new Set() });
      return;
    }

    let isMounted = true;

    const load = async () => {
      if (document.hidden) return;
      try {
        const nextTargets = await fetchLiveTakeoverTargets(accessToken);
        if (!isMounted) return;
        setTargets(nextTargets);
      } catch (error) {
        if (!isMounted) return;
        setTargets({ convIds: new Set(), sessions: new Set() });
        logger.error('Failed to poll conversations awaiting takeover', error);
      }
    };

    void load();
    const interval = setInterval(() => {
      void load();
    }, POLL_INTERVAL_MS);

    const onVisibilityChange = () => {
      if (!document.hidden) void load();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      isMounted = false;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [accessToken]);

  return targets;
}

/**
 * Waiting support requests that still have a live escalated conversation, once per session/conversation.
 *
 * Support-request rows can stay in `waiting` after their conversation ended, so the raw queue
 * drifts away from the conversation log. Callers should keep feeding the raw queue to
 * useQueueNotifications: alerts fire on arrival, while this list only drives what is displayed.
 */
export function useLiveWaitingRequests(
  requests: SupportRequestListItem[],
  accessToken?: string,
): SupportRequestListItem[] {
  const liveTargets = useLiveTakeoverTargets(accessToken);

  return useMemo(() => {
    const seenKeys = new Set<string>();

    return requests.filter((request) => {
      if (request.status !== 'waiting') return false;
      const hasLiveConversation =
        (Boolean(request.conversation_id) && liveTargets.convIds.has(request.conversation_id!)) ||
        (Boolean(request.session_id) && liveTargets.sessions.has(request.session_id!));
      if (!hasLiveConversation) return false;
      const dedupeKey = request.conversation_id || request.session_id;
      if (!dedupeKey || seenKeys.has(dedupeKey)) return false;
      seenKeys.add(dedupeKey);
      return true;
    });
  }, [requests, liveTargets]);
}
