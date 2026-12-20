import { useEffect, useState } from "react";
import FestivalClock from "../Components/FestivalClock.jsx";
import { getMyStatementsAxiosFunction, submitPaymentAxiosFunction } from "../Services/PaymentApi.js";

function MyPayments() {
  const [statements, setStatements] = useState([]);
  const [references, setReferences] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    getMyStatementsAxiosFunction()
      .then((d) => setStatements(d.statements))
      .catch((err) => setError(err.response?.data?.message || "Could not load statements"));
  useEffect(() => { load(); }, []);

  const pay = async (statement) => {
    setError(""); setMessage("");
    try {
      const data = await submitPaymentAxiosFunction({
        entryId: statement.entryId,
        reference: references[statement.entryId] || "",
      });
      setMessage(data.message);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Payment failed");
    }
  };

  return (
    <div className="container py-5">
      <h1>My Payments</h1>
      <FestivalClock />
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      {statements.length === 0 ? <p>No invoices yet. Confirm an entry first.</p> :
        statements.map((s) => (
          <div className="card card-body mb-3" key={s.invoiceId}>
            <h5>{s.eventCode} — {s.eventTitle}{s.teamName ? ` (${s.teamName})` : ""}</h5>
            <p className="mb-1">Entry: {s.entryId} · Status: {s.entryStatus}</p>
            <p className="mb-1">
              Fee PKR {s.fee} · Discount PKR {s.discount} · Charge PKR {s.charge} ·
              Verified PKR {s.verifiedAmount} · Balance PKR {s.balance}
              {s.settled ? " · Settled" : ""}{s.voided ? " · Void" : ""}
            </p>
            <p className="mb-1">
              Refund entitlement PKR {s.refundEntitlement} · Refunded PKR {s.refundPaid} · Refund due PKR {s.refundDue}
            </p>
            {s.payments.length > 0 && (
              <ul className="mb-2">
                {s.payments.map((p) => (
                  <li key={p.id}>{p.reference}: PKR {p.amount} — {p.status}{p.reason ? ` (${p.reason})` : ""}</li>
                ))}
              </ul>
            )}
            {s.installments.length > 0 && (
              <ul className="mb-2">
                {s.installments.map((i) => <li key={i.id}>Refund {i.transactionId}: PKR {i.amount}</li>)}
              </ul>
            )}
            {!s.settled && !s.voided && s.balance > 0 && (
              <div className="row g-2 align-items-end">
                <div className="col-12 col-md-5">
                  <label className="form-label">Payment Reference</label>
                  <input className="form-control" value={references[s.entryId] || ""}
                    onChange={(e) => setReferences({ ...references, [s.entryId]: e.target.value })} />
                </div>
                <div className="col-auto">
                  <button className="btn btn-primary" onClick={() => pay(s)}>
                    Pay PKR {s.balance}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
    </div>
  );
}

export default MyPayments;
