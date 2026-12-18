import { useEffect, useState } from "react";
import { competitionImage, heroImage, workshopImage } from "../images.js";
import { Link } from "react-router-dom";
import { getPublicEventsAxiosFunction } from "../Services/EventApi.js";
import { formatFestivalTime } from "../Services/FestivalApi.js";

function Events() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [format, setFormat] = useState("All");
  const [state, setState] = useState("All");
  const [sort, setSort] = useState("default");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    getPublicEventsAxiosFunction({ search, format, state, sort, page })
      .then((data) => {
        setEvents(data.events);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setError("");
      })
      .catch(() => setError("Could not load events"));
  }, [search, format, state, sort, page]);

  const clearFilters = () => {
    setSearch("");
    setFormat("All");
    setState("All");
    setSort("default");
    setPage(1);
  };

  return (
    <div className="container py-5">
      <h1>Events</h1>

      <div className="row g-3 mb-3">
        <div className="col-12 col-md-4">
          <label className="form-label" htmlFor="search">Search by Title</label>
          <input
            id="search"
            className="form-control"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="col-6 col-md-2">
          <label className="form-label" htmlFor="format">Format</label>
          <select id="format" className="form-select" value={format} onChange={(e) => { setFormat(e.target.value); setPage(1); }}>
            <option>All</option>
            <option>Workshop</option>
            <option>Competition</option>
          </select>
        </div>
        <div className="col-6 col-md-2">
          <label className="form-label" htmlFor="state">State</label>
          <select id="state" className="form-select" value={state} onChange={(e) => { setState(e.target.value); setPage(1); }}>
            <option>All</option>
            <option>Upcoming</option>
            <option>Open</option>
            <option>Closed</option>
          </select>
        </div>
        <div className="col-6 col-md-2">
          <label className="form-label" htmlFor="sort">Sort</label>
          <select id="sort" className="form-select" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
            <option value="default">Default</option>
            <option value="fee-asc">Fee: Low to High</option>
            <option value="fee-desc">Fee: High to Low</option>
            <option value="closing-asc">Closing Time: Earliest First</option>
            <option value="closing-desc">Closing Time: Latest First</option>
          </select>
        </div>
        <div className="col-6 col-md-2 d-flex align-items-end">
          <button type="button" className="btn btn-outline-secondary w-100" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      </div>

      <p><strong>{total}</strong> event{total === 1 ? "" : "s"} found</p>
      {error && <div className="alert alert-danger">{error}</div>}

      {events.length === 0 ? (
        <p>No events match your filters.</p>
      ) : (
        <div className="row g-3">
          {events.map((event) => (
            <div className="col-12 col-md-6 col-lg-4" key={event.id}>
              <div className="card h-100">
                <img src={event.format === "Workshop" ? workshopImage : competitionImage} alt={event.format} className="card-img-top event-card-img" />
                <div className="card-body">
                  <h2 className="h5">
                    <Link to={`/events/${event.code}`}>
                      {event.code} — {event.title}
                    </Link>
                  </h2>
                  <p className="mb-1"><strong>Format:</strong> {event.format}</p>
                  <p className="mb-1"><strong>Entry Fee:</strong> PKR {event.fee}</p>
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

      {totalPages > 1 && (
        <nav className="mt-4">
          <ul className="pagination">
            <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
              <button type="button" className="page-link" onClick={() => setPage(page - 1)}>
                Previous
              </button>
            </li>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
              <li className={`page-item ${page === pageNumber ? "active" : ""}`} key={pageNumber}>
                <button type="button" className="page-link" onClick={() => setPage(pageNumber)}>
                  {pageNumber}
                </button>
              </li>
            ))}
            <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
              <button type="button" className="page-link" onClick={() => setPage(page + 1)}>
                Next
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}

export default Events;
