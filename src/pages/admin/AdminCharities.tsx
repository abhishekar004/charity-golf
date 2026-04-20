import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export default function AdminCharities() {
  const [charities, setCharities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', description: '', website_url: '' });

  useEffect(() => {
    fetchCharities();
  }, []);

  const fetchCharities = async () => {
    setLoading(true);
    const { data } = await supabase.from('charities').select('*').order('name');
    setCharities(data || []);
    setLoading(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from('charities').insert([formData]);
    setFormData({ name: '', description: '', website_url: '' });
    fetchCharities();
  };

  const toggleFeatured = async (id: string, current: boolean) => {
    await supabase.from('charities').update({ is_featured: !current }).eq('id', id);
    fetchCharities();
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-display font-bold">Charities Manager</h1>

      <Card>
        <CardHeader>
          <CardTitle>Add New Charity</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4 max-w-lg">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full rounded-md border-charcoal-700 bg-charcoal-900 px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full rounded-md border-charcoal-700 bg-charcoal-900 px-3 py-2 text-white h-24" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Website URL</label>
              <input required type="url" value={formData.website_url} onChange={e => setFormData({...formData, website_url: e.target.value})} className="w-full rounded-md border-charcoal-700 bg-charcoal-900 px-3 py-2 text-white" />
            </div>
            <Button variant="gold" type="submit">Create Charity</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-charcoal-900 text-charcoal-400 text-xs uppercase">
                <tr>
                  <th className="p-4 rounded-tl-lg">Name</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Featured</th>
                  <th className="p-4 rounded-tr-lg text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-800">
                {loading ? (
                  <tr><td colSpan={4} className="p-8 text-center text-charcoal-400">Loading...</td></tr>
                ) : charities.map(c => (
                  <tr key={c.id} className="hover:bg-charcoal-900/50 transition-colors">
                    <td className="p-4 font-medium">{c.name}</td>
                    <td className="p-4 text-sm text-charcoal-400 max-w-md truncate">{c.description}</td>
                    <td className="p-4">
                      {c.is_featured ? <span className="text-gold-400 font-bold">Yes</span> : 'No'}
                    </td>
                    <td className="p-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => toggleFeatured(c.id, c.is_featured)}>
                        {c.is_featured ? 'Remove Featured' : 'Make Featured'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
