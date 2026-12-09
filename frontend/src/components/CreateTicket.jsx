
import { useState } from 'react'
import api from '../services/api'

function CreateTicket({ onTicketCreated }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'HARDWARE',
    priority: 'MEDIUM',
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setSuccess(false)

    try {
      setLoading(true)

      const response = await api.post('tickets/', formData)

      setSuccess(true)
      setMessage(
        `Ticket ${response.data.ticket_number} submitted successfully!`
      )

      setFormData({
        title: '',
        description: '',
        category: 'HARDWARE',
        priority: 'MEDIUM',
      })

      if (onTicketCreated) {
        onTicketCreated()
      }
    } catch (error) {
      const errors = error.response?.data

      setMessage(
        errors?.detail ||
        'Unable to submit ticket. Please check your information.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="create-ticket-page">

      {/* Page Heading */}
      <div className="mb-4">
        <div className="d-flex align-items-center gap-2 mb-2">
          <span
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: '#E0F7FC',
              color: '#0284C7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '19px',
            }}
          >
            <i className="bi bi-plus-circle"></i>
          </span>

          <span
            style={{
              color: '#00A8D6',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '1px',
              textTransform: 'uppercase',
            }}
          >
            HelpDesk Support
          </span>
        </div>

        <h4
          className="fw-bold mb-2"
          style={{ color: '#063A91' }}
        >
          Create Support Ticket
        </h4>

        <p className="mb-0" style={{ color: '#718096' }}>
          Report a technical issue and our IT support team will assist you.
        </p>
      </div>

      {/* Ticket Form */}
      <div
        className="card border-0"
        style={{
          borderRadius: '16px',
          boxShadow: '0 4px 18px rgba(16, 29, 53, 0.06)',
          overflow: 'hidden',
        }}
      >
        {/* Card Header */}
        <div
          className="px-4 py-3 d-flex align-items-center gap-2"
          style={{
            background: '#063A91',
            borderBottom: '4px solid #00BCEB',
          }}
        >
          <i
            className="bi bi-pencil-square"
            style={{ color: '#00BCEB', fontSize: '19px' }}
          ></i>

          <h6 className="mb-0 fw-bold text-white">
            Ticket Information
          </h6>
        </div>

        <div className="card-body p-4">
          <form onSubmit={handleSubmit}>

            {/* Ticket Title */}
            <div className="mb-4">
              <label
                className="form-label fw-semibold"
                style={{ color: '#172B4D', fontSize: '14px' }}
              >
                Ticket Title <span style={{ color: '#DC2626' }}>*</span>
              </label>

              <input
                type="text"
                name="title"
                className="form-control"
                placeholder="e.g. Computer not starting"
                value={formData.title}
                onChange={handleChange}
                required
                maxLength={200}
                style={{
                  minHeight: '46px',
                  borderRadius: '9px',
                  border: '1px solid #DCE4EF',
                  fontSize: '14px',
                }}
              />

              <small className="text-muted">
                Provide a short and clear title for your issue.
              </small>
            </div>

            {/* Description */}
            <div className="mb-4">
              <label
                className="form-label fw-semibold"
                style={{ color: '#172B4D', fontSize: '14px' }}
              >
                Description <span style={{ color: '#DC2626' }}>*</span>
              </label>

              <textarea
                name="description"
                className="form-control"
                rows="5"
                placeholder="Describe the technical problem, when it started, and any error messages you have received..."
                value={formData.description}
                onChange={handleChange}
                required
                style={{
                  borderRadius: '9px',
                  border: '1px solid #DCE4EF',
                  fontSize: '14px',
                  resize: 'vertical',
                }}
              ></textarea>

              <small className="text-muted">
                Include as much detail as possible to help the support team.
              </small>
            </div>

            {/* Category and Priority */}
            <div className="row">

              <div className="col-md-6 mb-4">
                <label
                  className="form-label fw-semibold"
                  style={{ color: '#172B4D', fontSize: '14px' }}
                >
                  <i className="bi bi-grid me-2" style={{ color: '#00A8D6' }}></i>
                  Category
                </label>

                <select
                  name="category"
                  className="form-select"
                  value={formData.category}
                  onChange={handleChange}
                  style={{
                    minHeight: '46px',
                    borderRadius: '9px',
                    border: '1px solid #DCE4EF',
                    fontSize: '14px',
                  }}
                >
                  <option value="HARDWARE">Hardware</option>
                  <option value="SOFTWARE">Software</option>
                  <option value="NETWORK">Network</option>
                  <option value="EMAIL">Email</option>
                  <option value="PRINTER">Printer</option>
                  <option value="ACCOUNT">Account</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="col-md-6 mb-4">
                <label
                  className="form-label fw-semibold"
                  style={{ color: '#172B4D', fontSize: '14px' }}
                >
                  <i className="bi bi-flag me-2" style={{ color: '#00A8D6' }}></i>
                  Priority
                </label>

                <select
                  name="priority"
                  className="form-select"
                  value={formData.priority}
                  onChange={handleChange}
                  style={{
                    minHeight: '46px',
                    borderRadius: '9px',
                    border: '1px solid #DCE4EF',
                    fontSize: '14px',
                  }}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>

            </div>

            {/* Information Note */}
            <div
              className="d-flex align-items-start gap-2 p-3 mb-4"
              style={{
                background: '#EFF8FF',
                border: '1px solid #D7EAFE',
                borderRadius: '10px',
              }}
            >
              <i
                className="bi bi-info-circle-fill"
                style={{ color: '#0284C7', marginTop: '2px' }}
              ></i>

              <small style={{ color: '#315477', lineHeight: 1.6 }}>
                Your ticket will be recorded in the HelpDesk system.
                The IT support team will review and respond to your request.
              </small>
            </div>

            {/* Success or Error Message */}
            {message && (
              <div
                className={`alert ${
                  success ? 'alert-success' : 'alert-danger'
                } d-flex align-items-center gap-2`}
                role="alert"
                style={{ borderRadius: '9px', fontSize: '14px' }}
              >
                <i
                  className={`bi ${
                    success ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'
                  }`}
                ></i>
                {message}
              </div>
            )}

            {/* Submit Button */}
            <div className="d-flex justify-content-end">
              <button
                type="submit"
                disabled={loading}
                className="btn px-4 py-2 fw-semibold"
                style={{
                  background: loading ? '#718096' : '#063A91',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '9px',
                  minHeight: '46px',
                  boxShadow: '0 3px 10px rgba(6, 58, 145, 0.18)',
                  transition: 'all 0.2s ease',
                }}
              >
                <i className="bi bi-send-fill me-2"></i>
                {loading ? 'Submitting Ticket...' : 'Submit Ticket'}
              </button>
            </div>

          </form>
        </div>
      </div>

      {/* Footer Note */}
      <div className="text-center mt-3">
        <small style={{ color: '#94A3B8' }}>
          <i className="bi bi-shield-check me-1"></i>
          Your support request is securely recorded.
        </small>
      </div>

    </div>
  )
}

export default CreateTicket
