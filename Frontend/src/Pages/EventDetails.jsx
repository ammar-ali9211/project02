import { useEffect, useState } from "react";
import { competitionImage, heroImage, workshopImage } from "../images.js";
import { Link, useParams } from "react-router-dom";
import { getEventDetailsAxiosFunction } from "../Services/EventApi.js";
import { formatFestivalTime } from "../Services/FestivalApi.js";

function EventDetails() {
  const { code } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getEventDetailsAxiosFunction(code)
      .then((data) => setEvent(data.event))
      .catch((err) =>
        setError(err.response?.data?.message || "Could not load event")
      );
  }, [code]);

  return (
    <div className="container py-5">
      <h1>Event Details</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      {event && (
        <div className="card">
          <img src={event.format === "Workshop" ? workshopImage : competitionImage} alt={event.format} className="card-img-top event-details-img" />
          <div className="card-body">
            <h2 className="h4">{event.code} — {event.title}</h2>
            <p>{event.description}</p>
            <p className="mb-1"><strong>Format:</strong> {event.format}</p>
            <p className="mb-1"><strong>State:</strong> {event.state}</p>
            <p className="mb-1"><strong>Capacity:</strong> {event.capacity}</p>
            <p className="mb-1"><strong>Entry Fee:</strong> PKR {event.fee}</p>
            <p className="mb-1"><strong>Organizer:</strong> {event.organizerName}</p>
            <p className="mb-1">
              <strong>Opening Time:</strong> {formatFestivalTime(event.openingTime)}
            </p>
            <p className="mb-3">
              <strong>Closing Time:</strong> {formatFestivalTime(event.closingTime)}
            </p>
            <Link className="btn btn-outline-primary" to="/events">
              Back to Events
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventDetails;
