import { useEffect, useState } from "react";
import FestivalClock from "../Components/FestivalClock.jsx";
import { formatFestivalTime } from "../Services/FestivalApi.js";
import {
  getMyNoticesAxiosFunction,
  markNoticeReadAxiosFunction,
} from "../Services/RegistrationApi.js";

function Notices() {
  const [notices, setNotices] = useState([]);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState("");

  const load = () =>
    getMyNoticesAxiosFunction()
      .then((data) => { setNotices(data.notices); setUnread(data.unread); })
      .catch((err) => setError(err.response?.data?.message || "Could not load notices"));

  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    try { await markNoticeReadAxiosFunction(id); load(); }
    catch (err) { setError(err.response?.data?.message || "Action failed"); }
  };

  return (
    <div className="container py-5">
      <h1>Notices</h1>
      <FestivalClock />
      <p><strong>Unread:</strong> {unread}</p>
      {error && <div className="alert alert-danger">{error}</div>}
      {notices.length === 0 ? <p>No notices yet.</p> : notices.map((notice) => (
        <div className={`card mb-2 ${notice.read ? "" : "border-primary"}`} key={notice.id}>
          <div className="card-body">
            <p className="mb-1">{notice.message}</p>
            <p className="mb-1 text-muted">
              {notice.eventCode} · {notice.action}
              {notice.teamName ? ` · ${notice.teamName}` : ""} · {formatFestivalTime(notice.date)}
              {notice.read ? " · read" : " · unread"}
            </p>
            {!notice.read && (
              <button className="btn btn-sm btn-outline-primary" onClick={() => markRead(notice.id)}>
                Mark as Read
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default Notices;
