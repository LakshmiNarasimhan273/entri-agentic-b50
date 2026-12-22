import React from 'react'
import useFetch from '../hooks/useFetch';

function Users() {
  const{data, loading, error} = useFetch("https://fakestoreapi.com/users");

    if(loading){
        return <h5>Loading...</h5>
    }

    if(error){
        return <h5>{error}</h5>
    }
  return (
    <div>
      <h3>Users Component</h3>

        {
          data.map(item => (
            <div key={item.id}>
              <p>{item.name.firstname} - {item.name.lastname}</p>
            </div>
          ))
        }

    </div>
  )
}

export default Users