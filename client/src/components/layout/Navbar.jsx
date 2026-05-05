import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Calendar, LogOut, User, LayoutDashboard, MessageSquare } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 text-2xl font-bold text-white tracking-tight">
        <div className="bg-primary-500 p-1.5 rounded-lg">
           <Calendar className="w-6 h-6 text-white" />
        </div>
        <span>UniEvents<span className="text-primary-400">AI</span></span>
      </Link>

      <div className="flex items-center gap-6">
        {user ? (
          <>
            <Link to="/events" className="text-gray-300 hover:text-white transition-colors">Events</Link>
            <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors">
              <LayoutDashboard className="w-4 h-4" />
              <span>{user.role === 'admin' ? 'Admin Panel' : 'My Events'}</span>
            </Link>
            <div className="h-6 w-px bg-white/10 mx-2"></div>
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end">
                <span className="text-sm font-medium text-white">{user.name}</span>
                <span className="text-[10px] text-primary-400 uppercase tracking-wider font-bold">{user.role}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2 rounded-full bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-all duration-300"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="text-gray-300 hover:text-white transition-colors font-medium">Login</Link>
            <Link to="/register" className="bg-primary-600 hover:bg-primary-500 text-white px-5 py-2 rounded-xl font-semibold transition-all shadow-lg shadow-primary-900/40">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
