// src/app/(auth)/login/page.tsx
import type { Metadata } from 'next';
import { LoginScreen } from '@/features/auth/components/LoginScreen';
import { RedirectIfSignedIn } from '@/features/auth/components/RedirectIfSignedIn';

export const metadata: Metadata = {
  title: '로그인 | Cramit',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // 백엔드 인가 실패(?error=oauth_login_failed)와 토큰 없는 콜백(?error=oauth) 둘 다 온다
  const { error } = await searchParams;
  const oauthFailed = error !== undefined;
  // 실패해서 돌아온 경우는 보내지 않는다 — 남은 토큰 때문에 실패 문구를 못 보게 된다.
  return (
    <>
      {!oauthFailed && <RedirectIfSignedIn />}
      <LoginScreen oauthFailed={oauthFailed} />
    </>
  );
}
