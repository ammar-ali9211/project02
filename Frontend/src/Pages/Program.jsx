import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProgramAxiosFunction } from "../Services/ProgramApi.js";
import { getVenuesAxiosFunction } from "../Services/VenueApi.js";

function Program() {
  const [program, setProgram] = useState([]);
  const [venues, setVenues] = useState([]);
  const [day, setDay] = useState("");
  const [venue, setVenue] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getVenuesAxiosFunction().then((d) => setVenues(d.venues)).catch(() => {});
  }, []);
  useEffect(() => {
    const params = {};
    if (day) params.day = day;
    if (venue) params.venue = venue;
    getProgramAxiosFunction(params)
      .then((d) => setProgram(d.program))
      .catch((err) => setError(err.response?.data?.message || "Could not load program"));
  }, [day, venue]);

  return (
    <div className="container py-5">
      <h1>Program</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row g-2 mb-4">
        <div className="col-6 col-md-3">
          <label className="form-label">Day</label>
          <select className="form-select" value={day} onChange={(e) => setDay(e.target.value)}>
            <option value="">All days</option>
            <option value="1">Day 1</option><option value="2">Day 2</option><option value="3">Day 3</option>
          </select>
        </div>
        <div className="col-6 col-md-3">
          <label className="form-label">Venue</label>
          <select className="form-select" value={venue} onChange={(e) => setVenue(e.target.value)}>
            <option value="">All venues</option>
            {venues.map((v) => <option key={v.code} value={v.code}>{v.code} — {v.name}</option>)}
          </select>
        </div>
      </div>
      {program.length === 0 ? <p>No events in the program yet.</p> : (
        <div className="row g-3">
          {program.map((item) => (
            <div className="col-12 col-md-6" key={item.code}>
              <div className="card card-body h-100">
                <h5>{item.code} — {item.title}</h5>
                <p className="mb-1">{item.format} · Entry Fee: PKR {item.fee}</p>
                <p className="mb-1">Remaining places: {item.remainingPlaces} of {item.capacity}</p>
                {item.cancelled ? (
                  <p className="mb-2"><span className="badge bg-danger">Cancelled</span></p>
                ) : item.scheduled ? (
                  <p className="mb-2">
                    Day {item.session.day} · {item.session.date} · {item.session.start}–{item.session.end} · {item.session.venueCode} ({item.session.venueName})
                  </p>
                ) : (
                  <p className="mb-2"><span className="badge bg-warning text-dark">Unscheduled</span></p>
                )}
                <Link className="btn btn-sm btn-outline-primary align-self-start" to={`/events/${item.code}`}>
                  View Event
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Program;
