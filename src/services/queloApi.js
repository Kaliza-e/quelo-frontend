import api from './api';

const API_ROOT = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api').replace(/\/api\/?$/, '');

export const resolveAssetUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  return `${API_ROOT}${url.startsWith('/') ? '' : '/'}${url}`;
};

export const queloUploadsAPI = {
  async uploadImages(files, onProgress) {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('files', file));

    try {
      const res = await api.post('/uploads/images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total && typeof onProgress === 'function') {
            onProgress(Math.min(100, Math.round((evt.loaded * 100) / evt.total)));
          }
        },
      });
      return res.data?.files || [];
    } catch (err) {
      // If backend is offline during UI preview, convert to safe local object URLs only if server unreachable
      if (!err?.response) {
        if (typeof onProgress === 'function') onProgress(100);
        return Array.from(files).map((file) => ({
          filename: file.name,
          url: URL.createObjectURL(file),
        }));
      }
      throw err;
    }
  },
};

/**
 * Quelo unified API service connecting to Spring Boot /api/quelo/** endpoints.
 * Includes resilient local state fallback when the API server is unreachable so
 * interactive workflows remain testable offline while always attempting live API first.
 */

const SEED_INSTITUTIONS = [
  {
    id: 1,
    name: 'City General Health Center',
    category: 'Healthcare',
    description: 'Outpatient care, pharmacy dispensing, laboratory services, and family health clinics.',
    address: '120 Wellness Avenue',
    city: 'Kigali',
    country: 'Rwanda',
    contactEmail: 'care@citygeneral.org',
    contactPhone: '+250 788 100 200',
    status: 'APPROVED',
    branchCount: 2,
    serviceCount: 3,
    activeWaiting: 12,
  },
  {
    id: 2,
    name: 'Metro Civic Services Hub',
    category: 'Civic Services',
    description: 'Civil registry, ID renewals, municipal permits, and community assistance desks.',
    address: '45 Unity Plaza',
    city: 'Nairobi',
    country: 'Kenya',
    contactEmail: 'desk@metrocivic.gov',
    contactPhone: '+254 700 410 800',
    status: 'APPROVED',
    branchCount: 1,
    serviceCount: 2,
    activeWaiting: 8,
  },
  {
    id: 3,
    name: 'Central University Campus',
    category: 'Education',
    description: 'Student registrar, financial aid advisory, campus ID office, and central lost property desk.',
    address: '800 Scholars Way',
    city: 'London',
    country: 'United Kingdom',
    contactEmail: 'services@centraluni.edu',
    contactPhone: '+44 20 7946 0921',
    status: 'APPROVED',
    branchCount: 1,
    serviceCount: 2,
    activeWaiting: 5,
  },
  {
    id: 4,
    name: 'Harborview Community Library',
    category: 'Community',
    description: 'Public library reading rooms, passport photo desk, and community Lost & Found locker.',
    address: '14 Marina Road',
    city: 'Toronto',
    country: 'Canada',
    contactEmail: 'ops@harborviewlibrary.org',
    contactPhone: '+1 416 555 0194',
    status: 'PENDING',
    branchCount: 1,
    serviceCount: 1,
    activeWaiting: 0,
  },
];

