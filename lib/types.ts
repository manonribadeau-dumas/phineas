export type AnswerValue = string | string[] | number;
export type Answers = Record<string, AnswerValue>;
export type Outcome = "clear" | "referral";
export type ForcedOutcome = "auto" | Outcome;
