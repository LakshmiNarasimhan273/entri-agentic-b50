import { useState } from "react";

import api from "../services/api";

import { useNavigate } from "react-router-dom";

function AddTicket() {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Hardware",
    priority: "Medium",
  });

  const [loading, setLoading] = useState(false);

  function handleChange(e) {

    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

  }

  function handleSubmit(e) {

    e.preventDefault();

    setLoading(true);

    const newTicket = {
      ...formData,
      status: "Open",
      createdAt: new Date().toISOString().slice(0, 10),
    };

    // POST API
    api.post("/tickets", newTicket)
      .then(() => {
        alert("Ticket created successfully!");

        navigate("/dashboard");
      })
      .catch((error) => {
        console.log(error);
        alert("Unable to create ticket");
      })
      .finally(() => {
        setLoading(false);
      });

  }

  return (
    <div className="row justify-content-center">

      <div className="col-md-7">

        <div className="card shadow-sm">

          <div className="card-body p-4">

            <h3 className="mb-4">Create Support Ticket</h3>

            <form onSubmit={handleSubmit}>

              <div className="mb-3">

                <label className="form-label">
                  Ticket Title
                </label>

                <input
                  type="text"
                  name="title"
                  className="form-control"
                  placeholder="Enter issue title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />

              </div>

              <div className="mb-3">

                <label className="form-label">
                  Description
                </label>

                <textarea
                  name="description"
                  className="form-control"
                  rows="4"
                  placeholder="Explain your issue"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />

              </div>

              <div className="mb-3">

                <label className="form-label">
                  Category
                </label>

                <select
                  name="category"
                  className="form-select"
                  value={formData.category}
                  onChange={handleChange}
                >
                  <option value="Hardware">Hardware</option>
                  <option value="Software">Software</option>
                  <option value="Network">Network</option>
                  <option value="Other">Other</option>
                </select>

              </div>

              <div className="mb-4">

                <label className="form-label">
                  Priority
                </label>

                <select
                  name="priority"
                  className="form-select"
                  value={formData.priority}
                  onChange={handleChange}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>

              </div>

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit Ticket"}
              </button>

            </form>

          </div>

        </div>

      </div>

    </div>
  );
}

export default AddTicket;