import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../lib/currency';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [scores, setScores] = useState<any[]>([]);
  const [newScore, setNewScore] = useState<number | ''>('');
  const [scoreDate, setScoreDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [winnings, setWinnings] = useState<number>(0);
  const [impact, setImpact] = useState<number>(0);
  const [participationCount, setParticipationCount] = useState<number>(0);
  const [charityName, setCharityName] = useState<string>('Your Selected Charity');

  useEffect(() => {
    fetchScores();
    fetchStats();
  }, [user, profile]);

  const fetchStats = async () => {
    if (!user) return;
    
    // Fetch total winnings and participation
    const { data: entries } = await supabase
      .from('draw_entries')
      .select('prize_amount, payout_status, draw_id')
      .eq('user_id', user.id);
    
    if (entries) {
      const wins = entries.filter(e => e.prize_amount > 0);
      setWinnings(wins.reduce((acc, curr) => acc + (curr.prize_amount || 0), 0));
      setParticipationCount(entries.length);
    }

    // Fetch charity name
    if (profile?.charity_id) {
      const { data: c } = await supabase.from('charities').select('name').eq('id', profile.charity_id).single();
      if (c) setCharityName(c.name);
    }

    // Mock Impact calculation
    const contrib = profile?.charity_contribution_percentage || 10;
    setImpact((10 * 2) * (contrib / 100));
  };

  const fetchScores = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('golf_scores')
      .select('*')
      .eq('user_id', user.id)
      .order('score_date', { ascending: false });
    if (data) setScores(data);
  };

  const handleScoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || newScore === '') return;
    setLoading(true);
    setError('');

    // Client side validation
    const numScore = Number(newScore);
    if (numScore < 1 || numScore > 45) {
      setError('Score must be between 1 and 45.');
      setLoading(false);
      return;
    }
    
    const selectedDate = new Date(scoreDate);
    const today = new Date();
    if (selectedDate > today) {
      setError('Date cannot be in the future.');
      setLoading(false);
      return;
    }

    if (scores.some(s => s.score_date === scoreDate)) {
      setError('You already have a score submitted for this date.');
      setLoading(false);
      return;
    }

    const { error: insertError } = await supabase.from('golf_scores').insert({
      user_id: user.id,
      score: numScore,
      score_date: scoreDate
    });

    if (insertError) {
      setError(insertError.message);
    } else {
      setNewScore('');
      fetchScores();
    }
    setLoading(false);
  };

  const handleDeleteScore = async (id: string) => {
    await supabase.from('golf_scores').delete().eq('id', id);
    fetchScores();
  };

  if (!profile || profile.subscription_status !== 'active') {
    return (
      <div className="container mx-auto p-4 py-16 flex justify-center text-center">
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle>Subscription Required</CardTitle>
            <CardDescription>You need an active subscription to access the dashboard and enter the draws.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/subscribe">
              <Button variant="gold" className="w-full">Activate Subscription</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 py-12 space-y-8">
      <h1 className="text-4xl font-display font-bold">Welcome back, {profile.full_name?.split(' ')[0]}!</h1>
      
      <div className="grid md:grid-cols-3 gap-8">
        
        {/* Subscription Info */}
        <Card>
          <CardHeader>
            <CardTitle>Subscription Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-charcoal-400">Plan</span>
              <span className="capitalize font-medium">{profile.subscription_plan}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal-400">Status</span>
              <span className="text-emerald-400 font-medium">Active</span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal-400">Renews</span>
              <span>{new Date(profile.subscription_renewal_date).toLocaleDateString()}</span>
            </div>
            <div className="pt-4 border-t border-charcoal-800">
              <Button variant="outline" className="w-full">Manage Subscription</Button>
            </div>
          </CardContent>
        </Card>

        {/* Impact Card */}
        <Card className="border-emerald-500/30">
          <CardHeader>
            <CardTitle>Charitable Impact</CardTitle>
            <CardDescription>Supporting <strong>{charityName}</strong></CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col justify-center h-32">
             <div className="text-4xl font-bold font-display text-emerald-400">{formatCurrency(impact)}</div>
             <p className="text-sm text-charcoal-400 mt-2">from {profile.charity_contribution_percentage}% of your subscription</p>
          </CardContent>
        </Card>

        {/* Participation Card */}
        <Card className="border-blue-500/30">
          <CardHeader>
            <CardTitle>Participation Summary</CardTitle>
            <CardDescription>Your draw history</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col justify-center h-32">
             <div className="text-4xl font-bold font-display text-blue-400">{participationCount}</div>
             <p className="text-sm text-charcoal-400 mt-2">Months entered into draws</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        
        {/* Winnings Card */}
        <Card className="border-gold-500/30">
          <CardHeader>
            <CardTitle>Total Winnings</CardTitle>
            <CardDescription>Reward history</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col justify-center h-24">
             <div className="text-2xl font-bold font-display text-gold-400">{formatCurrency(winnings)}</div>
             <Link to="/draws" className="text-xs text-blue-400 hover:underline mt-1">View Draw History</Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        
        {/* Enter Score */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Enter Golf Score</CardTitle>
            <CardDescription>Submit your latest Stableford score. Top 5 most recent rounds are retained.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleScoreSubmit} className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="w-full">
                <label className="text-xs text-charcoal-400 mb-1 block">Score (1-45)</label>
                <Input 
                  type="number" 
                  min="1" max="45" required 
                  value={newScore} onChange={(e) => setNewScore(Number(e.target.value) || '')} 
                />
              </div>
              <div className="w-full">
                <label className="text-xs text-charcoal-400 mb-1 block">Date</label>
                <Input 
                  type="date" required 
                  max={new Date().toISOString().split('T')[0]}
                  value={scoreDate} onChange={(e) => setScoreDate(e.target.value)} 
                />
              </div>
              <Button type="submit" variant="gold" disabled={loading} className="w-full sm:w-auto">
                {loading ? 'Adding...' : 'Submit Score'}
              </Button>
            </form>
            {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
            
            <div className="mt-8 space-y-3">
              <h3 className="text-sm font-medium text-charcoal-200">Your Last 5 Scores</h3>
              {scores.length === 0 ? (
                <p className="text-charcoal-500 text-sm">No scores submitted yet.</p>
              ) : (
                <div className="space-y-2">
                  {scores.map(s => (
                    <div key={s.id} className="flex justify-between items-center p-3 rounded-lg bg-charcoal-900 border border-charcoal-800">
                      <div>
                        <span className="font-bold text-gold-400">{s.score} pts</span>
                        <span className="text-charcoal-400 text-sm ml-4">{new Date(s.score_date).toLocaleDateString()}</span>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteScore(s.id)} className="text-red-400 hover:text-red-300 hover:bg-red-950/30">Delete</Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
