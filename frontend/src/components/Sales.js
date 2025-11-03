
import React, { useState, useEffect } from 'react';
import * as api from '../services/api';

const Sales = () => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const getProducts = async () => {
      const { data } = await api.fetchProducts();
      setProducts(data);
    };
    getProducts();
  }, []);

  const handleSale = async () => {
    if (!selectedProduct) {
      setMessage('Please select a product');
      return;
    }
    try {
      await api.createSale({ product_id: selectedProduct, quantity });
      setMessage('Sale registered successfully');
      setSelectedProduct('');
      setQuantity(1);
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        setMessage(error.response.data.message);
      } else {
        setMessage('Failed to register sale. Please check the console for more details.');
      }
    }
  };

  return (
    <div className="container">
      <h2>Record Sale</h2>
      {message && <p className="text-success">{message}</p>}
      <div className="form-group">
        <label>Product</label>
        <select
          className="form-control"
          value={selectedProduct}
          onChange={(e) => setSelectedProduct(e.target.value)}
        >
          <option value="">Select a product</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label>Quantity</label>
        <input
          type="number"
          className="form-control"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
      </div>
      <button className="btn btn-primary" onClick={handleSale}>
        Record Sale
      </button>
    </div>
  );
};

export default Sales;

