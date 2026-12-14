import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Building2,
  Clock,
  MapPin,
  Smartphone,
  Users,
  CheckCircle2,
  XCircle,
  RefreshCw,
  QrCode,
  Radio,
  ArrowLeft,
} from 'lucide-react';
import { queloNotify } from '../../services/queloNotify';
import { QueloConfirmDialog } from '../../components/ui/QueloConfirmDialog';
import { QueloShell } from '../../components/QueloShell';
import { queloInstitutionsAPI, queloQueueAPI } from '../../services/queloApi';

const QUEUE_STEPS = ['WAITING', 'CALLED', 'SERVING', 'COMPLETED'];

const CATEGORIES = ['All', 'Healthcare', 'Civic Services', 'Education', 'Community'];

const SmartQueue = () => {
  const [searchParams] = useSearchParams();
  const initialInstId = searchParams.get('institution');

  const [tab, setTab] = useState('discover'); // 'discover' | 'ticket'
  const [institutions, setInstitutions] = useState([]);
  const [selectedInst, setSelectedInst] = useState(null);
  const [branches, setBranches] = useState([]);
  const [services, setServices] = useState([]);
  const [myTickets, setMyTickets] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  const [joinMode, setJoinMode] = useState('REMOTE');
  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState(null);
  const [cancelTargetId, setCancelTargetId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const handleSelectInstitution = useCallback(async (inst) => {
    setSelectedInst(inst);
    try {
      const detail = await queloInstitutionsAPI.getDetail(inst.id);
      setBranches(detail.branches || []);
      const svcs = await queloInstitutionsAPI.getServices(inst.id);
      setServices(svcs || []);
    } catch {
      queloNotify.error({
        title: 'Unable to load services',
        description: 'We could not fetch services for this institution. Please try again.',
      });
    }
  }, []);

  const loadInitial = useCallback(async () => {
    try {
      const [insts, tickets] = await Promise.all([
        queloInstitutionsAPI.getApproved(),
        queloQueueAPI.getMyTickets(),
      ]);
      setInstitutions(insts);
      setMyTickets(tickets);

      const active = tickets.find((t) => ['WAITING', 'CALLED', 'SERVING'].includes(t.status));
      if (active && !initialInstId) {
        setTab('ticket');
      }

      if (initialInstId) {
        const match = insts.find((i) => String(i.id) === String(initialInstId));
        if (match) void handleSelectInstitution(match);
      }
    } finally {
      setLoading(false);
    }
  }, [initialInstId, handleSelectInstitution]);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  const handleJoinQueue = async (svc) => {
    setJoiningId(svc.id);
    try {
      const branch = branches.find((b) => b.id === svc.branchId) || branches[0];
      const ticket = await queloQueueAPI.joinQueue({
        serviceId: svc.id,
        joinMode,
        serviceName: svc.name,
        institutionId: selectedInst?.id,
        institutionName: selectedInst?.name,
        branchName: branch?.name || 'Main Branch',
        codePrefix: svc.codePrefix,
        avgServiceMinutes: svc.avgServiceMinutes,
      });
      setMyTickets((prev) => [ticket, ...prev]);
      setTab('ticket');
      queloNotify.success({
        title: "You're in the queue!",
        description: `Ticket ${ticket.ticketNumber} has been issued. You're currently number ${ticket.queuePosition} in line.`,
      });
    } catch {
      queloNotify.error({
        title: 'Unable to join queue',
        description: "We couldn't complete your request. Please try again.",
      });
    } finally {
      setJoiningId(null);
    }
  };

  const handleConfirmCancelTicket = async () => {
    if (!cancelTargetId) return;
    setCancelling(true);
    try {
      await queloQueueAPI.cancelTicket(cancelTargetId);
      setMyTickets((prev) =>
        prev.map((t) => (t.id === cancelTargetId ? { ...t, status: 'CANCELLED' } : t))
      );
      queloNotify.info({
        title: 'Ticket cancelled',
        description: 'Your spot in the queue has been released.',
      });
      setCancelTargetId(null);
    } catch {
      queloNotify.error({
        title: 'Unable to cancel ticket',
        description: 'Please refresh and try cancelling again.',
      });
    } finally {
      setCancelling(false);
    }
  };

  const activeTicket = myTickets.find((t) => ['WAITING', 'CALLED', 'SERVING'].includes(t.status));

  const filteredInstitutions = institutions.filter((inst) => {
    const matchesCat = category === 'All' || inst.category === category;
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      !term ||
      inst.name?.toLowerCase().includes(term) ||
      inst.city?.toLowerCase().includes(term) ||
      inst.category?.toLowerCase().includes(term);
    return matchesCat && matchesSearch;
  });

  const currentStepIdx = activeTicket ? Math.max(0, QUEUE_STEPS.indexOf(activeTicket.status)) : 0;

  return (
    <QueloShell title="SmartQueue" subtitle="Join digital queues remotely or onsite with live status tracking">
      <div className="space-y-5">
        {/* Top Segmented Switcher */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex p-1 rounded-xl bg-white border border-[#E2E8E7]">
            <button
              onClick={() => setTab('discover')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                tab === 'discover' ? 'bg-[#082D2B] text-white' : 'text-[#64748B] hover:text-[#082D2B]'
              }`}
            >
              Find a Queue
            </button>
            <button
              onClick={() => setTab('ticket')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                tab === 'ticket' ? 'bg-[#082D2B] text-white' : 'text-[#64748B] hover:text-[#082D2B]'
              }`}
            >
              <span>My Digital Ticket</span>
              {activeTicket && <span className="w-2 h-2 rounded-full bg-[#14B8A6]" />}
            </button>
          </div>

          <button onClick={loadInitial} className="quelo-btn-secondary !py-2 !px-3 text-xs">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {/* ── TAB 1: DIGITAL TICKET VIEW ── */}
        {tab === 'ticket' && (
          <div className="max-w-xl mx-auto space-y-5">
            {activeTicket ? (
              <div className="quelo-card overflow-hidden">
                {/* Deep Teal Ticket Header */}
                <div className="bg-[#082D2B] text-white p-6 text-center relative">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#14B8A6] text-xs font-semibold mb-3">
                    <Radio className="w-3.5 h-3.5 animate-pulse" />
                    <span>{activeTicket.joinMode === 'ONSITE' ? 'Onsite Check-In' : 'Remote Queue'}</span>
                  </div>
                  <p className="text-xs uppercase tracking-widest text-teal-200/75 font-semibold">
                    Your Ticket Number
                  </p>
                  <div className="text-5xl font-extrabold tracking-tight my-2 text-white">
                    {activeTicket.ticketNumber}
                  </div>
                  <p className="text-sm font-semibold text-teal-100">{activeTicket.institutionName}</p>
                  <p className="text-xs text-teal-200/75 mt-0.5">
                    {activeTicket.serviceName} · {activeTicket.branchName || 'Main Branch'}
                  </p>
                </div>

                {/* Queue Progress Stepper */}
                <div className="p-6 space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-[#082D2B]">Queue Progress</span>
                      <span className="quelo-badge-teal uppercase text-[11px]">{activeTicket.status}</span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 pt-2">
                      {QUEUE_STEPS.map((step, idx) => {
                        const reached = idx <= currentStepIdx;
                        return (
                          <div key={step} className="flex flex-col items-center text-center gap-1.5">
                            <div
                              className={`h-2 w-full rounded-full transition-colors ${
                                reached ? 'bg-[#14B8A6]' : 'bg-[#E2E8E7]'
                              }`}
                            />
                            <span
                              className={`text-[10px] font-bold capitalize ${
                                reached ? 'text-[#082D2B]' : 'text-[#94A3B8]'
                              }`}
                            >
                              {step.toLowerCase()}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Key Metrics */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E2E8E7] text-center">
                      <p className="text-[11px] font-semibold text-[#64748B]">Position</p>
                      <p className="text-xl font-extrabold text-[#082D2B] mt-0.5">
                        {activeTicket.status === 'WAITING' ? `#${activeTicket.queuePosition || 1}` : 'Now'}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E2E8E7] text-center">
                      <p className="text-[11px] font-semibold text-[#64748B]">Est. Wait</p>
                      <p className="text-xl font-extrabold text-[#082D2B] mt-0.5">
                        {activeTicket.estimatedWaitMinutes || 0}m
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#E8F7F4] border border-[#14B8A6]/30 text-center">
                      <p className="text-[11px] font-semibold text-[#082D2B]">Counter</p>
                      <p className="text-base font-extrabold text-[#082D2B] mt-1">
                        {activeTicket.counterName || 'TBA'}
                      </p>
                    </div>
                  </div>

                  {/* Digital Check-in QR Stub */}
                  <div className="p-4 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAF9] flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-white border border-[#E2E8E7] flex items-center justify-center flex-shrink-0">
                      <QrCode className="w-9 h-9 text-[#082D2B]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#082D2B]">Show at Service Desk</p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Present ticket <strong>{activeTicket.ticketNumber}</strong> when called. You will be alerted as your turn nears.
                      </p>
                    </div>
                  </div>

                  {/* Cancel Action */}
                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => setTab('discover')}
                      className="text-xs font-semibold text-[#64748B] hover:text-[#082D2B]"
                    >
                      Browse other services
                    </button>
                    <button
                      onClick={() => setCancelTargetId(activeTicket.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-xl transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Cancel Ticket</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="quelo-card p-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#E8F7F4] text-[#14B8A6] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#082D2B]">No active ticket</h3>
                <p className="text-xs text-[#64748B] max-w-xs mx-auto">
                  Select an institution and service to generate your digital queue ticket.
                </p>
                <button onClick={() => setTab('discover')} className="quelo-btn-primary text-xs mt-2">
                  Find an Institution
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 2: DISCOVER INSTITUTIONS & JOIN QUEUE ── */}
        {tab === 'discover' && !selectedInst && (
          <div className="space-y-4">
            {/* Search + Category Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search institutions, clinics, civic desks, or cities..."
                  className="quelo-input pl-10"
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                      category === cat
                        ? 'bg-[#082D2B] text-white'
                        : 'bg-white border border-[#E2E8E7] text-[#64748B] hover:text-[#082D2B]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Institutions Grid */}
            {loading ? (
              <div className="grid md:grid-cols-2 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="quelo-card p-5 h-36 animate-pulse" />
                ))}
              </div>
            ) : filteredInstitutions.length === 0 ? (
              <div className="quelo-card p-10 text-center text-sm text-[#64748B]">
                No participating institutions match your search.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {filteredInstitutions.map((inst) => (
                  <div
                    key={inst.id}
                    onClick={() => handleSelectInstitution(inst)}
                    className="quelo-card-interactive p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-[#E8F7F4] flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-5 h-5 text-[#14B8A6]" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#082D2B]">{inst.name}</h3>
                          <p className="text-xs text-[#64748B] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" /> {inst.address}, {inst.city}
                          </p>
                        </div>
                      </div>
                      <span className="quelo-badge-mint text-[11px] flex-shrink-0">{inst.category}</span>
                    </div>

                    <p className="text-xs text-[#64748B] line-clamp-2">{inst.description}</p>

                    <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F4] text-xs">
                      <span className="text-[#64748B]">
                        <strong className="text-[#082D2B]">{inst.serviceCount || 2}</strong> queue services
                      </span>
                      <span className="font-bold text-[#0D9488]">Select Service →</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── INSTITUTION DETAIL & SERVICE PICKER ── */}
        {tab === 'discover' && selectedInst && (
          <div className="space-y-5">
            <button
              onClick={() => setSelectedInst(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#082D2B]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to all institutions</span>
            </button>

            <div className="quelo-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="quelo-badge-mint text-[11px]">{selectedInst.category}</span>
                <h2 className="text-xl font-extrabold text-[#082D2B] mt-2">{selectedInst.name}</h2>
                <p className="text-xs text-[#64748B] mt-1">
                  {selectedInst.address}, {selectedInst.city}, {selectedInst.country}
                </p>
              </div>

              {/* Remote vs Onsite Toggle */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-[#64748B]">Join Mode</p>
                <div className="inline-flex p-1 rounded-xl bg-[#F8FAF9] border border-[#E2E8E7]">
                  <button
                    onClick={() => setJoinMode('REMOTE')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                      joinMode === 'REMOTE' ? 'bg-[#082D2B] text-white' : 'text-[#64748B]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" /> Remote
                  </button>
                  <button
                    onClick={() => setJoinMode('ONSITE')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                      joinMode === 'ONSITE' ? 'bg-[#082D2B] text-white' : 'text-[#64748B]'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" /> Onsite
                  </button>
                </div>
              </div>
            </div>

            {/* Services List */}
            <div className="grid md:grid-cols-2 gap-4">
              {services.map((svc) => (
                <div key={svc.id} className="quelo-card p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#082D2B]">{svc.name}</h3>
                      <span className="px-2 py-0.5 rounded-lg bg-[#E8F7F4] text-[#082D2B] font-mono text-xs font-bold">
                        Prefix {svc.codePrefix}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-1.5">{svc.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F4]">
                    <div className="flex items-center gap-3 text-xs text-[#64748B]">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#14B8A6]" />
                        <strong className="text-[#082D2B]">{svc.waitingCount ?? 0}</strong> waiting
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#14B8A6]" />
                        ~{svc.estimatedWaitMinutes ?? svc.avgServiceMinutes}m
                      </span>
                    </div>

                    <button
                      onClick={() => handleJoinQueue(svc)}
                      disabled={joiningId === svc.id}
                      className="quelo-btn-teal text-xs !py-2 !px-4"
                    >
                      {joiningId === svc.id ? 'Issuing...' : 'Join Queue'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <QueloConfirmDialog
        open={Boolean(cancelTargetId)}
        title="Cancel queue ticket?"
        description="Your current position in the queue will be released and you will need to rejoin if you still need this service."
        confirmLabel="Yes, cancel ticket"
        cancelLabel="Keep my spot"
        destructive
        busy={cancelling}
        onConfirm={handleConfirmCancelTicket}
        onCancel={() => setCancelTargetId(null)}
      />
    </QueloShell>
  );
};

export default SmartQueue;
