import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = { title: 'XUI Next RSC fixture' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div data-x-theme="trading-dark" data-x-density="compact" data-testid="theme-scope">
          {children}
        </div>
      </body>
    </html>
  )
}
