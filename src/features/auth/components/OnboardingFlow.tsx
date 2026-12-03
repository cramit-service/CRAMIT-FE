'use client';
// src/features/auth/components/OnboardingFlow.tsx
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Logo } from '@/shared/ui/Logo';
import { Button } from '@/shared/ui/Button';
import { TermsStep } from './TermsStep';
import { NicknameStep, type NicknameStatus } from './NicknameStep';
import { PlanStep } from './PlanStep';
import { registerOnboardingProfile } from '@/features/auth/api';
import { useTerms } from '@/features/auth/hooks/useTerms';
import { ApiRequestError } from '@/shared/lib/apiClient';
import { clearAccessToken } from '@/shared/lib/authToken';
import type { PlanId } from '@/shared/types/api';

type Step = 'terms' | 'nickname' | 'plan';

export function OnboardingFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('terms');
  const { data: terms, isError: isTermsError, refetch } = useTerms();

  // 스텝 전체가 공유하는 상태
  const [agreedTermIds, setAgreedTermIds] = useState<number[]>([]);
  const [nickname, setNickname] = useState('');
  const [nicknameStatus, setNicknameStatus] = useState<NicknameStatus>('idle');
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('FREE');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const [formError, setFormError] = useState<string | null>(null);

  // 필수 약관이 모두 동의돼야 다음으로 넘어간다 (선택 약관은 영향 없음)
  const canGoNext =
    step === 'terms'
      ? !!terms &&
        terms.every((t) => !t.required || agreedTermIds.includes(t.termId))
      : nicknameStatus === 'available';

  const handleBack = () => {
    // 실패 안내는 그 스텝에 매인 것이라 스텝을 벗어나면 지운다
    setFormError(null);

    if (step === 'terms') {
      // 토큰을 남기면 로그인 화면이 온보딩을 안 끝낸 사람으로 보고 /onboarding으로 되돌려 보내,
      // 로그인 화면으로 나갈 수 없다.
      clearAccessToken();
      router.push('/login');
      return;
    }
    setStep(step === 'plan' ? 'nickname' : 'terms');
  };

  const handleNext = () => {
    if (!canGoNext) return;
    setStep(step === 'terms' ? 'nickname' : 'plan');
  };

  const handleComplete = async () => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setFormError(null);

    try {
      await registerOnboardingProfile({
        nickname,
        agreedTermIds,
        plan: selectedPlan,
      });
      router.replace('/home');
      // 성공하면 제출 상태를 풀지 않는다. 이동이 끝날 때까지 이 화면이 남아 있어서,
      // 여기서 풀면 '시작하기'가 잠깐 다시 눌리는 상태가 되고 등록이 두 번 나갈 수 있다.
    } catch (error) {
      const code = error instanceof ApiRequestError ? error.code : null;

      // 이미 끝낸 회원은 다시 등록할 수 없으니 홈으로 보낸다. 성공과 같은 이유로 제출 상태를 풀지 않는다.
      if (code === 'ONBOARDING_ALREADY_COMPLETED') {
        router.replace('/home');
        return;
      }

      isSubmittingRef.current = false;
      setIsSubmitting(false);

      // 중복확인과 등록 사이에 다른 사람이 먼저 쓴 경우. 닉네임을 고칠 수 있는 칸으로 돌려보낸다.
      if (code === 'NICKNAME_DUPLICATED') {
        setNicknameStatus('taken');
        setStep('nickname');
        return;
      }

      // TODO: 공통 에러 토스트가 생기면 이 안내를 그쪽으로 옮긴다
      console.error('온보딩 프로필 등록 실패', error);
      setFormError('등록하지 못했어요. 잠시 후 다시 시도해 주세요.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col py-8">
      <span className="mx-auto shrink-0">
        <Logo height={24} />
      </span>

      <div className="flex flex-1 flex-col justify-center py-16">
        {step === 'terms' && (
          <TermsStep
            terms={terms}
            isError={isTermsError}
            onRetry={() => refetch()}
            agreedIds={agreedTermIds}
            onChange={setAgreedTermIds}
          />
        )}

        {step === 'nickname' && (
          <NicknameStep
            nickname={nickname}
            status={nicknameStatus}
            // 입력이 바뀌면 중복확인을 다시 받아야 한다
            onNicknameChange={(value) => {
              setNickname(value);
              setNicknameStatus('idle');
            }}
            onStatusChange={setNicknameStatus}
          />
        )}

        {step === 'plan' && (
          <PlanStep selectedPlan={selectedPlan} onSelect={setSelectedPlan} />
        )}
      </div>

      {formError && (
        <p
          role="alert"
          className="text-body-sm text-red-ink read-col mb-4 shrink-0 font-medium"
        >
          {formError}
        </p>
      )}

      {/* 요금제 스텝의 확정 버튼도 여기 선다. 전에는 카드마다 '시작하기'가 하나씩
          있었는데, 카드가 Card(=button)로 바뀌면서 그 안에 버튼을 넣을 수 없게 됐다.
          세 스텝이 같은 자리에서 끝나는 쪽이 읽기도 쉽다. */}
      <div className="read-col flex shrink-0 items-center justify-between gap-4">
        <Button
          rank="secondary"
          // 제출 중에는 스텝을 벗어나지 못하게 막는다. 나간 뒤에 등록이 성공하면
          // router.push('/home')가 사용자가 직접 한 이동을 덮어쓴다.
          disabled={isSubmitting}
          onClick={handleBack}
        >
          이전
        </Button>

        {step === 'plan' ? (
          <Button disabled={isSubmitting} onClick={handleComplete}>
            {isSubmitting ? '시작 중…' : '시작하기'}
          </Button>
        ) : (
          <Button disabled={!canGoNext} onClick={handleNext}>
            다음
          </Button>
        )}
      </div>
    </div>
  );
}
