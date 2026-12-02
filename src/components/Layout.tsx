import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Instagram,
  Grid,
  Zap,
  Users,
  Activity,
  Settings as SettingsIcon,
  ShieldAlert,
  LogOut,
  AlertTriangle,
  Menu,
  X,
} from 'lucide-react';

export const Layout: React.FC = () => {
  const { tenant, igAccount, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/posts', label: 'Posts & Reels', icon: Grid },
    { to: '/automations', label: 'Automations', icon: Zap },
    { to: '/leads', label: 'Leads & Activity', icon: Users },
    { to: '/logs', label: 'Logs & Monitor', icon: Activity },
    { to: '/connect', label: 'Connect Account', icon: Instagram },
    { to: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-zinc-950 text-zinc-100 font-sans">
      {/* Mobile Top Navigation Bar */}
      <header className="md:hidden flex items-center justify-between px-4 py-3.5 bg-zinc-900 border-b border-zinc-800 sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white shadow-md">
            <Instagram className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-bold text-xs leading-tight text-white">JREA Automation</h1>
            <p className="text-[10px] text-zinc-400">Instagram DM Funnels</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {igAccount && igAccount.status === 'connected' ? (
            <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-950/60 border border-emerald-800/80 rounded-lg text-[11px] text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-medium max-w-[100px] truncate">@{igAccount.username}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 px-2 py-1 bg-rose-950/60 border border-rose-800/80 rounded-lg text-[10px] text-rose-400 font-medium">
              <AlertTriangle className="w-3 h-3" />
              <span>Offline</span>
            </div>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex">
          <div className="w-72 bg-zinc-900 border-r border-zinc-800 p-5 flex flex-col justify-between h-full shadow-2xl animate-in slide-in-from-left duration-200">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white">
                    <Instagram className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-bold text-xs text-white">JREA Automation</h2>
                    <p className="text-[10px] text-zinc-400">DM Funnels</p>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Connected IG Account status */}
              <div className="p-3 bg-zinc-800/70 rounded-xl border border-zinc-700/60">
                <div className="text-[10px] text-zinc-400 font-medium mb-1">Connected Account</div>
                {igAccount && igAccount.status === 'connected' ? (
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span className="text-xs font-semibold text-zinc-200 truncate">@{igAccount.username}</span>
                  </div>
                ) : (
                  <NavLink
                    to="/connect"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 font-medium"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Connect Account Now</span>
                  </NavLink>
                )}
              </div>

              {/* Navigation Links */}
              <nav className="space-y-1.5 text-sm">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl transition ${
                          isActive
                            ? 'bg-purple-600/20 text-purple-400 font-semibold border border-purple-500/30'
                            : 'text-zinc-300 hover:text-white hover:bg-zinc-800/60'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4" />
                      <span>{link.label}</span>
                    </NavLink>
                  );
                })}

                {tenant?.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl transition ${
                        isActive
                          ? 'bg-amber-500/20 text-amber-400 font-semibold'
                          : 'text-zinc-300 hover:text-white hover:bg-zinc-800/60'
                      }`
                    }
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>Agency Admin</span>
                  </NavLink>
                )}
              </nav>
            </div>

            {/* Mobile Footer & Logout */}
            <div className="pt-4 border-t border-zinc-800 space-y-3">
              <div className="px-1">
                <p className="text-xs font-semibold text-zinc-200 truncate">{tenant?.name || 'Client'}</p>
                <p className="text-[11px] text-zinc-400 truncate">{tenant?.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs text-rose-400 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/40 rounded-xl transition font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Click outside to close */}
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Desktop Sidebar (hidden on mobile, visible md+) */}
      <aside className="hidden md:flex w-64 border-r border-zinc-800 bg-zinc-900/60 p-5 flex-col justify-between flex-shrink-0 min-h-screen">
        <div className="space-y-6">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
              <Instagram className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-sm leading-tight text-white">JREA Automation</h1>
              <p className="text-[11px] text-zinc-400">Instagram DM Funnels</p>
            </div>
          </div>

          {/* Connected Instagram Account Status Banner */}
          <div className="p-3 bg-zinc-800/60 rounded-xl border border-zinc-700/50">
            <div className="text-[11px] text-zinc-400 font-medium mb-1">Instagram Account</div>
            {igAccount && igAccount.status === 'connected' ? (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="text-xs font-semibold text-zinc-200 truncate">@{igAccount.username}</span>
              </div>
            ) : igAccount && igAccount.status === 'token_expiring' ? (
              <div className="flex items-center gap-1.5 text-amber-400 text-xs">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Token Expiring</span>
              </div>
            ) : (
              <NavLink
                to="/connect"
                className="inline-flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 font-medium"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Not Connected</span>
              </NavLink>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 text-sm">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                      isActive
                        ? 'bg-purple-600/20 text-purple-400 font-medium'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}

            {tenant?.role === 'admin' && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                    isActive
                      ? 'bg-amber-500/20 text-amber-400 font-medium'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                  }`
                }
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Agency Admin</span>
              </NavLink>
            )}
          </nav>
        </div>

        {/* Footer Tenant Info & Logout */}
        <div className="pt-4 border-t border-zinc-800 space-y-3">
          <div className="px-1">
            <p className="text-xs font-semibold text-zinc-200 truncate">{tenant?.name || 'Client'}</p>
            <p className="text-[11px] text-zinc-400 truncate">{tenant?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-zinc-400 hover:text-rose-400 hover:bg-rose-950/20 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-zinc-950 min-h-[calc(100vh-60px)] md:min-h-screen">
        <Outlet />
      </main>
    </div>
  );
};
