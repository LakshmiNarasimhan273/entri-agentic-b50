import React from 'react'
// import Home from './components/Home'
import Courses from './components/Courses'
import Home from './pages/Home'
import Checkout from './pages/Checkout'
import Counter from './pages/Counter'
import Products from './pages/Products'

function App() {
  return (
    <div>
      <Courses title="FSD" />    
      <Courses title="DA" />  

      <Home />
      <Checkout />

      <Counter />

      <Products title="Laptop" price={50000} rating={4.5} stock={false} />
      <Products title="Monitor" price={10000} rating={4} stock={true} />
      <Products title="Keyboard" price={500} rating={3.4} stock={false} />
          
    </div>
  )
}

export default App