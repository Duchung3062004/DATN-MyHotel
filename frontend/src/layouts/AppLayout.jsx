import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import Sidebar from '../components/layout/Sidebar'

const AppLayout = () => {
  const [collapsed, setCollapsed] = useState(false)

  const handleCollapse = () => {
    setCollapsed(!collapsed)
  }

  return (
    <div className="h-screen flex overflow-hidden">
      {/* Fixed Sidebar */}
      <div
        className={`bg-white dark:bg-[#0F172B]! shadow-lg border-r border-gray-200/50 dark:border-gray-700/50 transition-all duration-300 ${collapsed ? 'w-20' : 'w-72'}`}
        style={{ minHeight: '100vh' }}
      >
        <Sidebar
          collapsed={collapsed}
          isMobile={false}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Fixed Header */}
        <div className="shrink-0">
          <Navbar
            collapsed={collapsed}
            onCollapse={handleCollapse}
          />
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto bg-gray-50/50 dark:bg-[#040416f5]!">
          <div className="p-6">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

export default AppLayout