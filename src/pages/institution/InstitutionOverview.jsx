import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Clock,
  CheckCircle2,
  PackageSearch,
  Radio,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { InstitutionLayout } from '../../components/layouts/InstitutionLayout';
import { queloInstitutionsAPI, queloLostFoundAPI } from '../../services/queloApi';

const WEEKLY_DATA = [
  { day: 'Mon', served: 64, waiting: 12 },
  { day: 'Tue', served: 78, waiting: 15 },
  { day: 'Wed', served: 71, waiting: 10 },
  { day: 'Thu', served: 89, waiting: 18 },
  { day: 'Fri', served: 94, waiting: 14 },
  { day: 'Sat', served: 52, waiting: 8 },
];

const InstitutionOverview = () => {
  const [stats, setStats] = useState(null);
  const [services, setServices] = useState([]);
  const [pendingClaims, setPendingClaims] = useState(0);

  useEffect(() => {
    const load = async () => {
      const [st, svcs, claims] = await Promise.all([
        queloInstitutionsAPI.getStats(1),
        queloInstitutionsAPI.getServices(1),
        queloLostFoundAPI.getAllClaims(),
      ]);
      setStats(st);
      setServices(svcs);
      setPendingClaims(claims.filter((c) => c.status === 'PENDING').length);
    };
    load();
  }, []);

  const rate = stats?.completionRate ?? 96;
  const radius = 34;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ - (rate / 100) * circ;

  return (
    <InstitutionLayout
      title="Institution Overview"
      subtitle="Live SmartQueue telemetry, service throughput, and Lost & Found operations"
      action={
        <Link to="/institution/queue-desk" className="quelo-btn-teal text-xs !py-2 !px-3.5">
          <Radio className="w-3.5 h-3.5" />
          <span>Open Operator Desk</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Compact KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: 'Waiting in Queue', value: stats?.waiting ?? 9, badge: 'Live', icon: Users },
            { label: 'Currently Serving', value: stats?.serving ?? 3, badge: 'Active', icon: Radio },
            { label: 'Completed Today', value: stats?.completed ?? 48, badge: `${rate}% rate`, icon: CheckCircle2 },
            { label: 'Pending Claims', value: pendingClaims, badge: 'Lost & Found', icon: PackageSearch },
          ].map(({ label, value, badge, icon: Icon }) => (
            <div key={label} className="quelo-card p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-xl bg-[#E8F7F4] text-[#14B8A6] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="quelo-badge-mint text-[10px]">{badge}</span>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#082D2B]">{value}</p>
                <p className="text-xs text-[#64748B] font-medium mt-0.5">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Visual Analytics Grid (Inspired by Reference Layout) */}
        <div className="grid lg:grid-cols-12 gap-5">
          {/* Deep Teal Live Queue Monitoring Card */}
          <div className="lg:col-span-5 quelo-anchor-card p-6 flex flex-col justify-between gap-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14B8A6]">
                  <span className="w-2 h-2 rounded-full bg-[#14B8A6] animate-pulse" />
                  Live Queue Monitoring
                </span>
                <h2 className="text-xl font-extrabold text-white mt-1.5">Service Completion Rate</h2>
                <p className="text-xs text-teal-100/75 mt-1">
                  {stats?.servicesCount || services.length} active queue lines across {stats?.branchesCount || 2} branches.
                </p>
              </div>

              <div className="relative w-20 h-20 flex-shrink-0 flex items-center justify-center">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r={radius} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="6" />
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke="#14B8A6"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={dashOffset}
                  />
                </svg>
                <span className="absolute text-sm font-extrabold text-white">{rate}%</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-white/10">
              {services.slice(0, 3).map((s) => (
                <div key={s.id} className="flex items-center justify-between text-xs">
                  <span className="text-teal-50/90 font-medium truncate">{s.name}</span>
                  <span className="text-[#14B8A6] font-bold flex-shrink-0">
                    {s.waitingCount || 0} waiting · ~{s.estimatedWaitMinutes || s.avgServiceMinutes}m
                  </span>
                </div>
              ))}
            </div>

            <Link to="/institution/queue-desk" className="quelo-btn-teal w-full text-xs">
              <span>Launch Operator Call Desk</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Weekly Queue Throughput Chart */}
          <div className="lg:col-span-7 quelo-card p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-[#082D2B]">Weekly Queue Throughput</h3>
                <p className="text-xs text-[#64748B]">Visitors served vs peak waiting load</p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-semibold text-[#64748B]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#082D2B]" /> Served
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#14B8A6]" /> Peak Queue
                </span>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-3 items-end h-44 pt-2">
              {WEEKLY_DATA.map((d) => (
                <div key={d.day} className="flex flex-col items-center gap-2 h-full justify-end">
                  <div className="w-full flex items-end justify-center gap-1.5 h-36">
                    <div
                      className="w-4 sm:w-5 rounded-t-md bg-[#082D2B] transition-all"
                      style={{ height: `${Math.min(100, d.served)}%` }}
                      title={`Served: ${d.served}`}
                    />
                    <div
                      className="w-4 sm:w-5 rounded-t-md bg-[#14B8A6] transition-all"
                      style={{ height: `${Math.min(100, d.waiting * 2.5)}%` }}
                      title={`Peak Waiting: ${d.waiting}`}
                    />
                  </div>
                  <span className="text-xs font-semibold text-[#64748B]">{d.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Quick Management Cards */}
        <div className="grid md:grid-cols-2 gap-4">
          <Link to="/institution/lost-found" className="quelo-card-interactive p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#E8F7F4] text-[#14B8A6] flex items-center justify-center">
                <PackageSearch className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#082D2B]">Lost &amp; Found Verification</h4>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {pendingClaims} private ownership claim(s) awaiting staff verification.
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#64748B]" />
          </Link>

          <Link to="/institution/services" className="quelo-card-interactive p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#E8F7F4] text-[#082D2B] flex items-center justify-center">
                <Layers className="w-5 h-5 text-[#14B8A6]" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#082D2B]">Branches &amp; Queue Services</h4>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Configure service prefixes, opening hours, and average wait durations.
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#64748B]" />
          </Link>
        </div>
      </div>
    </InstitutionLayout>
  );
};

export default InstitutionOverview;
