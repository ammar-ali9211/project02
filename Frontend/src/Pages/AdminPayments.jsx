import { useEffect, useState } from "react";
import FestivalClock from "../Components/FestivalClock.jsx";
import {
  getPendingPaymentsAxiosFunction,
  rejectPaymentAxiosFunction,
  verifyPaymentAxiosFunction,
} from "../Services/PaymentApi.js";

function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [reasons, setReasons] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    getPendingPaymentsAxiosFunction()
      .then((d) => setPayments(d.payments))
      .catch((err) => setError(err.response?.data?.message || "Could not load payments"));
  useEffect(() => { load(); }, []);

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

  return (
    <div className="container py-5">
      <h1>Payments</h1>
      <FestivalClock />
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {payments.length === 0 ? <p>No pending payments.</p> :
        payments.map((p) => (
          <div className="card card-body mb-3" key={p.id}>
            <p className="mb-1">
              <strong>{p.eventCode}</strong> · Reference {p.reference} · PKR {p.amount} · Entry {p.entryId}
              {p.pendingAtCancellation ? " · Pending at cancellation" : ""}
            </p>
            <div className="row g-2 align-items-end">
              <div className="col-auto">
                <button className="btn btn-success" onClick={() => act(() => verifyPaymentAxiosFunction(p.id))}>
                  Verify
                </button>
              </div>
              <div className="col-12 col-md-5">
                <label className="form-label">Rejection Reason</label>
                <input className="form-control" value={reasons[p.id] || ""}
                  onChange={(e) => setReasons({ ...reasons, [p.id]: e.target.value })} />
              </div>
              <div className="col-auto">
                <button className="btn btn-outline-danger"
                  onClick={() => act(() => rejectPaymentAxiosFunction(p.id, reasons[p.id] || ""))}>
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))}
    </div>
  );
}

export default AdminPayments;
