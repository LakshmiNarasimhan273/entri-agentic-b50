import React, { useEffect, useState } from 'react'

function BasicApi() {
    const[products, setProducts] = useState([]);

    useEffect(() => { // mount
        // logic(api call) - update
        fetch("https://fakestoreapi.com/products")
        .then(response => response.json())
        .then(data => setProducts(data));
    }, []) // unmount

  return (
    <div>
        <h1>Basic API Call</h1>

        {
            products.map(data => (
                <div key={data.id}>
                    <h4>{data.title}</h4>
                    <p>{data.price}</p>
                    <p>{data.category}</p>
                </div>
            ))
        }
    </div>
  )
}

export default BasicApi