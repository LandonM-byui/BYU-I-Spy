export type UserClaims = { id?: string; sub?: string };

export function userIdFromClaims(userClaims: UserClaims | undefined): string | null {
  return userClaims?.id ?? userClaims?.sub ?? null;
}
