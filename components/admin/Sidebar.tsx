"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Briefcase, Newspaper, PenSquare, Inbox, UserCog, ExternalLink, LogOut, MessageSquareQuote, Building2, Images, ListChecks } from "lucide-react";

export default function Sidebar({ name, role, unread, logout }: { name: string; role: "admin" | "editor"; unread: number; logout: () => Promise<void> }) {
  const path = usePathname();
  const all = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, adminOnly: true },
    { href: "/admin/case-studies", label: "Case Studies", icon: Briefcase, adminOnly: true },
    { href: "/admin/blog", label: "Blog Articles", icon: Newspaper },
    { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote, adminOnly: true },
    { href: "/admin/clients", label: "Client Logos", icon: Building2, adminOnly: true },
    { href: "/admin/media", label: "Media Library", icon: Images },
    { href: "/admin/content", label: "Website Content", icon: PenSquare, adminOnly: true },
    { href: "/admin/messages", label: "Messages", icon: Inbox, badge: unread, adminOnly: true },
    { href: "/admin/project-form", label: "Project Form", icon: ListChecks, adminOnly: true },
    { href: "/admin/account", label: "Account", icon: UserCog },
  ];
  const items = all.filter((i) => role === "admin" || !i.adminOnly);
  return (
    <aside className="flex w-full shrink-0 flex-col bg-navy-950 text-slate-300 lg:sticky lg:top-0 lg:h-screen lg:w-64">
      <div className="flex items-center gap-2.5 px-6 py-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/cloud.png" alt="" className="h-7 w-auto" />
        <span className="text-lg text-white"><b>SKY</b> <span className="text-sky-cyan">SOFT</span></span>
        <span className="ms-auto rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">Admin</span>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible">
        {items.map(({ href, label, icon: Icon, badge }) => {
          const active = href === "/admin" ? path === href : path.startsWith(href);
          return (
            <Link key={href} href={href} className={`flex shrink-0 items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${active ? "bg-brand-600 text-white" : "hover:bg-white/5 hover:text-white"}`}>
              <Icon className="h-[18px] w-[18px]" /> {label}
              {!!badge && <span className="ms-auto rounded-full bg-sky-cyan px-2 text-xs font-bold text-navy-950">{badge}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="hidden border-t border-white/10 p-4 lg:block">
        <a href="/" target="_blank" className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:text-white"><ExternalLink className="h-4 w-4" /> View website</a>
        <div className="mt-2 flex items-center justify-between px-2">
          <span className="truncate text-sm text-slate-400">{name}{role === "editor" && <span className="ms-1.5 rounded bg-white/10 px-1.5 py-0.5 text-[10px] uppercase">Editor</span>}</span>
          <form action={logout}><button className="rounded-lg p-2 hover:bg-white/5 hover:text-white" title="Sign out" aria-label="Sign out"><LogOut className="h-4 w-4" /></button></form>
        </div>
      </div>
    </aside>
  );
}
