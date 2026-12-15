import axios from "axios";
import React, { useEffect, useState } from "react";

function APIIntegration() {
  const [students, setStudents] = useState([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("");

//   API CALL - GET
  useEffect(() => {
    axios.get("http://localhost:5000/students").then(response => {
        setStudents(response.data);
    })
  }, []);

  const addStudent = (e) => {
    e.preventDefault();

        const newStudent = {
            name, email, course
        };

        // API CALL - POST
        axios.post("http://localhost:5000/students", newStudent)
        .then(response => {
            setStudents([...students, response.data]);

            setName('');
            setEmail('');
            setCourse('');
        });
        
  }

//   API CALL - DELETE
  const deleteStudent = (id) => {
    // API Logic
    axios.delete(`http://localhost:5000/students/${id}`)
    .then(() => {
        // UI Logic
        setStudents(students.filter(data => data.id !== id));
    })
  }
  
  return (
    <div className="container mt-5">
      <h2>Student Management Dashboard</h2>

      <form onSubmit={addStudent}>
        <input
          placeholder="Student Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="form-control mb-3"
          type="text"
          required
        />

        <input
          placeholder="Student Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="form-control mb-3"
          type="email"
          required
        />

        <input
          placeholder="Student Course"
          value={course}
          onChange={(e) => setCourse(e.target.value)}
          className="form-control mb-3"
          type="text"
          required
        />

        <button className="btn btn-primary">Add Student</button>
      </form>
      <hr />
      <h3>Student List</h3>
      {
        students.map(data => (
            <div className="card p-3 mb-3" key={data.id}>
                <h5>{data.name}</h5>
                <p>{data.email}</p>
                <p>{data.course}</p>

                <button onClick={() => deleteStudent(data.id)} className="btn btn-outline-danger">Delete</button>
            </div>
        ))
      }
    </div>
  );
}

export default APIIntegration;
