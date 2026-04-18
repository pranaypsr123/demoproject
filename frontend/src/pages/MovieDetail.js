import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button, Card, Alert } from 'react-bootstrap';
import ReactPlayer from 'react-player';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const MovieDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [videoError, setVideoError] = useState(false);
  const { user, token, isAdmin } = useAuth();

  useEffect(() => {
    fetchMovie();
  }, [id]);

  const fetchMovie = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/movies/${id}`);
      setMovie(response.data);
    } catch (error) {
      console.error('Error:', error);
      setError('Failed to load movie');
    } finally {
      setLoading(false);
    }
  };

  const addToWatchlist = async () => {
    if (!user) {
      alert('Please login first');
      navigate('/login');
      return;
    }
    try {
      await axios.post(`http://localhost:5000/api/watchlist/${movie._id}`, {}, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Added to watchlist!');
    } catch (error) {
      alert('Failed to add to watchlist');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this movie?')) {
      return;
    }
    
    setDeleting(true);
    try {
      await axios.delete(`http://localhost:5000/api/movies/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Movie deleted successfully!');
      navigate('/');
    } catch (error) {
      alert('Failed to delete movie');
    } finally {
      setDeleting(false);
    }
  };

  const getVideoUrl = () => {
    if (!movie) return '';
    // If it's a full URL, use it directly
    if (movie.videoUrl && (movie.videoUrl.startsWith('http') || movie.videoUrl.startsWith('https'))) {
      return movie.videoUrl;
    }
    // Otherwise, construct the local URL
    return `http://localhost:5000${movie.videoUrl}`;
  };

  const getThumbnailUrl = () => {
    if (!movie) return '';
    if (movie.thumbnailUrl && (movie.thumbnailUrl.startsWith('http') || movie.thumbnailUrl.startsWith('https'))) {
      return movie.thumbnailUrl;
    }
    return `http://localhost:5000${movie.thumbnailUrl}`;
  };

  if (loading) return <div className="text-center mt-5">Loading...</div>;
  if (error) return <div className="text-center mt-5 text-danger">{error}</div>;
  if (!movie) return <div className="text-center mt-5">Movie not found</div>;

  const videoUrl = getVideoUrl();
  const thumbnailUrl = getThumbnailUrl();

  return (
    <Container className="mt-4">
      <Row>
        <Col md={8}>
          <Card>
            <Card.Body>
              <Card.Title>{movie.title}</Card.Title>
              <Card.Subtitle className="mb-2 text-muted">
                {movie.genre} | {movie.releaseYear} | {movie.duration} min
              </Card.Subtitle>
              <Card.Text>{movie.description}</Card.Text>
            </Card.Body>
          </Card>
          <div className="mt-4">
            {videoError ? (
              <Alert variant="warning">
                <Alert.Heading>Video playback error</Alert.Heading>
                <p>The video cannot be played. Possible reasons:</p>
                <ul>
                  <li>The video file might be corrupted or in an unsupported format</li>
                  <li>The video URL might be invalid or inaccessible</li>
                  <li>For uploaded files, make sure the backend is running</li>
                </ul>
                <hr />
                <p className="mb-0">Video URL: {videoUrl}</p>
              </Alert>
            ) : (
              <ReactPlayer 
                url={videoUrl}
                controls 
                width="100%" 
                height="450px"
                config={{
                  file: {
                    attributes: {
                      controlsList: 'nodownload'
                    }
                  }
                }}
                onError={(e) => {
                  console.error('Video player error:', e);
                  setVideoError(true);
                }}
                playing={false}
              />
            )}
          </div>
        </Col>
        <Col md={4}>
          <Card>
            <Card.Img 
              variant="top" 
              src={thumbnailUrl || 'https://via.placeholder.com/300x450'} 
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/300x450';
              }}
            />
            <Card.Body>
              <Card.Title>Details</Card.Title>
              <Card.Text>
                <strong>Rating:</strong> {movie.rating}/10<br />
                <strong>Views:</strong> {movie.views || 0}<br />
                <strong>Uploaded:</strong> {new Date(movie.uploadDate).toLocaleDateString()}
              </Card.Text>
              <Button 
                variant="primary" 
                className="w-100 mb-2"
                onClick={addToWatchlist}
              >
                Add to Watchlist
              </Button>
              {isAdmin && (
                <Button 
                  variant="danger" 
                  className="w-100"
                  onClick={handleDelete}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Delete Movie'}
                </Button>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default MovieDetail;
