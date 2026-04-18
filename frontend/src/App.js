import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import MovieDetail from './pages/MovieDetail';
import AddMovie from './pages/AddMovie';
import AddSeries from './pages/AddSeries';
import Login from './pages/Login';
import Register from './pages/Register';
import Watchlist from './pages/Watchlist';
import About from './pages/About';
import './App.css';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/movie/:id" element={<MovieDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/about" element={<About />} />
            <Route 
              path="/add-movie" 
              element={
                <PrivateRoute adminOnly={true}>
                  <AddMovie />
                </PrivateRoute>
              } 
            />
            <Route 
  	      path="/admin" 
  	      element={
                <PrivateRoute adminOnly={true}>
                   <AdminDashboard />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/add-series" 
              element={
                <PrivateRoute adminOnly={true}>
                  <AddSeries />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/watchlist" 
              element={
                <PrivateRoute>
                  <Watchlist />
                </PrivateRoute>
              } 
            />
          </Routes>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
