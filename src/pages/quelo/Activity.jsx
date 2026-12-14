import React, { useEffect, useState } from 'react';
import {
  Ticket,
  Package,
  ShieldCheck,
  Bell,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { QueloShell } from '../../components/QueloShell';
import { queloQueueAPI, queloLostFoundAPI } from '../../services/queloApi';

const Activity = () => {
  const [activeTab, setActiveTab] = useState('queues'); // queues | items | claims | notifications
  const [tickets, setTickets] = useState([]);
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Welcome to quelo',
      body: 'Your unified account is ready for SmartQueue tickets and Lost & Found recovery.',
      time: 'Just now',
      read: false,
    },
    {
      id: 2,
      title: 'Queue Turn Notifications Active',
      body: 'You will be alerted automatically when your ticket status changes to Called.',
      time: 'Today',
      read: true,
    },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [t, it, cl] = await Promise.all([
          queloQueueAPI.getMyTickets(),
          queloLostFoundAPI.getItems(),
          queloLostFoundAPI.getMyClaims(),
        ]);
        setTickets(t);
        setItems(it.slice(0, 6));
        setClaims(cl);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const tabs = [
    { id: 'queues', label: 'Queue History', icon: Ticket, count: tickets.length },
    { id: 'claims', label: 'My Claims', icon: ShieldCheck, count: claims.length },
    { id: 'items', label: 'Reported Items', icon: Package, count: items.length },
    { id: 'notifications', label: 'Notifications', icon: Bell, count: notifications.filter((n) => !n.read).length },
  ];

  return (
    <QueloShell title="Activity" subtitle="Your queue history, reported items, claim updates, and notifications">
      <div className="space-y-5">
        {/* Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {tabs.map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                activeTab === id
                  ? 'bg-[#082D2B] text-white'
                  : 'bg-white border border-[#E2E8E7] text-[#64748B] hover:text-[#082D2B]'
              }`}
            >
              <Icon className={`w-4 h-4 ${activeTab === id ? 'text-[#14B8A6]' : ''}`} />
              <span>{label}</span>
              {count > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    activeTab === id ? 'bg-white/15 text-white' : 'bg-[#E8F7F4] text-[#082D2B]'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="quelo-card p-10 text-center text-sm text-[#64748B]">Loading activity...</div>
        ) : (
          <>
            {activeTab === 'queues' && (
              <div className="quelo-card divide-y divide-[#F1F5F4]">
                {tickets.length === 0 ? (
                  <div className="p-10 text-center text-xs text-[#64748B]">
                    No queue tickets yet. Visit SmartQueue to join a digital queue.
                  </div>
                ) : (
                  tickets.map((t) => (
                    <div key={t.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-[#E8F7F4] text-[#082D2B] font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                          {t.ticketNumber}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#082D2B] truncate">{t.institutionName}</p>
                          <p className="text-xs text-[#64748B] truncate">{t.serviceName} · {t.joinMode}</p>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex-shrink-0 ${
                          t.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : t.status === 'CANCELLED' || t.status === 'SKIPPED'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-[#E8F7F4] text-[#0D9488]'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'claims' && (
              <div className="quelo-card divide-y divide-[#F1F5F4]">
                {claims.length === 0 ? (
                  <div className="p-10 text-center text-xs text-[#64748B]">
                    No ownership claims submitted yet.
                  </div>
                ) : (
                  claims.map((c) => (
                    <div key={c.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#082D2B] truncate">{c.itemTitle || `Item #${c.itemId}`}</p>
                        <p className="text-xs text-[#64748B] mt-0.5 line-clamp-1">
                          Private proof submitted · {c.reviewNotes || 'Awaiting institution review'}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex-shrink-0 inline-flex items-center gap-1 ${
                          c.status === 'APPROVED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : c.status === 'REJECTED'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {c.status === 'APPROVED' ? <CheckCircle2 className="w-3.5 h-3.5" /> : c.status === 'REJECTED' ? <XCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                        {c.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'items' && (
              <div className="quelo-card divide-y divide-[#F1F5F4]">
                {items.map((item) => (
                  <div key={item.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#E8F7F4] text-[#082D2B]">
                          {item.type}
                        </span>
                        <span className="text-xs text-[#64748B]">{item.category}</span>
                      </div>
                      <p className="text-sm font-bold text-[#082D2B] mt-1 truncate">{item.title}</p>
                      <p className="text-xs text-[#64748B] truncate">{item.location}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#0D9488]">{item.status}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <button onClick={markAllRead} className="text-xs font-semibold text-[#0D9488] hover:underline">
                    Mark all as read
                  </button>
                </div>
                <div className="quelo-card divide-y divide-[#F1F5F4]">
                  {notifications.map((n) => (
                    <div key={n.id} className={`p-4 sm:p-5 flex items-start gap-3 ${!n.read ? 'bg-[#E8F7F4]/35' : ''}`}>
                      <div className="w-9 h-9 rounded-xl bg-[#E8F7F4] text-[#14B8A6] flex items-center justify-center flex-shrink-0">
                        <Bell className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-[#082D2B]">{n.title}</p>
                          <span className="text-[11px] text-[#64748B]">{n.time}</span>
                        </div>
                        <p className="text-xs text-[#64748B] mt-1">{n.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </QueloShell>
  );
};

export default Activity;
