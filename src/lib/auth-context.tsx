"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { firebaseAuth, onAuthStateChanged, type User } from "@/lib/firebase";
import { supabase } from "@/lib/supabase";
import type { Profile } from "@/types";

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchOrCreateProfile(firebaseUser: User) {
    // Try to fetch existing profile
    const { data: existing } = await supabase
      .from("profiles")
      .select("*")
      .eq("firebase_uid", firebaseUser.uid)
      .single();

    if (existing) {
      setProfile(existing);
      return;
    }

    // Create new profile
    const { data: newProfile, error } = await supabase
      .from("profiles")
      .insert({
        firebase_uid: firebaseUser.uid,
        display_name: firebaseUser.displayName || "User",
        email: firebaseUser.email || "",
        avatar_url: firebaseUser.photoURL,
      })
      .select()
      .single();

    if (!error && newProfile) {
      setProfile(newProfile);
    }
  }

  async function refreshProfile() {
    if (user) {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("firebase_uid", user.uid)
        .single();
      if (data) setProfile(data);
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth.current, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await fetchOrCreateProfile(firebaseUser);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
