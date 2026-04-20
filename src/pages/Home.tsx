import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { ArrowRight, Target, Heart, Award, Star } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Home() {
  const [featured, setFeatured] = useState<any>(null);

  useEffect(() => {
    supabase.from('charities').select('*').eq('is_featured', true).limit(1).then(({ data }) => {
      if (data && data.length > 0) setFeatured(data[0]);
    });
  }, []);

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative px-4 pt-32 pb-24 lg:pt-48 lg:pb-32 overflow-hidden flex flex-col items-center text-center">
        <div className="absolute inset-0 hero-gradient -z-10" />
        
        <div className="animate-fade-in-up space-y-6">
          <h1 className="font-display text-5xl md:text-7xl lg:text-9xl font-bold tracking-tight text-white leading-tight">
            Play Golf. <br/>
            <span className="text-gold-500 italic">Change Lives.</span><br/>
            Win Big.
          </h1>
          
          <p className="max-w-2xl mx-auto text-lg md:text-2xl text-charcoal-300 mb-10 font-light leading-relaxed">
            Transform your scorecard into social impact. Join our premium community of golfers dedicated to supporting charitable causes while competing for monthly prize pools.
          </p>
          
          <Link to="/subscribe" className="inline-block">
            <Button variant="gold" size="lg" className="group px-12 py-8 text-xl rounded-full shadow-[0_0_30px_rgba(197,149,32,0.3)] hover:shadow-[0_0_50px_rgba(197,149,32,0.5)] transition-all">
              Start Your Subscription
              <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-charcoal-900/30 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-center mb-16">How It Works</h2>
          
          <div className="grid md:grid-cols-3 gap-12">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-charcoal-800 flex items-center justify-center text-gold-400">
                <Target className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold">1. Enter Scores</h3>
              <p className="text-charcoal-400">Submit your last 5 Stableford scores. Our algorithm uses your real performance history.</p>
            </div>
            
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-charcoal-800 flex items-center justify-center text-gold-400">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold">2. Support Charity</h3>
              <p className="text-charcoal-400">Choose your cause. Up to 50% of your subscription goes directly to your selected charity.</p>
            </div>
            
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-charcoal-800 flex items-center justify-center text-gold-400">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold">3. Win the Draw</h3>
              <p className="text-charcoal-400">Match numbers in our monthly draw to win a share of the rolling jackpot.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Charity Spotlight */}
      {featured && (
        <section className="py-24 px-4 overflow-hidden">
          <div className="container mx-auto max-w-6xl relative">
            <div className="bg-charcoal-900 rounded-[3rem] p-8 md:p-16 border border-charcoal-800 relative z-10">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <div className="inline-flex items-center space-x-2 text-gold-400 font-bold uppercase tracking-widest text-sm">
                    <Star className="w-4 h-4" />
                    <span>Featured Partner</span>
                  </div>
                  <h2 className="text-4xl md:text-5xl font-display font-bold">{featured.name}</h2>
                  <p className="text-lg text-charcoal-300 leading-relaxed">
                    {featured.description}
                  </p>
                  <Link to={`/charities/${featured.id}`}>
                    <Button variant="gold" size="lg">Learn About Their Mission</Button>
                  </Link>
                </div>
                <div className="relative">
                  <div className="aspect-[4/5] rounded-[2rem] overflow-hidden">
                    <img src={featured.image_url} alt={featured.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="absolute -bottom-6 -right-6 bg-charcoal-950 p-8 rounded-[2rem] border border-charcoal-800 shadow-2xl hidden md:block">
                    <div className="text-3xl font-bold text-gold-400 italic">£12,450+</div>
                    <p className="text-sm text-charcoal-400">Raised through CharityGolf</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
