'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { loginUser } from '@/lib/auth';
import { useAuth } from '@/hooks/useAuth';

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  function validate() {
    const e: typeof errors = {};
    if (!email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const data = await loginUser(email, password);
      setUser(data.user);
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}.`);
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Login failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Left panel — form */}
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
          @media (max-width: 899px) {
            .form-panel { border-right: none; min-height: 100vh; }
          }
          .brand-mark {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 56px;
          }
          .brand-dot {
            width: 28px; height: 28px;
            background: var(--text-primary);
            border-radius: 6px;
            display: flex; align-items: center; justify-content: center;
          }
          .brand-dot span {
            color: var(--bg);
            font-family: var(--font-display);
            font-size: 1rem;
            line-height: 1;
          }
          .brand-name {
            font-family: var(--font-display);
            font-size: 1.25rem;
            color: var(--text-primary);
          }
          .form-heading {
            font-family: var(--font-display);
            font-size: 2rem;
            color: var(--text-primary);
            line-height: 1.2;
            margin-bottom: 6px;
          }
          .form-sub {
            color: var(--text-muted);
            font-size: 0.9375rem;
            margin-bottom: 36px;
          }
          .field {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-bottom: 18px;
          }
          .field label {
            font-size: 0.8125rem;
            font-weight: 500;
            color: var(--text-secondary);
            letter-spacing: 0.02em;
          }
          .input-wrap {
            position: relative;
          }
          .input-wrap .toggle-pw {
            position: absolute;
            right: 12px;
            top: 50%;
            transform: translateY(-50%);
            background: none;
            border: none;
            cursor: pointer;
            color: var(--text-muted);
            display: flex;
            padding: 4px;
            transition: color 0.15s;
          }
          .input-wrap .toggle-pw:hover { color: var(--text-primary); }
          .field-error {
            font-size: 0.8rem;
            color: var(--danger);
          }
          .submit-btn {
            width: 100%;
            margin-top: 8px;
            padding: 12px 24px;
            font-size: 1rem;
          }
          .divider-row {
            display: flex;
            align-items: center;
            gap: 12px;
            margin: 24px 0;
          }
          .divider-row hr { flex: 1; border-color: var(--border); }
          .divider-row span { font-size: 0.8125rem; color: var(--text-muted); }
          .switch-link {
            text-align: center;
            font-size: 0.9rem;
            color: var(--text-secondary);
          }
          .switch-link a {
            color: var(--text-primary);
            font-weight: 500;
            text-decoration: underline;
            text-underline-offset: 3px;
          }
        `}</style>

        <div className="brand-mark">
          <div className="brand-dot"><span>T</span></div>
          <span className="brand-name"> Task hub</span>
        </div>

        <h1 className="form-heading">Good to see<br />you again.</h1>
        <p className="form-sub">Sign in to your workspace.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              className="input-base"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined })); }}
              autoComplete="email"
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="input-wrap">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="input-base"
                placeholder="••••••••"
                style={{ paddingRight: '42px' }}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: undefined })); }}
                autoComplete="current-password"
              />
              <button type="button" className="toggle-pw" onClick={() => setShowPassword((v) => !v)} tabIndex={-1}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <button type="submit" className="btn btn-primary submit-btn" disabled={loading}>
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <>Sign in <ArrowRight size={16} /></>
            )}
          </button>
        </form>

        <div className="divider-row">
          <hr /><span>or</span><hr />
        </div>

        <p className="switch-link">
          Don&apos;t have an account? <Link href="/auth/register">Create one</Link>
        </p>
      </div>

      {/* Right panel — illustration / brand */}
      <AuthIllustration />
    </>
  );
}

function AuthIllustration() {
  return (
    <div className="auth-panel">
      <style>{`
        .auth-panel {
          display: none;
          position: relative;
          overflow: hidden;
          background: var(--text-primary);
          padding: 48px;
          flex-direction: column;
          justify-content: flex-end;
        }
        @media (min-width: 900px) { .auth-panel { display: flex; } }
        .auth-panel-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
          background-size: 48px 48px;
        }
        .auth-panel-glow {
          position: absolute;
          width: 400px; height: 400px;
          background: radial-gradient(circle, rgba(176,141,90,0.18) 0%, transparent 70%);
          top: 10%; right: -100px;
          animation: float 6s ease-in-out infinite;
        }
        .auth-panel-glow2 {
          position: absolute;
          width: 300px; height: 300px;
          background: radial-gradient(circle, rgba(176,141,90,0.1) 0%, transparent 70%);
          bottom: 20%; left: -80px;
          animation: float 8s ease-in-out infinite reverse;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
        .auth-panel-quote {
          position: relative;
          z-index: 1;
        }
        .auth-panel-quote blockquote {
          font-family: var(--font-display);
          font-size: 1.875rem;
          color: rgba(250,248,245,0.9);
          line-height: 1.35;
          margin-bottom: 20px;
          font-style: italic;
        }
        .auth-panel-quote cite {
          font-size: 0.875rem;
          color: rgba(250,248,245,0.4);
          font-style: normal;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .floating-cards {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -55%);
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
          width: 280px;
        }
        .f-card {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px;
          padding: 14px 16px;
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          gap: 12px;
          animation: cardFloat var(--dur) ease-in-out infinite;
          animation-delay: var(--delay);
        }
        @keyframes cardFloat {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .f-card-check {
          width: 20px; height: 20px;
          border-radius: 50%;
          border: 1.5px solid;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          font-size: 10px;
        }
        .f-card-text { font-size: 0.8125rem; color: rgba(250,248,245,0.7); }
        .f-card-badge {
          margin-left: auto;
          font-size: 0.7rem;
          padding: 2px 8px;
          border-radius: 100px;
        }
      `}</style>
      <div className="auth-panel-grid" />
      <div className="auth-panel-glow" />
      <div className="auth-panel-glow2" />

      <div className="floating-cards">
        {[
          { label: 'Design landing page', badge: 'High', badgeColor: '#8b3a3a', done: false, dur: '5s', delay: '0s' },
          { label: 'Review pull request', badge: 'Done', badgeColor: '#4a7c59', done: true, dur: '6s', delay: '0.5s' },
          { label: 'Write Q2 report', badge: 'Medium', badgeColor: '#b07d2a', done: false, dur: '7s', delay: '1s' },
          { label: 'Team sync call', badge: 'Low', badgeColor: '#4a5568', done: false, dur: '5.5s', delay: '1.5s' },
        ].map((c) => (
          <div key={c.label} className="f-card" style={{ '--dur': c.dur, '--delay': c.delay } as React.CSSProperties}>
            <div className="f-card-check" style={{ borderColor: c.done ? '#4a7c59' : 'rgba(255,255,255,0.2)', color: c.done ? '#4a7c59' : 'transparent' }}>
              {c.done && '✓'}
            </div>
            <span className="f-card-text" style={{ textDecoration: c.done ? 'line-through' : 'none', opacity: c.done ? 0.45 : 1 }}>{c.label}</span>
            <span className="f-card-badge" style={{ background: `${c.badgeColor}22`, color: c.badgeColor }}>{c.badge}</span>
          </div>
        ))}
      </div>

      <div className="auth-panel-quote">
        <blockquote>&ldquo;The secret of getting<br />ahead is getting started.&rdquo;</blockquote>
        <cite>— Mark Twain</cite>
      </div>
    </div>
  );
}
