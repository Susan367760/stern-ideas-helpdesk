
import { useEffect, useState } from "react";
import api from "../services/api";
import "./Reports.css";

function Reports() {
  const [report, setReport] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterError, setFilterError] = useState("");

  // Load reports from the Django API
  const fetchReports = async (start = "", end = "") => {
    setLoading(true);
    setError("");
    setFilterError("");

    try {
      const params = {};

      if (start) params.start_date = start;
      if (end) params.end_date = end;

      const response = await api.get("tickets/reports/", { params });
      setReport(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load reports. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Apply date filters
  const handleFilter = (event) => {
    event.preventDefault();

    if (startDate && endDate && startDate > endDate) {
      setFilterError(
        "The start date cannot be later than the end date."
      );
      return;
    }

    fetchReports(startDate, endDate);
  };

  // Reset date filters
  const handleReset = () => {
    setStartDate("");
    setEndDate("");
    fetchReports();
  };

  // Calculate percentage for progress bars
  const getPercentage = (count, total) => {
    if (!total || !count) return 0;
    return Math.round((count / total) * 100);
  };

  // Safely format CSV values
  const csvCell = (value) => {
    let text = String(value ?? "");

    // Reduce the risk of spreadsheet formula injection
    if (/^[=+\-@\t\r]/.test(text)) {
      text = `'${text}`;
    }

    return `"${text.replace(/"/g, '""')}"`;
  };

  // Export the currently displayed report
  const handleExportCSV = () => {
    if (!report) return;

    const rows = [
      ["HelpDesk - Reports & Analytics"],
      ["Start Date", startDate || "All dates"],
      ["End Date", endDate || "All dates"],
      [],
      ["TICKET OVERVIEW"],
      ["Metric", "Count"],
      ["Total Tickets", report.summary.total_tickets],
      ["Open Tickets", report.summary.open_tickets],
      ["In Progress", report.summary.in_progress_tickets],
      ["Resolved", report.summary.resolved_tickets],
      ["Closed", report.summary.closed_tickets],
      [],
      ["TICKETS BY STATUS"],
      ["Status", "Count"],
      ...report.by_status.map((item) => [item.label, item.count]),
      [],
      ["TICKETS BY PRIORITY"],
      ["Priority", "Count"],
      ...report.by_priority.map((item) => [item.label, item.count]),
      [],
      ["TICKETS BY CATEGORY"],
      ["Category", "Count"],
      ...report.by_category.map((item) => [item.label, item.count]),
      [],
      ["SUPPORT STAFF WORKLOAD"],
      [
        "Support Staff",
        "Total Assigned",
        "Open",
        "In Progress",
        "Resolved",
        "Closed",
      ],
      ...report.staff_workload.map((member) => [
        member.username,
        member.total_tickets,
        member.open_tickets,
        member.in_progress_tickets,
        member.resolved_tickets,
        member.closed_tickets,
      ]),
    ];

    const csvContent =
      "\uFEFF" +
      rows.map((row) => row.map(csvCell).join(",")).join("\r\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `HelpDesk-Reports-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Print or save the report as PDF through the browser
  const handlePrint = () => {
    window.print();
  };

  // Summary cards
  const summaryCards = report
    ? [
        {
          title: "Total Tickets",
          value: report.summary.total_tickets,
          icon: "bi-ticket-perforated",
          color: "blue",
        },
        {
          title: "Open Tickets",
          value: report.summary.open_tickets,
          icon: "bi-folder2-open",
          color: "orange",
        },
        {
          title: "In Progress",
          value: report.summary.in_progress_tickets,
          icon: "bi-arrow-repeat",
          color: "purple",
        },
        {
          title: "Resolved",
          value: report.summary.resolved_tickets,
          icon: "bi-check-circle",
          color: "green",
        },
        {
          title: "Closed",
          value: report.summary.closed_tickets,
          icon: "bi-lock",
          color: "cyan",
        },
      ]
    : [];

  // Initial loading screen
  if (loading && !report) {
    return (
      <div className="reports-loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading reports...</p>
      </div>
    );
  }

  // Initial loading error
  if (error && !report) {
    return (
      <div className="reports-error">
        <div className="alert alert-danger d-flex align-items-center flex-wrap gap-2">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <span>{error}</span>

          <button
            className="btn btn-sm btn-outline-danger ms-auto"
            onClick={() => fetchReports()}
          >
            <i className="bi bi-arrow-clockwise me-1"></i>
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="reports-page">

      {/* Page Heading and Actions */}
      <div className="reports-heading">
        <div>
          <span className="reports-eyebrow">
            <i className="bi bi-graph-up-arrow me-2"></i>
            ANALYTICS &amp; INSIGHTS
          </span>

          <h2>Reports &amp; Analytics</h2>

          <p>
            Monitor ticket activity, support performance and service trends.
          </p>
        </div>

        <div className="reports-header-actions">
          <button
            className="btn btn-outline-primary"
            onClick={() => fetchReports(startDate, endDate)}
            disabled={loading}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            Refresh
          </button>

          <button
            className="btn btn-outline-primary"
            onClick={handleExportCSV}
            disabled={loading}
          >
            <i className="bi bi-file-earmark-spreadsheet me-2"></i>
            Export CSV
          </button>

          <button
            className="btn btn-primary"
            onClick={handlePrint}
            disabled={loading}
          >
            <i className="bi bi-printer me-2"></i>
            Print / PDF
          </button>
        </div>
      </div>

      {/* Date Filters */}
      <form className="reports-filter" onSubmit={handleFilter}>
        <div className="reports-filter-title">
          <i className="bi bi-calendar-range me-2"></i>
          Filter Reports
        </div>

        <div className="reports-filter-fields">
          <div>
            <label htmlFor="startDate" className="form-label">
              Start Date
            </label>

            <input
              id="startDate"
              type="date"
              className="form-control"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="endDate" className="form-label">
              End Date
            </label>

            <input
              id="endDate"
              type="date"
              className="form-control"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>

          <div className="reports-filter-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              <i className="bi bi-funnel me-2"></i>
              Apply Filter
            </button>

            <button
              type="button"
              className="btn btn-light"
              onClick={handleReset}
              disabled={loading}
            >
              <i className="bi bi-arrow-counterclockwise me-1"></i>
              Reset
            </button>
          </div>
        </div>

        {filterError && (
          <div className="text-danger small mt-2" role="alert">
            <i className="bi bi-exclamation-circle me-1"></i>
            {filterError}
          </div>
        )}
      </form>

      {error && (
        <div className="alert alert-danger py-2" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </div>
      )}

      {loading && (
        <div className="reports-updating" role="status">
          <span className="spinner-border spinner-border-sm me-2"></span>
          Updating report data...
        </div>
      )}

      {/* Ticket Overview */}
      <div className="reports-section-heading">
        <div>
          <h5>Ticket Overview</h5>
          <p>Summary of tickets in the selected period</p>
        </div>
      </div>

      <div className="reports-summary-grid">
        {summaryCards.map((card) => (
          <div className="reports-summary-card" key={card.title}>
            <div className={`reports-summary-icon ${card.color}`}>
              <i className={`bi ${card.icon}`}></i>
            </div>

            <div>
              <p>{card.title}</p>
              <h3>{card.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Status and Priority Charts */}
      <div className="reports-charts-grid">
        <section className="reports-panel">
          <div className="reports-panel-heading">
            <div>
              <h5>Tickets by Status</h5>
              <p>Current ticket distribution</p>
            </div>

            <i className="bi bi-bar-chart-line"></i>
          </div>

          <div className="reports-chart-list">
            {report.by_status.map((item) => (
              <div className="reports-chart-item" key={item.key}>
                <div className="reports-chart-label">
                  <span>{item.label}</span>
                  <strong>{item.count}</strong>
                </div>

                <div className="reports-progress">
                  <div
                    className={`reports-progress-bar status-${item.key.toLowerCase()}`}
                    style={{
                      width: `${getPercentage(
                        item.count,
                        report.summary.total_tickets
                      )}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="reports-panel">
          <div className="reports-panel-heading">
            <div>
              <h5>Tickets by Priority</h5>
              <p>Distribution of ticket urgency</p>
            </div>

            <i className="bi bi-flag"></i>
          </div>

          <div className="reports-chart-list">
            {report.by_priority.map((item) => (
              <div className="reports-chart-item" key={item.key}>
                <div className="reports-chart-label">
                  <span>{item.label}</span>
                  <strong>{item.count}</strong>
                </div>

                <div className="reports-progress">
                  <div
                    className={`reports-progress-bar priority-${item.key.toLowerCase()}`}
                    style={{
                      width: `${getPercentage(
                        item.count,
                        report.summary.total_tickets
                      )}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Category Analysis */}
      <section className="reports-panel reports-category-panel">
        <div className="reports-panel-heading">
          <div>
            <h5>Tickets by Category</h5>
            <p>Types of technical issues reported</p>
          </div>

          <i className="bi bi-grid"></i>
        </div>

        <div className="reports-category-grid">
          {report.by_category.map((item) => (
            <div className="reports-category-item" key={item.key}>
              <div className="reports-category-top">
                <span>{item.label}</span>
                <strong>{item.count}</strong>
              </div>

              <div className="reports-progress">
                <div
                  className="reports-progress-bar category-bar"
                  style={{
                    width: `${getPercentage(
                      item.count,
                      report.summary.total_tickets
                    )}%`,
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Support Staff Workload */}
      <section className="reports-panel reports-workload-panel">
        <div className="reports-panel-heading">
          <div>
            <h5>Support Staff Workload</h5>
            <p>Ticket allocation and resolution by support staff</p>
          </div>

          <i className="bi bi-people"></i>
        </div>

        {report.staff_workload.length === 0 ? (
          <div className="reports-empty">
            <i className="bi bi-people me-2"></i>
            No support staff members found.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table reports-table align-middle">
              <thead>
                <tr>
                  <th>Support Staff</th>
                  <th>Total Assigned</th>
                  <th>Open</th>
                  <th>In Progress</th>
                  <th>Resolved</th>
                  <th>Closed</th>
                </tr>
              </thead>

              <tbody>
                {report.staff_workload.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div className="reports-staff-name">
                        <span className="reports-staff-avatar">
                          {member.username.charAt(0).toUpperCase()}
                        </span>

                        <strong>{member.username}</strong>
                      </div>
                    </td>

                    <td>
                      <strong>{member.total_tickets}</strong>
                    </td>

                    <td>{member.open_tickets}</td>
                    <td>{member.in_progress_tickets}</td>
                    <td>{member.resolved_tickets}</td>
                    <td>{member.closed_tickets}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Report Footer */}
      <div className="reports-footer">
        <i className="bi bi-shield-check me-2"></i>
        Reports are generated from live HelpDesk ticket records.
      </div>
    </div>
  );
}

export default Reports;
