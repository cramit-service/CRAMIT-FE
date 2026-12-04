// src/features/project/components/LectureNotFound.tsx
import { ApiRequestError } from '@/shared/lib/apiClient';
import { Button } from '@/shared/ui/Button';

// 없는 강의(404)와 남의 강의(403)는 다시 시도해도 안 열린다. "잠시 후 다시 시도"가 아니라
// 돌아갈 길을 보여 준다. 403도 같은 말로 묶는다 — 남의 강의가 있다는 걸 알릴 필요가 없다.
export function isLectureMissing(error: unknown): boolean {
  return (
    error instanceof ApiRequestError &&
    (error.status === 404 || error.status === 403)
  );
}

// 화면 껍데기(여백·열)는 부르는 쪽이 감싼다 — 화면마다 껍데기가 다르다.
export function LectureNotFound() {
  return (
    <div className="flex flex-col items-start gap-4">
      <p className="text-gray-700">찾을 수 없는 강의예요.</p>
      <Button rank="secondary" href="/home">
        홈으로
      </Button>
    </div>
  );
}
