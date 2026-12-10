import React from "react";
import products from "../data/products";

function Products() {
    const addtocart = (product) => {
        alert(`${product.title}, added to cart`)
    }
  return (
    <div className="container mt-5">
      <h1 className="text-center mb-4">Shopyfy.</h1>

      <div className="row">
        {products.map((data) => (
          <div className="col-md-3 mb-4" key={data.id}>
            <div className="card h-100">
              <img
                className="card-img-top"
                src={data.image}
                style={{ height: "200px", objectFit: "cover" }}
                alt=""
              />

              <div className="card-body">
                <h5 className="card-title">{data.title}</h5>
                <p className="card-text">{data.description}</p>
                <h5 className="text-primary">${data.price}</h5>
                <p>{data.rating}⭐</p>
                {data.inStock ? (
                  <button className="btn btn-primary w-100" onClick={() => addtocart(data)}>Add to cart</button>
                ) : (
                  <button className="btn btn-secondary w-100" disabled>
                    Out of stock
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Products;
