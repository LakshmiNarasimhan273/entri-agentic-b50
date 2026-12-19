import React from 'react'
import { useParams } from 'react-router-dom'
import { courses } from '../pages/Courses';

function CourseDetails() {
    const {id} = useParams();

    const course = courses.find(data => data.id === Number(id));
  return (
    <div>
        <h6>Your Course Details</h6>

        <h6>{course.name}</h6>
        <p>{course.duration}</p>
        <p>{course.desc}</p>
    </div>
  )
}

export default CourseDetails