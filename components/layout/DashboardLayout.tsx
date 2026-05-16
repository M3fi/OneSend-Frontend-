'use client'

import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { cn } from '@/lib/utils'

interface DashboardLayoutProps {
  children: React.ReactNode
  title: string
}

export function DashboardLayout({ children, title }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-void relative">
      {/* Glows decorativos */}
      <div className="glow-purple fixed inset-0 z-0" />
      <div className="glow-cyan fixed inset-0 z-0" />

      <div className="relative z-10 flex w-full">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar />
        </div>

        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <>
            <div className="fixed inset-0 z-40 bg-black/70 lg:hidden" onClick={() => setSidebarOpen(false)} />
            <div className="fixed inset-y-0 left-0 z-50 lg:hidden">
              <Sidebar />
            </div>
          </>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0 lg:ml-[220px]">
          <Header title={title} onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-1 p-6 overflow-auto animate-enter">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
