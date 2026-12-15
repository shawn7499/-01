import '@fontsource-variable/space-grotesk/index.css'
import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Wick - Web3 Developer & AI Enthusiast',
  description: 'Building the future with Web3, AI, and Trading',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
