import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../config/firebase.js';
import { DEFAULT_ROLES } from '../config/navigationConfig.js';
import { slugify } from '../utils/formatters.js';
import { logActivity } from './activityService.js';

export async function fetchStaffMembers() {
  try {
    const snap = await getDocs(collection(db, 'staff'));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'staff');
    return [];
  }
}

export async function fetchStaffInvites() {
  try {
    const snap = await getDocs(collection(db, 'staffInvites'));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'staffInvites');
    return [];
  }
}

export async function fetchRoles() {
  try {
    const snap = await getDocs(collection(db, 'roles'));
    if (snap.empty) {
      return DEFAULT_ROLES;
    }
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'roles');
    return DEFAULT_ROLES;
  }
}

export async function seedDefaultRoles() {
  try {
    for (const role of DEFAULT_ROLES) {
      await setDoc(doc(db, 'roles', role.id), {
        name: role.name,
        description: role.description,
        permissions: role.permissions,
        isSystem: role.isSystem,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'roles');
  }
}

export async function saveRole(roleData, existingId = null) {
  const id = existingId || slugify(roleData.name);
  try {
    const payload = {
      name: String(roleData.name || '').trim().slice(0, 80),
      description: String(roleData.description || '').slice(0, 300),
      permissions: Array.isArray(roleData.permissions) ? roleData.permissions : [],
      isSystem: Boolean(roleData.isSystem ?? false),
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(doc(db, 'roles', id), payload);
    } else {
      await setDoc(doc(db, 'roles', id), { ...payload, createdAt: serverTimestamp() });
    }
    await logActivity({
      action: existingId ? 'Updated role' : 'Created custom role',
      entityType: 'role',
      entityId: id,
      details: payload.name,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `roles/${id}`);
    return null;
  }
}

export async function deleteRole(roleId, roleName = '') {
  try {
    await deleteDoc(doc(db, 'roles', roleId));
    await logActivity({ action: 'Deleted custom role', entityType: 'role', entityId: roleId, details: roleName });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `roles/${roleId}`);
  }
}

export async function inviteOrUpdateStaffInvite({ email, displayName, roleId, roleName, permissions, isActive = true, createdBy = '' }) {
  const emailLower = String(email || '').trim().toLowerCase();
  if (!emailLower) throw new Error('Staff email is required.');

  try {
    await setDoc(
      doc(db, 'staffInvites', emailLower),
      {
        email: emailLower,
        displayName: String(displayName || emailLower).trim().slice(0, 120),
        roleId,
        roleName,
        permissions: Array.isArray(permissions) ? permissions : [],
        isActive: Boolean(isActive),
        createdBy: String(createdBy || '').slice(0, 128),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    await logActivity({
      action: 'Saved staff invite',
      entityType: 'staffInvite',
      entityId: emailLower,
      details: `Role: ${roleName}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `staffInvites/${emailLower}`);
  }
}

export async function updateActiveStaffMember(staffId, updates) {
  try {
    await updateDoc(doc(db, 'staff', staffId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    await logActivity({
      action: updates.isActive === false ? 'Suspended staff member' : 'Updated staff permissions',
      entityType: 'staff',
      entityId: staffId,
      details: updates.roleName || '',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `staff/${staffId}`);
  }
}

export async function revokeStaffMember(staffId, emailLower = '') {
  try {
    await deleteDoc(doc(db, 'staff', staffId));
    if (emailLower) {
      await deleteDoc(doc(db, 'staffInvites', emailLower.toLowerCase())).catch(() => {});
    }
    await logActivity({ action: 'Revoked staff access', entityType: 'staff', entityId: staffId, details: emailLower });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `staff/${staffId}`);
  }
}

export async function revokeStaffInvite(emailLower) {
  try {
    await deleteDoc(doc(db, 'staffInvites', emailLower.toLowerCase()));
    await logActivity({ action: 'Deleted staff invite', entityType: 'staffInvite', entityId: emailLower });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `staffInvites/${emailLower}`);
  }
}
