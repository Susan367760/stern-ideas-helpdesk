
import { useEffect, useState } from "react";
import api from "../services/api";
import StatCard from "./StatCard";

function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await api.get("tickets/");

        setTickets(
          Array.isArray(response.data)
            ? response.data
            : Array.isArray(response.data.results)
            ? response.data.results
            : []
        );
      } catch (err) {
        setError("Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  // Dashboard statistics
  const totalTickets = tickets.length;

  const openTickets = tickets.filter(
    (ticket) => ticket.status === "OPEN"
  ).length;

  const inProgressTickets = tickets.filter(
    (ticket) => ticket.status === "IN_PROGRESS"
  ).length;

  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === "RESOLVED"
  ).length;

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
      LOW: {
        background: "#DCFCE7",
        color: "#15803D",
      },
      MEDIUM: {
        background: "#FEF3C7",
        color: "#92400E",
      },
      HIGH: {
        background: "#FFEDD5",
        color: "#C2410C",
      },
      CRITICAL: {
        background: "#FEE2E2",
        color: "#B91C1C",
      },
    };

    return styles[priority] || {
      background: "#F1F5F9",
      color: "#475569",
    };
  };

  const badgeStyle = (style) => ({
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.3px",
    whiteSpace: "nowrap",
    ...style,
  });

  return (
    <div className="dashboard-page">

      {/* DASHBOARD HEADER */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div>
          <h4
            className="fw-bold mb-1"
            style={{ color: "#063A91" }}
          >
            Dashboard Overview
          </h4>

          <p className="text-muted mb-0">
            Monitor and manage your IT support tickets.
          </p>
        </div>

        <div
          className="d-flex align-items-center gap-2 mt-2 mt-sm-0"
          style={{
            background: "#E0F7FC",
            color: "#0449B7",
            padding: "9px 14px",
            borderRadius: "9px",
            fontSize: "12px",
            fontWeight: 600,
          }}
        >
          <i className="bi bi-activity"></i>
          Ticket Management Overview
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="alert alert-danger rounded-3">
          <i className="bi bi-exclamation-circle me-2"></i>
          {error}
        </div>
      )}

      {/* LOADING STATE */}
      {loading ? (
        <div className="text-center py-5">
          <div
            className="spinner-border"
            style={{ color: "#00BCEB" }}
            role="status"
          ></div>

          <p className="mt-3 text-muted">
            Loading dashboard statistics...
          </p>
        </div>
      ) : (
        <>
          {/* STATISTICS CARDS */}
          <div className="row g-3">

            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                title="Total Tickets"
                value={totalTickets}
                icon="bi-ticket-detailed"
                color="#0449B7"
                background="#EAF2FF"
              />
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                title="Open Tickets"
                value={openTickets}
                icon="bi-folder2-open"
                color="#B77900"
                background="#FFF4DF"
              />
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                title="In Progress"
                value={inProgressTickets}
                icon="bi-clock-history"
                color="#0284C7"
                background="#E0F2FE"
              />
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                title="Resolved Tickets"
                value={resolvedTickets}
                icon="bi-check-circle"
                color="#15803D"
                background="#DCFCE7"
              />
            </div>

          </div>

          {/* RECENT TICKETS */}
          <div
            className="card border-0 mt-4"
            style={{
              borderRadius: "14px",
              boxShadow: "0 4px 18px rgba(16, 29, 53, 0.06)",
              overflow: "hidden",
            }}
          >
            {/* CARD HEADER */}
            <div
              className="card-header bg-white border-0 px-4 pt-4 pb-3"
            >
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <h5
                    className="fw-bold mb-1"
                    style={{ color: "#063A91" }}
                  >
                    <i className="bi bi-clock-history me-2"></i>
                    Recent Tickets
                  </h5>

                  <small className="text-muted">
                    Latest support tickets submitted to the system.
                  </small>
                </div>

                <span
                  style={{
                    background: "#E0F7FC",
                    color: "#0449B7",
                    padding: "7px 12px",
                    borderRadius: "20px",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}
                >
                  {tickets.length} Total
                </span>
              </div>
            </div>

            <div className="card-body px-4 pt-2 pb-4">

              {tickets.length === 0 ? (
                <div className="text-center py-5">
                  <i
                    className="bi bi-inbox"
                    style={{
                      fontSize: "42px",
                      color: "#00BCEB",
                    }}
                  ></i>

                  <h6
                    className="fw-bold mt-3"
                    style={{ color: "#063A91" }}
                  >
                    No Tickets Yet
                  </h6>

                  <p className="text-muted mb-0">
                    No tickets have been submitted yet.
                  </p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">

                    <thead>
                      <tr>
                        <th>Ticket No.</th>
                        <th>Title</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Submitted By</th>
                      </tr>
                    </thead>

                    <tbody>
                      {tickets.slice(0, 5).map((ticket) => (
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
                            <span style={{ color: "#64748B" }}>
                              {ticket.submitted_by_username || "N/A"}
                            </span>
                          </td>

                        </tr>
                      ))}
                    </tbody>

                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
