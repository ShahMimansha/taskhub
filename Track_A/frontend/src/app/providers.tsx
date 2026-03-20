'use client';

import { useEffect, useState, createContext, useContext, ReactNode } from 'react';
import { Toaster } from 'react-hot-toast';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  loading: true,
});

export function useAuth() {
  return useContext(AuthContext);
}

export default function Providers({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const token = localStorage.getItem('accessToken');
      const raw = localStorage.getItem('user');
      if (token && raw) {
        setUser(JSON.parse(raw));
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setMounted(true);
    }
  }, []);

  if (!mounted) {
    return (
      <AuthContext.Provider value={{ user: null, setUser, loading: true }}>
        <div style={{ visibility: 'hidden' }}>{children}</div>
      </AuthContext.Provider>
    );
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading }}>
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3500,
          style: {
            fontFamily: 'var(--font-body)',
            background: '#1a1815',
            color: '#faf8f5',
            borderRadius: '8px',
            fontSize: '0.875rem',
            padding: '12px 16px',
            boxShadow: '0 8px 32px rgba(26,24,21,0.24)',
            border: '1px solid rgba(255,255,255,0.08)',
          },
          success: {
            iconTheme: { primary: '#4a7c59', secondary: '#faf8f5' },
          },
          error: {
            iconTheme: { primary: '#8b3a3a', secondary: '#faf8f5' },
          },
        }}
      />
    </AuthContext.Provider>
  );
}