import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">

        <Link to="/dashboard" className="navbar-brand fw-bold">
          Helpdesk App
        </Link>

        <div className="navbar-nav ms-auto flex-row gap-3">


          <Link to="/dashboard" className="nav-link text-white">
            Dashboard
          </Link>

          <Link to="/add-ticket" className="nav-link text-white">
            Add Ticket
          </Link>

        </div>

      </div>
    </nav>
  );
}

export default Navbar;