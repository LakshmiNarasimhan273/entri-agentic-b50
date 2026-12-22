import React from 'react'
import useFetch from '../hooks/useFetch'

function Products() {
    const{data, loading, error} = useFetch("https://fakestoreapi.com/products");

    if(loading){
        return <h5>Loading...</h5>
    }

    if(error){
        return <h5>{error}</h5>
    }

  return (
    <div>
        <h3>Products Component</h3>

        {
            data.map(item => (
                <div key={item.id}>
                    <p>{item.title}</p>
                </div>
            ))
        }
    </div>
  )
}

export default Products