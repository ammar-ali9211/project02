import { getSessionUser } from "../Services/AuthApi.js";
import FestivalClock from "../Components/FestivalClock.jsx";

function DashboardPlaceholder({ title }) {
  const user = getSessionUser();
  return (
    <div className="container py-5">
      <h1>{title}</h1>
      <FestivalClock />
      {user && (
        <p className="text-muted">
          Signed in as {user.name} ({user.email}) — {user.role}
        </p>
      )}
    </div>
  );
}

export default DashboardPlaceholder;
