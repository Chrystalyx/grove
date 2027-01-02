import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authService } from '@/services'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('grove_token'))
  const [user, setUser] = useState(() => {
    const cached = localStorage.getItem('grove_user')
    if (cached) {
      try {
        return JSON.parse(cached)
      } catch {
        return null
      }
    }
    return null
  })
  const [isLoading, setIsLoading] = useState(true)

  const verifySession = useCallback(async () => {
    const savedToken = localStorage.getItem('grove_token')
    if (!savedToken) {
      setUser(null)
      setToken(null)
      setIsLoading(false)
      return
    }

    try {
      const response = await authService.getCurrentUser()
      if (response && response.data) {
        setUser(response.data)
        localStorage.setItem('grove_user', JSON.stringify(response.data))
      }
    } catch {
      localStorage.removeItem('grove_token')
      localStorage.removeItem('grove_user')
      setUser(null)
      setToken(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    verifySession()
  }, [verifySession])

  const login = async (username, password, recaptchaToken = null) => {
    const response = await authService.login({
      username,
      password,
      ...(recaptchaToken ? { recaptchaToken } : {}),
    })
    const { token: receivedToken, user: receivedUser } = response.data

    localStorage.setItem('grove_token', receivedToken)
    localStorage.setItem('grove_user', JSON.stringify(receivedUser))

    setToken(receivedToken)
    setUser(receivedUser)
    return receivedUser
  }

  const logout = async () => {
    try {
      await authService.logout()
    } catch {
      // Proceed with local eviction even if network request fails
    } finally {
      localStorage.removeItem('grove_token')
      localStorage.removeItem('grove_user')
      setToken(null)
      setUser(null)
      window.history.replaceState(null, '', '/grove-portal')
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    isLoading,
    login,
    logout,
    verifySession,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
