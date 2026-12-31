import { NavLink, Outlet, useLocation } from "react-router";
import type { ReactNode } from "react";
import { useAuth } from "../hooks/useAuth";

const navItems = [
  { to: "/", label: "Dashboard", icon: "dashboard", end: true },
  { to: "/tasks", label: "Tasks", icon: "tasks", end: false },
  { to: "/projects", label: "Projects", icon: "projects", end: false },
] as const;

type IconName = (typeof navItems)[number]["icon"] | "brand" | "menu" | "logout";

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    brand: <><path d="m4 12 5 5L20 6" /><path d="m12 17 3 3 7-7" /></>,
    dashboard: <><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" /></>,
    tasks: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="m7 12 3 3 7-7" /></>,
    projects: <path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    logout: <><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function Brand() {
  return <div className="tf-brand"><span className="tf-brand-mark"><Icon name="brand" /></span><span>TaskFlow</span></div>;
}

function Navigation({ mobile = false }: { mobile?: boolean }) {
  return <nav aria-label={mobile ? "Mobile navigation" : "Main"} className="tf-nav">
    {navItems.map(({ to, label, icon, end }) => <NavLink key={to} to={to} end={end} aria-label={label} title={label}
      onClick={mobile ? (event) => event.currentTarget.closest("details")?.removeAttribute("open") : undefined}
      className={({ isActive }) => isActive ? "tf-nav-link active" : "tf-nav-link"}>
      <Icon name={icon} /><span>{label}</span>
    </NavLink>)}
  </nav>;
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const section = pathname.startsWith("/tasks") ? "Tasks" : pathname.startsWith("/projects") ? "Projects" : "Dashboard";
  return <div className="tf-shell">
    <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
    <aside className="tf-sidebar">
      <Brand />
      <div className="tf-nav-caption">WORKSPACE</div>
      <Navigation />
      <div className="tf-sidebar-account">
        <span className="tf-avatar" aria-hidden="true">{user?.name?.trim().charAt(0).toUpperCase() || "U"}</span>
        <div className="tf-account-name"><strong>{user?.name}</strong><span>Workspace account</span></div>
        <button type="button" onClick={logout} className="tf-logout" aria-label="Log out" title="Log out"><Icon name="logout" /></button>
      </div>
    </aside>
    <div className="tf-workspace">
      <header className="tf-topbar">
        <details className="tf-mobile-menu">
          <summary aria-label="Open navigation"><Icon name="menu" /></summary>
          <Navigation mobile />
        </details>
        <Brand />
        <div className="tf-breadcrumb"><span>Workspace</span><span aria-hidden="true">/</span><strong>{section}</strong></div>
        <button type="button" onClick={logout} className="tf-mobile-logout">Log out</button>
      </header>
      <main id="main" tabIndex={-1} className="tf-main outline-none"><Outlet /></main>
    </div>
  </div>;
}
