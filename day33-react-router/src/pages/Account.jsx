import React from "react";
import { Link, Outlet } from "react-router-dom";

function Account() {
  return (
    <div>
      Account
      <nav>
        <Link to="my-profile">Profile</Link>{" "}
        <Link to="subscription">Subscription</Link>{" "}
        <Link to="settings">Settings</Link>{" "}
      </nav>
      <Outlet />
    </div>
  );
}

export default Account;
