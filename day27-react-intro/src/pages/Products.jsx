import React, { useState } from 'react'
import Button from '../components/Button'

function Products({title, price, rating, stock}) {
    const[cart, setCart] = useState(0);
    const addtoCart = () => {
        setCart(cart + 1);
    }
  return (
    <div>
        <h3>{title}</h3>
        <p>${price} - {rating}⭐</p>
        <p>Cart Count: {cart}</p>
        {
            stock ? <span>Available</span> : <span>Out of Stock</span>
        }
        <Button name="Add to Cart" clickFunction={addtoCart} />
    </div>
  )
}

export default Products