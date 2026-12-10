/** Shared editorial motion tokens — mirrors --ease-editorial in globals.css. */
export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;
export const EASE_OUT_SOFT = [0.16, 1, 0.3, 1] as const;

/** Default spring for anything a user can touch: critically damped. */
export const SPRING_UI = { type: "spring", bounce: 0, duration: 0.45 } as const;
