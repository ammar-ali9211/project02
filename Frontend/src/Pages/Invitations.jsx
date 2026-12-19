import { useEffect, useState } from "react";
import FestivalClock from "../Components/FestivalClock.jsx";
import { formatFestivalTime } from "../Services/FestivalApi.js";
import {
  getMyInvitationsAxiosFunction,
  respondInvitationAxiosFunction,
  revokeInvitationAxiosFunction,
} from "../Services/RegistrationApi.js";

function Invitations() {
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    getMyInvitationsAxiosFunction()
      .then((data) => { setReceived(data.received); setSent(data.sent); })
      .catch((err) => setError(err.response?.data?.message || "Could not load invitations"));

  useEffect(() => { load(); }, []);

  const act = async (work, success) => {
    setError(""); setMessage("");
    try { await work(); setMessage(success); load(); }
    catch (err) { setError(err.response?.data?.message || "Action failed"); }
  };

  const row = (i, kind) => (
    <tr key={i.id}>
      <td>{i.eventCode}</td>
      <td>{i.teamName}</td>
      <td>{kind === "received" ? `${i.senderName} (${i.senderEmail})` : `${i.recipientName} (${i.recipientEmail})`}</td>
      <td>{formatFestivalTime(i.time)}</td>
      <td>{i.status}</td>
      <td>
        {kind === "received" && i.status === "pending" && (
          <>
            <button className="btn btn-sm btn-success me-2"
              onClick={() => act(() => respondInvitationAxiosFunction(i.id, true), "Invitation accepted")}>Accept</button>
            <button className="btn btn-sm btn-outline-danger"
              onClick={() => act(() => respondInvitationAxiosFunction(i.id, false), "Invitation declined")}>Decline</button>
          </>
        )}
        {kind === "sent" && i.status === "pending" && (
          <button className="btn btn-sm btn-outline-warning"
            onClick={() => act(() => revokeInvitationAxiosFunction(i.id), "Invitation revoked")}>Revoke</button>
        )}
      </td>
    </tr>
  );

  const table = (title, list, kind) => (
    <>
      <h2 className="h4 mt-4">{title}</h2>
      {list.length === 0 ? <p>None</p> : (
        <div className="table-responsive">
          <table className="table">
            <thead><tr><th>Competition</th><th>Team</th><th>{kind === "received" ? "Sender" : "Recipient"}</th><th>Time</th><th>Outcome</th><th>Action</th></tr></thead>
            <tbody>{list.map((i) => row(i, kind))}</tbody>
          </table>
        </div>
      )}
    </>
  );

  return (
    <div className="container py-5">
      <h1>Invitations</h1>
      <FestivalClock />
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {table("Received", received, "received")}
      {table("Sent", sent, "sent")}
    </div>
  );
}

export default Invitations;
