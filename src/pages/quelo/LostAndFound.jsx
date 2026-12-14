import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Plus,
  MapPin,
  Building2,
  ShieldCheck,
  Lock,
  X,
  Package,
  Smartphone,
  Wallet,
  FileText,
  KeyRound,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';
import { queloNotify } from '../../services/queloNotify';
import { QueloShell } from '../../components/QueloShell';
import { queloInstitutionsAPI, queloLostFoundAPI, resolveAssetUrl } from '../../services/queloApi';
import { ImageUploader } from '../../components/ui/ImageUploader';
import { ImageGallery } from '../../components/ui/ImageGallery';

const CATEGORIES = ['All', 'Electronics', 'Wallets', 'Documents', 'Keys', 'Bags', 'Accessories', 'Other'];

const CATEGORY_ICON = {
  Electronics: Smartphone,
  Wallets: Wallet,
  Documents: FileText,
  Keys: KeyRound,
  Bags: Briefcase,
  Accessories: Package,
  Other: Package,
};

const LostAndFound = () => {
  const [searchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [typeFilter, setTypeFilter] = useState('ALL'); // ALL | LOST | FOUND
  const [catFilter, setCatFilter] = useState('All');
  const [query, setQuery] = useState('');

  // Modals
  const [showReportModal, setShowReportModal] = useState(searchParams.get('report') === '1');
  const [selectedItem, setSelectedItem] = useState(null);
  const [showClaimForm, setShowClaimForm] = useState(false);

  // Report Form
  const [reportForm, setReportForm] = useState({
    type: 'LOST',
    title: '',
    category: 'Electronics',
    description: '',
    location: '',
    dateOccurred: new Date().toISOString().slice(0, 10),
    institutionId: '',
    imageUrls: [],
  });

  // Private Claim Form
  const [claimForm, setClaimForm] = useState({
    claimantName: '',
    claimantEmail: '',
    claimantPhone: '',
    proofDetails: '',
    identifyingMarks: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [itemList, instList] = await Promise.all([
        queloLostFoundAPI.getItems({
          type: typeFilter,
          category: catFilter === 'All' ? 'ALL' : catFilter,
          q: query,
        }),
        queloInstitutionsAPI.getApproved(),
      ]);
      setItems(itemList);
      setInstitutions(instList);

      const itemParam = searchParams.get('item');
      if (itemParam) {
        const found = itemList.find((i) => String(i.id) === String(itemParam));
        if (found) setSelectedItem(found);
      }
    } finally {
      setLoading(false);
    }
  }, [typeFilter, catFilter, query, searchParams]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const inst = institutions.find((i) => String(i.id) === String(reportForm.institutionId));
      await queloLostFoundAPI.reportItem({
        ...reportForm,
        imageUrl: reportForm.imageUrls?.[0] || '',
        imageUrls: reportForm.imageUrls || [],
        institutionId: reportForm.institutionId ? Number(reportForm.institutionId) : null,
        institutionName: inst?.name || 'Community Report',
      });
      queloNotify.success({
        title: 'Report submitted',
        description: `Your ${reportForm.type === 'FOUND' ? 'found' : 'lost'} item report has been published.`,
      });
      setShowReportModal(false);
      setReportForm({
        type: 'LOST',
        title: '',
        category: 'Electronics',
        description: '',
        location: '',
        dateOccurred: new Date().toISOString().slice(0, 10),
        institutionId: '',
        imageUrls: [],
      });
      loadData();
    } catch {
      queloNotify.error({
        title: 'Unable to submit report',
        description: 'Please check the item details and try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    setSubmitting(true);
    try {
      await queloLostFoundAPI.submitClaim(selectedItem.id, {
        ...claimForm,
        itemTitle: selectedItem.title,
        institutionId: selectedItem.institutionId,
      });
      queloNotify.success({
        title: 'Claim submitted',
        description: 'Your private ownership claim has been sent for review. Track updates in Activity.',
      });
      setShowClaimForm(false);
      setSelectedItem(null);
      setClaimForm({ claimantName: '', claimantEmail: '', claimantPhone: '', proofDetails: '', identifyingMarks: '' });
    } catch {
      queloNotify.error({
        title: 'Unable to submit claim',
        description: 'Please verify your details and try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const visibleItems = items.filter((item) => {
    if (!query.trim()) return true;
    const term = query.toLowerCase();
    return (
      item.title?.toLowerCase().includes(term) ||
      item.description?.toLowerCase().includes(term) ||
      item.location?.toLowerCase().includes(term) ||
      item.institutionName?.toLowerCase().includes(term)
    );
  });

  return (
    <QueloShell
      title="Lost & Found"
      subtitle="Report, discover, and privately claim misplaced belongings"
      headerAction={
        <button onClick={() => setShowReportModal(true)} className="quelo-btn-teal text-xs !py-2 !px-3.5">
          <Plus className="w-4 h-4" />
          <span>Report Item</span>
        </button>
      }
    >
      <div className="space-y-5">
        {/* Search & Type Switcher */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="inline-flex p-1 rounded-xl bg-white border border-[#E2E8E7] self-start">
            {[
              { id: 'ALL', label: 'All Items' },
              { id: 'FOUND', label: 'Found' },
              { id: 'LOST', label: 'Lost' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTypeFilter(t.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  typeFilter === t.id ? 'bg-[#082D2B] text-white' : 'text-[#64748B] hover:text-[#082D2B]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search items, locations, or institutions..."
              className="quelo-input pl-10"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCatFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                catFilter === cat
                  ? 'bg-[#E8F7F4] text-[#082D2B] border border-[#14B8A6]/40'
                  : 'bg-white border border-[#E2E8E7] text-[#64748B] hover:text-[#082D2B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Items Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="quelo-card h-56 animate-pulse" />
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="quelo-card p-10 text-center space-y-2">
            <Package className="w-10 h-10 text-[#94A3B8] mx-auto" />
            <p className="text-sm font-bold text-[#082D2B]">No matching items</p>
            <p className="text-xs text-[#64748B]">Try another filter or report a lost/found item directly.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleItems.map((item) => {
              const Icon = CATEGORY_ICON[item.category] || Package;
              const isFound = item.type === 'FOUND';
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedItem(item);
                    setShowClaimForm(false);
                  }}
                  className="quelo-card-interactive overflow-hidden flex flex-col justify-between"
                >
                  {/* Visual Media Header (Consistent 16:10 Aspect Ratio) */}
                  <div className="aspect-[16/10] bg-[#F1F7F6] relative flex items-center justify-center border-b border-[#E8F0EE] overflow-hidden">
                    {item.imageUrls?.[0] || item.imageUrl ? (
                      <img
                        src={resolveAssetUrl(item.imageUrls?.[0] || item.imageUrl)}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-white border border-[#E2E8E7] flex items-center justify-center shadow-sm">
                        <Icon className="w-7 h-7 text-[#14B8A6]" />
                      </div>
                    )}
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                        isFound ? 'bg-[#082D2B] text-[#14B8A6]' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.type}
                    </span>
                    {item.imageUrls?.length > 1 && (
                      <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-full bg-[#073B36]/80 text-white text-[10px] font-semibold">
                        +{item.imageUrls.length - 1} photos
                      </span>
                    )}
                    {item.status === 'RECOVERED' && (
                      <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Recovered
                      </span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold text-[#14B8A6]">{item.category}</p>
                      <h3 className="text-sm font-bold text-[#082D2B] mt-0.5 line-clamp-1">{item.title}</h3>
                      <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{item.description}</p>
                    </div>

                    <div className="space-y-1 pt-2.5 border-t border-[#F1F5F4] text-[11px] text-[#64748B]">
                      <p className="flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#14B8A6] flex-shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </p>
                      <p className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 truncate">
                          <Building2 className="w-3.5 h-3.5 text-[#64748B] flex-shrink-0" />
                          <span className="truncate">{item.institutionName || 'Community'}</span>
                        </span>
                        <span className="flex-shrink-0">{item.dateOccurred}</span>
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── MODAL: ITEM DETAILS & PRIVATE CLAIM ── */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-[#082D2B]/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#E2E8E7] w-full max-w-lg shadow-2xl overflow-hidden my-auto">
            <div className="px-5 py-4 border-b border-[#EEF2F1] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                    selectedItem.type === 'FOUND' ? 'bg-[#E8F7F4] text-[#082D2B]' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {selectedItem.type}
                </span>
                <span className="text-xs font-semibold text-[#64748B]">{selectedItem.category}</span>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-[#64748B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <ImageGallery
                images={
                  selectedItem.imageUrls?.length
                    ? selectedItem.imageUrls
                    : selectedItem.imageUrl
                    ? [selectedItem.imageUrl]
                    : []
                }
                title={selectedItem.title}
                fallbackIcon={CATEGORY_ICON[selectedItem.category] || Package}
              />

              <div>
                <h3 className="text-lg font-extrabold text-[#082D2B]">{selectedItem.title}</h3>
                <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">{selectedItem.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E2E8E7] text-xs">
                <div>
                  <p className="text-[#64748B]">Location</p>
                  <p className="font-semibold text-[#082D2B] mt-0.5">{selectedItem.location}</p>
                </div>
                <div>
                  <p className="text-[#64748B]">Institution</p>
                  <p className="font-semibold text-[#082D2B] mt-0.5">{selectedItem.institutionName || 'Community'}</p>
                </div>
                <div>
                  <p className="text-[#64748B]">Date</p>
                  <p className="font-semibold text-[#082D2B] mt-0.5">{selectedItem.dateOccurred}</p>
                </div>
                <div>
                  <p className="text-[#64748B]">Status</p>
                  <p className="font-semibold text-[#0D9488] mt-0.5">{selectedItem.status}</p>
                </div>
              </div>

              {!showClaimForm ? (
                <div className="pt-2 space-y-3">
                  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#E8F7F4]/70 text-xs text-[#082D2B]">
                    <Lock className="w-4 h-4 text-[#14B8A6] flex-shrink-0 mt-0.5" />
                    <p>
                      Ownership verification is handled privately. Your contact info and proof details are never displayed publicly.
                    </p>
                  </div>

                  {selectedItem.status !== 'RECOVERED' && (
                    <button
                      onClick={() => setShowClaimForm(true)}
                      className="quelo-btn-primary w-full"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#14B8A6]" />
                      <span>Submit Private Ownership Claim</span>
                    </button>
                  )}
                </div>
              ) : (
                <form onSubmit={handleClaimSubmit} className="space-y-3 pt-2 border-t border-[#EEF2F1]">
                  <p className="text-xs font-bold text-[#082D2B] flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#14B8A6]" /> Private Ownership Verification
                  </p>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-[#475569] block mb-1">Full Name</label>
                      <input
                        required
                        value={claimForm.claimantName}
                        onChange={(e) => setClaimForm({ ...claimForm, claimantName: e.target.value })}
                        placeholder="Your full name"
                        className="quelo-input"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-[#475569] block mb-1">Phone Number (Private)</label>
                      <input
                        required
                        value={claimForm.claimantPhone}
                        onChange={(e) => setClaimForm({ ...claimForm, claimantPhone: e.target.value })}
                        placeholder="+250 788 000 000"
                        className="quelo-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#475569] block mb-1">Email Address (Private)</label>
                    <input
                      type="email"
                      required
                      value={claimForm.claimantEmail}
                      onChange={(e) => setClaimForm({ ...claimForm, claimantEmail: e.target.value })}
                      placeholder="you@example.com"
                      className="quelo-input"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#475569] block mb-1">
                      Proof of Ownership / Identifying Details
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={claimForm.proofDetails}
                      onChange={(e) => setClaimForm({ ...claimForm, proofDetails: e.target.value })}
                      placeholder="Describe unique marks, contents, serial number, or lock screen details only the owner would know..."
                      className="quelo-input resize-none"
                    />
                  </div>

                  <div className="flex gap-2.5 pt-2">
                    <button type="button" onClick={() => setShowClaimForm(false)} className="quelo-btn-secondary flex-1">
                      Back
                    </button>
                    <button type="submit" disabled={submitting} className="quelo-btn-teal flex-1">
                      {submitting ? 'Submitting...' : 'Submit Claim'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: REPORT LOST OR FOUND ITEM ── */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-[#082D2B]/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#E2E8E7] w-full max-w-lg shadow-2xl overflow-hidden my-auto">
            <div className="px-5 py-4 border-b border-[#EEF2F1] flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#082D2B]">Report a Lost or Found Item</h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-[#64748B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReportSubmit} className="p-5 sm:p-6 space-y-3.5 max-h-[82vh] overflow-y-auto">
              {/* Type toggle */}
              <div className="grid grid-cols-2 gap-2">
                {['LOST', 'FOUND'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setReportForm({ ...reportForm, type: t })}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                      reportForm.type === t
                        ? 'bg-[#082D2B] text-white border-[#082D2B]'
                        : 'bg-[#F8FAF9] text-[#64748B] border-[#E2E8E7]'
                    }`}
                  >
                    {t === 'LOST' ? 'I Lost an Item' : 'I Found an Item'}
                  </button>
                ))}
              </div>

              <div>
                <label className="text-xs font-semibold text-[#475569] block mb-1">Item Title</label>
                <input
                  required
                  value={reportForm.title}
                  onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })}
                  placeholder="e.g. Black Leather Wallet, Silver Laptop Charger"
                  className="quelo-input"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#475569] block mb-1">Category</label>
                  <select
                    value={reportForm.category}
                    onChange={(e) => setReportForm({ ...reportForm, category: e.target.value })}
                    className="quelo-input"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#475569] block mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={reportForm.dateOccurred}
                    onChange={(e) => setReportForm({ ...reportForm, dateOccurred: e.target.value })}
                    className="quelo-input"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#475569] block mb-1">Institution (Optional)</label>
                <select
                  value={reportForm.institutionId}
                  onChange={(e) => setReportForm({ ...reportForm, institutionId: e.target.value })}
                  className="quelo-input"
                >
                  <option value="">General Community / Not Listed</option>
                  {institutions.map((i) => (
                    <option key={i.id} value={i.id}>{i.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#475569] block mb-1">Specific Location</label>
                <input
                  required
                  value={reportForm.location}
                  onChange={(e) => setReportForm({ ...reportForm, location: e.target.value })}
                  placeholder="e.g. Waiting Hall B, Reception Desk, North Entrance"
                  className="quelo-input"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#475569] block mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={reportForm.description}
                  onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
                  placeholder="Provide general details (avoid posting sensitive ID numbers publicly)"
                  className="quelo-input resize-none"
                />
              </div>

              <ImageUploader
                value={reportForm.imageUrls}
                onChange={(urls) => setReportForm((prev) => ({ ...prev, imageUrls: urls }))}
                maxFiles={5}
                label="Item Photographs"
              />

              <div className="flex gap-2.5 pt-2">
                <button type="button" onClick={() => setShowReportModal(false)} className="quelo-btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="quelo-btn-teal flex-1">
                  {submitting ? 'Publishing...' : 'Publish Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </QueloShell>
  );
};

export default LostAndFound;
