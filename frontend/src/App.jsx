import { useState } from "react";
import api from "./api";
import LoginForm from "./components/LoginForm";
import AdminPanel from "./components/AdminPanel";

// Main app:
// - handles auth/session
// - shows admin management UI when role is admin
export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);

  const [authForm, setAuthForm] = useState({ username: "", password: "" });
  const [createForm, setCreateForm] = useState({
    username: "",
    password: "",
    role: "user",
  });

  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

  // Persist token and user in localStorage
  const saveSession = (nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem("token", nextToken);
    localStorage.setItem("user", JSON.stringify(nextUser));
  };

  // Clear current session
  const logout = () => {
    setToken("");
    setUser(null);
    setUsers([]);
    setError("");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  // Fetch users list (admin only)
  const loadUsers = async () => {
    if (!token || user?.role !== "admin") return;
    const { data } = await api.get("/users", { headers: authHeader });
    setUsers(data);
  };

  // Login/Signin submit handler
  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const { data } = await api.post("/auth", authForm);
      saveSession(data.token, data.user);
      setAuthForm({ username: "", password: "" });

      if (data.user?.role === "admin") {
        const { data: allUsers } = await api.get("/users", {
          headers: { Authorization: `Bearer ${data.token}` },
        });
        setUsers(allUsers);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Authentication failed");
    }
  };

  // Create new user (admin only)
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await api.post("/users", createForm, { headers: authHeader });
      setCreateForm({ username: "", password: "", role: "user" });
      await loadUsers();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create user");
    }
  };

  // Delete user by id (admin only)
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    setError("");

    try {
      await api.delete(`/users/${id}`, { headers: authHeader });
      await loadUsers();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to remove user");
    }
  };

  // Edit user with quick prompt flow (admin only)
  const handleEdit = async (targetUser) => {
    const username = window.prompt("New username", targetUser.username);
    if (!username) return;

    const role = window.prompt("Role (admin/user)", targetUser.role);
    if (!role || !["admin", "user"].includes(role)) return;

    const password = window.prompt(
      "New password (leave empty to keep old)",
      ""
    );

    setError("");
    try {
      await api.patch(
        `/users/${targetUser.id || targetUser._id}`,
        { username, role, ...(password ? { password } : {}) },
        { headers: authHeader }
      );
      await loadUsers();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update user");
    }
  };

  // Unauthenticated view
  if (!token || !user) {
    return (
      <LoginForm
        form={authForm}
        setForm={setAuthForm}
        onSubmit={handleAuth}
        error={error}
      />
    );
  }

  // Authenticated view
  return (
    <div className="min-h-screen p-6">
      <div className="max-w-5xl mx-auto space-y-4">
        <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-4">
          <div>
            <p className="font-semibold">{user.username}</p>
            <p className="text-sm text-slate-500">Role: {user.role}</p>
          </div>
          <button
            onClick={logout}
            className="bg-slate-800 text-white rounded px-3 py-2"
          >
            Logout
          </button>
        </div>

        {user.role !== "admin" ? (
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            You are logged in as user. Admin-only user management is hidden.
          </div>
        ) : (
          <AdminPanel
            users={users}
            createForm={createForm}
            setCreateForm={setCreateForm}
            onCreateUser={handleCreateUser}
            onRefresh={() =>
              loadUsers().catch((err) => {
                setError(
                  err?.response?.data?.message || "Failed to fetch users"
                );
              })
            }
            onEdit={handleEdit}
            onDelete={handleDelete}
            error={error}
          />
        )}
      </div>
    </div>
  );
}
