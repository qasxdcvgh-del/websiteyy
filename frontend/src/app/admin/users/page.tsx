'use client';
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { ShieldCheck, UserX, UserMinus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import api from '@/lib/axios';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users?page=1&limit=100');
      if (res.success) {
        setUsers(res.data.users);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (id: string, newRole: string) => {
    try {
      const res = await api.patch(`/admin/users/${id}`, { role: newRole });
      if (res.success) {
        toast.success(`Role updated successfully`);
        fetchUsers();
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to update role');
    }
  };

  const handleApproveTeacher = async (id: string) => {
    try {
      const res = await api.patch(`/admin/teacher/${id}/approve`);
      if (res.success) {
        toast.success(`Teacher approved`);
        fetchUsers();
      }
    } catch (err: any) {
      toast.error(err.message || 'Approval failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      const res = await api.delete(`/admin/users/${id}`);
      if (res.success) {
        toast.success(`User deleted`);
        fetchUsers();
      }
    } catch (err: any) {
      toast.error(err.message || 'Deletion failed');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manage Users</h1>
        <p className="text-slate-500 mt-1">Change roles, approve teachers, and remove users.</p>
      </div>

      <Card className="p-0 overflow-hidden border-slate-200">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Username</th>
                <th className="px-6 py-4 font-medium">Role</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}><td colSpan={5} className="p-4"><Skeleton className="h-8 w-full" /></td></tr>
                ))
              ) : users.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-500">No users found.</td></tr>
              ) : (
                users.map(user => (
                  <tr key={user._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                          {user.fullName?.charAt(0)}
                        </div>
                        {user.fullName}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{user.username}</td>
                    <td className="px-6 py-4">
                      {user.role === 'Admin' ? (
                        <span className="bg-slate-900 text-white px-2 py-0.5 rounded text-xs">Admin</span>
                      ) : (
                        <select 
                          className="border rounded px-2 py-1 bg-white text-xs"
                          value={user.role}
                          onChange={(e) => handleRoleChange(user._id, e.target.value)}
                        >
                          <option value="Student">Student</option>
                          <option value="Teacher">Teacher</option>
                        </select>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {user.role === 'Teacher' && !user.isApproved ? (
                        <button 
                          onClick={() => handleApproveTeacher(user._id)}
                          className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 hover:bg-amber-100 px-2.5 py-1 rounded-full font-medium transition-colors"
                        >
                          <ShieldCheck className="w-3 h-3" /> Approve Now
                        </button>
                      ) : (
                        <span className="text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full font-medium border border-emerald-100">Active</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {user.role !== 'Admin' && (
                        <button onClick={() => handleDelete(user._id)} className="text-slate-400 hover:text-red-600 transition-colors p-1" title="Delete User">
                          <UserX className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
