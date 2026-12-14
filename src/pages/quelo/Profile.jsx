import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Shield,
  Building2,
  HelpCircle,
  LogOut,
  CheckCircle2,
  X,
  ShieldCheck,
  ArrowRight,
  Camera,
  Trash2,
  Download,
  Smartphone,
} from 'lucide-react';
import { queloNotify } from '../../services/queloNotify';
import { QueloShell } from '../../components/QueloShell';
import { useAuth } from '../../contexts/AuthContext';
import { usePwa } from '../../contexts/PwaContext';
import { queloInstitutionsAPI, queloUploadsAPI, resolveAssetUrl } from '../../services/queloApi';
import api from '../../services/api';

const Profile = () => {
  const { user, token, displayName, role, isAuthenticated, isOperator, isInstitutionAdmin, isPlatformAdmin, setSession, logout } = useAuth();
  const { canInstall, isInstalled, notifPermission, promptInstall, requestNotificationPermission } = usePwa() || {};
  const navigate = useNavigate();
  const avatarInputRef = useRef(null);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const handleAvatarUpload = async (fileList) => {
    const file = Array.from(fileList || [])[0];
    if (!file) return;
    setAvatarBusy(true);
    try {
      const uploaded = await queloUploadsAPI.uploadImages([file]);
      const url = uploaded[0]?.url;
      if (!url) return;
      try {
        const res = await api.put('/auth/me/avatar', { avatarUrl: url });
        if (token) setSession(token, res.data?.role || role, res.data);
      } catch {
        if (token) setSession(token, role, { ...(user || {}), avatarUrl: url });
      }
      queloNotify.success({
        title: 'Profile photo updated',
        description: 'Your new profile photograph has been saved.',
      });
    } catch {
      queloNotify.error({
        title: 'Upload failed',
        description: 'Please choose a JPG, PNG, or WebP image under 5 MB.',
      });
    } finally {
      setAvatarBusy(false);
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarBusy(true);
    try {
      try {
        const res = await api.put('/auth/me/avatar', { avatarUrl: null });
        if (token) setSession(token, res.data?.role || role, res.data);
      } catch {
        if (token) setSession(token, role, { ...(user || {}), avatarUrl: null });
      }
      queloNotify.info({
        title: 'Profile photo removed',
        description: 'Reverted to your default initials avatar.',
      });
    } finally {
      setAvatarBusy(false);
    }
  };

  const [prefs, setPrefs] = useState({
    queueAlerts: true,
    claimUpdates: true,
    smsReminders: false,
  });

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [instForm, setInstForm] = useState({
    name: '',
    category: 'Healthcare',
    city: '',
    country: '',
    address: '',
    contactEmail: user?.email || '',
    contactPhone: user?.phoneNumber || '',
    description: '',
  });

  const handleApplyInstitution = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await queloInstitutionsAPI.apply(instForm);
      queloNotify.success({
        title: 'Application submitted',
        description: 'A Quelo platform administrator will review your institution request.',
      });
      setShowApplyModal(false);
      setInstForm({
        name: '',
        category: 'Healthcare',
        city: '',
        country: '',
        address: '',
        contactEmail: user?.email || '',
        contactPhone: user?.phoneNumber || '',
        description: '',
      });
    } catch {
      queloNotify.error({
        title: 'Unable to submit application',
        description: 'Please review your institution details and try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <QueloShell title="Profile" subtitle="One account for SmartQueue, Lost & Found, and Institution Access">
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Account Card */}
        <section className="quelo-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-shrink-0">
              <div className="w-16 h-16 rounded-2xl bg-[#073B36] text-white text-xl font-extrabold flex items-center justify-center overflow-hidden border border-[#E4ECE9]">
                {user?.avatarUrl ? (
                  <img
                    src={resolveAssetUrl(user.avatarUrl)}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (displayName || 'Q').charAt(0).toUpperCase()
                )}
              </div>
              {isAuthenticated && (
                <div className="flex items-center gap-1 mt-1.5 justify-center">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => void handleAvatarUpload(e.target.files)}
                  />
                  <button
                    type="button"
                    disabled={avatarBusy}
                    onClick={() => avatarInputRef.current?.click()}
                    className="text-[11px] font-semibold text-[#073B36] hover:text-[#12BFAE] inline-flex items-center gap-1"
                  >
                    <Camera className="w-3 h-3" />
                    <span>{user?.avatarUrl ? 'Replace' : 'Add photo'}</span>
                  </button>
                  {user?.avatarUrl && (
                    <button
                      type="button"
                      disabled={avatarBusy}
                      onClick={handleRemoveAvatar}
                      aria-label="Remove profile photo"
                      className="text-[11px] text-rose-600 hover:text-rose-700 ml-1"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#082D2B]">
                {isAuthenticated ? `${user?.firstName || displayName} ${user?.lastName || ''}`.trim() : 'Guest Visitor'}
              </h2>
              <p className="text-xs text-[#64748B]">{user?.email || 'Sign in to sync your tickets and claims'}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="quelo-badge-mint text-[11px]">{role.replace('_', ' ')}</span>
                <span className="text-[11px] text-[#0D9488] font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Unified quelo Account
                </span>
              </div>
            </div>
          </div>

          {isAuthenticated ? (
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="quelo-btn-secondary text-xs text-rose-600 hover:bg-rose-50 hover:border-rose-200 self-start sm:self-center"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          ) : (
            <Link to="/login" className="quelo-btn-primary text-xs self-start sm:self-center">
              Sign In / Create Account
            </Link>
          )}
        </section>

        {/* Workspace Access Shortcuts */}
        {(isOperator || isInstitutionAdmin || isPlatformAdmin) && (
          <section className="grid sm:grid-cols-2 gap-3.5">
            {(isOperator || isInstitutionAdmin) && (
              <Link to="/institution" className="quelo-card-interactive p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E8F7F4] text-[#14B8A6] flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#082D2B]">Institution Workspace</p>
                    <p className="text-xs text-[#64748B]">Manage queues, services &amp; claims</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#64748B]" />
              </Link>
            )}
            {isPlatformAdmin && (
              <Link to="/platform" className="quelo-card-interactive p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#082D2B] text-[#14B8A6] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#082D2B]">Platform Administration</p>
                    <p className="text-xs text-[#64748B]">Approve institutions &amp; audit logs</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#64748B]" />
              </Link>
            )}
          </section>
        )}

        {/* Register an Institution CTA */}
        <section className="quelo-anchor-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#14B8A6]">For Organizations &amp; Public Centers</p>
            <h3 className="text-base font-bold text-white">Bring quelo to your institution</h3>
            <p className="text-xs text-teal-100/75 max-w-md">
              Apply to offer SmartQueue digital ticketing and verified Lost &amp; Found recovery for your visitors.
            </p>
          </div>
          <button
            onClick={() => setShowApplyModal(true)}
            className="quelo-btn-teal text-xs whitespace-nowrap self-start sm:self-center"
          >
            Apply as Institution
          </button>
        </section>

        {/* Notification & Device App Preferences */}
        <section className="quelo-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#14B8A6]" />
              <h3 className="text-sm font-bold text-[#082D2B]">Notification Preferences</h3>
            </div>

            {notifPermission === 'default' && (
              <button
                type="button"
                onClick={async () => {
                  const res = await requestNotificationPermission();
                  if (res === 'granted') {
                    queloNotify.success({
                      title: 'Browser alerts enabled',
                      description: 'You will receive timely updates when your queue turn approaches.',
                    });
                  }
                }}
                className="text-xs font-semibold text-[#073B36] hover:text-[#12BFAE]"
              >
                Enable browser alerts
              </button>
            )}
            {notifPermission === 'granted' && (
              <span className="quelo-badge-mint text-[10px]">Browser Alerts Ready</span>
            )}
          </div>

          {(canInstall || isInstalled) && (
            <div className="p-3.5 rounded-xl bg-[#F5F8F7] border border-[#E4ECE9] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#E8F7F4] text-[#073B36] flex items-center justify-center flex-shrink-0">
                  <Smartphone className="w-4 h-4 text-[#12BFAE]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#102D2A]">
                    {isInstalled ? 'Quelo is installed on this device' : 'Install Quelo Web App'}
                  </p>
                  <p className="text-[11px] text-[#71818A]">
                    {isInstalled ? 'Running in standalone app mode.' : 'Launch from your home screen with offline shell support.'}
                  </p>
                </div>
              </div>
              {canInstall && (
                <button
                  type="button"
                  onClick={() => void promptInstall()}
                  className="quelo-btn-primary text-xs !py-2 !px-3.5"
                >
                  <Download className="w-3.5 h-3.5 text-[#12BFAE]" />
                  <span>Install</span>
                </button>
              )}
            </div>
          )}

          <div className="divide-y divide-[#F1F5F4]">
            {[
              { key: 'queueAlerts', title: 'Queue Turn Alerts', desc: 'Notify when you are next in line or called to a counter' },
              { key: 'claimUpdates', title: 'Lost & Found Claim Updates', desc: 'Receive status updates when institution staff review your claim' },
              { key: 'smsReminders', title: 'SMS Fallback Notifications', desc: 'Send critical queue call alerts via SMS when offline' },
            ].map((item) => (
              <div key={item.key} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-[#082D2B]">{item.title}</p>
                  <p className="text-xs text-[#64748B]">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPrefs((p) => ({ ...p, [item.key]: !p[item.key] }));
                    queloNotify.success({
                      title: 'Preferences updated',
                      description: 'Your notification settings have been saved.',
                    });
                  }}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 flex-shrink-0 ${
                    prefs[item.key] ? 'bg-[#14B8A6]' : 'bg-slate-200'
                  }`}
                  aria-pressed={prefs[item.key]}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      prefs[item.key] ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Security & Support */}
        <section className="grid sm:grid-cols-2 gap-4">
          <div className="quelo-card p-5 space-y-2">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#14B8A6]" />
              <h3 className="text-sm font-bold text-[#082D2B]">Security &amp; Privacy</h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Your JWT session is encrypted, and private ownership claim proofs are isolated per institution.
            </p>
          </div>

          <div className="quelo-card p-5 space-y-2">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#14B8A6]" />
              <h3 className="text-sm font-bold text-[#082D2B]">Help &amp; Support</h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Need assistance with a ticket or lost item claim? Contact our global support desk at <strong>support@quelo.app</strong>.
            </p>
          </div>
        </section>
      </div>

      {/* ── MODAL: APPLY TO REGISTER INSTITUTION ── */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 bg-[#082D2B]/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#E2E8E7] w-full max-w-lg shadow-2xl overflow-hidden my-auto">
            <div className="px-5 py-4 border-b border-[#EEF2F1] flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#082D2B]">Institution Registration Application</h3>
                <p className="text-xs text-[#64748B]">Reviewed and approved by quelo Platform Administration</p>
              </div>
              <button
                onClick={() => setShowApplyModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-[#64748B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplyInstitution} className="p-5 sm:p-6 space-y-3.5 max-h-[82vh] overflow-y-auto">
              <div>
                <label className="text-xs font-semibold text-[#475569] block mb-1">Institution Name</label>
                <input
                  required
                  value={instForm.name}
                  onChange={(e) => setInstForm({ ...instForm, name: e.target.value })}
                  placeholder="e.g. Riverside Medical Clinic"
                  className="quelo-input"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#475569] block mb-1">Category</label>
                  <select
                    value={instForm.category}
                    onChange={(e) => setInstForm({ ...instForm, category: e.target.value })}
                    className="quelo-input"
                  >
                    <option value="Healthcare">Healthcare</option>
                    <option value="Civic Services">Civic Services</option>
                    <option value="Education">Education</option>
                    <option value="Banking">Banking</option>
                    <option value="Community">Community</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#475569] block mb-1">City</label>
                  <input
                    required
                    value={instForm.city}
                    onChange={(e) => setInstForm({ ...instForm, city: e.target.value })}
                    placeholder="City"
                    className="quelo-input"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#475569] block mb-1">Country</label>
                  <input
                    required
                    value={instForm.country}
                    onChange={(e) => setInstForm({ ...instForm, country: e.target.value })}
                    placeholder="Country"
                    className="quelo-input"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#475569] block mb-1">Street Address</label>
                  <input
                    required
                    value={instForm.address}
                    onChange={(e) => setInstForm({ ...instForm, address: e.target.value })}
                    placeholder="123 Main St"
                    className="quelo-input"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#475569] block mb-1">Official Contact Email</label>
                  <input
                    type="email"
                    required
                    value={instForm.contactEmail}
                    onChange={(e) => setInstForm({ ...instForm, contactEmail: e.target.value })}
                    className="quelo-input"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#475569] block mb-1">Official Phone</label>
                  <input
                    required
                    value={instForm.contactPhone}
                    onChange={(e) => setInstForm({ ...instForm, contactPhone: e.target.value })}
                    className="quelo-input"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#475569] block mb-1">Services Overview</label>
                <textarea
                  required
                  rows={3}
                  value={instForm.description}
                  onChange={(e) => setInstForm({ ...instForm, description: e.target.value })}
                  placeholder="Describe the community services you will manage on quelo..."
                  className="quelo-input resize-none"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button type="button" onClick={() => setShowApplyModal(false)} className="quelo-btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="quelo-btn-teal flex-1">
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </QueloShell>
  );
};

export default Profile;
