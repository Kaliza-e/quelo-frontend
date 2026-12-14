import React, { useEffect, useState } from 'react';
import {
  Play,
  SkipForward,
  CheckCircle2,
  Megaphone,
  RefreshCw,
  Clock,
  User,
} from 'lucide-react';
import { queloNotify } from '../../services/queloNotify';
import { InstitutionLayout } from '../../components/layouts/InstitutionLayout';
import { queloInstitutionsAPI, queloQueueAPI } from '../../services/queloApi';

const QueueOperatorDesk = () => {
  const [services, setServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [counterName, setCounterName] = useState('Counter 1');
  const [tickets, setTickets] = useState([]);
  const [busy, setBusy] = useState(false);

  const loadDesk = async () => {
    const [svcs, qTickets] = await Promise.all([
      queloInstitutionsAPI.getServices(1),
      queloQueueAPI.getInstitutionQueue(1),
    ]);
    setServices(svcs);
    if (!selectedServiceId && svcs.length > 0) {
      setSelectedServiceId(svcs[0].id);
    }
    setTickets(qTickets);
  };

  useEffect(() => {
    loadDesk();
  }, []);

  const serviceTickets = selectedServiceId
    ? tickets.filter((t) => String(t.serviceId) === String(selectedServiceId))
    : tickets;

  const currentTicket = serviceTickets.find((t) => t.status === 'SERVING' || t.status === 'CALLED');
  const waitingTickets = serviceTickets.filter((t) => t.status === 'WAITING');

  const handleCallNext = async () => {
    if (!selectedServiceId) return;
    setBusy(true);
    try {
      const res = await queloQueueAPI.callNext(selectedServiceId, counterName);
      if (res?.ticketNumber) {
        queloNotify.success({
          title: `Ticket ${res.ticketNumber} called`,
          description: `Visitor directed to ${counterName}.`,
        });
      } else {
        queloNotify.info({
          title: 'Queue clear',
          description: res?.message || 'No waiting tickets in this queue.',
        });
      }
      await loadDesk();
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (ticketId, status, label) => {
    setBusy(true);
    try {
      await queloQueueAPI.updateStatus(ticketId, status, counterName);
      queloNotify.success({
        title: 'Queue updated',
        description: label,
      });
      await loadDesk();
    } finally {
      setBusy(false);
    }
  };

  return (
    <InstitutionLayout
      title="Queue Operator Desk"
      subtitle="Call next ticket, start service, skip, or complete with one tap"
      action={
        <button onClick={loadDesk} className="quelo-btn-secondary text-xs !py-2 !px-3">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Sync</span>
        </button>
      }
    >
      <div className="space-y-5">
        {/* Service & Counter Selector */}
        <div className="quelo-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto">
            {services.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedServiceId(s.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  String(selectedServiceId) === String(s.id)
                    ? 'bg-[#082D2B] text-white'
                    : 'bg-[#F8FAF9] border border-[#E2E8E7] text-[#64748B] hover:text-[#082D2B]'
                }`}
              >
                {s.name} ({s.codePrefix})
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-[#64748B]">Desk:</label>
            <select
              value={counterName}
              onChange={(e) => setCounterName(e.target.value)}
              className="quelo-input !w-auto !py-1.5 text-xs font-semibold"
            >
              <option value="Counter 1">Counter 1</option>
              <option value="Counter 2">Counter 2</option>
              <option value="Counter 3">Counter 3</option>
              <option value="Express Desk">Express Desk</option>
            </select>
          </div>
        </div>

        {/* Main Two-Column Operator Console */}
        <div className="grid lg:grid-cols-12 gap-5">
          {/* Now Serving Focal Panel */}
          <div className="lg:col-span-7 quelo-anchor-card p-6 sm:p-8 flex flex-col justify-between gap-6">
            {currentTicket ? (
              <>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#14B8A6] text-xs font-bold">
                      {currentTicket.status === 'CALLED' ? 'Called to Desk' : 'Now Serving'} · {currentTicket.counterName || counterName}
                    </span>
                    <div className="text-5xl sm:text-6xl font-extrabold tracking-tight text-white mt-4">
                      {currentTicket.ticketNumber}
                    </div>
                    <p className="text-sm text-teal-100/85 mt-2 flex items-center gap-2">
                      <User className="w-4 h-4 text-[#14B8A6]" />
                      {currentTicket.userName || 'Visitor'} · {currentTicket.joinMode}
                    </p>
                  </div>
                </div>

                {/* Big Operator Action Controls */}
                <div className="grid sm:grid-cols-3 gap-2.5 pt-4 border-t border-white/10">
                  {currentTicket.status === 'CALLED' && (
                    <button
                      disabled={busy}
                      onClick={() => handleStatusChange(currentTicket.id, 'SERVING', `Serving ${currentTicket.ticketNumber}`)}
                      className="quelo-btn-teal py-3"
                    >
                      <Play className="w-4 h-4" />
                      <span>Start Serving</span>
                    </button>
                  )}
                  <button
                    disabled={busy}
                    onClick={() => handleStatusChange(currentTicket.id, 'COMPLETED', `Completed ${currentTicket.ticketNumber}`)}
                    className="quelo-btn-teal py-3"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Complete</span>
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => handleStatusChange(currentTicket.id, 'SKIPPED', `Skipped ${currentTicket.ticketNumber}`)}
                    className="inline-flex items-center justify-center gap-2 font-semibold rounded-xl px-4 py-3 text-sm bg-white/10 hover:bg-white/20 text-white transition-colors"
                  >
                    <SkipForward className="w-4 h-4" />
                    <span>Skip Ticket</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="py-8 text-center space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#14B8A6]">Counter Ready</p>
                <h2 className="text-2xl font-extrabold text-white">No visitor currently at {counterName}</h2>
                <p className="text-xs text-teal-100/75">
                  {waitingTickets.length} ticket(s) waiting in this queue.
                </p>
                <button
                  disabled={busy || waitingTickets.length === 0}
                  onClick={handleCallNext}
                  className="quelo-btn-teal px-6 py-3 text-sm"
                >
                  <Megaphone className="w-4 h-4" />
                  <span>Call Next Ticket</span>
                </button>
              </div>
            )}
          </div>

          {/* Waiting Queue List */}
          <div className="lg:col-span-5 quelo-card p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#082D2B]">Up Next in Queue</h3>
                <p className="text-xs text-[#64748B]">{waitingTickets.length} waiting</p>
              </div>
              <button
                disabled={busy || waitingTickets.length === 0}
                onClick={handleCallNext}
                className="quelo-btn-primary text-xs !py-2 !px-3.5"
              >
                <Megaphone className="w-3.5 h-3.5 text-[#14B8A6]" />
                <span>Call Next</span>
              </button>
            </div>

            <div className="divide-y divide-[#F1F5F4] flex-1">
              {waitingTickets.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#64748B]">
                  The waiting line is clear.
                </div>
              ) : (
                waitingTickets.map((t, idx) => (
                  <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-12 h-9 rounded-lg bg-[#E8F7F4] text-[#082D2B] font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                        {t.ticketNumber}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#082D2B] truncate">{t.userName || 'Visitor'}</p>
                        <p className="text-[11px] text-[#64748B] flex items-center gap-1">
                          <Clock className="w-3 h-3" /> #{idx + 1} · {t.joinMode}
                        </p>
                      </div>
                    </div>
                    <button
                      disabled={busy}
                      onClick={() => handleStatusChange(t.id, 'CALLED', `Called ${t.ticketNumber} to ${counterName}`)}
                      className="text-xs font-bold text-[#0D9488] hover:underline flex-shrink-0"
                    >
                      Call
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </InstitutionLayout>
  );
};

export default QueueOperatorDesk;
