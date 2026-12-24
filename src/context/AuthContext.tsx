import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import { subscribeToAuthState, signOutUser, type AppUser } from '@/services/auth.service';
import { ensureUserProfile, getProfile, updateUserProfile } from '@/services/user.service';
import { getHealthData } from '@/services/health.service';
import { getSubscription, isPremium as computeIsPremium } from '@/services/subscription.service';
import { isTwoFactorEnabled } from '@/services/twoFactor.service';
import { isFirebaseConfigured } from '@/services/firebase';
import { appConfig } from '@/constants/env';
import type { HealthData, Subscription, UserProfile } from '@/types';
import { logError } from '@/utils/errors';
import { useAppTheme, type ThemePreference } from '@/context/ThemeContext';

interface AuthContextValue {
  initializing: boolean;
  user: AppUser | null;
  profile: UserProfile | null;
  health: HealthData | null;
  subscription: Subscription | null;
  isPremium: boolean;
  twoFactorEnabled: boolean;
  /** Set when a signed-in user must still pass the 2FA step (FR-003). */
  pendingTwoFactor: AppUser | null;
  dataMode: 'firebase' | 'demo';
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
  setProfilePatch: (patch: Partial<UserProfile>) => Promise<void>;
  setHealth: (health: HealthData | null) => void;
  setSubscription: (subscription: Subscription | null) => void;
  completeTwoFactor: () => void;
  beginTwoFactor: (user: AppUser) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setPreference } = useAppTheme();
  const appliedThemeRef = useRef<string | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<AppUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [health, setHealth] = useState<HealthData | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [pendingTwoFactor, setPendingTwoFactor] = useState<AppUser | null>(null);

  // FR-004: idle timeout option.
  const lastActiveRef = useRef(Date.now());

  const loadUserData = useCallback(async (appUser: AppUser) => {
    try {
      const [userProfile, healthData, sub, tfaEnabled] = await Promise.all([
        ensureUserProfile(appUser),
        getHealthData(appUser.uid),
        getSubscription(appUser.uid),
        isTwoFactorEnabled(appUser.uid),
      ]);
      setProfile(userProfile);
      setHealth(healthData);
      setSubscription(sub);
      setTwoFactorEnabled(tfaEnabled);
    } catch (error) {
      logError('auth.loadUserData', error);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const unsubscribe = subscribeToAuthState(async (appUser) => {
      if (!mounted) return;
      if (!appUser) {
        setUser(null);
        setProfile(null);
        setHealth(null);
        setSubscription(null);
        setPendingTwoFactor(null);
        setInitializing(false);
        return;
      }
      setUser(appUser);
      await loadUserData(appUser);
      if (mounted) setInitializing(false);
    });

    // Safety net: never leave the splash screen hanging.
    const timeout = setTimeout(() => {
      if (mounted) setInitializing(false);
    }, 6000);

    return () => {
      mounted = false;
      clearTimeout(timeout);
      unsubscribe();
    };
  }, [loadUserData]);

  // Optional idle sign-out (default 60 min). Disabled in demo mode.
  useEffect(() => {
    if (!user || !isFirebaseConfigured) return;
    const subscriptionAppState = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        const idleMs = Date.now() - lastActiveRef.current;
        if (idleMs > appConfig.idleTimeoutMinutes * 60_000) {
          void signOutUser();
        } else {
          lastActiveRef.current = Date.now();
        }
      } else {
        lastActiveRef.current = Date.now();
      }
    });
    return () => subscriptionAppState.remove();
  }, [user]);

  // Keep the theme in sync with the preference saved on the profile
  // (e.g. after signing in on a new device), without fighting local changes.
  useEffect(() => {
    const stored = profile?.preferences?.theme;
    if (!stored) return;
    if (appliedThemeRef.current === stored) return;
    appliedThemeRef.current = stored;
    setPreference(stored as ThemePreference);
  }, [profile?.preferences?.theme, setPreference]);

  const refresh = useCallback(async () => {
    if (!user) return;
    const [userProfile, healthData, sub] = await Promise.all([
      getProfile(user.uid),
      getHealthData(user.uid),
      getSubscription(user.uid),
    ]);
    if (userProfile) setProfile(userProfile);
    setHealth(healthData);
    setSubscription(sub);
  }, [user]);

  const signOut = useCallback(async () => {
    await signOutUser();
    setUser(null);
    setProfile(null);
    setHealth(null);
    setSubscription(null);
    setPendingTwoFactor(null);
  }, []);

  const setProfilePatch = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!user) return;
      setProfile((current) => (current ? { ...current, ...patch } : current));
      await updateUserProfile(user.uid, patch);
    },
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      initializing,
      user,
      profile,
      health,
      subscription,
      isPremium: computeIsPremium(subscription),
      twoFactorEnabled,
      pendingTwoFactor,
      dataMode: isFirebaseConfigured ? 'firebase' : 'demo',
      refresh,
      signOut,
      setProfilePatch,
      setHealth,
      setSubscription,
      completeTwoFactor: () => setPendingTwoFactor(null),
      beginTwoFactor: (appUser: AppUser) => setPendingTwoFactor(appUser),
    }),
    [
      initializing,
      user,
      profile,
      health,
      subscription,
      twoFactorEnabled,
      pendingTwoFactor,
      refresh,
      signOut,
      setProfilePatch,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
