import type { Metadata } from 'next'
import { authOptions } from '@/lib/auth'
import { offline } from '@/lib/offline'
import './globals.css'
import { Navbar } from '@/components/layout/navbar'
import { Providers } from '@/components/providers'
import { getServerSession } from 'next-auth'

export const metadata: Metadata = {
  title: 'CoreFlow | Workout Planning and Progress Tracking',
  description: 'Plan workouts around your goals and equipment, track progress, and review personal records.',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)
  
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">
        <Providers session={session}>
          <Navbar offline={offline} />
          {children}
        </Providers>
      </body>
    </html>
  )
}
