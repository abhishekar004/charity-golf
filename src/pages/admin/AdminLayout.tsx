import { Outlet, Link, useLocation } from 'react-router-dom';
import { Users, Trophy, Heart, Gift, BarChart2, LayoutDashboard, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function AdminLayout() {
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const nav = [
    { name: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Draw Manager', path: '/admin/draw', icon: Trophy },
    { name: 'Charities', path: '/admin/charities', icon: Heart },
    { name: 'Winners', path: '/admin/winners', icon: Gift },
    { name: 'Reports', path: '/admin/reports', icon: BarChart2 },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-4rem)]">
      {/* Mobile Toggle */}
      <div className="md:hidden p-4 border-b border-charcoal-800 flex justify-between items-center">
        <span className="font-bold">Admin Panel</span>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      <aside className={`w-full md:w-64 border-r border-charcoal-800 bg-charcoal-900/30 p-4 ${mobileMenuOpen ? 'block' : 'hidden md:block'}`}>
        <nav className="space-y-2">
          {nav.map(item => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.path);
            return (
              <Link key={item.path} to={item.path} onClick={() => setMobileMenuOpen(false)} className={`flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${active ? 'bg-gold-500/10 text-gold-400 font-medium' : 'text-charcoal-400 hover:text-charcoal-100 hover:bg-charcoal-800/50'}`}>
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            )
          })}
        </nav>
      </aside>
      <main className="flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
