import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  UserPlus, UserX, UserCheck, Pencil, Trash2, ShieldCheck, RefreshCw, Eye, EyeOff, KeyRound, Copy,
} from 'lucide-react';
import {
  StaffAccessService,
  StaffSession,
  AdminStaffRecord,
  StaffRole,
} from '@/services/staffAccessService';
import { PasswordPolicyChecklist } from '@/components/PasswordPolicyChecklist';
import { getPasswordPolicyError } from '@/utils/passwordPolicy';
import { normalizeRole } from '@/utils/rbac';
import { logger } from '@/utils/logger';

const ROLES: StaffRole[] = ['consultant', 'supervisor', 'admin'];

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-red-100 text-red-700 border-red-200',
  supervisor: 'bg-violet-100 text-violet-700 border-violet-200',
  consultant: 'bg-teal-100 text-teal-700 border-teal-200',
};

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`bg-gray-100 animate-pulse rounded ${className}`} />;
}

interface FormState {
  username: string;
  email: string;
  password: string;
  role: StaffRole;
  autoGeneratePassword: boolean;
}

const BLANK: FormState = {
  username: '',
  email: '',
  password: '',
  role: 'consultant',
  autoGeneratePassword: true,
};

interface FallbackCredentials {
  email: string;
  password: string;
  title: string;
}

interface AdminManagementPageProps {
  session: StaffSession;
}

