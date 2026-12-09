
import { useState } from 'react'
import api from '../services/api'

function ResetPassword({
  uid,
  token,
  user,
  onCancel,
  onSuccess,
}) {
  const [formData, setFormData] = useState({
    new_password: '',
    confirm_new_password: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [passwordErrors, setPasswordErrors] = useState([])

  // Handle input changes.
  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }))

    setErrorMessage('')
    setPasswordErrors([])
  }

  // Extract useful error messages from Django REST Framework.
  const getErrorMessage = (error) => {
    const data = error.response?.data

    if (!data) {
      return 'Unable to connect to the server. Please try again.'
    }

    if (typeof data === 'string') {
      return data
    }

    if (data.detail) {
      return data.detail
    }

    if (data.non_field_errors) {
      return Array.isArray(data.non_field_errors)
        ? data.non_field_errors.join(' ')
        : data.non_field_errors
    }

    if (data.new_password) {
      const messages = Array.isArray(data.new_password)
        ? data.new_password
        : [data.new_password]

      setPasswordErrors(messages)
      return 'Please correct the password requirements below.'
    }

    if (data.confirm_new_password) {
      const messages = Array.isArray(data.confirm_new_password)
        ? data.confirm_new_password
        : [data.confirm_new_password]

      return messages.join(' ')
    }

    return 'Password reset failed. Please check the details and try again.'
  }

  // Submit the new password.
  const handleSubmit = async (e) => {
    e.preventDefault()

    setErrorMessage('')
    setSuccessMessage('')
    setPasswordErrors([])

    // Check reset credentials received from App.jsx.
    if (!uid || !token) {
      setErrorMessage(
        'The password-reset request is missing or invalid. Please cancel and start the reset again.'
      )
      return
    }

    // Check selected user.
    if (!user?.username) {
      setErrorMessage(
        'The selected user could not be identified. Please cancel and try again.'
      )
      return
    }

    // Check password confirmation.
    if (formData.new_password !== formData.confirm_new_password) {
      setErrorMessage('The new passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await api.post(
        'auth/password-reset/confirm/',
        {
          uid,
          token,
          new_password: formData.new_password,
          confirm_new_password: formData.confirm_new_password,
        }
      )

      setSuccessMessage(
        response.data?.message ||
        `The password for ${user.username} has been reset successfully.`
      )

      setFormData({
        new_password: '',
        confirm_new_password: '',
      })

      // Briefly display the success message before returning
      // to User Management.
      setTimeout(() => {
        onSuccess?.()
      }, 1500)

    } catch (error) {
      console.error('Password reset error:', error)

      setErrorMessage(getErrorMessage(error))

    } finally {
      setLoading(false)
    }
  }

  // Cancel and return to User Management.
  const handleCancel = () => {
    if (loading) return

    setFormData({
      new_password: '',
      confirm_new_password: '',
    })

    setErrorMessage('')
    setPasswordErrors([])

    onCancel?.()
  }

  return (
    <div
      className="login-page d-flex align-items-center justify-content-center min-vh-100 py-4"
      style={{
        backgroundColor: '#F4F7FC',
        borderRadius: '12px',
      }}
    >

      <div
        className="card border-0 shadow-lg rounded-4"
        style={{
          width: '100%',
          maxWidth: '520px',
        }}
      >

        <div className="card-body p-4 p-md-5">

          {/* Stern Ideas Solutions Branding */}
          <div className="text-center mb-4">

            <img
              src="/stern-logo.webp"
              alt="Stern Ideas Solutions"
              style={{
                maxWidth: '160px',
                maxHeight: '80px',
                objectFit: 'contain',
              }}
              className="mb-3"
            />

            <h3
              className="fw-bold mb-2"
              style={{
                color: '#041B4E',
              }}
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

          {/* Page Heading */}
          <div className="mb-4">

            <h5
              className="fw-bold"
              style={{
                color: '#041B4E',
              }}
            >
              <i className="bi bi-shield-lock me-2"></i>
              Reset User Password
            </h5>

            <p className="text-muted small mb-3">
              Set a new password for the selected HelpDesk account.
            </p>

            {/* Selected User */}
            <div
              className="p-3 rounded-3"
              style={{
                backgroundColor: '#EEF4FF',
                border: '1px solid #D7E5FF',
              }}
            >
              <div className="d-flex align-items-center">

                <i
                  className="bi bi-person-circle me-3"
                  style={{
                    fontSize: '30px',
                    color: '#0449B7',
                  }}
                ></i>

                <div>
                  <small className="text-muted d-block">
                    Resetting password for
                  </small>

                  <strong style={{ color: '#041B4E' }}>
                    {user?.displayName || user?.username || 'Selected User'}
                  </strong>

                  {user?.displayName &&
                    user?.username &&
                    user.displayName !== user.username && (
                      <small className="text-muted d-block">
                        @{user.username}
                      </small>
                    )}
                </div>

              </div>
            </div>

          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="alert alert-danger" role="alert">
              <i className="bi bi-exclamation-circle me-2"></i>
              {errorMessage}
            </div>
          )}

          {/* Password Validation Errors */}
          {passwordErrors.length > 0 && (
            <div className="alert alert-warning" role="alert">

              <strong>Please check the password requirements:</strong>

              <ul className="mb-0 mt-2">
                {passwordErrors.map((message, index) => (
                  <li key={index}>{message}</li>
                ))}
              </ul>

            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="alert alert-success" role="alert">
              <i className="bi bi-check-circle-fill me-2"></i>
              {successMessage}
              <div className="small mt-2">
                Returning to User Management...
              </div>
            </div>
          )}

          {/* Password Reset Form */}
          {!successMessage && (
            <form onSubmit={handleSubmit}>

              {/* New Password */}
              <div className="mb-3">

                <label className="form-label fw-semibold">
                  New Password
                </label>

                <div className="input-group">

                  <span className="input-group-text bg-white">
                    <i className="bi bi-lock text-muted"></i>
                  </span>

                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="new_password"
                    className="form-control"
                    placeholder="Enter the new password"
                    value={formData.new_password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    disabled={loading}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    <i
                      className={
                        showPassword
                          ? 'bi bi-eye-slash'
                          : 'bi bi-eye'
                      }
                    ></i>
                  </button>

                </div>

                <small className="text-muted">
                  Use at least 8 characters and meet the system's password requirements.
                </small>

              </div>

              {/* Confirm New Password */}
              <div className="mb-4">

                <label className="form-label fw-semibold">
                  Confirm New Password
                </label>

                <div className="input-group">

                  <span className="input-group-text bg-white">
                    <i className="bi bi-shield-lock text-muted"></i>
                  </span>

                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirm_new_password"
                    className="form-control"
                    placeholder="Confirm the new password"
                    value={formData.confirm_new_password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    disabled={loading}
                  />

                </div>

              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="btn btn-primary w-100 py-2 fw-semibold"
                disabled={loading || !uid || !token}
                style={{
                  backgroundColor: '#0449B7',
                  borderColor: '#0449B7',
                }}
              >

                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Resetting Password...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-circle me-2"></i>
                    Reset Password
                  </>
                )}

              </button>

            </form>
          )}

          {/* Cancel */}
          {!successMessage && (
            <div className="text-center mt-3">

              <button
                type="button"
                className="btn btn-link text-decoration-none fw-semibold"
                style={{
                  color: '#0449B7',
                }}
                onClick={handleCancel}
                disabled={loading}
              >
                <i className="bi bi-arrow-left me-2"></i>
                Cancel and Return to User Management
              </button>

            </div>
          )}

          {/* Footer */}
          <div className="text-center mt-4">

            <small className="text-muted">
              Powered by Stern Ideas Solutions
            </small>

            <div className="mt-2">
              <small
                className="text-muted"
                style={{
                  fontSize: '11px',
                }}
              >
                THINK | INNOVATE | SOLVE | CONNECT
              </small>
            </div>

          </div>

        </div>

      </div>

    </div>
  )
}

export default ResetPassword
