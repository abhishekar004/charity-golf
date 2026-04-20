import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Link } from 'react-router-dom';

export default function Charities() {
  const [charities, setCharities] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCharities();
  }, []);

  const fetchCharities = async () => {
    setLoading(true);
    const { data } = await supabase.from('charities').select('*');
    setCharities(data || []);
    setLoading(false);
  };

  const filtered = charities.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mx-auto p-4 py-12 space-y-8">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-4xl font-display font-bold mb-4">Our Charity Partners</h1>
        <p className="text-charcoal-400">
          We partner with organizations dedicated to making the world a better place through the power of sport and community.
        </p>
        
        <div className="mt-8 max-w-md mx-auto">
          <Input 
            placeholder="Search charities or causes..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-charcoal-900 border-charcoal-800"
          />
        </div>
      </div>
      
      {loading ? (
        <div className="text-center p-12 text-charcoal-400">Loading charities...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center p-12 text-charcoal-400">No charities found matching your search.</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map(charity => (
            <Card key={charity.id} className={`flex flex-col overflow-hidden transition-all hover:border-gold-500/50 ${charity.is_featured ? 'ring-1 ring-gold-500/50' : ''}`}>
              <div className="h-48 bg-charcoal-800 relative">
                <img src={charity.image_url} alt={charity.name} className="w-full h-full object-cover opacity-80" />
                {charity.is_featured && (
                  <div className="absolute top-4 right-4 bg-gold-500 text-charcoal-950 text-xs font-bold px-3 py-1 rounded-full">
                    Featured Partner
                  </div>
                )}
              </div>
              <CardHeader>
                <CardTitle className="text-xl">{charity.name}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-charcoal-400 text-sm mb-6 flex-1 line-clamp-3">{charity.description}</p>
                <Link to={`/charities/${charity.id}`}>
                  <Button variant="outline" className="w-full">View Profile</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
