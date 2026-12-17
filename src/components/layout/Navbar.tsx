import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCheck,
  CheckCircle2,
  Download,
  Info,
  LogOut,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { User, UserRole } from '../../types';
import { useNotifications } from '../../context/NotificationContext';

interface NavbarProps {
  user: User;
  onOpenEmergency: () => void;
  onOpenExport: () => void;
  onLogout: () => void;
}

const ROLE_BADGE_MAP: Record<UserRole, { label: string; classes: string }> = {
  patient: {
    label: 'Patient Portal',
    classes: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
  },
  doctor: {
    label: 'Clinician / MD',
    classes: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  pharmacy: {
    label: 'Dispensary Rx',
    classes: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  },
  donor: {
    label: 'Blood Donor',
    classes: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  },
  admin: {
    label: 'Master Admin',
    classes: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
};

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onOpenEmergency,
  onOpenExport,
  onLogout,
}) => {
  const badge = ROLE_BADGE_MAP[user.role] || ROLE_BADGE_MAP.patient;
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearNotifications } =
    useNotifications();
  const [notifOpen, setNotifOpen] = useState(false);
  const notifContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(event.target as Node)
      ) {
        setNotifOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-cyan-600 text-slate-950 shadow-lg shadow-teal-500/20">
            <Activity className="h-6 w-6 stroke-[2.4]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-white">MediCare AI</span>
              <span className="hidden items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300 sm:inline-flex">
                <ShieldCheck className="h-3 w-3" />
                HIPAA / GDPR
              </span>
            </div>
            <p className="text-xs text-slate-400">Full-Stack Clinical Intelligence Platform</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Confirmation Notifications Bell */}
          <div ref={notifContainerRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-expanded={notifOpen}
              aria-haspopup="true"
              aria-label={`Confirmation notifications (${unreadCount} unread)`}
              className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-teal-500/50 hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-teal-400"
            >
              <Bell className="h-4 w-4 text-teal-400" />
              <span className="hidden md:inline">Confirmations</span>
              {unreadCount > 0 && (
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold tabular-nums text-slate-950">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                role="region"
                aria-label="Confirmation messages"
                className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl sm:w-96"
              >
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                  <div>
                    <p className="text-xs font-bold text-white">Confirmation Notifications</p>
                    <p className="text-[11px] text-slate-400">
                      {unreadCount} unread • {notifications.length} total
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllAsRead}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2 py-1 text-[11px] text-teal-300 hover:bg-slate-800"
                      >
                        <CheckCheck className="h-3 w-3" />
                        Mark read
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={clearNotifications}
                        aria-label="Clear all notifications"
                        className="rounded-lg border border-slate-700 p-1 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-80 divide-y divide-slate-800 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-slate-400">
                      No confirmation messages yet. Actions such as bookings, prescriptions, bed
                      reservations, and orders appear here.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markAsRead(n.id)}
                        className={`flex w-full items-start gap-2.5 px-4 py-3 text-left transition hover:bg-slate-800/70 ${
                          n.read ? 'opacity-70' : 'bg-teal-500/5'
                        }`}
                      >
                        {n.type === 'success' ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        ) : n.type === 'warning' || n.type === 'error' ? (
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                        ) : (
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-bold text-white">{n.title}</p>
                            {!n.read && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-300">{n.message}</p>
                          <p className="mt-1 text-[10px] text-slate-500">
                            {new Date(n.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenEmergency}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25 focus-visible:outline-2 focus-visible:outline-rose-400"
          >
            <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
            Emergency SOS
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-teal-400"
          >
            <Download className="h-3.5 w-3.5 text-teal-400" />
            <span className="hidden md:inline">Export Source</span>
          </button>

          <div className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-800/70 px-3 py-1.5">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-7 w-7 rounded-full object-cover ring-1 ring-slate-600"
              />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-700 text-slate-200">
                <UserIcon className="h-4 w-4" />
              </div>
            )}
            <div className="hidden text-left sm:block">
              <p className="max-w-[150px] truncate text-xs font-semibold text-white">{user.name}</p>
              <span
                className={`inline-block rounded border px-1.5 py-0.2 text-[10px] font-semibold ${badge.classes}`}
              >
                {badge.label}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-500/40 hover:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
