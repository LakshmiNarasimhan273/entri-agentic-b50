import React from "react";

function Navbar() {
    const links = ["Home", "About", "Contact", "Support", "Download"]
  return (
    <div className="navbar navbar-expand-lg navbar-dark bg-dark shadow">
      <div className="container">
        <h3 className="navbar-brand fw-bold fs-3">Shopyfy.</h3>

        <ul className="navbar-nav ms-auto gap-3">
          {
            links.map(data => (
                <li className="nav-item nav-link">{data}</li>
            ))
          }
        </ul>
      </div>
    </div>
  );
}

export default Navbar;
