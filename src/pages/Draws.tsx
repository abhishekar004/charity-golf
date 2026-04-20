import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../lib/currency';

export default function Draws() {
  const [draws, setDraws] = useState<any[]>([]);
  const { user } = useAuth();
  const [userEntries, setUserEntries] = useState<any[]>([]);
  const [uploading, setUploading] = useState<string | null>(null);

  useEffect(() => {
    fetchDraws();
  }, [user]);

  const fetchDraws = () => {
    supabase.from('draws').select('*').eq('status', 'published').order('created_at', { ascending: false }).then(({ data }) => setDraws(data || []));
    if (user) {
      supabase.from('draw_entries').select('*').eq('user_id', user.id).then(({ data }) => setUserEntries(data || []));
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, entryId: string) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    setUploading(entryId);
    
    // Upload standard path
    const fileExt = file.name.split('.').pop();
    const filePath = `${user.id}/${entryId}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('proofs')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      alert("Upload failed: " + uploadError.message);
      setUploading(null);
      return;
    }

    const { data: { publicUrl } } = supabase.storage.from('proofs').getPublicUrl(filePath);

    await supabase.from('draw_entries').update({ proof_url: publicUrl }).eq('id', entryId);
    
    setUploading(null);
    fetchDraws();
  };

  return (
    <div className="container mx-auto p-4 py-12 space-y-8">
      <h1 className="text-4xl font-display font-bold text-center">Past Draws & Winners</h1>
      
      <div className="space-y-6 max-w-4xl mx-auto">
        {draws.map(draw => {
          const entry = userEntries.find(e => e.draw_id === draw.id);
          const isWinner = entry?.is_winner;
          
          return (
            <Card key={draw.id} className={isWinner ? 'border-gold-500 shadow-[0_0_20px_rgba(197,149,32,0.15)] bg-gold-950/10' : ''}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle>{new Date(draw.draw_month).toLocaleString('default', { month: 'long', year: 'numeric' })} Draw</CardTitle>
                <div className="text-right">
                  <p className="text-sm text-charcoal-400">Total Prize Pool</p>
                  <p className="text-xl font-bold text-gold-400">£{draw.prize_pool_total}</p>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col items-center p-6 bg-charcoal-900 rounded-lg">
                  <p className="text-sm text-charcoal-400 mb-2">Winning Numbers</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    {draw.drawn_numbers.map((n: number, i: number) => (
                      <div key={i} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-charcoal-800 border border-gold-500/50 flex items-center justify-center font-bold text-lg md:text-xl shadow-inner text-gold-200">
                        {n}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                  <div className="p-4 bg-charcoal-900/50 rounded-lg border border-charcoal-800">
                    <p className="text-charcoal-400 text-sm">Match 5</p>
                    <p className="font-bold text-lg text-white">{formatCurrency(draw.pool_5match)}</p>
                    {draw.jackpot_carried_over && <span className="text-xs text-gold-500 font-bold">Rolled Over!</span>}
                  </div>
                  <div className="p-4 bg-charcoal-900/50 rounded-lg border border-charcoal-800">
                    <p className="text-charcoal-400 text-sm">Match 4</p>
                    <p className="font-bold text-lg text-white">{formatCurrency(draw.pool_4match)}</p>
                  </div>
                  <div className="p-4 bg-charcoal-900/50 rounded-lg border border-charcoal-800">
                    <p className="text-charcoal-400 text-sm">Match 3</p>
                    <p className="font-bold text-lg text-white">{formatCurrency(draw.pool_3match)}</p>
                  </div>
                </div>

                {entry && (
                  <div className="mt-4 p-4 rounded bg-charcoal-950 border border-charcoal-800 flex justify-between items-center flex-wrap gap-4">
                    <div>
                      <p className="text-sm font-medium">Your Snapshot: <span className="text-charcoal-300 tracking-widest">{entry.scores_snapshot.join(', ')}</span></p>
                      <p className="text-sm text-charcoal-400">Matches: {entry.matched_count}</p>
                    </div>
                    {isWinner && (
                      <div className="text-right">
                        <span className="bg-gold-500 text-charcoal-950 text-xs font-bold px-2 py-1 rounded">WINNER</span>
                        <p className="font-bold mt-1 text-emerald-400">£{entry.prize_amount}</p>
                      </div>
                    )}
                    
                    {/* Proof Upload Logic */}
                    {isWinner && !entry.proof_url && (
                        <div className="w-full pt-4 border-t border-charcoal-800 flex items-center justify-between">
                           <span className="text-sm text-yellow-500 font-medium">Verification Required: Upload your official golf score proof to claim payout.</span>
                           <label className="cursor-pointer bg-charcoal-800 hover:bg-charcoal-700 text-sm px-4 py-2 rounded font-medium transition-colors">
                              {uploading === entry.id ? 'Uploading...' : 'Upload Proof'}
                              <input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => handleFileUpload(e, entry.id)} disabled={uploading === entry.id} />
                           </label>
                        </div>
                    )}
                    
                    {isWinner && entry.proof_url && (
                        <div className="w-full pt-4 border-t border-charcoal-800 flex items-center justify-between">
                            <span className="text-sm text-charcoal-400 tracking-wide">
                                Status: 
                                {entry.verification_status === 'approved' && <span className="text-emerald-400 ml-2 font-bold">Approved</span>}
                                {entry.verification_status === 'pending' && <span className="text-yellow-400 ml-2 font-bold">Under Review</span>}
                                {entry.verification_status === 'rejected' && <span className="text-red-400 ml-2 font-bold">Rejected (Contact Support)</span>}
                            </span>
                            {entry.payout_status === 'paid' && <span className="text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded text-sm font-bold">PAID OUT</span>}
                        </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
        {draws.length === 0 && <p className="text-center text-charcoal-400">No draws have been published yet.</p>}
      </div>
    </div>
  );
}
