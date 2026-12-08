import React, { useState } from 'react'
import Button from '../components/Button';

function Counter() {
    // 🟠 Without State
    // let count = 0; // variable

    // const increaseCount = () => {
    //     count = count + 1; // setter function
    //     console.log(count)
    // }

    // 🟢 With State
    const[count, setCount] = useState(0);

    const increaseCount = () => {
        setCount(count + 1);
    }
  return (
    <div>
        <h4>{count}</h4>
        <Button name="Increase Count" clickFunction={increaseCount} />
    </div>
  )
}

export default Counter