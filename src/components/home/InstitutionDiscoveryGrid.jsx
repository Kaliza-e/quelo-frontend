import { Link, useNavigate } from 'react-router-dom';
import { Building2, MapPin, ChevronRight, BadgeCheck, Users, Layers } from 'lucide-react';

export const InstitutionDiscoveryGrid = ({ institutions, loading }) => {
  const navigate = useNavigate();

  return (
    <section className="space-y-3.5" aria-label="Participating institutions">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#102D2A]">Explore Participating Institutions</h3>
          <p className="text-xs text-[#71818A] mt-0.5">
            Verified community centers offering SmartQueue and Lost &amp; Found
          </p>
        </div>
        <Link
          to="/queues"
          className="text-xs font-semibold text-[#073B36] hover:text-[#12BFAE] transition-colors inline-flex items-center gap-1 whitespace-nowrap"
        >
          <span>View all institutions</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white rounded-2xl border border-[#E4ECE9] p-5 h-44 animate-pulse space-y-3">
              <div className="h-4 w-24 bg-[#E4ECE9] rounded" />
              <div className="h-5 w-44 bg-[#E4ECE9] rounded" />
              <div className="h-3 w-full bg-[#F5F8F7] rounded" />
            </div>
          ))}
        </div>
      ) : institutions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E4ECE9] p-8 text-center space-y-2">
          <Building2 className="w-8 h-8 text-[#71818A] mx-auto" />
          <p className="text-sm font-semibold text-[#102D2A]">No participating institutions available yet</p>
          <p className="text-xs text-[#71818A]">
            Approved institutions will appear here as soon as they join Quelo.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {institutions.map((inst) => (
            <div
              key={inst.id}
              onClick={() => navigate(`/queues?institution=${inst.id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(`/queues?institution=${inst.id}`);
                }
              }}
              className="group bg-white rounded-2xl border border-[#E4ECE9] hover:border-[#12BFAE]/55 hover:shadow-[0_10px_28px_-12px_rgba(7,59,54,0.14)] p-5 flex flex-col justify-between gap-4 cursor-pointer transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12BFAE]"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#E8F7F4] text-[#073B36] flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-[#12BFAE]" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {inst.status === 'APPROVED' && (
                      <span
                        title="Verified Institution"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E8F7F4] text-[#073B36] text-[10px] font-semibold"
                      >
                        <BadgeCheck className="w-3 h-3 text-[#12BFAE]" />
                        Verified
                      </span>
                    )}
                    {inst.category && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F5F8F7] border border-[#E4ECE9] text-[10px] font-semibold text-[#71818A]">
                        {inst.category}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-[#102D2A] group-hover:text-[#073B36] transition-colors line-clamp-1">
                    {inst.name}
                  </h4>
                  {(inst.city || inst.country) && (
                    <p className="text-xs text-[#71818A] flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#12BFAE] flex-shrink-0" />
                      <span className="truncate">
                        {[inst.city, inst.country].filter(Boolean).join(', ')}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#F0F5F3] flex items-center justify-between text-xs">
                <div className="flex items-center gap-3 text-[#71818A]">
                  <span className="inline-flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-[#71818A]" />
                    <strong className="text-[#102D2A]">{inst.serviceCount ?? 0}</strong> services
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#12BFAE]" />
                    <strong className="text-[#102D2A]">{inst.activeWaiting ?? 0}</strong> waiting
                  </span>
                </div>

                <span className="font-semibold text-[#073B36] group-hover:text-[#12BFAE] inline-flex items-center gap-0.5 transition-colors">
                  Explore
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default InstitutionDiscoveryGrid;
