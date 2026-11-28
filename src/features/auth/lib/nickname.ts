// src/features/auth/lib/nickname.ts

// 서버가 소셜 가입 직후 임시로 붙이는 닉네임 형식. 중복확인은 이 형식에도 available: false만
// 돌려줘서, "사용 중"인지 "쓸 수 없는 형식"인지는 여기서 가른다.
const RESERVED_NICKNAME = /^(kakao|google)_.+$/;

export function unavailableNicknameMessage(nickname: string): string {
  return RESERVED_NICKNAME.test(nickname.trim())
    ? '쓸 수 없는 닉네임 형식이에요.'
    : '사용 중인 닉네임이에요.';
}
