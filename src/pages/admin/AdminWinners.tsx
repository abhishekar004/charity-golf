import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export default function AdminWinners() {
  const [winners, setWinners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWinners();
  }, []);

  const fetchWinners = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('draw_entries')
      .select('*, profiles(full_name, email), draws(draw_month)')
      .eq('is_winner', true)
      .order('draw_id', { ascending: false });
    
    setWinners(data || []);
    setLoading(false);
  };

  const updateStatus = async (id: string, field: 'verification_status' | 'payout_status', value: string) => {
    await supabase.from('draw_entries').update({ [field]: value }).eq('id', id);
    fetchWinners();
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-display font-bold">Winner Verification & Payouts</h1>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-charcoal-900 text-charcoal-400 text-xs uppercase">
                <tr>
                  <th className="p-4 rounded-tl-lg">Draw</th>
                  <th className="p-4">Winner</th>
                  <th className="p-4">Matches</th>
                  <th className="p-4">Prize</th>
                  <th className="p-4">Proof</th>
                  <th className="p-4">Verification</th>
                  <th className="p-4 rounded-tr-lg">Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-800">
                {loading ? (
                  <tr><td colSpan={7} className="p-8 text-center text-charcoal-400">Loading...</td></tr>
                ) : winners.length === 0 ? (
                  <tr><td colSpan={7} className="p-8 text-center text-charcoal-400">No winners found.</td></tr>
                ) : winners.map(w => (
                  <tr key={w.id} className="hover:bg-charcoal-900/50 transition-colors">
                    <td className="p-4 font-medium text-charcoal-300">{w.draws?.draw_month}</td>
                    <td className="p-4">
                      <div className="font-medium">{w.profiles?.full_name || 'Anonymous'}</div>
                      <div className="text-xs text-charcoal-400">{w.profiles?.email}</div>
                    </td>
                    <td className="p-4 font-bold text-gold-400">{w.matched_count}</td>
                    <td className="p-4 font-medium">£{w.prize_amount?.toFixed(2)}</td>
                    <td className="p-4">
                      {w.proof_url ? (
                        <a href={w.proof_url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline text-sm">View Proof</a>
                      ) : (
                         <span className="text-charcoal-500 text-sm">Awaiting Upload</span>
                      )}
                    </td>
                    <td className="p-4">
                      {w.verification_status === 'approved' ? (
                        <span className="text-emerald-400 font-bold text-sm">Approved</span>
                      ) : w.verification_status === 'rejected' ? (
                        <span className="text-red-400 font-bold text-sm">Rejected</span>
                      ) : (
                        <div className="flex flex-col space-y-1">
                           <span className="text-yellow-400 text-xs mb-1">Pending</span>
                           <div className="flex space-x-1">
                             <Button variant="outline" size="sm" className="h-6 text-xs px-2" disabled={!w.proof_url} onClick={() => updateStatus(w.id, 'verification_status', 'approved')}>Approve</Button>
                             <Button variant="outline" size="sm" className="h-6 text-xs px-2" disabled={!w.proof_url} onClick={() => updateStatus(w.id, 'verification_status', 'rejected')}>Reject</Button>
                           </div>
                        </div>
                      )}
                    </td>
                     <td className="p-4">
                      {w.payout_status === 'paid' ? (
                        <span className="text-emerald-400 font-bold text-sm">Paid</span>
                      ) : (
                         <div className="flex flex-col space-y-1">
                           <span className="text-yellow-400 text-xs mb-1">Pending</span>
                           <Button 
                             variant="gold" 
                             size="sm" 
                             className="h-6 text-xs px-2" 
                             disabled={w.verification_status !== 'approved'} 
                             onClick={() => updateStatus(w.id, 'payout_status', 'paid')}
                           >
                             Mark Paid
                           </Button>
                        </div>
                      )}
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
