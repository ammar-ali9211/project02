import { useEffect, useState } from "react";
import { getUsersAxiosFunction } from "../Services/UserApi.js";
import FestivalClock from "../Components/FestivalClock.jsx";

function Users() {
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({ participant: 0, organizer: 0, admin: 0, judge: 0 });
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    getUsersAxiosFunction({ search, role })
      .then((data) => {
        setUsers(data.users);
        setCounts(data.counts);
        setError("");
      })
      .catch(() => setError("Could not load users"));
  }, [search, role]);

  return (
    <div className="container py-5">
      <h1>Users</h1>
      <FestivalClock />

      <div className="row g-3 mb-4">
        {[
          ["Participants", counts.participant],
          ["Organizers", counts.organizer],
          ["Admins", counts.admin],
          ["Judges", counts.judge],
        ].map(([label, count]) => (
          <div className="col-6 col-md-3" key={label}>
            <div className="card text-center">
              <div className="card-body">
                <div className="h3">{count}</div>
                <div>{label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-6">
          <label className="form-label" htmlFor="search">Search by Name or Email</label>
          <input id="search" className="form-control" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="col-12 col-md-3">
          <label className="form-label" htmlFor="role">Role</label>
          <select id="role" className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
            <option>All</option>
            <option value="participant">Participant</option>
            <option value="organizer">Organizer</option>
            <option value="admin">Admin</option>
            <option value="judge">Judge</option>
          </select>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {users.length === 0 ? (
        <p>No users match your search.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>University</th>
                <th>Division</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>{user.university || "-"}</td>
                  <td>{user.division || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Users;
