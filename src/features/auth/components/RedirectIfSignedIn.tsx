'use client';
// src/features/auth/components/RedirectIfSignedIn.tsx
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAccessToken } from '@/shared/lib/authToken';
import { isOnboardingCompleted } from '@/features/auth/api';

// 만료된 토큰으로 홈에 보내면 홈의 첫 요청이 401 → refresh까지 만료 → 로그인으로 되돌아와
// 한 바퀴 돈다. 며칠 만에 돌아온 사용자가 다 겪으므로 만료된 토큰은 없는 것으로 본다.
function isUnexpired(token: string) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload)) as { exp?: unknown };
    return typeof exp !== 'number' || exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

// 로그인한 채로 랜딩·로그인에 오면 홈으로 보낸다. AuthGate의 반대쪽이다.
// 콜백은 온보딩으로 보내기 전에 토큰부터 저장한다. 그래서 온보딩 도중 탭을 닫았다 다시 오거나
// 뒤로가기로 로그인에 온 사람도 토큰이 있다 — 그런 사람은 홈이 아니라 온보딩으로 돌려보낸다.
export function RedirectIfSignedIn() {
  const router = useRouter();

  useEffect(() => {
    let token: string | null;
    try {
      token = getAccessToken();
    } catch {
      // 쿠키·사이트 데이터를 막은 브라우저는 localStorage 접근만으로 던진다.
      // 랜딩이 깨지지 않게 로그인 안 한 것으로 본다.
      return;
    }
    if (!token || !isUnexpired(token)) return;

    let cancelled = false;
    isOnboardingCompleted()
      .then((completed) => {
        if (!cancelled) router.replace(completed ? '/home' : '/onboarding');
      })
      // 확인하지 못하면(네트워크 등) 어디로도 보내지 않는다. 서버가 재발급까지 거절하면
      // apiClient가 /login으로 보낸다 — #208에서 리다이렉트 없는 재발급과 함께 다룬다.
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [router]);

  return null;
}
