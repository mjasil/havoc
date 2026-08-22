import { getCurrentTournament } from "@/lib/queries/tournament";
import { LoginRegisterPanel } from "./login-register-panel";
import { BackButton } from "@/components/back-button";
import Image from "next/image";

export const metadata = {
  title: "Login | HAVOC",
  description: "Player login and registration for HAVOC eFootball Knockout Tournament.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; error?: string }>;
}) {
  const params = await searchParams;
  const tournament = await getCurrentTournament();
  const initialMode = params.mode === "register" ? "register" : "login";

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)] flex items-center justify-center px-4 py-12 relative overflow-hidden">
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
          background: "radial-gradient(circle, rgba(255,59,48,0.15) 0%, transparent 70%)",
        }}
      />

      <div className="relative w-full max-w-md">
        <div className="mb-4">
          <BackButton fallbackHref="/" label="Home" />
        </div>
        <div className="text-center mb-10">
          <Image
            src="/brand/rz7-logo.png"
            alt={`${tournament?.organizer_short ?? "RZ7"} logo`}
            width={80}
            height={73}
            className="mx-auto mb-4"
            priority
          />
          <p className="text-xs tracking-[0.3em] text-[var(--havoc-text-dim)] uppercase mb-3">
            {tournament?.organizer_name ?? "RAZEUS7"} [{tournament?.organizer_short ?? "RZ7"}] Presents
          </p>
          <h1 className="text-6xl font-black tracking-tight havoc-glow">
            {tournament?.name ?? "HAVOC"}
          </h1>
          <p className="text-sm text-[var(--havoc-text-dim)] mt-2 uppercase tracking-wider">
            {tournament?.subtitle ?? "eFootball Knockout Tournament"}
          </p>
        </div>

        <LoginRegisterPanel
          initialMode={initialMode}
          initialError={params.error}
          registrationOpen={tournament?.status === "reg_open"}
        />
      </div>
    </main>
  );
}
