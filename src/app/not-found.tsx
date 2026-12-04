// src/app/not-found.tsx
import { Button } from '@/shared/ui/Button';
import { Logo } from '@/shared/ui/Logo';

// 없는 주소. 이게 없으면 Next.js 기본 영어 404가 뜬다.
export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo height={20} />
      <div className="flex flex-col gap-2">
        <h1 className="text-heading-md font-semibold text-gray-800">
          페이지를 찾을 수 없어요.
        </h1>
        <p className="text-body text-gray-500">
          주소가 바뀌었거나 없는 페이지예요.
        </p>
      </div>
      <Button href="/home">홈으로</Button>
    </main>
  );
}
