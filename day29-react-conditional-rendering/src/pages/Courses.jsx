import React from "react";

function Courses() {
  const courses = [
    { id: 1, title: "FSD" },
    { id: 2, title: "DA" },
    { id: 3, title: "DS" },
  ];

  const addtoCart = (course) => {
    alert(`${course.title} added to cart`);
  };
  return (
    <div>
      <h3>Our Courses</h3>

      {courses.map((data) => (
        <div key={data.id}>
          <h4>{data.title}</h4>
          <button onClick={() => addtoCart(data)}>Add to cart</button>
        </div>
      ))}
    </div>
  );
}

export default Courses;
