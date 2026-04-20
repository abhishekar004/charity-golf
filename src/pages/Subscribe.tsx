import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { formatCurrency } from '../lib/currency';

// Razorpay types
declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function Subscribe() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [charities, setCharities] = useState<any[]>([]);
  const [selectedCharity, setSelectedCharity] = useState<string>('');
  const [contribution, setContribution] = useState<number>(10);
  const [plan, setPlan] = useState<'monthly' | 'yearly'>('monthly');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.from('charities').select('*').then(({ data }) => {
      if (data) {
        setCharities(data);
        if (data.length > 0) setSelectedCharity(data[0].id);
      }
    });
  }, []);

  const handleSubscribe = async () => {
    if (!selectedCharity) return;
    setLoading(true);
    
    try {
      // 1. Save profile intent
      await supabase.from('profiles').update({
        charity_id: selectedCharity,
        charity_contribution_percentage: contribution,
        subscription_plan: plan
      }).eq('id', user?.id);

      // 2. Dummy amount calculations (GBP in pence)
      const amount = plan === 'monthly' ? 1000 : 10000;

      // Invoke Razorpay Checkout directly using test keys 
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: amount, 
        currency: "GBP",
        name: "Charity Golf",
        description: `${plan === 'monthly' ? 'Monthly' : 'Yearly'} Platform Subscription`,
        handler: async function (response: any) {
          // Success Callback
          await supabase.from('profiles').update({
            subscription_status: 'active',
            subscription_renewal_date: new Date(Date.now() + (plan === 'monthly' ? 30 : 365) * 24*60*60*1000).toISOString(),
            razorpay_subscription_id: response.razorpay_payment_id || 'test_sub_123'
          }).eq('id', user?.id);
          
          await supabase.from('subscription_transactions').insert({
            user_id: user?.id,
            amount: amount / 100,
            plan: plan,
            razorpay_payment_id: response.razorpay_payment_id || 'test_pay_123',
            charity_contribution: (amount / 100) * (contribution / 100),
            prize_pool_contribution: (amount / 100) * (1 - (contribution / 100))
          });
          
          navigate('/dashboard');
        },
        prefill: {
          email: user?.email,
        },
        theme: {
          color: "#c59520"
        }
      };
      
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response: any){
        alert(response.error.description);
      });
      rzp.open();

    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4">
      <h1 className="text-4xl font-display font-bold text-center mb-8">Choose Your Impact</h1>
      
      <div className="grid md:grid-cols-2 gap-8">
        {/* Plan Selection */}
        <div className="space-y-6">
          <Card className={`cursor-pointer transition-all ${plan === 'monthly' ? 'border-gold-500 shadow-[0_0_15px_rgba(197,149,32,0.2)]' : ''}`} onClick={() => setPlan('monthly')}>
            <CardContent className="p-6 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">Monthly Plan</h3>
                <p className="text-charcoal-400">Cancel anytime</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-gold-400">{formatCurrency(10)}</span><span className="text-charcoal-400">/mo</span>
              </div>
            </CardContent>
          </Card>
          
          <Card className={`cursor-pointer transition-all ${plan === 'yearly' ? 'border-gold-500 shadow-[0_0_15px_rgba(197,149,32,0.2)]' : ''}`} onClick={() => setPlan('yearly')}>
            <CardContent className="p-6 flex justify-between items-center relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-gold-500 text-charcoal-950 text-xs font-bold px-3 py-1 rounded-bl-lg">Save 16%</div>
              <div>
                <h3 className="text-xl font-bold">Yearly Plan</h3>
                <p className="text-charcoal-400">Billed annually</p>
              </div>
              <div className="text-right mt-4 md:mt-0">
                <span className="text-2xl font-bold text-gold-400">{formatCurrency(100)}</span><span className="text-charcoal-400">/yr</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charity Selection */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Select a Charity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <select 
                className="w-full bg-charcoal-900 border border-charcoal-700 rounded-md p-3 text-white focus:border-gold-500 outline-none"
                value={selectedCharity}
                onChange={(e) => setSelectedCharity(e.target.value)}
              >
                <option value="" disabled>Select a cause...</option>
                {charities.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <label className="text-sm font-medium">Contribution Percentage</label>
                  <span className="text-gold-400 font-bold">{contribution}%</span>
                </div>
                <input 
                  type="range" 
                  min="10" max="50" step="5"
                  value={contribution}
                  onChange={(e) => setContribution(Number(e.target.value))}
                  className="w-full accent-gold-500"
                />
                <p className="text-xs text-charcoal-400">
                  You can direct between 10% and 50% of your subscription fee directly to your chosen charity. The rest goes to the prize pool and platform upkeep.
                </p>
              </div>

              <div className="pt-4 border-t border-charcoal-800">
                <div className="flex justify-between mb-2">
                  <span className="text-charcoal-300">To Charity ({contribution}%)</span>
                  <span>{formatCurrency((plan === 'monthly' ? 10 : 100) * (contribution / 100))}</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Total Today</span>
                  <span className="text-gold-400">{formatCurrency(plan === 'monthly' ? 10 : 100)}</span>
                </div>
              </div>
              
              <Button variant="gold" className="w-full mt-4" size="lg" onClick={handleSubscribe} disabled={loading || !selectedCharity}>
                {loading ? 'Processing...' : 'Proceed to Payment'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
