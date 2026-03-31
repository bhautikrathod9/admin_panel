import UserTable from "./UserTable";

// Admin-only UI: create user + refresh + user table actions.
export default function AdminPanel({
  users,
  createForm,
  setCreateForm,
  onCreateUser,
  onRefresh,
  onEdit,
  onDelete,
  error,
}) {
  return (
    <>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      <div className="flex justify-end">
        <button
          onClick={onRefresh}
          className="bg-slate-700 text-white rounded px-3 py-2"
        >
          Refresh Users
        </button>
      </div>

      <form
        onSubmit={onCreateUser}
        className="bg-white border border-slate-200 rounded-lg p-4 grid md:grid-cols-4 gap-2"
      >
        <input
          className="border border-slate-300 rounded px-3 py-2"
          placeholder="Username"
          value={createForm.username}
          onChange={(e) =>
            setCreateForm((s) => ({ ...s, username: e.target.value }))
          }
          required
        />
        <input
          className="border border-slate-300 rounded px-3 py-2"
          type="password"
          placeholder="Password"
          value={createForm.password}
          onChange={(e) =>
            setCreateForm((s) => ({ ...s, password: e.target.value }))
          }
          required
        />
        <select
          className="border border-slate-300 rounded px-3 py-2"
          value={createForm.role}
          onChange={(e) =>
            setCreateForm((s) => ({ ...s, role: e.target.value }))
          }
        >
          <option value="user">user</option>
          <option value="admin">admin</option>
        </select>
        <button className="bg-blue-600 text-white rounded px-3 py-2">
          Create
        </button>
      </form>

      <UserTable users={users} onEdit={onEdit} onDelete={onDelete} />
    </>
  );
}
