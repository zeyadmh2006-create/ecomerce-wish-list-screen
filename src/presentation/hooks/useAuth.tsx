import {useCallback, useState} from 'react';
import {DEFAULT_USER_PROFILE, UserProfile} from '../../domain/entities/User';

export interface SignUpPayload {
  fullName: string;
  mobileNumber: string;
  email: string;
  password: string;
}

export function useAuth() {
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER_PROFILE);

  const login = useCallback((username: string) => {
    setUser(prev => ({
      ...prev,
      fullName: username.includes('@') ? prev.fullName : username,
      email: username.includes('@') ? username : prev.email,
    }));
  }, []);

  const signUp = useCallback((payload: SignUpPayload) => {
    setUser(prev => ({
      ...prev,
      fullName: payload.fullName,
      mobileNumber: payload.mobileNumber,
      email: payload.email,
      password: payload.password,
    }));
  }, []);

  return {
    user,
    setUser,
    login,
    signUp,
  };
}
