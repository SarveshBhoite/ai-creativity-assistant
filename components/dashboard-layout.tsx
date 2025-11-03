"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "@/lib/auth-provider"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  TextIcon,
  ImageIcon,
  VideoIcon,
  MusicIcon,
  LayersIcon,
  HomeIcon,
  LogOutIcon,
  MenuIcon,
  UserIcon,
} from "lucide-react"
import { Sheet, SheetContent } from "@/components/ui/sheet"

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth()
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: HomeIcon },
    { name: "Text Generation", href: "/dashboard/text", icon: TextIcon },
    { name: "Image Generation", href: "/dashboard/image", icon: ImageIcon },
    { name: "Video Generation", href: "/dashboard/video", icon: VideoIcon },
    { name: "Music Generation", href: "/dashboard/music", icon: MusicIcon },
    { name: "Multi-modal Projects", href: "/dashboard/multimodal", icon: LayersIcon },
  ]

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Please sign in</h2>
          <p className="mt-2 text-muted-foreground">You need to be signed in to access this page</p>
          <Button className="mt-4" asChild>
            <Link href="/signin">Sign In</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Mobile menu */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetContent side="left" className="w-64 sm:max-w-none">
          <div className="flex h-full flex-col">
            <div className="px-4 py-6">
              <Link href="/dashboard" className="flex items-center">
                <span className="text-xl font-bold">AI Creativity Assistant</span>
              </Link>
            </div>
            <nav className="flex-1 space-y-1 px-2 py-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center rounded-md px-2 py-2 text-sm font-medium ${
                    pathname === item.href ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              ))}
            </nav>
            <div className="border-t px-4 py-4">
              <div className="flex items-center">
                <UserIcon className="h-8 w-8 rounded-full bg-muted p-1" />
                <div className="ml-3">
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <Button variant="ghost" className="mt-4 w-full justify-start" onClick={() => signOut()}>
                <LogOutIcon className="mr-3 h-5 w-5" />
                Sign out
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Top navigation */}
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="flex h-16 items-center px-4 sm:px-6 lg:px-8">
          <Button variant="ghost" size="icon" className="mr-2 lg:hidden" onClick={() => setIsMobileMenuOpen(true)}>
            <MenuIcon className="h-6 w-6" />
            <span className="sr-only">Open menu</span>
          </Button>
          <div className="flex flex-1 items-center justify-between">
            <div className="hidden lg:block">
              <Link href="/dashboard" className="flex items-center">
                <span className="text-xl font-bold">AI Creativity Assistant</span>
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <div className="hidden md:flex md:items-center md:gap-4">
                <div className="flex items-center gap-2">
                  <UserIcon className="h-8 w-8 rounded-full bg-muted p-1" />
                  <div>
                    <p className="text-sm font-medium">{user.name}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => signOut()}>
                  <LogOutIcon className="mr-2 h-4 w-4" />
                  Sign out
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex flex-1">
        {/* Desktop sidebar */}
        <div className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r">
          <nav className="flex flex-1 flex-col px-4 py-6">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`group mb-2 flex items-center rounded-md px-2 py-2 text-sm font-medium ${
                  pathname === item.href ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
                }`}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}

