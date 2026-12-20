import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import FestivalClock from "../Components/FestivalClock.jsx";
import { assignSessionAxiosFunction, getSessionAxiosFunction } from "../Services/ProgramApi.js";
import { getVenuesAxiosFunction } from "../Services/VenueApi.js";

function ScheduleEvent() {
  const { code } = useParams();
  const [info, setInfo] = useState(null);
  const [venues, setVenues] = useState([]);
  const [form, setForm] = useState({ venueCode: "", day: 1, start: "09:00", end: "11:00" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [conflicts, setConflicts] = useState([]);

  const load = () =>
    getSessionAxiosFunction(code)
      .then((data) => {
        setInfo(data);
        if (data.session) setForm({ venueCode: data.session.venueCode, day: data.session.day, start: data.session.start, end: data.session.end });
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load session"));
  useEffect(() => {
    load();
    getVenuesAxiosFunction().then((data) => setVenues(data.venues)).catch(() => {});
  }, [code]);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setMessage(""); setConflicts([]);
    try {
      const data = await assignSessionAxiosFunction({
        code, ...form, day: Number(form.day),
        version: info?.session ? info.session.version : 0,
      });
      setMessage(data.message);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
      setConflicts(err.response?.data?.conflicts || []);
      load();
    }
  };

  return (
    <div className="container py-5">
      <h1>Schedule {code}</h1>
      <FestivalClock />
      {info && (
        <p>
          {info.title} ({info.format}, capacity {info.capacity}) needs {info.seatsNeeded} seats.{" "}
          {info.scheduled
            ? `Currently: day ${info.session.day}, ${info.session.date}, ${info.session.start} to ${info.session.end} at ${info.session.venueCode} (version ${info.session.version}).`
            : "Currently unscheduled."}
        </p>
      )}
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {conflicts.length > 0 && (
        <ul className="alert alert-warning">
          {conflicts.map((c, i) => <li key={i}>{c.detail}</li>)}
        </ul>
      )}
      <form onSubmit={submit} className="card card-body">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-3">
            <label className="form-label">Venue</label>
            <select className="form-select" value={form.venueCode} required
              onChange={(e) => setForm({ ...form, venueCode: e.target.value })}>
              <option value="">Select venue</option>
              {venues.map((v) => <option key={v.code} value={v.code}>{v.code} — {v.name} ({v.seats} seats)</option>)}
            </select>
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label">Day</label>
            <select className="form-select" value={form.day}
              onChange={(e) => setForm({ ...form, day: e.target.value })}>
              <option value="1">Day 1</option><option value="2">Day 2</option><option value="3">Day 3</option>
            </select>
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label">Start</label>
            <input className="form-control" type="time" step="1800" value={form.start}
              onChange={(e) => setForm({ ...form, start: e.target.value })} required />
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label">End</label>
            <input className="form-control" type="time" step="1800" value={form.end}
              onChange={(e) => setForm({ ...form, end: e.target.value })} required />
          </div>
          <div className="col-auto">
            <button className="btn btn-primary" type="submit">{info?.scheduled ? "Move Session" : "Assign Session"}</button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ScheduleEvent;
