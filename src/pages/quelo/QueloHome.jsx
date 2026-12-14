import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, MapPin, ShieldCheck, Package, Clock } from 'lucide-react';
import { QueloShell } from '../../components/QueloShell';
import { DashboardGreeting } from '../../components/home/DashboardGreeting';
import { OverviewMetrics } from '../../components/home/OverviewMetrics';
import { MyQueueCard } from '../../components/home/MyQueueCard';
import { QuickActionsGrid } from '../../components/home/QuickActionsGrid';
import { InstitutionDiscoveryGrid } from '../../components/home/InstitutionDiscoveryGrid';
import { useAuth } from '../../contexts/AuthContext';
import { queloInstitutionsAPI, queloQueueAPI, queloLostFoundAPI, resolveAssetUrl } from '../../services/queloApi';

const QueloHome = () => {
  const { displayName, isAuthenticated } = useAuth();

  const [institutions, setInstitutions] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [recentItems, setRecentItems] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const [insts, userTickets, items, claims] = await Promise.all([
          queloInstitutionsAPI.getApproved(),
          queloQueueAPI.getMyTickets(),
          queloLostFoundAPI.getItems(),
          queloLostFoundAPI.getMyClaims(),
        ]);
        if (!mounted) return;
        setInstitutions(insts || []);
        setTickets(userTickets || []);
        setRecentItems(items || []);
        setMyClaims(claims || []);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const activeTickets = tickets.filter((t) => ['WAITING', 'CALLED', 'SERVING'].includes(t.status));
  const activeTicket = activeTickets[0] || null;
  const pastVisitsCount = tickets.filter((t) => ['COMPLETED', 'CANCELLED', 'SKIPPED'].includes(t.status)).length;

  return (
    <QueloShell title="Home" subtitle="Your community services overview">
      <div className="space-y-7 quelo-auth-enter">
        {/* A. Personalized Welcome & Primary Actions */}
        <DashboardGreeting
          displayName={displayName}
          isAuthenticated={isAuthenticated}
          activeTicketCount={activeTickets.length}
        />

        {/* B. Personal Activity Overview (Real Data Metrics) */}
        <OverviewMetrics
          loading={loading}
          activeTicketsCount={activeTickets.length}
          pastVisitsCount={pastVisitsCount}
          institutionsCount={institutions.length}
          lostFoundCount={recentItems.length}
        />

        {/* C. My Queue Experience (Active Ticket or Inviting Empty State) */}
        <MyQueueCard activeTicket={activeTicket} loading={loading} />

        {/* D. Quick Actions */}
        <QuickActionsGrid />

        {/* E. Explore Participating Institutions */}
        <InstitutionDiscoveryGrid institutions={institutions.slice(0, 6)} loading={loading} />

        {/* F. Recent Lost & Found + Personal Claim / Queue Updates */}
        <section className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#102D2A]">Recent Lost &amp; Found</h3>
              <Link
                to="/lost-found"
                className="text-xs font-semibold text-[#073B36] hover:text-[#12BFAE] inline-flex items-center gap-1"
              >
                <span>Browse all</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-[#E4ECE9] divide-y divide-[#F0F5F3]">
              {loading ? (
                <div className="p-5 space-y-3 animate-pulse">
                  <div className="h-4 w-48 bg-[#E4ECE9] rounded" />
                  <div className="h-4 w-36 bg-[#F5F8F7] rounded" />
                </div>
              ) : recentItems.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <Package className="w-7 h-7 text-[#71818A] mx-auto" />
                  <p className="text-xs font-semibold text-[#102D2A]">No Lost &amp; Found items yet</p>
                  <p className="text-xs text-[#71818A]">
                    Reported lost or found belongings will appear here.
                  </p>
                </div>
              ) : (
                recentItems.slice(0, 3).map((item) => {
                  const thumb = item.imageUrls?.[0] || item.imageUrl;
                  return (
                    <Link
                      key={item.id}
                      to={`/lost-found?item=${item.id}`}
                      className="p-4 flex items-center justify-between gap-3.5 hover:bg-[#F5F8F7]/70 transition-colors first:rounded-t-2xl last:rounded-b-2xl"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-16 h-12 rounded-xl overflow-hidden bg-[#F5F8F7] border border-[#E4ECE9] flex items-center justify-center flex-shrink-0">
                          {thumb ? (
                            <img
                              src={resolveAssetUrl(thumb)}
                              alt={item.title}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Package className="w-5 h-5 text-[#12BFAE]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                                item.type === 'FOUND'
                                  ? 'bg-[#E8F7F4] text-[#073B36]'
                                  : 'bg-amber-50 text-amber-800'
                              }`}
                            >
                              {item.type}
                            </span>
                            <span className="text-[11px] text-[#71818A]">{item.category}</span>
                          </div>
                          <p className="text-sm font-semibold text-[#102D2A] truncate">{item.title}</p>
                          <p className="text-xs text-[#71818A] flex items-center gap-1 mt-0.5 truncate">
                            <MapPin className="w-3 h-3 text-[#12BFAE] flex-shrink-0" />
                            <span className="truncate">{item.institutionName || item.location}</span>
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#71818A] flex-shrink-0" />
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          {/* Relevant Claim & Account Updates */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#102D2A]">Your Recent Claims</h3>
              <Link
                to="/activity"
                className="text-xs font-semibold text-[#073B36] hover:text-[#12BFAE] inline-flex items-center gap-1"
              >
                <span>All activity</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-[#E4ECE9] p-4 sm:p-5 space-y-3.5">
              {myClaims.length > 0 ? (
                myClaims.slice(0, 2).map((claim) => (
                  <div key={claim.id} className="flex items-start justify-between gap-3 pb-3 last:pb-0 border-b last:border-b-0 border-[#F0F5F3]">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#102D2A] truncate">
                        {claim.itemTitle || `Claim #${claim.id}`}
                      </p>
                      <p className="text-[11px] text-[#71818A] mt-0.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{claim.reviewNotes || 'Awaiting institution verification'}</span>
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#E8F7F4] text-[#073B36] text-[10px] font-bold flex-shrink-0">
                      {claim.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#E8F7F4] text-[#073B36] flex items-center justify-center flex-shrink-0">
                    <ShieldCheck className="w-4 h-4 text-[#12BFAE]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#102D2A]">Private Ownership Verification</p>
                    <p className="text-xs text-[#71818A] mt-1 leading-relaxed">
                      When you submit a claim on a found item, your proof stays private and status updates appear here.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </QueloShell>
  );
};

export default QueloHome;
