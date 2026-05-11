import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ViralScope — YouTube Research Personal',
  description: 'Detecta oportunidades virales en YouTube con IA',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
