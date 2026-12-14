import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Users, Ticket, PackageCheck, Clock, ArrowRight, FileCheck2 } from 'lucide-react';
import { PlatformLayout } from '../../components/layouts/PlatformLayout';
import { queloPlatformAPI } from '../../services/queloApi';

const PlatformOverview = () => {
  const [overview, setOverview] = useState(null);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const load = async () => {
      const [ov, audit] = await Promise.all([
        queloPlatformAPI.getOverview(),
        queloPlatformAPI.getAuditLogs(),
      ]);
      setOverview(ov);
      setLogs(audit.slice(0, 5));
    };
    load();
  }, []);

  return (
    <PlatformLayout
      title="Global Platform Overview"
      subtitle="System-wide metrics, institution approvals, and governance records"
      action={
        <Link to="/platform/institutions" className="quelo-btn-primary text-xs !py-2 !px-3.5">
          <span>Review Applications</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#14B8A6]" />
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Pending Applications Banner */}
        {(overview?.pendingApplications ?? 0) > 0 && (
          <div className="quelo-anchor-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 text-[#14B8A6] flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">
                  {overview.pendingApplications} Institution Application(s) Pending Approval
                </p>
                <p className="text-xs text-teal-100/75 mt-0.5">
                  Institutions cannot activate queues or Lost &amp; Found until approved by a Platform Administrator.
                </p>
              </div>
            </div>
            <Link to="/platform/institutions" className="quelo-btn-teal text-xs whitespace-nowrap self-start sm:self-center">
              Review Now
            </Link>
          </div>
        )}

        {/* Global KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Approved Institutions', value: overview?.approvedInstitutions ?? 3, icon: Building2, sub: `${overview?.pendingApplications ?? 1} pending` },
            { label: 'Platform Users', value: overview?.totalUsers ?? 1284, icon: Users, sub: 'Unified accounts' },
            { label: 'Queue Tickets Issued', value: overview?.totalQueueTickets ?? 4820, icon: Ticket, sub: `${overview?.activeQueueTickets ?? 37} active now` },
            { label: 'Items Recovered', value: overview?.recoveredItems ?? 142, icon: PackageCheck, sub: `${overview?.pendingClaims ?? 6} claims open` },
          ].map(({ label, value, icon: Icon, sub }) => (
            <div key={label} className="quelo-card p-5 space-y-3">
              <div className="w-9 h-9 rounded-xl bg-[#E8F7F4] text-[#14B8A6] flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#082D2B]">{Number(value).toLocaleString()}</p>
                <p className="text-xs font-semibold text-[#64748B] mt-0.5">{label}</p>
                <p className="text-[11px] text-[#0D9488] font-medium mt-1">{sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Audit Activity */}
        <div className="quelo-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EEF2F1] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#082D2B] flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#14B8A6]" /> Recent Governance &amp; Audit Activity
            </h3>
            <Link to="/platform/audit" className="text-xs font-semibold text-[#0D9488] hover:underline">
              Full Audit Log →
            </Link>
          </div>
          <div className="divide-y divide-[#F1F5F4]">
            {logs.map((log) => (
              <div key={log.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-[#082D2B]">{log.action.replaceAll('_', ' ')}</span>
                  <p className="text-[#64748B] mt-0.5">{log.details}</p>
                </div>
                <div className="sm:text-right text-[11px] text-[#64748B] flex-shrink-0">
                  <p className="font-semibold text-[#082D2B]">{log.actorEmail}</p>
                  <p>{log.timestamp ? new Date(log.timestamp).toLocaleString() : ''}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PlatformLayout>
  );
};

export default PlatformOverview;
