import { useState, useEffect, useRef } from "react";
import "./App.css";

const PRIORITIES = ["low", "medium", "high"];

function parseDue(t) {
  if (!t.due_date) return null;
  const time = t.due_time ? t.due_time.slice(0, 5) : "23:59";
  return new Date(t.due_date.slice(0, 10) + "T" + time);
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(timeStr) {
  if (!timeStr) return "";
  const [h, m] = timeStr.slice(0, 5).split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function todayStr() {
  const d = new Date();
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

function nowTimeStr() {
  const d = new Date();
  return (
    String(d.getHours()).padStart(2, "0") +
    ":" +
    String(d.getMinutes()).padStart(2, "0")
  );
}

function Icon({ name }) {
  const props = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  switch (name) {
    case "search":
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
      );
    case "edit":
      return (
        <svg {...props}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />
        </svg>
      );
    case "trash":
      return (
        <svg {...props}>
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
          <path d="M19 6l-1 14H6L5 6" />
        </svg>
      );
    case "plus":
      return (
        <svg {...props}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case "chevron":
      return (
        <svg {...props} width={16} height={16}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      );
    case "close":
      return (
        <svg {...props}>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      );
    case "check":
      return (
        <svg {...props} strokeWidth={3}>
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      );
    case "clock":
      return (
        <svg {...props} strokeWidth={2.5}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "alert":
      return (
        <svg {...props} strokeWidth={2.5}>
          <path d="M12 3l10 18H2z" />
          <path d="M12 10v4M12 17.5v.01" />
        </svg>
      );
    default:
      return null;
  }
}

function Dropdown({ value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function onDocClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div className="dropdown" ref={ref}>
      <button
        type="button"
        className="dropdown-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className={"dot dot-" + value} />
        <span className="dropdown-label">{value}</span>
        <Icon name="chevron" />
      </button>
      {open && (
        <ul className="dropdown-menu" role="listbox">
          {options.map((o) => (
            <li
              key={o}
              role="option"
              aria-selected={o === value}
              className={"dropdown-option" + (o === value ? " selected" : "")}
              onClick={() => {
                onChange(o);
                setOpen(false);
              }}
            >
              <span className={"dot dot-" + o} />
              <span className="dropdown-label">{o}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [formError, setFormError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    fetch("/api/tasks")
      .then((res) => res.json())
      .then((data) => setTasks(data));
  }, []);

  useEffect(() => {
    if (!showModal) return;
    function onKey(e) {
      if (e.key === "Escape") closeModal();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showModal]);

  function closeModal() {
    setShowModal(false);
    setEditingTask(null);
    setTitle("");
    setPriority("medium");
    setDueDate("");
    setDueTime("");
    setFormError("");
  }

  function putTask(t, changes) {
    const next = { ...t, ...changes };
    return fetch("/api/tasks/" + t.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: next.title,
        priority: next.priority,
        due_date: next.due_date,
        due_time: next.due_time,
        done: next.done,
      }),
    }).then((res) => res.json());
  }

  function openEdit(t) {
    setEditingTask(t);
    setTitle(t.title);
    setPriority(t.priority);
    setDueDate(t.due_date ? t.due_date.slice(0, 10) : "");
    setDueTime(t.due_time ? t.due_time.slice(0, 5) : "");
    setFormError("");
    setShowModal(true);
  }

  function submitTask(e) {
    e.preventDefault();
    if (!title.trim()) {
      setFormError("Enter a task title.");
      return;
    }
    if (!dueDate) {
      setFormError("Pick a due date.");
      return;
    }
    const unchanged =
      editingTask &&
      dueDate === (editingTask.due_date || "").slice(0, 10) &&
      dueTime === (editingTask.due_time ? editingTask.due_time.slice(0, 5) : "");
    if (!unchanged && new Date(dueDate + "T" + (dueTime || "23:59")) < new Date()) {
      setFormError("Due date and time can't be in the past.");
      return;
    }
    if (editingTask) {
      putTask(editingTask, {
        title: title.trim(),
        priority: priority,
        due_date: dueDate,
        due_time: dueTime || null,
      }).then((updated) => {
        setTasks((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
        closeModal();
      });
      return;
    }
    fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title.trim(),
        priority: priority,
        due_date: dueDate,
        due_time: dueTime || null,
      }),
    })
      .then((res) => res.json())
      .then((task) => {
        setTasks((prev) => [task, ...prev]);
        closeModal();
      });
  }

  function toggleDone(t) {
    putTask(t, { done: !t.done }).then((updated) => {
      setTasks((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    });
  }

  function toggleAll() {
    const target = !allShownDone;
    const changing = shown.filter((t) => !!t.done !== target);
    Promise.all(changing.map((t) => putTask(t, { done: target }))).then(
      (updatedList) => {
        setTasks((prev) =>
          prev.map((x) => updatedList.find((u) => u.id === x.id) || x)
        );
      }
    );
  }

  function deleteTask(id) {
    fetch("/api/tasks/" + id, { method: "DELETE" }).then(() => {
      setTasks((prev) => prev.filter((x) => x.id !== id));
    });
  }

  const now = new Date();
  function isOverdue(t) {
    const due = parseDue(t);
    return !t.done && due !== null && due < now;
  }

  let shown = tasks;
  if (filter === "active") shown = shown.filter((t) => !t.done);
  if (filter === "done") shown = shown.filter((t) => t.done);
  if (query.trim()) {
    const q = query.trim().toLowerCase();
    shown = shown.filter((t) => t.title.toLowerCase().includes(q));
  }

  const allShownDone = shown.length > 0 && shown.every((t) => t.done);
  const someShownDone = shown.some((t) => t.done);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.done).length;
  const overdue = tasks.filter(isOverdue).length;
  const inProgress = total - completed - overdue;
  const pending = total - completed;
  const rate = total ? Math.round((completed / total) * 100) : 0;
  const CIRCUMFERENCE = 2 * Math.PI * 48;

  return (
    <div className="main">
      <header className="page-header">
        <div>
          <h1>Task Tracker</h1>
          <p className="subtitle">Stay on top of your work, every day.</p>
        </div>
      </header>

      <section className="stats">
        <div className="stat-card stat-total">
          <span className="stat-label">Total Tasks</span>
          <div className="stat-row">
            <span className="stat-number">{total}</span>
            <span className="stat-icon stat-icon-total">
              <Icon name="check" />
            </span>
          </div>
        </div>
        <div className="stat-card stat-progress">
          <span className="stat-label">In Progress</span>
          <div className="stat-row">
            <span className="stat-number">{inProgress}</span>
            <span className="stat-icon">
              <Icon name="clock" />
            </span>
          </div>
        </div>
        <div className="stat-card stat-overdue">
          <span className="stat-label">Overdue</span>
          <div className="stat-row">
            <span className="stat-number">{overdue}</span>
            <span className="stat-icon">
              <Icon name="alert" />
            </span>
          </div>
        </div>
        <div className="stat-card stat-completed">
          <span className="stat-label">Completed</span>
          <div className="stat-row">
            <span className="stat-number">{completed}</span>
            <span className="stat-icon stat-icon-completed">
              <Icon name="check" />
            </span>
          </div>
        </div>
      </section>

      <div className="dashboard">
        <section className="panel tasks-panel">
          <div className="panel-header">
            <h2>Your Tasks</h2>
            <button className="btn-dark" onClick={() => setShowModal(true)}>
              <Icon name="plus" />
              Add task
            </button>
          </div>

          <div className="filters">
            <button
              onClick={() => setFilter("all")}
              className={"pill" + (filter === "all" ? " pill-active" : "")}
            >
              All
            </button>
            <button
              onClick={() => setFilter("active")}
              className={"pill" + (filter === "active" ? " pill-active" : "")}
            >
              Active
            </button>
            <button
              onClick={() => setFilter("done")}
              className={"pill" + (filter === "done" ? " pill-active" : "")}
            >
              Done
            </button>
            <label className="search">
              <Icon name="search" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tasks..."
                aria-label="Search tasks"
              />
            </label>
          </div>

          <div className="table-wrap">
            <table className="task-table">
              <thead>
                <tr>
                  <th className="col-check">
                    <input
                      type="checkbox"
                      aria-label="Select all tasks"
                      checked={allShownDone}
                      ref={(el) => {
                        if (el) el.indeterminate = someShownDone && !allShownDone;
                      }}
                      onChange={toggleAll}
                      disabled={shown.length === 0}
                    />
                  </th>
                  <th>Task</th>
                  <th>Priority</th>
                  <th>Due</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={5} className="empty">
                      {tasks.length === 0
                        ? "No tasks yet. Add your first one."
                        : "No tasks match your search or filter."}
                    </td>
                  </tr>
                )}
                {shown.map((t) => (
                  <tr key={t.id} className={isOverdue(t) ? "row-overdue" : undefined}>
                    <td className="col-check">
                      <input
                        type="checkbox"
                        aria-label={"Mark " + t.title + " as done"}
                        checked={!!t.done}
                        onChange={() => toggleDone(t)}
                      />
                    </td>
                    <td className={t.done ? "task-title task-done" : "task-title"}>
                      {t.title}
                    </td>
                    <td>
                      <span className={"badge badge-" + t.priority}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="due">
                      <span>{formatDate(t.due_date)}</span>
                      {t.due_time && (
                        <span className="due-time">
                          <Icon name="clock" />
                          {formatTime(t.due_time)}
                        </span>
                      )}
                      {isOverdue(t) && (
                        <span className="overdue-tag">
                          <Icon name="alert" />
                          Overdue
                        </span>
                      )}
                    </td>
                    <td className="col-actions">
                      <button
                        className="icon-btn"
                        aria-label={"Edit " + t.title}
                        onClick={() => openEdit(t)}
                      >
                        <Icon name="edit" />
                      </button>
                      <button
                        className="icon-btn"
                        aria-label={"Delete " + t.title}
                        onClick={() => deleteTask(t.id)}
                      >
                        <Icon name="trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="panel stats-panel">
          <h2>Quick Stats</h2>
          <div className="donut">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle className="donut-track" cx="60" cy="60" r="48" />
              <circle
                className="donut-value"
                cx="60"
                cy="60"
                r="48"
                strokeDasharray={(rate / 100) * CIRCUMFERENCE + " " + CIRCUMFERENCE}
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div className="donut-center">
              <strong>{rate}%</strong>
              <span>Completion Rate</span>
            </div>
          </div>
          <ul className="legend">
            <li>
              <span className="legend-dot legend-completed" />
              <span className="legend-name">Completed</span>
              <span className="legend-count">{completed}</span>
            </li>
            <li>
              <span className="legend-dot legend-pending" />
              <span className="legend-name">Pending</span>
              <span className="legend-count">{pending}</span>
            </li>
          </ul>
        </aside>
      </div>

      {showModal && (
        <div className="modal-overlay" onMouseDown={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 id="modal-title">{editingTask ? "Edit task" : "Add task"}</h2>
              <button className="icon-btn" aria-label="Close" onClick={closeModal}>
                <Icon name="close" />
              </button>
            </div>

            <form onSubmit={submitTask} noValidate>
              <label className="field">
                <span>Task</span>
                <input
                  autoFocus
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What needs to be done?"
                />
              </label>

              <div className="field">
                <span>Priority</span>
                <Dropdown value={priority} options={PRIORITIES} onChange={setPriority} />
              </div>

              <div className="field-row">
                <label className="field">
                  <span>Due date</span>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    min={todayStr()}
                    aria-required="true"
                  />
                </label>
                <label className="field">
                  <span>Due time (optional)</span>
                  <input
                    type="time"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    min={dueDate === todayStr() ? nowTimeStr() : undefined}
                  />
                </label>
              </div>

              {formError && (
                <p className="form-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="modal-actions">
                <button type="button" className="btn-ghost" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingTask ? "Save changes" : "Add task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
