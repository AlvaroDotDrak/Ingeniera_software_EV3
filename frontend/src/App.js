
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Link, Navigate } from 'react-router-dom';
import Login from './components/Login';
import ProductManagement from './components/ProductManagement';
import Sales from './components/Sales';
import Reports from './components/Reports';
import 'bootstrap/dist/css/bootstrap.min.css';
import { jwtDecode } from 'jwt-decode';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      const decodedToken = jwtDecode(storedToken);
      if (decodedToken.exp * 1000 < Date.now()) {
        handleLogout();
      } else {
        setToken(storedToken);
      }
    }
  }, []);

  const handleSetToken = (newToken) => {
    setToken(newToken);
    localStorage.setItem('token', newToken);
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('role');
  };

  return (
    <Router>
      <div>
        <nav className="navbar navbar-expand-lg navbar-light bg-light">
          <div className="container">
            <Link className="navbar-brand" to="/">Mi Almacén</Link>
            <div className="collapse navbar-collapse">
              <ul className="navbar-nav mr-auto">
                {token && (
                  <>
                    <li className="nav-item">
                      <Link className="nav-link" to="/products">Products</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/sales">Sales</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/reports">Reports</Link>
                    </li>
                  </>
                )}
              </ul>
              {token && (
                <button className="btn btn-outline-danger" onClick={handleLogout}>Logout</button>
              )}
            </div>
          </div>
        </nav>

        <div className="container mt-4">
          <Routes>
            <Route path="/login" element={<Login setToken={handleSetToken} />} />
            <Route path="/products" element={token ? <ProductManagement /> : <Navigate to="/login" />} />
            <Route path="/sales" element={token ? <Sales /> : <Navigate to="/login" />} />
            <Route path="/reports" element={token ? <Reports /> : <Navigate to="/login" />} />
            <Route path="/" element={token ? <Navigate to="/products" /> : <Navigate to="/login" />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;