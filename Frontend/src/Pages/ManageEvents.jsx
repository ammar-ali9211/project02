import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { eventImageFor } from "../images.js";
import {
  createEventAxiosFunction,
  getMyEventsAxiosFunction,
  publishEventAxiosFunction,
  unpublishEventAxiosFunction,
  updateEventAxiosFunction,
} from "../Services/EventApi.js";
import { formatFestivalTime, toDateTimeLocalValue } from "../Services/FestivalApi.js";
import FestivalClock from "../Components/FestivalClock.jsx";

const emptyForm = {
  code: "",
  title: "",
  description: "",
  format: "Competition",
  capacity: "",
  fee: "",
  openingTime: "",
  closingTime: "",
};

function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [counts, setCounts] = useState({ Draft: 0, Upcoming: 0, Open: 0, Closed: 0 });
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadEvents = async (searchValue = search) => {
    const data = await getMyEventsAxiosFunction(searchValue);
    setEvents(data.events);
    setCounts(data.counts);
  };

  useEffect(() => {
    loadEvents("").catch(() => setError("Could not load events"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSearch = async (e) => {
    const value = e.target.value;
    setSearch(value);
    try {
      await loadEvents(value);
    } catch {
      setError("Could not load events");
    }
  };

  const startCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setMessage("");
    setError("");
  };

  const startEdit = (event) => {
    setForm({
      code: event.code,
      title: event.title,
      description: event.description,
      format: event.format,
      capacity: event.capacity,
      fee: event.fee,
      openingTime: toDateTimeLocalValue(event.openingTime),
      closingTime: toDateTimeLocalValue(event.closingTime),
    });
    setEditingId(event.id);
    setShowForm(true);
    setMessage("");
    setError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      const data = editingId
        ? await updateEventAxiosFunction(editingId, form)
        : await createEventAxiosFunction(form);
      setMessage(data.message);
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await loadEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const handlePublish = async (event) => {
    setMessage("");
    setError("");
    try {
      const data = await publishEventAxiosFunction(event.id);
      setMessage(data.message);
      await loadEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleUnpublish = async (event) => {
    setMessage("");
    setError("");
    try {
      const data = await unpublishEventAxiosFunction(event.id);
      setMessage(data.message);
      await loadEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="container py-5">
      <h1>Manage Events</h1>
      <FestivalClock />

      <div className="row g-3 mb-4">
        {["Draft", "Upcoming", "Open", "Closed"].map((state) => (
          <div className="col-6 col-md-3" key={state}>
            <div className="card text-center">
              <div className="card-body">
                <div className="h3">{counts[state]}</div>
                <div>{state}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="d-flex flex-wrap gap-2 mb-3">
        <button type="button" className="btn btn-primary" onClick={startCreate}>
          Create Event
        </button>
        <input
          className="form-control"
          style={{ maxWidth: "320px" }}
          placeholder="Search by title or code"
          value={search}
          onChange={handleSearch}
        />
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <h2 className="h5">{editingId ? `Edit ${form.code}` : "Create Event"}</h2>
            <form onSubmit={handleSave}>
              <div className="row g-3">
                <div className="col-12 col-md-4">
                  <label className="form-label" htmlFor="code">Code</label>
                  <input id="code" name="code" className="form-control" value={form.code} onChange={handleChange} disabled={Boolean(editingId)} required />
                </div>
                <div className="col-12 col-md-8">
                  <label className="form-label" htmlFor="title">Title</label>
                  <input id="title" name="title" className="form-control" value={form.title} onChange={handleChange} required />
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor="description">Description</label>
                  <textarea id="description" name="description" className="form-control" rows="3" value={form.description} onChange={handleChange} required />
                </div>
                <div className="col-12 col-md-3">
                  <label className="form-label" htmlFor="format">Format</label>
                  <select id="format" name="format" className="form-select" value={form.format} onChange={handleChange}>
                    <option>Competition</option>
                    <option>Workshop</option>
                  </select>
                </div>
                <div className="col-12 col-md-3">
                  <label className="form-label" htmlFor="capacity">Capacity</label>
                  <input id="capacity" name="capacity" type="number" min="1" max="20" className="form-control" value={form.capacity} onChange={handleChange} required />
                </div>
                <div className="col-12 col-md-3">
                  <label className="form-label" htmlFor="fee">Entry Fee (PKR)</label>
                  <input id="fee" name="fee" type="number" min="0" max="7000" className="form-control" value={form.fee} onChange={handleChange} required />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label" htmlFor="openingTime">Opening Time</label>
                  <input id="openingTime" name="openingTime" type="datetime-local" className="form-control" value={form.openingTime} onChange={handleChange} required />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label" htmlFor="closingTime">Closing Time</label>
                  <input id="closingTime" name="closingTime" type="datetime-local" className="form-control" value={form.closingTime} onChange={handleChange} required />
                </div>
              </div>
              <div className="d-flex gap-2 mt-3">
                <button type="submit" className="btn btn-success">Save</button>
                <button type="button" className="btn btn-outline-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {events.length === 0 ? (
        <p>No events found.</p>
      ) : (
        <div className="row g-3">
          {events.map((event) => (
            <div className="col-12 col-md-6" key={event.id}>
              <div className="card h-100">
                <img src={eventImageFor(event)} alt={event.format} className="card-img-top event-card-img" />
                <div className="card-body">
                  <h2 className="h5">{event.code} — {event.title}</h2>
                  <p className="mb-1"><strong>Format:</strong> {event.format}</p>
                  <p className="mb-1"><strong>State:</strong> {event.state}</p>
                  <p className="mb-1"><strong>Capacity:</strong> {event.capacity}</p>
                  <p className="mb-1"><strong>Entry Fee:</strong> PKR {event.fee}</p>
                  <p className="mb-1"><strong>Opening Time:</strong> {formatFestivalTime(event.openingTime)}</p>
                  <p className="mb-3"><strong>Closing Time:</strong> {formatFestivalTime(event.closingTime)}</p>
                  <div className="d-flex flex-wrap gap-2">
                    <button type="button" className="btn btn-outline-primary" onClick={() => startEdit(event)}>
                      Edit
                    </button>
                    <Link className="btn btn-outline-secondary" to={`/event-claims/${event.code}`}>
                      View Claims
                    </Link>
                    <Link className="btn btn-outline-success" to={`/schedule/${event.code}`}>
                      Schedule
                    </Link>
                    <Link className="btn btn-outline-dark" to={`/attendance/${event.code}`}>
                      Attendance
                    </Link>
                    {event.status === "draft" ? (
                      <button type="button" className="btn btn-primary" onClick={() => handlePublish(event)}>
                        Publish
                      </button>
                    ) : (
                      <button type="button" className="btn btn-outline-warning" onClick={() => handleUnpublish(event)}>
                        Unpublish
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ManageEvents;
