import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import FestivalClock from "../Components/FestivalClock.jsx";
import { getSessionUser } from "../Services/AuthApi.js";
import {
  getMyTeamsAxiosFunction,
  inviteToTeamAxiosFunction,
  leaveTeamAxiosFunction,
  revokeInvitationAxiosFunction,
  transferCaptainAxiosFunction,
} from "../Services/RegistrationApi.js";

function MyTeams() {
  const user = getSessionUser();
  const [teams, setTeams] = useState([]);
  const [emails, setEmails] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    getMyTeamsAxiosFunction()
      .then((data) => setTeams(data.teams))
      .catch((err) => setError(err.response?.data?.message || "Could not load teams"));

  useEffect(() => { load(); }, []);

  const act = async (work, success) => {
    setError(""); setMessage("");
    try { await work(); setMessage(success); load(); }
    catch (err) { setError(err.response?.data?.message || "Action failed"); }
  };

  return (
    <div className="container py-5">
      <h1>My Teams</h1>
      <FestivalClock />
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {teams.length === 0 ? (
        <p>You have no teams yet. Open a competition and create a team there.</p>
      ) : teams.map((team) => (
        <div className="card mb-3" key={team.id}>
          <div className="card-body">
            <h2 className="h5">
              <Link to={`/events/${team.eventCode}`}>{team.eventCode}</Link> — {team.name}
            </h2>
            <p className="mb-1"><strong>Competition:</strong> {team.eventTitle}</p>
            <p className="mb-1"><strong>Captain:</strong> {team.captain?.name} ({team.captain?.email})</p>
            <p className="mb-1"><strong>Registration Status:</strong> {team.registrationStatus}{team.locked ? " (locked)" : ""}</p>
            <p className="mb-1"><strong>Accepted Roster:</strong></p>
            <ul>
              {team.members.map((m) => (
                <li key={m.id}>
                  {m.name} ({m.email}) — Division {m.division}
                  {team.captain?.id === user.id && m.id !== user.id && !team.locked && (
                    <button className="btn btn-sm btn-outline-primary ms-2"
                      onClick={() => act(() => transferCaptainAxiosFunction(team.id, m.id), "Leadership transferred")}>
                      Make Captain
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <p className="mb-1"><strong>Outstanding Invitations:</strong></p>
            {team.outstandingInvitations.length === 0 ? <p>None</p> : (
              <ul>
                {team.outstandingInvitations.map((i) => (
                  <li key={i.id}>
                    {i.recipientName} ({i.recipientEmail})
                    {team.captain?.id === user.id && (
                      <button className="btn btn-sm btn-outline-warning ms-2"
                        onClick={() => act(() => revokeInvitationAxiosFunction(i.id), "Invitation revoked")}>
                        Revoke
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {team.captain?.id === user.id && !team.locked && (
              <div className="row g-2 align-items-end mb-2">
                <div className="col-12 col-md-6">
                  <label className="form-label">Invite by Email</label>
                  <input className="form-control" type="email" value={emails[team.id] || ""}
                    onChange={(e) => setEmails({ ...emails, [team.id]: e.target.value })} />
                </div>
                <div className="col-auto">
                  <button className="btn btn-primary"
                    onClick={() => act(() => inviteToTeamAxiosFunction(team.id, emails[team.id] || ""), "Invitation sent")}>
                    Invite
                  </button>
                </div>
              </div>
            )}
            {!team.locked && (
              <button className="btn btn-outline-danger"
                onClick={() => act(() => leaveTeamAxiosFunction(team.id), "You have left the team")}>
                Leave Team
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default MyTeams;
