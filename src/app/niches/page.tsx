'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Sidebar from '@/components/Sidebar'
import type { Niche } from '@/types'

export default function NichesPage() {
  const [niches, setNiches] = useState<Niche[]>([])
  const [name, setName]     = useState('')
  const [kws, setKws]       = useState('')
  const [adding, setAdding] = useState(false)

  useEffect(() => { loadNiches() }, [])

  async function loadNiches() {
    const res  = await fetch('/api/niches')
    const data = await res.json()
    setNiches(data.niches ?? [])
  }

  async function addNiche() {
    if (!name.trim()) return
    const niche: Niche = {
      id:       Date.now().toString(),
      name:     name.trim(),
      keywords: kws.split(',').map(k => k.trim()).filter(Boolean),
      addedAt:  new Date().toISOString(),
    }
    await fetch('/api/niches', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(niche),
    })
    setName(''); setKws(''); setAdding(false); loadNiches()
  }

  async function deleteNiche(id: string) {
    await fetch(`/api/niches?id=${id}`, { method: 'DELETE' })
    loadNiches()
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl font-bold mb-0.5">🗺️ Mis nichos</h1>
            <p className="text-[13px]" style={{ color: '#6060a0' }}>Seguimiento de nichos para investigar regularmente</p>
          </div>
          <button onClick={() => setAdding(!adding)}
            className="px-4 py-2 rounded-xl text-[13px] font-medium transition-all"
            style={{ background: 'var(--accent)', color: '#fff' }}>
            + Añadir nicho
          </button>
        </div>

        {/* Add form */}
        {adding && (
          <div className="rounded-xl p-4 mb-5 fade-up" style={{ background: 'var(--bg2)', border: '1px solid rgba(124,92,252,.3)' }}>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-[11px] uppercase tracking-widest mb-1" style={{ color: '#60607a' }}>Nombre</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="ej: Fitness +40"
                  className="w-full px-3 py-2 rounded-lg text-[13px] outline-none"
                  style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', color: '#e8e8f0' }} />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-widest mb-1" style={{ color: '#60607a' }}>Keywords (separadas por coma)</label>
                <input value={kws} onChange={e => setKws(e.target.value)} placeholder="ej: fitness after 40, workout over 40"
                  className="w-full px-3 py-2 rounded-lg text-[13px] outline-none"
                  style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', color: '#e8e8f0' }} />
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={addNiche}
                className="px-4 py-2 rounded-lg text-[13px] font-medium"
                style={{ background: 'var(--accent)', color: '#fff' }}>
                Guardar
              </button>
              <button onClick={() => setAdding(false)}
                className="px-4 py-2 rounded-lg text-[13px]"
                style={{ background: 'var(--bg3)', color: '#7070a0' }}>
                Cancelar
              </button>
            </div>
          </div>
        )}

        {niches.length === 0 && !adding ? (
          <div className="text-center py-16" style={{ color: '#40405a' }}>
            <div className="text-4xl mb-3">🗺️</div>
            <div>Añade nichos para hacer seguimiento regular</div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {niches.map(n => (
              <div key={n.id} className="rounded-xl p-4" style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}>
                <div className="flex items-start justify-between mb-2">
                  <div className="font-semibold text-[14px]">{n.name}</div>
                  <button onClick={() => deleteNiche(n.id)}
                    className="text-[11px] px-2 py-0.5 rounded" style={{ color: '#50507a' }}>✕</button>
                </div>
                {n.keywords.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {n.keywords.map(k => (
                      <span key={k} className="text-[11px] px-2 py-0.5 rounded-full"
                        style={{ background: 'var(--bg3)', color: '#70708a', border: '1px solid var(--border)' }}>
                        {k}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Link href={`/search?q=${encodeURIComponent(n.keywords[0] ?? n.name)}`}
                    className="flex-1 text-center py-1.5 rounded-lg text-[12px] font-medium"
                    style={{ background: 'rgba(124,92,252,.12)', color: 'var(--accent2)', border: '1px solid rgba(124,92,252,.2)' }}>
                    🔍 Buscar
                  </Link>
                  <Link href={`/ideas?q=${encodeURIComponent(n.name)}`}
                    className="flex-1 text-center py-1.5 rounded-lg text-[12px]"
                    style={{ background: 'var(--bg3)', color: '#7070a0', border: '1px solid var(--border)' }}>
                    💡 Ideas
                  </Link>
                </div>
                <div className="text-[10px] mt-2" style={{ color: '#40405a' }}>
                  Añadido {new Date(n.addedAt).toLocaleDateString('es-ES')}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
