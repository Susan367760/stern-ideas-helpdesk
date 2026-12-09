
import logo from "../assets/stern-logo.png";

function Sidebar({
  user,
  activePage,
  setActivePage,
  onLogout,
  collapsed,
}) {
  const menuItems = {
    ADMIN: [
      { name: "Dashboard", icon: "bi-grid-1x2-fill" },
      { name: "All Tickets", icon: "bi-ticket-detailed" },
      { name: "Create Ticket", icon: "bi-plus-circle" },
      { name: "Users", icon: "bi-people" },
      { name: "Support Staff", icon: "bi-headset" },
      { name: "Reports", icon: "bi-bar-chart" },
      { name: "Settings", icon: "bi-gear" },
    ],

    SUPPORT: [
      { name: "Dashboard", icon: "bi-grid-1x2-fill" },
      { name: "Assigned Tickets", icon: "bi-ticket-detailed" },
      { name: "Settings", icon: "bi-gear" },
    ],

    USER: [
      { name: "My Tickets", icon: "bi-ticket-detailed" },
      { name: "Create Ticket", icon: "bi-plus-circle" },
      { name: "Settings", icon: "bi-gear" },
    ],
  };

  const role = user?.role || "USER";
  const visibleMenu = menuItems[role] || menuItems.USER;

  return (
    <aside
      className="sidebar d-flex flex-column text-white"
      style={{
        width: collapsed ? "80px" : "250px",
        minWidth: collapsed ? "80px" : "250px",
        transition: "width 0.3s ease, min-width 0.3s ease",
      }}
    >
      {/* Branding */}
      <div className="sidebar-brand text-center py-4 px-2">
        <img
          src={logo}
          alt="Stern Ideas Solutions"
          className="sidebar-logo mb-3"
          style={{
            width: collapsed ? "48px" : "175px",
            height: "auto",
            maxHeight: "90px",
            objectFit: "contain",
            transition: "width 0.3s ease",
          }}
        />

        {!collapsed && (
          <>
            <h5 className="fw-bold mb-1">HelpDesk</h5>

            <small>
              {role === "ADMIN"
                ? "Administration"
                : role === "SUPPORT"
                ? "Support Staff"
                : "User Portal"}
            </small>
          </>
        )}
      </div>

      <hr className="border-light opacity-25 mx-3" />

      {/* Navigation */}
      <nav className="flex-grow-1 px-2">
        {visibleMenu.map((item) => (
          <button
            key={item.name}
            type="button"
            onClick={() => setActivePage(item.name)}
            title={collapsed ? item.name : ""}
            aria-current={
              activePage === item.name ? "page" : undefined
            }
            className={`sidebar-link ${
              activePage === item.name ? "active" : ""
            }`}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <i className={`bi ${item.icon}`}></i>

            {!collapsed && <span>{item.name}</span>}
          </button>
        ))}
      </nav>

      {/* Logout and branding footer */}
      <div className="p-3">
        <button
          type="button"
          className="sidebar-link logout-link"
          onClick={onLogout}
          title={collapsed ? "Logout" : ""}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <i className="bi bi-box-arrow-left"></i>

          {!collapsed && <span>Logout</span>}
        </button>

        {!collapsed && (
          <p className="small text-center mt-3 mb-0 opacity-75">
            Powered by Stern Ideas Solutions
          </p>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
