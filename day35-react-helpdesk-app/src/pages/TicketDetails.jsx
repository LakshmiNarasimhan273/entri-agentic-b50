import { useEffect, useState } from "react";

import { useParams, Link } from "react-router-dom";

import api from "../services/api";

function TicketDetails() {

  const { id } = useParams();

  const [ticket, setTicket] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    api.get(`/tickets/${id}`)
      .then((response) => {
        setTicket(response.data);
      })
      .catch((error) => {
        console.log(error);
      })
      .finally(() => {
        setLoading(false);
      });

  }, [id]);

  if (loading) {
    return <h4 className="text-center mt-5">Loading...</h4>;
  }

  if (!ticket) {
    return (
      <div className="alert alert-danger">
        Ticket not found.
        <Link to="/tickets" className="ms-2">
          Go Back
        </Link>
      </div>
    );
  }

  return (
    <div className="card shadow-sm">

      <div className="card-body p-4">

        <h2>{ticket.title}</h2>

        <hr />

        <p>
          <strong>Description:</strong> {ticket.description}
        </p>

        <p>
          <strong>Category:</strong> {ticket.category}
        </p>

        <p>
          <strong>Priority:</strong> {ticket.priority}
        </p>

        <p>
          <strong>Status:</strong> {ticket.status}
        </p>

        <p>
          <strong>Created Date:</strong> {ticket.createdAt}
        </p>

        <Link to="/dashboard" className="btn btn-primary">
          Back to Tickets
        </Link>

      </div>

    </div>
  );
}

export default TicketDetails;