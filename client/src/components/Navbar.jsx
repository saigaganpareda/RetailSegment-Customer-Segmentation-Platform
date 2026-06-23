import { Menu, Bell, User } from 'lucide-react'

export default function Navbar({ pageTitle, toggleSidebar }) {
  const now = new Date()
  const dateStr = now.toLocaleDateString('en-IN', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })

  return (
    <header className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between flex-shrink-0 z-10">
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all duration-200"
          aria-label="Toggle sidebar"
        >
          <Menu size={18} />
        </button>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{pageTitle}</h2>
          <p className="text-xs text-gray-400">{dateStr}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Notification bell */}
        <button className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all duration-200 relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full"></span>
        </button>

        {/* User avatar */}
        <div className="flex items-center gap-2 pl-3 border-l border-gray-100">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white shadow-sm">
            <User size={15} />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-gray-800 leading-tight">Admin</p>
            <p className="text-xs text-gray-400">Retail Manager</p>
          </div>
        </div>
      </div>
    </header>
  )
}
