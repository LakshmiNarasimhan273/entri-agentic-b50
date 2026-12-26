
import { Link } from "react-router-dom";

function TicketCard({ ticket, onUpdate, onDelete }) {
  return (
    <div className="modern-ticket-card">

      {/* Card Header */}
      <div className="d-flex justify-content-between align-items-start mb-3">
        <span className="ticket-category">
          {ticket.category}
        </span>

        <span
          className={`ticket-status ${
            ticket.status === "Open" ? "status-open" : "status-resolved"
          }`}
        >
          {ticket.status}
        </span>
      </div>

      {/* Ticket Information */}
      <h5 className="ticket-title">{ticket.title}</h5>

      <p className="ticket-description">
        {ticket.description}
      </p>

      {/* Priority and Date */}
      <div className="ticket-meta">
        <div>
          <span className="meta-label">Priority</span>
          <span
            className={`priority-text priority-${ticket.priority.toLowerCase()}`}
          >
            ● {ticket.priority}
          </span>
        </div>

        <div>
          <span className="meta-label">Created</span>
          <span className="meta-value">{ticket.createdAt}</span>
        </div>
      </div>

      <hr />

      {/* Actions */}
      <div className="d-flex justify-content-between align-items-center gap-2">
        <Link
          to={`/tickets/${ticket.id}`}
          className="view-ticket-link"
        >
          View Details →
        </Link>

        <div className="d-flex gap-2">
          <button
            className="btn btn-sm btn-light border"
            onClick={() => onUpdate(ticket)}
          >
            {ticket.status === "Open" ? "Resolve" : "Reopen"}
          </button>

          <button
            className="btn btn-sm btn-light text-danger border"
            onClick={() => onDelete(ticket.id)}
          >
            Delete
          </button>
        </div>
      </div>

    </div>
  );
}

export default TicketCard;
