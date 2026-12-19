import React from 'react'
import Home from './pages/Home'
import Courses from './pages/Courses'
import Support from './pages/Support'
import { Link, Route, Routes } from 'react-router-dom'
import Account from './pages/Account'

import Myprofile from "./components/Myprofile";
import Mysubscription from "./components/Mysubscription";
import Settings from "./components/Settings";
import CourseDetails from './components/CourseDetails'

function App() {
  return (
    <div>
      <nav>
        <Link to="/">Home</Link>{" "}
        <Link to="/courses">Courses</Link>{" "}
        <Link to="/support">Support</Link>{" "}
        <Link to="/account">My Account</Link>{" "}
      </nav>
      <Routes>
        {/* each route has 2 attributes (1)path & (2)element*/}
        <Route path='/' element={<Home />} />

        <Route path='/courses' element={<Courses />} >
        <Route path=':id' element={<CourseDetails />} />
        </Route>
        
        <Route path='/support' element={<Support />} />

        <Route path='/account' element={<Account />} >
            <Route path='my-profile' element={<Myprofile />} />
            <Route path='subscription' element={<Mysubscription />} />
            <Route path='settings' element={<Settings />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App