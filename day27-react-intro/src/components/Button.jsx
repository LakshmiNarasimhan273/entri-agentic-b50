import React from 'react'

function Button({name, clickFunction}) {
  return (
    <div>
        <button onClick={clickFunction}>{name}</button>
    </div>
  )
}

export default Button