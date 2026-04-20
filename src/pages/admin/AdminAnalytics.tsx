import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Users, DollarSign, Trophy, Heart } from 'lucide-react';

export default function AdminAnalytics() {
  const [stats, setStats] = useState({
    activeUsers: 0,
    monthlyRevenue: 0,
    totalCharity: 0,
    nextPool: 0
  });

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    // Basic analytics logic
    const { data: users } = await supabase.from('profiles').select('charity_contribution_percentage').eq('subscription_status', 'active');
    
    if (users) {
      const activeCount = users.length;
      // Assuming £10 per user
      const revenue = activeCount * 10;
      
      let charitySum = 0;
      users.forEach(u => {
        charitySum += 10 * ((u.charity_contribution_percentage || 10) / 100);
      });

      const nextPool = revenue - charitySum;

      setStats({
        activeUsers: activeCount,
        monthlyRevenue: revenue,
        totalCharity: charitySum,
        nextPool: nextPool
      });
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-display font-bold">Platform Analytics</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-gold-500/30 bg-charcoal-900/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-charcoal-400">Active Subscribers</p>
                <p className="text-3xl font-bold font-display mt-2">{stats.activeUsers}</p>
              </div>
              <div className="h-12 w-12 bg-gold-500/10 rounded-full flex items-center justify-center">
                <Users className="h-6 w-6 text-gold-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gold-500/30 bg-charcoal-900/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-charcoal-400">Est. Monthly Revenue</p>
                <p className="text-3xl font-bold font-display mt-2">£{stats.monthlyRevenue.toFixed(2)}</p>
              </div>
              <div className="h-12 w-12 bg-gold-500/10 rounded-full flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-gold-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gold-500/30 bg-charcoal-900/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-charcoal-400">Total Charity Impact (Month)</p>
                <p className="text-3xl font-bold font-display mt-2 text-emerald-400">£{stats.totalCharity.toFixed(2)}</p>
              </div>
              <div className="h-12 w-12 bg-emerald-500/10 rounded-full flex items-center justify-center">
                <Heart className="h-6 w-6 text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gold-500/30 bg-charcoal-900/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-charcoal-400">Next Prize Pool</p>
                <p className="text-3xl font-bold font-display mt-2 text-gold-400">£{stats.nextPool.toFixed(2)}</p>
              </div>
              <div className="h-12 w-12 bg-gold-500/10 rounded-full flex items-center justify-center">
                <Trophy className="h-6 w-6 text-gold-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
