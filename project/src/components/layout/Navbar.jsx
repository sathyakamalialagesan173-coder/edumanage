import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell, ChevronDown, LogOut, User, Settings } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { APP_NAME } from '@/utils/constants';

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const initials = (user?.name || 'A')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-secondary-200 bg-white/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-secondary-600 transition hover:bg-secondary-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden sm:block">
          <h1 className="text-base font-semibold text-secondary-800">{APP_NAME}</h1>
          <p className="text-xs text-secondary-500">Admin Dashboard</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notifications */}
        <button
          className="relative rounded-lg p-2 text-secondary-500 transition hover:bg-secondary-100 hover:text-secondary-700"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger-500 ring-2 ring-white" />
        </button>

        {/* Profile dropdown */}
        <div className="relative" ref={ref}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-lg p-1.5 pr-2 transition hover:bg-secondary-100"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-600 text-sm font-semibold text-white">
              {initials}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium leading-tight text-secondary-800">{user?.name}</p>
              <p className="text-xs leading-tight text-secondary-500">{user?.role}</p>
            </div>
            <ChevronDown className="hidden h-4 w-4 text-secondary-400 sm:block" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-56 animate-scale-in overflow-hidden rounded-xl border border-secondary-200 bg-white py-1 shadow-card-hover">
              <div className="border-b border-secondary-100 px-4 py-3">
                <p className="text-sm font-semibold text-secondary-800">{user?.name}</p>
                <p className="truncate text-xs text-secondary-500">{user?.email}</p>
              </div>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/dashboard');
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-secondary-600 transition hover:bg-secondary-50"
              >
                <User className="h-4 w-4" /> Profile
              </button>
              <button className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-secondary-600 transition hover:bg-secondary-50">
                <Settings className="h-4 w-4" /> Settings
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                  navigate('/login');
                }}
                className="flex w-full items-center gap-2.5 border-t border-secondary-100 px-4 py-2.5 text-sm text-danger-600 transition hover:bg-danger-50"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
