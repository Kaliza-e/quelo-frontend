import React, { useEffect, useState } from 'react';
import { Lock, CheckCircle2, XCircle, Mail, Phone, Package } from 'lucide-react';
import { queloNotify } from '../../services/queloNotify';
import { InstitutionLayout } from '../../components/layouts/InstitutionLayout';
import { queloLostFoundAPI } from '../../services/queloApi';

const InstitutionLostFound = () => {
  const [claims, setClaims] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [cl, it] = await Promise.all([
        queloLostFoundAPI.getAllClaims(),
        queloLostFoundAPI.getItems(),
      ]);
      setClaims(cl);
      setItems(it);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleReview = async (claimId, decision) => {
    await queloLostFoundAPI.reviewClaim(
      claimId,
      decision,
      decision === 'APPROVED' ? 'Ownership verified by institution desk' : 'Insufficient identifying proof'
    );
    queloNotify.success({
      title: `Claim ${decision.toLowerCase()}`,
      description: 'The item recovery record and audit trail have been updated.',
    });
    load();
  };

  return (
    <InstitutionLayout
      title="Lost & Found Claims"
      subtitle="Verify private ownership claims and manage recovered belongings"
    >
      <div className="space-y-6">
        {/* Private Claims Verification Queue */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#082D2B] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#14B8A6]" /> Private Ownership Claims
            </h2>
            <span className="text-xs text-[#64748B]">Protected — visible to authorized staff only</span>
          </div>

          {loading ? (
            <div className="quelo-card p-8 text-center text-xs text-[#64748B]">Loading claims...</div>
          ) : claims.length === 0 ? (
            <div className="quelo-card p-8 text-center text-xs text-[#64748B]">No ownership claims yet.</div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {claims.map((claim) => (
                <div key={claim.id} className="quelo-card p-5 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#082D2B]">{claim.itemTitle || `Item #${claim.itemId}`}</p>
                      <p className="text-xs text-[#64748B] mt-0.5">Claimant: {claim.claimantName}</p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        claim.status === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : claim.status === 'REJECTED'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {claim.status}
                    </span>
                  </div>

                  {/* Protected Proof Box */}
                  <div className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E2E8E7] space-y-2 text-xs">
                    <p className="font-semibold text-[#082D2B]">Private Ownership Proof</p>
                    <p className="text-[#475569] leading-relaxed">{claim.proofDetails}</p>
                    <div className="flex flex-wrap gap-3 pt-2 border-t border-[#E2E8E7] text-[11px] text-[#64748B]">
                      <span className="inline-flex items-center gap-1">
                        <Mail className="w-3 h-3 text-[#14B8A6]" /> {claim.claimantEmail}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3 h-3 text-[#14B8A6]" /> {claim.claimantPhone}
                      </span>
                    </div>
                  </div>

                  {claim.status === 'PENDING' && (
                    <div className="flex gap-2.5">
                      <button
                        onClick={() => handleReview(claim.id, 'APPROVED')}
                        className="quelo-btn-teal flex-1 text-xs !py-2"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Approve &amp; Release
                      </button>
                      <button
                        onClick={() => handleReview(claim.id, 'REJECTED')}
                        className="quelo-btn-secondary flex-1 text-xs !py-2 text-rose-600 hover:bg-rose-50"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Institution Items Table */}
        <section className="quelo-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EEF2F1] flex items-center gap-2">
            <Package className="w-4 h-4 text-[#14B8A6]" />
            <h3 className="text-sm font-bold text-[#082D2B]">Logged Lost &amp; Found Inventory</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-[#EEF2F1] text-[#64748B] uppercase">
                  <th className="px-5 py-3">Item</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F4]">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8FAF9]">
                    <td className="px-5 py-3.5 font-bold text-[#082D2B]">{item.title}</td>
                    <td className="px-5 py-3.5">{item.type}</td>
                    <td className="px-5 py-3.5 text-[#64748B]">{item.location}</td>
                    <td className="px-5 py-3.5">
                      <span className="quelo-badge-mint text-[10px]">{item.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </InstitutionLayout>
  );
};

export default InstitutionLostFound;
