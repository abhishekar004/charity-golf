import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { X, Edit2, Trash2 } from 'lucide-react';

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active'>('all');
  
  // Modal State
  const [editingUser, setEditingUser] = useState<any>(null);
  const [userScores, setUserScores] = useState<any[]>([]);
  const [editForm, setEditForm] = useState({ full_name: '', email: '' });

  useEffect(() => {
    fetchUsers();
  }, [filter]);

  const fetchUsers = async () => {
    setLoading(true);
    let query = supabase.from('profiles').select('*').order('created_at', { ascending: false });
    
    if (filter === 'active') {
      query = query.eq('subscription_status', 'active');
    }

    const { data } = await query;
    setUsers(data || []);
    setLoading(false);
  };

  const openManageModal = async (user: any) => {
    setEditingUser(user);
    setEditForm({ full_name: user.full_name || '', email: user.email || '' });
    const { data } = await supabase.from('golf_scores').select('*').eq('user_id', user.id).order('score_date', { ascending: false });
    setUserScores(data || []);
  };

  const saveProfile = async () => {
    if (!editingUser) return;
    await supabase.from('profiles').update({
      full_name: editForm.full_name,
      email: editForm.email
    }).eq('id', editingUser.id);
    setEditingUser(null);
    fetchUsers();
  };

  const deleteScore = async (id: string) => {
    await supabase.from('golf_scores').delete().eq('id', id);
    openManageModal(editingUser); // Refresh scores
  };

  const toggleAdmin = async (id: string, currentStatus: boolean) => {
    await supabase.from('profiles').update({ is_admin: !currentStatus }).eq('id', id);
    fetchUsers();
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-display font-bold">User Management</h1>
        <div className="space-x-2">
          <Button variant={filter === 'all' ? 'gold' : 'outline'} size="sm" onClick={() => setFilter('all')}>All Users</Button>
          <Button variant={filter === 'active' ? 'gold' : 'outline'} size="sm" onClick={() => setFilter('active')}>Active Subscribers</Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-charcoal-900 text-charcoal-400 text-xs uppercase">
                <tr>
                  <th className="p-4 rounded-tl-lg">User</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Plan</th>
                  <th className="p-4">Role</th>
                  <th className="p-4 rounded-tr-lg text-right text-transparent">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-800">
                {loading ? (
                  <tr><td colSpan={6} className="p-8 text-center text-charcoal-400">Loading...</td></tr>
                ) : users.map(u => (
                  <tr key={u.id} className="hover:bg-charcoal-900/50 transition-colors">
                    <td className="p-4 font-medium">{u.full_name || 'Anonymous'}</td>
                    <td className="p-4 text-charcoal-300">{u.email}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 text-xs font-bold rounded ${u.subscription_status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-charcoal-800 text-charcoal-400'}`}>
                        {u.subscription_status?.toUpperCase() || 'INACTIVE'}
                      </span>
                    </td>
                    <td className="p-4 capitalize text-charcoal-300">{u.subscription_plan || '-'}</td>
                    <td className="p-4">
                      {u.is_admin ? <span className="text-gold-400 font-medium">Admin</span> : <span className="text-charcoal-400">User</span>}
                    </td>
                    <td className="p-4 text-right flex justify-end gap-2">
                       <Button variant="outline" size="sm" onClick={() => openManageModal(u)}>Manage</Button>
                      <Button variant="ghost" size="sm" onClick={() => toggleAdmin(u.id, u.is_admin)}>
                        {u.is_admin ? 'Revoke Admin' : 'Make Admin'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Management Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-950/80 backdrop-blur-sm">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border-charcoal-800">
            <CardHeader className="flex flex-row items-center justify-between border-b border-charcoal-800 pb-4">
              <CardTitle>Manage User: {editingUser.full_name}</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setEditingUser(null)}><X className="w-5 h-5"/></Button>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Profile section */}
              <section className="space-y-4">
                <h3 className="text-lg font-bold flex items-center gap-2"><Edit2 className="w-4 h-4 text-gold-400"/> Edit Profile</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-charcoal-400 block mb-1">Full Name</label>
                    <Input value={editForm.full_name} onChange={e => setEditForm({...editForm, full_name: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-xs text-charcoal-400 block mb-1">Email</label>
                    <Input value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} />
                  </div>
                </div>
                <Button variant="gold" size="sm" onClick={saveProfile}>Save Profile Changes</Button>
              </section>

              {/* Scores section */}
              <section className="space-y-4 pt-8 border-t border-charcoal-800">
                <h3 className="text-lg font-bold flex items-center gap-2 font-display text-charcoal-100">Audit Golf Scores</h3>
                <div className="space-y-2">
                  {userScores.length === 0 ? (
                    <p className="text-charcoal-500 text-sm">No scores submitted by this user.</p>
                  ) : userScores.map(s => (
                    <div key={s.id} className="flex justify-between items-center p-3 rounded bg-charcoal-900 border border-charcoal-800 group">
                      <div className="flex items-center gap-6">
                        <span className="font-bold text-gold-400 w-12">{s.score} pts</span>
                        <span className="text-charcoal-400 text-sm">{new Date(s.score_date).toLocaleDateString()}</span>
                      </div>
                      <Button variant="ghost" size="sm" className="text-red-400 hover:bg-red-950/30 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteScore(s.id)}>
                        <Trash2 className="w-4 h-4"/>
                      </Button>
                    </div>
                  ))}
                </div>
              </section>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
