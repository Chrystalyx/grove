import React from 'react'
import Navbar from '@/components/user/navbar'
import Footer from '@/components/user/footer'

export default function UserLayout({ children, showFooter = true }) {
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-white font-sans text-forest antialiased selection:bg-lime-300 selection:text-forest">
      <Navbar />
      <div className="flex-1">
        {children}
      </div>
      {showFooter && <Footer />}
    </div>
  )
}
