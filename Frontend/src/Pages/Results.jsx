import { useEffect, useState } from "react";
import { getProgramAxiosFunction } from "../Services/ProgramApi.js";
import { getResultsAxiosFunction, submitAppealAxiosFunction } from "../Services/ResultsApi.js";

function Results() {
  const [competitions, setCompetitions] = useState([]);
  const [code, setCode] = useState("");
  const [version, setVersion] = useState("");
  const [data, setData] = useState(null);
  const [appeal, setAppeal] = useState({ entryId: "", criterion: "design", grounds: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const isParticipant = Boolean(sessionStorage.getItem("participantToken"));

  useEffect(() => {
    getProgramAxiosFunction()
      .then((d) => setCompetitions(d.program.filter((p) => p.format === "Competition")))
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (!code) return;
    getResultsAxiosFunction(code, version || undefined)
      .then(setData)
      .catch((err) => setError(err.response?.data?.message || "Could not load results"));
  }, [code, version]);

  const submitAppeal = async (e) => {
    e.preventDefault();
    setError(""); setMessage("");
    try {
      const result = await submitAppealAxiosFunction({ code, ...appeal });
      setMessage(result.message);
    } catch (err) {
      setError(err.response?.data?.message || "Appeal failed");
    }
  };

  return (
    <div className="container py-5">
      <h1>Results</h1>
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row g-2 mb-4">
        <div className="col-6 col-md-4">
          <label className="form-label">Competition</label>
          <select className="form-select" value={code} onChange={(e) => { setCode(e.target.value); setVersion(""); }}>
            <option value="">Select competition</option>
            {competitions.map((c) => <option key={c.code} value={c.code}>{c.code} — {c.title}</option>)}
          </select>
        </div>
        {data && data.versions.length > 0 && (
          <div className="col-6 col-md-3">
            <label className="form-label">Publication Version</label>
            <select className="form-select" value={version} onChange={(e) => setVersion(e.target.value)}>
              <option value="">Latest</option>
              {data.versions.map((v) => <option key={v} value={v}>Version {v}</option>)}
            </select>
          </div>
        )}
      </div>
      {data && !data.publication && <p>Results are not published yet.</p>}
      {data && data.publication && (
        <>
          <p>Version {data.publication.version}</p>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr><th>Rank</th><th>Team</th><th>Design</th><th>Execution</th><th>Impact</th><th>Total</th></tr>
              </thead>
              <tbody>
                {data.publication.rankings.map((r) => (
                  <tr key={r.entryId}>
                    <td>{r.rank}</td><td>{r.teamName}</td>
                    <td>{r.designAverage.toFixed(2)}</td>
                    <td>{r.executionAverage.toFixed(2)}</td>
                    <td>{r.impactAverage.toFixed(2)}</td>
                    <td>{r.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {isParticipant && (
            <form onSubmit={submitAppeal} className="card card-body mt-4">
              <h5>Appeal (recorded captain, once per competition)</h5>
              <div className="row g-2 align-items-end">
                <div className="col-12 col-md-4">
                  <label className="form-label">Your Entry ID</label>
                  <input className="form-control" value={appeal.entryId} required
                    onChange={(e) => setAppeal({ ...appeal, entryId: e.target.value })} />
                </div>
                <div className="col-6 col-md-2">
                  <label className="form-label">Criterion</label>
                  <select className="form-select" value={appeal.criterion}
                    onChange={(e) => setAppeal({ ...appeal, criterion: e.target.value })}>
                    <option value="design">Design</option>
                    <option value="execution">Execution</option>
                    <option value="impact">Impact</option>
                  </select>
                </div>
                <div className="col-12 col-md-4">
                  <label className="form-label">Grounds</label>
                  <input className="form-control" value={appeal.grounds} required
                    onChange={(e) => setAppeal({ ...appeal, grounds: e.target.value })} />
                </div>
                <div className="col-auto">
                  <button className="btn btn-primary" type="submit">Submit Appeal</button>
                </div>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}

export default Results;
