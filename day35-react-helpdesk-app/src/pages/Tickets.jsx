
import { useState } from "react";
import { Link } from "react-router-dom";
import useTickets from "../hooks/useTickets";
import TicketCard from "../components/TicketCard";
import api from "../services/api";

function Tickets() {
  const { tickets, loading, error, getTickets } = useTickets();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Update Ticket Status
  function handleUpdate(ticket) {
    const newStatus = ticket.status === "Open" ? "Resolved" : "Open";

    api
      .patch(`/tickets/${ticket.id}`, { status: newStatus })
      .then(() => getTickets())
      .catch((error) => console.log(error));
  }

  // Delete Ticket
  function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this ticket?"
    );

    if (!confirmDelete) return;

    api
      .delete(`/tickets/${id}`)
      .then(() => getTickets())
      .catch((error) => console.log(error));
  }

  // Filter Tickets
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch = ticket.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || ticket.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Dashboard Counts
  const totalTickets = tickets.length;
  const openTickets = tickets.filter(
    (ticket) => ticket.status === "Open"
  ).length;
  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === "Resolved"
  ).length;

  if (loading) {
    return <h4 className="text-center mt-5">Loading Tickets...</h4>;
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div className="tickets-page">

      {/* Page Header */}
      <div className="tickets-header">
        <div>
          <p className="text-uppercase text-primary fw-semibold small mb-2">
            Support Center
          </p>
          <h2 className="fw-bold mb-2">Manage Tickets</h2>
          <p className="text-muted mb-0">
            Track, manage and resolve your support requests.
          </p>
        </div>

        <Link to="/add-ticket" className="btn btn-primary add-ticket-btn">
          <span className="me-2">+</span> Create Ticket
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="row g-3 my-4">

        <div className="col-md-4">
          <div className="summary-card">
            <div>
              <p className="summary-label">Total Tickets</p>
              <h3>{totalTickets}</h3>
              <small>All support requests</small>
            </div>
            <div className="summary-icon total-icon">#</div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="summary-card">
            <div>
              <p className="summary-label">Open Tickets</p>
              <h3>{openTickets}</h3>
              <small>Waiting for resolution</small>
            </div>
            <div className="summary-icon open-icon">!</div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="summary-card">
            <div>
              <p className="summary-label">Resolved Tickets</p>
              <h3>{resolvedTickets}</h3>
              <small>Successfully completed</small>
            </div>
            <div className="summary-icon resolved-icon">✓</div>
          </div>
        </div>

      </div>

      {/* Tickets Section */}
      <div className="tickets-content">

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h5 className="fw-bold mb-1">All Requests</h5>
            <p className="text-muted small mb-0">
              {filteredTickets.length} tickets found
            </p>
          </div>

          {/* Status Filter */}
          <div className="d-flex gap-2 flex-wrap">
            {["All", "Open", "Resolved"].map((status) => (
              <button
                key={status}
                className={`filter-btn ${
                  statusFilter === status ? "active" : ""
                }`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="search-wrapper mb-4">
          <span className="search-icon">⌕</span>
          <input
            type="text"
            className="form-control"
            placeholder="Search tickets by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Ticket Cards */}
        {filteredTickets.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">⌕</div>
            <h5>No tickets found</h5>
            <p>Try changing your search or status filter.</p>
            <button
              className="btn btn-outline-primary"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
              }}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {filteredTickets.map((ticket) => (
              <div className="col-lg-6" key={ticket.id}>
                <TicketCard
                  ticket={ticket}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                />
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default Tickets;
