import { useEffect, useState } from "react";
import FestivalClock from "../Components/FestivalClock.jsx";
import {
  getJudgeTeamsAxiosFunction, getMyJudgingAxiosFunction,
  saveDraftAxiosFunction, submitScoresAxiosFunction,
} from "../Services/JudgingApi.js";

function JudgeDashboard() {
  const [competitions, setCompetitions] = useState([]);
  const [teams, setTeams] = useState({});
  const [scores, setScores] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    getMyJudgingAxiosFunction()
      .then((d) => setCompetitions(d.competitions))
      .catch((err) => setError(err.response?.data?.message || "Could not load competitions"));
  useEffect(() => { load(); }, []);

  const showTeams = (code) =>
    getJudgeTeamsAxiosFunction(code)
      .then((d) => setTeams({ ...teams, [code]: d.teams }))
      .catch((err) => setError(err.response?.data?.message || "Could not load teams"));

  const act = async (fn) => {
    setError(""); setMessage("");
    try {
      const data = await fn();
      setMessage(data.message);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  const setScore = (entryId, key, value) =>
    setScores({ ...scores, [entryId]: { ...(scores[entryId] || {}), [key]: value } });

  return (
    <div className="container py-5">
      <h1>Judge Dashboard</h1>
      <FestivalClock />
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {competitions.length === 0 ? <p>No assigned competitions yet.</p> :
        competitions.map((comp) => (
          <div className="card card-body mb-4" key={comp.code}>
            <h5>{comp.code} — {comp.title}</h5>
            <p className="mb-1">
              {comp.session
                ? `Day ${comp.session.day}, ${comp.session.date}, ${comp.session.start}–${comp.session.end} at ${comp.session.venueCode}`
                : "Unscheduled"}
              {" "}· Eligible teams: {comp.eligibleTeams} · Your submissions: {comp.submittedCount}
            </p>
            <button className="btn btn-sm btn-outline-primary align-self-start mb-3" onClick={() => showTeams(comp.code)}>
              View Teams
            </button>
            {(teams[comp.code] || []).map((team) => (
              <div className="border rounded p-3 mb-2" key={team.entryId}>
                <strong>{team.teamName}</strong> — {team.members.join(", ")}
                {team.submitted && (
                  <span> · Submitted: Design {team.submitted.design}, Execution {team.submitted.execution}, Impact {team.submitted.impact}</span>
                )}
                <div className="row g-2 align-items-end mt-1">
                  {["design", "execution", "impact"].map((key) => (
                    <div className="col-4 col-md-2" key={key}>
                      <label className="form-label text-capitalize">{key}</label>
                      <input className="form-control" type="number" min="0" max="100"
                        value={scores[team.entryId]?.[key] ?? ""}
                        onChange={(e) => setScore(team.entryId, key, e.target.value)} />
                    </div>
                  ))}
                  <div className="col-auto">
                    <button className="btn btn-outline-secondary"
                      onClick={() => act(() => saveDraftAxiosFunction({ code: comp.code, entryId: team.entryId, ...(scores[team.entryId] || {}) }))}>
                      Save Draft
                    </button>
                  </div>
                  <div className="col-auto">
                    <button className="btn btn-primary"
                      onClick={() => act(() => submitScoresAxiosFunction({ code: comp.code, entryId: team.entryId, ...(scores[team.entryId] || {}) }))}>
                      Submit Scores
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
    </div>
  );
}

export default JudgeDashboard;