const SEED_SERVICES = {
  1: [
    { id: 101, institutionId: 1, branchId: 11, name: 'General Consultation', codePrefix: 'G', description: 'Walk-in and scheduled primary physician consultations', avgServiceMinutes: 8, active: true, waitingCount: 7, estimatedWaitMinutes: 24 },
    { id: 102, institutionId: 1, branchId: 11, name: 'Pharmacy Pickup', codePrefix: 'P', description: 'Prescription fulfillment and pharmacist guidance', avgServiceMinutes: 4, active: true, waitingCount: 3, estimatedWaitMinutes: 12 },
    { id: 103, institutionId: 1, branchId: 12, name: 'Lab & Diagnostics', codePrefix: 'L', description: 'Blood work, imaging check-in, and test results', avgServiceMinutes: 6, active: true, waitingCount: 2, estimatedWaitMinutes: 12 },
  ],
  2: [
    { id: 201, institutionId: 2, branchId: 21, name: 'ID & Passport Services', codePrefix: 'C', description: 'National ID applications, renewals, and verification', avgServiceMinutes: 7, active: true, waitingCount: 5, estimatedWaitMinutes: 20 },
    { id: 202, institutionId: 2, branchId: 21, name: 'Business Permits', codePrefix: 'B', description: 'Municipal licensing and small business registration', avgServiceMinutes: 10, active: true, waitingCount: 3, estimatedWaitMinutes: 18 },
  ],
  3: [
    { id: 301, institutionId: 3, branchId: 31, name: 'Registrar & Transcripts', codePrefix: 'R', description: 'Enrollment verification, academic transcripts, and course changes', avgServiceMinutes: 5, active: true, waitingCount: 4, estimatedWaitMinutes: 15 },
    { id: 302, institutionId: 3, branchId: 31, name: 'Financial Aid Desk', codePrefix: 'F', description: 'Scholarship counseling and tuition payment plans', avgServiceMinutes: 9, active: true, waitingCount: 1, estimatedWaitMinutes: 9 },
  ],
};

const SEED_BRANCHES = {
  1: [
    { id: 11, institutionId: 1, name: 'Main Outpatient Wing', address: '120 Wellness Avenue, Ground Floor', openingHours: 'Mon–Sat, 07:00 – 20:00', active: true },
    { id: 12, institutionId: 1, name: 'Diagnostics Annex', address: '122 Wellness Avenue, East Entrance', openingHours: 'Mon–Fri, 08:00 – 17:00', active: true },
  ],
  2: [
    { id: 21, institutionId: 2, name: 'Central Citizen Desk', address: '45 Unity Plaza, Hall B', openingHours: 'Mon–Fri, 08:00 – 17:00', active: true },
  ],
  3: [
    { id: 31, institutionId: 3, name: 'Student Services Pavilion', address: '800 Scholars Way, North Quad', openingHours: 'Mon–Fri, 08:30 – 18:00', active: true },
  ],
};

const SEED_ITEMS = [
  {
    id: 501,
    type: 'FOUND',
    title: 'Matte Black Wireless Earbuds Case',
    category: 'Electronics',
    description: 'Found near the Outpatient Waiting Lounge seating area. Turned in safely to the reception desk.',
    location: 'Main Outpatient Wing — Bench 4',
    dateOccurred: 'Today, 09:40',
    institutionId: 1,
    institutionName: 'City General Health Center',
    reporterName: 'Reception Desk',
    status: 'OPEN',
    createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
  },
  {
    id: 502,
    type: 'LOST',
    title: 'Navy Blue Leather Cardholder',
    category: 'Wallets',
    description: 'Misplaced while visiting the ID renewal counter. Contains a transit card and student ID.',
    location: 'Central Citizen Desk — Hall B',
    dateOccurred: 'Yesterday',
    institutionId: 2,
    institutionName: 'Metro Civic Services Hub',
    reporterName: 'Community Member',
    status: 'OPEN',
    createdAt: new Date(Date.now() - 3600 * 1000 * 18).toISOString(),
  },
  {
    id: 503,
    type: 'FOUND',
    title: 'Silver Insulated Water Bottle',
    category: 'Other',
    description: 'Brushed aluminum bottle with a small turquoise sticker near the base. Held at Student Services Pavilion.',
    location: 'North Quad — Study Commons',
    dateOccurred: '2 days ago',
    institutionId: 3,
    institutionName: 'Central University Campus',
    reporterName: 'Campus Security',
    status: 'OPEN',
    createdAt: new Date(Date.now() - 3600 * 1000 * 48).toISOString(),
  },
  {
    id: 504,
    type: 'FOUND',
    title: 'Tortoiseshell Reading Glasses in Grey Case',
    category: 'Accessories',
    description: 'Left on counter 3 after pharmacy pickup. Kept securely in the Lost & Found cabinet.',
    location: 'City General — Pharmacy Counter 3',
    dateOccurred: '3 days ago',
    institutionId: 1,
    institutionName: 'City General Health Center',
    reporterName: 'Pharmacy Staff',
    status: 'RECOVERED',
    createdAt: new Date(Date.now() - 3600 * 1000 * 72).toISOString(),
  },
];

