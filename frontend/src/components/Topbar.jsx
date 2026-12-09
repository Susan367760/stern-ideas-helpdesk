
function Topbar({
  user,
  activePage,
  onToggleSidebar,
  onLogout,
}) {
  return (
    <header className="dashboard-topbar">
      <div className="d-flex align-items-center gap-3">
        <button
          type="button"
          className="btn btn-light border"
          onClick={onToggleSidebar}
          title="Toggle sidebar"
        >
          <i className="bi bi-list fs-5"></i>
        </button>

        <div>
          <h5 className="fw-bold mb-0">
            HelpDesk {activePage || "Dashboard"}
          </h5>

          <small className="text-muted">
            Manage your IT support activities
          </small>
        </div>
      </div>

      <div className="d-flex align-items-center gap-3">
        <div className="text-end d-none d-sm-block">
          <div className="fw-semibold">
            {user?.username || "Administrator"}
          </div>

          <small className="text-muted">
            {user?.role || "ADMIN"}
          </small>
        </div>

        <div
          className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
          style={{
            width: "42px",
            height: "42px",
            backgroundColor: "#0449B7",
            flexShrink: 0,
          }}
        >
          {user?.username?.charAt(0).toUpperCase() || "A"}
        </div>

        <button
          type="button"
          className="btn btn-outline-danger btn-sm"
          onClick={onLogout}
          title="Logout"
        >
          <i className="bi bi-box-arrow-right"></i>

          <span className="d-none d-md-inline ms-1">
            Logout
          </span>
        </button>
      </div>
    </header>
  );
}

export default Topbar;
