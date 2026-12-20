import { useEffect, useState } from "react";
import FestivalClock from "../Components/FestivalClock.jsx";
import {
  cancelEventAxiosFunction, getAppealsAxiosFunction, getAuditAxiosFunction,
  getReportAxiosFunction, lookupAxiosFunction, refundAxiosFunction,
  ruleAppealAxiosFunction,
} from "../Services/ResultsApi.js";

function AdminReports() {
  const [report, setReport] = useState(null);
  const [appeals, setAppeals] = useState([]);
  const [logs, setLogs] = useState([]);
  const [filters, setFilters] = useState({ organizerId: "", eventCode: "" });
  const [lookup, setLookup] = useState({ entryId: "", reference: "" });
  const [statement, setStatement] = useState(null);
  const [cancel, setCancel] = useState({ code: "", reason: "" });
  const [refund, setRefund] = useState({ entryId: "", amount: "", transactionId: "" });
  const [rulings, setRulings] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () => {
    getReportAxiosFunction().then(setReport).catch(() => {});
    getAppealsAxiosFunction().then((d) => setAppeals(d.appeals)).catch(() => {});
    getAuditAxiosFunction().then((d) => setLogs(d.logs)).catch(() => {});
  };
  useEffect(load, []);

  const act = async (fn) => {
    setError(""); setMessage("");
    try {
      const data = await fn();
      setMessage(data.message || "Done");
      load();
      return data;
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  const setRuling = (id, key, value) =>
    setRulings({ ...rulings, [id]: { ...(rulings[id] || {}), [key]: value } });

  return (
    <div className="container py-5">
      <h1>Reports</h1>
      <FestivalClock />
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card card-body mb-4">
        <h5>Financial Report</h5>
        <div className="row g-2 align-items-end mb-2">
          <div className="col-6 col-md-4">
            <label className="form-label">Organizer ID</label>
            <input className="form-control" value={filters.organizerId}
              onChange={(e) => setFilters({ ...filters, organizerId: e.target.value })} />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label">Event Code</label>
            <input className="form-control" value={filters.eventCode}
              onChange={(e) => setFilters({ ...filters, eventCode: e.target.value })} />
          </div>
          <div className="col-auto">
            <button className="btn btn-primary"
              onClick={() => getReportAxiosFunction(Object.fromEntries(Object.entries(filters).filter(([, v]) => v))).then(setReport)}>
              Filter
            </button>
          </div>
        </div>
        {report && (
          <p className="mb-0">
            Entries: {Object.entries(report.entryCounts).map(([k, v]) => `${k} ${v}`).join(", ") || "none"} ·
            Verified receipts PKR {report.verifiedReceipts} · Refunds paid PKR {report.refundsPaid} ·
            Refunds outstanding PKR {report.refundsOutstanding} · Net cash retained PKR {report.netCashRetained}
          </p>
        )}
      </div>

      <div className="card card-body mb-4">
        <h5>Statement Lookup</h5>
        <div className="row g-2 align-items-end">
          <div className="col-6 col-md-4">
            <label className="form-label">Entry ID</label>
            <input className="form-control" value={lookup.entryId}
              onChange={(e) => setLookup({ ...lookup, entryId: e.target.value })} />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label">Payment Reference</label>
            <input className="form-control" value={lookup.reference}
              onChange={(e) => setLookup({ ...lookup, reference: e.target.value })} />
          </div>
          <div className="col-auto">
            <button className="btn btn-primary"
              onClick={async () => {
                const data = await act(() => lookupAxiosFunction(Object.fromEntries(Object.entries(lookup).filter(([, v]) => v))));
                if (data) setStatement(data.statement);
              }}>
              Look Up
            </button>
          </div>
        </div>
        {statement && (
          <p className="mt-2 mb-0">
            {statement.eventCode}: fee {statement.fee}, discount {statement.discount}, charge {statement.charge},
            verified {statement.verifiedAmount}, balance {statement.balance},
            refund due {statement.refundDue}
          </p>
        )}
      </div>

      <div className="card card-body mb-4">
        <h5>Pending Appeals</h5>
        {appeals.length === 0 ? <p>No pending appeals.</p> : appeals.map((a) => (
          <div className="border rounded p-3 mb-2" key={a.id}>
            <p className="mb-1">
              <strong>{a.eventCode}</strong> · {a.teamName} · {a.criterion} · Ranking version {a.currentVersion}
            </p>
            <p className="mb-2">Grounds: {a.grounds}</p>
            <div className="row g-2 align-items-end">
              <div className="col-6 col-md-3">
                <label className="form-label">Reason</label>
                <input className="form-control" value={rulings[a.id]?.reason || ""}
                  onChange={(e) => setRuling(a.id, "reason", e.target.value)} />
              </div>
              <div className="col-6 col-md-2">
                <label className="form-label">Certified Score</label>
                <input className="form-control" type="number" min="0" max="100" value={rulings[a.id]?.certifiedScore || ""}
                  onChange={(e) => setRuling(a.id, "certifiedScore", e.target.value)} />
              </div>
              <div className="col-auto">
                <button className="btn btn-success" onClick={() => act(() => ruleAppealAxiosFunction(a.id, {
                  accept: true, rankingVersion: a.currentVersion, ...(rulings[a.id] || {}),
                }))}>Accept</button>
              </div>
              <div className="col-auto">
                <button className="btn btn-outline-danger" onClick={() => act(() => ruleAppealAxiosFunction(a.id, {
                  accept: false, rankingVersion: a.currentVersion, reason: rulings[a.id]?.reason || "",
                }))}>Reject</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6">
          <div className="card card-body h-100">
            <h5>Cancel Event</h5>
            <label className="form-label">Event Code</label>
            <input className="form-control mb-2" value={cancel.code}
              onChange={(e) => setCancel({ ...cancel, code: e.target.value })} />
            <label className="form-label">Reason</label>
            <input className="form-control mb-2" value={cancel.reason}
              onChange={(e) => setCancel({ ...cancel, reason: e.target.value })} />
            <button className="btn btn-danger align-self-start" onClick={() => act(() => cancelEventAxiosFunction(cancel))}>
              Cancel Event
            </button>
          </div>
        </div>
        <div className="col-12 col-md-6">
          <div className="card card-body h-100">
            <h5>Refund Installment</h5>
            <label className="form-label">Entry ID</label>
            <input className="form-control mb-2" value={refund.entryId}
              onChange={(e) => setRefund({ ...refund, entryId: e.target.value })} />
            <label className="form-label">Amount</label>
            <input className="form-control mb-2" type="number" value={refund.amount}
              onChange={(e) => setRefund({ ...refund, amount: e.target.value })} />
            <label className="form-label">Transaction ID</label>
            <input className="form-control mb-2" value={refund.transactionId}
              onChange={(e) => setRefund({ ...refund, transactionId: e.target.value })} />
            <button className="btn btn-primary align-self-start"
              onClick={() => act(() => refundAxiosFunction({ ...refund, amount: Number(refund.amount) }))}>
              Record Refund
            </button>
          </div>
        </div>
      </div>

      <div className="card card-body">
        <h5>Audit Trail</h5>
        {logs.length === 0 ? <p>No audit records yet.</p> : (
          <div className="table-responsive">
            <table className="table table-sm">
              <thead><tr><th>Event</th><th>Action</th><th>Actor</th><th>Festival Time</th><th>Before</th><th>After</th></tr></thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>{log.eventCode}</td><td>{log.action}</td><td>{log.actor}</td>
                    <td>{log.festivalTime ? new Date(log.festivalTime).toLocaleString() : ""}</td>
                    <td><small>{log.before ? JSON.stringify(log.before) : ""}</small></td>
                    <td><small>{log.after ? JSON.stringify(log.after) : ""}</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminReports;
