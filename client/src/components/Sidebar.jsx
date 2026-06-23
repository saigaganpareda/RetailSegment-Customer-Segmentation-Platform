import {
  LayoutDashboard,
  Upload,
  BarChart3,
  PieChart,
  Megaphone,
  ChevronLeft,
  ChevronRight,
  ShoppingBag
} from 'lucide-react'

const navItems = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'upload', label: 'Upload Data', icon: Upload },
  { key: 'rfm', label: 'RFM Scores', icon: BarChart3 },
  { key: 'segments', label: 'Segments', icon: PieChart },
  { key: 'campaigns', label: 'Campaign Builder', icon: Megaphone },
]

export default function Sidebar({ activePage, setActivePage, isOpen, setIsOpen }) {
  return (
    <aside
      className={`flex flex-col bg-white border-r border-gray-100 shadow-sm transition-all duration-300 ease-in-out ${
        isOpen ? 'w-64' : 'w-16'
      } flex-shrink-0`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-100">
        <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md shadow-indigo-200">
          <ShoppingBag size={18} className="text-white" />
        </div>
        {isOpen && (
          <div className="overflow-hidden">
            <h1 className="text-base font-bold text-gray-900 leading-tight">RetailSegment</h1>
            <p className="text-xs text-gray-400 font-medium">RFM Analytics</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActivePage(key)}
            className={`sidebar-link w-full ${activePage === key ? 'active' : 'text-gray-600'}`}
            title={!isOpen ? label : undefined}
          >
            <Icon size={18} className="flex-shrink-0" />
            {isOpen && <span className="truncate">{label}</span>}
          </button>
        ))}
      </nav>

      {/* Toggle button */}
      <div className="px-3 py-4 border-t border-gray-100">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-center w-full py-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all duration-200"
          title={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>

      {/* Bottom branding */}
      {isOpen && (
        <div className="px-4 pb-4">
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-3 border border-indigo-100">
            <p className="text-xs font-semibold text-indigo-700">RetailSegment</p>
            <p className="text-xs text-indigo-400 mt-0.5">Customer Intelligence Platform</p>
          </div>
        </div>
      )}
    </aside>
  )
}
