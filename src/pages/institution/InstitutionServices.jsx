import React, { useEffect, useState } from 'react';
import { Plus, Trash2, MapPin, Clock, Layers } from 'lucide-react';
import { queloNotify } from '../../services/queloNotify';
import { InstitutionLayout } from '../../components/layouts/InstitutionLayout';
import { queloInstitutionsAPI } from '../../services/queloApi';

const InstitutionServices = () => {
  const [branches, setBranches] = useState([]);
  const [services, setServices] = useState([]);
  const [newBranch, setNewBranch] = useState({ name: '', address: '', openingHours: 'Mon–Fri, 08:00 – 17:00' });
  const [newService, setNewService] = useState({ name: '', codePrefix: 'S', avgServiceMinutes: 6, description: '' });

  const load = async () => {
    const [b, s] = await Promise.all([
      queloInstitutionsAPI.getBranches(1),
      queloInstitutionsAPI.getServices(1),
    ]);
    setBranches(b);
    setServices(s);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAddBranch = async (e) => {
    e.preventDefault();
    await queloInstitutionsAPI.createBranch(1, newBranch);
    queloNotify.success({
      title: 'Branch added',
      description: `${newBranch.name} is now available for queue assignment.`,
    });
    setNewBranch({ name: '', address: '', openingHours: 'Mon–Fri, 08:00 – 17:00' });
    load();
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    await queloInstitutionsAPI.createService(1, {
      ...newService,
      avgServiceMinutes: Number(newService.avgServiceMinutes),
      branchId: branches[0]?.id || null,
    });
    queloNotify.success({
      title: 'Queue service created',
      description: `${newService.name} is ready for visitors.`,
    });
    setNewService({ name: '', codePrefix: 'S', avgServiceMinutes: 6, description: '' });
    load();
  };

  const handleDeleteService = async (id) => {
    await queloInstitutionsAPI.deleteService(1, id);
    queloNotify.info({
      title: 'Service removed',
      description: 'The queue service has been deactivated.',
    });
    load();
  };

  return (
    <InstitutionLayout title="Services & Branches" subtitle="Configure physical branches and digital queue service lines">
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Queue Services */}
        <div className="lg:col-span-7 space-y-4">
          <div className="quelo-card p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#082D2B] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#14B8A6]" /> Active Queue Services
            </h3>
            <div className="divide-y divide-[#F1F5F4]">
              {services.map((s) => (
                <div key={s.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#E8F7F4] text-[#082D2B] font-mono text-xs font-bold">
                        {s.codePrefix}
                      </span>
                      <p className="text-sm font-bold text-[#082D2B]">{s.name}</p>
                    </div>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Avg. {s.avgServiceMinutes} mins/visitor · {s.description}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteService(s.id)}
                    className="p-2 rounded-lg text-[#64748B] hover:text-rose-600 hover:bg-rose-50"
                    title="Delete service"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddService} className="quelo-card p-5 space-y-3">
            <h4 className="text-sm font-bold text-[#082D2B]">Add Queue Service</h4>
            <div className="grid sm:grid-cols-3 gap-3">
              <input
                required
                placeholder="Service name (e.g. Lab)"
                value={newService.name}
                onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                className="quelo-input sm:col-span-2"
              />
              <input
                required
                maxLength={2}
                placeholder="Prefix (e.g. L)"
                value={newService.codePrefix}
                onChange={(e) => setNewService({ ...newService, codePrefix: e.target.value.toUpperCase() })}
                className="quelo-input"
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <input
                placeholder="Short description"
                value={newService.description}
                onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                className="quelo-input sm:col-span-2"
              />
              <input
                type="number"
                min={1}
                placeholder="Avg mins"
                value={newService.avgServiceMinutes}
                onChange={(e) => setNewService({ ...newService, avgServiceMinutes: e.target.value })}
                className="quelo-input"
              />
            </div>
            <button type="submit" className="quelo-btn-primary text-xs">
              <Plus className="w-4 h-4 text-[#14B8A6]" /> Add Service
            </button>
          </form>
        </div>

        {/* Branches */}
        <div className="lg:col-span-5 space-y-4">
          <div className="quelo-card p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#082D2B] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#14B8A6]" /> Branches
            </h3>
            <div className="space-y-3">
              {branches.map((b) => (
                <div key={b.id} className="p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E2E8E7]">
                  <p className="text-sm font-bold text-[#082D2B]">{b.name}</p>
                  <p className="text-xs text-[#64748B] mt-0.5">{b.address}</p>
                  <p className="text-[11px] text-[#0D9488] font-semibold mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {b.openingHours}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddBranch} className="quelo-card p-5 space-y-3">
            <h4 className="text-sm font-bold text-[#082D2B]">Add Branch</h4>
            <input
              required
              placeholder="Branch name"
              value={newBranch.name}
              onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })}
              className="quelo-input"
            />
            <input
              required
              placeholder="Address"
              value={newBranch.address}
              onChange={(e) => setNewBranch({ ...newBranch, address: e.target.value })}
              className="quelo-input"
            />
            <input
              placeholder="Opening hours"
              value={newBranch.openingHours}
              onChange={(e) => setNewBranch({ ...newBranch, openingHours: e.target.value })}
              className="quelo-input"
            />
            <button type="submit" className="quelo-btn-teal w-full text-xs">
              <Plus className="w-4 h-4" /> Create Branch
            </button>
          </form>
        </div>
      </div>
    </InstitutionLayout>
  );
};

export default InstitutionServices;
