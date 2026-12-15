import PageTitle from "@/components/admin/PageTitle";
import { ChangePasswordForm, NewAdminForm } from "@/components/admin/AccountForms";
import { DeleteButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { deleteUserAction } from "@/app/(admin)/admin/actions";

export default async function AccountPage() {
  const s = await requireAdmin();
  const isAdmin = s.role === "admin";
  const users = isAdmin ? await query<{ id: number; email: string; name: string; role: string }>("SELECT id, email, name, role FROM admin_users ORDER BY id") : [];
  return (
    <>
      <PageTitle title="Account" sub={`Signed in as ${s.email} (${s.role})`} />
      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl bg-white p-6 shadow-sm"><h2 className="mb-4 font-semibold">Change password</h2><ChangePasswordForm /></section>
        {isAdmin && (
          <>
            <section className="rounded-2xl bg-white p-6 shadow-sm"><h2 className="mb-4 font-semibold">Add a user</h2><NewAdminForm /></section>
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 font-semibold">Users</h2>
              <ul className="divide-y divide-slate-100 text-sm">
                {users.map((u) => (
                  <li key={u.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-medium">{u.name}
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${u.role === "admin" ? "bg-navy-900 text-white" : "bg-brand-50 text-brand-700"}`}>{u.role}</span>
                      </p>
                      <p className="truncate text-muted">{u.email}</p>
                    </div>
                    {u.id !== s.uid ? <DeleteButton action={deleteUserAction} id={u.id} label="Remove" /> : <span className="text-xs text-muted">You</span>}
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </>
  );
}
