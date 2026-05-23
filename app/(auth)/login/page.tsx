'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Mail, Lock, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    const result = await login(email, password)

    if (result.success) {
      router.push('/dashboard')
    } else {
      setError(result.error || 'Error al iniciar sesión')
    }

    setIsLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-void relative overflow-hidden">
      {/* Grid background */}
      <div className="absolute inset-0" style={{
        backgroundImage: 'linear-gradient(#7b2fff07 1px, transparent 1px), linear-gradient(90deg, #7b2fff07 1px, transparent 1px)',
        backgroundSize: '32px 32px'
      }} />
      {/* Glow */}
      <div className="absolute top-[-60px] left-[-60px] w-[300px] h-[300px] bg-[radial-gradient(ellipse,#7b2fff18,transparent_70%)] pointer-events-none" />
      <div className="absolute bottom-[-40px] right-[-40px] w-[200px] h-[200px] bg-[radial-gradient(ellipse,#00f5ff0c,transparent_70%)] pointer-events-none" />

      <div className="relative w-full max-w-md cyber-card bg-[#0a0a18] p-8 border border-[#1a1a38]">
        {/* Scanline */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#00f5ff30] to-transparent animate-scanline" />

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="font-['Orbitron'] text-3xl font-black tracking-[3px] mb-1">
            <span className="text-[#f0f0ff]">ONE</span><span className="text-[#00f5ff]">SEND</span>
          </div>
          <p className="font-['Share_Tech_Mono'] text-[9px] text-[#4a4a7a] tracking-[2px]">
            // SUBJECT AUTH — CLEARANCE REQUIRED
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="font-['Share_Tech_Mono'] text-[10px] tracking-[1px] text-[#ff2fa0] border border-[#ff2fa044] bg-[#ff2fa00d] px-3 py-2">
              // {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="font-['Share_Tech_Mono'] text-[9px] tracking-[2px] text-[#7b2fff] uppercase">
              // IDENTIFIER
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4a4a7a]" />
              <Input
                type="email"
                placeholder="tu@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-12"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-['Share_Tech_Mono'] text-[9px] tracking-[2px] text-[#7b2fff] uppercase">
              // ACCESS KEY
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4a4a7a]" />
              <Input
                type="password"
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 h-12"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="cyber-primary"
            className="w-full h-12 text-sm"
            disabled={isLoading}
          >
            {isLoading ? (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> INGRESANDO...</>
            ) : (
              'INICIAR SESIÓN ▶'
            )}
          </Button>

          <p className="font-['Share_Tech_Mono'] text-[10px] text-[#4a4a7a] text-center tracking-[1px]">
            // NO TIENES ACCESO?{' '}
            <Link href="/register" className="text-[#00f5ff] hover:text-[#00f5ff]/80">
              CREAR CUENTA ▶
            </Link>
          </p>
        </form>
      </div>

      <div className="absolute bottom-6 font-['Share_Tech_Mono'] text-[9px] text-[#2a2a5a] tracking-[2px]">
        // ONESEND v2.0 — PLATAFORMA DE MENSAJERÍA
      </div>
    </div>
  )
}
