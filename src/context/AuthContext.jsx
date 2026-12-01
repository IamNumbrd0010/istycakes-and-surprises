import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase.js';
import {
  resolveStaffAccess,
  signInStaffWithGoogle,
  signOutStaff,
  userHasPermission,
} from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [staffProfile, setStaffProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');

  const refreshProfile = useCallback(async (user) => {
    if (!user) {
      setStaffProfile(null);
      return null;
    }
    try {
      const profile = await resolveStaffAccess(user);
      setStaffProfile(profile);
      setAuthError('');
      return profile;
    } catch (err) {
      setAuthError(err?.message || 'Unable to verify staff permissions.');
      setStaffProfile(null);
      return null;
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      await refreshProfile(user);
      setAuthReady(true);
    });
    return () => unsub();
  }, [refreshProfile]);

  const signIn = useCallback(async () => {
    setAuthError('');
    try {
      const user = await signInStaffWithGoogle();
      const profile = await refreshProfile(user);
      return { user, profile };
    } catch (err) {
      setAuthError(err?.message || 'Sign-in cancelled or failed.');
      return { user: null, profile: null };
    }
  }, [refreshProfile]);

  const signOut = useCallback(async () => {
    await signOutStaff();
    setStaffProfile(null);
    setFirebaseUser(null);
  }, []);

  const hasPermission = useCallback(
    (permKey) => userHasPermission(staffProfile, permKey),
    [staffProfile]
  );

  const isAuthorizedStaff = Boolean(staffProfile && staffProfile.isActive && !staffProfile.isSuspended);
  const isOwner = Boolean(staffProfile && staffProfile.isActive && staffProfile.isOwner);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        staffProfile,
        authReady,
        authError,
        isAuthorizedStaff,
        isOwner,
        hasPermission,
        signIn,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
