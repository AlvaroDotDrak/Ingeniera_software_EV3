
import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

API.interceptors.request.use((req) => {
  if (localStorage.getItem('token')) {
    req.headers['x-access-token'] = localStorage.getItem('token');
  }
  return req;
});

export const login = (formData) => API.post('/auth/login', formData);

export const fetchProducts = () => API.get('/products');
export const createProduct = (newProduct) => API.post('/products', newProduct);
export const updateProduct = (id, updatedProduct) => API.put(`/products/${id}`, updatedProduct);
export const deleteProduct = (id) => API.delete(`/products/${id}`);

export const fetchSales = () => API.get('/sales');
export const createSale = (newSale) => API.post('/sales', newSale);

export const fetchSalesReport = () => API.get('/reports/sales');
export const fetchInventoryReport = () => API.get('/reports/inventory');
