export type Category = "task" | "idea" | "goal" | "note" | "urgent";

export type Thought = {
  id: string;
  title: string;
  details: string;
  category: Category;
  priority: number;
  dueDate?: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
};

export type NewThought = Pick<Thought, "title" | "details" | "category"> &
  Partial<Pick<Thought, "priority" | "dueDate">>;
