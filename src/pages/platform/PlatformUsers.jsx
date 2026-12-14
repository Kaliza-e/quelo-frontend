import React, { useEffect, useState } from 'react';
import { Search, Users } from 'lucide-react';
import { queloNotify } from '../../services/queloNotify';
import { PlatformLayout } from '../../components/layouts/PlatformLayout';
import { queloPlatformAPI } from '../../services/queloApi';

const PlatformUsers = () => {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');

  const load = async () => {
    const data = await queloPlatformAPI.getUsers();
    setUsers(data);
  };

  useEffect(() => {
    load();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    await queloPlatformAPI.updateUserRole(userId, newRole);
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
    queloNotify.success({
      title: 'Role updated',
      description: `Account permissions updated to ${newRole}.`,
    });
  };

  const filtered = users.filter((u) => {
    const term = query.toLowerCase();
    return (
      `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase().includes(term) ||
      (u.email || '').toLowerCase().includes(term)
    );
  });

  return (
    <PlatformLayout title="Users & Roles" subtitle="Manage community members, operators, institution admins, and platform administrators">
      <div className="space-y-5">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users by name or email..."
            className="quelo-input pl-10"
          />
        </div>

        <div className="quelo-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EEF2F1] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#14B8A6]" />
            <h3 className="text-sm font-bold text-[#082D2B]">Registered Accounts ({filtered.length})</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-[#EEF2F1] text-[#64748B] uppercase">
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Role Assignment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F4]">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F8FAF9]">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[#082D2B]">{u.firstName} {u.lastName}</p>
                      <p className="text-[11px] text-[#64748B]">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[#64748B]">{u.phoneNumber || '—'}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={u.role || 'USER'}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="quelo-input !w-auto !py-1.5 text-xs font-semibold"
                      >
                        <option value="USER">USER</option>
                        <option value="OPERATOR">OPERATOR</option>
                        <option value="INSTITUTION_ADMIN">INSTITUTION_ADMIN</option>
                        <option value="PLATFORM_ADMIN">PLATFORM_ADMIN</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PlatformLayout>
  );
};

export default PlatformUsers;
