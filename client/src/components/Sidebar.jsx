import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Building,
  CalendarCheck, 
  FileText, 
  Settings, 
  LogOut 
} from 'lucide-react';

const Sidebar = () => {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  const menuItems = [
    { 
      path: '/dashboard', 
      icon: LayoutDashboard, 
      label: 'Dashboard',
      roles: ['ADMIN', 'EMPLOYEE'] 
    },
    { 
      path: '/employees', 
      icon: Users, 
      label: 'Data Karyawan',
      roles: ['ADMIN'] 
    },
    { 
      path: '/departments', 
      icon: Building, 
      label: 'Data Departemen',
      roles: ['ADMIN'] 
    },
    { 
      path: '/attendance', 
      icon: CalendarCheck, 
      label: 'Absensi',
      roles: ['ADMIN', 'EMPLOYEE'] 
    },
    { 
      path: '/reports', 
      icon: FileText, 
      label: 'Laporan',
      roles: ['ADMIN'] 
    },
    { 
      path: '/settings', 
      icon: Settings, 
      label: 'Pengaturan',
      roles: ['ADMIN'] 
    },
  ];

  // Filter items based on user role
  const filteredItems = menuItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  return (
    <div className="bg-slate-900 text-white w-64 min-h-screen flex flex-col transition-all duration-300">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-blue-400">Santoso<span className="text-white">HR</span></h1>
        {user && (
          <div className="mt-2 text-xs text-slate-500 font-medium px-2 py-1 bg-slate-800 rounded inline-block">
            {user.role}
          </div>
        )}
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={logout}
          className="flex items-center space-x-3 px-4 py-3 w-full rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