export function AdminManagementPage({ session }: AdminManagementPageProps) {
  const [staff, setStaff] = useState<AdminStaffRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AdminStaffRecord | null>(null);
  const [toggleActiveTarget, setToggleActiveTarget] = useState<AdminStaffRecord | null>(null);
  const [hardDeleteTarget, setHardDeleteTarget] = useState<AdminStaffRecord | null>(null);
  const [resetTarget, setResetTarget] = useState<AdminStaffRecord | null>(null);
  const [fallbackCredentials, setFallbackCredentials] = useState<FallbackCredentials | null>(null);

  const [form, setForm] = useState<FormState>(BLANK);
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await StaffAccessService.adminListStaff(session.accessToken);
      setStaff(list);
    } catch (e: any) {
      logger.error('admin management load', e);
      setError(e?.message ?? 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  }, [session.accessToken]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => {
    setForm(BLANK);
    setShowCreatePassword(false);
    setFormError(null);
    setAddOpen(true);
  };
  const openEdit = (s: AdminStaffRecord) => {
    setForm({
      username: s.username,
      email: s.email,
      password: '',
      role: normalizeRole(s.role),
      autoGeneratePassword: false,
    });
    setShowEditPassword(false);
    setFormError(null);
    setEditTarget(s);
  };

  const handleSaveAdd = async () => {
    const username = form.username.trim();
    const email = form.email.trim();
    if (!username || !email) {
      setFormError('Username and email are required.');
      return;
    }

    if (!form.autoGeneratePassword) {
      if (!form.password) {
        setFormError('Password is required when auto-generation is unchecked.');
        return;
      }
      const policyErr = getPasswordPolicyError(form.password);
      if (policyErr) {
        setFormError(policyErr);
        return;
      }
    }

    setSaving(true);
    setFormError(null);
    try {
      const created = await StaffAccessService.adminCreateStaff(
        {
          username,
          email,
          role: form.role,
          send_email: true,
          require_password_change: true,
          ...(form.autoGeneratePassword ? {} : { password: form.password }),
        },
        session.accessToken,
      );
      setStaff((prev) => [created, ...prev]);
      setAddOpen(false);

      if (created.temporary_password) {
        if (created.email_sent) {
          toast.success(`Account created and credentials emailed to ${created.email}. You can also copy the temporary password below.`);
        } else {
          toast.warning('Account created, but email delivery failed. Copy the temporary password now.');
        }
        setFallbackCredentials({
          title: created.email_sent ? 'Temporary Password (Backup Copy)' : 'Temporary Password (Email Unavailable)',
          email: created.email,
          password: created.temporary_password,
        });
      } else if (created.email_sent) {
        toast.success(`Account created — login credentials emailed to ${created.email}.`);
      } else {
        toast.success(`Account created for ${created.email}.`);
      }
    } catch (e: any) {
      setFormError(e?.message ?? 'Failed to create account');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editTarget) return;
    if (!form.username.trim() || !form.email.trim()) {
      setFormError('Username and email are required.');
      return;
    }
    if (form.password) {
      const policyErr = getPasswordPolicyError(form.password);
      if (policyErr) {
        setFormError(policyErr);
        return;
      }
    }
    setSaving(true);
    setFormError(null);
    try {
      const payload: Record<string, unknown> = {
        username: form.username.trim(),
        email: form.email.trim(),
        role: form.role,
      };
      if (form.password) payload.password = form.password;
      const updated = await StaffAccessService.adminUpdateStaff(editTarget.id, payload, session.accessToken);
      setStaff((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      setEditTarget(null);
      toast.success(`Updated ${updated.username}.`);
    } catch (e: any) {
      setFormError(e?.message ?? 'Failed to update account');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async () => {
    if (!toggleActiveTarget) return;
    const target = toggleActiveTarget;
    setSaving(true);
    try {
      if (target.is_active) {
        await StaffAccessService.adminDeleteStaff(target.id, session.accessToken, false);
        setStaff((prev) => prev.map((s) => (s.id === target.id ? { ...s, is_active: false } : s)));
        toast.success(`Deactivated ${target.username}. You can reactivate this account anytime.`);
      } else {
        const updated = await StaffAccessService.adminUpdateStaff(
          target.id,
          { is_active: true },
          session.accessToken,
        );
        setStaff((prev) => prev.map((s) => (s.id === target.id ? updated : s)));
        toast.success(`Reactivated ${target.username}.`);
      }
      setToggleActiveTarget(null);
    } catch (e: any) {
      toast.error(e?.message ?? `Failed to ${target.is_active ? 'deactivate' : 'reactivate'} account`);
      setToggleActiveTarget(null);
    } finally {
      setSaving(false);
    }
  };

  const handleHardDelete = async () => {
    if (!hardDeleteTarget) return;
    const target = hardDeleteTarget;
    setSaving(true);
    try {
      await StaffAccessService.adminDeleteStaff(target.id, session.accessToken, true);
      setStaff((prev) => prev.filter((s) => s.id !== target.id));
      toast.success(`Permanently deleted ${target.username}. Audit trail preserved.`);
      setHardDeleteTarget(null);
    } catch (e: any) {
      toast.error(e?.message ?? 'Failed to permanently delete account');
      setHardDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async () => {
    if (!resetTarget) return;
    setSaving(true);
    try {
      const res = await StaffAccessService.resetStaffPassword(
        resetTarget.id,
        undefined,
        session.accessToken,
        true,
      );
      const targetEmail = resetTarget.email;
      setResetTarget(null);
      if (res.temporary_password) {
        if (res.notification_sent) {
          toast.success(`New random password generated and emailed to ${targetEmail}. You can also copy the temporary password below.`);
        } else {
          toast.warning('Password reset, but email delivery failed. Copy the temporary password now.');
        }
        setFallbackCredentials({
          title: res.notification_sent ? 'Reset Temporary Password (Backup Copy)' : 'Reset Temporary Password (Email Unavailable)',
          email: targetEmail,
          password: res.temporary_password,
        });
      } else if (res.notification_sent) {
        toast.success(`New random password generated and emailed to ${targetEmail}.`);
      }
    } catch (e: any) {
      toast.error(e?.message ?? 'Failed to reset password');
      setResetTarget(null);
    } finally {
      setSaving(false);
    }
  };

  const copyFallbackPassword = async () => {
    if (!fallbackCredentials) return;
    try {
      await navigator.clipboard.writeText(fallbackCredentials.password);
      toast.success('Temporary password copied to clipboard.');
    } catch {
      toast.error('Copy failed. Please copy the password manually.');
    }
  };

  const isSelf = (s: AdminStaffRecord) => s.id === session.staffId;

  return (
    <div className="min-h-screen bg-gray-50/50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Accounts</h1>
              <p className="text-sm text-gray-500 mt-0.5">Manage staff access, roles and credentials</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={load} className="gap-1.5 text-xs">
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </Button>
              <Button size="sm" onClick={openAdd} className="gap-1.5 text-xs bg-[#BE322D] hover:bg-[#a02a25] text-white">
                <UserPlus className="w-3.5 h-3.5" /> Add Account
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Table */}
        <Card className="border-[#E8ECFF] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-[#E8ECFF]">
                  <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Account</th>
                  <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Role</th>
                  <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Last Login</th>
                  <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Created</th>
                  <th className="text-right text-xs font-medium text-gray-500 px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-[#E8ECFF]">
                      {Array.from({ length: 6 }).map((__, j) => (
                        <td key={j} className="px-4 py-3"><Skeleton className="h-3 w-full" /></td>
                      ))}
                    </tr>
                  ))
                ) : error ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-red-500">{error}</td></tr>
                ) : staff.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-400">No accounts found</td></tr>
                ) : staff.map((s) => (
                  <tr key={s.id} className="border-b border-[#E8ECFF] hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#FFF1F1] flex items-center justify-center flex-shrink-0">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#BE322D]" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-900">
                            {s.username}
                            {isSelf(s) && <span className="ml-1.5 text-[10px] text-gray-400">(you)</span>}
                          </p>
                          <p className="text-xs text-gray-400">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`text-[10px] capitalize ${ROLE_COLORS[normalizeRole(s.role)] ?? ROLE_COLORS.consultant}`}>
                        {normalizeRole(s.role).replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {s.is_active ? (
                        <Badge className="text-[10px] bg-green-100 text-green-700 border-green-200">Active</Badge>
                      ) : (
                        <Badge className="text-[10px] bg-gray-100 text-gray-500 border-gray-200">Inactive</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {s.last_login_at ? new Date(s.last_login_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {new Date(s.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title="Edit account"
                          onClick={() => openEdit(s)}
                        >
                          <Pencil className="w-3.5 h-3.5 text-gray-500" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title="Reset & email temporary password"
                          disabled={isSelf(s)}
                          onClick={() => !isSelf(s) && setResetTarget(s)}
                        >
                          <KeyRound className={`w-3.5 h-3.5 ${isSelf(s) ? 'text-gray-300' : 'text-amber-600'}`} />
                        </Button>
                        {s.is_active ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            title="Deactivate account"
                            disabled={isSelf(s)}
                            onClick={() => !isSelf(s) && setToggleActiveTarget(s)}
                          >
                            <UserX className={`w-3.5 h-3.5 ${isSelf(s) ? 'text-gray-300' : 'text-amber-600'}`} />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            title="Reactivate account"
                            onClick={() => setToggleActiveTarget(s)}
                          >
                            <UserCheck className="w-3.5 h-3.5 text-green-600" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title="Permanently delete account"
                          disabled={isSelf(s)}
                          onClick={() => !isSelf(s) && setHardDeleteTarget(s)}
                        >
                          <Trash2 className={`w-3.5 h-3.5 ${isSelf(s) ? 'text-gray-300' : 'text-red-500'}`} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!loading && staff.length > 0 && (
            <div className="px-4 py-3 border-t border-[#E8ECFF] text-xs text-gray-400">
              {staff.length} account{staff.length !== 1 ? 's' : ''}
            </div>
          )}
        </Card>
      </div>

      {/* Add Dialog */}
      <Dialog open={addOpen} onOpenChange={(o) => { if (!saving) setAddOpen(o); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Admin Account</DialogTitle>
          </DialogHeader>
          <StaffForm
            form={form}
            setForm={setForm}
            isCreate
            formError={formError}
            showPassword={showCreatePassword}
            onTogglePassword={() => setShowCreatePassword((v) => !v)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleSaveAdd} disabled={saving} className="bg-[#BE322D] hover:bg-[#a02a25] text-white">
              {saving ? 'Creating…' : 'Create & Email Credentials'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editTarget} onOpenChange={(o) => { if (!saving && !o) setEditTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Account — {editTarget?.username}</DialogTitle>
          </DialogHeader>
          <StaffForm form={form} setForm={setForm} isCreate={false} formError={formError} />
          <div className="px-1 space-y-2">
            <label className="block text-xs font-medium text-gray-700">
              New Password <span className="text-gray-400 font-normal">(leave blank to keep current)</span>
            </label>
            <div className="relative">
              <input
                type={showEditPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="••••••••"
                className="w-full border border-gray-200 rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#BE322D]/30"
              />
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowEditPassword((v) => !v)}
                aria-label={showEditPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-1 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                tabIndex={-1}
              >
                {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {form.password.length > 0 && <PasswordPolicyChecklist password={form.password} />}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTarget(null)} disabled={saving}>Cancel</Button>
            <Button onClick={handleSaveEdit} disabled={saving} className="bg-[#BE322D] hover:bg-[#a02a25] text-white">
              {saving ? 'Saving…' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password Confirm */}
      <AlertDialog open={!!resetTarget} onOpenChange={(o) => { if (!saving && !o) setResetTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset password for {resetTarget?.username}?</AlertDialogTitle>
            <AlertDialogDescription>
              A new random strong temporary password will be generated and emailed to <strong>{resetTarget?.email}</strong>. They will be required to change it on their next login.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleResetPassword} disabled={saving} className="bg-[#BE322D] hover:bg-[#a02a25]">
              {saving ? 'Resetting…' : 'Reset & Email Password'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Fallback One-Time Password Dialog (if email fails) */}
      <Dialog open={!!fallbackCredentials} onOpenChange={(o) => { if (!o) setFallbackCredentials(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{fallbackCredentials?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm text-gray-600">
            <p>
              Email delivery was not completed for <strong>{fallbackCredentials?.email}</strong>. Copy this one-time temporary password and share it securely — it will not be shown again:
            </p>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5">
              <code className="font-mono text-sm text-gray-900 break-all">
                {fallbackCredentials?.password}
              </code>
              <Button type="button" variant="outline" size="sm" onClick={() => void copyFallbackPassword()}>
                <Copy className="w-3.5 h-3.5 mr-1" /> Copy
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setFallbackCredentials(null)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deactivate / Reactivate Confirm */}
      <AlertDialog open={!!toggleActiveTarget} onOpenChange={(o) => { if (!saving && !o) setToggleActiveTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {toggleActiveTarget?.is_active ? 'Deactivate account?' : 'Reactivate account?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {toggleActiveTarget?.is_active ? (
                <>
                  This will deactivate <strong>{toggleActiveTarget?.username}</strong> ({toggleActiveTarget?.email}). They will no longer be able to sign in, and you can reactivate the account anytime.
                </>
              ) : (
                <>
                  This will reactivate <strong>{toggleActiveTarget?.username}</strong> ({toggleActiveTarget?.email}) so they can sign in again with their existing credentials.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleToggleActive}
              disabled={saving}
              className={
                toggleActiveTarget?.is_active
                  ? 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-600'
                  : 'bg-green-600 hover:bg-green-700 focus:ring-green-600'
              }
            >
              {saving
                ? (toggleActiveTarget?.is_active ? 'Deactivating…' : 'Reactivating…')
                : (toggleActiveTarget?.is_active ? 'Deactivate' : 'Reactivate')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Hard Delete Confirm */}
      <AlertDialog open={!!hardDeleteTarget} onOpenChange={(o) => { if (!saving && !o) setHardDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Permanently delete account?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove <strong>{hardDeleteTarget?.username}</strong> ({hardDeleteTarget?.email}) from the database. This action cannot be undone. All activity and deletion records will remain preserved in the audit trail.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleHardDelete}
              disabled={saving}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              {saving ? 'Deleting…' : 'Delete Permanently'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StaffForm({
  form, setForm, isCreate, formError, showPassword = false, onTogglePassword,
}: {
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  isCreate: boolean;
  formError: string | null;
  showPassword?: boolean;
  onTogglePassword?: () => void;
}) {
  return (
    <div className="space-y-3 py-1">
      {formError && (
        <p className="text-xs text-red-500 bg-red-50 border border-red-200 rounded px-3 py-2">{formError}</p>
      )}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Username</label>
        <input
          type="text"
          value={form.username}
          onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
          placeholder="johndoe"
          className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#BE322D]/30"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          placeholder="john@example.com"
          className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#BE322D]/30"
        />
      </div>
      {isCreate && (
        <div className="space-y-2.5">
          <label className="flex items-start gap-2 rounded-lg border border-gray-200 bg-gray-50 p-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.autoGeneratePassword}
              onChange={(e) => setForm((f) => ({ ...f, autoGeneratePassword: e.target.checked, password: '' }))}
              className="mt-0.5 accent-[#BE322D]"
            />
            <span className="text-xs text-gray-700 leading-snug">
              <strong>Auto-generate random password &amp; send by email</strong>
              <span className="block text-gray-500 mt-0.5">
                Staff will receive a temporary password by email and must change it on first login.
              </span>
            </span>
          </label>

          {!form.autoGeneratePassword && (
            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-700">
                Initial Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="Strong password (min. 8 chars)"
                  className="w-full border border-gray-200 rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#BE322D]/30"
                />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={onTogglePassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-1 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <PasswordPolicyChecklist password={form.password} />
            </div>
          )}
        </div>
      )}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Role</label>
        <select
          value={form.role}
          onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as StaffRole }))}
          className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#BE322D]/30 bg-white"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
