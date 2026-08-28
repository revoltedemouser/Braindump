import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { classifyThought, splitDump } from "../lib/classifier";
import {
  demoThoughts,
  loadThoughts,
  resetThoughts,
  saveThoughts,
} from "../lib/storage";
import type { NewThought, Thought } from "../types";

type BrainFlowContextValue = {
  thoughts: Thought[];
  selectedThought: Thought | null;
  toast: string | null;
  updateThought: (id: string, patch: Partial<Thought>) => void;
  addThoughts: (text: string) => Thought[];
  deleteThought: (id: string) => void;
  selectThought: (thought: Thought | null) => void;
  resetData: () => void;
  dismissToast: () => void;
};

const BrainFlowContext = createContext<BrainFlowContextValue | null>(null);

function makeThought(input: NewThought, index = 0): Thought {
  return {
    id: `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title,
    details: input.details,
    category: input.category,
    priority: input.priority ?? 3,
    dueDate: input.dueDate,
    completed: false,
    createdAt: new Date().toISOString(),
  };
}

export function BrainFlowProvider({ children }: { children: ReactNode }) {
  const [thoughts, setThoughts] = useState<Thought[]>(() => loadThoughts());
  const [selectedThought, selectThought] = useState<Thought | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => saveThoughts(thoughts), [thoughts]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const updateThought = (id: string, patch: Partial<Thought>) => {
    setThoughts((current) =>
      current.map((thought) =>
        thought.id === id ? { ...thought, ...patch } : thought,
      ),
    );
    setToast(
      patch.completed ? "Thought completed — nice work." : "Thought updated.",
    );
  };

  const addThoughts = (text: string) => {
    const created = splitDump(text).map((line, index) =>
      makeThought(
        {
          title: line,
          details: "Captured from your brain dump.",
          category: classifyThought(line),
        },
        index,
      ),
    );
    setThoughts((current) => [...created, ...current]);
    setToast(
      `${created.length} ${created.length === 1 ? "thought" : "thoughts"} organized.`,
    );
    return created;
  };

  const deleteThought = (id: string) => {
    setThoughts((current) => current.filter((thought) => thought.id !== id));
    selectThought(null);
    setToast("Thought removed.");
  };

  const resetData = () => {
    const next = resetThoughts();
    setThoughts(next);
    setToast("Demo workspace restored.");
  };

  const value = useMemo(
    () => ({
      thoughts,
      selectedThought,
      toast,
      updateThought,
      addThoughts,
      deleteThought,
      selectThought,
      resetData,
      dismissToast: () => setToast(null),
    }),
    [thoughts, selectedThought, toast],
  );
  return (
    <BrainFlowContext.Provider value={value}>
      {children}
    </BrainFlowContext.Provider>
  );
}

export function useBrainFlow() {
  const value = useContext(BrainFlowContext);
  if (!value)
    throw new Error("useBrainFlow must be used inside BrainFlowProvider");
  return value;
}

export { demoThoughts };
