
import { useEffect, useMemo, useState } from 'react'
import api from '../services/api'

function SupportStaff({ user }) {
  const [staff, setStaff] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchSupportStaff = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get('auth/support-staff/')

        setStaff(Array.isArray(response.data) ? response.data : [])
      } catch (err) {
        console.error('Support staff loading error:', err)

        setError(
          err.response?.data?.detail ||
          'Unable to load support staff. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    if (user?.role === 'ADMIN') {
      fetchSupportStaff()
    } else {
      setLoading(false)
    }
  }, [user])

  const filteredStaff = useMemo(() => {
    const query = search.toLowerCase().trim()

    if (!query) return staff

    return staff.filter((member) => {
      const fullName =
        `${member.first_name || ''} ${member.last_name || ''}`.toLowerCase()

      return (
        member.username?.toLowerCase().includes(query) ||
        member.email?.toLowerCase().includes(query) ||
        fullName.includes(query)
      )
    })
  }, [staff, search])

  const getInitials = (member) => {
    const first = member.first_name?.charAt(0) || ''
    const last = member.last_name?.charAt(0) || ''

    return (first + last).toUpperCase() ||
      member.username?.charAt(0).toUpperCase() ||
      'S'
  }

  if (user?.role !== 'ADMIN') {
    return (
      <div
        className="card border-0 p-4"
        style={{
          borderRadius: '14px',
          boxShadow: '0 4px 18px rgba(16, 29, 53, 0.06)',
        }}
      >
        <div className="d-flex align-items-center gap-3 mb-3">
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: '#FEE2E2',
              color: '#DC2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '22px',
            }}
          >
            <i className="bi bi-shield-lock-fill"></i>
          </div>

          <h5 className="fw-bold mb-0" style={{ color: '#063A91' }}>
            Access Restricted
          </h5>
        </div>

        <p className="text-muted mb-0">
          Only administrators can view the support staff directory.
        </p>
      </div>
    )
  }

  return (
    <div className="support-staff-page">

      {/* Page Heading */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <div className="d-flex align-items-center gap-2 mb-2">
            <i
              className="bi bi-people-fill"
              style={{ color: '#00BCEB', fontSize: '19px' }}
            ></i>

            <span
              style={{
                color: '#00A8D6',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '1px',
                textTransform: 'uppercase',
              }}
            >
              Team Management
            </span>
          </div>

          <h3 className="fw-bold mb-1" style={{ color: '#063A91' }}>
            Support Staff
          </h3>

          <p className="text-muted mb-0">
            View and monitor registered IT support team members.
          </p>
        </div>

        <span
          className="badge rounded-pill px-3 py-2"
          style={{
            backgroundColor: '#E0F7FC',
            color: '#036B91',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          <i className="bi bi-headset me-2"></i>
          Staff Directory
        </span>
      </div>

      {/* Summary Card */}
      <div className="row g-3 mb-4">
        <div className="col-md-6 col-xl-4">
          <div
            className="card border-0 h-100"
            style={{
              borderRadius: '14px',
              boxShadow: '0 4px 18px rgba(16, 29, 53, 0.06)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '4px',
                background: '#00BCEB',
              }}
            ></div>

            <div className="card-body p-4 d-flex align-items-center">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center me-3"
                style={{
                  width: '55px',
                  height: '55px',
                  backgroundColor: '#E0F7FC',
                  color: '#0284C7',
                  fontSize: '23px',
                }}
              >
                <i className="bi bi-headset"></i>
              </div>

              <div>
                <p
                  className="mb-1 small"
                  style={{ color: '#718096', fontWeight: 600 }}
                >
                  Total Support Staff
                </p>

                <h3 className="fw-bold mb-0" style={{ color: '#063A91' }}>
                  {loading ? '...' : staff.length}
                </h3>

                <small style={{ color: '#94A3B8' }}>
                  Registered team members
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Staff Directory */}
      <div
        className="card border-0"
        style={{
          borderRadius: '15px',
          boxShadow: '0 4px 18px rgba(16, 29, 53, 0.06)',
          overflow: 'hidden',
        }}
      >
        <div
          className="card-header border-0 px-4 py-3"
          style={{
            background: '#FFFFFF',
            borderBottom: '1px solid #E6EAF0',
          }}
        >
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">

            <div>
              <h5 className="fw-bold mb-1" style={{ color: '#063A91' }}>
                <i
                  className="bi bi-person-lines-fill me-2"
                  style={{ color: '#00A8D6' }}
                ></i>
                Support Team Directory
              </h5>

              <p className="text-muted small mb-0">
                Registered support personnel
              </p>
            </div>

            <div style={{ minWidth: '240px', maxWidth: '320px', width: '100%' }}>
              <div className="input-group">
                <span
                  className="input-group-text"
                  style={{
                    background: '#F3F7FC',
                    border: '1px solid #DCE4EF',
                    borderRight: 'none',
                    borderRadius: '9px 0 0 9px',
                  }}
                >
                  <i className="bi bi-search" style={{ color: '#00A8D6' }}></i>
                </span>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Search support staff..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    border: '1px solid #DCE4EF',
                    borderLeft: 'none',
                    borderRadius: '0 9px 9px 0',
                    fontSize: '13px',
                  }}
                />
              </div>
            </div>

          </div>
        </div>

        <div className="card-body p-4">

          {/* Error Message */}
          {error && (
            <div
              className="alert alert-danger d-flex align-items-center gap-2"
              style={{ borderRadius: '9px' }}
            >
              <i className="bi bi-exclamation-triangle-fill"></i>
              {error}
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="text-center py-5">
              <div
                className="spinner-border mb-3"
                style={{ color: '#00A8D6' }}
              ></div>

              <p className="text-muted mb-0">
                Loading support staff...
              </p>
            </div>

          ) : !error && filteredStaff.length === 0 ? (

            /* Empty State */
            <div className="text-center py-5">
              <div
                className="mx-auto mb-3 d-flex align-items-center justify-content-center"
                style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: '50%',
                  background: '#E0F7FC',
                  color: '#0284C7',
                  fontSize: '28px',
                }}
              >
                <i className="bi bi-people"></i>
              </div>

              <h6 className="fw-bold" style={{ color: '#063A91' }}>
                {search
                  ? 'No matching staff found'
                  : 'No support staff registered'}
              </h6>

              <p className="text-muted small mb-0">
                {search
                  ? 'Try another search term.'
                  : 'Support staff members will appear here once registered.'}
              </p>
            </div>

          ) : !error ? (

            /* Staff Table */
            <div className="table-responsive">
              <table className="table align-middle mb-0">

                <thead>
                  <tr style={{ background: '#F3F7FC' }}>
                    <th
                      className="py-3"
                      style={{ color: '#063A91', fontSize: '12px' }}
                    >
                      STAFF MEMBER
                    </th>

                    <th
                      className="py-3"
                      style={{ color: '#063A91', fontSize: '12px' }}
                    >
                      USERNAME
                    </th>

                    <th
                      className="py-3"
                      style={{ color: '#063A91', fontSize: '12px' }}
                    >
                      EMAIL ADDRESS
                    </th>

                    <th
                      className="py-3"
                      style={{ color: '#063A91', fontSize: '12px' }}
                    >
                      ROLE
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStaff.map((member) => (
                    <tr key={member.id}>

                      <td className="py-3">
                        <div className="d-flex align-items-center">
                          <div
                            className="rounded-circle d-flex align-items-center justify-content-center me-3 fw-bold"
                            style={{
                              width: '43px',
                              height: '43px',
                              minWidth: '43px',
                              background: '#E0F7FC',
                              color: '#036B91',
                              border: '1px solid #BCEFFA',
                              fontSize: '13px',
                            }}
                          >
                            {getInitials(member)}
                          </div>

                          <div>
                            <div
                              className="fw-semibold"
                              style={{ color: '#172B4D', fontSize: '14px' }}
                            >
                              {`${member.first_name || ''} ${member.last_name || ''}`.trim() ||
                                member.username}
                            </div>

                            <small className="text-muted">
                              Support Team Member
                            </small>
                          </div>
                        </div>
                      </td>

                      <td style={{ color: '#475569', fontSize: '13px' }}>
                        {member.username}
                      </td>

                      <td style={{ color: '#475569', fontSize: '13px' }}>
                        {member.email || (
                          <span className="text-muted">Not provided</span>
                        )}
                      </td>

                      <td>
                        <span
                          className="badge rounded-pill px-3 py-2"
                          style={{
                            background: '#E0F7FC',
                            color: '#036B91',
                            fontSize: '11px',
                            fontWeight: 700,
                          }}
                        >
                          <i className="bi bi-headset me-1"></i>
                          SUPPORT
                        </span>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          ) : null}

          {/* Directory Footer */}
          {!loading && !error && (
            <div
              className="d-flex justify-content-between align-items-center mt-3 pt-3"
              style={{ borderTop: '1px solid #E6EAF0' }}
            >
              <small className="text-muted">
                Showing <strong style={{ color: '#063A91' }}>
                  {filteredStaff.length}
                </strong> of {staff.length} support staff
              </small>

              <small style={{ color: '#94A3B8' }}>
                <i className="bi bi-shield-check me-1"></i>
                Administrator view
              </small>
            </div>
          )}

        </div>
      </div>

    </div>
  )
}

export default SupportStaff
