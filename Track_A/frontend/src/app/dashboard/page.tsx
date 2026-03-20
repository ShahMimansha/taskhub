'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import {
  Plus, Search, Filter, LogOut, CheckCircle2,
  Circle, Clock, Loader2, MoreHorizontal, Trash2,
  Pencil, ChevronLeft, ChevronRight, LayoutGrid, List,
  X, CalendarDays, ArrowUpDown
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTasks } from '@/hooks/useTasks';
import { logoutUser } from '@/lib/auth';
import { createTask, updateTask, deleteTask, toggleTask } from '@/lib/tasks';
import { Task, TaskStatus, Priority, CreateTaskData, UpdateTaskData, TaskFilters } from '@/types';
import { useRouter } from 'next/navigation';
import { format, isPast, isToday } from 'date-fns';
import TaskModal from '@/components/tasks/TaskModal';
import DeleteModal from '@/components/tasks/DeleteModal';

const STATUS_LABELS: Record<TaskStatus, string> = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
};

const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
};

export default function DashboardPage() {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const { tasks, pagination, loading, loadTasks, updateTaskInList, removeTaskFromList, addTaskToList, setPagination } = useTasks();
  const [filters, setFilters] = useState<TaskFilters>({ page: 1, limit: 9 });
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const searchDebounce = useRef<NodeJS.Timeout | null>(null);

  // Load tasks on filter change
  useEffect(() => {
    loadTasks(filters);
  }, [filters, loadTasks]);

  // Debounced search
  const handleSearchChange = useCallback((val: string) => {
    setSearch(val);
    if (searchDebounce.current) clearTimeout(searchDebounce.current);
    searchDebounce.current = setTimeout(() => {
      setFilters((p) => ({ ...p, search: val || undefined, page: 1 }));
    }, 380);
  }, []);

  async function handleLogout() {
    await logoutUser();
    setUser(null);
    router.push('/auth/login');
  }

async function handleCreate(data: CreateTaskData) {
    try {
      const task = await createTask(data);
      addTaskToList(task);
      setPagination((p) => p ? { ...p, total: p.total + 1 } : p);
      toast.success('Task created.');
      setModalOpen(false);
    } catch {
      toast.error('Failed to create task.');
    }
  }

  async function handleUpdate(id: string, data: UpdateTaskData) {
    try {
      const task = await updateTask(id, data);
      updateTaskInList(task);
      toast.success('Task updated.');
      setEditTask(null);
    } catch {
      toast.error('Failed to update task.');
    }
  }

  async function handleToggle(task: Task) {
    setActionLoading(task.id);
    try {
      const updated = await toggleTask(task.id);
      updateTaskInList(updated);
    } catch {
      toast.error('Failed to update status.');
    } finally {
      setActionLoading(null);
    }
  }

 async function handleDelete(task: Task) {
    setActionLoading(task.id);
    try {
      await deleteTask(task.id);
      removeTaskFromList(task.id);
      setPagination((p) => p ? { ...p, total: Math.max(0, p.total - 1) } : p);
      toast.success('Task deleted.');
      setDeleteTarget(null);
    } catch {
      toast.error('Failed to delete task.');
    } finally {
      setActionLoading(null);
    }
  }

  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;
  const inProgressCount = tasks.filter((t) => t.status === 'IN_PROGRESS').length;

  return (
    <div className="dash-root">
      <style>{`
        .dash-root {
          min-height: 100vh;
          background: var(--bg);
          display: flex;
          flex-direction: column;
        }

        /* ── Top Nav ── */
        .dash-nav {
          position: sticky; top: 0; z-index: 100;
          background: rgba(250,248,245,0.88);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
          padding: 0 24px;
          height: 60px;
          display: flex; align-items: center; justify-content: space-between;
          gap: 16px;
        }
        .nav-brand { display: flex; align-items: center; gap: 9px; }
        .nav-brand-dot {
          width: 26px; height: 26px;
          background: var(--text-primary);
          border-radius: 6px;
          display: flex; align-items: center; justify-content: center;
        }
        .nav-brand-dot span { font-family: var(--font-display); font-size: 0.9rem; color: var(--bg); }
        .nav-brand-name { font-family: var(--font-display); font-size: 1.125rem; color: var(--text-primary); }
        .nav-right { display: flex; align-items: center; gap: 8px; }
        .nav-user {
          display: flex; align-items: center; gap: 8px;
          padding: 6px 12px; border-radius: 100px;
          background: var(--bg-subtle); border: 1px solid var(--border);
          font-size: 0.875rem; color: var(--text-secondary);
        }
        .nav-avatar {
          width: 22px; height: 22px;
          background: var(--accent);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.7rem; font-weight: 600; color: white;
        }

        /* ── Main content ── */
        .dash-body {
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
          padding: 36px 24px 80px;
        }

        /* ── Header row ── */
        .dash-header { margin-bottom: 32px; }
        .dash-title { font-family: var(--font-display); font-size: 1.875rem; color: var(--text-primary); margin-bottom: 4px; }
        .dash-subtitle { color: var(--text-muted); font-size: 0.9375rem; }

        /* ── Stats row ── */
        .stats-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 28px;
        }
        @media (max-width: 640px) { .stats-row { grid-template-columns: 1fr; } }
        .stat-pill {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 16px 20px;
          display: flex; align-items: center; gap: 12px;
          animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
          animation-delay: var(--d, 0s);
        }
        .stat-icon {
          width: 36px; height: 36px;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .stat-num { font-family: var(--font-display); font-size: 1.5rem; color: var(--text-primary); line-height: 1; }
        .stat-lbl { font-size: 0.8rem; color: var(--text-muted); margin-top: 2px; }

        /* ── Toolbar ── */
        .toolbar {
          display: flex; align-items: center; gap: 10px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }
        .search-wrap {
          position: relative; flex: 1; min-width: 200px;
        }
        .search-wrap svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-muted); }
        .search-input { padding-left: 38px; padding-right: 12px; }
        .search-clear {
          position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer;
          color: var(--text-muted); display: flex; padding: 2px;
          transition: color 0.15s;
        }
        .search-clear:hover { color: var(--text-primary); }
        .toolbar-right { display: flex; align-items: center; gap: 8px; }
        .view-toggle {
          display: flex; border: 1.5px solid var(--border); border-radius: var(--radius-sm); overflow: hidden;
        }
        .view-btn {
          padding: 8px 10px; border: none; cursor: pointer;
          background: transparent; color: var(--text-muted);
          transition: all 0.15s; display: flex;
        }
        .view-btn.active { background: var(--text-primary); color: var(--bg); }
        .view-btn:hover:not(.active) { background: var(--bg-subtle); }

        /* ── Filter bar ── */
        .filter-bar {
          display: flex; align-items: center; gap: 10px;
          padding: 14px 16px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          margin-bottom: 20px;
          flex-wrap: wrap;
          animation: slideUp 0.2s ease both;
        }
        .filter-bar label { font-size: 0.8125rem; font-weight: 500; color: var(--text-secondary); white-space: nowrap; }
        .filter-select {
          padding: 6px 28px 6px 10px;
          background: var(--bg-subtle);
          border: 1px solid var(--border);
          border-radius: 6px;
          font-family: var(--font-body);
          font-size: 0.875rem;
          color: var(--text-primary);
          cursor: pointer;
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg width='12' height='7' viewBox='0 0 12 7' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L6 6L11 1' stroke='%238e8679' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 10px center;
          transition: border-color 0.15s;
        }
        .filter-select:focus { outline: none; border-color: var(--accent); }
        .active-filters { display: flex; gap: 6px; flex-wrap: wrap; }
        .filter-chip {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 3px 10px 3px 12px;
          background: var(--accent-light); color: var(--accent-dark);
          border: 1px solid rgba(176,141,90,0.25);
          border-radius: 100px; font-size: 0.75rem; font-weight: 500;
        }
        .filter-chip button { background: none; border: none; cursor: pointer; display: flex; color: inherit; opacity: 0.7; padding: 0; }

        /* ── Task Grid ── */
        .task-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 14px;
        }
        .task-list { display: flex; flex-direction: column; gap: 8px; }

        /* ── Task Card ── */
        .task-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 18px;
          position: relative;
          transition: box-shadow 0.2s, border-color 0.2s, transform 0.2s;
          animation: scaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) both;
          animation-delay: var(--d, 0s);
        }
        .task-card:hover { box-shadow: var(--shadow); border-color: var(--border-strong); transform: translateY(-1px); }
        .task-card.completed { opacity: 0.65; }
        .task-card-header { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 10px; }
        .task-toggle {
          flex-shrink: 0; background: none; border: none; cursor: pointer;
          color: var(--text-muted); display: flex; padding: 2px;
          transition: color 0.15s, transform 0.15s;
          margin-top: 1px;
        }
        .task-toggle:hover { color: var(--accent); transform: scale(1.1); }
        .task-toggle.done { color: var(--success); }
        .task-title {
          font-size: 0.9375rem; font-weight: 500; color: var(--text-primary);
          line-height: 1.35; flex: 1;
        }
        .task-title.done { text-decoration: line-through; color: var(--text-muted); }
        .task-menu-btn {
          flex-shrink: 0; background: none; border: none; cursor: pointer;
          color: var(--text-muted); display: flex; padding: 4px;
          border-radius: 4px; transition: all 0.15s; margin-top: -2px;
        }
        .task-menu-btn:hover { background: var(--bg-subtle); color: var(--text-primary); }
        .task-desc { font-size: 0.875rem; color: var(--text-muted); line-height: 1.5; margin-bottom: 14px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
        .task-footer { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .task-due {
          display: flex; align-items: center; gap: 4px;
          font-size: 0.75rem; color: var(--text-muted);
          margin-left: auto;
        }
        .task-due.overdue { color: var(--danger); }
        .task-due.today { color: var(--warning); }

        /* ── List variant ── */
        .task-card.list-mode {
          padding: 14px 16px;
          display: flex; align-items: center; gap: 12px;
          transform: none;
        }
        .task-card.list-mode:hover { transform: none; }
        .task-card.list-mode .task-title { margin: 0; }
        .task-card.list-mode .task-footer { margin-left: auto; }

        /* ── Dropdown menu ── */
        .task-menu-wrap { position: relative; }
        .task-menu {
          position: absolute; right: 0; top: calc(100% + 4px); z-index: 50;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          box-shadow: var(--shadow-lg);
          min-width: 140px;
          overflow: hidden;
          animation: scaleIn 0.15s ease both;
          transform-origin: top right;
        }
        .menu-item {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 14px;
          font-size: 0.875rem; color: var(--text-secondary);
          cursor: pointer; border: none; background: none;
          width: 100%; text-align: left;
          transition: background 0.12s;
        }
        .menu-item:hover { background: var(--bg-subtle); color: var(--text-primary); }
        .menu-item.danger:hover { background: var(--danger-bg); color: var(--danger); }

        /* ── Empty state ── */
        .empty-state {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; padding: 80px 24px;
          text-align: center;
          animation: fadeIn 0.4s ease both;
        }
        .empty-icon {
          width: 64px; height: 64px;
          background: var(--bg-subtle);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 20px; color: var(--text-muted);
        }
        .empty-title { font-family: var(--font-display); font-size: 1.25rem; color: var(--text-primary); margin-bottom: 8px; }
        .empty-sub { color: var(--text-muted); font-size: 0.9rem; max-width: 280px; }

        /* ── Skeleton ── */
        .skeleton-card {
          background: var(--bg-card); border: 1px solid var(--border);
          border-radius: var(--radius); padding: 18px;
        }
        .skel { border-radius: 4px; }

        /* ── Pagination ── */
        .pagination {
          display: flex; align-items: center; justify-content: center;
          gap: 8px; margin-top: 32px;
        }
        .page-btn {
          display: flex; align-items: center; gap: 4px;
          padding: 8px 14px; border: 1.5px solid var(--border);
          border-radius: var(--radius-sm); background: var(--bg-card);
          font-family: var(--font-body); font-size: 0.875rem;
          color: var(--text-secondary); cursor: pointer;
          transition: all 0.15s;
        }
        .page-btn:hover:not(:disabled) { border-color: var(--text-muted); color: var(--text-primary); }
        .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .page-info { font-size: 0.875rem; color: var(--text-muted); padding: 0 8px; }

        /* ── FAB ── */
        .fab {
          position: fixed; bottom: 28px; right: 28px;
          width: 52px; height: 52px;
          background: var(--text-primary);
          border: none; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: var(--bg);
          box-shadow: 0 8px 24px rgba(26,24,21,0.25);
          transition: transform 0.2s, box-shadow 0.2s;
          z-index: 90;
        }
        .fab:hover { transform: scale(1.08); box-shadow: 0 12px 32px rgba(26,24,21,0.3); }
        .fab:active { transform: scale(0.96); }

        @media (max-width: 640px) {
          .dash-body { padding: 24px 16px 80px; }
          .toolbar { gap: 8px; }
        }
      `}</style>

      {/* Nav */}
      <nav className="dash-nav">
        <div className="nav-brand">
          <div className="nav-brand-dot"><span>T</span></div>
          <span className="nav-brand-name">Task Hub</span>
        </div>
        <div className="nav-right">
          <div className="nav-user">
            <div className="nav-avatar">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span className="hidden sm:inline">{user?.name?.split(' ')[0]}</span>
          </div>
          <button className="btn btn-ghost" style={{ padding: '8px', borderRadius: '8px' }} onClick={handleLogout} title="Sign out">
            <LogOut size={16} />
          </button>
        </div>
      </nav>

      <main className="dash-body">
        {/* Header */}
        <div className="dash-header">
          <h1 className="dash-title">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'there'}.
          </h1>
          <p className="dash-subtitle">
            {pagination ? `${pagination.total} task${pagination.total !== 1 ? 's' : ''} in your workspace.` : 'Your personal task workspace.'}
          </p>
        </div>

        {/* Stats */}
        <div className="stats-row">
          {[
            { label: 'Total tasks', num: pagination?.total ?? 0, color: '#f3ede3', iconColor: 'var(--accent)', icon: <ArrowUpDown size={16} />, d: '0.05s' },
            { label: 'In progress', num: inProgressCount, color: '#e8f2fc', iconColor: 'var(--info)', icon: <Clock size={16} />, d: '0.1s' },
            { label: 'Completed', num: completedCount, color: '#edf5f0', iconColor: 'var(--success)', icon: <CheckCircle2 size={16} />, d: '0.15s' },
          ].map((s) => (
            <div key={s.label} className="stat-pill" style={{ '--d': s.d } as React.CSSProperties}>
              <div className="stat-icon" style={{ background: s.color, color: s.iconColor }}>{s.icon}</div>
              <div>
                <div className="stat-num">{s.num}</div>
                <div className="stat-lbl">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="toolbar">
          <div className="search-wrap">
            <Search size={15} />
            <input
              className="input-base search-input"
              placeholder="Search tasks…"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
            {search && (
              <button className="search-clear" onClick={() => handleSearchChange('')}>
                <X size={13} />
              </button>
            )}
          </div>
          <div className="toolbar-right">
            <button
              className={`btn btn-outline ${showFilters ? 'btn-active' : ''}`}
              style={{ padding: '10px 14px', gap: '6px' }}
              onClick={() => setShowFilters((v) => !v)}
            >
              <Filter size={15} />
              <span className="hidden sm:inline">Filter</span>
              {(filters.status || filters.priority) && (
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />
              )}
            </button>
            <div className="view-toggle">
              <button className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')} title="Grid view">
                <LayoutGrid size={15} />
              </button>
              <button className={`view-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')} title="List view">
                <List size={15} />
              </button>
            </div>
            <button className="btn btn-primary" style={{ padding: '10px 16px', gap: '6px' }} onClick={() => { setEditTask(null); setModalOpen(true); }}>
              <Plus size={15} />
              <span className="hidden sm:inline">New task</span>
            </button>
          </div>
        </div>

        {/* Filter bar */}
        {showFilters && (
          <div className="filter-bar">
            <label>Status</label>
            <select
              className="filter-select"
              value={filters.status || ''}
              onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value as TaskStatus | '', page: 1 }))}
            >
              <option value="">All</option>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>

            <label>Priority</label>
            <select
              className="filter-select"
              value={filters.priority || ''}
              onChange={(e) => setFilters((p) => ({ ...p, priority: e.target.value as Priority | '', page: 1 }))}
            >
              <option value="">All</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>

            {(filters.status || filters.priority) && (
              <div className="active-filters">
                {filters.status && (
                  <span className="filter-chip">
                    {STATUS_LABELS[filters.status as TaskStatus]}
                    <button onClick={() => setFilters((p) => ({ ...p, status: undefined, page: 1 }))}><X size={11} /></button>
                  </span>
                )}
                {filters.priority && (
                  <span className="filter-chip">
                    {PRIORITY_LABELS[filters.priority as Priority]}
                    <button onClick={() => setFilters((p) => ({ ...p, priority: undefined, page: 1 }))}><X size={11} /></button>
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Task list / grid */}
        {loading ? (
          <SkeletonGrid viewMode={viewMode} />
        ) : tasks.length === 0 ? (
          <EmptyState hasFilters={!!(filters.search || filters.status || filters.priority)} onAdd={() => setModalOpen(true)} />
        ) : (
          <div className={viewMode === 'grid' ? 'task-grid' : 'task-list'}>
            {tasks.map((task, idx) => (
              <TaskCard
                key={task.id}
                task={task}
                idx={idx}
                viewMode={viewMode}
                actionLoading={actionLoading}
                onToggle={handleToggle}
                onEdit={(t) => { setEditTask(t); setModalOpen(true); }}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="pagination">
            <button
              className="page-btn"
              disabled={!pagination.hasPrev}
              onClick={() => setFilters((p) => ({ ...p, page: (p.page || 1) - 1 }))}
            >
              <ChevronLeft size={15} /> Prev
            </button>
            <span className="page-info">Page {pagination.page} of {pagination.totalPages}</span>
            <button
              className="page-btn"
              disabled={!pagination.hasNext}
              onClick={() => setFilters((p) => ({ ...p, page: (p.page || 1) + 1 }))}
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        )}
      </main>

      {/* FAB on mobile */}
      <button className="fab sm:hidden" onClick={() => { setEditTask(null); setModalOpen(true); }}>
        <Plus size={22} />
      </button>

      {/* Modals */}
      {modalOpen && (
        <TaskModal
          task={editTask}
          onClose={() => { setModalOpen(false); setEditTask(null); }}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
        />
      )}

      {deleteTarget && (
        <DeleteModal
          task={deleteTarget}
          loading={actionLoading === deleteTarget.id}
          onConfirm={() => handleDelete(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────

function TaskCard({
  task, idx, viewMode, actionLoading, onToggle, onEdit, onDelete,
}: {
  task: Task;
  idx: number;
  viewMode: 'grid' | 'list';
  actionLoading: string | null;
  onToggle: (t: Task) => void;
  onEdit: (t: Task) => void;
  onDelete: (t: Task) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isLoading = actionLoading === task.id;
  const isDone = task.status === 'COMPLETED';

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    if (menuOpen) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);

  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = dueDate && !isDone && isPast(dueDate) && !isToday(dueDate);
  const isDueToday = dueDate && isToday(dueDate);

  if (viewMode === 'list') {
    return (
      <div
        className={`task-card list-mode ${isDone ? 'completed' : ''}`}
        style={{ '--d': `${Math.min(idx * 0.04, 0.3)}s` } as React.CSSProperties}
      >
        <button className={`task-toggle ${isDone ? 'done' : ''}`} onClick={() => onToggle(task)} disabled={isLoading}>
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : isDone ? <CheckCircle2 size={18} /> : <Circle size={18} />}
        </button>
        <span className={`task-title ${isDone ? 'done' : ''}`} style={{ flex: 1 }}>{task.title}</span>
        <div className="task-footer">
          <span className={`badge ${`status-${task.status.toLowerCase()}`}`}>{STATUS_LABELS[task.status]}</span>
          <span className={`badge priority-${task.priority.toLowerCase()}`}>{PRIORITY_LABELS[task.priority]}</span>
          {dueDate && (
            <span className={`task-due ${isOverdue ? 'overdue' : isDueToday ? 'today' : ''}`}>
              <CalendarDays size={12} />
              {format(dueDate, 'MMM d')}
            </span>
          )}
        </div>
        <div className="task-menu-wrap" ref={menuRef}>
          <button className="task-menu-btn" onClick={() => setMenuOpen((v) => !v)}><MoreHorizontal size={16} /></button>
          {menuOpen && (
            <div className="task-menu">
              <button className="menu-item" onClick={() => { onEdit(task); setMenuOpen(false); }}><Pencil size={14} /> Edit</button>
              <button className="menu-item danger" onClick={() => { onDelete(task); setMenuOpen(false); }}><Trash2 size={14} /> Delete</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`task-card ${isDone ? 'completed' : ''}`}
      style={{ '--d': `${Math.min(idx * 0.05, 0.35)}s` } as React.CSSProperties}
    >
      <div className="task-card-header">
        <button className={`task-toggle ${isDone ? 'done' : ''}`} onClick={() => onToggle(task)} disabled={isLoading}>
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : isDone ? <CheckCircle2 size={18} /> : <Circle size={18} />}
        </button>
        <span className={`task-title ${isDone ? 'done' : ''}`}>{task.title}</span>
        <div className="task-menu-wrap" ref={menuRef}>
          <button className="task-menu-btn" onClick={() => setMenuOpen((v) => !v)}><MoreHorizontal size={16} /></button>
          {menuOpen && (
            <div className="task-menu">
              <button className="menu-item" onClick={() => { onEdit(task); setMenuOpen(false); }}><Pencil size={14} /> Edit</button>
              <button className="menu-item danger" onClick={() => { onDelete(task); setMenuOpen(false); }}><Trash2 size={14} /> Delete</button>
            </div>
          )}
        </div>
      </div>

      {task.description && (
        <p className="task-desc">{task.description}</p>
      )}

      <div className="task-footer">
        <span className={`badge status-${task.status.toLowerCase()}`}>{STATUS_LABELS[task.status]}</span>
        <span className={`badge priority-${task.priority.toLowerCase()}`}>{PRIORITY_LABELS[task.priority]}</span>
        {dueDate && (
          <span className={`task-due ${isOverdue ? 'overdue' : isDueToday ? 'today' : ''}`}>
            <CalendarDays size={12} />
            {format(dueDate, 'MMM d')}
          </span>
        )}
      </div>
    </div>
  );
}

function EmptyState({ hasFilters, onAdd }: { hasFilters: boolean; onAdd: () => void }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        {hasFilters ? <Filter size={28} /> : <CheckCircle2 size={28} />}
      </div>
      <h3 className="empty-title">{hasFilters ? 'No matching tasks' : 'Your slate is clean'}</h3>
      <p className="empty-sub" style={{ marginBottom: '24px' }}>
        {hasFilters
          ? 'Try adjusting your filters or search query.'
          : 'Add your first task to get started.'}
      </p>
      {!hasFilters && (
        <button className="btn btn-primary" onClick={onAdd}>
          <Plus size={15} /> Create a task
        </button>
      )}
    </div>
  );
}

function SkeletonGrid({ viewMode }: { viewMode: 'grid' | 'list' }) {
  return (
    <div className={viewMode === 'grid' ? 'task-grid' : 'task-list'}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="skeleton-card">
          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            <div className="skeleton skel" style={{ width: 20, height: 20, borderRadius: '50%' }} />
            <div className="skeleton skel" style={{ flex: 1, height: 18 }} />
          </div>
          <div className="skeleton skel" style={{ height: 13, marginBottom: 8 }} />
          <div className="skeleton skel" style={{ height: 13, width: '70%', marginBottom: 16 }} />
          <div style={{ display: 'flex', gap: 6 }}>
            <div className="skeleton skel" style={{ width: 72, height: 22, borderRadius: 100 }} />
            <div className="skeleton skel" style={{ width: 56, height: 22, borderRadius: 100 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
