import Link from "next/link";

export function NotStartedNotice({ title, message }: { title: string; message: string }) {
  return (
    <main className="min-h-screen bg-[var(--havoc-bg)] flex items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-black tracking-tight mb-4">{title}</h1>
        <div className="havoc-card p-8">
          <p className="text-sm text-[var(--havoc-text-dim)] leading-relaxed mb-6">{message}</p>
          <Link
            href="/"
            className="text-xs uppercase tracking-widest text-[var(--havoc-text-dim)] hover:text-[var(--havoc-text)] underline underline-offset-4"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
