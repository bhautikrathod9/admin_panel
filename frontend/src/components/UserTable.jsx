// Reusable table for listing users and triggering edit/delete actions.
export default function UserTable({ users, onEdit, onDelete }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left border-b">
            <th className="py-2">Username</th>
            <th className="py-2">Role</th>
            <th className="py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id || u._id} className="border-b">
              <td className="py-2">{u.username}</td>
              <td className="py-2">{u.role}</td>
              <td className="py-2 space-x-2">
                <button
                  onClick={() => onEdit(u)}
                  className="bg-amber-500 text-white rounded px-2 py-1"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(u.id || u._id)}
                  className="bg-red-600 text-white rounded px-2 py-1"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {users.length === 0 ? (
            <tr>
              <td colSpan={3} className="py-3 text-slate-500">
                No users found
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
