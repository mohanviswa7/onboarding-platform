import { createContext, useContext, useEffect, useMemo, useState } from 'react';

type Role = 'Recruiter' | 'PlacementOfficer' | 'Student';

interface AuthState {
  role: Role;
  userId: string;
  setRole: (role: Role) => void;
  setUserId: (userId: string) => void;
}

const defaultRole: Role = 'Recruiter';
const defaultUserId = 'recruiter-1';

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role>(defaultRole);
  const [userId, setUserId] = useState<string>(defaultUserId);

  useEffect(() => {
    const savedRole = typeof window !== 'undefined' ? window.localStorage.getItem('onboarding-role') : null;
    const savedId = typeof window !== 'undefined' ? window.localStorage.getItem('onboarding-user-id') : null;
    if (savedRole === 'Recruiter' || savedRole === 'PlacementOfficer' || savedRole === 'Student') {
      setRole(savedRole);
    }
    if (savedId) {
      setUserId(savedId);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('onboarding-role', role);
      window.localStorage.setItem('onboarding-user-id', userId);
    }
  }, [role, userId]);

  const value = useMemo(
    () => ({ role, userId, setRole, setUserId }),
    [role, userId]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
