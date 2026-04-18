import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar, Nav, Form, FormControl, Button, Container, Dropdown } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const NavigationBar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${searchQuery}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Navbar 
      bg="transparent" 
      variant="dark" 
      expand="lg" 
      sticky="top"
      style={{
        backdropFilter: 'blur(10px)',
        background: 'rgba(0,0,0,0.5)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        transition: 'all 0.3s ease'
      }}
    >
      <Container>
        <Navbar.Brand as={Link} to="/" style={{ 
          fontSize: '1.5rem', 
          fontWeight: 'bold',
          background: 'linear-gradient(135deg, #fff 0%, #4a90e2 50%, #6c5ce7 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          <img
            src="/logo192.png"
            width="30"
            height="30"
            className="d-inline-block align-top me-2"
            alt="MovieStream Logo"
            style={{ filter: 'drop-shadow(0 0 5px rgba(74,144,226,0.5))' }}
          />
          MovieStream
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/" style={{ color: '#fff', transition: 'all 0.3s' }} className="glow">
              Home
            </Nav.Link>
            {isAdmin && (
              <>
                <Nav.Link as={Link} to="/add-movie" style={{ color: '#fff', transition: 'all 0.3s' }} className="glow">
                  Add Movie
                </Nav.Link>
                <Nav.Link as={Link} to="/add-series" style={{ color: '#fff', transition: 'all 0.3s' }} className="glow">
                  Add Series
                </Nav.Link>
              </>
            )}
            {user && (
              <Nav.Link as={Link} to="/watchlist" style={{ color: '#fff', transition: 'all 0.3s' }} className="glow">
                Watchlist
              </Nav.Link>
            )}
            <Nav.Link as={Link} to="/about" style={{ color: '#fff', transition: 'all 0.3s' }} className="glow">
              About
            </Nav.Link>
          </Nav>
          
          <Form className="d-flex me-3" onSubmit={handleSearch}>
            <FormControl
              type="search"
              placeholder="Search movies..."
              className="me-2"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff',
                borderRadius: '25px'
              }}
            />
            <Button 
              variant="outline-success" 
              type="submit"
              style={{
                borderRadius: '25px',
                borderColor: '#4a90e2',
                color: '#4a90e2'
              }}
            >
              Search
            </Button>
          </Form>

          {user ? (
            <Dropdown>
              <Dropdown.Toggle 
                variant="outline-light" 
                id="dropdown-basic"
                style={{
                  borderRadius: '25px',
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)'
                }}
              >
                <span style={{ color: '#fff' }}>{user.username}</span>
              </Dropdown.Toggle>
              <Dropdown.Menu style={{ background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(10px)' }}>
                <Dropdown.Item as={Link} to="/profile" style={{ color: '#fff' }}>
                  👤 Profile
                </Dropdown.Item>
                <Dropdown.Item as={Link} to="/watchlist" style={{ color: '#fff' }}>
                  📚 Watchlist
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout} style={{ color: '#fff' }}>
                  🚪 Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          ) : (
            <Button 
              variant="outline-info" 
              as={Link} 
              to="/login"
              style={{
                borderRadius: '25px',
                borderColor: '#4a90e2',
                color: '#4a90e2'
              }}
            >
              Login
            </Button>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavigationBar;
