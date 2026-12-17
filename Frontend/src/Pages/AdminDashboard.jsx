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

function AdminDashboard() {
  const user = getSessionUser();
  const [festival, setFestival] = useState(null);
  const [form, setForm] = useState({ title: "", firstDate: "", clock: "" });
  const [advanceClock, setAdvanceClock] = useState("");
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
      </div>
    </div>
  );
}

export default AdminDashboard;
