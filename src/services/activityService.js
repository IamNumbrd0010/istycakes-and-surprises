import { addDoc, collection, doc, serverTimestamp, updateDoc, deleteDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../config/firebase.js';

/**
 * Records an immutable administrative action in Firestore `activityLogs`.
 */
export async function logActivity({ action, entityType, entityId = '', details = '' }) {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await addDoc(collection(db, 'activityLogs'), {
      actorUid: user.uid,
      actorEmail: user.email || '',
      actorName: user.displayName || user.email || 'Staff',
      action: String(action || '').slice(0, 120),
      entityType: String(entityType || '').slice(0, 80),
      entityId: String(entityId || '').slice(0, 128),
      details: String(details || '').slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    // Log silently if user lacks permission or offline without breaking primary UI flow
    console.warn('Activity log write skipped:', error?.message || error);
  }
}

/**
 * Creates an administrative notification entry.
 */
export async function createNotification({ type, title, message, referenceId = '' }) {
  try {
    await addDoc(collection(db, 'notifications'), {
      type: String(type || 'system').slice(0, 60),
      title: String(title || 'Notification').slice(0, 160),
      message: String(message || '').slice(0, 500),
      referenceId: String(referenceId || '').slice(0, 128),
      isRead: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'notifications');
  }
}

export async function markNotificationRead(notificationId, isRead = true) {
  const path = `notifications/${notificationId}`;
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { isRead });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteNotification(notificationId) {
  const path = `notifications/${notificationId}`;
  try {
    await deleteDoc(doc(db, 'notifications', notificationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
