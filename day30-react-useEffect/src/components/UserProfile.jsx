import React, { useEffect, useState } from "react";
import axios from "axios";

function UserProfile() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    axios
      .get("https://fakestoreapi.com/users")
      .then((response) => {
        setUsers(response.data);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setError(true);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <h2>User Contact Book</h2>

      {/* conditional rendering */}
      {loading ? (
        <h4 className="text-center text-primary">Loading Users...</h4>
      ) : error ? (
        <h4 className="text-center text-danger">Something went wrong :(</h4>
      ) : users.length === 0 ? (
        <h4 className="text-center">No users found</h4>
      ) : (
        <div className="row">
          {users.map((data) => (
            <div className="col-md-4 mb-4" key={data.id}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <h5 className="card-title text-primary">
                    {data.name.firstname} {data.name.lastname}
                  </h5>
                  <p className="card-text">{data.username}</p>
                  <p className="card-text">{data.email}</p>
                  <p className="card-text">{data.phone}</p>
                  <p className="card-text">{data.address.city}</p>

                  {/* conditional rendering - user type */}
                  {data.id % 2 === 0 ? (
                    <span className="badge bg-warning">Premium user</span>
                  ) : (
                    <span className="badge bg-secondary">Regular user</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default UserProfile;
