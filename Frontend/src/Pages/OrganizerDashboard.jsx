import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyEventsAxiosFunction } from "../Services/EventApi.js";
import { getSessionUser } from "../Services/AuthApi.js";
import FestivalClock from "../Components/FestivalClock.jsx";

function OrganizerDashboard() {
  const user = getSessionUser();
  const [counts, setCounts] = useState({ Draft: 0, Upcoming: 0, Open: 0, Closed: 0 });
  const [error, setError] = useState("");

  useEffect(() => {
    getMyEventsAxiosFunction("")
      .then((data) => setCounts(data.counts))
      .catch(() => setError("Could not load your events"));
  }, []);

  return (
    <div className="container py-5">
      <h1>Organizer Dashboard</h1>
      <FestivalClock />
      {user && (
        <p className="text-muted">
          Signed in as {user.name} ({user.email}) — {user.role}
        </p>
      )}
      {error && <div className="alert alert-danger">{error}</div>}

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

      <Link className="btn btn-primary" to="/manage-events">
        Manage Events
      </Link>
    </div>
  );
}

export default OrganizerDashboard;
