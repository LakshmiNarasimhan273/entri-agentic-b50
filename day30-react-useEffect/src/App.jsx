import React, { useEffect, useState } from 'react'
import BasicApi from './components/BasicApi';
import UserProfile from './components/UserProfile';

function App() {

  // syntax 
  // component lifecycle
  // mount . update . unmount

  // useEffect(() => { // arrow function - mount
  //  // logics...  // logic run - update
  // }, []); // [](dependencies array) - unmount

  const[count, setCount] = useState(0);

  // const increment = () => {
  //   setCount(count + 1);
  // }

  // useEffect(() => {
  //   console.log("Component mounted");
  // }, [count]);
  
  return (
    <div>
      {/* <h1>{count}</h1>
      <button onClick={increment}>Increase</button> */}
      {/* <BasicApi /> */}
      <UserProfile />
    </div>
  )
}

export default App