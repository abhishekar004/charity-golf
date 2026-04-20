import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { runRandomDraw, runAlgorithmicDraw, calculateMatches } from '../../lib/drawEngine';

export default function AdminDraw() {
  const [logic, setLogic] = useState<'random' | 'algorithmic'>('random');
  const [simulating, setSimulating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleSimulate = async () => {
    setSimulating(true);
    // 1. Fetch all eligible subscribers
    const { data: users } = await supabase.from('profiles').select('id, charity_contribution_percentage').eq('subscription_status', 'active');
    
    // 2. Fetch all scores for these users
    if (!users || users.length === 0) {
      alert("No active subscribers");
      setSimulating(false);
      return;
    }
    
    // 3. Fetch previous draw to check for rollover
    const { data: lastDraws } = await supabase
        .from('draws')
        .select('*')
        .order('published_at', { ascending: false })
        .limit(1);
    
    let carriedOver = 0;
    if (lastDraws && lastDraws.length > 0 && lastDraws[0].jackpot_carried_over) {
        carriedOver = lastDraws[0].pool_5match;
    }

    const userIds = users.map(u => u.id);
    const { data: scores } = await supabase.from('golf_scores').select('user_id, score').in('user_id', userIds);
    
    // Get all numbers
    const allScores = scores?.map(s => s.score) || [];
    if (allScores.length < 5) {
        alert("Not enough scores to run draw.");
        setSimulating(false);
        return;
    }

    // Run engine
    const drawn = logic === 'random' ? runRandomDraw(allScores) : runAlgorithmicDraw(allScores);
    
    // Group user scores snapshots
    const userSnapshots = userIds.map(uid => {
      return {
        uid,
        snapshot: scores?.filter(s => s.user_id === uid).map(s => s.score) || []
      }
    });

    // Calculate winners
    const winners = userSnapshots.map(u => ({
      ...u,
      matches: calculateMatches(u.snapshot, drawn)
    })).filter(u => u.matches >= 3);

    const match5 = winners.filter(w => w.matches === 5).length;
    const match4 = winners.filter(w => w.matches === 4).length;
    const match3 = winners.filter(w => w.matches === 3).length;

    // Calculate total revenue
    const totalRev = users.length * 10; 
    let avgContribution = 0.1;
    if (users.length > 0) {
      const sum = users.reduce((a, b) => a + (b.charity_contribution_percentage || 10), 0);
      avgContribution = (sum / users.length) / 100;
    }

    const netPrizePool = totalRev * (1 - avgContribution);
    
    // STRICT PRD Pool Distro: 5-match=40%, 4-match=35%, 3-match=25%
    const pool5 = (netPrizePool * 0.40) + carriedOver;
    const pool4 = netPrizePool * 0.35;
    const pool3 = netPrizePool * 0.25;

    setResults({
      drawn, match5, match4, match3, winners,
      pools: { total: netPrizePool, p5: pool5, p4: pool4, p3: pool3, carriedOver }
    });
    setSimulating(false);
  };

  const handlePublish = async () => {
    if (!results) return;
    setPublishing(true);
    const drawMonth = new Date().toISOString().split('T')[0];

    const { data: drawData, error } = await supabase.from('draws').insert({
      draw_month: drawMonth,
      draw_type: logic,
      status: 'published',
      drawn_numbers: results.drawn,
      prize_pool_total: results.pools.total,
      pool_5match: results.pools.p5,
      pool_4match: results.pools.p4,
      pool_3match: results.pools.p3,
      jackpot_carried_over: results.match5 === 0,
      published_at: new Date().toISOString()
    }).select().single();

    if (error) {
      console.error(error);
      setPublishing(false);
      return;
    }

    const { data: users } = await supabase.from('profiles').select('id, email, full_name').eq('subscription_status', 'active');
    const { data: scores } = await supabase.from('golf_scores').select('user_id, score');

    const entries = (users || []).map(u => {
      const snapshot = scores?.filter(s => s.user_id === u.id).map(s => s.score) || [];
      const matches = calculateMatches(snapshot, results.drawn);
      let prize = 0;
      if (matches === 5 && results.match5 > 0) prize = results.pools.p5 / results.match5;
      else if (matches === 4 && results.match4 > 0) prize = results.pools.p4 / results.match4;
      else if (matches === 3 && results.match3 > 0) prize = results.pools.p3 / results.match3;

      return {
        draw_id: drawData.id,
        user_id: u.id,
        scores_snapshot: snapshot,
        matched_count: matches,
        is_winner: matches >= 3,
        prize_amount: prize,
        verification_status: matches >= 3 ? 'pending' : null,
        payout_status: matches >= 3 ? 'pending' : null
      };
    });

    await supabase.from('draw_entries').insert(entries);
    
    // Trigger Resend Edge Function
    fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/notify-winners`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draw_id: drawData.id })
    }).catch(console.error);

    alert("Draw Published & Notifications Sent Successfully!");
    setResults(null);
    setPublishing(false);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <h1 className="text-3xl font-display font-bold">Draw Manager</h1>
      <Card>
        <CardHeader>
          <CardTitle>Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex gap-4">
            <Button variant={logic === 'random' ? 'gold' : 'outline'} onClick={() => setLogic('random')}>Strict Random</Button>
            <Button variant={logic === 'algorithmic' ? 'gold' : 'outline'} onClick={() => setLogic('algorithmic')}>Algorithmic (Frequency Weighted)</Button>
          </div>
          <Button onClick={handleSimulate} disabled={simulating}>{simulating ? 'Simulating...' : 'Run Simulation'}</Button>
        </CardContent>
      </Card>
      {results && (
        <Card className="border-gold-500">
          <CardHeader>
            <CardTitle>Simulation Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="text-sm text-charcoal-400 mb-2">Drawn Numbers</p>
              <div className="flex gap-2">
                {results.drawn.map((n: number, i: number) => (
                  <div key={i} className="w-10 h-10 rounded-full bg-charcoal-800 flex justify-center items-center font-bold text-gold-400">{n}</div>
                ))}
              </div>
            </div>
            {results.pools.carriedOver > 0 && (
                <div className="p-3 bg-gold-950/20 border border-gold-500/30 rounded text-gold-400 text-sm font-bold">
                    Jackpot Rollover Activated: £{results.pools.carriedOver.toFixed(2)} added to Match-5 Pool!
                </div>
            )}
            <div className="grid grid-cols-4 gap-4 text-center">
               <div className="bg-charcoal-900 p-4 rounded"><p>Total Pool</p><p className="font-bold text-lg text-gold-400">£{(results.pools.total + results.pools.carriedOver).toFixed(2)}</p></div>
               <div className="bg-charcoal-900 p-4 rounded"><p>Match 5 (£{results.pools.p5.toFixed(2)})</p><p className="font-bold text-lg">{results.match5} Winners</p></div>
               <div className="bg-charcoal-900 p-4 rounded"><p>Match 4 (£{results.pools.p4.toFixed(2)})</p><p className="font-bold text-lg">{results.match4} Winners</p></div>
               <div className="bg-charcoal-900 p-4 rounded"><p>Match 3 (£{results.pools.p3.toFixed(2)})</p><p className="font-bold text-lg">{results.match3} Winners</p></div>
            </div>
            <Button variant="gold" className="w-full" onClick={handlePublish} disabled={publishing}>
              {publishing ? 'Publishing...' : 'Publish Draw & Notify Winners'}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
