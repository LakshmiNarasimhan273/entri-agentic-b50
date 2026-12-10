import React from 'react'
import ConditionalRendering from './components/ConditionalRendering'
import Navbar from './components/Navbar';
import Courses from './pages/Courses';
import Products from './pages/Products';

function App() {
  let isLoggedin = false;
  return (
    <div>
      {/* <ConditionalRendering status={isLoggedin} /> */}
      {/* <Navbar /> */}
      {/* <Courses /> */}
      <Products />
    </div>
  )
}

export default App