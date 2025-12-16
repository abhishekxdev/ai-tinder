import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Flame, MessageCircle, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

export const Layout = () => {
  const location = useLocation();
  const { profile } = useAuth();

  const NavItem = ({ to, icon: Icon, active }: { to: string; icon: any; active: boolean }) => (
    <Link to={to} className={cn("p-4 rounded-full transition-colors", active ? "text-rose-500 bg-rose-50" : "text-gray-400 hover:bg-gray-50")}>
      <Icon size={28} strokeWidth={active ? 2.5 : 2} />
    </Link>
  );

  return (
    <div className="w-full h-full md:h-[844px] md:w-[390px] md:max-h-[90vh] bg-white flex flex-col md:rounded-[3rem] shadow-2xl overflow-hidden relative md:border-[8px] md:border-gray-900 mx-auto transition-all duration-300 ease-in-out">
      {/* Status Bar Area (Visual only for desktop) */}
      <div className="hidden md:block absolute top-0 left-0 right-0 h-7 bg-white z-50 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-900 rounded-b-2xl"></div>
      </div>

      <header className="h-16 flex items-center justify-between px-6 border-b border-gray-50 bg-white z-10 pt-2 md:pt-4">
        <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-rose-500 to-orange-400 p-1.5 rounded-full">
                <Flame size={20} className="text-white fill-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-500 to-orange-500">
            LoveAI
            </h1>
        </div>
        <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden border border-gray-100">
             <img 
               src={profile?.image_url || "https://api.dicebear.com/7.x/avataaars/svg?seed=User"} 
               alt="Profile" 
               className="w-full h-full object-cover" 
             />
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative bg-gray-50">
        <Outlet />
      </main>

      <nav className="h-20 bg-white border-t border-gray-100 flex justify-around items-center pb-2 z-20">
        <NavItem to="/" icon={Flame} active={location.pathname === '/'} />
        <NavItem to="/matches" icon={MessageCircle} active={location.pathname.startsWith('/matches') || location.pathname.startsWith('/chat')} />
        <NavItem to="/profile" icon={User} active={location.pathname === '/profile'} />
      </nav>
    </div>
  );
};
