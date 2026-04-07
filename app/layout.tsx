import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/session-provider'
import { Navbar } from '@/components/navbar'

export const metadata: Metadata = {
  title: 'EIR Marketplace — Connect Founders with Fortune 500',
  description:
    'The premier marketplace matching exceptional ex-founders with Fortune 500 companies seeking Entrepreneurs-in-Residence.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Providers>
          <Navbar />
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  )
}
