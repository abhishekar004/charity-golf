import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export default function CharityProfile() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [charity, setCharity] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [donating, setDonating] = useState(false);

  useEffect(() => {
    if (id) {
      fetchCharity();
    }
  }, [id]);

  const fetchCharity = async () => {
    const { data } = await supabase
      .from('charities')
      .select('*')
      .eq('id', id)
      .single();
    setCharity(data);
    setLoading(false);
  };

  const handleIndependentDonation = async () => {
    setDonating(true);
    
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: 2500, // Fixed £25 for test
      currency: "GBP",
      name: "One-Off Donation",
      description: `Support for ${charity?.name}`,
      handler: function (response: any) {
        alert(`Thank you for your generous contribution of £25.00! Payment ID: ${response.razorpay_payment_id}`);
        setDonating(false);
      },
      prefill: {
        email: user?.email || '',
      },
      theme: {
        color: "#c59520"
      }
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
    setDonating(false);
  };

  if (loading) return <div className="p-12 text-center text-charcoal-400">Loading profile...</div>;
  if (!charity) return <div className="p-12 text-center text-red-400">Charity not found.</div>;

  return (
    <div className="container mx-auto p-4 py-12 space-y-12">
      {/* Hero Section */}
      <div className="relative h-[400px] rounded-3xl overflow-hidden group">
        <img src={charity.image_url} alt={charity.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/40 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-4">
              {charity.is_featured && <span className="bg-gold-500 text-charcoal-950 text-xs font-bold px-3 py-1 rounded-full">Featured Partner</span>}
              <h1 className="text-5xl md:text-6xl font-display font-bold">{charity.name}</h1>
              <p className="text-xl text-charcoal-200 max-w-2xl">{charity.description}</p>
            </div>
            <div className="flex flex-col gap-3">
              <Button size="lg" variant="gold" onClick={handleIndependentDonation} disabled={donating}>
                {donating ? 'Preparing...' : 'Donate £25 Now'}
              </Button>
              <a href={charity.website_url} target="_blank" rel="noreferrer">
                <Button size="lg" variant="outline" className="w-full">Visit Official Website</Button>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-12">
        {/* Gallery & Content */}
        <div className="md:col-span-2 space-y-12">
          <section className="space-y-6">
            <h2 className="text-3xl font-display font-bold">About the Cause</h2>
            <p className="text-charcoal-300 leading-relaxed text-lg">
              Every year, {charity.name} works tirelessly to improve lives and communities. Through our partnership with CharityGolf,
              a portion of your subscription fees goes directly to supporting their core missions. 
              {charity.description}
            </p>
          </section>

          {charity.gallery_urls?.length > 0 && (
            <section className="space-y-6">
              <h2 className="text-3xl font-display font-bold">Impact Gallery</h2>
              <div className="grid grid-cols-2 gap-4">
                {charity.gallery_urls.map((img: string, i: number) => (
                  <img key={i} src={img} className="rounded-xl aspect-video object-cover border border-charcoal-800" alt="Impact" />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar - Upcoming Events */}
        <div className="space-y-8">
          <Card className="bg-charcoal-900 border-charcoal-800">
            <CardHeader>
              <CardTitle className="text-xl">Upcoming Events</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {charity.upcoming_events?.length > 0 ? (
                charity.upcoming_events.map((event: any, i: number) => (
                  <div key={i} className="p-4 rounded-lg bg-charcoal-950 border border-charcoal-800 space-y-2">
                    <div className="text-xs text-gold-400 font-bold uppercase">{event.date}</div>
                    <div className="font-bold">{event.title}</div>
                    <div className="text-sm text-charcoal-400">{event.location}</div>
                  </div>
                ))
              ) : (
                <p className="text-charcoal-400 text-sm">No upcoming events scheduled. Check back soon!</p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-emerald-950/20 border-emerald-500/30">
            <CardContent className="p-6 text-center space-y-4">
              <h3 className="text-lg font-bold text-emerald-400">Your Impact</h3>
              <p className="text-sm text-charcoal-400">
                Subscribers to CharityGolf have raised over £12,000 for {charity.name} this year alone.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
