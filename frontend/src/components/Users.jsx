
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import "./Users.css";

function Users({ currentUser, onStartPasswordReset }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resettingUserId, setResettingUserId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const emptyNewUser = {
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  };

  const emptyEditUser = {
    first_name: "",
    last_name: "",
    email: "",
  };

  const [newUser, setNewUser] = useState(emptyNewUser);
  const [editUser, setEditUser] = useState(emptyEditUser);

  const isAdmin =
    currentUser?.role === "ADMIN" ||
    currentUser?.is_superuser === true;

  // Load users.
  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("auth/users/");
      const data = response.data;

      setUsers(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load users. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadUsers();
    } else {
      setLoading(false);
    }
  }, [isAdmin]);

  // Search and filter users.
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        user.username?.toLowerCase().includes(searchText) ||
        user.first_name?.toLowerCase().includes(searchText) ||
        user.last_name?.toLowerCase().includes(searchText) ||
        user.email?.toLowerCase().includes(searchText);

      const matchesRole =
        roleFilter === "ALL" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && user.is_active) ||
        (statusFilter === "INACTIVE" && !user.is_active);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  // User statistics.
  const stats = useMemo(() => ({
    total: users.length,
    admins: users.filter((u) => u.role === "ADMIN").length,
    support: users.filter((u) => u.role === "SUPPORT").length,
    ordinary: users.filter((u) => u.role === "USER").length,
    active: users.filter((u) => u.is_active).length,
  }), [users]);

  const clearNotifications = () => {
    setError("");
    setMessage("");
  };

  const handleNewUserChange = (e) => {
    setNewUser({
      ...newUser,
      [e.target.name]: e.target.value,
    });
  };

  const handleEditChange = (e) => {
    setEditUser({
      ...editUser,
      [e.target.name]: e.target.value,
    });
  };

  // Create user.
  const handleAddUser = async (e) => {
    e.preventDefault();
    clearNotifications();

    if (newUser.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setSaving(true);

      await api.post("auth/register/", newUser);

      setNewUser(emptyNewUser);
      setShowAddForm(false);

      setMessage("User account created successfully.");
      await loadUsers();
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.username?.[0] ||
        data?.email?.[0] ||
        data?.password?.[0] ||
        data?.detail ||
        "Unable to create the user account."
      );
    } finally {
      setSaving(false);
    }
  };

  // Open edit form.
  const openEditForm = (user) => {
    clearNotifications();

    setEditingUser(user);

    setEditUser({
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      email: user.email || "",
    });

    setShowEditForm(true);
    setShowAddForm(false);
  };

  // Update user profile.
  const handleEditUser = async (e) => {
    e.preventDefault();
    clearNotifications();

    if (!editingUser) return;

    try {
      setSaving(true);

      await api.patch(
        `auth/users/${editingUser.id}/`,
        editUser
      );

      setShowEditForm(false);
      setEditingUser(null);

      setMessage("User profile updated successfully.");
      await loadUsers();
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.email?.[0] ||
        data?.detail ||
        "Unable to update the user profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // Change user role.
  const handleRoleChange = async (userId, role) => {
    clearNotifications();

    try {
      await api.patch(
        `auth/users/${userId}/`,
        { role }
      );

      setMessage("User role updated successfully.");
      await loadUsers();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.role?.[0] ||
        "Unable to update user role."
      );
    }
  };

  // Activate or deactivate account.
  const handleStatusChange = async (user) => {
    clearNotifications();

    const action = user.is_active ? "deactivate" : "activate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${user.username}'s account?`
      )
    ) {
      return;
    }

    try {
      await api.patch(
        `auth/users/${user.id}/`,
        { is_active: !user.is_active }
      );

      setMessage(`User account ${action}d successfully.`);
      await loadUsers();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to change account status."
      );
    }
  };

  // Administrator-assisted in-app password reset.
  const handlePasswordReset = async (user) => {
    clearNotifications();

    if (!user.is_active) {
      setError(
        "You cannot reset the password of an inactive account."
      );
      return;
    }

    if (Number(user.id) === Number(currentUser?.id)) {
      setError("Use Settings to change your own password.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to reset the password for ${user.username}?`
    );

    if (!confirmed) return;

    try {
      setResettingUserId(user.id);

      const response = await api.post(
        `auth/users/${user.id}/request-password-reset/`,
        {}
      );

      const {
        uid,
        token,
        username,
        display_name,
      } = response.data;

      if (!uid || !token) {
        throw new Error(
          "The server did not return valid reset information."
        );
      }

      if (typeof onStartPasswordReset !== "function") {
        throw new Error(
          "The password reset page is not yet connected in App.jsx."
        );
      }

      onStartPasswordReset({
        uid,
        token,
        user: {
          id: user.id,
          username: username || user.username,
          displayName: display_name || user.username,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to initiate the password reset. Please try again."
      );
    } finally {
      setResettingUserId(null);
    }
  };

  // Role badge.
  const getRoleBadge = (role) => {
    const labels = {
      ADMIN: "Administrator",
      SUPPORT: "Support Staff",
      USER: "Ordinary User",
    };

    return (
      <span className={`users-role-badge role-${role?.toLowerCase()}`}>
        {labels[role] || role}
      </span>
    );
  };

  // Restrict access to administrators.
  if (!isAdmin) {
    return (
      <div className="users-page">
        <div className="users-alert users-alert-error" role="alert">
          <i className="bi bi-shield-lock-fill"></i>
          Access restricted. Only administrators can manage users.
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Users",
      value: stats.total,
      icon: "people-fill",
      style: "total",
    },
    {
      label: "Administrators",
      value: stats.admins,
      icon: "shield-lock-fill",
      style: "admin",
    },
    {
      label: "Support Staff",
      value: stats.support,
      icon: "headset",
      style: "support",
    },
    {
      label: "Ordinary Users",
      value: stats.ordinary,
      icon: "person-fill",
      style: "ordinary",
    },
    {
      label: "Active Accounts",
      value: stats.active,
      icon: "person-check-fill",
      style: "active",
    },
  ];

  return (
    <div className="users-page">

      {/* Page heading */}
      <div className="users-page-header">
        <div>
          <div className="users-eyebrow">
            <span></span>
            ADMINISTRATION
          </div>

          <h2>User Management</h2>

          <p>
            Manage user accounts, roles and access permissions.
          </p>
        </div>

        <button
          type="button"
          className="users-primary-button"
          onClick={() => {
            clearNotifications();
            setShowAddForm(!showAddForm);
            setShowEditForm(false);
          }}
        >
          <i className="bi bi-person-plus-fill"></i>
          {showAddForm ? "Close Form" : "Add New User"}
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="users-alert users-alert-error" role="alert">
          <i className="bi bi-exclamation-circle-fill"></i>
          <span>{error}</span>
          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError("")}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      )}

      {message && (
        <div className="users-alert users-alert-success" role="alert">
          <i className="bi bi-check-circle-fill"></i>
          <span>{message}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="users-stats-grid">
        {statCards.map((stat) => (
          <div className="users-stat-card" key={stat.label}>
            <div className={`users-stat-icon ${stat.style}`}>
              <i className={`bi bi-${stat.icon}`}></i>
            </div>

            <div className="users-stat-content">
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
            </div>
          </div>
        ))}
      </div>

      {/* Add user form */}
      {showAddForm && (
        <section className="users-panel users-form-panel">
          <div className="users-panel-heading">
            <div className="users-panel-title">
              <div className="users-heading-icon">
                <i className="bi bi-person-plus-fill"></i>
              </div>
              <div>
                <h4>Create User Account</h4>
                <p>Add a new account to the HelpDesk system.</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleAddUser} className="users-form">
            <div className="users-form-grid">
              <div className="users-field">
                <label>Username <span>*</span></label>
                <input
                  name="username"
                  value={newUser.username}
                  onChange={handleNewUserChange}
                  required
                  placeholder="Enter username"
                />
              </div>

              <div className="users-field">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={newUser.email}
                  onChange={handleNewUserChange}
                  placeholder="Enter email address"
                />
              </div>

              <div className="users-field">
                <label>First Name</label>
                <input
                  name="first_name"
                  value={newUser.first_name}
                  onChange={handleNewUserChange}
                  placeholder="Enter first name"
                />
              </div>

              <div className="users-field">
                <label>Last Name</label>
                <input
                  name="last_name"
                  value={newUser.last_name}
                  onChange={handleNewUserChange}
                  placeholder="Enter last name"
                />
              </div>

              <div className="users-field">
                <label>Temporary Password <span>*</span></label>
                <input
                  type="password"
                  name="password"
                  minLength="8"
                  value={newUser.password}
                  onChange={handleNewUserChange}
                  required
                  placeholder="Minimum 8 characters"
                />
                <small>Minimum 8 characters.</small>
              </div>
            </div>

            <div className="users-form-actions">
              <button
                type="submit"
                className="users-primary-button"
                disabled={saving}
              >
                <i className="bi bi-person-check-fill"></i>
                {saving ? "Creating..." : "Create Account"}
              </button>

              <button
                type="button"
                className="users-secondary-button"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Edit user form */}
      {showEditForm && editingUser && (
        <section className="users-panel users-form-panel">
          <div className="users-panel-heading">
            <div className="users-panel-title">
              <div className="users-heading-icon">
                <i className="bi bi-pencil-square"></i>
              </div>
              <div>
                <h4>Edit User Profile</h4>
                <p>Update account details for @{editingUser.username}.</p>
              </div>
            </div>

            <button
              type="button"
              className="users-close-button"
              onClick={() => setShowEditForm(false)}
              aria-label="Close edit form"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <form onSubmit={handleEditUser} className="users-form">
            <div className="users-form-grid">
              <div className="users-field">
                <label>First Name</label>
                <input
                  name="first_name"
                  value={editUser.first_name}
                  onChange={handleEditChange}
                  placeholder="Enter first name"
                />
              </div>

              <div className="users-field">
                <label>Last Name</label>
                <input
                  name="last_name"
                  value={editUser.last_name}
                  onChange={handleEditChange}
                  placeholder="Enter last name"
                />
              </div>

              <div className="users-field">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={editUser.email}
                  onChange={handleEditChange}
                  placeholder="Enter email address"
                />
              </div>
            </div>

            <div className="users-form-actions">
              <button
                type="submit"
                className="users-primary-button"
                disabled={saving}
              >
                <i className="bi bi-check-circle-fill"></i>
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                className="users-secondary-button"
                onClick={() => setShowEditForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search and filters */}
      <section className="users-panel users-filter-panel">
        <div className="users-filter-heading">
          <div>
            <h4>Find Users</h4>
            <p>Search accounts or narrow the list using filters.</p>
          </div>
          <i className="bi bi-funnel-fill"></i>
        </div>

        <div className="users-filter-grid">
          <div className="users-field users-search-field">
            <label>Search Users</label>
            <div className="users-search-input">
              <i className="bi bi-search"></i>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search username, name or email..."
              />
            </div>
          </div>

          <div className="users-field">
            <label>Filter by Role</label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">All Roles</option>
              <option value="ADMIN">Administrator</option>
              <option value="SUPPORT">Support Staff</option>
              <option value="USER">Ordinary User</option>
            </select>
          </div>

          <div className="users-field">
            <label>Account Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Accounts</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>
      </section>

      {/* User directory */}
      <section className="users-panel users-directory-panel">
        <div className="users-panel-heading">
          <div className="users-panel-title">
            <div className="users-heading-icon">
              <i className="bi bi-people-fill"></i>
            </div>
            <div>
              <h4>User Directory</h4>
              <p>View and manage registered HelpDesk accounts.</p>
            </div>
          </div>

          <button
            type="button"
            className="users-refresh-button"
            onClick={loadUsers}
            disabled={loading}
          >
            <i className={`bi bi-arrow-clockwise ${loading ? "users-spinning" : ""}`}></i>
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="users-loading">
            <div className="users-spinner"></div>
            <p>Loading user accounts...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="users-empty-state">
            <div className="users-empty-icon">
              <i className="bi bi-people"></i>
            </div>
            <h5>No users found</h5>
            <p>Try changing your search or filter settings.</p>
          </div>
        ) : (
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email Address</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Date Joined</th>
                  <th className="users-actions-heading">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => {
                  const isCurrentUser =
                    Number(user.id) === Number(currentUser?.id);

                  const displayName =
                    [user.first_name, user.last_name]
                      .filter(Boolean)
                      .join(" ") || user.username;

                  const initials = displayName
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((part) => part[0].toUpperCase())
                    .join("");

                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="users-user-cell">
                          <div className="users-avatar">
                            {initials || "U"}
                          </div>
                          <div>
                            <strong>{displayName}</strong>
                            <span>@{user.username}</span>
                            {isCurrentUser && (
                              <small className="users-you-label">You</small>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="users-email-cell">
                        {user.email || "—"}
                      </td>

                      <td>
                        {isCurrentUser ? (
                          getRoleBadge(user.role)
                        ) : (
                          <select
                            className="users-role-select"
                            value={user.role}
                            aria-label={`Change role for ${user.username}`}
                            onChange={(e) =>
                              handleRoleChange(user.id, e.target.value)
                            }
                          >
                            <option value="ADMIN">Administrator</option>
                            <option value="SUPPORT">Support Staff</option>
                            <option value="USER">Ordinary User</option>
                          </select>
                        )}
                      </td>

                      <td>
                        <span
                          className={`users-status-badge ${
                            user.is_active ? "is-active" : "is-inactive"
                          }`}
                        >
                          <span></span>
                          {user.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="users-date-cell">
                        {user.date_joined
                          ? new Date(user.date_joined).toLocaleDateString()
                          : "—"}
                      </td>

                      <td>
                        <div className="users-action-buttons">
                          <button
                            type="button"
                            className="users-action-button edit"
                            title="Edit user profile"
                            onClick={() => openEditForm(user)}
                          >
                            <i className="bi bi-pencil-square"></i>
                            Edit
                          </button>

                          {!isCurrentUser && user.is_active && user.email && (
                            <button
                              type="button"
                              className="users-action-button reset"
                              title="Set a new password for this user"
                              onClick={() => handlePasswordReset(user)}
                              disabled={resettingUserId !== null}
                            >
                              {resettingUserId === user.id ? (
                                <>
                                  <span className="users-button-spinner"></span>
                                  Preparing...
                                </>
                              ) : (
                                <>
                                  <i className="bi bi-key-fill"></i>
                                  Reset Password
                                </>
                              )}
                            </button>
                          )}

                          {!isCurrentUser && (
                            <button
                              type="button"
                              className={`users-action-button ${
                                user.is_active ? "deactivate" : "activate"
                              }`}
                              onClick={() => handleStatusChange(user)}
                            >
                              <i
                                className={`bi ${
                                  user.is_active
                                    ? "bi-person-x-fill"
                                    : "bi-person-check-fill"
                                }`}
                              ></i>
                              {user.is_active ? "Deactivate" : "Activate"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="users-directory-footer">
          <span>
            Showing <strong>{filteredUsers.length}</strong> of{" "}
            <strong>{users.length}</strong> user accounts
          </span>
          <span>
            <i className="bi bi-shield-check"></i>
            Administrator access
          </span>
        </div>
      </section>

    </div>
  );
}

export default Users;
