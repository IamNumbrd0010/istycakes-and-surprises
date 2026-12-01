import { signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../config/firebase.js';
import { ALL_PERMISSION_KEYS } from '../config/navigationConfig.js';
import { DEFAULT_STORE_CONFIG } from '../config/storeConfig.js';

/**
 * Signs in a staff member or owner using Google popup authentication.
 */
export async function signInStaffWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

/**
 * Signs out the current Firebase Auth user.
 */
export async function signOutStaff() {
  await signOut(auth);
}

/**
 * Resolves the staff profile & permissions for a signed-in Firebase user.
 * - If user matches the bootstrap owner email (verified), ensures an Owner record exists.
 * - Otherwise checks `staff/{uid}` or claims an active `staffInvites/{emailLower}` document.
 */
export async function resolveStaffAccess(user) {
  if (!user || !user.emailVerified) {
    return null;
  }

  const emailLower = (user.email || '').toLowerCase();
  const isBootstrapOwner = emailLower === DEFAULT_STORE_CONFIG.ownerEmail.toLowerCase();
  const staffRef = doc(db, 'staff', user.uid);

  try {
    const staffSnap = await getDoc(staffRef);
    if (staffSnap.exists()) {
      const data = staffSnap.data();
      if (isBootstrapOwner && (!data.isOwner || !data.isActive)) {
        const ownerPayload = {
          ...data,
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || data.displayName || 'Store Owner',
          roleId: 'owner',
          roleName: 'Owner / Super Admin',
          permissions: ALL_PERMISSION_KEYS,
          isOwner: true,
          isActive: true,
          updatedAt: serverTimestamp(),
        };
        await setDoc(staffRef, ownerPayload, { merge: true });
        return { id: user.uid, ...ownerPayload };
      }
      return { id: staffSnap.id, ...data };
    }

    if (isBootstrapOwner) {
      const newOwner = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || 'Store Owner',
        roleId: 'owner',
        roleName: 'Owner / Super Admin',
        permissions: ALL_PERMISSION_KEYS,
        isOwner: true,
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(staffRef, newOwner);
      return { id: user.uid, ...newOwner };
    }

    // Check if an admin invited this email address
    const inviteRef = doc(db, 'staffInvites', emailLower);
    const inviteSnap = await getDoc(inviteRef);
    if (inviteSnap.exists()) {
      const invite = inviteSnap.data();
      if (!invite.isActive) {
        return { isSuspended: true, email: user.email };
      }
      const claimedStaff = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || invite.displayName || user.email,
        roleId: invite.roleId,
        roleName: invite.roleName,
        permissions: invite.permissions || [],
        isOwner: false,
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(staffRef, claimedStaff);
      return { id: user.uid, ...claimedStaff };
    }

    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `staff/${user.uid}`);
    return null;
  }
}

export function userHasPermission(staffProfile, permissionKey) {
  if (!staffProfile || !staffProfile.isActive) return false;
  if (staffProfile.isOwner) return true;
  return Array.isArray(staffProfile.permissions) && staffProfile.permissions.includes(permissionKey);
}
