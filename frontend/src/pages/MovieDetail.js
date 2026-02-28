import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import ReactPlayer from 'react-player';
import axios from 'axios';

const MovieDetail = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMovieDetails();
  }, [id]);

  const fetchMovieDetails = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/movies/${id}`);
      setMovie(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching movie details:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  if (!movie) {
    return <div className="text-center">Movie not found</div>;
  }

  return (
    <Container>
      <Row>
        <Col md={8}>
          <Card>
            <Card.Body>
              <Card.Title>{movie.title}</Card.Title>
              <Card.Subtitle className="mb-2 text-muted">
                {movie.genre} | {movie.releaseYear} | {movie.duration} min
              </Card.Subtitle>
              <Card.Text>
                <strong>Rating:</strong> {movie.rating}/10
              </Card.Text>
              <Card.Text>{movie.description}</Card.Text>
            </Card.Body>
          </Card>
          
          <div className="mt-4">
            <ReactPlayer
              url={movie.videoUrl}
              controls
              width="100%"
              height="400px"
              config={{
                file: {
                  attributes: {
                    controlsList: 'nodownload'
                  }
                }
              }}
            />
          </div>
        </Col>
        
        <Col md={4}>
          <Card>
            <Card.Img variant="top" src={movie.thumbnailUrl || 'https://via.placeholder.com/300x450'} />
            <Card.Body>
              <Card.Title>Details</Card.Title>
              <Card.Text>
                <strong>Release Year:</strong> {movie.releaseYear}<br />
                <strong>Duration:</strong> {movie.duration} minutes<br />
                <strong>Genre:</strong> {movie.genre}<br />
                <strong>Rating:</strong> {movie.rating}/10<br />
                <strong>Uploaded:</strong> {new Date(movie.uploadDate).toLocaleDateString()}
              </Card.Text>
              <Button variant="primary" className="w-100">Add to Watchlist</Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default MovieDetail;