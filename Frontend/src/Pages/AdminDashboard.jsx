import { useEffect, useState } from "react";
import {
  advanceClockAxiosFunction,
  formatFestivalDate,
  formatFestivalTime,
  getFestivalAxiosFunction,
  toDateTimeLocalValue,
  updateFestivalAxiosFunction,
} from "../Services/FestivalApi.js";
import { getSessionUser } from "../Services/AuthApi.js";
import {
  createUserAxiosFunction,
  getAdminSummaryAxiosFunction,
} from "../Services/UserApi.js";
import { Link } from "react-router-dom";

function AdminDashboard() {
  const user = getSessionUser();
  const [festival, setFestival] = useState(null);
  const [form, setForm] = useState({ title: "", firstDate: "", clock: "" });
  const [advanceClock, setAdvanceClock] = useState("");
  const [userForm, setUserForm] = useState({ name: "", email: "", password: "", role: "organizer" });
  const [summary, setSummary] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadFestival = async () => {
    const data = await getFestivalAxiosFunction();
    setFestival(data.festival);
    setForm({
      title: data.festival.title || "",
      firstDate: data.festival.firstDate || "",
      clock: toDateTimeLocalValue(data.festival.clock),
    });
  };

  useEffect(() => {
    loadFestival().catch(() => setError("Could not load festival"));
    getAdminSummaryAxiosFunction()
      .then(setSummary)
      .catch(() => setSummary(null));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      const data = await updateFestivalAxiosFunction(form);
      setFestival(data.festival);
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleAdvanceClock = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      const data = await advanceClockAxiosFunction({ clock: advanceClock });
      setFestival(data.festival);
      setForm({ ...form, clock: toDateTimeLocalValue(data.festival.clock) });
      setAdvanceClock("");
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      const data = await createUserAxiosFunction(userForm);
      setMessage(`${data.message}: ${data.user.email} (${data.user.role})`);
      setUserForm({ name: "", email: "", password: "", role: "organizer" });
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="container py-5">
      <h1>Admin Dashboard</h1>
      {user && (
        <p className="text-muted">
          Signed in as {user.name} ({user.email}) — {user.role}
        </p>
      )}

      {festival && (
        <div className="alert alert-info">
          <strong>Current Festival Time:</strong> {formatFestivalTime(festival.clock)}
          <br />
          <strong>Festival Dates:</strong>{" "}
          {festival.dates.length
            ? festival.dates.map(formatFestivalDate).join(", ")
            : "Not set"}
          {festival.datesLocked && (
            <>
              <br />
              <strong>Dates are locked.</strong>
            </>
          )}
        </div>
      )}

      {summary && (
        <>
          <div className="row g-3 mb-3">
            {[
              ["Participants", summary.accountCounts.participant],
              ["Organizers", summary.accountCounts.organizer],
              ["Admins", summary.accountCounts.admin],
              ["Judges", summary.accountCounts.judge],
            ].map(([label, count]) => (
              <div className="col-6 col-md-3" key={label}>
                <div className="card text-center">
                  <div className="card-body">
                    <div className="h3">{count}</div>
                    <div>{label}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="row g-3 mb-4">
            {["Draft", "Upcoming", "Open", "Closed"].map((state) => (
              <div className="col-6 col-md-3" key={state}>
                <div className="card text-center">
                  <div className="card-body">
                    <div className="h3">{summary.eventCounts[state]}</div>
                    <div>{state} Events</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p>
            <Link className="btn btn-outline-primary" to="/users">
              Users
            </Link>
          </p>
        </>
      )}

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <div className="card">
            <div className="card-body">
              <h2 className="h5">Festival Settings</h2>
              <form onSubmit={handleSave}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="title">Festival Title</label>
                  <input id="title" name="title" className="form-control" value={form.title} onChange={handleChange} required />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="firstDate">First Date</label>
                  <input id="firstDate" name="firstDate" type="date" className="form-control" value={form.firstDate} onChange={handleChange} required />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="clock">Festival Clock</label>
                  <input id="clock" name="clock" type="datetime-local" className="form-control" value={form.clock} onChange={handleChange} />
                </div>
                <button type="submit" className="btn btn-primary">Save</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card">
            <div className="card-body">
              <h2 className="h5">Advance Clock</h2>
              <form onSubmit={handleAdvanceClock}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="advanceClock">New Festival Time</label>
                  <input
                    id="advanceClock"
                    type="datetime-local"
                    className="form-control"
                    value={advanceClock}
                    onChange={(e) => setAdvanceClock(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-warning">Advance Clock</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card">
            <div className="card-body">
              <h2 className="h5">Create User</h2>
              <form onSubmit={handleCreateUser}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="userName">Name</label>
                  <input id="userName" className="form-control" value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="userEmail">Email</label>
                  <input id="userEmail" type="email" className="form-control" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="userPassword">Password</label>
                  <input id="userPassword" type="password" className="form-control" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} required />
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor="userRole">Role</label>
                  <select id="userRole" className="form-select" value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}>
                    <option value="organizer">Organizer</option>
                    <option value="judge">Judge</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary">Create User</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
