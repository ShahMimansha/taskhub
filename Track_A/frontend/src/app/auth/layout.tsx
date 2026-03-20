export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-shell">
      <style>{`
        .auth-shell {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr;
          background: var(--bg);
        }
        @media (min-width: 900px) {
          .auth-shell {
            grid-template-columns: 420px 1fr;
          }
        }
      `}</style>
      {children}
    </div>
  );
}
