'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useAuth } from '@/lib/auth'
import {
  LayoutDashboard, Users, Send, History, Radio,
  LogOut, MessageSquare, Megaphone,
} from 'lucide-react'

const navItems = [
  { href: '/dashboard', label: 'Panel', icon: LayoutDashboard },
  { href: '/dashboard/contacts', label: 'Contactos', icon: Users },
  { href: '/dashboard/send', label: 'Enviar', icon: Send },
  { href: '/dashboard/messages', label: 'Historial', icon: History },
  { href: '/dashboard/campaigns', label: 'Campañas', icon: Megaphone },
  { href: '/dashboard/channels', label: 'Canales', icon: Radio },
]

export function Sidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  return (
    <aside className="fixed left-0 top-0 h-screen w-[220px] flex flex-col bg-[#08080f] border-r border-[#1a1a38] z-50">
      {/* Logo */}
      <div className="px-[18px] py-5 border-b border-[#1a1a38]">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 flex items-center justify-center border border-[#00f5ff40]">
            <MessageSquare className="h-5 w-5 text-[#00f5ff]" />
          </div>
          <div>
            <h1 className="font-['Orbitron'] font-bold text-xl tracking-[2px]">
              <span className="text-[#f0f0ff]">ONE</span><span className="text-[#00f5ff]">SEND</span>
            </h1>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 pt-4 space-y-[2px]">
        {navItems.map((item) => {
          const isActive = pathname === item.href ||
            (item.href !== '/dashboard' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 text-[11px] font-[\'Share_Tech_Mono\'] tracking-[1.5px] transition-all duration-200 border-l-2',
                isActive
                  ? 'bg-[#7b2fff12] border-l-[#7b2fff] text-[#f0f0ff] [text-shadow:0_0_20px_#7b2fff66]'
                  : 'border-l-transparent text-[#6060a0] hover:text-[#f0f0ff] hover:bg-[#7b2fff08]'
              )}
              style={{ padding: '10px 18px' }}
            >
              <item.icon className={cn('h-[18px] w-[18px]', isActive ? 'text-[#00f5ff]' : '')} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="border-t border-[#1a1a38] px-[18px] py-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 flex items-center justify-center text-xs font-bold border border-[#00f5ff40] shadow-[0_0_20px_#00f5ff33] text-[#00f5ff] font-['Share_Tech_Mono']">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-[#00f5ff] font-['Share_Tech_Mono'] truncate">{user?.name}</p>
            <p className="text-[10px] text-[#4a4a7a] font-['Share_Tech_Mono'] lowercase">// {user?.role}</p>
          </div>
        </div>

        {/* Data stream decorativa */}
        <div className="text-[8px] font-['Share_Tech_Mono'] text-[#2a2a5a] mb-3 data-stream">
          SYS: 0xA3F2 · MEM: 84% · NODE: ONLINE
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center gap-3 text-[11px] font-['Share_Tech_Mono'] tracking-[1px] text-[#6060a0] hover:text-[#ff2fa0] transition-colors px-3 py-2"
        >
          <LogOut className="h-[14px] w-[14px]" />
          CERRAR SESIÓN
        </button>
      </div>
    </aside>
  )
}
