import React, { useState } from 'react';
import {
  CheckSquare,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { DEFAULT_ROLES, PERMISSIONS } from '../../config/navigationConfig.js';
import {
  deleteRole,
  inviteOrUpdateStaffInvite,
  revokeStaffInvite,
  revokeStaffMember,
  saveRole,
  seedDefaultRoles,
  updateActiveStaffMember,
} from '../../services/staffService.js';
import { ConfirmModal, SectionHeader } from '../components/AdminUi.jsx';

export function AdminStaff({
  staffMembers = [],
  staffInvites = [],
  roles = DEFAULT_ROLES,
  currentStaff,
  isOwner,
  hasPermission,
  onShowToast,
  onRefresh,
}) {
  const [subTab, setSubTab] = useState('staff');
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    email: '',
    displayName: '',
    roleId: 'manager',
    customPermissions: [],
  });

  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState(null);
  const [roleForm, setRoleForm] = useState({ name: '', description: '', permissions: [] });

  const [editingStaff, setEditingStaff] = useState(null);
  const [confirmRevoke, setConfirmRevoke] = useState(null);
  const [saving, setSaving] = useState(false);

  const canManagePerms = isOwner || hasPermission('manage_permissions');

  const permissionGroups = PERMISSIONS.reduce((acc, p) => {
    if (!acc[p.group]) acc[p.group] = [];
    acc[p.group].push(p);
    return acc;
  }, {});

  const handleOpenInvite = () => {
    const defaultRole = roles.find((r) => r.id === 'order-manager') || roles[0];
    setInviteForm({
      email: '',
      displayName: '',
      roleId: defaultRole?.id || 'order-manager',
      customPermissions: defaultRole?.permissions || [],
    });
    setInviteModalOpen(true);
  };

  const handleRoleSelectInInvite = (roleId) => {
    const matched = roles.find((r) => r.id === roleId);
    setInviteForm((prev) => ({
      ...prev,
      roleId,
      customPermissions: matched?.permissions || [],
    }));
  };

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    const selectedRole = roles.find((r) => r.id === inviteForm.roleId);
    if ((selectedRole?.id === 'owner' || inviteForm.customPermissions.includes('manage_permissions')) && !isOwner) {
      onShowToast?.('Only the Owner can assign Owner or manage_permissions privileges.');
      return;
    }
    setSaving(true);
    try {
      await inviteOrUpdateStaffInvite({
        email: inviteForm.email,
        displayName: inviteForm.displayName,
        roleId: selectedRole?.id || inviteForm.roleId,
        roleName: selectedRole?.name || inviteForm.roleId,
        permissions: inviteForm.customPermissions,
        isActive: true,
        createdBy: currentStaff?.email || '',
      });
      onShowToast?.(`Staff invite saved for ${inviteForm.email.toLowerCase()}.`);
      setInviteModalOpen(false);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save invite.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSuspend = async (member) => {
    if (member.isOwner) {
      onShowToast?.('Owner account cannot be suspended.');
      return;
    }
    try {
      const nextActive = !(member.isActive !== false && !member.isSuspended);
      await updateActiveStaffMember(member.id, {
        isActive: nextActive,
        isSuspended: !nextActive,
      });
      onShowToast?.(`${member.displayName || member.email} ${nextActive ? 'reactivated' : 'suspended'}.`);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to update staff status.');
    }
  };

  const handleSaveStaffPermissions = async () => {
    if (!editingStaff) return;
    if ((editingStaff.roleId === 'owner' || editingStaff.permissions?.includes('manage_permissions')) && !isOwner) {
      onShowToast?.('Only the Owner can grant Owner or manage_permissions.');
      return;
    }
    setSaving(true);
    try {
      await updateActiveStaffMember(editingStaff.id, {
        roleId: editingStaff.roleId,
        roleName: editingStaff.roleName,
        permissions: editingStaff.permissions,
      });
      onShowToast?.(`Updated permissions for ${editingStaff.displayName || editingStaff.email}.`);
      setEditingStaff(null);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to update permissions.');
    } finally {
      setSaving(false);
    }
  };

  const handleRevokeConfirmed = async () => {
    if (!confirmRevoke) return;
    setSaving(true);
    try {
      if (confirmRevoke.type === 'member') {
        await revokeStaffMember(confirmRevoke.item.id, confirmRevoke.item.email);
      } else {
        await revokeStaffInvite(confirmRevoke.item.id);
      }
      onShowToast?.('Access revoked.');
      setConfirmRevoke(null);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to revoke access.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenRoleModal = (role = null) => {
    if (role) {
      setEditingRoleId(role.id);
      setRoleForm({
        name: role.name || '',
        description: role.description || '',
        permissions: Array.isArray(role.permissions) ? role.permissions : [],
      });
    } else {
      setEditingRoleId(null);
      setRoleForm({ name: '', description: '', permissions: ['view_dashboard'] });
    }
    setRoleModalOpen(true);
  };

  const handleSaveRole = async (e) => {
    e.preventDefault();
    if (roleForm.permissions.includes('manage_permissions') && !isOwner) {
      onShowToast?.('Only the Owner can include manage_permissions in a role.');
      return;
    }
    setSaving(true);
    try {
      await saveRole(roleForm, editingRoleId);
      onShowToast?.(`Role "${roleForm.name}" saved.`);
      setRoleModalOpen(false);
      onRefresh?.();
    } catch (err) {
      onShowToast?.(err?.message || 'Unable to save role.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Staff Accounts, Roles & Permissions"
        subtitle="Manage team access via Google Sign-In invites, custom RBAC roles, 24 granular permissions, and account suspension."
        actions={
          <button
            type="button"
            onClick={handleOpenInvite}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white text-xs font-semibold"
          >
            <UserPlus className="w-4 h-4" />
            Invite Staff Member
          </button>
        }
      />

      {/* Sub Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          ['staff', `Active Staff (${staffMembers.length})`],
          ['invites', `Pending Invites (${staffInvites.length})`],
          ['roles', `Roles & Permissions (${roles.length})`],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
              subTab === id ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Active Staff Table */}
      {subTab === 'staff' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden text-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Staff Member</th>
                  <th className="py-3 px-4 font-semibold">Assigned Role</th>
                  <th className="py-3 px-4 font-semibold">Permissions</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staffMembers.map((m) => {
                  const active = m.isActive !== false && !m.isSuspended;
                  return (
                    <tr key={m.id}>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">{m.displayName || m.email}</p>
                        <p className="text-[11px] text-slate-500">{m.email}</p>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">{m.roleName || m.roleId}</td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {m.isOwner ? 'Full Owner Access' : `${(m.permissions || []).length} permission(s)`}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {active ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {!m.isOwner && (
                          <div className="inline-flex items-center gap-1.5">
                            {canManagePerms && (
                              <button
                                type="button"
                                onClick={() => setEditingStaff({ ...m })}
                                className="px-2.5 py-1 rounded-lg border border-slate-200 font-semibold hover:bg-slate-50"
                              >
                                Permissions
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleToggleSuspend(m)}
                              className="px-2.5 py-1 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 font-semibold"
                            >
                              {active ? 'Suspend' : 'Reactivate'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRevoke({ type: 'member', item: m })}
                              className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                              title="Revoke Staff Access"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pending Invites */}
      {subTab === 'invites' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs">
          {staffInvites.length === 0 ? (
            <p className="text-slate-500 text-center py-6">
              No pending invites. Click &ldquo;Invite Staff Member&rdquo; to pre-authorize a team member&apos;s Google email.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {staffInvites.map((inv) => (
                <div key={inv.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-900">{inv.displayName || inv.email}</p>
                    <p className="text-[11px] text-slate-500">
                      {inv.email} • Role: <strong>{inv.roleName}</strong> • {(inv.permissions || []).length} permissions
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmRevoke({ type: 'invite', item: inv })}
                    className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 font-semibold hover:bg-red-50"
                  >
                    Revoke Invite
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Roles & Permissions */}
      {subTab === 'roles' && (
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <p className="text-slate-600">Customize role permission bundles enforced across both the Admin UI and Firestore Rules.</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await seedDefaultRoles();
                  onShowToast?.('Default system roles synced to Firestore.');
                  onRefresh?.();
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold"
              >
                Sync Default Roles
              </button>
              {canManagePerms && (
                <button
                  type="button"
                  onClick={() => handleOpenRoleModal(null)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 text-white font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> New Custom Role
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roles.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#944552]" />
                      {r.name}
                    </h3>
                    <p className="text-slate-500 mt-1">{r.description}</p>
                  </div>
                  {canManagePerms && r.id !== 'owner' && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenRoleModal(r)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 font-semibold"
                      >
                        Edit
                      </button>
                      {!r.isSystem && (
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteRole(r.id, r.name);
                            onShowToast?.(`Role "${r.name}" deleted.`);
                            onRefresh?.();
                          }}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-100">
                  {(r.permissions || []).map((perm) => (
                    <span key={perm} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium">
                      {perm}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Invite Modal */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleInviteSubmit} className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">Invite Staff Member (Google Sign-In)</h3>
              <button type="button" onClick={() => setInviteModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Google Email Address *</label>
                <input
                  required
                  type="email"
                  value={inviteForm.email}
                  onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                  placeholder="staff@gmail.com"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Display Name</label>
                <input
                  type="text"
                  value={inviteForm.displayName}
                  onChange={(e) => setInviteForm({ ...inviteForm, displayName: e.target.value })}
                  placeholder="e.g. Amina Yusuf"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Role Template</label>
              <select
                value={inviteForm.roleId}
                onChange={(e) => handleRoleSelectInInvite(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
              >
                {roles
                  .filter((r) => isOwner || r.id !== 'owner')
                  .map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
              </select>
            </div>

            <div className="space-y-2">
              <p className="font-bold text-slate-700 flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-[#944552]" />
                Granular Permissions ({inviteForm.customPermissions.length} selected)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto p-3 rounded-xl border border-slate-200 bg-slate-50">
                {Object.entries(permissionGroups).map(([group, perms]) => (
                  <div key={group} className="space-y-1">
                    <p className="text-[10px] font-bold uppercase text-slate-500">{group}</p>
                    {perms.map((p) => {
                      const disabled = p.key === 'manage_permissions' && !isOwner;
                      const checked = inviteForm.customPermissions.includes(p.key);
                      return (
                        <label key={p.key} className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={disabled}
                            checked={checked}
                            onChange={(e) => {
                              const next = e.target.checked
                                ? [...inviteForm.customPermissions, p.key]
                                : inviteForm.customPermissions.filter((k) => k !== p.key);
                              setInviteForm({ ...inviteForm, customPermissions: next });
                            }}
                          />
                          <span className={disabled ? 'opacity-40' : ''}>{p.label}</span>
                        </label>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setInviteModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white font-semibold">
                {saving ? 'Saving...' : 'Send Staff Authorization'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Active Staff Permissions Modal */}
      {editingStaff && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">Edit Permissions — {editingStaff.displayName || editingStaff.email}</h3>
              <button type="button" onClick={() => setEditingStaff(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Role</label>
              <select
                value={editingStaff.roleId}
                onChange={(e) => {
                  const matched = roles.find((r) => r.id === e.target.value);
                  setEditingStaff((prev) => ({
                    ...prev,
                    roleId: e.target.value,
                    roleName: matched?.name || e.target.value,
                    permissions: matched?.permissions || prev.permissions,
                  }));
                }}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
              >
                {roles
                  .filter((r) => isOwner || r.id !== 'owner')
                  .map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto p-3 rounded-xl border border-slate-200 bg-slate-50">
              {Object.entries(permissionGroups).map(([group, perms]) => (
                <div key={group} className="space-y-1">
                  <p className="text-[10px] font-bold uppercase text-slate-500">{group}</p>
                  {perms.map((p) => (
                    <label key={p.key} className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        disabled={p.key === 'manage_permissions' && !isOwner}
                        checked={(editingStaff.permissions || []).includes(p.key)}
                        onChange={(e) => {
                          const curr = editingStaff.permissions || [];
                          const next = e.target.checked ? [...curr, p.key] : curr.filter((k) => k !== p.key);
                          setEditingStaff({ ...editingStaff, permissions: next });
                        }}
                      />
                      <span>{p.label}</span>
                    </label>
                  ))}
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setEditingStaff(null)} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold">Cancel</button>
              <button type="button" onClick={handleSaveStaffPermissions} disabled={saving} className="px-5 py-2 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white font-semibold">
                {saving ? 'Saving...' : 'Update Staff Permissions'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Role Builder Modal */}
      {roleModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveRole} className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">{editingRoleId ? 'Edit Role' : 'Create Custom Role'}</h3>
              <button type="button" onClick={() => setRoleModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Role Name *</label>
              <input required type="text" value={roleForm.name} onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Description</label>
              <input type="text" value={roleForm.description} onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto p-3 rounded-xl border border-slate-200 bg-slate-50">
              {Object.entries(permissionGroups).map(([group, perms]) => (
                <div key={group} className="space-y-1">
                  <p className="text-[10px] font-bold uppercase text-slate-500">{group}</p>
                  {perms.map((p) => (
                    <label key={p.key} className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        disabled={p.key === 'manage_permissions' && !isOwner}
                        checked={roleForm.permissions.includes(p.key)}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...roleForm.permissions, p.key]
                            : roleForm.permissions.filter((k) => k !== p.key);
                          setRoleForm({ ...roleForm, permissions: next });
                        }}
                      />
                      <span>{p.label}</span>
                    </label>
                  ))}
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setRoleModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-[#944552] hover:bg-[#7a2e3b] text-white font-semibold">
                {saving ? 'Saving...' : 'Save Role'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmRevoke)}
        title="Revoke Staff Access?"
        message={`This immediately removes administrative access for ${confirmRevoke?.item?.email || ''}.`}
        confirmLabel="Revoke Access"
        destructive
        loading={saving}
        onConfirm={handleRevokeConfirmed}
        onCancel={() => setConfirmRevoke(null)}
      />

      {!isOwner && (
        <div className="rounded-xl bg-slate-100 border border-slate-200 p-3 text-xs text-slate-600 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-slate-500 shrink-0" />
          <span>Owner privileges are required to modify Owner-level or permission-management roles.</span>
        </div>
      )}
    </div>
  );
}
