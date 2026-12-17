import { useEffect, useState } from "react";
import { getMeAxiosFunction, updateProfileAxiosFunction } from "../Services/AuthApi.js";
import FestivalClock from "../Components/FestivalClock.jsx";

function MyProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: "", university: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getMeAxiosFunction()
      .then((data) => {
        setProfile(data.user);
        setForm({ name: data.user.name, university: data.user.university || "" });
      })
      .catch(() => setError("Could not load profile"));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      const data = await updateProfileAxiosFunction(form);
      setProfile(data.user);
      sessionStorage.setItem("user", JSON.stringify(data.user));
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="container py-5">
      <h1>My Profile</h1>
      <FestivalClock />
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {profile && (
        <div className="card" style={{ maxWidth: "640px" }}>
          <div className="card-body">
            <p className="mb-1"><strong>Email:</strong> {profile.email}</p>
            <p className="mb-1"><strong>Role:</strong> {profile.role}</p>
            <p className="mb-3"><strong>Academic Division:</strong> {profile.division}</p>
            <form onSubmit={handleSave}>
              <div className="mb-3">
                <label className="form-label" htmlFor="name">Name</label>
                <input id="name" className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="university">University</label>
                <input id="university" className="form-control" value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })} required />
              </div>
              <button type="submit" className="btn btn-primary">Save</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyProfile;
