export type Stars = 0 | 1 | 2 | 3;

export interface StarInput {
  readonly completed: boolean;
  readonly allDelivered: boolean;
  readonly noDamage: boolean;
}

export function computeStars({ completed, allDelivered, noDamage }: StarInput): Stars {
  if (!completed) return 0;
  if (!allDelivered) return 1;
  return noDamage ? 3 : 2;
}
