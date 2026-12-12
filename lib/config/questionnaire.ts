// Questionnaire content. Edit freely: order here = order on screen.
// Types: "single" (one choice), "multi" (several), "scale" (1-5), "text" (free text).

export type QuestionType = "single" | "multi" | "scale" | "text";

export interface Option {
  value: string;
  label: string;
}

export interface Question {
  id: string;
  block: BlockId;
  type: QuestionType;
  title: string;
  subtitle?: string;
  options?: Option[];
  scale?: { minLabel: string; maxLabel: string };
  placeholder?: string;
  optional?: boolean;
}

export const blocks = {
  work: "Your work",
  sleep: "Sleep",
  stress: "Stress",
  lifestyle: "Lifestyle",
  screens: "Screens",
  cognition: "Day to day",
  goals: "Your goals",
  wearables: "Devices",
  health: "Health check",
} as const;

export type BlockId = keyof typeof blocks;

const o = (...labels: string[]): Option[] =>
  labels.map((label) => ({ value: label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""), label }));

export const questions: Question[] = [
  // Work
  {
    id: "role",
    block: "work",
    type: "single",
    title: "What best describes your role?",
    options: o("Founder or CEO", "C-level executive", "Director", "Senior manager", "Other"),
  },
  {
    id: "hours",
    block: "work",
    type: "single",
    title: "How many hours do you work in a typical week?",
    options: o("Under 40", "40 to 50", "50 to 60", "More than 60"),
  },
  {
    id: "meetings",
    block: "work",
    type: "single",
    title: "How many meetings on an average day?",
    options: o("0 to 2", "3 to 5", "6 to 8", "9 or more"),
  },
  {
    id: "travel",
    block: "work",
    type: "single",
    title: "How often do you travel for work?",
    options: o("Rarely", "Once a month", "Every week", "I live on planes"),
  },
  // Sleep
  {
    id: "sleep_hours",
    block: "sleep",
    type: "single",
    title: "How long do you usually sleep?",
    options: o("Less than 5 h", "5 to 6 h", "6 to 7 h", "7 to 8 h", "More than 8 h"),
  },
  {
    id: "sleep_quality",
    block: "sleep",
    type: "scale",
    title: "How rested do you feel when you wake up?",
    scale: { minLabel: "Exhausted", maxLabel: "Fully rested" },
  },
  // Stress
  {
    id: "stress_level",
    block: "stress",
    type: "scale",
    title: "Over the last month, how stressed have you felt?",
    scale: { minLabel: "Calm", maxLabel: "Overwhelmed" },
  },
  {
    id: "stress_sources",
    block: "stress",
    type: "multi",
    title: "Where does most of that pressure come from?",
    subtitle: "Select all that apply.",
    options: o("Deadlines", "Managing people", "Big decisions", "Travel", "Personal life", "Finances", "Not much, honestly"),
  },
  // Lifestyle
  {
    id: "caffeine",
    block: "lifestyle",
    type: "single",
    title: "Cups of coffee or tea per day?",
    options: o("None", "1 to 2", "3 to 4", "5 or more"),
  },
  {
    id: "alcohol",
    block: "lifestyle",
    type: "single",
    title: "Drinks of alcohol per week?",
    options: o("None", "1 to 3", "4 to 7", "8 or more"),
  },
  {
    id: "sport",
    block: "lifestyle",
    type: "single",
    title: "How often do you exercise?",
    options: o("Rarely", "Once a week", "2 to 3 times a week", "4 times or more"),
  },
  {
    id: "sport_types",
    block: "lifestyle",
    type: "multi",
    title: "What kind of exercise?",
    subtitle: "Select all that apply.",
    options: o("Running", "Cycling", "Strength", "Yoga or pilates", "Racket sports", "Swimming", "Walking"),
    optional: true,
  },
  // Screens
  {
    id: "screen_hours",
    block: "screens",
    type: "single",
    title: "Hours in front of a screen per day, all included?",
    options: o("Under 6", "6 to 9", "10 to 12", "More than 12"),
  },
  {
    id: "phone_bed",
    block: "screens",
    type: "single",
    title: "Do you check your phone in bed?",
    options: o("Never", "Sometimes", "Most nights", "Every night, last thing"),
  },
  // Day-to-day cognition
  {
    id: "focus",
    block: "cognition",
    type: "scale",
    title: "How easily do you stay focused on a demanding task?",
    scale: { minLabel: "Very hard", maxLabel: "Effortlessly" },
  },
  {
    id: "memory",
    block: "cognition",
    type: "scale",
    title: "How well do you remember names, numbers and what was said in meetings?",
    scale: { minLabel: "Poorly", maxLabel: "Very well" },
  },
  {
    id: "flexibility",
    block: "cognition",
    type: "scale",
    title: "How easily do you switch from one topic to another?",
    scale: { minLabel: "With difficulty", maxLabel: "Seamlessly" },
  },
  {
    id: "energy_dip",
    block: "cognition",
    type: "single",
    title: "When does your mental energy drop?",
    options: o("Mid-morning", "Right after lunch", "Late afternoon", "Evening", "It stays steady"),
  },
  {
    id: "moment",
    block: "cognition",
    type: "text",
    title: "Describe a recent moment where your mind didn't keep up.",
    placeholder: "e.g. I walked out of a board meeting and couldn't recall the third point…",
    optional: true,
  },
  // Goals
  {
    id: "goals",
    block: "goals",
    type: "multi",
    title: "What would you like to improve?",
    subtitle: "Pick up to three.",
    options: o("Focus", "Memory", "Decision-making", "Stress resilience", "Energy", "Long-term brain health"),
  },
  {
    id: "success",
    block: "goals",
    type: "text",
    title: "In six months, what would tell you this worked?",
    placeholder: "e.g. I get through a full afternoon of deep work without a crash.",
    optional: true,
  },
  // Wearables
  {
    id: "wearables",
    block: "wearables",
    type: "multi",
    title: "Which devices do you already own?",
    subtitle: "We can use their data later, only if you allow it.",
    options: o("Apple Watch", "Oura ring", "Whoop", "Garmin", "Fitbit", "None"),
  },
  // Medical screening (see redflags.ts)
  {
    id: "hc_headaches",
    block: "health",
    type: "single",
    title: "Have you had unusual headaches recently?",
    subtitle: "A few last questions to make sure this programme is right for you.",
    options: o("No", "Occasionally, as usual for me", "Yes, new or getting worse"),
  },
  {
    id: "hc_memory_gaps",
    block: "health",
    type: "single",
    title: "Have you had marked memory lapses, like forgetting whole conversations or getting lost on a familiar route?",
    options: o("No", "Once or twice", "Yes, several times"),
  },
  {
    id: "hc_behaviour",
    block: "health",
    type: "single",
    title: "Have people close to you noticed a recent change in your behaviour or personality?",
    options: o("No", "Not sure", "Yes"),
  },
  {
    id: "hc_head_injury",
    block: "health",
    type: "single",
    title: "Any head injury or loss of consciousness in the past 12 months?",
    options: o("No", "Yes"),
  },
  {
    id: "hc_other",
    block: "health",
    type: "multi",
    title: "Have you recently experienced any of the following?",
    subtitle: "Select all that apply.",
    options: o("Numbness or weakness on one side", "Trouble finding words", "Sudden vision changes", "None of these"),
  },
];
