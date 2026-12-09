
import { useState } from 'react'
import api from '../services/api'

function Settings({ user }) {
  const [formData, setFormData] = useState({
    current_password: '',
    new_password: '',
    confirm_new_password: '',
  })

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })

    setError('')
    setSuccess('')
  }

  const togglePassword = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }))
  }

  const getErrorMessage = (data) => {
    if (!data) {
      return 'Unable to change your password. Please try again.'
    }

    if (typeof data.detail === 'string') {
      return data.detail
    }

    if (typeof data === 'string') {
      return data
    }

    return Object.entries(data)
      .map(([field, messages]) => {
        const label = field
          .replaceAll('_', ' ')
          .replace(/\b\w/g, (letter) => letter.toUpperCase())

        const message = Array.isArray(messages)
          ? messages.join(' ')
          : String(messages)

        return `${label}: ${message}`
      })
      .join(' ')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (
      formData.new_password !==
      formData.confirm_new_password
    ) {
      setError('Your new passwords do not match.')
      return
    }

    if (formData.new_password.length < 8) {
      setError('Your new password must contain at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      const response = await api.post(
        'auth/change-password/',
        formData
      )

      const newToken = response.data.token

      if (!newToken) {
        throw new Error(
          'Password changed, but the server did not return a new authentication token. Please contact your administrator.'
        )
      }

      // Save the rotated authentication token.
      localStorage.setItem('helpdesk_token', newToken)

      setSuccess(
        response.data.message ||
        'Your password has been changed successfully.'
      )

      setFormData({
        current_password: '',
        new_password: '',
        confirm_new_password: '',
      })

      setShowPasswords({
        current: false,
        new: false,
        confirm: false,
      })

    } catch (err) {
      console.error('Password change error:', err)

      setError(
        getErrorMessage(err.response?.data) ||
        err.message ||
        'Unable to change your password. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const passwordFields = [
    {
      name: 'current_password',
      label: 'Current Password',
      placeholder: 'Enter your current password',
      field: 'current',
      autoComplete: 'current-password',
    },
    {
      name: 'new_password',
      label: 'New Password',
      placeholder: 'Enter your new password',
      field: 'new',
      autoComplete: 'new-password',
    },
    {
      name: 'confirm_new_password',
      label: 'Confirm New Password',
      placeholder: 'Confirm your new password',
      field: 'confirm',
      autoComplete: 'new-password',
    },
  ]

  return (
    <div className="container-fluid px-0">

      {/* Page Heading */}
      <div className="mb-4">
        <h3
          className="fw-bold mb-2"
          style={{ color: '#041B4E' }}
        >
          Account Settings
        </h3>

        <p className="text-muted mb-0">
          Manage your account security and password.
        </p>
      </div>

      <div className="row g-4">

        {/* Account Information */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body p-4">

              <div
                className="rounded-circle d-flex align-items-center justify-content-center mb-3"
                style={{
                  width: '65px',
                  height: '65px',
                  backgroundColor: '#E8F2FF',
                  color: '#0449B7',
                  fontSize: '26px',
                }}
              >
                <i className="bi bi-person-fill"></i>
              </div>

              <h5
                className="fw-bold mb-1"
                style={{ color: '#041B4E' }}
              >
                Account Information
              </h5>

              <p className="text-muted small mb-4">
                Your HelpDesk account details.
              </p>

              <div className="mb-3">
                <small className="text-muted d-block">
                  Username
                </small>

                <strong>{user?.username || 'N/A'}</strong>
              </div>

              <div className="mb-3">
                <small className="text-muted d-block">
                  Email Address
                </small>

                <strong>{user?.email || 'Not provided'}</strong>
              </div>

              <div className="mb-3">
                <small className="text-muted d-block">
                  Account Role
                </small>

                <span className="badge bg-primary">
                  {user?.role || 'USER'}
                </span>
              </div>

              <div>
                <small className="text-muted d-block">
                  Account Status
                </small>

                <span className="badge bg-success">
                  Active
                </span>
              </div>

            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">

              <div className="d-flex align-items-center gap-3 mb-4">

                <div
                  className="rounded-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: '48px',
                    height: '48px',
                    backgroundColor: '#E8F2FF',
                    color: '#0449B7',
                    fontSize: '22px',
                  }}
                >
                  <i className="bi bi-shield-lock"></i>
                </div>

                <div>
                  <h5
                    className="fw-bold mb-1"
                    style={{ color: '#041B4E' }}
                  >
                    Change Password
                  </h5>

                  <small className="text-muted">
                    Update your account password securely.
                  </small>
                </div>

              </div>

              {success && (
                <div
                  className="alert alert-success"
                  role="alert"
                >
                  <i className="bi bi-check-circle-fill me-2"></i>
                  {success}
                </div>
              )}

              {error && (
                <div
                  className="alert alert-danger"
                  role="alert"
                >
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>

                {passwordFields.map((item) => (
                  <div className="mb-3" key={item.name}>

                    <label className="form-label fw-semibold">
                      {item.label}
                    </label>

                    <div className="input-group">

                      <input
                        type={
                          showPasswords[item.field]
                            ? 'text'
                            : 'password'
                        }
                        name={item.name}
                        className="form-control py-2"
                        placeholder={item.placeholder}
                        value={formData[item.name]}
                        onChange={handleChange}
                        autoComplete={item.autoComplete}
                        required
                        disabled={loading}
                      />

                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() =>
                          togglePassword(item.field)
                        }
                        aria-label={
                          showPasswords[item.field]
                            ? 'Hide password'
                            : 'Show password'
                        }
                      >
                        <i
                          className={
                            showPasswords[item.field]
                              ? 'bi bi-eye-slash'
                              : 'bi bi-eye'
                          }
                        ></i>
                      </button>

                    </div>
                  </div>
                ))}

                <div className="alert alert-info small">
                  <i className="bi bi-info-circle me-2"></i>

                  Your new password must contain at least
                  8 characters and satisfy the server's
                  password security rules.
                </div>

                <button
                  type="submit"
                  className="btn btn-primary px-4 py-2 fw-semibold"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Updating Password...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-shield-check me-2"></i>
                      Change Password
                    </>
                  )}
                </button>

              </form>

            </div>
          </div>
        </div>

      </div>

    </div>
  )
}

export default Settings
