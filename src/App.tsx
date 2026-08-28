import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  DndContext,
  type DragEndEvent,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock3,
  Command,
  Focus,
  Hash,
  Inbox,
  ListTodo,
  Menu,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Target,
  Trash2,
  X,
  Zap,
  ZoomIn,
} from "lucide-react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useBrainFlow } from "./context/BrainFlowContext";
import type { Category, Thought } from "./types";

const categories: Record<
  Category,
  { label: string; icon: string; color: string; tint: string }
> = {
  task: {
    label: "Tasks",
    icon: "✓",
    color: "var(--color-mint)",
    tint: "var(--color-mint-soft)",
  },
  idea: {
    label: "Ideas",
    icon: "✦",
    color: "var(--color-lilac)",
    tint: "var(--color-lilac-soft)",
  },
  goal: {
    label: "Goals",
    icon: "◎",
    color: "var(--color-yellow)",
    tint: "var(--color-yellow-soft)",
  },
  note: {
    label: "Notes",
    icon: "▤",
    color: "var(--color-sky)",
    tint: "var(--color-sky-soft)",
  },
  urgent: {
    label: "Urgent",
    icon: "!",
    color: "var(--color-coral)",
    tint: "var(--color-coral-soft)",
  },
};

const navItems = [
  { to: "/", label: "Today", icon: Inbox, shortcut: "" },
  { to: "/dump", label: "Brain Dump", icon: Pencil, shortcut: "D" },
  { to: "/organized", label: "Organized", icon: ListTodo, shortcut: "" },
  { to: "/map", label: "Brain Map", icon: ZoomIn, shortcut: "" },
  { to: "/focus", label: "Focus", icon: Focus, shortcut: "F" },
  { to: "/completed", label: "Completed", icon: CheckCircle2, shortcut: "" },
];

function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<TodayPage />} />
        <Route path="/dump" element={<BrainDumpPage />} />
        <Route path="/organized" element={<OrganizedPage />} />
        <Route path="/map" element={<BrainMapPage />} />
        <Route path="/focus" element={<FocusPage />} />
        <Route path="/completed" element={<CompletedPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </AppShell>
  );
}

