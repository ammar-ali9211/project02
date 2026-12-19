import { useEffect, useState } from "react";
import { eventImageFor } from "../images.js";
import { Link, useParams } from "react-router-dom";
import { getEventDetailsAxiosFunction } from "../Services/EventApi.js";
import { formatFestivalTime } from "../Services/FestivalApi.js";
import { getSessionUser } from "../Services/AuthApi.js";
import {
  createTeamAxiosFunction,
  enterEventAxiosFunction,
  getEventStatusAxiosFunction,
} from "../Services/RegistrationApi.js";

function EventDetails() {
  const { code } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState(null);
  const [teamName, setTeamName] = useState("");
  const [message, setMessage] = useState("");
  const user = getSessionUser();

  const loadStatus = () => {
    if (user && user.role === "participant") {
      getEventStatusAxiosFunction(code).then(setStatus).catch(() => {});
    }
  };

  useEffect(() => {
    getEventDetailsAxiosFunction(code)
      .then((data) => setEvent(data.event))
      .catch((err) =>
        setError(err.response?.data?.message || "Could not load event")
      );
    loadStatus();
  }, [code]);

  return (
    <div className="container py-5">
      <h1>Event Details</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      {event && (
        <div className="card">
          <img src={eventImageFor(event)} alt={event.format} className="card-img-top event-details-img" />
          <div className="card-body">
            <h2 className="h4">{event.code} — {event.title}</h2>
            <p>{event.description}</p>
            <p className="mb-1"><strong>Format:</strong> {event.format}</p>
            <p className="mb-1"><strong>State:</strong> {event.state}</p>
            <p className="mb-1"><strong>Capacity:</strong> {event.capacity}</p>
            <p className="mb-1"><strong>Entry Fee:</strong> PKR {event.fee}</p>
            <p className="mb-1"><strong>Organizer:</strong> {event.organizerName}</p>
            <p className="mb-1">
              <strong>Opening Time:</strong> {formatFestivalTime(event.openingTime)}
            </p>
            <p className="mb-3">
              <strong>Closing Time:</strong> {formatFestivalTime(event.closingTime)}
            </p>
            {status && (
              <div className="border rounded p-3 mb-3">
                <h3 className="h6">Registration</h3>
                <p className="mb-1"><strong>Vacancies:</strong> {status.vacancies}</p>
                <p className="mb-1"><strong>Queue Size:</strong> {status.queueSize}</p>
                <p className="mb-1"><strong>My Status:</strong> {status.myStatus}</p>
                <p className="mb-2"><strong>Remaining Allowance:</strong> {status.remainingAllowance} of 3</p>
                {message && <div className="alert alert-success">{message}</div>}
                {event.state === "Open" && status.myStatus === "not entered" && event.format === "Workshop" && (
                  <button className="btn btn-primary" onClick={async () => {
                    setError(""); setMessage("");
                    try {
                      const data = await enterEventAxiosFunction({ code: event.code });
                      setMessage(`Entry submitted: ${data.entry.status}`);
                      loadStatus();
                    } catch (err) { setError(err.response?.data?.message || "Entry failed"); }
                  }}>
                    Request a Place
                  </button>
                )}
                {event.state === "Open" && event.format === "Competition" && !status.myTeam && (
                  <div className="row g-2 align-items-end">
                    <div className="col-12 col-md-6">
                      <label className="form-label">Team Name</label>
                      <input className="form-control" value={teamName} onChange={(e) => setTeamName(e.target.value)} />
                    </div>
                    <div className="col-auto">
                      <button className="btn btn-primary" onClick={async () => {
                        setError(""); setMessage("");
                        try {
                          await createTeamAxiosFunction({ code: event.code, name: teamName });
                          setMessage("Team created. Invite members from My Teams.");
                          loadStatus();
                        } catch (err) { setError(err.response?.data?.message || "Could not create team"); }
                      }}>
                        Create Team
                      </button>
                    </div>
                  </div>
                )}
                {event.state === "Open" && event.format === "Competition" && status.myTeam && status.myStatus === "not entered" && (
                  <>
                    <p className="mb-2">
                      <strong>My Team:</strong> {status.myTeam.name} ({status.myTeam.members.length} members)
                    </p>
                    {status.myTeam.captain && user && status.myTeam.captain.id === user.id ? (
                      <button className="btn btn-primary" onClick={async () => {
                        setError(""); setMessage("");
                        try {
                          const data = await enterEventAxiosFunction({ code: event.code, teamId: status.myTeam.id });
                          setMessage(`Entry submitted: ${data.entry.status}`);
                          loadStatus();
                        } catch (err) { setError(err.response?.data?.message || "Entry failed"); }
                      }}>
                        Enter Team
                      </button>
                    ) : (
                      <p className="mb-0">Only your captain can enter the team.</p>
                    )}
                  </>
                )}
              </div>
            )}
            <Link className="btn btn-outline-primary" to="/events">
              Back to Events
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventDetails;
