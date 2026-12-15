import Sidebar from "@/components/admin/Sidebar";
import { requireAdmin } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { logoutAction } from "@/app/(admin)/admin/actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const s = await requireAdmin();
  const unread = await queryOne<{ n: number }>("SELECT count(*)::int AS n FROM contact_messages WHERE is_read = false");
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <Sidebar name={s.name} role={s.role} unread={unread?.n ?? 0} logout={logoutAction} />
      <div className="min-w-0 flex-1 px-5 py-8 lg:px-10">{children}</div>
    </div>
  );
}
