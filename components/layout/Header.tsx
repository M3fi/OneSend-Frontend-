'use client'

import { useAuth } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Bell, Menu } from 'lucide-react'

interface HeaderProps {
  title: string
  onMenuClick?: () => void
}

export function Header({ title, onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth()

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U'

  return (
    <header className="flex items-center justify-between h-16 px-6 bg-[#0d0d1c] border-b border-[#1a1a38]">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="lg:hidden text-[#00f5ff]" onClick={onMenuClick}>
          <Menu className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-['Orbitron'] font-bold text-[#ff2fa0] [text-shadow:0_0_20px_#ff2fa066]">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="text-[#00f5ff] hover:text-[#00f5ff] hover:bg-[#00f5ff08]">
          <Bell className="h-5 w-5" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-none">
              <Avatar className="h-9 w-9 rounded-none border border-[#00f5ff44] shadow-[0_0_20px_#00f5ff33]">
                <AvatarFallback className="bg-transparent text-[#00f5ff] text-sm font-['Share_Tech_Mono'] rounded-none">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-[#0a0a18] border-[#1a1a38] rounded-none">
            <DropdownMenuLabel>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-['Share_Tech_Mono'] text-[#f0f0ff]">{user?.name}</p>
                <p className="text-xs text-[#8080b0]">{user?.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-[#1a1a38]" />
            <DropdownMenuItem onClick={logout} className="cursor-pointer text-[#00f5ff] hover:bg-[#00f5ff08] font-['Share_Tech_Mono']">
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
