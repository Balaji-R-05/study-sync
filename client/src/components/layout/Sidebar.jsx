import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  GraduationCap, 
  Calendar, 
  Library, 
  LineChart, 
  CheckSquare, 
  Briefcase,
  LogOut 
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const Sidebar = () => {
  const { logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Exams', icon: GraduationCap, path: '/exams' },
    { name: 'Schedule', icon: Calendar, path: '/schedule' },
    { name: 'Resources', icon: Library, path: '/resources' },
    { name: 'Progress', icon: LineChart, path: '/progress' },
    { name: 'Check-In', icon: CheckSquare, path: '/checkin' },
    { name: 'Placement', icon: Briefcase, path: '/placement' },
  ];

  return (
    <div className="bg-primary-900 flex h-full w-64 flex-col text-white">
      <div className="flex h-16 items-center px-6 text-2xl font-bold tracking-tight">
        StudySync
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive 
                  ? 'bg-primary-800 text-white' 
                  : 'text-primary-100 hover:bg-primary-800/50 hover:text-white'
              }`
            }
          >
            <item.icon className="mr-3 h-5 w-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-primary-800 p-4">
        <button
          onClick={logout}
          className="flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium text-primary-100 transition-colors hover:bg-red-600/20 hover:text-red-400"
        >
          <LogOut className="mr-3 h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
