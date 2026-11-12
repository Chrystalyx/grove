import React from 'react'
import Navbar from './navbar'
import Footer from './footer'

export default function UserLayout({ children, showFooter = true }) {
  return (
    <div className="user-layout min-h-screen flex flex-col overflow-x-clip bg-white font-user-body text-forest antialiased selection:bg-lime-300 selection:text-forest">
      <Navbar />
      <div className="flex-1">
        {children}
      </div>
      {showFooter && <Footer />}
    </div>
  )
}

export { UserLayout, Navbar, Footer }
