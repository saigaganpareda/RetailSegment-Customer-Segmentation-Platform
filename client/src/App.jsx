import { useState } from 'react'
import { Toaster } from 'react-hot-toast'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import DataUpload from './pages/DataUpload'
import RFMTable from './pages/RFMTable'
import SegmentView from './pages/SegmentView'
import CampaignBuilder from './pages/CampaignBuilder'

const PAGES = {
  dashboard: Dashboard,
  upload: DataUpload,
  rfm: RFMTable,
  segments: SegmentView,
  campaigns: CampaignBuilder,
}

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  upload: 'Upload Data',
  rfm: 'RFM Scores',
  segments: 'Segment View',
  campaigns: 'Campaign Builder',
}

export default function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const PageComponent = PAGES[activePage] || Dashboard

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
          },
        }}
      />

      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar
          pageTitle={PAGE_TITLES[activePage]}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />
        <main className="flex-1 overflow-y-auto p-6 animate-fade-in">
          <PageComponent setActivePage={setActivePage} />
        </main>
      </div>
    </div>
  )
}
