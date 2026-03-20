'use client';

import { useEffect, useRef } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { Task } from '@/types';

interface Props {
  task: Task;
  loading: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function DeleteModal({ task, loading, onConfirm, onClose }: Props) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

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
        .del-modal {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg);
          width: 100%; max-width: 400px;
          padding: 28px 28px 24px;
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .del-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 14px; }
        .del-icon {
          width: 40px; height: 40px;
          background: var(--danger-bg);
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          color: var(--danger); flex-shrink: 0;
        }
        .del-close {
          background: none; border: none; cursor: pointer;
          color: var(--text-muted); display: flex; padding: 4px;
          border-radius: 6px; transition: all 0.15s;
        }
        .del-close:hover { background: var(--bg-subtle); color: var(--text-primary); }
        .del-title {
          font-family: var(--font-display);
          font-size: 1.125rem; color: var(--text-primary);
          margin-bottom: 8px;
        }
        .del-body {
          font-size: 0.9rem; color: var(--text-secondary);
          line-height: 1.55; margin-bottom: 24px;
        }
        .del-task-name {
          font-weight: 500; color: var(--text-primary);
        }
        .del-footer { display: flex; gap: 10px; justify-content: flex-end; }
      `}</style>

      <div className="del-modal">
        <div className="del-header">
          <div className="del-icon"><AlertTriangle size={20} /></div>
          <button className="del-close" onClick={onClose}><X size={16} /></button>
        </div>
        <h2 className="del-title">Delete task?</h2>
        <p className="del-body">
          You&apos;re about to permanently delete{' '}
          <span className="del-task-name">&ldquo;{task.title}&rdquo;</span>
          . This action cannot be undone.
        </p>
        <div className="del-footer">
          <button className="btn btn-outline" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
