'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Loader2, CalendarDays } from 'lucide-react';
import { Task, CreateTaskData, UpdateTaskData, Priority, TaskStatus } from '@/types';

interface Props {
  task: Task | null;
  onClose: () => void;
  onCreate: (data: CreateTaskData) => Promise<void>;
  onUpdate: (id: string, data: UpdateTaskData) => Promise<void>;
}

export default function TaskModal({ task, onClose, onCreate, onUpdate }: Props) {
  const isEdit = !!task;
  const overlayRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    priority: (task?.priority ?? 'MEDIUM') as Priority,
    status: (task?.status ?? 'PENDING') as TaskStatus,
    dueDate: task?.dueDate ? task.dueDate.split('T')[0] : '',
  });
  const [errors, setErrors] = useState<{ title?: string }>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  function set<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((p) => ({ ...p, [key]: val }));
    if (key === 'title') setErrors({});
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!form.title.trim()) { setErrors({ title: 'Title is required' }); return; }

    setLoading(true);
    try {
      if (isEdit) {
        await onUpdate(task.id, {
          title: form.title.trim(),
          description: form.description || null,
          priority: form.priority,
          status: form.status,
          dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
        });
      } else {
        await onCreate({
          title: form.title.trim(),
          description: form.description || undefined,
          priority: form.priority,
          dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
        });
      }
    } finally {
      setLoading(false);
    }
  }

  function handleOverlayClick(e: React.MouseEvent) {
    if (e.target === overlayRef.current) onClose();
  }

  return (
    <div className="modal-overlay" ref={overlayRef} onClick={handleOverlayClick}>
      <style>{`
        .modal-overlay {
          position: fixed; inset: 0; z-index: 200;
          background: rgba(26,24,21,0.45);
          backdrop-filter: blur(4px);
          display: flex; align-items: center; justify-content: center;
          padding: 20px;
          animation: fadeIn 0.15s ease both;
        }
        .modal {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg);
          width: 100%; max-width: 480px;
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
          overflow: hidden;
        }
        .modal-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 24px 0;
        }
        .modal-title {
          font-family: var(--font-display);
          font-size: 1.25rem;
          color: var(--text-primary);
        }
        .modal-close {
          background: none; border: none; cursor: pointer;
          color: var(--text-muted); display: flex; padding: 6px;
          border-radius: 6px; transition: all 0.15s;
        }
        .modal-close:hover { background: var(--bg-subtle); color: var(--text-primary); }
        .modal-body { padding: 20px 24px 24px; }
        .modal-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
        .modal-field label { font-size: 0.8125rem; font-weight: 500; color: var(--text-secondary); letter-spacing: 0.02em; }
        .field-error { font-size: 0.8rem; color: var(--danger); }
        .modal-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
        .modal-footer {
          display: flex; gap: 10px; justify-content: flex-end;
          padding-top: 8px; border-top: 1px solid var(--border); margin-top: 8px;
        }
        .priority-group { display: flex; gap: 6px; }
        .priority-btn {
          flex: 1; padding: 8px 4px;
          border: 1.5px solid var(--border);
          border-radius: var(--radius-sm);
          background: transparent;
          font-family: var(--font-body);
          font-size: 0.8125rem; font-weight: 500;
          cursor: pointer; transition: all 0.15s;
          color: var(--text-secondary);
          text-align: center;
        }
        .priority-btn:hover { border-color: var(--text-muted); }
        .priority-btn.active-low { background: var(--bg-subtle); border-color: var(--text-muted); color: var(--text-secondary); }
        .priority-btn.active-medium { background: var(--warning-bg); border-color: var(--warning); color: var(--warning); }
        .priority-btn.active-high { background: var(--danger-bg); border-color: var(--danger); color: var(--danger); }
        .char-count { font-size: 0.75rem; color: var(--text-muted); text-align: right; margin-top: 2px; }
        .date-input-wrap { position: relative; }
        .date-input-wrap svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }
        .date-input-wrap input { padding-left: 36px; }
      `}</style>

      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? 'Edit task' : 'New task'}</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">

            {/* Title */}
            <div className="modal-field">
              <label>Title *</label>
              <input
                className="input-base"
                placeholder="What needs to be done?"
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                autoFocus
                maxLength={200}
              />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </div>

            {/* Description */}
            <div className="modal-field">
              <label>Description <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
              <textarea
                className="input-base"
                placeholder="Add some detail…"
                rows={3}
                style={{ resize: 'vertical', minHeight: 72 }}
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                maxLength={1000}
              />
              <span className="char-count">{form.description.length} / 1000</span>
            </div>

            {/* Priority */}
            <div className="modal-field">
              <label>Priority</label>
              <div className="priority-group">
                {(['LOW', 'MEDIUM', 'HIGH'] as Priority[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`priority-btn ${form.priority === p ? `active-${p.toLowerCase()}` : ''}`}
                    onClick={() => set('priority', p)}
                  >
                    {p.charAt(0) + p.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="modal-row">
              {/* Status (edit only) */}
              {isEdit && (
                <div className="modal-field" style={{ marginBottom: 0 }}>
                  <label>Status</label>
                  <select
                    className="input-base"
                    style={{ appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg width='12' height='7' viewBox='0 0 12 7' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L6 6L11 1' stroke='%238e8679' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', paddingRight: 32 }}
                    value={form.status}
                    onChange={(e) => set('status', e.target.value as TaskStatus)}
                  >
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              )}

              {/* Due date */}
              <div className="modal-field" style={{ marginBottom: 0, gridColumn: isEdit ? undefined : '1 / -1' }}>
                <label>Due date <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                <div className="date-input-wrap">
                  <CalendarDays size={14} />
                  <input
                    className="input-base"
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => set('dueDate', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>
            </div>

          </div>

          <div className="modal-footer" style={{ padding: '0 24px 20px' }}>
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : isEdit ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