function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { selectThought } = useBrainFlow();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      )
        return;
      if (event.key.toLowerCase() === "n") navigate("/dump");
      if (event.key.toLowerCase() === "d") navigate("/dump");
      if (event.key.toLowerCase() === "f") navigate("/focus");
      if (event.key === "/") {
        event.preventDefault();
        document.querySelector<HTMLInputElement>("[data-search]")?.focus();
      }
      if (event.key === "Escape") {
        setMobileOpen(false);
        selectThought(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, selectThought]);
  const current =
    navItems.find((item) => item.to === location.pathname)?.label ?? "Settings";
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">✦</span>
          <span>BrainFlow</span>
          <span className="brand-beta">beta</span>
        </div>
        <div className="workspace-label">MY WORKSPACE</div>
        <nav aria-label="Primary navigation">
          {navItems.map(({ to, label, icon: Icon, shortcut }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
              {shortcut && <kbd>{shortcut}</kbd>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <NavLink
            to="/settings"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          >
            <Settings size={17} />
            <span>Settings</span>
          </NavLink>
          <div className="shortcut-card">
            <div className="shortcut-icon">
              <Command size={14} />
            </div>
            <div>
              <strong>Keyboard shortcuts</strong>
              <span>Work faster in BrainFlow</span>
            </div>
            <ChevronRight size={15} />
          </div>
          <div className="profile-row">
            <div className="avatar">JD</div>
            <div>
              <strong>Jordan Davis</strong>
              <span>Personal workspace</span>
            </div>
            <MoreHorizontal size={16} />
          </div>
        </div>
      </aside>
      <button
        className="mobile-menu"
        aria-label="Open navigation"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <Menu size={20} />
      </button>
      {mobileOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="eyebrow">
              {current} <span className="eyebrow-dot">/</span> Monday, June 16,
              2025
            </div>
            <h1>{current === "Today" ? "Good morning, Jordan" : current}</h1>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" aria-label="Help">
              <CircleHelp size={18} />
            </button>
            <Link className="new-thought-button" to="/dump">
              <Plus size={17} /> New thought <kbd>N</kbd>
            </Link>
          </div>
        </header>
        {children}
      </main>
      <ToastRegion />
    </div>
  );
}

function TodayPage() {
  const { thoughts, selectThought } = useBrainFlow();
  const active = thoughts.filter((t) => !t.completed);
  const completed = thoughts.filter((t) => t.completed);
  const urgent = active.filter((t) => t.category === "urgent");
  const high = active.filter((t) => t.priority >= 4);
  const progress = thoughts.length
    ? Math.round((completed.length / thoughts.length) * 100)
    : 0;
  return (
    <div className="page-stack">
      <section className="hero-banner">
        <div>
          <div className="hero-kicker">
            <Sparkles size={15} /> YOUR DAILY RESET
          </div>
          <h2>
            Your brain is{" "}
            <em>
              {Math.max(12, Math.min(99, 100 - active.length * 4))}% lighter.
            </em>
          </h2>
          <p>You’ve got this. Here’s the shape of your day at a glance.</p>
        </div>
        <div className="hero-orbit">
          <div className="orbit-dot orbit-dot-one" />
          <div className="orbit-dot orbit-dot-two" />
          <div className="orbit-core">✦</div>
        </div>
      </section>
      <section className="metric-grid">
        <Metric
          label="Total thoughts"
          value={thoughts.length}
          icon={<Hash size={17} />}
        />
        <Metric
          label="Tasks in motion"
          value={active.filter((t) => t.category === "task").length}
          icon={<ListTodo size={17} />}
        />
        <Metric
          label="Goals to chase"
          value={active.filter((t) => t.category === "goal").length}
          icon={<Target size={17} />}
          accent="yellow"
        />
        <Metric
          label="Need your eye"
          value={urgent.length}
          icon={<Zap size={17} />}
          accent="coral"
        />
      </section>
      <div className="dashboard-grid">
        <section className="panel progress-panel">
          <PanelHeading
            title="Your progress"
            action="View completed"
            to="/completed"
          />
          <div className="progress-ring-wrap">
            <ProgressRing progress={progress} />
            <div>
              <span className="progress-label">Weekly momentum</span>
              <strong>
                {progress === 0 ? "Ready to begin" : `${progress}% complete`}
              </strong>
              <span className="muted-text">
                {completed.length
                  ? "Keep the momentum going."
                  : "Small steps count as progress."}
              </span>
            </div>
          </div>
          <div className="progress-foot">
            <span>
              <span className="status-dot mint" /> {completed.length} completed
            </span>
            <span>{active.length} remaining</span>
          </div>
        </section>
        <section className="panel">
          <PanelHeading
            title="Today’s focus"
            action="See all"
            to="/organized"
          />
          {active.slice(0, 3).map((thought) => (
            <CompactThought
              key={thought.id}
              thought={thought}
              onClick={() => selectThought(thought)}
            />
          ))}
          {active.length === 0 && (
            <EmptyState
              icon="✦"
              title="A clear mind is a superpower"
              copy="Add a thought when something new comes up."
              action="Capture a thought"
              to="/dump"
            />
          )}
        </section>
        <section className="panel wide-panel">
          <PanelHeading
            title="High priority"
            action="Open board"
            to="/organized"
          />
          {high.slice(0, 4).map((thought) => (
            <CompactThought
              key={thought.id}
              thought={thought}
              onClick={() => selectThought(thought)}
            />
          ))}
          {high.length === 0 && (
            <EmptyState
              icon="◌"
              title="No fires to put out"
              copy="You’re all caught up on high-priority work."
            />
          )}
        </section>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  icon,
  accent = "mint",
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className={`metric-card metric-${accent}`}>
      <div className="metric-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value.toString().padStart(2, "0")}</strong>
      </div>
      <ArrowRight size={15} className="metric-arrow" />
    </div>
  );
}
function PanelHeading({
  title,
  action,
  to,
}: {
  title: string;
  action?: string;
  to?: string;
}) {
  return (
    <div className="panel-heading">
      <h3>{title}</h3>
      {action && to && (
        <Link to={to}>
          {action} <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}
function ProgressRing({ progress }: { progress: number }) {
  return (
    <div
      className="progress-ring"
      style={{ "--progress": `${progress * 3.6}deg` } as React.CSSProperties}
    >
      <div>
        <strong>{progress}%</strong>
        <span>done</span>
      </div>
    </div>
  );
}
function CompactThought({
  thought,
  onClick,
}: {
  thought: Thought;
  onClick: () => void;
}) {
  const meta = categories[thought.category];
  return (
    <button className="compact-thought" onClick={onClick}>
      <span className="thought-check" style={{ borderColor: meta.color }} />{" "}
      <span className="compact-title">{thought.title}</span>
      {thought.dueDate && (
        <span className="due-chip">
          <CalendarDays size={12} /> {formatDate(thought.dueDate)}
        </span>
      )}
      <span className="priority-pips">
        {[1, 2, 3, 4, 5].map((n) => (
          <i
            key={n}
            className={n <= thought.priority ? `pip-${thought.priority}` : ""}
          />
        ))}
      </span>
    </button>
  );
}

function BrainDumpPage() {
  const { addThoughts } = useBrainFlow();
  const [text, setText] = useState("");
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();
  const submit = () => {
    if (!text.trim()) return;
    setProcessing(true);
    window.setTimeout(() => {
      addThoughts(text);
      setProcessing(false);
      navigate("/organized");
    }, 1400);
  };
  return (
    <div className="dump-layout">
      <section className="dump-card">
        <div className="dump-intro">
          <div className="eyebrow accent-eyebrow">
            <span className="pulse-dot" /> CLEAR THE CACHE
          </div>
          <h2>
            Put it all down.
            <br />
            <em>We’ll sort it out.</em>
          </h2>
          <p>
            No filters. No perfect sentences. Just get it out of your head and
            onto the page.
          </p>
        </div>
        <label className="sr-only" htmlFor="brain-dump">
          Your brain dump
        </label>
        <textarea
          id="brain-dump"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={
            "What’s on your mind? Dump everything here. Don’t organize it."
          }
          rows={10}
        />
        <div className="dump-footer">
          <span>
            {text.length
              ? `${text.length} characters`
              : "Tip: one thought per line works great"}
          </span>
          <button
            className="primary-button"
            disabled={!text.trim() || processing}
            onClick={submit}
          >
            {processing ? (
              <>
                <span className="spinner" /> Organizing your brain...
              </>
            ) : (
              <>
                ✨ Organize My Brain <ArrowRight size={17} />
              </>
            )}
          </button>
        </div>
      </section>
      <aside className="dump-aside">
        <div className="aside-illustration">
          <span>✦</span>
          <span>◌</span>
          <span>⌁</span>
          <div>🧠</div>
        </div>
        <h3>
          A little chaos
          <br />
          <em>is a good thing.</em>
        </h3>
        <p>
          BrainFlow will turn your stream of consciousness into a map you can
          actually act on.
        </p>
        <div className="category-legend">
          {(Object.keys(categories) as Category[]).map((key) => (
            <div key={key}>
              <span style={{ color: categories[key].color }}>
                {categories[key].icon}
              </span>
              {categories[key].label}
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

function OrganizedPage() {
  const { thoughts, selectThought, updateThought, deleteThought } =
    useBrainFlow();
  const [query, setQuery] = useState("");
  const filtered = thoughts.filter(
    (t) =>
      !t.completed &&
      `${t.title} ${t.details}`.toLowerCase().includes(query.toLowerCase()),
  );
  const onDragEnd = useCallback(
    (event: DragEndEvent) => {
      const category = event.over?.id as Category | undefined;
      const id = event.active.id as string;
      if (category && categories[category]) updateThought(id, { category });
    },
    [updateThought],
  );
  return (
    <div className="page-stack">
      <div className="page-toolbar">
        <p className="muted-text">
          Everything you’ve captured, now with a little more shape.
        </p>
        <div className="toolbar-actions">
          <div className="search-box">
            <Search size={16} />
            <input
              data-search
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search thoughts"
            />
            <kbd>/</kbd>
          </div>
        </div>
      </div>
      <DndContext onDragEnd={onDragEnd}>
        <div className="board">
          {(Object.keys(categories) as Category[]).map((category) => (
            <BoardColumn
              key={category}
              category={category}
              thoughts={filtered.filter((t) => t.category === category)}
              onSelect={selectThought}
              onComplete={(id) =>
                updateThought(id, {
                  completed: true,
                  completedAt: new Date().toISOString(),
                })
              }
            />
          ))}
        </div>
      </DndContext>
      {thoughts.length === 0 && (
        <EmptyState
          icon="✦"
          title="Your board is waiting"
          copy="Start with a brain dump and your thoughts will land here."
          action="Start dumping"
          to="/dump"
        />
      )}
      <SelectedDrawer
        thoughts={thoughts}
        selectThought={selectThought}
        updateThought={updateThought}
        deleteThought={deleteThought}
      />
    </div>
  );
}
function SelectedDrawer({
  thoughts,
  selectThought,
  updateThought,
  deleteThought,
}: {
  thoughts: Thought[];
  selectThought: (thought: Thought | null) => void;
  updateThought: (id: string, patch: Partial<Thought>) => void;
  deleteThought: (id: string) => void;
}) {
  const { selectedThought } = useBrainFlow();
  if (!selectedThought) return null;
  const fresh =
    thoughts.find((t) => t.id === selectedThought.id) ?? selectedThought;
  return (
    <ThoughtDrawer
      thought={fresh}
      onClose={() => selectThought(null)}
      onSave={(patch) => updateThought(fresh.id, patch)}
      onDelete={() => deleteThought(fresh.id)}
    />
  );
}
function BoardColumn({
  category,
  thoughts,
  onSelect,
  onComplete,
}: {
  category: Category;
  thoughts: Thought[];
  onSelect: (t: Thought) => void;
  onComplete: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: category });
  const meta = categories[category];
  return (
    <section
      ref={setNodeRef}
      className={`board-column ${isOver ? "column-over" : ""}`}
    >
      <div className="column-heading">
        <span
          className="category-icon"
          style={{ color: meta.color, background: meta.tint }}
        >
          {meta.icon}
        </span>
        <div>
          <h3>{meta.label}</h3>
          <span>
            {thoughts.length.toString().padStart(2, "0")}{" "}
            {thoughts.length === 1 ? "thought" : "thoughts"}
          </span>
        </div>
        <button className="column-add" aria-label={`Add ${meta.label}`}>
          <Plus size={15} />
        </button>
      </div>
      <div className="column-cards">
        {thoughts.map((thought) => (
          <DraggableThought
            key={thought.id}
            thought={thought}
            onSelect={onSelect}
            onComplete={onComplete}
          />
        ))}
        {thoughts.length === 0 && (
          <div className="column-empty">Drop thoughts here</div>
        )}
      </div>
    </section>
  );
}
function DraggableThought({
  thought,
  onSelect,
  onComplete,
}: {
  thought: Thought;
  onSelect: (t: Thought) => void;
  onComplete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: thought.id });
  return (
    <article
      ref={setNodeRef}
      style={{
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
      }}
      className={`thought-card ${isDragging ? "dragging" : ""}`}
      {...listeners}
      {...attributes}
    >
      <div className="thought-card-top">
        <span
          className="priority-label"
          style={{
            color:
              thought.priority >= 4
                ? "var(--color-coral)"
                : "var(--color-muted)",
          }}
        >
          {thought.priority >= 4 ? "High priority" : "P" + thought.priority}
        </span>
        <button className="more-button" aria-label="Open thought menu">
          <MoreHorizontal size={16} />
        </button>
      </div>
      <button
        className="thought-card-title"
        onClick={(event) => {
          event.stopPropagation();
          onSelect(thought);
        }}
      >
        {thought.title}
      </button>
      <p>{thought.details}</p>
      <div className="thought-card-foot">
        <button
          className="round-check"
          aria-label="Mark complete"
          onClick={(event) => {
            event.stopPropagation();
            onComplete(thought.id);
          }}
        >
          <Check size={13} />
        </button>
        {thought.dueDate ? (
          <span className="card-date">
            <CalendarDays size={12} />
            {formatDate(thought.dueDate)}
          </span>
        ) : (
          <span />
        )}
      </div>
    </article>
  );
}

function ThoughtDrawer({
  thought,
  onClose,
  onSave,
  onDelete,
}: {
  thought: Thought;
  onClose: () => void;
  onSave: (patch: Partial<Thought>) => void;
  onDelete: () => void;
}) {
  const [title, setTitle] = useState(thought.title);
  const [details, setDetails] = useState(thought.details);
  const [priority, setPriority] = useState(thought.priority);
  const [dueDate, setDueDate] = useState(thought.dueDate ?? "");
  return (
    <>
      <button
        className="drawer-backdrop"
        aria-label="Close details"
        onClick={onClose}
      />
      <aside className="thought-drawer" aria-label="Thought details">
        <div className="drawer-head">
          <span className="eyebrow">THOUGHT DETAILS</span>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close drawer"
          >
            <X size={18} />
          </button>
        </div>
        <label>
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label>
          Details
          <textarea
            rows={6}
            value={details}
            onChange={(event) => setDetails(event.target.value)}
          />
        </label>
        <label>
          Due date
          <input
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </label>
        <div className="drawer-label">Priority</div>
        <div className="priority-picker">
          {[1, 2, 3, 4, 5].map((level) => (
            <button
              key={level}
              className={level === priority ? "selected" : ""}
              onClick={() => setPriority(level)}
            >
              {level}
            </button>
          ))}
        </div>
        <div className="drawer-actions">
          <button className="danger-button" onClick={onDelete}>
            <Trash2 size={15} /> Delete
          </button>
          <button
            className="primary-button"
            onClick={() => {
              onSave({
                title,
                details,
                priority,
                dueDate: dueDate || undefined,
              });
              onClose();
            }}
          >
            Save changes
          </button>
        </div>
      </aside>
    </>
  );
}

function BrainMapPage() {
  const { thoughts, selectThought } = useBrainFlow();
  const active = thoughts.filter((t) => !t.completed);
  const nodes: Node[] = [
    {
      id: "brain",
      type: "brain",
      position: { x: 440, y: 230 },
      data: { label: "My Brain" },
    },
    ...(Object.keys(categories) as Category[]).map((category, index) => ({
      id: category,
      type: "category",
      position: { x: 120 + (index % 3) * 330, y: index < 3 ? 40 : 420 },
      data: {
        label: categories[category].label,
        icon: categories[category].icon,
        color: categories[category].color,
        count: active.filter((t) => t.category === category).length,
      },
    })),
    ...active.map((thought, index) => ({
      id: thought.id,
      type: "thought",
      position: { x: 50 + (index % 5) * 210, y: 150 + (index % 3) * 125 },
      data: {
        label: thought.title,
        category: thought.category,
        color: categories[thought.category].color,
        thought,
      },
    })),
  ];
  const edges: Edge[] = [
    ...(Object.keys(categories) as Category[]).map((category) => ({
      id: `brain-${category}`,
      source: "brain",
      target: category,
      animated: true,
      style: { stroke: categories[category].color, strokeWidth: 1.5 },
    })),
    ...active.map((thought) => ({
      id: `${thought.category}-${thought.id}`,
      source: thought.category,
      target: thought.id,
      animated: true,
      style: { stroke: categories[thought.category].color, opacity: 0.5 },
    })),
  ];
  return (
    <div className="map-page">
      <div className="map-intro">
        <div>
          <div className="eyebrow accent-eyebrow">
            ✦ YOUR THOUGHT CONSTELLATION
          </div>
          <h2>See how it all connects.</h2>
          <p>
            Drag the map around. Zoom into a category. Click any thought to open
            it.
          </p>
        </div>
        <div className="map-legend">
          <span>
            <i className="legend-line" /> Live thought
          </span>
          <span>
            <i className="legend-node" /> Category
          </span>
        </div>
      </div>
      <div className="map-canvas">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={{
            brain: BrainNode,
            category: CategoryNode,
            thought: ThoughtNode,
          }}
          onNodeClick={(_, node) =>
            node.data.thought && selectThought(node.data.thought as Thought)
          }
          fitView
        >
          <Background color="var(--color-border)" gap={28} size={1} />
          <Controls />
        </ReactFlow>
      </div>
      <div className="map-tip">
        <ZoomIn size={16} />
        <span>Pan and zoom to explore</span>
        <span className="tip-key">Scroll to zoom</span>
      </div>
    </div>
  );
}
function BrainNode({ data }: { data: { label: string } }) {
  return (
    <div className="brain-node">
      <Handle type="source" position={Position.Top} />
      <div className="brain-node-orb">🧠</div>
      <strong>{data.label}</strong>
      <span>everything starts here</span>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
function CategoryNode({
  data,
}: {
  data: { label: string; icon: string; color: string; count: number };
}) {
  return (
    <div className="category-node" style={{ borderColor: data.color }}>
      <Handle type="target" position={Position.Bottom} />
      <span style={{ color: data.color }}>{data.icon}</span>
      <strong>{data.label}</strong>
      <small>{data.count} active</small>
      <Handle type="source" position={Position.Top} />
    </div>
  );
}
function ThoughtNode({
  data,
}: {
  data: { label: string; color: string; thought: Thought };
}) {
  return (
    <div className="map-thought-node">
      <Handle type="target" position={Position.Top} />
      <i style={{ background: data.color }} />
      <span>{data.label}</span>
    </div>
  );
}

function FocusPage() {
  const { thoughts, updateThought } = useBrainFlow();
  const tasks = thoughts.filter(
    (t) => !t.completed && (t.category === "task" || t.category === "urgent"),
  );
  const [selected, setSelected] = useState(tasks[0]?.id ?? "");
  const [minutes, setMinutes] = useState(25);
  const [custom, setCustom] = useState("");
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const setDuration = (nextMinutes: number) => {
    setMinutes(nextMinutes);
    setSeconds(nextMinutes * 60);
    setRunning(false);
  };
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () =>
        setSeconds((current) => {
          if (current <= 1) {
            window.clearInterval(timer);
            setRunning(false);
            setFinished(true);
            return 0;
          }
          return current - 1;
        }),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [running]);
  const display = `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
  const finish = () => {
    if (selected)
      updateThought(selected, {
        completed: true,
        completedAt: new Date().toISOString(),
      });
    setRunning(false);
    setFinished(true);
  };
  return (
    <div className="focus-page">
      <div className="focus-header">
        <div className="eyebrow accent-eyebrow">
          <span className="pulse-dot" /> DEEP WORK MODE
        </div>
        <h2>One thing at a time.</h2>
        <p>Protect your attention. The rest can wait.</p>
      </div>
      <div className="focus-card">
        {finished ? (
          <div className="celebration">
            <div className="celebration-mark">✦</div>
            <h3>That’s a wrap.</h3>
            <p>Nice work showing up for yourself. Your focus compounds.</p>
            <button
              className="primary-button"
              onClick={() => {
                setFinished(false);
                setSeconds(minutes * 60);
              }}
            >
              Start another session <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <>
            <div className="focus-task-select">
              <label htmlFor="focus-task">FOCUSING ON</label>
              <select
                id="focus-task"
                value={selected}
                onChange={(event) => setSelected(event.target.value)}
              >
                {tasks.map((task) => (
                  <option value={task.id} key={task.id}>
                    {task.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="timer-wrap">
              <div
                className={`timer-ring ${running ? "timer-running" : ""}`}
                style={
                  {
                    "--timer-progress": `${(seconds / (minutes * 60)) * 360}deg`,
                  } as React.CSSProperties
                }
              >
                <div>
                  <strong>{display}</strong>
                  <span>{running ? "in focus" : "ready when you are"}</span>
                </div>
              </div>
            </div>
            <div className="preset-row">
              {[25, 45, 60].map((preset) => (
                <button
                  key={preset}
                  className={minutes === preset ? "selected" : ""}
                  onClick={() => setDuration(preset)}
                >
                  {preset}m
                </button>
              ))}
              <label className={`custom-preset ${custom ? "selected" : ""}`}>
                <input
                  type="number"
                  min="1"
                  max="180"
                  placeholder="Custom"
                  value={custom}
                  onChange={(event) => {
                    setCustom(event.target.value);
                    if (event.target.value)
                      setDuration(Number(event.target.value));
                  }}
                />
                <span>min</span>
              </label>
            </div>
            <div className="focus-actions">
              <button
                className="secondary-button"
                onClick={() => setRunning(!running)}
                disabled={!selected}
              >
                {running
                  ? "Pause"
                  : seconds < minutes * 60
                    ? "Resume"
                    : "Start focus"}{" "}
                <Clock3 size={16} />
              </button>
              <button
                className="finish-button"
                onClick={finish}
                disabled={!selected}
              >
                Finish early
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function CompletedPage() {
  const { thoughts, updateThought, deleteThought } = useBrainFlow();
  const completed = thoughts.filter((t) => t.completed);
  return (
    <div className="page-stack">
      <div className="archive-banner">
        <div>
          <div className="eyebrow">A LOOK BACK</div>
          <h2>Proof you can do hard things.</h2>
          <p>
            Every checked box is a small vote for the person you’re becoming.
          </p>
        </div>
        <div className="archive-count">
          <strong>{completed.length.toString().padStart(2, "0")}</strong>
          <span>completed</span>
        </div>
      </div>
      <section className="panel archive-list">
        {completed.map((thought) => (
          <div className="archive-row" key={thought.id}>
            <span className="done-check">
              <Check size={14} />
            </span>
            <div>
              <strong>{thought.title}</strong>
              <span>
                Completed {formatDate(thought.completedAt ?? thought.createdAt)}
              </span>
            </div>
            <button
              className="text-button"
              onClick={() =>
                updateThought(thought.id, {
                  completed: false,
                  completedAt: undefined,
                })
              }
            >
              <RotateCcw size={14} /> Restore
            </button>
            <button
              className="icon-button"
              onClick={() => deleteThought(thought.id)}
              aria-label="Delete completed thought"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        {completed.length === 0 && (
          <EmptyState
            icon="✓"
            title="Your wins will live here"
            copy="Complete a thought and come back to see your momentum."
          />
        )}
      </section>
    </div>
  );
}
function SettingsPage() {
  const { resetData } = useBrainFlow();
  return (
    <div className="settings-layout">
      <section className="panel settings-card">
        <div className="settings-icon">
          <Settings size={20} />
        </div>
        <div>
          <h2>Workspace settings</h2>
          <p className="muted-text">
            BrainFlow is private to this browser. Your data is stored locally on
            this device.
          </p>
        </div>
        <div className="settings-section">
          <div>
            <strong>Demo workspace</strong>
            <span>Restore the original BrainFlow examples.</span>
          </div>
          <button className="secondary-button" onClick={resetData}>
            Restore demo data <RotateCcw size={15} />
          </button>
        </div>
        <div className="settings-section">
          <div>
            <strong>Keyboard shortcuts</strong>
            <span>N new thought · D dump · F focus · / search · Esc close</span>
          </div>
          <span className="status-pill">
            <Check size={13} /> Enabled
          </span>
        </div>
      </section>
    </div>
  );
}

function EmptyState({
  icon,
  title,
  copy,
  action,
  to,
}: {
  icon: string;
  title: string;
  copy: string;
  action?: string;
  to?: string;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{copy}</p>
      {action && to && (
        <Link className="secondary-button" to={to}>
          {action} <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}
function ToastRegion() {
  const { toast, dismissToast } = useBrainFlow();
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          className="toast"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
        >
          <span className="toast-check">
            <Check size={14} />
          </span>
          {toast}
          <button onClick={dismissToast} aria-label="Dismiss notification">
            <X size={14} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

export default App;
