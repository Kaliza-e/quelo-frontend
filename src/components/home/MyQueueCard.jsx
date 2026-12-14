import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, Radio, Ticket, Sparkles } from 'lucide-react';

const STEPS = ['WAITING', 'CALLED', 'SERVING', 'COMPLETED'];

export const MyQueueCard = ({ activeTicket, loading }) => {
  if (loading) {
    return (
      <section className="bg-white rounded-2xl border border-[#E4ECE9] p-6 animate-pulse space-y-4">
        <div className="h-4 w-32 bg-[#E4ECE9] rounded" />
        <div className="h-6 w-64 bg-[#E4ECE9] rounded" />
        <div className="h-12 w-full bg-[#F5F8F7] rounded-xl" />
      </section>
    );
  }

  if (!activeTicket) {
    return (
      <section
        aria-label="My queue status"
        className="bg-white rounded-2xl border border-[#E4ECE9] p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5"
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E8F7F4] text-[#073B36] flex items-center justify-center flex-shrink-0">
            <Ticket className="w-5 h-5 text-[#12BFAE]" />
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#073B36]">
              <Sparkles className="w-3 h-3 text-[#12BFAE]" />
              <span>SmartQueue</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#102D2A]">
              You&apos;re not in a queue right now
            </h3>
            <p className="text-xs sm:text-sm text-[#71818A] max-w-lg leading-relaxed">
              Skip physical waiting rooms. Discover a participating institution, select a service, and join remotely before you arrive.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-shrink-0">
          <Link
            to="/queues"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#073B36] hover:bg-[#062E2B] text-white text-xs sm:text-sm font-semibold transition-all"
          >
            <span>Explore Queues</span>
            <ArrowRight className="w-4 h-4 text-[#12BFAE]" />
          </Link>
        </div>
      </section>
    );
  }

  const currentStepIdx = Math.max(0, STEPS.indexOf(activeTicket.status));
  const hasEstimatedWait = typeof activeTicket.estimatedWaitMinutes === 'number';

  return (
    <section
      aria-label="Active queue ticket"
      className="bg-white rounded-2xl border border-[#E4ECE9] shadow-[0_8px_28px_-12px_rgba(7,59,54,0.12)] overflow-hidden"
    >
      <div className="grid lg:grid-cols-12">
        {/* Left Main Ticket Info */}
        <div className="lg:col-span-8 p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E8F7F4] text-[#073B36] text-[11px] font-semibold">
                <Radio className="w-3 h-3 text-[#12BFAE] animate-pulse" />
                <span>Live Queue · {activeTicket.status}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-[#102D2A] pt-1">
                {activeTicket.institutionName}
              </h3>
              <p className="text-xs sm:text-sm text-[#71818A] flex items-center gap-1.5">
                <span>{activeTicket.serviceName}</span>
                {activeTicket.branchName && (
                  <>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#12BFAE]" />
                      {activeTicket.branchName}
                    </span>
                  </>
                )}
              </p>
            </div>

            {/* Ticket Code Badge */}
            <div className="px-3.5 py-2 rounded-xl bg-[#073B36] text-white text-center flex-shrink-0">
              <p className="text-[10px] uppercase tracking-wider text-teal-200/80 font-medium">Ticket</p>
              <p className="text-lg sm:text-xl font-extrabold tracking-tight leading-tight">
                {activeTicket.ticketNumber}
              </p>
            </div>
          </div>

          {/* 4-Step Progress Bar */}
          <div className="space-y-2">
            <div className="grid grid-cols-4 gap-2">
              {STEPS.map((step, idx) => {
                const reached = idx <= currentStepIdx;
                return (
                  <div key={step} className="space-y-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-colors ${
                        reached ? 'bg-[#12BFAE]' : 'bg-[#E4ECE9]'
                      }`}
                    />
                    <p
                      className={`text-[11px] font-medium capitalize ${
                        reached ? 'text-[#102D2A] font-semibold' : 'text-[#71818A]'
                      }`}
                    >
                      {step.toLowerCase()}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Telemetry & Action Column */}
        <div className="lg:col-span-4 bg-[#F5F8F7] border-t lg:border-t-0 lg:border-l border-[#E4ECE9] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white rounded-xl border border-[#E4ECE9] p-3">
              <p className="text-[11px] font-medium text-[#71818A]">Position</p>
              <p className="text-lg font-bold text-[#102D2A] mt-0.5">
                {activeTicket.status === 'WAITING' ? `#${activeTicket.queuePosition || 1}` : 'Now'}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-[#E4ECE9] p-3">
              <p className="text-[11px] font-medium text-[#71818A]">Est. Wait</p>
              <p className="text-lg font-bold text-[#102D2A] mt-0.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#12BFAE]" />
                <span>{hasEstimatedWait ? `${activeTicket.estimatedWaitMinutes}m` : '—'}</span>
              </p>
            </div>
          </div>

          <Link
            to="/queues"
            className="quelo-btn-primary w-full text-xs sm:text-sm py-2.5"
          >
            <span>Manage Digital Ticket</span>
            <ArrowRight className="w-4 h-4 text-[#12BFAE]" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default MyQueueCard;
