import type { Category } from "../types";

const categoryRules: Record<Category, string[]> = {
  urgent: ["urgent", "asap", "today", "deadline", "blocked", "critical"],
  goal: ["goal", "launch", "grow", "achieve", "quarter", "milestone"],
  idea: ["idea", "maybe", "explore", "experiment", "could", "concept"],
  task: [
    "call",
    "send",
    "finish",
    "review",
    "schedule",
    "prepare",
    "email",
    "write",
  ],
  note: [],
};

export function classifyThought(text: string): Category {
  const normalized = text.toLowerCase();
  const ranked = (Object.keys(categoryRules) as Category[])
    .map((category) => ({
      category,
      score: categoryRules[category].reduce(
        (score, keyword) => score + (normalized.includes(keyword) ? 1 : 0),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score);

  return ranked[0].score > 0 ? ranked[0].category : "note";
}

export function splitDump(text: string): string[] {
  return text
    .split(/\n|(?<=[.!?])\s+/)
    .map((line) => line.trim())
    .filter(Boolean);
}
