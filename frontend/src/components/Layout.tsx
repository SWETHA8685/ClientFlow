import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Activity, Bell, BriefcaseBusiness, CheckSquare, LayoutDashboard, Settings, Users } from "lucide-react";

const links = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/clients", label: "Clients", icon: Users },
  { to: "/tasks", label: "Tasks", icon: CheckSquare },
  { to: "/settings", label: "Settings", icon: Settings }
];

export default function Layout() {
  const location = useLocation();
  const current = links.find(link => link.to === location.pathname);
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><BriefcaseBusiness size={21} /></div>
          <span>Client<span className="brand-light">Flow</span></span>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <Icon size={18} strokeWidth={1.9} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><div className="help-icon"><Activity size={17} /></div><div><strong>Keep work moving</strong><span>Manage clients with clarity.</span></div></div>
          <div className="profile-row"><div className="avatar">ST</div><div className="profile-text"><strong>Workspace Admin</strong><span>Administrator</span></div><span className="online-dot" /></div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div><div className="breadcrumb">Workspace <span>/</span> {current?.label ?? "Client details"}</div><div className="topbar-title">{current?.label ?? "Client details"}</div></div>
          <div className="topbar-actions"><button className="icon-button" aria-label="Notifications"><Bell size={18} /></button><div className="top-avatar">ST</div></div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
