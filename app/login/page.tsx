import { LoginPanel } from "./login-panel";

export const metadata = {
  title: "Login | HAVOC",
  description: "Player and admin login for HAVOC eFootball Knockout Tournament.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; error?: string }>;
}) {
  const params = await searchParams;
  const initialRole = params.role === "admin" ? "admin" : "player";

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Ambient bracket-line backdrop — the signature motif: elimination lines */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent, transparent 79px, var(--havoc-text) 79px, var(--havoc-text) 80px)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,59,48,0.15) 0%, transparent 70%)",
        }}
      />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-10">
          <p className="text-xs tracking-[0.3em] text-[var(--havoc-text-dim)] uppercase mb-3">
            RAZEUS7 [RZ7] Presents
          </p>
          <h1 className="text-6xl font-black tracking-tight havoc-glow">
            HAVOC
          </h1>
          <p className="text-sm text-[var(--havoc-text-dim)] mt-2 uppercase tracking-wider">
            eFootball Knockout Tournament
          </p>
        </div>

        <LoginPanel initialRole={initialRole} initialError={params.error} />
      </div>
    </main>
  );
}
