'use client'

import Link from 'next/link'
import { ThemeToggle } from '../theme-toggle'
import { Logo } from '../logo'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'

export function Navbar({ offline }: { offline: boolean }) {
  const { data: session } = useSession()
  const [isProfileOpen, setIsProfileOpen] = useState(false)

  return (
    <nav className="bg-background-secondary border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Link href="/" className="flex items-center space-x-2">
                <Logo className="text-primary-500" />
                <span className="text-2xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 text-transparent bg-clip-text">
                  CoreFlow
                </span>
              </Link>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link
                href="/dashboard"
                className="border-transparent text-gray-300 hover:text-primary-400 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
              >
                Dashboard
              </Link>
              <Link
                href="/dashboard/workouts"
                className="border-transparent text-gray-300 hover:text-primary-400 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
              >
                Workouts
              </Link>
              <Link
                href="/dashboard/progress"
                className="border-transparent text-gray-300 hover:text-primary-400 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
              >
                Progress
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4 sm:ml-6">
            <ThemeToggle />
            
            {session ? (
              <>
                <div className="ml-3 relative">
                  <div>
                    <button
                      type="button"
                      className="bg-background rounded-full flex text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                      onClick={() => setIsProfileOpen(!isProfileOpen)}
                    >
                      <span className="sr-only">Open user menu</span>
                      <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-primary-600 text-white">
                        {(session.user?.name || session.user?.email || '?').slice(0, 1).toUpperCase()}
                      </span>
                    </button>
                  </div>
                  
                  {isProfileOpen && (
                    <div className="origin-top-right absolute right-0 z-50 mt-2 w-48 rounded-md shadow-lg bg-background ring-1 ring-black ring-opacity-5 focus:outline-none">
                      <div className="py-1">
                        <Link
                          href="/dashboard/settings"
                          onClick={() => setIsProfileOpen(false)}
                          className="block px-4 py-2 text-sm text-gray-300 hover:bg-background-secondary"
                        >
                          Settings
                        </Link>
                        <button
                          onClick={() => signOut({ callbackUrl: "/" })}
                          className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-background-secondary"
                        >
                          Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex space-x-4">
                <Link
                  href="/login"
                  className="text-gray-300 hover:text-primary-400 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Sign in
                </Link>
                {!offline && <Link
                  href="/signup"
                  className="bg-primary-500 text-white hover:bg-primary-600 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Sign up
                </Link>}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
