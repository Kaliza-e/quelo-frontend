import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, PauseCircle, MapPin, Mail, Building2 } from 'lucide-react';
import { queloNotify } from '../../services/queloNotify';
import { PlatformLayout } from '../../components/layouts/PlatformLayout';
import { queloPlatformAPI } from '../../services/queloApi';

const PlatformInstitutions = () => {
  const [institutions, setInstitutions] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await queloPlatformAPI.getAllInstitutions();
      setInstitutions(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatus = async (id, status, name) => {
    await queloPlatformAPI.updateInstitutionStatus(id, status);
    queloNotify.success({
      title: 'Institution status updated',
      description: `${name} is now ${status.toLowerCase()}.`,
    });
    load();
  };

  const filtered = institutions.filter((i) => filter === 'ALL' || i.status === filter);

  return (
    <PlatformLayout
      title="Institutions & Approvals"
      subtitle="Approve new institution applications or manage active participating centers"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2 overflow-x-auto">
          {['ALL', 'PENDING', 'APPROVED', 'SUSPENDED', 'REJECTED'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                filter === s
                  ? 'bg-[#082D2B] text-white'
                  : 'bg-white border border-[#E2E8E7] text-[#64748B] hover:text-[#082D2B]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="quelo-card p-10 text-center text-xs text-[#64748B]">Loading institutions...</div>
        ) : filtered.length === 0 ? (
          <div className="quelo-card p-10 text-center text-xs text-[#64748B]">No institutions in this status.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map((inst) => (
              <div key={inst.id} className="quelo-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#E8F7F4] text-[#14B8A6] flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#082D2B]">{inst.name}</h3>
                        <p className="text-xs text-[#64748B]">{inst.category}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        inst.status === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : inst.status === 'PENDING'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {inst.status}
                    </span>
                  </div>

                  <p className="text-xs text-[#475569] leading-relaxed">{inst.description}</p>

                  <div className="flex flex-wrap gap-3 text-[11px] text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#14B8A6]" /> {inst.city}, {inst.country}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-[#14B8A6]" /> {inst.contactEmail}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-[#F1F5F4]">
                  {inst.status !== 'APPROVED' && (
                    <button
                      onClick={() => handleStatus(inst.id, 'APPROVED', inst.name)}
                      className="quelo-btn-teal flex-1 text-xs !py-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                  )}
                  {inst.status === 'PENDING' && (
                    <button
                      onClick={() => handleStatus(inst.id, 'REJECTED', inst.name)}
                      className="quelo-btn-secondary flex-1 text-xs !py-2 text-rose-600 hover:bg-rose-50"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  )}
                  {inst.status === 'APPROVED' && (
                    <button
                      onClick={() => handleStatus(inst.id, 'SUSPENDED', inst.name)}
                      className="quelo-btn-secondary text-xs !py-2 text-amber-700 hover:bg-amber-50"
                    >
                      <PauseCircle className="w-3.5 h-3.5" /> Suspend
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PlatformLayout>
  );
};

export default PlatformInstitutions;
