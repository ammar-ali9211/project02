import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import FestivalClock from "../Components/FestivalClock.jsx";
import { formatFestivalTime } from "../Services/FestivalApi.js";
import {
  getOrganizerClaimsAxiosFunction,
  withdrawEntryAxiosFunction,
} from "../Services/RegistrationApi.js";

function OrganizerClaims() {
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [reasons, setReasons] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    getOrganizerClaimsAxiosFunction(code)
      .then(setData)
      .catch((err) => setError(err.response?.data?.message || "Could not load claims"));

  useEffect(() => { load(); }, [code]);

  const withdraw = async (id) => {
    setError(""); setMessage("");
    try {
      await withdrawEntryAxiosFunction(id, reasons[id] || "");
      setMessage("Entry withdrawn");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Withdraw failed");
    }
  };

  return (
    <div className="container py-5">
      <h1>Event Claims</h1>
      <FestivalClock />
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {data && (
        <>
          <h2 className="h4">{data.code} — {data.title}</h2>
          <p className="mb-1"><strong>Format:</strong> {data.format} · <strong>State:</strong> {data.state}</p>
          <p className="mb-1"><strong>Capacity:</strong> {data.capacity} · <strong>Occupancy:</strong> {data.occupancy} · <strong>Vacancies:</strong> {data.vacancies} · <strong>Queue Size:</strong> {data.queueSize}</p>
          {data.claims.length === 0 ? <p>No claims yet.</p> : data.claims.map((claim, index) => (
            <div className="card mb-3" key={claim.id}>
              <div className="card-body">
                <h3 className="h6">#{index + 1} · {claim.status} · Division {claim.division}{claim.teamName ? ` · ${claim.teamName}` : ""}</h3>
                <p className="mb-1"><strong>Entry ID:</strong> {claim.id}</p>
                <p className="mb-1"><strong>Roster:</strong> {claim.members.map((m) => `${m.name} (${m.email}, Division ${m.division})`).join(", ")}</p>
                <p className="mb-1"><strong>Submission Time:</strong> {formatFestivalTime(claim.submittedAt)}</p>
                {claim.blockingMembers.length > 0 && (
                  <p className="mb-1 text-danger">
                    <strong>Blocking Members:</strong> {claim.blockingMembers.map((m) => `${m.name} (${m.email})`).join(", ")} — reached the limit of 3 confirmed entries
                  </p>
                )}
                <div className="row g-2 align-items-end mt-2">
                  <div className="col-12 col-md-6">
                    <label className="form-label">Withdraw Reason</label>
                    <input className="form-control" value={reasons[claim.id] || ""}
                      onChange={(e) => setReasons({ ...reasons, [claim.id]: e.target.value })} />
                  </div>
                  <div className="col-auto">
                    <button className="btn btn-outline-danger" onClick={() => withdraw(claim.id)}>Withdraw</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          <Link className="btn btn-outline-primary" to="/manage-events">Back to Manage Events</Link>
        </>
      )}
    </div>
  );
}

export default OrganizerClaims;
