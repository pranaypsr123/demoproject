import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Watchlist = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/watchlist');
      setMovies(response.data);
    } catch (error) {
      setError('Error loading watchlist');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center mt-5">Loading...</div>;
  }

  return (
    <Container className="mt-4">
      <h2 className="mb-4">My Watchlist</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}
      
      {movies.length === 0 ? (
        <Alert variant="info">
          Your watchlist is empty. Start adding movies you want to watch!
        </Alert>
      ) : (
        <Row>
          {movies.map(movie => (
            <Col key={movie._id} md={3} className="mb-4">
              <Card>
                <Card.Img 
                  variant="top" 
                  src={movie.thumbnailUrl || 'https://via.placeholder.com/300x450'} 
                  style={{ height: '200px', objectFit: 'cover' }}
                />
                <Card.Body>
                  <Card.Title>{movie.title}</Card.Title>
                  <Card.Text>
                    <small className="text-muted">{movie.genre} • {movie.releaseYear}</small>
                  </Card.Text>
                  <Link to={`/movie/${movie._id}`}>
                    <Button variant="primary" size="sm">Watch Now</Button>
                  </Link>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default Watchlist;
