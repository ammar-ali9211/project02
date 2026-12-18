import { useEffect, useState } from "react";
import { competitionImage, heroImage, workshopImage } from "../images.js";
import { Link } from "react-router-dom";
import { getHomeAxiosFunction } from "../Services/EventApi.js";
import { formatFestivalDate, formatFestivalTime } from "../Services/FestivalApi.js";

function Home() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getHomeAxiosFunction()
      .then(setData)
      .catch(() => setError("Could not load festival information"));
  }, []);

  return (
    <div className="container py-5">
      <img src={heroImage} alt="University Technology Festival" className="hero-img mb-4" />
      <div className="text-center mb-5">
        <h1>{data?.festival.title || "University Technology Festival"}</h1>
        <p className="text-muted mb-1">Profile ID: {data?.festival.profileId || "P37"}</p>
        {data?.festival.dates.length > 0 && (
          <p className="mb-1">
            <strong>Festival Dates:</strong>{" "}
            {data.festival.dates.map(formatFestivalDate).join(", ")}
          </p>
        )}
        <p className="mb-1">
          <strong>Current Festival Time:</strong>{" "}
          {formatFestivalTime(data?.festival.clock)}
        </p>
        <p className="mb-4">
          <strong>Total Published Events:</strong> {data?.totalPublishedEvents ?? 0}
        </p>
        <div className="d-flex gap-2 justify-content-center flex-wrap">
          <Link className="btn btn-primary" to="/events">
            Browse Events
          </Link>
          <Link className="btn btn-outline-primary" to="/register">
            Register
          </Link>
          <Link className="btn btn-outline-secondary" to="/sign-in">
            Sign In
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <h2 className="h4">Next Registration Deadlines</h2>
      {!data || data.nextDeadlines.length === 0 ? (
        <p>No upcoming registration deadlines.</p>
      ) : (
        <div className="row g-3">
          {data.nextDeadlines.map((event) => (
            <div className="col-12 col-md-4" key={event.id}>
              <div className="card h-100">
                <img src={event.format === "Workshop" ? workshopImage : competitionImage} alt={event.format} className="card-img-top event-card-img" />
                <div className="card-body">
                  <h3 className="h5">
                    <Link to={`/events/${event.code}`}>
                      {event.code} — {event.title}
                    </Link>
                  </h3>
                  <p className="mb-1"><strong>Format:</strong> {event.format}</p>
                  <p className="mb-1"><strong>State:</strong> {event.state}</p>
                  <p className="mb-0">
                    <strong>Closing Time:</strong> {formatFestivalTime(event.closingTime)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;
