
import React, { useState } from 'react';
import { UserRole, User } from '../types';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  Settings, 
  LogOut, 
  Bell, 
  Menu,
  X,
  GraduationCap,
  Video,
  LifeBuoy,
  CreditCard,
  Search,
  Megaphone
} from 'lucide-react';

interface LayoutProps {
  user: User;
  onLogout: () => void;
  onChangeRole: (role: UserRole) => void;
  currentView: string;
  onViewChange: (view: string) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ 
  user, 
  onLogout, 
  onChangeRole, 
  currentView,
  onViewChange,
  children 
}) => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const navItems = {
    admin: [
      { id: 'overview', label: 'Platform Health', icon: LayoutDashboard },
      { id: 'users', label: 'User Management', icon: Users },
      { id: 'financials', label: 'Financials & Refunds', icon: CreditCard },
      { id: 'announcements', label: 'Announcements', icon: Megaphone },
      { id: 'support', label: 'Support Tickets', icon: LifeBuoy },
    ],
    teacher: [
      { id: 'courses', label: 'My Courses', icon: BookOpen },
      { id: 'schedule', label: 'Live Schedule', icon: Video },
      { id: 'progress', label: 'Student Progress', icon: Users },
    ],
    student: [
      { id: 'learning', label: 'My Learning', icon: GraduationCap },
      { id: 'browse', label: 'Browse Courses', icon: Search },
      { id: 'schedule', label: 'Class Schedule', icon: Video },
      { id: 'billing', label: 'Billing & Invoices', icon: CreditCard },
      { id: 'support', label: 'Help & Support', icon: LifeBuoy },
    ]
  };

  const handleNavClick = (viewId: string) => {
    onViewChange(viewId);
    setSidebarOpen(false); // Close mobile menu on selection
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 p-4 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-2 font-bold text-xl text-blue-600">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">L</div>
          Lumina
        </div>
        <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-600">
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-10 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out
        md:translate-x-0 md:static md:h-screen sticky top-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 h-full flex flex-col">
          <div className="hidden md:flex items-center gap-2 font-bold text-2xl text-blue-600 mb-10">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">L</div>
            Lumina
          </div>

          {/* User Profile Snippet */}
          <div className="mb-8 p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 uppercase tracking-wider">{user.role}</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1">
            {navItems[user.role].map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700 font-semibold' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                  }`}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button 
              onClick={() => handleNavClick('settings')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium ${
                currentView === 'settings'
                 ? 'bg-blue-50 text-blue-700 font-semibold'
                 : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Settings size={20} />
              <span>Settings</span>
            </button>
          </nav>

          <div className="pt-6 border-t border-slate-100">
             {/* Role Switcher for Demo Purpose */}
             <div className="mb-4 hidden"> 
                {/* Hidden in favor of proper logout logic, but kept in code if needed for debugging */}
                <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Switch Perspective</p>
                <div className="flex gap-2">
                    <button onClick={() => onChangeRole('admin')} className={`p-1.5 rounded ${user.role === 'admin' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-500'}`} title="Admin">A</button>
                    <button onClick={() => onChangeRole('teacher')} className={`p-1.5 rounded ${user.role === 'teacher' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-500'}`} title="Teacher">T</button>
                    <button onClick={() => onChangeRole('student')} className={`p-1.5 rounded ${user.role === 'student' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-500'}`} title="Student">S</button>
                </div>
             </div>

            <button onClick={onLogout} className="flex items-center gap-3 px-3 py-2.5 text-red-600 rounded-lg hover:bg-red-50 w-full transition-colors">
              <LogOut size={20} />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-[calc(100vh-65px)] md:h-screen">
        <header className="hidden md:flex h-16 bg-white border-b border-slate-200 px-8 items-center justify-between sticky top-0 z-10">
            <h1 className="text-xl font-semibold text-slate-800 capitalize">
                {currentView === 'settings' ? 'Account Settings' : `${user.role} Dashboard`}
            </h1>
            <div className="flex items-center gap-4">
                <button className="p-2 text-slate-400 hover:text-slate-600 relative">
                    <Bell size={20} />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                </button>
            </div>
        </header>
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
            {children}
        </div>
      </main>
    </div>
  );
};
