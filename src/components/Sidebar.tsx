'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/',          icon: '⬛', label: 'Inicio' },
  { href: '/search',    icon: '🔍', label: 'Búsqueda' },
  { href: '/analyzer',  icon: '🎬', label: 'Analizador IA' },
  { href: '/ideas',     icon: '💡', label: 'Ideas' },
  { href: '/titles',    icon: '✍️',  label: 'Títulos & Hooks' },
  { href: '/niches',    icon: '🗺️',  label: 'Nichos' },
  { href: '/history',   icon: '📁', label: 'Historial' },
]

export default function Sidebar() {
  const path = usePathname()

  return (
    <aside className="w-[200px] min-w-[200px] flex flex-col h-screen sticky top-0"
      style={{ background: 'var(--bg2)', borderRight: '1px solid var(--border)' }}>
      {/* Logo */}
      <div className="px-4 py-5 flex items-center gap-2.5"
        style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
          style={{ background: 'linear-gradient(135deg,#7c5cfc,#ec4899)' }}>🔭</div>
        <span className="font-bold text-[14px]">
          Viral<span style={{ color: 'var(--accent2)' }}>Scope</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 overflow-y-auto">
        {NAV.map(item => {
          const active = item.href === '/' ? path === '/' : path.startsWith(item.href)
          return (
            <Link key={item.href} href={item.href}
              className="flex items-center gap-2.5 mx-2 px-3 py-2 rounded-lg text-[13px] transition-all"
              style={{
                color:      active ? 'var(--accent2)' : '#7070a0',
                background: active ? 'rgba(124,92,252,0.12)' : 'transparent',
                fontWeight: active ? 500 : 400,
              }}>
              <span className="w-5 text-center">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Footer hint */}
      <div className="p-3 text-[11px]" style={{ color: '#40405a', borderTop: '1px solid var(--border)' }}>
        Uso personal · Local
      </div>
    </aside>
  )
}
