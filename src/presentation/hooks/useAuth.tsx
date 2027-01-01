import {useCallback, useState} from 'react';
import {
  signInApi,
  signUpApi,
  updateProfileApi,
} from '../../data/datasources/RouteApiClient';
import {DEFAULT_USER_PROFILE, UserProfile} from '../../domain/entities/User';

export interface SignUpPayload {
  fullName: string;
  mobileNumber: string;
  email: string;
  password: string;
}

export function useAuth() {
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [token, setToken] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      const res = await signInApi(email, password);
      setToken(res.token);
      setUser(prev => ({
        ...prev,
        fullName: res.name,
        email: res.email,
        password: '**********************',
      }));
      return true;
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to sign in. Please try again.',
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const signUp = useCallback(async (payload: SignUpPayload) => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      const res = await signUpApi({
        name: payload.fullName,
        email: payload.email,
        password: payload.password,
        phone: payload.mobileNumber,
      });
      setToken(res.token);
      setUser(prev => ({
        ...prev,
        fullName: res.name,
        mobileNumber: payload.mobileNumber,
        email: res.email,
        password: '**********************',
      }));
      return true;
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to sign up. Please try again.',
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const updateUser = useCallback(
    async (next: UserProfile) => {
      setUser(next);
      if (!token) {
        return;
      }
      try {
        await updateProfileApi(token, {
          name: next.fullName,
          email: next.email,
          phone: next.mobileNumber,
        });
      } catch {
        // Keep updated local profile even if remote update is rejected
      }
    },
    [token],
  );

  const signOut = useCallback(() => {
    setToken('');
    setAuthError(null);
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  return {
    user,
    token,
    isSubmitting,
    authError,
    clearAuthError,
    updateUser,
    login,
    signUp,
    signOut,
  };
}
