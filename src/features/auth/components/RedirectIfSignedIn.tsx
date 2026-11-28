'use client';
// src/features/auth/components/RedirectIfSignedIn.tsx
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAccessToken } from '@/shared/lib/authToken';

// 로그인한 채로 랜딩·로그인에 오면 홈으로 보낸다. AuthGate의 반대쪽이다.
// 토큰이 만료됐는지는 여기서 따지지 않는다 — 홈의 AuthGate와 apiClient가 재발급하거나 로그인으로 돌려보낸다.
export function RedirectIfSignedIn() {
  const router = useRouter();

  useEffect(() => {
    if (getAccessToken()) router.replace('/home');
  }, [router]);

  return null;
}
