import React from 'react'
import usePassword from '../hooks/usePassword'

function Login() {
    const password = usePassword();

  return (
    <div>
        <h5>Login Form</h5>

        <input type={password.type} placeholder='Enter your password'/>

        <button onClick={password.togglePassword}>{password.type === "password" ? "Show" : "Hide"}</button>
    </div>
  )
}

export default Login