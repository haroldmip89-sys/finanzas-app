// Query keys that more than one module needs to invalidate. They live here so a
// module (e.g. transactions) can refresh another one's data without importing it.

/** Budgets depend on spending, so saving a transaction must refresh them. */
export const budgetsKey = ["budgets"] as const;

/** Avoided purchases are not financial: they only refresh themselves. */
export const avoidedKey = ["avoided-purchases"] as const;

/** Goals are not financial: they only refresh themselves (list and contribution history). */
export const goalsKey = ["goals"] as const;

/** The piggy bank settings (spec 028a): changing them refreshes the accounts too. */
export const piggyKey = ["piggy"] as const;

/** Period closings and the bell: a closing can move money, so it refreshes accounts and transfers. */
export const closingsKey = ["closings"] as const;
