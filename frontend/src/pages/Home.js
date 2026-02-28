import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Row, Col, Card, Button, Form } from 'react-bootstrap';
import axios from 'axios';
import { Link } from 'react-router-dom';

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

  const genres = ['All', 'Action', 'Comedy', 'Drama', 'Sci-Fi', 'Horror'];

  const filteredMovies = selectedGenre === 'All' 
    ? movies 
    : movies.filter(movie => movie.genre === selectedGenre);

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div>
      <h1 className="mb-4">Movies</h1>
      
      <Form.Group className="mb-4">
        <Form.Label>Filter by Genre:</Form.Label>
        <Form.Select 
          value={selectedGenre} 
          onChange={(e) => setSelectedGenre(e.target.value)}
        >
          {genres.map(genre => (
            <option key={genre} value={genre}>{genre}</option>
          ))}
        </Form.Select>
      </Form.Group>

      <Row>
        {filteredMovies.map(movie => (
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
                  <br />
                  <small>Rating: {movie.rating}/10</small>
                </Card.Text>
                <Link to={`/movie/${movie._id}`}>
                  <Button variant="primary" size="sm">Watch Now</Button>
                </Link>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {filteredMovies.length === 0 && (
        <div className="text-center">No movies found</div>
      )}
    </div>
  );
};

export default Home;