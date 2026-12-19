import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import FestivalClock from "../Components/FestivalClock.jsx";
import { formatFestivalTime } from "../Services/FestivalApi.js";
import {
  getMyRegistrationAxiosFunction,
  withdrawEntryAxiosFunction,
} from "../Services/RegistrationApi.js";

function MyEntries() {
  const [data, setData] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    getMyRegistrationAxiosFunction()
      .then(setData)
      .catch((err) => setError(err.response?.data?.message || "Could not load entries"));

  useEffect(() => { load(); }, []);

  const withdraw = async (id) => {
    setError(""); setMessage("");
    try {
      await withdrawEntryAxiosFunction(id);
      setMessage("Entry withdrawn");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Withdraw failed");
    }
  };

  return (
    <div className="container py-5">
      <h1>My Entries</h1>
      <FestivalClock />
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {data && (
        <>
          <p><strong>Confirmed Entries:</strong> {data.confirmedEntries} of 3</p>
          <p><strong>Remaining Allowance:</strong> {data.remainingAllowance}</p>
          <p><Link className="btn btn-outline-primary" to="/notices">Notices ({data.unreadNotices} unread)</Link></p>
          {data.entries.length === 0 ? <p>No entries yet.</p> : data.entries.map((entry) => (
            <div className="card mb-3" key={entry.id}>
              <div className="card-body">
                <h2 className="h5">
                  <Link to={`/events/${entry.eventCode}`}>{entry.eventCode}</Link> — {entry.eventTitle}
                </h2>
                <p className="mb-1"><strong>Entry ID:</strong> {entry.id}</p>
                <p className="mb-1"><strong>Status:</strong> {entry.status}</p>
                {entry.teamName && <p className="mb-1"><strong>Team:</strong> {entry.teamName}</p>}
                <p className="mb-1"><strong>Division:</strong> {entry.division}</p>
                <p className="mb-1"><strong>Roster:</strong> {entry.members.map((m) => `${m.name} (${m.email})`).join(", ")}</p>
                <p className="mb-1"><strong>Submission Time:</strong> {formatFestivalTime(entry.submittedAt)}</p>
                <p className="mb-1"><strong>Confirmation Time:</strong> {entry.confirmedAt ? formatFestivalTime(entry.confirmedAt) : "—"}</p>
                {entry.withdrawReason && <p className="mb-1"><strong>Withdraw Reason:</strong> {entry.withdrawReason}</p>}
                {["confirmed", "waiting"].includes(entry.status) && (
                  <button className="btn btn-outline-danger mt-2" onClick={() => withdraw(entry.id)}>
                    Withdraw
                  </button>
                )}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default MyEntries;
