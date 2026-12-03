import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ESCAPE.EXE — House No. 17',
  description:
    'A Kerala monsoon mystery inside a fictional desktop. Follow a missing brother, the last bus and a house erased from the register.',
  applicationName: 'ESCAPE.EXE',
  icons: { icon: '/assets/shell/nexus.svg' },
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#101714' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
