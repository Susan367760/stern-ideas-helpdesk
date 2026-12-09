
function StatCard({ title, value, icon, color, background }) {
  return (
    <div
      className="stat-card h-100"
      style={{
        position: "relative",
        minHeight: "145px",
        padding: "22px",
        background: "#FFFFFF",
        border: "1px solid #E6EAF0",
        borderRadius: "14px",
        boxShadow: "0 3px 12px rgba(16, 29, 53, 0.05)",
        overflow: "hidden",
        transition: "all 0.25s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.boxShadow =
          "0 10px 25px rgba(16, 29, 53, 0.10)";
        e.currentTarget.style.borderColor = "#00BCEB";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow =
          "0 3px 12px rgba(16, 29, 53, 0.05)";
        e.currentTarget.style.borderColor = "#E6EAF0";
      }}
    >
      {/* TOP ACCENT */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "4px",
          background: color || "#00BCEB",
        }}
      />

      <div className="d-flex justify-content-between align-items-center h-100">

        {/* STATISTIC DETAILS */}
        <div>
          <p
            className="mb-2"
            style={{
              color: "#718096",
              fontSize: "13px",
              fontWeight: 600,
              letterSpacing: "0.2px",
            }}
          >
            {title}
          </p>

          <h2
            className="fw-bold mb-0"
            style={{
              color: "#172B4D",
              fontSize: "30px",
              lineHeight: 1.2,
              letterSpacing: "-0.8px",
            }}
          >
            {value ?? "--"}
          </h2>

          <small
            style={{
              color: "#94A3B8",
              fontSize: "11px",
            }}
          >
            Ticket overview
          </small>
        </div>

        {/* STATISTIC ICON */}
        <div
          className="stat-icon"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "52px",
            height: "52px",
            minWidth: "52px",
            borderRadius: "14px",
            color: color || "#0449B7",
            backgroundColor: background || "#EAF2FF",
            fontSize: "23px",
          }}
        >
          <i className={`bi ${icon}`}></i>
        </div>

      </div>
    </div>
  );
}

export default StatCard;
