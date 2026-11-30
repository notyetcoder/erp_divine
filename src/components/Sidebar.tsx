"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, PanelLeft, PanelLeftClose, PanelLeftOpen, Search, X } from "lucide-react";

export type NavNode = { title: string; href?: string; children?: NavNode[] };

function contains(node: NavNode, path: string): boolean {
  return node.href === path || (node.children?.some((c) => contains(c, path)) ?? false);
}

function Branch({ node, path, depth }: { node: NavNode; path: string; depth: number }) {
  const hasKids = !!node.children?.length;
  const active = node.href === path;
  const [open, setOpen] = useState(() => hasKids && contains(node, path));

  useEffect(() => {
    if (hasKids && contains(node, path)) setOpen(true);
  }, [path, hasKids, node]);

  const pad = { paddingLeft: `${0.5 + depth * 0.75}rem` };
  const row = `flex min-w-0 flex-1 items-center rounded-lg py-1.5 pr-2 text-sm transition-colors duration-150 motion-reduce:transition-none ${
    active ? "bg-brand-100 font-semibold text-link" : "text-muted hover:bg-card hover:text-ink"
  }`;

  return (
    <li>
      <div className="flex items-center">
        {node.href ? (
          <Link href={node.href} aria-current={active ? "page" : undefined} className={row} style={pad}>
            <span className="truncate">{node.title}</span>
          </Link>
        ) : (
          <button type="button" onClick={() => setOpen((v) => !v)} className={`${row} text-left font-semibold text-ink`} style={pad}>
            <span className="truncate">{node.title}</span>
          </button>
        )}
        {hasKids && (
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={`${open ? "Collapse" : "Expand"} ${node.title}`} className="ml-0.5 shrink-0 rounded-md p-1.5 text-muted hover:text-ink">
            <ChevronRight size={14} aria-hidden="true" className={`transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-90" : ""}`} />
          </button>
        )}
      </div>
      {hasKids && open && (
        <ul className="mt-0.5 space-y-0.5">
          {node.children!.map((c) => (
            <Branch key={c.title + (c.href ?? "")} node={c} path={path} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

function Tree({ tree, heading }: { tree: NavNode[]; heading: string }) {
  const path = usePathname();
  return (
    <nav aria-label={heading}>
      <p className="px-2 pb-2 text-xs font-semibold text-muted">{heading}</p>
      <Link href="/search" className="mb-3 flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-sm text-muted transition-colors hover:border-brand-300 hover:text-ink">
        <Search size={14} aria-hidden="true" /> Search
      </Link>
      {tree.length === 0 && <div className="space-y-2" aria-hidden="true">{[70, 90, 60, 80, 55, 85].map((w, i) => <div key={i} className="h-5 animate-pulse rounded bg-line" style={{ width: `${w}%` }} />)}</div>}
      <ul className="space-y-0.5">
        {tree.map((n) => (
          <Branch key={n.title + (n.href ?? "")} node={n} path={path} depth={0} />
        ))}
      </ul>
    </nav>
  );
}

export default function SidebarShell({ tree, src, heading, children }: { tree?: NavNode[]; src?: string; heading: string; children: React.ReactNode }) {
  const path = usePathname();
  const [data, setData] = useState<NavNode[]>(tree ?? []);

  // Large trees (the docs library) load once from a cached file instead of riding on every page.
  useEffect(() => {
    if (!src) return;
    let alive = true;
    fetch(src).then((r) => (r.ok ? r.json() : [])).then((d) => alive && setData(d)).catch(() => undefined);
    return () => { alive = false; };
  }, [src]);
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Desktop: the sidebar can be hidden for full-width reading. The choice is remembered.
  useEffect(() => {
    try { setCollapsed(localStorage.getItem("sidebar-collapsed") === "1"); } catch { /* storage may be blocked */ }
  }, []);
  const toggleCollapsed = (v: boolean) => {
    setCollapsed(v);
    try { localStorage.setItem("sidebar-collapsed", v ? "1" : "0"); } catch { /* ignore */ }
  };

  useEffect(() => setDrawer(false), [path]);

  // Bring the current page into view inside the sidebar, centred.
  useEffect(() => {
    const t = setTimeout(() => {
      const box = document.getElementById("side-scroll");
      const el = box?.querySelector<HTMLElement>('[aria-current="page"]');
      if (box && el) box.scrollTop = Math.max(0, el.offsetTop - box.clientHeight / 2);
    }, 60);
    return () => clearTimeout(t);
  }, [path]);
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawer]);

  return (
    <div className="lg:flex">
      {!collapsed && (
        <aside className="hidden shrink-0 border-r border-line bg-surface lg:block lg:w-72">
          <div id="side-scroll" className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto p-4">
            <button type="button" onClick={() => toggleCollapsed(true)} aria-label="Hide the sidebar" className="mb-3 ml-auto flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted transition-colors hover:bg-card hover:text-ink">
              <PanelLeftClose size={14} aria-hidden="true" /> Hide
            </button>
            <Tree tree={data} heading={heading} />
          </div>
        </aside>
      )}

      <div className="min-w-0 flex-1">
        {collapsed && (
          <div className="sticky top-16 z-30 hidden h-0 lg:block">
            <button type="button" onClick={() => toggleCollapsed(false)} aria-label="Show the sidebar" className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink shadow-soft transition-colors hover:border-brand-300 hover:text-link">
              <PanelLeftOpen size={14} aria-hidden="true" /> Sidebar
            </button>
          </div>
        )}
        <div className="sticky top-16 z-30 border-b border-line bg-page/90 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setDrawer(true)} aria-expanded={drawer} aria-controls="side-drawer" className="container-page flex w-full items-center gap-2 py-3 text-sm font-semibold text-ink">
            <PanelLeft size={16} aria-hidden="true" /> Browse {heading.toLowerCase()}
          </button>
        </div>
        {children}
      </div>

      {drawer && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label={heading}>
          <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)} className="absolute inset-0 bg-ink/40" />
          <div id="side-drawer" className="absolute inset-y-0 left-0 w-[85%] max-w-sm overflow-y-auto bg-surface p-4 shadow-lift">
            <div className="mb-2 flex justify-end">
              <button type="button" onClick={() => setDrawer(false)} aria-label="Close" className="rounded-lg p-2 text-ink"><X size={20} /></button>
            </div>
            <Tree tree={data} heading={heading} />
          </div>
        </div>
      )}
    </div>
  );
}
