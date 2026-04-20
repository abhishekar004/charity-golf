import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Trophy, LogOut } from 'lucide-react';

export function Navbar() {
  const { user, profile, signOut } = useAuth();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-charcoal-800 bg-charcoal-950/80 backdrop-blur supports-[backdrop-filter]:bg-charcoal-950/60">
      <div className="container mx-auto flex h-16 items-center px-4">
        <Link to="/" className="flex items-center space-x-3 group">
          <img src="/favicon.png" alt="CharityGolf Logo" className="h-8 w-8 rounded-lg shadow-lg shadow-gold-500/20 group-hover:scale-110 transition-transform" />
          <span className="font-display text-2xl font-bold text-white tracking-tight">CharityGolf</span>
        </Link>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <Link to="/charities" className="text-sm font-medium text-charcoal-200 hover:text-gold-400 transition-colors">Charities</Link>
          <Link to="/draws" className="text-sm font-medium text-charcoal-200 hover:text-gold-400 transition-colors">Draws</Link>
          
          {user ? (
            <>
              <Link to="/dashboard" className="text-sm font-medium text-charcoal-200 hover:text-gold-400 transition-colors">Dashboard</Link>
              {profile?.is_admin && (
                <Link to="/admin" className="text-sm font-medium text-charcoal-200 hover:text-gold-400 transition-colors">Admin</Link>
              )}
              <Button variant="ghost" size="icon" onClick={signOut}>
                <LogOut className="h-5 w-5" />
              </Button>
            </>
          ) : (
            <Link to="/auth">
              <Button variant="gold" size="sm">Sign In</Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
