import React from 'react'
import Dashboard from '../pages/Dashboard'
import Login from '../pages/Login'

function ConditionalRendering({status}) {
  return (
    <div>
        {
            status ? <Dashboard /> : <Login />
        }
    </div>
  )
}

export default ConditionalRendering