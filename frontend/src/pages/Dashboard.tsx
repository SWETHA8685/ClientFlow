
import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  ListTodo,
  Plus,
  Users,
  Activity,
  Target,
  TrendingUp,
} from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { clientApi, taskApi } from "../services/api";
import type { Client, Task } from "../types";
import StatusBadge from "../components/StatusBadge";

export default function Dashboard() {
  const [clients, setClients] = useState<Client[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = async () => {
    setLoading(true);
    setError("");

    try {
      const [clientData, taskData] = await Promise.all([
        clientApi.list(),
        taskApi.list(),
      ]);

      setClients(clientData);
      setTasks(taskData);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const completed = useMemo(
    () => tasks.filter((task) => task.status === "Completed").length,
    [tasks]
  );

  const pending = useMemo(
    () => tasks.filter((task) => task.status === "Pending").length,
    [tasks]
  );

  const inProgress = useMemo(
    () => tasks.filter((task) => task.status === "In Progress").length,
    [tasks]
  );

  const completionRate = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const recentTasks = tasks.slice(0, 5);

  const taskStatusData = [
    { label: "Completed", count: completed, color: "completed-bar" },
    { label: "In Progress", count: inProgress, color: "progress-bar" },
    { label: "Pending", count: pending, color: "pending-bar" },
  ];

  return (
    <div className="page-stack">
      <div className="welcome-row">
        <div>
          <p className="eyebrow">YOUR BUSINESS AT A GLANCE</p>
          <h1>Good to see you again.</h1>
          <p className="muted">
            Here’s what’s happening across your client workspace.
          </p>
        </div>

        <Link className="primary-button" to="/clients">
          <Plus size={17} /> Add a client
        </Link>
      </div>

      {error && (
        <div className="alert error">
          {error}
          <button onClick={() => void refresh()}>Try again</button>
        </div>
      )}

      {loading ? (
        <div className="loading-card">Loading your workspace…</div>
      ) : (
        <>
          {/* Statistics */}
          <div className="stats-grid">
            <Stat
              icon={<Users />}
              label="Total clients"
              value={clients.length}
              note="Across your workspace"
              tone="purple"
            />

            <Stat
              icon={<ListTodo />}
              label="Total tasks"
              value={tasks.length}
              note="All tracked work"
              tone="blue"
            />

            <Stat
              icon={<Clock3 />}
              label="In progress"
              value={inProgress}
              note={`${pending} pending tasks`}
              tone="orange"
            />

            <Stat
              icon={<CheckCircle2 />}
              label="Completed"
              value={completed}
              note={
                tasks.length
                  ? `${completionRate}% of all tasks`
                  : "No tasks completed yet"
              }
              tone="green"
            />
          </div>

          {/* Analytics */}
          <div className="dashboard-grid analytics-grid">
            <section className="panel analytics-panel">
              <div className="panel-heading">
                <div>
                  <h2>Task progress</h2>
                  <p className="muted small">
                    Your overall task completion
                  </p>
                </div>
                <div className="analytics-icon purple">
                  <Target size={19} />
                </div>
              </div>

              <div className="completion-content">
                <div
  className="completion-ring"
  style={{
    background: `conic-gradient(#7257df ${completionRate}%, #eeeaf7 ${completionRate}% 100%)`,
  }}
>
                  <div className="completion-ring-inner">
                    <strong>{completionRate}%</strong>
                    <span>Completed</span>
                  </div>
                </div>

                <div className="completion-details">
                  <div>
                    <strong>{completed}</strong>
                    <span>Completed tasks</span>
                  </div>
                  <div>
                    <strong>{tasks.length - completed}</strong>
                    <span>Remaining tasks</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="panel analytics-panel">
              <div className="panel-heading">
                <div>
                  <h2>Task breakdown</h2>
                  <p className="muted small">
                    Tasks grouped by their current status
                  </p>
                </div>
                <div className="analytics-icon blue">
                  <Activity size={19} />
                </div>
              </div>

              <div className="status-chart">
                {taskStatusData.map((item) => {
                  const percentage = tasks.length
                    ? Math.round((item.count / tasks.length) * 100)
                    : 0;

                  return (
                    <div className="status-chart-item" key={item.label}>
                      <div className="status-chart-heading">
                        <span>
                          <span className={`chart-dot ${item.color}`} />
                          {item.label}
                        </span>
                        <strong>
                          {item.count}
                          <small>{percentage}%</small>
                        </strong>
                      </div>

                      <div className="chart-track">
                        <div
                          className={`chart-fill ${item.color}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="chart-footer">
                <TrendingUp size={16} />
                <span>{tasks.length} tasks tracked in your workspace</span>
              </div>
            </section>
          </div>

          {/* Recent tasks and clients */}
          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent tasks</h2>
                  <p className="muted small">
                    The latest work across your clients
                  </p>
                </div>

                <Link className="text-link" to="/tasks">
                  View all <ArrowUpRight size={15} />
                </Link>
              </div>

              {recentTasks.length ? (
                <div className="task-list">
                  {recentTasks.map((task) => (
                    <div className="task-row" key={task.id}>
                      <div className="task-symbol">
                        <CheckCircle2 size={17} />
                      </div>

                      <div className="task-info">
                        <strong>{task.title}</strong>
                        <span>
                          {task.client_name || "No client assigned"}
                          {task.due_date ? ` · Due ${task.due_date}` : ""}
                        </span>
                      </div>

                      <StatusBadge status={task.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <Empty text="No tasks yet. Add a task to start tracking work." />
              )}
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Client overview</h2>
                  <p className="muted small">
                    Your latest client relationships
                  </p>
                </div>

                <Link className="text-link" to="/clients">
                  View all <ArrowUpRight size={15} />
                </Link>
              </div>

              {clients.length ? (
                <div className="client-mini-list">
                  {clients.slice(0, 5).map((client) => (
                    <Link
                      to={`/clients/${client.id}`}
                      className="client-mini"
                      key={client.id}
                    >
                      <div className="client-avatar">
                        {client.name.slice(0, 1).toUpperCase()}
                      </div>

                      <div className="task-info">
                        <strong>{client.name}</strong>
                        <span>
                          {client.company || client.email || "Client"}
                        </span>
                      </div>

                      <StatusBadge status={client.status} />
                    </Link>
                  ))}
                </div>
              ) : (
                <Empty text="No clients yet. Your client list will appear here." />
              )}
            </section>
          </div>

          {/* Bottom call to action */}
          <div className="quick-strip">
            <div className="quick-icon">
              <BriefcaseBusiness size={20} />
            </div>

            <div>
              <strong>Stay on top of every relationship</strong>
              <p>
                Keep client information and follow-up tasks together in one
                workspace.
              </p>
            </div>

            <Link to="/clients" className="secondary-button">
              Manage clients <ArrowUpRight size={15} />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  note,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  note: string;
  tone: string;
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <ListTodo size={21} />
      </div>
      <p>{text}</p>
    </div>
  );
}
