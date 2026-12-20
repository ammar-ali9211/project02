import { useEffect, useState } from "react";
import FestivalClock from "../Components/FestivalClock.jsx";
import {
  createVenueAxiosFunction,
  getVenuesAxiosFunction,
  updateVenueAxiosFunction,
} from "../Services/VenueApi.js";

function Venues() {
  const [venues, setVenues] = useState([]);
  const [form, setForm] = useState({ code: "", name: "", seats: "" });
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    getVenuesAxiosFunction()
      .then((data) => setVenues(data.venues))
      .catch((err) => setError(err.response?.data?.message || "Could not load venues"));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setMessage("");
    try {
      if (editing) {
        await updateVenueAxiosFunction(editing, form);
        setMessage("Venue updated");
      } else {
        await createVenueAxiosFunction(form);
        setMessage("Venue created");
      }
      setForm({ code: "", name: "", seats: "" });
      setEditing(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div className="container py-5">
      <h1>Venues</h1>
      <FestivalClock />
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={submit} className="card card-body mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-3">
            <label className="form-label">Code</label>
            <input className="form-control" value={form.code} disabled={Boolean(editing)}
              onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label">Name</label>
            <input className="form-control" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="col-12 col-md-3">
            <label className="form-label">Seats</label>
            <input className="form-control" type="number" min="1" value={form.seats}
              onChange={(e) => setForm({ ...form, seats: e.target.value })} required />
          </div>
          <div className="col-auto">
            <button className="btn btn-primary" type="submit">{editing ? "Save" : "Create Venue"}</button>
          </div>
        </div>
      </form>
      {venues.length === 0 ? <p>No venues yet.</p> : (
        <div className="table-responsive">
          <table className="table">
            <thead><tr><th>Code</th><th>Name</th><th>Seats</th><th>Action</th></tr></thead>
            <tbody>
              {venues.map((venue) => (
                <tr key={venue.id}>
                  <td>{venue.code}</td><td>{venue.name}</td><td>{venue.seats}</td>
                  <td>
                    <button className="btn btn-sm btn-outline-primary"
                      onClick={() => { setEditing(venue.id); setForm({ code: venue.code, name: venue.name, seats: venue.seats }); }}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Venues;
