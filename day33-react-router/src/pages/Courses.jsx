import React from 'react'
import { Link, Outlet } from 'react-router-dom';

const courses = [
    {id: 1, name: "MERN Stack", duration: "6 months", desc: "Lorem ipsum is standard placeholder (dummy) text used in printing, graphic design, and web development to preview layouts without distracting readers with real copy."},

    {id: 2, name: "Data Analytics", duration: "4 months", desc: "Lorem ipsum is standard placeholder (dummy) text used in printing, graphic design, and web development to preview layouts without distracting readers with real copy."},

    {id: 3, name: "UI/UX", duration: "3 months", desc: "Lorem ipsum is standard placeholder (dummy) text used in printing, graphic design, and web development to preview layouts without distracting readers with real copy."},
  ];

function Courses() {
  
  return (
    <div>
      <h5>Available Courses</h5>

      {
        courses.map(data => (
          <div key={data.id}>
            <h3>{data.name}</h3>
            <Link to={`/courses/${data.id}`}>View Details</Link>

            <hr />
          </div>
        ))
      }
      <Outlet />
    </div>
  )
}

export {courses};
export default Courses