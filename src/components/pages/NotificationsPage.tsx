import React, { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { AppDatabase } from '../../types';
import { api } from '../../services/api';

interface NotificationsPageProps {
  db: AppDatabase;
  onRefresh: () => Promise<void>;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({ db, onRefresh }) => {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const items = db.notifications.filter((n) => (filter === 'unread' ? !n.read : true));

  const toggleRead = async (id: string, read: boolean) => {
    await api.markNotificationRead(id, read);
    await onRefresh();
  };

  const markAll = async () => {
    await api.markAllNotificationsRead();
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold ${
              filter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            All ({db.notifications.length})
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold ${
              filter === 'unread' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Unread ({db.notifications.filter((n) => !n.read).length})
          </button>
        </div>
        <button
          onClick={markAll}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <CheckCheck className="w-4 h-4 text-cyan-600" /> Mark All Read
        </button>
      </div>

      <div className="space-y-3">
        {items.map((n) => (
          <div
            key={n.id}
            className={`rounded-2xl border p-4 flex items-start justify-between gap-4 transition ${
              n.read ? 'bg-white border-slate-200/80' : 'bg-cyan-50/40 border-cyan-200 shadow-sm'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${n.read ? 'bg-slate-100 text-slate-500' : 'bg-cyan-100 text-cyan-700'}`}>
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-cyan-700">{n.type}</span>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-cyan-500" />}
                </div>
                <h4 className="text-sm font-semibold text-slate-900 mt-0.5">{n.title}</h4>
                <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                <div className="text-[11px] text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
              </div>
            </div>
            <button
              onClick={() => toggleRead(n.id, !n.read)}
              className="text-xs font-semibold text-cyan-700 hover:underline shrink-0"
            >
              {n.read ? 'Mark Unread' : 'Mark Read'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
