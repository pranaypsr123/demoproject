import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Container, Row, Col, Form, Alert } from 'react-bootstrap';
import axios from 'axios';
import AnimatedMovieCard from '../components/AnimatedMovieCard';
import HeroSection from '../components/HeroSection';
import SimpleThreeBackground from '../components/SimpleThreeBackground';

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState('All');
  const location = useLocation();

  useEffect(() => {
    fetchMovies();
  }, [location.search]);

  const fetchMovies = async () => {
    try {
      const searchParams = new URLSearchParams(location.search);
      const query = searchParams.get('search');
      
      let url = 'http://localhost:5000/api/movies';
      if (query) {
        url = `http://localhost:5000/api/search?q=${query}`;
      }
      
      const response = await axios.get(url);
      setMovies(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching movies:', error);
      setLoading(false);
    }
  };

  const genres = ['All', 'Action', 'Comedy', 'Drama', 'Sci-Fi', 'Horror', 'Thriller', 'Romance'];

  const filteredMovies = selectedGenre === 'All' 
    ? movies 
    : movies.filter(movie => movie.genre === selectedGenre);

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'linear-gradient(135deg, #0a0a2a 0%, #1a1a3a 100%)'
      }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-white mt-3">Loading amazing movies...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', background: '#0a0a2a', minHeight: '100vh' }}>
      <SimpleThreeBackground />
      <HeroSection />
      
      <Container style={{ position: 'relative', zIndex: 2, marginTop: '-50px' }}>
        <div>
          <Row className="mb-5">
            <Col md={6}>
              <h2 style={{ color: '#fff', fontSize: '2rem', fontWeight: 'bold' }}>
                Latest Movies
              </h2>
              <p style={{ color: '#aaa' }}>Discover the newest additions to our collection</p>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label style={{ color: '#fff' }}>Filter by Genre:</Form.Label>
                <Form.Select 
                  value={selectedGenre} 
                  onChange={(e) => setSelectedGenre(e.target.value)}
                  style={{
                    background: 'rgba(30,30,50,0.9)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: '#fff',
                    borderRadius: '10px'
                  }}
                >
                  {genres.map(genre => (
                    <option key={genre} value={genre}>{genre}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </div>

        <Row>
          {filteredMovies.map((movie, index) => (
            <Col key={movie._id} lg={3} md={4} sm={6} className="mb-4">
              <AnimatedMovieCard movie={movie} index={index} />
            </Col>
          ))}
        </Row>

        {filteredMovies.length === 0 && (
          <Alert variant="info" style={{ background: 'rgba(30,30,50,0.9)', border: 'none', color: '#fff' }}>
            No movies found in this genre. Check back soon for new releases!
          </Alert>
        )}
      </Container>
    </div>
  );
};

export default Home;
