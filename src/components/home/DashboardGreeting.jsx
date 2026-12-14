import { Link } from 'react-router-dom';
import { Calendar, Ticket, PackagePlus } from 'lucide-react';

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardGreeting = ({ displayName, isAuthenticated, activeTicketCount }) => {
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const greetingPrefix = getTimeGreeting();

  return (
    <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white border border-[#E4ECE9] text-[11px] font-medium text-[#71818A]">
          <Calendar className="w-3 h-3 text-[#12BFAE]" />
          <span>{todayLabel}</span>
          {isAuthenticated && activeTicketCount > 0 && (
            <>
              <span className="w-1 h-1 rounded-full bg-[#CBD5E1]" />
              <span className="text-[#073B36] font-semibold">
                {activeTicketCount} active {activeTicketCount === 1 ? 'queue' : 'queues'}
              </span>
            </>
          )}
        </div>

        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#102D2A] leading-snug">
          {isAuthenticated ? `${greetingPrefix}, ${displayName}` : 'Welcome to Quelo'}
        </h2>

        <p className="text-sm text-[#71818A] max-w-xl">
          Track your digital queue tickets, discover participating centers, and follow Lost &amp; Found updates.
        </p>
      </div>

      <div className="flex items-center gap-2.5 flex-shrink-0">
        <Link
          to="/queues"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#073B36] hover:bg-[#062E2B] text-white text-xs sm:text-sm font-semibold transition-all duration-150 shadow-xs active:scale-[0.99]"
        >
          <Ticket className="w-4 h-4 text-[#12BFAE]" />
          <span>Join a Queue</span>
        </Link>
        <Link
          to="/lost-found?report=1"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#E8F7F4]/60 border border-[#E4ECE9] hover:border-[#12BFAE]/50 text-[#102D2A] text-xs sm:text-sm font-semibold transition-all duration-150"
        >
          <PackagePlus className="w-4 h-4 text-[#12BFAE]" />
          <span>Report Item</span>
        </Link>
      </div>
    </section>
  );
};

export default DashboardGreeting;
