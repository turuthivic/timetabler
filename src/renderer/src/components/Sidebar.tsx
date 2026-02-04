import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '\u25A3' },
  { to: '/classes', label: 'Classes', icon: '\u25CB' },
  { to: '/subjects', label: 'Subjects', icon: '\u25CB' },
  { to: '/teachers', label: 'Teachers', icon: '\u25CB' },
  { to: '/venues', label: 'Venues', icon: '\u25CB' },
  { to: '/allocations', label: 'Allocations', icon: '\u25CB' },
];

export function Sidebar() {
  return (
    <aside className="w-60 bg-gray-900 text-gray-100 flex flex-col h-screen shrink-0">
      <div className="px-5 py-5 border-b border-gray-700">
        <h1 className="text-xl font-bold tracking-tight">Timetabler</h1>
        <p className="text-xs text-gray-400 mt-1">School Scheduling</p>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-gray-700">
        <p className="text-xs text-gray-500">v0.1.0</p>
      </div>
    </aside>
  );
}
