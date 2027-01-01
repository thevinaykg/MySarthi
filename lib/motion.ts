/** Shared motion language: one spring for tactile feedback, one ease for reveals. */
export const SPRING = { type: "spring", stiffness: 260, damping: 20 } as const;
export const SOFT_SPRING = { type: "spring", stiffness: 180, damping: 24 } as const;
export const EASE = [0.22, 1, 0.36, 1] as const;
