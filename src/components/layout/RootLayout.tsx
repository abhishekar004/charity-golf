import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-charcoal-950 text-charcoal-50 font-sans selection:bg-gold-500/30 selection:text-gold-200">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-charcoal-800 py-8 text-center text-charcoal-500 text-sm">
        <div className="container mx-auto px-4">
          <p>&copy; {new Date().getFullYear()} CharityGolf. Empowering lives through sport.</p>
        </div>
      </footer>
    </div>
  );
}
