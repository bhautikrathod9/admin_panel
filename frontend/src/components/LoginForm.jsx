// Simple login/signin form component.
export default function LoginForm({ form, setForm, onSubmit, error }) {
  return (
    <div className="min-h-screen grid place-items-center p-6">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm bg-white border border-slate-200 rounded-lg p-4 space-y-3"
      >
        <h1 className="text-xl font-semibold">Login / Signin</h1>
        <input
          className="w-full border border-slate-300 rounded px-3 py-2"
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm((s) => ({ ...s, username: e.target.value }))}
          required
        />
        <input
          className="w-full border border-slate-300 rounded px-3 py-2"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
          required
        />
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button className="w-full bg-blue-600 text-white rounded px-3 py-2">
          Continue
        </button>
      </form>
    </div>
  );
}
