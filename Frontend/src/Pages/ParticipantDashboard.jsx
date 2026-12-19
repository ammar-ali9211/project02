import { useEffect, useState } from "react";
import { eventImageFor } from "../images.js";
import { Link } from "react-router-dom";
import { getPublicEventsAxiosFunction } from "../Services/EventApi.js";
import { formatFestivalTime } from "../Services/FestivalApi.js";
import { getSessionUser } from "../Services/AuthApi.js";
import FestivalClock from "../Components/FestivalClock.jsx";

function ParticipantDashboard() {
  const user = getSessionUser();
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOpenEvents = async () => {
      const first = await getPublicEventsAxiosFunction({ state: "Open", page: 1 });
      let all = first.events;
      for (let page = 2; page <= first.totalPages; page += 1) {
        const data = await getPublicEventsAxiosFunction({ state: "Open", page });
        all = [...all, ...data.events];
      }
      setEvents(all);
    };
    loadOpenEvents().catch(() => setError("Could not load open events"));
  }, []);

  return (
    <div className="container py-5">
      <h1>Participant Dashboard</h1>
      <FestivalClock />
      {user && (
        <p className="text-muted">
          Signed in as {user.name} ({user.email}) — {user.role}
        </p>
      )}
      <p>
        <Link className="btn btn-outline-primary me-2" to="/my-entries">My Entries</Link>
        <Link className="btn btn-outline-primary me-2" to="/my-teams">My Teams</Link>
        <Link className="btn btn-outline-primary me-2" to="/invitations">Invitations</Link>
        <Link className="btn btn-outline-primary me-2" to="/notices">Notices</Link>
        <Link className="btn btn-outline-primary" to="/my-profile">My Profile</Link>
      </p>

      <h2 className="h4">Open Events</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {events.length === 0 ? (
        <p>No events are open right now.</p>
      ) : (
        <div className="row g-3">
          {events.map((event) => (
            <div className="col-12 col-md-6 col-lg-4" key={event.id}>
              <div className="card h-100">
                <img src={eventImageFor(event)} alt={event.format} className="card-img-top event-card-img" />
                <div className="card-body">
                  <h3 className="h5">
                    <Link to={`/events/${event.code}`}>
                      {event.code} — {event.title}
                    </Link>
                  </h3>
                  <p className="mb-1"><strong>Format:</strong> {event.format}</p>
                  <p className="mb-1"><strong>Entry Fee:</strong> PKR {event.fee}</p>
                  <p className="mb-0">
                    <strong>Closing Time:</strong> {formatFestivalTime(event.closingTime)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ParticipantDashboard;
