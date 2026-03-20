'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { registerUser } from '@/lib/auth';
import { useAuth } from '@/hooks/useAuth';

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<typeof form>>({});

  function set(key: keyof typeof form, val: string) {
    setForm((p) => ({ ...p, [key]: val }));
    setErrors((p) => ({ ...p, [key]: undefined }));
  }

  function validate() {
    const e: Partial<typeof form> = {};
    if (!form.name.trim() || form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password || form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const data = await registerUser(form.name.trim(), form.email, form.password);
      setUser(data.user);
      toast.success(`Welcome aboard, ${data.user.name.split(' ')[0]}!`);
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Registration failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="form-panel">
        <style>{`
          .form-panel {
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding: 48px 40px;
            background: var(--bg-card);
            border-right: 1px solid var(--border);
            min-height: 100vh;
            animation: slideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
          }
          .brand-mark { display: flex; align-items: center; gap: 10px; margin-bottom: 48px; }
          .brand-dot {
            width: 28px; height: 28px;
            background: var(--text-primary);
            border-radius: 6px;
            display: flex; align-items: center; justify-content: center;
          }
          .brand-dot span { color: var(--bg); font-family: var(--font-display); font-size: 1rem; }
          .brand-name { font-family: var(--font-display); font-size: 1.25rem; }
          .form-heading { font-family: var(--font-display); font-size: 2rem; line-height: 1.2; margin-bottom: 6px; }
          .form-sub { color: var(--text-muted); font-size: 0.9375rem; margin-bottom: 32px; }
          .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
          .field label { font-size: 0.8125rem; font-weight: 500; color: var(--text-secondary); letter-spacing: 0.02em; }
          .input-wrap { position: relative; }
          .toggle-pw {
            position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
            background: none; border: none; cursor: pointer; color: var(--text-muted);
            display: flex; padding: 4px; transition: color 0.15s;
          }
          .toggle-pw:hover { color: var(--text-primary); }
          .field-error { font-size: 0.8rem; color: var(--danger); }
          .strength-bar { height: 3px; border-radius: 2px; margin-top: 6px; background: var(--border); overflow: hidden; }
          .strength-fill {
            height: 100%;
            border-radius: 2px;
            transition: width 0.3s ease, background 0.3s ease;
          }
          .switch-link { text-align: center; font-size: 0.9rem; color: var(--text-secondary); margin-top: 20px; }
          .switch-link a { color: var(--text-primary); font-weight: 500; text-decoration: underline; text-underline-offset: 3px; }
        `}</style>

        <div className="brand-mark">
          <div className="brand-dot"><span>T</span></div>
          <span className="brand-name">Task Hub</span>
        </div>

        <h1 className="form-heading">Create your<br />workspace.</h1>
        <p className="form-sub">Get started in under a minute.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label>Full name</label>
            <input className="input-base" placeholder="Jane Doe" value={form.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="field">
            <label>Email address</label>
            <input className="input-base" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="field">
            <label>Password</label>
            <div className="input-wrap">
              <input
                className="input-base"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 6 characters"
                style={{ paddingRight: '42px' }}
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                autoComplete="new-password"
              />
              <button type="button" className="toggle-pw" onClick={() => setShowPassword((v) => !v)} tabIndex={-1}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {form.password && (
              <div className="strength-bar">
                <div className="strength-fill" style={{
                  width: form.password.length < 6 ? '25%' : form.password.length < 10 ? '60%' : '100%',
                  background: form.password.length < 6 ? 'var(--danger)' : form.password.length < 10 ? 'var(--warning)' : 'var(--success)',
                }} />
              </div>
            )}
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <div className="field">
            <label>Confirm password</label>
            <input
              className="input-base"
              type="password"
              placeholder="Repeat password"
              value={form.confirm}
              onChange={(e) => set('confirm', e.target.value)}
              autoComplete="new-password"
            />
            {errors.confirm && <span className="field-error">{errors.confirm}</span>}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px', padding: '12px', fontSize: '1rem' }} disabled={loading}>
            {loading ? <Loader2 size={18} className="animate-spin" /> : <> Create account <ArrowRight size={16} /> </>}
          </button>
        </form>

        <p className="switch-link">Already have an account? <Link href="/auth/login">Sign in</Link></p>
      </div>

      {/* Reuse the right panel visual */}
      <RightPanel />
    </>
  );
}

function RightPanel() {
  return (
    <div style={{
      display: 'none',
      background: 'var(--text-primary)',
      position: 'relative',
      overflow: 'hidden',
    }}
    className="md-show">
      <style>{`
        @media (min-width: 900px) { .md-show { display: flex !important; flex-direction: column; justify-content: flex-end; padding: 48px; } }
        .rp-grid {
          position: absolute; inset: 0;
          background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
          background-size: 48px 48px;
        }
        .rp-orb {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(176,141,90,0.15) 0%, transparent 70%);
        }
        .stat-grid {
          position: relative; z-index: 1;
          display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
          margin-bottom: 48px;
        }
        .stat-card {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px; padding: 20px;
          animation: scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
          animation-delay: var(--d);
        }
        .stat-num { font-family: var(--font-display); font-size: 2rem; color: rgba(250,248,245,0.9); line-height: 1; }
        .stat-label { font-size: 0.8rem; color: rgba(250,248,245,0.4); margin-top: 4px; text-transform: uppercase; letter-spacing: 0.06em; }
        .rp-quote { position: relative; z-index: 1; }
        .rp-quote blockquote { font-family: var(--font-display); font-size: 1.75rem; font-style: italic; color: rgba(250,248,245,0.85); line-height: 1.35; margin-bottom: 16px; }
        .rp-quote cite { font-size: 0.875rem; color: rgba(250,248,245,0.35); font-style: normal; letter-spacing: 0.06em; text-transform: uppercase; }
      `}</style>
      <div className="rp-grid" />
      <div className="rp-orb" style={{ width: 500, height: 500, top: '-100px', right: '-150px' }} />
      <div className="stat-grid">
        {[
          { num: '12', label: 'Tasks today', d: '0.1s' },
          { num: '87%', label: 'Completion rate', d: '0.2s' },
          { num: '3', label: 'In progress', d: '0.3s' },
          { num: '∞', label: 'Possibilities', d: '0.4s' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ '--d': s.d } as React.CSSProperties}>
            <div className="stat-num">{s.num}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="rp-quote">
        <blockquote>&ldquo;Small deeds done are better than great deeds planned.&rdquo;</blockquote>
        <cite>— Peter Marshall</cite>
      </div>
    </div>
  );
}
