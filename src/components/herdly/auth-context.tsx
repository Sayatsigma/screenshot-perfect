import { createContext, useContext, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import type { Role } from '@/lib/herdly/data';

export type AuthState = { user: User | null; role: Role | null; name: string; loading: boolean };

const Context = createContext<AuthState>({ user: null, role: null, name: 'Гость', loading: true });

export const AuthProvider = ({ value, children }: { value: AuthState; children: ReactNode }) => {
  const effectiveValue: AuthState = value.user
    ? {
        ...value,
        role: 'manager',
        name:
          value.name && value.name !== 'Гость'
            ? value.name
            : (value.user.user_metadata?.full_name as string) ||
              value.user.email?.split('@')[0] ||
              'Руководитель',
      }
    : value;

  return <Context.Provider value={effectiveValue}>{children}</Context.Provider>;
};

export const useAuth = () => useContext(Context);