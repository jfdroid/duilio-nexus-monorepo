'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const isAdmin = (email: string | null | undefined): boolean => {
  if (!email) return false;
  return email.includes('@admin') || email === process.env.NEXT_PUBLIC_ADMIN_EMAIL;
};

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdminUser, setIsAdminUser] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      const userData = JSON.parse(userStr);
      setUser(userData);
      
      if (!isAdmin(userData.email)) {
        alert('❌ Acesso negado. Esta área é apenas para administradores.');
        router.push('/auth/login');
        return;
      }
      
      setIsAdminUser(true);
    } else {
      router.push('/auth/login');
    }
    setLoading(false);
  }, [router]);

  const logout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/auth/login');
  };

  return { user, loading, logout, isAdmin: isAdminUser };
}
