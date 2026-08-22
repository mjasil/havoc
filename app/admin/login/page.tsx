import { AdminLoginPanel } from "./admin-login-panel";

export const metadata = {
  title: "Organizer Login | HAVOC",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-[var(--havoc-bg)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <p className="text-xs tracking-[0.3em] text-[var(--havoc-text-dim)] uppercase mb-2">
            HAVOC
          </p>
          <h1 className="text-2xl font-black tracking-tight">Organizer Login</h1>
        </div>
        <AdminLoginPanel initialError={params.error} />
      </div>
    </main>
  );
}
