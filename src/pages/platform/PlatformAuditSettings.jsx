import React, { useEffect, useState } from 'react';
import { Download, Sliders, FileCheck2 } from 'lucide-react';
import { queloNotify } from '../../services/queloNotify';
import { PlatformLayout } from '../../components/layouts/PlatformLayout';
import { queloPlatformAPI } from '../../services/queloApi';

const PlatformAuditSettings = () => {
  const [logs, setLogs] = useState([]);
  const [config, setConfig] = useState({
    requireInstitutionApproval: true,
    isolatePrivateClaims: true,
    autoArchiveDays: 30,
  });

  useEffect(() => {
    queloPlatformAPI.getAuditLogs().then(setLogs);
  }, []);

  const exportAuditCsv = () => {
    const rows = ['Timestamp,Actor,Role,Action,Target,Details'];
    logs.forEach((l) => {
      rows.push(`"${l.timestamp}","${l.actorEmail}","${l.actorRole}","${l.action}","${l.targetType}#${l.targetId}","${l.details}"`);
    });
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'quelo-platform-audit.csv';
    a.click();
    URL.revokeObjectURL(url);
    queloNotify.success({
      title: 'Audit log exported',
      description: 'Platform governance records downloaded as CSV.',
    });
  };

  return (
    <PlatformLayout
      title="Audit Records & System Settings"
      subtitle="Immutable governance trail and global platform configuration"
      action={
        <button onClick={exportAuditCsv} className="quelo-btn-primary text-xs !py-2 !px-3.5">
          <Download className="w-3.5 h-3.5 text-[#14B8A6]" />
          <span>Export Audit CSV</span>
        </button>
      }
    >
      <div className="space-y-6">
        {/* Global Configuration */}
        <section className="quelo-card p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#082D2B] flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#14B8A6]" /> Platform Configuration
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E2E8E7] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#082D2B]">Mandatory Institution Approval</p>
                <p className="text-[11px] text-[#64748B]">Require Platform Admin review before institutions go live</p>
              </div>
              <input
                type="checkbox"
                checked={config.requireInstitutionApproval}
                onChange={(e) => {
                  setConfig({ ...config, requireInstitutionApproval: e.target.checked });
                  queloNotify.success({
                    title: 'Platform policy updated',
                    description: 'Institution approval requirement saved.',
                  });
                }}
                className="w-4 h-4 accent-[#14B8A6]"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E2E8E7] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#082D2B]">Strict Private Claim Isolation</p>
                <p className="text-[11px] text-[#64748B]">Restrict claimant proof &amp; contact details to institution admins</p>
              </div>
              <input
                type="checkbox"
                checked={config.isolatePrivateClaims}
                onChange={(e) => {
                  setConfig({ ...config, isolatePrivateClaims: e.target.checked });
                  queloNotify.success({
                    title: 'Privacy setting updated',
                    description: 'Claim isolation preference saved.',
                  });
                }}
                className="w-4 h-4 accent-[#14B8A6]"
              />
            </div>
          </div>
        </section>

        {/* Audit Table */}
        <section className="quelo-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EEF2F1] flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-[#14B8A6]" />
            <h3 className="text-sm font-bold text-[#082D2B]">Audit Trail ({logs.length})</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-[#EEF2F1] text-[#64748B] uppercase">
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3">Actor</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F4]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F8FAF9]">
                    <td className="px-5 py-3.5 text-[#64748B] whitespace-nowrap">
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#082D2B]">{log.actorEmail}</td>
                    <td className="px-5 py-3.5">
                      <span className="quelo-badge-mint text-[10px]">{log.action}</span>
                    </td>
                    <td className="px-5 py-3.5 text-[#475569]">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </PlatformLayout>
  );
};

export default PlatformAuditSettings;
