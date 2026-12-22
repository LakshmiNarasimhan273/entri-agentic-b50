import React from 'react'
import Counter from './components/Counter'
import CounterTwo from './components/CounterTwo'
import Products from './components/Products'
import Users from './components/Users'
import Login from './components/Login'

import useTheme from './hooks/useTheme'

function App() {
  const {theme, toggleTheme} = useTheme();
  console.log(theme)
  return (
    <div style={{
      backgroundColor: theme === "light" ? "white" : "#222",
      color: theme === "light" ? "black" : "white",
      padding: "50px",
      textAlign: "center",
      minHeight: "100vh"
    }}>
      <h1>Theme switcher</h1>
      <p>Current theme: {theme}</p>
      <button onClick={toggleTheme}>Change Theme</button>
      <Counter />
      <CounterTwo />
      <hr />
      <Login />
      <hr />
      <Products />
      <hr />
      <Users />
    </div>
  )
}

export default App