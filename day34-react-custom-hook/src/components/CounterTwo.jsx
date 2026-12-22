import {useState} from "react";
import useCounter from "../hooks/useCounter";

function CounterTwo() {
    const{count, increment, decrement, reset} = useCounter();
  return (
    <div>
      <h3>Counter Component 2</h3>
      <h4>{count}</h4>
      <button onClick={increment}>Increase</button>
      <button onClick={decrement} disabled={count === 0}>Decrease</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}

export default CounterTwo;
