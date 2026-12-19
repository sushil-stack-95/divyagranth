import React, { createContext, useContext, useState } from 'react';
import { mobileApi, MobileReferralSummary, MobileUserProfile } from './services/api';

interface AuthContextValue {
  token: string | null;
  user: MobileUserProfile | null;
  referrals: MobileReferralSummary | null;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: (idToken: string, referralCode?: string) => Promise<void>;
  register: (payload: { email: string; password: string; fullName: string; referralCode?: string }) => Promise<void>;
  refreshProfile: () => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  token: null,
  user: null,
  referrals: null,
  signIn: async () => {},
  signInWithGoogle: async () => {},
  register: async () => {},
  refreshProfile: async () => {},
  signOut: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<MobileUserProfile | null>(null);
  const [referrals, setReferrals] = useState<MobileReferralSummary | null>(null);

  async function loadUser(accessToken: string) {
    const [profile, refs] = await Promise.all([
      mobileApi.getProfile(accessToken),
      mobileApi.getReferrals(accessToken),
    ]);
    setUser(profile);
    setReferrals(refs);
  }

  async function signIn(email: string, password: string) {
    const res = await mobileApi.login({ email, password });
    setToken(res.accessToken);
    await loadUser(res.accessToken);
  }

  async function signInWithGoogle(idToken: string, referralCode?: string) {
    const res = await mobileApi.googleLogin({ idToken, referralCode });
    setToken(res.accessToken);
    await loadUser(res.accessToken);
  }

  async function register(payload: {
    email: string;
    password: string;
    fullName: string;
    referralCode?: string;
  }) {
    const res = await mobileApi.register(payload);
    setToken(res.accessToken);
    await loadUser(res.accessToken);
  }

  async function refreshProfile() {
    if (!token) return;
    await loadUser(token);
  }

  function signOut() {
    setToken(null);
    setUser(null);
    setReferrals(null);
  }

  return (
    <AuthContext.Provider value={{ token, user, referrals, signIn, signInWithGoogle, register, refreshProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
