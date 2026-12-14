import { Link } from 'react-router-dom';
import { Ticket, PackagePlus, Building2, Search, ArrowUpRight } from 'lucide-react';

const ACTIONS = [
  {
    title: 'Join a Queue',
    description: 'Reserve your spot remotely or check in onsite.',
    to: '/queues',
    icon: Ticket,
    primary: true,
  },
  {
    title: 'Report a Lost Item',
    description: 'Log lost or found belongings with location details.',
    to: '/lost-found?report=1',
    icon: PackagePlus,
    primary: false,
  },
  {
    title: 'Explore Institutions',
    description: 'Browse verified centers and live wait estimates.',
    to: '/queues',
    icon: Building2,
    primary: false,
  },
  {
    title: 'Browse Lost & Found',
    description: 'Search recovered items and submit private claims.',
    to: '/lost-found',
    icon: Search,
    primary: false,
  },
];

export const QuickActionsGrid = () => {
  return (
    <section className="space-y-3" aria-label="Quick actions">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#102D2A]">Quick Actions</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {ACTIONS.map(({ title, description, to, icon: Icon, primary }) => (
          <Link
            key={title}
            to={to}
            className={`group rounded-2xl p-4 border transition-all duration-200 flex flex-col justify-between gap-3 ${
              primary
                ? 'bg-[#073B36] border-[#073B36] text-white hover:bg-[#062E2B] shadow-sm'
                : 'bg-white border-[#E4ECE9] text-[#102D2A] hover:border-[#12BFAE]/50 hover:shadow-[0_6px_20px_-10px_rgba(7,59,54,0.12)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  primary ? 'bg-white/10 text-[#12BFAE]' : 'bg-[#E8F7F4] text-[#073B36]'
                }`}
              >
                <Icon className={`w-4 h-4 ${primary ? 'text-[#12BFAE]' : 'text-[#12BFAE]'}`} />
              </div>
              <ArrowUpRight
                className={`w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                  primary ? 'text-teal-200/75' : 'text-[#71818A]'
                }`}
              />
            </div>

            <div>
              <p className={`text-sm font-semibold ${primary ? 'text-white' : 'text-[#102D2A]'}`}>
                {title}
              </p>
              <p
                className={`text-xs mt-0.5 leading-relaxed ${
                  primary ? 'text-teal-100/75' : 'text-[#71818A]'
                }`}
              >
                {description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default QuickActionsGrid;
