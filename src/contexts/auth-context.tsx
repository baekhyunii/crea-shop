"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  onAuthStateChanged,
  User,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile as firebaseUpdateProfile,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { createUserProfile, getUserProfile, updateUserProfile } from "@/lib/firestore";
import type { UserProfile } from "@/types";

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ isAdmin: boolean }>;
  signUp: (email: string, password: string, displayName: string, phone?: string) => Promise<{ isAdmin: boolean }>;
  signInWithGoogle: () => Promise<{ isAdmin: boolean }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  isAdmin: false,
  loading: true,
  signIn: async () => ({ isAdmin: false }),
  signUp: async () => ({ isAdmin: false }),
  signInWithGoogle: async () => ({ isAdmin: false }),
  signOut: async () => {},
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (uid: string): Promise<boolean> => {
    try {
      const profile = await getUserProfile(uid);
      setUserProfile(profile);
      const admin = profile?.admin === true;
      setIsAdmin(admin);
      return admin;
    } catch (error) {
      console.error("Error fetching user profile:", error);
      setIsAdmin(false);
      return false;
    }
  }, []);

  const setSessionCookie = useCallback(() => {
    document.cookie = "__session=authenticated; path=/; max-age=604800; SameSite=Lax";
  }, []);

  const clearSessionCookie = useCallback(() => {
    document.cookie = "__session=; path=/; max-age=0";
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        setSessionCookie();
        await loadProfile(firebaseUser.uid);
      } else {
        setUserProfile(null);
        setIsAdmin(false);
        clearSessionCookie();
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadProfile, setSessionCookie, clearSessionCookie]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ isAdmin: boolean }> => {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const admin = await loadProfile(cred.user.uid);
      setSessionCookie();
      return { isAdmin: admin };
    },
    [loadProfile, setSessionCookie]
  );

  const signUp = useCallback(
    async (email: string, password: string, displayName: string, phone?: string): Promise<{ isAdmin: boolean }> => {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await firebaseUpdateProfile(cred.user, { displayName });
      // Create Firestore profile — never admin. Email verification is disabled
      // because this project has no own domain to send verification emails from.
      await createUserProfile(cred.user.uid, {
        email,
        displayName,
        phone: phone || "",
        admin: false,
        suspended: false,
        wishlist: [],
        recentlyViewed: [],
        addresses: [],
      });
      const admin = await loadProfile(cred.user.uid);
      setSessionCookie();
      return { isAdmin: admin };
    },
    [loadProfile, setSessionCookie]
  );

  const signInWithGoogle = useCallback(
    async (): Promise<{ isAdmin: boolean }> => {
      const cred = await signInWithPopup(auth, googleProvider);
      const firebaseUser = cred.user;
      const isNewUser =
        !firebaseUser.metadata.lastSignInTime ||
        firebaseUser.metadata.creationTime === firebaseUser.metadata.lastSignInTime;

      if (isNewUser) {
        // Create Firestore profile for first-time Google sign-ins — never admin
        await createUserProfile(firebaseUser.uid, {
          email: firebaseUser.email || "",
          displayName: firebaseUser.displayName || "",
          phone: firebaseUser.phoneNumber || "",
          photoURL: firebaseUser.photoURL || "",
          admin: false,
          suspended: false,
          wishlist: [],
          recentlyViewed: [],
          addresses: [],
        });
      } else {
        // Keep the profile photo in sync with the Google account
        await updateUserProfile(firebaseUser.uid, { photoURL: firebaseUser.photoURL || "" }).catch(
          () => {}
        );
      }

      const admin = await loadProfile(firebaseUser.uid);
      setSessionCookie();
      return { isAdmin: admin };
    },
    [loadProfile, setSessionCookie]
  );

  const signOut = useCallback(async (): Promise<void> => {
    await firebaseSignOut(auth);
    setUser(null);
    setUserProfile(null);
    setIsAdmin(false);
    clearSessionCookie();
  }, [clearSessionCookie]);

  const refreshProfile = useCallback(async (): Promise<void> => {
    if (user) {
      await loadProfile(user.uid);
    }
  }, [user, loadProfile]);

  return (
    <AuthContext.Provider
      value={{ user, userProfile, isAdmin, loading, signIn, signUp, signInWithGoogle, signOut, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