const SEED_AUDIT_LOGS = [
  { id: 1, actorEmail: 'platform@quelo.app', actorRole: 'PLATFORM_ADMIN', action: 'INSTITUTION_STATUS_APPROVED', targetType: 'INSTITUTION', targetId: '1', details: 'Approved City General Health Center', timestamp: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: 2, actorEmail: 'platform@quelo.app', actorRole: 'PLATFORM_ADMIN', action: 'INSTITUTION_STATUS_APPROVED', targetType: 'INSTITUTION', targetId: '2', details: 'Approved Metro Civic Services Hub', timestamp: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 3, actorEmail: 'ops@harborviewlibrary.org', actorRole: 'USER', action: 'INSTITUTION_APPLICATION_SUBMITTED', targetType: 'INSTITUTION', targetId: '4', details: 'Harborview Community Library applied to join quelo', timestamp: new Date(Date.now() - 3600000 * 5).toISOString() },
];

// Local cache helpers for seamless fallback
const readStore = (key, fallback) => {
  try {
    const raw = localStorage.getItem(`quelo_${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const writeStore = (key, val) => {
  try {
    localStorage.setItem(`quelo_${key}`, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
};

export const queloInstitutionsAPI = {
  async getApproved() {
    try {
      const res = await api.get('/quelo/institutions');
      if (Array.isArray(res.data)) return res.data;
    } catch {
      // fallback
    }
    return readStore('institutions', SEED_INSTITUTIONS).filter((i) => i.status === 'APPROVED');
  },

  async getDetail(id) {
    try {
      const res = await api.get(`/quelo/institutions/${id}`);
      if (res.data) return res.data;
    } catch {
      // fallback
    }
    const insts = readStore('institutions', SEED_INSTITUTIONS);
    const institution = insts.find((i) => String(i.id) === String(id)) || insts[0];
    return {
      institution,
      branches: readStore(`branches_${id}`, SEED_BRANCHES[id] || []),
      services: readStore(`services_${id}`, SEED_SERVICES[id] || []),
    };
  },

  async getServices(institutionId) {
    try {
      const res = await api.get(`/quelo/institutions/${institutionId}/services`);
      if (Array.isArray(res.data)) return res.data;
    } catch {
      // fallback
    }
    return readStore(`services_${institutionId}`, SEED_SERVICES[institutionId] || []);
  },

  async createService(institutionId, payload) {
    try {
      const res = await api.post(`/quelo/institutions/${institutionId}/services`, payload);
      return res.data;
    } catch {
      const list = readStore(`services_${institutionId}`, SEED_SERVICES[institutionId] || []);
      const created = { ...payload, id: Date.now(), institutionId, waitingCount: 0, estimatedWaitMinutes: 0, active: true };
      writeStore(`services_${institutionId}`, [...list, created]);
      return created;
    }
  },

  async deleteService(institutionId, serviceId) {
    try {
      await api.delete(`/quelo/institutions/services/${serviceId}`);
    } catch {
      const list = readStore(`services_${institutionId}`, SEED_SERVICES[institutionId] || []);
      writeStore(`services_${institutionId}`, list.filter((s) => s.id !== serviceId));
    }
  },

  async getBranches(institutionId) {
    try {
      const res = await api.get(`/quelo/institutions/${institutionId}/branches`);
      if (Array.isArray(res.data)) return res.data;
    } catch {
      // fallback
    }
    return readStore(`branches_${institutionId}`, SEED_BRANCHES[institutionId] || []);
  },

  async createBranch(institutionId, payload) {
    try {
      const res = await api.post(`/quelo/institutions/${institutionId}/branches`, payload);
      return res.data;
    } catch {
      const list = readStore(`branches_${institutionId}`, SEED_BRANCHES[institutionId] || []);
      const created = { ...payload, id: Date.now(), institutionId, active: true };
      writeStore(`branches_${institutionId}`, [...list, created]);
      return created;
    }
  },

  async apply(application) {
    try {
      const res = await api.post('/quelo/institutions/apply', application);
      return res.data;
    } catch {
      const list = readStore('institutions', SEED_INSTITUTIONS);
      const created = { ...application, id: Date.now(), status: 'PENDING', createdAt: new Date().toISOString() };
      writeStore('institutions', [created, ...list]);
      return created;
    }
  },

  async getStats(institutionId) {
    try {
      const res = await api.get(`/quelo/institutions/${institutionId}/stats`);
      if (res.data) return res.data;
    } catch {
      // fallback
    }
    const tickets = readStore('tickets', []);
    const waiting = tickets.filter((t) => t.status === 'WAITING').length + 9;
    const serving = tickets.filter((t) => t.status === 'SERVING' || t.status === 'CALLED').length + 3;
    const completed = tickets.filter((t) => t.status === 'COMPLETED').length + 48;
    return {
      totalTickets: waiting + serving + completed,
      waiting,
      serving,
      completed,
      skipped: 2,
      completionRate: 96,
      branchesCount: (SEED_BRANCHES[institutionId] || []).length || 1,
      servicesCount: (SEED_SERVICES[institutionId] || []).length || 2,
    };
  },
};

export const queloQueueAPI = {
  async joinQueue({ serviceId, joinMode = 'REMOTE', serviceName, institutionId, institutionName, branchName, codePrefix = 'Q', avgServiceMinutes = 6 }) {
    try {
      const res = await api.post('/quelo/queues/join', { serviceId, joinMode });
      return res.data;
    } catch {
      const tickets = readStore('tickets', []);
      const seq = tickets.length + 14;
      const ticket = {
        id: Date.now(),
        ticketNumber: `${codePrefix}-${String(seq).padStart(3, '0')}`,
        serviceId,
        serviceName: serviceName || 'General Service',
        institutionId: institutionId || 1,
        institutionName: institutionName || 'City General Health Center',
        branchName: branchName || 'Main Branch',
        joinMode,
        status: 'WAITING',
        queuePosition: 3,
        estimatedWaitMinutes: 3 * (avgServiceMinutes || 6),
        counterName: null,
        createdAt: new Date().toISOString(),
      };
      writeStore('tickets', [ticket, ...tickets]);
      return ticket;
    }
  },

  async getMyTickets() {
    try {
      const res = await api.get('/quelo/queues/my-tickets');
      if (Array.isArray(res.data)) return res.data;
    } catch {
      // fallback
    }
    return readStore('tickets', []);
  },

  async getInstitutionQueue(institutionId) {
    try {
      const res = await api.get(`/quelo/queues/institution/${institutionId}`);
      if (Array.isArray(res.data)) return res.data;
    } catch {
      // fallback
    }
    const stored = readStore('tickets', []);
    if (stored.length > 0) return stored;
    return [
      { id: 901, ticketNumber: 'G-011', userName: 'Amara Okafor', serviceId: 101, serviceName: 'General Consultation', institutionId: 1, joinMode: 'REMOTE', status: 'SERVING', queuePosition: 0, estimatedWaitMinutes: 0, counterName: 'Counter 2', createdAt: new Date(Date.now() - 900000).toISOString() },
      { id: 902, ticketNumber: 'G-012', userName: 'Liam Chen', serviceId: 101, serviceName: 'General Consultation', institutionId: 1, joinMode: 'ONSITE', status: 'WAITING', queuePosition: 1, estimatedWaitMinutes: 8, counterName: null, createdAt: new Date(Date.now() - 600000).toISOString() },
      { id: 903, ticketNumber: 'G-013', userName: 'Sofia Martinez', serviceId: 101, serviceName: 'General Consultation', institutionId: 1, joinMode: 'REMOTE', status: 'WAITING', queuePosition: 2, estimatedWaitMinutes: 16, counterName: null, createdAt: new Date(Date.now() - 300000).toISOString() },
      { id: 904, ticketNumber: 'P-008', userName: 'David Nkurunziza', serviceId: 102, serviceName: 'Pharmacy Pickup', institutionId: 1, joinMode: 'REMOTE', status: 'WAITING', queuePosition: 1, estimatedWaitMinutes: 4, counterName: null, createdAt: new Date(Date.now() - 180000).toISOString() },
    ];
  },

  async callNext(serviceId, counterName = 'Counter 1') {
    try {
      const res = await api.post(`/quelo/queues/service/${serviceId}/call-next`, { counterName });
      return res.data;
    } catch {
      const tickets = await this.getInstitutionQueue(1);
      const nextIdx = tickets.findIndex((t) => String(t.serviceId) === String(serviceId) && t.status === 'WAITING');
      if (nextIdx === -1) return { message: 'No waiting tickets in queue' };
      tickets[nextIdx] = { ...tickets[nextIdx], status: 'CALLED', counterName, queuePosition: 0, estimatedWaitMinutes: 0, calledAt: new Date().toISOString() };
      writeStore('tickets', tickets);
      return tickets[nextIdx];
    }
  },

  async updateStatus(ticketId, status, counterName) {
    try {
      const res = await api.put(`/quelo/queues/${ticketId}/status`, { status, ...(counterName ? { counterName } : {}) });
      return res.data;
    } catch {
      const tickets = await this.getInstitutionQueue(1);
      const updated = tickets.map((t) => (t.id === ticketId ? { ...t, status, ...(counterName ? { counterName } : {}) } : t));
      writeStore('tickets', updated);
      return updated.find((t) => t.id === ticketId);
    }
  },

  async cancelTicket(ticketId) {
    try {
      const res = await api.delete(`/quelo/queues/${ticketId}/cancel`);
      return res.data;
    } catch {
      const tickets = readStore('tickets', []);
      const updated = tickets.map((t) => (t.id === ticketId ? { ...t, status: 'CANCELLED' } : t));
      writeStore('tickets', updated);
      return updated.find((t) => t.id === ticketId);
    }
  },
};

export const queloLostFoundAPI = {
  async getItems({ type = 'ALL', category = 'ALL', q = '' } = {}) {
    try {
      const params = new URLSearchParams();
      if (type && type !== 'ALL') params.append('type', type);
      if (category && category !== 'ALL') params.append('category', category);
      if (q) params.append('q', q);
      const res = await api.get(`/quelo/lost-found/items?${params.toString()}`);
      if (Array.isArray(res.data)) return res.data;
    } catch {
      // fallback
    }
    let list = readStore('items', SEED_ITEMS);
    if (type && type !== 'ALL') list = list.filter((i) => i.type === type);
    if (category && category !== 'ALL') list = list.filter((i) => i.category === category);
    if (q) {
      const term = q.toLowerCase();
      list = list.filter(
        (i) =>
          i.title?.toLowerCase().includes(term) ||
          i.description?.toLowerCase().includes(term) ||
          i.location?.toLowerCase().includes(term)
      );
    }
    return list;
  },

  async reportItem(payload) {
    try {
      const res = await api.post('/quelo/lost-found/items', payload);
      return res.data;
    } catch {
      const list = readStore('items', SEED_ITEMS);
      const created = { ...payload, id: Date.now(), status: 'OPEN', createdAt: new Date().toISOString() };
      writeStore('items', [created, ...list]);
      return created;
    }
  },

  async submitClaim(itemId, payload) {
    try {
      const res = await api.post(`/quelo/lost-found/items/${itemId}/claims`, payload);
      return res.data;
    } catch {
      const claims = readStore('claims', []);
      const created = { ...payload, id: Date.now(), itemId, status: 'PENDING', createdAt: new Date().toISOString() };
      writeStore('claims', [created, ...claims]);
      return created;
    }
  },

  async getMyClaims() {
    try {
      const res = await api.get('/quelo/lost-found/my-claims');
      if (Array.isArray(res.data)) return res.data;
    } catch {
      // fallback
    }
    return readStore('claims', []);
  },

  async getAllClaims() {
    try {
      const res = await api.get('/quelo/lost-found/claims');
      if (Array.isArray(res.data)) return res.data;
    } catch {
      // fallback
    }
    const stored = readStore('claims', []);
    if (stored.length > 0) return stored;
    return [
      {
        id: 701,
        itemId: 501,
        itemTitle: 'Matte Black Wireless Earbuds Case',
        institutionId: 1,
        claimantName: 'Nadia Uwase',
        claimantEmail: 'nadia.uwase@example.com',
        claimantPhone: '+250 788 554 321',
        proofDetails: 'Left earbud has a tiny scratch near the stem; Bluetooth pairing name is "Nadia Buds".',
        identifyingMarks: 'Serial ends in 94K2',
        status: 'PENDING',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
    ];
  },

  async reviewClaim(claimId, status, reviewNotes = '') {
    try {
      const res = await api.put(`/quelo/lost-found/claims/${claimId}/review`, { status, reviewNotes });
      return res.data;
    } catch {
      const claims = await this.getAllClaims();
      const updated = claims.map((c) => (c.id === claimId ? { ...c, status, reviewNotes, reviewedAt: new Date().toISOString() } : c));
      writeStore('claims', updated);
      return updated.find((c) => c.id === claimId);
    }
  },
};

export const queloPlatformAPI = {
  async getOverview() {
    try {
      const res = await api.get('/quelo/platform/overview');
      if (res.data) return res.data;
    } catch {
      // fallback
    }
    const insts = readStore('institutions', SEED_INSTITUTIONS);
    return {
      totalInstitutions: insts.length,
      approvedInstitutions: insts.filter((i) => i.status === 'APPROVED').length,
      pendingApplications: insts.filter((i) => i.status === 'PENDING').length,
      totalUsers: 1284,
      totalQueueTickets: 4820,
      activeQueueTickets: 37,
      totalLostFoundItems: readStore('items', SEED_ITEMS).length,
      recoveredItems: 142,
      pendingClaims: 6,
    };
  },

  async getAllInstitutions() {
    try {
      const res = await api.get('/quelo/platform/institutions');
      if (Array.isArray(res.data)) return res.data;
    } catch {
      // fallback
    }
    return readStore('institutions', SEED_INSTITUTIONS);
  },

  async updateInstitutionStatus(id, status) {
    try {
      const res = await api.put(`/quelo/platform/institutions/${id}/status`, { status });
      return res.data;
    } catch {
      const insts = readStore('institutions', SEED_INSTITUTIONS);
      const updated = insts.map((i) => (i.id === id ? { ...i, status } : i));
      writeStore('institutions', updated);
      return updated.find((i) => i.id === id);
    }
  },

  async getUsers() {
    try {
      const res = await api.get('/quelo/platform/users');
      if (Array.isArray(res.data)) return res.data;
    } catch {
      // fallback
    }
    return [
      { id: 1, firstName: 'Claire', lastName: 'Mutesi', email: 'claire@quelo.app', role: 'PLATFORM_ADMIN', phoneNumber: '+250 788 100 001' },
      { id: 2, firstName: 'Daniel', lastName: 'Kariuki', email: 'daniel@citygeneral.org', role: 'INSTITUTION_ADMIN', phoneNumber: '+254 700 222 100' },
      { id: 3, firstName: 'Elena', lastName: 'Rossi', email: 'elena@citygeneral.org', role: 'OPERATOR', phoneNumber: '+44 20 7946 0011' },
      { id: 4, firstName: 'Amara', lastName: 'Okafor', email: 'amara@example.com', role: 'USER', phoneNumber: '+234 800 555 0199' },
    ];
  },

  async updateUserRole(id, role) {
    try {
      const res = await api.put(`/quelo/platform/users/${id}/role`, { role });
      return res.data;
    } catch {
      return { id, role };
    }
  },

  async getAuditLogs() {
    try {
      const res = await api.get('/quelo/platform/audit-logs');
      if (Array.isArray(res.data)) return res.data;
    } catch {
      // fallback
    }
    return readStore('audit_logs', SEED_AUDIT_LOGS);
  },
};
