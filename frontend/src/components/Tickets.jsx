
import { useEffect, useState } from "react";
import api from "../services/api";

function Tickets({ user }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  const [selectedTicket, setSelectedTicket] = useState(null);

  // Ticket status updates
  const [updating, setUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");
  const [updateError, setUpdateError] = useState("");

  // Support staff and ticket assignment
  const [supportStaff, setSupportStaff] = useState([]);
  const [selectedAssignee, setSelectedAssignee] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignmentMessage, setAssignmentMessage] = useState("");
  const [assignmentError, setAssignmentError] = useState("");

  const role = user?.role || "USER";

  const canUpdateStatus = role === "ADMIN" || role === "SUPPORT";

  const pageTitle =
    role === "ADMIN"
      ? "All Tickets"
      : role === "SUPPORT"
      ? "Assigned Tickets"
      : "My Tickets";

  const pageDescription =
    role === "ADMIN"
      ? "View and manage all IT support requests."
      : role === "SUPPORT"
      ? "View and manage IT support tickets assigned to you."
      : "View and track your submitted support requests.";

  // Fetch tickets
  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("tickets/");

      setTickets(
        Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data.results)
          ? response.data.results
          : []
      );
    } catch (err) {
      setError("Unable to load tickets. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch available support staff (Administrators only)
  const fetchSupportStaff = async () => {
    try {
      const response = await api.get("auth/support-staff/");

      setSupportStaff(
        Array.isArray(response.data) ? response.data : []
      );
      setAssignmentError("");
    } catch (err) {
      setAssignmentError(
        "Unable to load support staff. Please refresh the page."
      );
    }
  };

  // Load tickets and support staff
  useEffect(() => {
    fetchTickets();

    if (role === "ADMIN") {
      fetchSupportStaff();
    }
  }, [role]);

  // Search and filter tickets
  const filteredTickets = tickets.filter((ticket) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      ticket.ticket_number?.toLowerCase().includes(searchText) ||
      ticket.title?.toLowerCase().includes(searchText) ||
      ticket.submitted_by_username?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "ALL" || ticket.status === statusFilter;

    const matchesPriority =
      priorityFilter === "ALL" || ticket.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Status badge colours
  const getStatusStyle = (status) => {
    const styles = {
      OPEN: {
        background: "#FFF4DF",
        color: "#B77900",
      },
      IN_PROGRESS: {
        background: "#E0F2FE",
        color: "#0369A1",
      },
      RESOLVED: {
        background: "#DCFCE7",
        color: "#15803D",
      },
      CLOSED: {
        background: "#F1F5F9",
        color: "#475569",
      },
    };

    return styles[status] || {
      background: "#EAF2FF",
      color: "#0449B7",
    };
  };

  // Priority badge colours
  const getPriorityStyle = (priority) => {
    const styles = {
      CRITICAL: {
        background: "#FEE2E2",
        color: "#B91C1C",
      },
      HIGH: {
        background: "#FFEDD5",
        color: "#C2410C",
      },
      MEDIUM: {
        background: "#FEF3C7",
        color: "#92400E",
      },
      LOW: {
        background: "#DCFCE7",
        color: "#15803D",
      },
    };

    return styles[priority] || {
      background: "#F1F5F9",
      color: "#475569",
    };
  };

  // Shared badge appearance
  const badgeStyle = (style) => ({
    display: "inline-block",
    padding: "6px 11px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.3px",
    whiteSpace: "nowrap",
    ...style,
  });

  // Open ticket details
  const openTicketDetails = (ticket) => {
    setSelectedTicket(ticket);

    setSelectedAssignee(
      ticket.assigned_to ? String(ticket.assigned_to) : ""
    );

    setUpdateMessage("");
    setUpdateError("");
    setAssignmentMessage("");
    setAssignmentError("");
  };

  // Close ticket details
  const closeTicketDetails = () => {
    setSelectedTicket(null);
    setSelectedAssignee("");

    setUpdateMessage("");
    setUpdateError("");
    setAssignmentMessage("");
    setAssignmentError("");
  };

  // Update ticket status
  const handleStatusUpdate = async (newStatus) => {
    if (!selectedTicket || !canUpdateStatus) return;

    try {
      setUpdating(true);
      setUpdateMessage("");
      setUpdateError("");

      const response = await api.patch(
        `tickets/${selectedTicket.id}/`,
        { status: newStatus }
      );

      const updatedTicket = response.data;

      setTickets((currentTickets) =>
        currentTickets.map((ticket) =>
          ticket.id === updatedTicket.id ? updatedTicket : ticket
        )
      );

      setSelectedTicket(updatedTicket);

      setUpdateMessage("Ticket status updated successfully.");
    } catch (err) {
      setUpdateError(
        err.response?.data?.detail ||
        "Unable to update ticket status. Please try again."
      );
    } finally {
      setUpdating(false);
    }
  };

  // Assign or unassign a ticket
  const handleAssignTicket = async () => {
    if (!selectedTicket || role !== "ADMIN") return;

    try {
      setAssigning(true);
      setAssignmentMessage("");
      setAssignmentError("");

      const response = await api.patch(
        `tickets/${selectedTicket.id}/`,
        {
          assigned_to: selectedAssignee
            ? Number(selectedAssignee)
            : null,
        }
      );

      const updatedTicket = response.data;

      setTickets((currentTickets) =>
        currentTickets.map((ticket) =>
          ticket.id === updatedTicket.id ? updatedTicket : ticket
        )
      );

      setSelectedTicket(updatedTicket);

      setSelectedAssignee(
        updatedTicket.assigned_to
          ? String(updatedTicket.assigned_to)
          : ""
      );

      setAssignmentMessage(
        "Ticket assignment updated successfully."
      );
    } catch (err) {
      const serverError = err.response?.data;

      setAssignmentError(
        serverError?.assigned_to?.[0] ||
        serverError?.detail ||
        "Unable to assign ticket. Please try again."
      );
    } finally {
      setAssigning(false);
    }
  };

  return (
    <div className="tickets-page">

      {/* PAGE HEADER */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h4
            className="fw-bold mb-1"
            style={{ color: "#063A91" }}
          >
            <i className="bi bi-ticket-detailed me-2"></i>
            {pageTitle}
          </h4>

          <p className="text-muted mb-0">
            {pageDescription}
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={() => {
              fetchTickets();

              if (role === "ADMIN") {
                fetchSupportStaff();
              }
            }}
            disabled={loading}
            style={{ borderRadius: "8px", fontWeight: 600 }}
          >
            <i className="bi bi-arrow-clockwise me-1"></i>
            Refresh
          </button>

          <span
            style={{
              background: "#E0F7FC",
              color: "#0449B7",
              padding: "9px 14px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            {tickets.length} Tickets
          </span>
        </div>
      </div>

      {/* TICKET TABLE CARD */}
      <div
        className="card border-0"
        style={{
          borderRadius: "14px",
          boxShadow: "0 4px 18px rgba(16, 29, 53, 0.06)",
          overflow: "hidden",
        }}
      >
        <div className="card-body p-3 p-md-4">

          {/* SEARCH AND FILTERS */}
          <div className="mb-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <i
                className="bi bi-funnel"
                style={{ color: "#00BCEB", fontSize: "18px" }}
              ></i>

              <h6
                className="fw-bold mb-0"
                style={{ color: "#063A91" }}
              >
                Search and Filter Tickets
              </h6>
            </div>

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <div className="input-group">
                  <span
                    className="input-group-text bg-white"
                    style={{
                      borderColor: "#E6EAF0",
                      borderRadius: "8px 0 0 8px",
                    }}
                  >
                    <i
                      className="bi bi-search"
                      style={{ color: "#00BCEB" }}
                    ></i>
                  </span>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search ticket number, title or user..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                      borderColor: "#E6EAF0",
                      borderRadius: "0 8px 8px 0",
                    }}
                  />
                </div>
              </div>

              <div className="col-12 col-sm-6 col-md-3">
                <select
                  className="form-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="ALL">All Statuses</option>
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>

              <div className="col-12 col-sm-6 col-md-3">
                <select
                  className="form-select"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="ALL">All Priorities</option>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>
            </div>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="alert alert-danger rounded-3">
              <i className="bi bi-exclamation-circle me-2"></i>
              {error}
            </div>
          )}

          {/* LOADING INDICATOR */}
          {loading ? (
            <div className="text-center py-5">
              <div
                className="spinner-border"
                style={{ color: "#00BCEB" }}
                role="status"
              ></div>

              <p className="text-muted mt-3">
                Loading tickets...
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">

                <thead>
                  <tr>
                    <th>Ticket No.</th>
                    <th>Title</th>
                    <th>Submitted By</th>
                    <th>Assigned To</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTickets.length === 0 ? (
                    <tr>
                      <td
                        colSpan="8"
                        className="text-center py-5"
                      >
                        <i
                          className="bi bi-inbox"
                          style={{
                            fontSize: "35px",
                            color: "#00BCEB",
                          }}
                        ></i>

                        <p
                          className="fw-semibold mt-2 mb-1"
                          style={{ color: "#063A91" }}
                        >
                          No Matching Tickets
                        </p>

                        <small className="text-muted">
                          Try adjusting your search or filters.
                        </small>
                      </td>
                    </tr>
                  ) : (
                    filteredTickets.map((ticket) => (
                      <tr key={ticket.id}>

                        <td>
                          <span
                            className="fw-bold"
                            style={{ color: "#0449B7" }}
                          >
                            {ticket.ticket_number}
                          </span>
                        </td>

                        <td>
                          <span
                            className="fw-semibold"
                            style={{ color: "#172B4D" }}
                          >
                            {ticket.title}
                          </span>
                        </td>

                        <td>
                          <span style={{ color: "#64748B" }}>
                            {ticket.submitted_by_username || "N/A"}
                          </span>
                        </td>

                        <td>
                          <span style={{ color: "#64748B" }}>
                            {ticket.assigned_to_username || "Unassigned"}
                          </span>
                        </td>

                        <td>
                          <span
                            style={badgeStyle(
                              getPriorityStyle(ticket.priority)
                            )}
                          >
                            {ticket.priority}
                          </span>
                        </td>

                        <td>
                          <span
                            style={badgeStyle(
                              getStatusStyle(ticket.status)
                            )}
                          >
                            {ticket.status?.replace(/_/g, " ")}
                          </span>
                        </td>

                        <td>
                          <span
                            className="small"
                            style={{ color: "#64748B" }}
                          >
                            {ticket.created_at
                              ? new Date(ticket.created_at).toLocaleDateString()
                              : "-"}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => openTicketDetails(ticket)}
                            style={{
                              borderRadius: "7px",
                              fontWeight: 600,
                              whiteSpace: "nowrap",
                            }}
                          >
                            <i className="bi bi-eye me-1"></i>
                            View
                          </button>
                        </td>

                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TABLE FOOTER */}
          {!loading && (
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-3 pt-3 border-top">
              <small className="text-muted">
                Showing{" "}
                <strong style={{ color: "#0449B7" }}>
                  {filteredTickets.length}
                </strong>{" "}
                of {tickets.length} tickets
              </small>

              {(search || statusFilter !== "ALL" || priorityFilter !== "ALL") && (
                <button
                  type="button"
                  className="btn btn-sm btn-link text-decoration-none"
                  style={{ color: "#0449B7", fontWeight: 600 }}
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("ALL");
                    setPriorityFilter("ALL");
                  }}
                >
                  <i className="bi bi-x-circle me-1"></i>
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* TICKET DETAILS MODAL */}
      {selectedTicket && (
        <>
          <div
            className="modal show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
              <div
                className="modal-content border-0"
                style={{
                  borderRadius: "15px",
                  overflow: "hidden",
                  boxShadow: "0 15px 45px rgba(0, 0, 0, 0.18)",
                }}
              >

                {/* MODAL HEADER */}
                <div
                  className="modal-header text-white"
                  style={{
                    background: "linear-gradient(135deg, #063A91, #042B6B)",
                    borderBottom: "4px solid #00BCEB",
                  }}
                >
                  <div>
                    <h5 className="modal-title fw-bold mb-1">
                      <i className="bi bi-ticket-detailed me-2"></i>
                      Ticket Details
                    </h5>

                    <small style={{ color: "#BCEBFF" }}>
                      {selectedTicket.ticket_number}
                    </small>
                  </div>

                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    onClick={closeTicketDetails}
                    aria-label="Close"
                  ></button>
                </div>

                {/* MODAL BODY */}
                <div className="modal-body p-4">

                  <h5
                    className="fw-bold mb-3"
                    style={{ color: "#063A91" }}
                  >
                    {selectedTicket.title}
                  </h5>

                  {/* TICKET INFORMATION */}
                  <div className="row g-3 mb-4">

                    <div className="col-md-6">
                      <small className="text-muted">Submitted By</small>
                      <p className="fw-semibold mb-0">
                        {selectedTicket.submitted_by_username || "-"}
                      </p>
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">Assigned To</small>
                      <p className="fw-semibold mb-0">
                        {selectedTicket.assigned_to_username || "Unassigned"}
                      </p>
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">Category</small>
                      <p className="fw-semibold mb-0">
                        {selectedTicket.category || "-"}
                      </p>
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">Priority</small>
                      <p className="mb-0 mt-1">
                        <span
                          style={badgeStyle(
                            getPriorityStyle(selectedTicket.priority)
                          )}
                        >
                          {selectedTicket.priority}
                        </span>
                      </p>
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">Created Date</small>
                      <p className="fw-semibold mb-0">
                        {selectedTicket.created_at
                          ? new Date(selectedTicket.created_at).toLocaleString()
                          : "-"}
                      </p>
                    </div>

                    <div className="col-md-6">
                      <small className="text-muted">Current Status</small>
                      <p className="mb-0 mt-1">
                        <span
                          style={badgeStyle(
                            getStatusStyle(selectedTicket.status)
                          )}
                        >
                          {selectedTicket.status?.replace(/_/g, " ")}
                        </span>
                      </p>
                    </div>

                  </div>

                  <hr />

                  {/* ISSUE DESCRIPTION */}
                  <h6
                    className="fw-bold mb-2"
                    style={{ color: "#063A91" }}
                  >
                    <i className="bi bi-card-text me-2"></i>
                    Issue Description
                  </h6>

                  <div
                    className="p-3 rounded-3"
                    style={{
                      background: "#F3F7FC",
                      color: "#475569",
                      whiteSpace: "pre-wrap",
                      lineHeight: 1.7,
                    }}
                  >
                    {selectedTicket.description}
                  </div>

                  {/* ADMINISTRATOR TICKET ASSIGNMENT */}
                  {role === "ADMIN" && (
                    <>
                      <hr />

                      <h6
                        className="fw-bold mb-3"
                        style={{ color: "#063A91" }}
                      >
                        <i className="bi bi-person-check me-2"></i>
                        Assign Support Staff
                      </h6>

                      <div className="row g-2 align-items-end">
                        <div className="col-md-8">
                          <label className="form-label fw-semibold">
                            Select Support Staff
                          </label>

                          <select
                            className="form-select"
                            value={selectedAssignee}
                            onChange={(e) =>
                              setSelectedAssignee(e.target.value)
                            }
                            disabled={assigning}
                          >
                            <option value="">Unassigned</option>

                            {supportStaff.map((staff) => (
                              <option
                                key={staff.id}
                                value={staff.id}
                              >
                                {staff.first_name || staff.username}
                                {staff.last_name
                                  ? ` ${staff.last_name}`
                                  : ""}
                                {" "}({staff.username})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="col-md-4">
                          <button
                            type="button"
                            className="btn btn-primary w-100"
                            onClick={handleAssignTicket}
                            disabled={
                              assigning ||
                              String(selectedTicket.assigned_to || "") ===
                              selectedAssignee
                            }
                          >
                            {assigning ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Saving...
                              </>
                            ) : (
                              <>
                                <i className="bi bi-person-check me-1"></i>
                                Assign Ticket
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {supportStaff.length === 0 && (
                        <div className="text-muted small mt-2">
                          No support staff accounts are currently available.
                        </div>
                      )}

                      {assignmentMessage && (
                        <div className="alert alert-success mt-3 mb-0">
                          <i className="bi bi-check-circle me-2"></i>
                          {assignmentMessage}
                        </div>
                      )}

                      {assignmentError && (
                        <div className="alert alert-danger mt-3 mb-0">
                          {assignmentError}
                        </div>
                      )}
                    </>
                  )}

                  {/* TICKET STATUS MANAGEMENT */}
                  {canUpdateStatus && (
                    <>
                      <hr />

                      <h6
                        className="fw-bold mb-3"
                        style={{ color: "#063A91" }}
                      >
                        <i className="bi bi-arrow-repeat me-2"></i>
                        Update Ticket Status
                      </h6>

                      <div className="d-flex flex-wrap gap-2">
                        {[
                          { value: "OPEN", label: "Open" },
                          { value: "IN_PROGRESS", label: "In Progress" },
                          { value: "RESOLVED", label: "Resolved" },
                          { value: "CLOSED", label: "Closed" },
                        ].map((status) => (
                          <button
                            key={status.value}
                            type="button"
                            className={`btn btn-sm ${
                              selectedTicket.status === status.value
                                ? "btn-primary"
                                : "btn-outline-primary"
                            }`}
                            disabled={
                              updating ||
                              selectedTicket.status === status.value
                            }
                            onClick={() =>
                              handleStatusUpdate(status.value)
                            }
                          >
                            {status.label}
                          </button>
                        ))}
                      </div>

                      {updating && (
                        <div className="text-primary small mt-3">
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Updating ticket...
                        </div>
                      )}

                      {updateMessage && (
                        <div className="alert alert-success mt-3 mb-0">
                          <i className="bi bi-check-circle me-2"></i>
                          {updateMessage}
                        </div>
                      )}

                      {updateError && (
                        <div className="alert alert-danger mt-3 mb-0">
                          {updateError}
                        </div>
                      )}
                    </>
                  )}

                  {/* ORDINARY USER READ-ONLY MESSAGE */}
                  {!canUpdateStatus && (
                    <div className="alert alert-light border mt-3 mb-0">
                      <i className="bi bi-shield-lock me-2"></i>
                      You have read-only access to this ticket.
                    </div>
                  )}

                </div>

                {/* MODAL FOOTER */}
                <div
                  className="modal-footer"
                  style={{ background: "#F8FAFD" }}
                >
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={closeTicketDetails}
                  >
                    Close
                  </button>
                </div>

              </div>
            </div>
          </div>

          {/* MODAL BACKDROP */}
          <div
            className="modal-backdrop show"
            onClick={closeTicketDetails}
          ></div>
        </>
      )}
    </div>
  );
}

export default Tickets;
