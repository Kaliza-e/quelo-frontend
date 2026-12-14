import React from 'react';
import { Download, Users, ShieldCheck } from 'lucide-react';
import { queloNotify } from '../../services/queloNotify';
import { InstitutionLayout } from '../../components/layouts/InstitutionLayout';

const STAFF = [
  { name: 'Daniel Kariuki', email: 'daniel@citygeneral.org', role: 'Institution Admin', desk: 'All Desks', status: 'Active' },
  { name: 'Elena Rossi', email: 'elena@citygeneral.org', role: 'Queue Operator', desk: 'Counter 1 & 2', status: 'On Duty' },
  { name: 'Samuel Boateng', email: 'samuel@citygeneral.org', role: 'Lost & Found Officer', desk: 'Reception Vault', status: 'Active' },
];

const InstitutionStaffReports = () => {
  const handleExportCsv = () => {
    const csv = [
      'Metric,Value',
      'Total Queue Tickets (30d),1420',
      'Average Wait Time (mins),7.4',
      'Service Completion Rate,96%',
      'Lost & Found Recovery Rate,84%',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'quelo-institution-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    queloNotify.success({
      title: 'Report exported',
      description: 'Operational metrics downloaded as CSV.',
    });
  };

  return (
    <InstitutionLayout
      title="Staff & Operational Reports"
      subtitle="Manage institution team roles and export service performance metrics"
      action={
        <button onClick={handleExportCsv} className="quelo-btn-primary text-xs !py-2 !px-3.5">
          <Download className="w-3.5 h-3.5 text-[#14B8A6]" />
          <span>Export CSV Report</span>
        </button>
      }
    >
      <div className="space-y-6">
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: 'Avg. Wait Time', value: '7.4 min', sub: '-18% vs last month' },
            { label: 'Tickets Served (30d)', value: '1,420', sub: '96% completion rate' },
            { label: 'Items Reunited', value: '84%', sub: 'Verified via private claims' },
          ].map((m) => (
            <div key={m.label} className="quelo-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">{m.label}</p>
              <p className="text-2xl font-extrabold text-[#082D2B] mt-1">{m.value}</p>
              <p className="text-xs text-[#0D9488] font-medium mt-1">{m.sub}</p>
            </div>
          ))}
        </div>

        <div className="quelo-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EEF2F1] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#082D2B] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#14B8A6]" /> Staff &amp; Role Assignments
            </h3>
            <span className="text-xs text-[#64748B]">{STAFF.length} members</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-[#EEF2F1] text-[#64748B] uppercase">
                  <th className="px-5 py-3">Staff Member</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Assigned Desk</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F4]">
                {STAFF.map((member) => (
                  <tr key={member.email} className="hover:bg-[#F8FAF9]">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[#082D2B]">{member.name}</p>
                      <p className="text-[11px] text-[#64748B]">{member.email}</p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#082D2B]">
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#14B8A6]" /> {member.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[#64748B]">{member.desk}</td>
                    <td className="px-5 py-3.5">
                      <span className="quelo-badge-mint text-[10px]">{member.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </InstitutionLayout>
  );
};

export default InstitutionStaffReports;
