
import React, { useState, useEffect } from 'react';
import * as api from '../services/api';

const Reports = () => {
  const [sales, setSales] = useState([]);
  const [inventory, setInventory] = useState([]);

  useEffect(() => {
    const getReports = async () => {
      try {
        const [salesResponse, inventoryResponse] = await Promise.all([
          api.fetchSalesReport(),
          api.fetchInventoryReport(),
        ]);
        setSales(salesResponse.data);
        setInventory(inventoryResponse.data);
      } catch (error) {
        console.error('Error fetching reports:', error);
      }
    };
    getReports();
  }, []);

  return (
    <div className="container">
      <h2>Reports</h2>

      <h3>Sales Report</h3>
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Product ID</th>
            <th>Quantity</th>
            <th>Total Price</th>
            <th>Sale Date</th>
          </tr>
        </thead>
        <tbody>
          {sales.map((sale) => (
            <tr key={sale.id}>
              <td>{sale.id}</td>
              <td>{sale.product_id}</td>
              <td>{sale.quantity}</td>
              <td>{sale.total_price}</td>
              <td>{new Date(sale.sale_date).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 className="mt-5">Inventory Report</h3>
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Stock</th>
            <th>Purchase Price</th>
            <th>Sale Price</th>
          </tr>
        </thead>
        <tbody>
          {inventory.map((product) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td>{product.name}</td>
              <td>{product.stock}</td>
              <td>{product.precio_compra}</td>
              <td>{product.precio_venta}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Reports;
