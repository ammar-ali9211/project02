import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import FestivalClock from "../Components/FestivalClock.jsx";
import {
  assignJudgeAxiosFunction, decideAttendanceAxiosFunction,
  finalizeAttendanceAxiosFunction, getAttendanceAxiosFunction,
  getJudgesAxiosFunction, openAttendanceAxiosFunction,
} from "../Services/JudgingApi.js";
import { publishResultsAxiosFunction } from "../Services/ResultsApi.js";

function EventAttendance() {
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [judges, setJudges] = useState([]);
  const [judgeEmail, setJudgeEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    getAttendanceAxiosFunction(code).then(setData)
      .catch((err) => setError(err.response?.data?.message || "Could not load attendance"));
    getJudgesAxiosFunction(code).then((d) => setJudges(d.judges)).catch(() => {});
  };
  useEffect(load, [code]);

  const act = async (fn) => {
    setError(""); setMessage("");
    try {
      const result = await fn();
      setMessage(result.message);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div className="container py-5">
      <h1>Attendance {code}</h1>
      <FestivalClock />
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {data && data.format === "Competition" && (
        <div className="card card-body mb-4">
          <h5>Judges ({judges.length}/3)</h5>
          <ul>{judges.map((j) => <li key={j.id}>{j.name} — {j.email}</li>)}</ul>
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-5">
              <label className="form-label">Judge Email</label>
              <input className="form-control" value={judgeEmail} onChange={(e) => setJudgeEmail(e.target.value)} />
            </div>
            <div className="col-auto">
              <button className="btn btn-primary" onClick={() => act(() => assignJudgeAxiosFunction({ code, judgeEmail }))}>
                Assign Judge
              </button>
            </div>
          </div>
        </div>
      )}
      {data && !data.attendanceOpen && (
        <button className="btn btn-primary mb-4" onClick={() => act(() => openAttendanceAxiosFunction(code))}>
          Open Attendance
        </button>
      )}
      {data && data.entries.map((entry) => (
        <div className="card card-body mb-3" key={entry.entryId}>
          <h5>{entry.teamName || "Entry"} {entry.settled ? "" : "(not settled)"}</h5>
          {entry.exclusionReason && <p className="text-danger">Excluded: {entry.exclusionReason}</p>}
          {entry.decisions.map((d) => (
            <div className="d-flex align-items-center gap-2 mb-1" key={d.user}>
              <span className="me-auto">{d.name}: {d.present === null ? "not decided" : d.present ? "Present" : "Absent"}</span>
              {data.attendanceOpen && !data.attendanceFinal && (
                <>
                  <button className="btn btn-sm btn-success"
                    onClick={() => act(() => decideAttendanceAxiosFunction(code, { entryId: entry.entryId, userId: d.user, present: true }))}>
                    Present
                  </button>
                  <button className="btn btn-sm btn-outline-danger"
                    onClick={() => act(() => decideAttendanceAxiosFunction(code, { entryId: entry.entryId, userId: d.user, present: false }))}>
                    Absent
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      ))}
      {data && data.attendanceOpen && !data.attendanceFinal && (
        <button className="btn btn-warning" onClick={() => act(() => finalizeAttendanceAxiosFunction(code))}>
          Finalize Attendance
        </button>
      )}
      {data && data.attendanceFinal && <p><strong>Attendance is final.</strong></p>}
      {data && data.format === "Competition" && data.attendanceFinal && (
        <button className="btn btn-success" onClick={() => act(() => publishResultsAxiosFunction(code))}>
          Publish Results
        </button>
      )}
    </div>
  );
}

export default EventAttendance;
