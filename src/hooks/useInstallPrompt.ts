import { useState, useEffect } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const useInstallPrompt = () => {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Check localStorage for previous dismissal
    try {
      const wasDismissed = localStorage.getItem('pwa_install_dismissed') === 'true';
      setIsDismissed(wasDismissed);
    } catch {
      setIsDismissed(false);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent the mini-infobar from appearing
      e.preventDefault();
      const event = e as BeforeInstallPromptEvent;
      setInstallPrompt(event);
      setIsInstallable(true);
    };

    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setIsInstallable(false);
      try { localStorage.removeItem('pwa_install_dismissed'); } catch {}
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) {
      console.warn('[PWA] Install attempted but no prompt available');
      return;
    }

    try {
      console.log('[PWA] Prompting user to install...');
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      
      if (outcome === 'accepted') {
        setInstallPrompt(null);
        setIsInstallable(false);
        try { localStorage.removeItem('pwa_install_dismissed'); } catch {}
      }
    } catch (error) {
      console.error('[PWA] Installation failed:', error);
    }
  };

  const handleDismiss = () => {
    setIsDismissed(true);
    try { localStorage.setItem('pwa_install_dismissed', 'true'); } catch {}
    setInstallPrompt(null);
  };

  const resetDismissal = () => {
    setIsDismissed(false);
    try { localStorage.removeItem('pwa_install_dismissed'); } catch {}
  };

  return {
    installPrompt,
    isInstallable: isInstallable && !isDismissed,
    handleInstall,
    handleDismiss,
    resetDismissal,
  };
};
