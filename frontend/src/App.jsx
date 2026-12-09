
import { useState } from 'react'
import api from './services/api'

import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Dashboard from './components/Dashboard'
import Tickets from './components/Tickets'
import CreateTicket from './components/CreateTicket'
import SupportStaff from './components/SupportStaff'
import Reports from './components/Reports'
import Users from './components/Users'
import Settings from './components/Settings'
import ResetPassword from './components/ResetPassword'

import './App.css'

function App() {
  // Restore the logged-in user from localStorage.
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('helpdesk_user')
      return savedUser ? JSON.parse(savedUser) : null
    } catch (error) {
      console.error('Unable to restore user session:', error)
      localStorage.removeItem('helpdesk_user')
      return null
    }
  })

  const [activePage, setActivePage] = useState('Dashboard')
  const [collapsed, setCollapsed] = useState(false)

  // Temporary password-reset information.
  // This is kept in React memory only.
  const [resetContext, setResetContext] = useState(null)

  const [loginData, setLoginData] = useState({
    username: '',
    password: '',
  })

  const [loginError, setLoginError] = useState('')
  const [loading, setLoading] = useState(false)

  // Role permissions.
  const isAdmin =
    user?.role === 'ADMIN' || user?.is_superuser === true

  const isSupport = user?.role === 'SUPPORT'
  const isOrdinaryUser = user?.role === 'USER'

  // Start administrator-assisted password reset.
  const handleStartPasswordReset = (resetData) => {
    if (
      !isAdmin ||
      !resetData?.uid ||
      !resetData?.token ||
      !resetData?.user
    ) {
      setResetContext(null)
      setActivePage('Users')
      return
    }

    setResetContext(resetData)
    setActivePage('Reset Password')
  }

  // Cancel password reset and return to User Management.
  const handleCancelPasswordReset = () => {
    setResetContext(null)
    setActivePage('Users')
  }

  // Password reset completed successfully.
  const handlePasswordResetSuccess = () => {
    setResetContext(null)
    setActivePage('Users')
  }

  // Login.
  const handleLogin = async (e) => {
    e.preventDefault()

    setLoginError('')
    setLoading(true)

    try {
      const response = await api.post('auth/login/', loginData)

      const loggedInUser = response.data.user
      const token = response.data.token

      if (!loggedInUser || !token) {
        throw new Error('Invalid login response from server.')
      }

      localStorage.setItem('helpdesk_token', token)

      localStorage.setItem(
        'helpdesk_user',
        JSON.stringify(loggedInUser)
      )

      setUser(loggedInUser)
      setActivePage('Dashboard')
      setResetContext(null)

      setLoginData({
        username: '',
        password: '',
      })

    } catch (error) {
      console.error('Login error:', error)

      setLoginError(
        error.response?.data?.detail ||
        error.response?.data?.non_field_errors?.[0] ||
        error.message ||
        'Login failed. Please check your username and password.'
      )

    } finally {
      setLoading(false)
    }
  }

  // Logout.
  const handleLogout = async () => {
    try {
      await api.post('auth/logout/')

    } catch (error) {
      console.error('Logout request error:', error)

    } finally {
      localStorage.removeItem('helpdesk_token')
      localStorage.removeItem('helpdesk_user')

      setUser(null)
      setActivePage('Dashboard')
      setLoginError('')
      setResetContext(null)

      setLoginData({
        username: '',
        password: '',
      })
    }
  }

  // Handle login form inputs.
  const handleLoginChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value,
    })
  }

  // Login screen.
  if (!user) {
    return (
      <div className="login-page d-flex align-items-center justify-content-center min-vh-100">

        <div
          className="card border-0 shadow-lg rounded-4"
          style={{ width: '100%', maxWidth: '440px' }}
        >

          <div className="card-body p-4 p-md-5">

            {/* Branding */}
            <div className="text-center mb-4">

              <img
                src="/stern-logo.webp"
                alt="Stern Ideas Solutions"
                style={{
                  maxWidth: '180px',
                  maxHeight: '90px',
                  objectFit: 'contain',
                }}
                className="mb-3"
              />

              <h3
                className="fw-bold mb-2"
                style={{ color: '#041B4E' }}
              >
                HelpDesk
              </h3>

              <p className="text-muted mb-1">
                IT Support Ticket Management System
              </p>

              <small className="text-muted">
                Report. Track. Manage. Resolve.
              </small>

            </div>

            {/* Welcome */}
            <div className="mb-4">

              <h5
                className="fw-bold"
                style={{ color: '#041B4E' }}
              >
                Welcome Back
              </h5>

              <p className="text-muted small mb-0">
                Sign in to access your HelpDesk dashboard.
              </p>

            </div>

            {/* Login Error */}
            {loginError && (
              <div className="alert alert-danger" role="alert">
                <i className="bi bi-exclamation-circle me-2"></i>
                {loginError}
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleLogin}>

              {/* Username */}
              <div className="mb-3">

                <label className="form-label fw-semibold">
                  Username
                </label>

                <div className="input-group">

                  <span className="input-group-text bg-white">
                    <i className="bi bi-person text-muted"></i>
                  </span>

                  <input
                    type="text"
                    name="username"
                    className="form-control"
                    placeholder="Enter your username"
                    value={loginData.username}
                    onChange={handleLoginChange}
                    required
                    autoComplete="username"
                  />

                </div>

              </div>

              {/* Password */}
              <div className="mb-4">

                <label className="form-label fw-semibold">
                  Password
                </label>

                <div className="input-group">

                  <span className="input-group-text bg-white">
                    <i className="bi bi-lock text-muted"></i>
                  </span>

                  <input
                    type="password"
                    name="password"
                    className="form-control"
                    placeholder="Enter your password"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    required
                    autoComplete="current-password"
                  />

                </div>

              </div>

              {/* Sign In Button */}
              <button
                type="submit"
                className="btn btn-primary w-100 py-2 fw-semibold"
                disabled={loading}
              >

                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Signing in...
                  </>
                ) : (
                  <>
                    <i className="bi bi-box-arrow-in-right me-2"></i>
                    Sign In
                  </>
                )}

              </button>

            </form>

            {/* Footer */}
            <div className="text-center mt-4">

              <small className="text-muted">
                Powered by Stern Ideas Solutions
              </small>

            </div>

          </div>

        </div>

      </div>
    )
  }

  // Dashboard application.
  return (
    <div className="app-container">

      {/* Sidebar */}
      <Sidebar
        user={user}
        activePage={activePage}
        setActivePage={setActivePage}
        onLogout={handleLogout}
        collapsed={collapsed}
      />

      <main className="main-content">

        {/* Topbar */}
        <Topbar
          user={user}
          activePage={activePage}
          onToggleSidebar={() =>
            setCollapsed((previous) => !previous)
          }
          onLogout={handleLogout}
        />

        <div className="page-content">

          {/* Dashboard */}
          {activePage === 'Dashboard' && (
            <Dashboard user={user} />
          )}

          {/* Tickets */}
          {(activePage === 'All Tickets' ||
            activePage === 'Assigned Tickets' ||
            activePage === 'My Tickets') && (
            <Tickets user={user} />
          )}

          {/* Create Ticket */}
          {activePage === 'Create Ticket' && (
            <CreateTicket
              user={user}
              onTicketCreated={() => {
                if (isAdmin) {
                  setActivePage('All Tickets')
                } else if (isSupport) {
                  setActivePage('Assigned Tickets')
                } else {
                  setActivePage('My Tickets')
                }
              }}
            />
          )}

          {/* Support Staff Directory - ADMIN ONLY */}
          {activePage === 'Support Staff' && isAdmin && (
            <SupportStaff user={user} />
          )}

          {/* Reports and Analytics - ADMIN ONLY */}
          {activePage === 'Reports' && isAdmin && (
            <Reports user={user} />
          )}

          {/* User Management - ADMIN ONLY */}
          {activePage === 'Users' && isAdmin && (
            <Users
              currentUser={user}
              onStartPasswordReset={handleStartPasswordReset}
            />
          )}

          {/* In-App Password Reset - ADMIN ONLY */}
          {activePage === 'Reset Password' && isAdmin && (
            resetContext ? (
              <ResetPassword
                uid={resetContext.uid}
                token={resetContext.token}
                user={resetContext.user}
                onCancel={handleCancelPasswordReset}
                onSuccess={handlePasswordResetSuccess}
              />
            ) : (
              <div className="alert alert-warning">
                <p className="mb-2">
                  No active password-reset request was found.
                </p>

                <button
                  className="btn btn-primary"
                  onClick={() => setActivePage('Users')}
                >
                  Return to User Management
                </button>
              </div>
            )
          )}

          {/* Account Settings - ALL AUTHENTICATED USERS */}
          {activePage === 'Settings' && (
            <Settings user={user} />
          )}

          {/* Restricted Page Fallbacks */}
          {activePage === 'Support Staff' && !isAdmin && (
            <div className="alert alert-danger">
              Access restricted. Only administrators can view the support staff directory.
            </div>
          )}

          {activePage === 'Reports' && !isAdmin && (
            <div className="alert alert-danger">
              Access restricted. Only administrators can view reports.
            </div>
          )}

          {(activePage === 'Users' ||
            activePage === 'Reset Password') && !isAdmin && (
            <div className="alert alert-danger">
              Access restricted. Only administrators can manage users and reset passwords.
            </div>
          )}

        </div>

        {/* Footer */}
        <footer className="app-footer text-center py-3 mt-auto">

          <small className="text-muted">
            © {new Date().getFullYear()} Stern Ideas Solutions.
            {' '}THINK | INNOVATE | SOLVE | CONNECT
          </small>

        </footer>

      </main>

    </div>
  )
}

export default App
