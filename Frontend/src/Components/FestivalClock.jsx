import { useEffect, useState } from "react";
import { formatFestivalTime, getFestivalAxiosFunction } from "../Services/FestivalApi.js";

function FestivalClock() {
  const [festival, setFestival] = useState(null);

  useEffect(() => {
    getFestivalAxiosFunction()
      .then((data) => setFestival(data.festival))
      .catch(() => setFestival(null));
  }, []);

  if (!festival) {
    return null;
  }

  return (
    <div className="alert alert-info">
      <strong>Current Festival Time:</strong> {formatFestivalTime(festival.clock)}
    </div>
  );
}

export default FestivalClock;
