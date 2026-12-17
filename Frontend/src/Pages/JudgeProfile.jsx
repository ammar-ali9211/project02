import { useEffect, useState } from "react";
import { getMeAxiosFunction } from "../Services/AuthApi.js";
import FestivalClock from "../Components/FestivalClock.jsx";

function JudgeProfile() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMeAxiosFunction()
      .then((data) => setProfile(data.user))
      .catch(() => setError("Could not load profile"));
  }, []);

  return (
    <div className="container py-5">
      <h1>My Profile</h1>
      <FestivalClock />
      {error && <div className="alert alert-danger">{error}</div>}
      {profile && (
        <div className="card" style={{ maxWidth: "640px" }}>
          <div className="card-body">
            <p className="mb-1"><strong>Name:</strong> {profile.name}</p>
            <p className="mb-1"><strong>Email:</strong> {profile.email}</p>
            <p className="mb-0"><strong>Role:</strong> {profile.role}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default JudgeProfile;
