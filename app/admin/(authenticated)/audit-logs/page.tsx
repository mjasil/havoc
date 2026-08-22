import { requireAdmin } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Audit Logs | HAVOC Admin" };

const ACTION_LABELS: Record<string, string> = {
  create_tournament: "Created tournament",
  update_tournament_settings: "Updated tournament settings",
  pause_tournament: "Paused tournament",
  resume_tournament: "Resumed tournament",
  approve_registration: "Approved registration",
  reject_registration: "Rejected registration",
  suspend_player: "Suspended player",
  unsuspend_player: "Unsuspended player",
  reset_player_password: "Reset player password",
  delete_player: "Deleted player",
  generate_bracket: "Generated bracket",
  mark_match_live: "Marked match live",
  enter_match_result: "Entered match result",
  set_match_cancelled: "Cancelled match",
  set_match_postponed: "Postponed match",
  update_rules: "Updated rules",
};

export default async function AuditLogsPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data: logs } = await supabase
    .from("audit_logs")
    .select("*, admins(name)")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <main className="px-6 py-8">
      <h1 className="text-2xl font-black tracking-tight mb-1">Audit Logs</h1>
      <p className="text-sm text-[var(--havoc-text-dim)] mb-6">
        Every administrative action, most recent first.
      </p>

      {!logs || logs.length === 0 ? (
        <p className="text-sm text-[var(--havoc-text-dim)]">No actions logged yet.</p>
      ) : (
        <div className="havoc-card overflow-x-auto max-w-4xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--havoc-border)] text-left text-[10px] uppercase tracking-widest text-[var(--havoc-text-dim)]">
                <th className="px-4 py-3 font-medium">When</th>
                <th className="px-4 py-3 font-medium">Admin</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Entity</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => {
                const admin = Array.isArray(log.admins) ? log.admins[0] : log.admins;
                return (
                  <tr key={log.id} className="border-b border-[var(--havoc-border)] last:border-0">
                    <td className="px-4 py-3 text-[var(--havoc-text-dim)] whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">{admin?.name ?? "—"}</td>
                    <td className="px-4 py-3">{ACTION_LABELS[log.action] ?? log.action}</td>
                    <td className="px-4 py-3 text-[var(--havoc-text-dim)]">
                      {log.entity_type}
                      {log.entity_id && (
                        <span className="font-mono text-[10px]">
                          {" "}
                          #{log.entity_id.slice(0, 8)}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
