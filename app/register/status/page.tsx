import { StatusCheckForm } from "./status-check-form";
import { BackButton } from "@/components/back-button";

export const metadata = { title: "Check Registration Status | HAVOC" };

export default function RegistrationStatusPage() {
  return (
    <main className="min-h-screen bg-[var(--havoc-bg)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-4">
          <BackButton fallbackHref="/login" label="Login" />
        </div>
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black tracking-tight havoc-glow">
            Check Your Status
          </h1>
          <p className="text-sm text-[var(--havoc-text-dim)] mt-2">
            Enter the details you registered with.
          </p>
        </div>
        <StatusCheckForm />
      </div>
    </main>
  );
}
