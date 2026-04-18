import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HeroSection = () => {
  const { isAuthenticated } = useAuth();
  
  return (
    <div style={{
      position: 'relative',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      zIndex: 1
    }}>
      <Container>
        <Row className="align-items-center">
          <Col md={7} className="text-white">
            <div>
              <h1 style={{ 
                fontSize: '4rem', 
                fontWeight: 'bold',
                background: 'linear-gradient(135deg, #fff 0%, #4a90e2 50%, #6c5ce7 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '20px'
              }}>
                MovieStream
              </h1>
              <p style={{ fontSize: '1.2rem', color: '#ccc', marginBottom: '30px' }}>
                Experience the future of movie streaming with stunning 3D visuals and an immersive interface.
                Watch the latest movies and series in crystal clear quality.
              </p>
              <div>
                {!isAuthenticated ? (
                  <>
                    <Link to="/login">
                      <Button 
                        style={{
                          background: 'linear-gradient(90deg, #4a90e2, #6c5ce7)',
                          border: 'none',
                          borderRadius: '30px',
                          padding: '12px 30px',
                          marginRight: '15px',
                          fontWeight: 'bold'
                        }}
                      >
                        Get Started
                      </Button>
                    </Link>
                    <Link to="/register">
                      <Button 
                        variant="outline-light" 
                        style={{
                          borderRadius: '30px',
                          padding: '12px 30px',
                          fontWeight: 'bold'
                        }}
                      >
                        Sign Up
                      </Button>
                    </Link>
                  </>
                ) : (
                  <Link to="/">
                    <Button 
                      style={{
                        background: 'linear-gradient(90deg, #4a90e2, #6c5ce7)',
                        border: 'none',
                        borderRadius: '30px',
                        padding: '12px 40px',
                        fontWeight: 'bold',
                        fontSize: '1.1rem'
                      }}
                    >
                      Start Watching
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </Col>
          <Col md={5}>
            <div style={{
              background: 'rgba(255,255,255,0.05)',
              borderRadius: '20px',
              padding: '20px',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <h3 style={{ color: '#fff', marginBottom: '20px' }}>Featured Today</h3>
              <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                <div style={{ width: '80px', height: '80px', background: '#4a90e2', borderRadius: '10px' }}></div>
                <div>
                  <h5 style={{ color: '#fff' }}>Top Movies of 2024</h5>
                  <p style={{ color: '#aaa', fontSize: '0.9rem' }}>Discover the best films</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '15px' }}>
                <div style={{ width: '80px', height: '80px', background: '#6c5ce7', borderRadius: '10px' }}></div>
                <div>
                  <h5 style={{ color: '#fff' }}>Trending Series</h5>
                  <p style={{ color: '#aaa', fontSize: '0.9rem' }}>Binge-worthy shows</p>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default HeroSection;
