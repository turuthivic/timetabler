import { NavLink } from 'react-router-dom';

const dataItems = [
  { to: '/classes', label: 'Classes' },
  { to: '/subjects', label: 'Subjects' },
  { to: '/teachers', label: 'Teachers' },
  { to: '/venues', label: 'Venues' },
  { to: '/allocations', label: 'Allocations' },
];

const scheduleItems = [
  { to: '/generate', label: 'Generate' },
];

export function Sidebar() {
  return (
    <aside className="w-60 bg-gray-900 text-gray-100 flex flex-col h-screen shrink-0">
      <div className="px-5 py-5 border-b border-gray-700">
        <h1 className="text-xl font-bold tracking-tight">Timetabler</h1>
        <p className="text-xs text-gray-400 mt-1">School Scheduling</p>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-4 overflow-y-auto">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
              isActive
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            }`
          }
        >
          Dashboard
        </NavLink>

        <div>
          <p className="px-3 mb-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Data
          </p>
          <div className="space-y-0.5">
            {dataItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>

        <div>
          <p className="px-3 mb-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Schedule
          </p>
          <div className="space-y-0.5">
            {scheduleItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      <div className="px-5 py-4 border-t border-gray-700">
        <p className="text-xs text-gray-500">v0.1.0</p>
      </div>
    </aside>
  );
}
