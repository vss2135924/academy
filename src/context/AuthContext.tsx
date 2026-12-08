import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { VALIDATION_LIMITS } from '../lib/blueprintValidation';

export interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  organization: string;
  phone: string;
}

interface AuthContextValue {
  user: User | null;
  userProfile: UserProfileData | null;
  authReady: boolean;
  signingIn: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  saveUserDefaults: (organization: string, phone: string, displayName: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncUserProfile = useCallback(async (firebaseUser: User) => {
    if (!firebaseUser.email || !firebaseUser.emailVerified) {
      return;
    }

    const userPath = `users/${firebaseUser.uid}`;
    const userRef = doc(db, 'users', firebaseUser.uid);

    let existingSnap;
    try {
      existingSnap = await getDoc(userRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }

    const fallbackName = (firebaseUser.displayName || firebaseUser.email.split('@')[0] || 'Client')
      .trim()
      .slice(0, VALIDATION_LIMITS.displayName.maxLength);

    if (!existingSnap.exists()) {
      const newProfile = {
        uid: firebaseUser.uid,
        displayName: fallbackName,
        email: firebaseUser.email.slice(0, VALIDATION_LIMITS.email.maxLength),
        organization: '',
        phone: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(userRef, newProfile);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, userPath);
      }
      setUserProfile({
        uid: newProfile.uid,
        displayName: newProfile.displayName,
        email: newProfile.email,
        organization: '',
        phone: '',
      });
    } else {
      const data = existingSnap.data();
      setUserProfile({
        uid: firebaseUser.uid,
        displayName: typeof data.displayName === 'string' ? data.displayName : fallbackName,
        email: typeof data.email === 'string' ? data.email : firebaseUser.email,
        organization: typeof data.organization === 'string' ? data.organization : '',
        phone: typeof data.phone === 'string' ? data.phone : '',
      });
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        syncUserProfile(nextUser).catch((err) => {
          console.error('Failed to sync user profile:', err);
        });
      } else {
        setUserProfile(null);
      }
    });
    return unsubscribe;
  }, [syncUserProfile]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthError(null);
    setSigningIn(true);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      return credential.user;
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Sign-in popup was closed before completing verification. Please try again.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          'This domain is not yet authorized in Firebase Authentication settings. Please check your Firebase console.'
        );
      } else {
        setAuthError(
          error instanceof Error ? error.message : 'Unable to sign in with Google right now.'
        );
      }
      return null;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
    setUserProfile(null);
  }, []);

  const saveUserDefaults = useCallback(
    async (organization: string, phone: string, displayName: string) => {
      if (!user || !user.emailVerified) return;

      const cleanOrg = organization.trim().slice(0, VALIDATION_LIMITS.organization.maxLength);
      const cleanPhone = phone.trim().slice(0, VALIDATION_LIMITS.phone.maxLength);
      const cleanName = displayName.trim().slice(0, VALIDATION_LIMITS.displayName.maxLength);

      if (
        userProfile &&
        userProfile.organization === cleanOrg &&
        userProfile.phone === cleanPhone &&
        userProfile.displayName === cleanName
      ) {
        return;
      }

      const userPath = `users/${user.uid}`;
      const userRef = doc(db, 'users', user.uid);
      try {
        await updateDoc(userRef, {
          displayName: cleanName || userProfile?.displayName || 'Client',
          organization: cleanOrg,
          phone: cleanPhone,
          updatedAt: serverTimestamp(),
        });
        setUserProfile((prev) =>
          prev
            ? {
                ...prev,
                displayName: cleanName || prev.displayName,
                organization: cleanOrg,
                phone: cleanPhone,
              }
            : null
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    },
    [user, userProfile]
  );

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        authReady,
        signingIn,
        authError,
        clearAuthError,
        signInWithGoogle,
        signOutUser,
        saveUserDefaults,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
