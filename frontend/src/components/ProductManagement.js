
import React, { useState, useEffect } from 'react';
import * as api from '../services/api';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    stock: '',
    precio_compra: '',
    precio_venta: '',
  });
  const [editingProduct, setEditingProduct] = useState(null);
  const userRole = localStorage.getItem('role');

  const getProducts = async () => {
    const { data } = await api.fetchProducts();
    setProducts(data);
  };

  useEffect(() => {
    getProducts();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewProduct({ ...newProduct, [name]: value });
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await api.createProduct(newProduct);
      setNewProduct({ name: '', stock: '', precio_compra: '', precio_venta: '' });
      setShowAddForm(false);
      getProducts();
    } catch (error) {
      console.error('Error adding product:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.deleteProduct(id);
        getProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
      }
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditingProduct({ ...editingProduct, [name]: value });
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      await api.updateProduct(editingProduct.id, editingProduct);
      setEditingProduct(null);
      getProducts();
    } catch (error) {
      console.error('Error updating product:', error);
    }
  };

  return (
    <div className="container">
      <h2>Product Management</h2>
      {userRole === 'Admin' && (
        <button
          className="btn btn-success mb-3"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          {showAddForm ? 'Cancel' : 'Add Product'}
        </button>
      )}
      {showAddForm && (
        <form onSubmit={handleAddProduct} className="mb-3">
          <div className="form-group">
            <input
              type="text"
              className="form-control"
              name="name"
              placeholder="Name"
              value={newProduct.name}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="number"
              className="form-control"
              name="stock"
              placeholder="Stock"
              value={newProduct.stock}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="number"
              className="form-control"
              name="precio_compra"
              placeholder="Purchase Price"
              value={newProduct.precio_compra}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="number"
              className="form-control"
              name="precio_venta"
              placeholder="Sale Price"
              value={newProduct.precio_venta}
              onChange={handleInputChange}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">Submit</button>
        </form>
      )}

      {editingProduct && (
        <form onSubmit={handleUpdateProduct} className="mb-3">
          <h3>Edit Product</h3>
          <div className="form-group">
            <input
              type="text"
              className="form-control"
              name="name"
              value={editingProduct.name}
              onChange={handleEditInputChange}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="number"
              className="form-control"
              name="stock"
              value={editingProduct.stock}
              onChange={handleEditInputChange}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="number"
              className="form-control"
              name="precio_compra"
              value={editingProduct.precio_compra}
              onChange={handleEditInputChange}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="number"
              className="form-control"
              name="precio_venta"
              value={editingProduct.precio_venta}
              onChange={handleEditInputChange}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">Update</button>
          <button
            type="button"
            className="btn btn-secondary ml-2"
            onClick={() => setEditingProduct(null)}
          >
            Cancel
          </button>
        </form>
      )}

      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Stock</th>
            <th>Purchase Price</th>
            <th>Sale Price</th>
            {userRole === 'Admin' && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td>{product.name}</td>
              <td>{product.stock}</td>
              <td>{product.precio_compra}</td>
              <td>{product.precio_venta}</td>
              {userRole === 'Admin' && (
                <td>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => handleEditClick(product)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(product.id)}
                  >
                    Delete
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductManagement;
