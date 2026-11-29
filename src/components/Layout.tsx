import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Instagram,
  Grid,
  Zap,
  Users,
  Settings as SettingsIcon,
  ShieldAlert,
  LogOut,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';

export const Layout: React.FC = () => {
  const { tenant, igAccount, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-zinc-950 text-zinc-100 font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 bg-zinc-900/60 p-5 flex flex-col justify-between">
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
            <NavLink
              to="/posts"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                  isActive ? 'bg-purple-600/20 text-purple-400 font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                }`
              }
            >
              <Grid className="w-4 h-4" />
              <span>Posts & Reels</span>
            </NavLink>

            <NavLink
              to="/automations"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                  isActive ? 'bg-purple-600/20 text-purple-400 font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                }`
              }
            >
              <Zap className="w-4 h-4" />
              <span>Automations</span>
            </NavLink>

            <NavLink
              to="/leads"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                  isActive ? 'bg-purple-600/20 text-purple-400 font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                }`
              }
            >
              <Users className="w-4 h-4" />
              <span>Leads & Activity</span>
            </NavLink>

            <NavLink
              to="/connect"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                  isActive ? 'bg-purple-600/20 text-purple-400 font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                }`
              }
            >
              <Instagram className="w-4 h-4" />
              <span>Connect Account</span>
            </NavLink>

            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                  isActive ? 'bg-purple-600/20 text-purple-400 font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
                }`
              }
            >
              <SettingsIcon className="w-4 h-4" />
              <span>Settings</span>
            </NavLink>

            {tenant?.role === 'admin' && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
                    isActive ? 'bg-amber-500/20 text-amber-400 font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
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
      <main className="flex-1 overflow-y-auto p-8 bg-zinc-950">
        <Outlet />
      </main>
    </div>
  );
};
