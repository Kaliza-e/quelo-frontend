import { Ticket, History, Building2, PackageSearch } from 'lucide-react';

export const OverviewMetrics = ({
  loading,
  activeTicketsCount,
  pastVisitsCount,
  institutionsCount,
  lostFoundCount,
}) => {
  if (loading) {
    return (
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5" aria-label="Loading activity overview">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="bg-white rounded-2xl border border-[#E4ECE9] p-4 sm:p-5 animate-pulse space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-3 w-20 bg-[#E4ECE9] rounded" />
              <div className="w-8 h-8 bg-[#F0F5F3] rounded-xl" />
            </div>
            <div className="h-7 w-12 bg-[#E4ECE9] rounded" />
            <div className="h-2.5 w-28 bg-[#F0F5F3] rounded" />
          </div>
        ))}
      </section>
    );
  }

  const metrics = [
    {
      label: 'Active Queues',
      value: activeTicketsCount,
      sub: activeTicketsCount > 0 ? 'Live digital ticket active' : 'Ready to join remotely',
      icon: Ticket,
      highlight: activeTicketsCount > 0,
      statusDot: activeTicketsCount > 0 ? 'bg-[#12BFAE]' : 'bg-[#CBD5E1]',
    },
    {
      label: 'Previous Visits',
      value: pastVisitsCount,
      sub: pastVisitsCount > 0 ? 'Completed or past tickets' : 'No completed visits yet',
      icon: History,
      highlight: false,
    },
    {
      label: 'Institutions',
      value: institutionsCount,
      sub: 'Verified centers available',
      icon: Building2,
      highlight: false,
    },
    {
      label: 'Lost & Found',
      value: lostFoundCount,
      sub: 'Community listings & claims',
      icon: PackageSearch,
      highlight: false,
    },
  ];

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5" aria-label="Personal activity overview">
      {metrics.map(({ label, value, sub, icon: Icon, highlight, statusDot }) => (
        <div
          key={label}
          className={`rounded-2xl border p-4 sm:p-5 transition-all duration-200 ${
            highlight
              ? 'bg-white border-[#12BFAE]/45 shadow-[0_6px_20px_-8px_rgba(18,191,174,0.22)]'
              : 'bg-white border-[#E4ECE9] hover:border-[#C9DDD7]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#71818A]">{label}</span>
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                highlight ? 'bg-[#E8F7F4] text-[#073B36]' : 'bg-[#F5F8F7] text-[#102D2A]'
              }`}
            >
              <Icon className={`w-4 h-4 ${highlight ? 'text-[#12BFAE]' : 'text-[#71818A]'}`} />
            </div>
          </div>

          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-[#102D2A]">{value}</span>
            {statusDot && (
              <span
                className={`w-2 h-2 rounded-full ${statusDot} ${activeTicketsCount > 0 ? 'animate-pulse' : ''}`}
                aria-hidden="true"
              />
            )}
          </div>

          <p className="mt-1 text-[11px] text-[#71818A] truncate">{sub}</p>
        </div>
      ))}
    </section>
  );
};

export default OverviewMetrics;
