import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ESCAPE.EXE · A Greyhaven investigation',
  description:
    'A playable desktop mystery. Investigate Adrian Vale’s disappearance across twelve interconnected cases inside NEXUS OS.',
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
