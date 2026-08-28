import type { Thought } from "../types";

const STORAGE_KEY = "brainflow-thoughts-v1";

export const demoThoughts: Thought[] = [
  {
    id: "demo-1",
    title: "Send Q2 project brief to Maya",
    details: "Tighten the opening and add the timeline before sending.",
    category: "task",
    priority: 4,
    dueDate: "2025-06-20",
    completed: false,
    createdAt: "2025-06-16T08:30:00.000Z",
  },
  {
    id: "demo-2",
    title: "Try a weekly no-meeting block",
    details: "Protect Thursday mornings for deep work and planning.",
    category: "idea",
    priority: 3,
    completed: false,
    createdAt: "2025-06-15T10:30:00.000Z",
  },
  {
    id: "demo-3",
    title: "Launch the customer feedback loop",
    details: "Make a lightweight process for turning calls into themes.",
    category: "goal",
    priority: 5,
    dueDate: "2025-06-28",
    completed: false,
    createdAt: "2025-06-14T14:00:00.000Z",
  },
  {
    id: "demo-4",
    title: "The team responds best to visual updates",
    details: "A note from Friday’s retro — test a one-page weekly snapshot.",
    category: "note",
    priority: 2,
    completed: false,
    createdAt: "2025-06-13T09:15:00.000Z",
  },
  {
    id: "demo-5",
    title: "Book next design review",
    details: "Get the final flows in front of product and engineering.",
    category: "urgent",
    priority: 5,
    dueDate: "2025-06-17",
    completed: false,
    createdAt: "2025-06-16T07:50:00.000Z",
  },
  {
    id: "demo-6",
    title: "Review onboarding drop-off notes",
    details: "Look for patterns before tomorrow’s growth sync.",
    category: "task",
    priority: 4,
    dueDate: "2025-06-18",
    completed: true,
    completedAt: "2025-06-15T16:30:00.000Z",
    createdAt: "2025-06-12T12:00:00.000Z",
  },
];

export function loadThoughts(): Thought[] {
  if (typeof window === "undefined") return demoThoughts;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(demoThoughts));
      return demoThoughts;
    }
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? (parsed as Thought[]) : demoThoughts;
  } catch {
    return demoThoughts;
  }
}

export function saveThoughts(thoughts: Thought[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(thoughts));
}

export function resetThoughts() {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(demoThoughts));
  return demoThoughts;
}
