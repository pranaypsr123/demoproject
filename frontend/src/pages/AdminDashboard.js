import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Alert } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const { token, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }
    fetchMovies();
  }, [isAdmin]);

  const fetchMovies = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/movies');
      setMovies(response.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }
    
    setDeleting(id);
    try {
      await axios.delete(`http://localhost:5000/api/movies/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMovies(movies.filter(movie => movie._id !== id));
      alert('Movie deleted successfully!');
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete movie');
    } finally {
      setDeleting(null);
    }
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <Container className="mt-4">
      <h2 className="mb-4">Admin Dashboard</h2>
      
      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <h3>{movies.length}</h3>
              <p>Total Movies</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Button variant="primary" onClick={() => navigate('/add-movie')}>
                Add New Movie
              </Button>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center">
            <Card.Body>
              <Button variant="success" onClick={() => navigate('/add-series')}>
                Add New Series
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <h3 className="mb-3">Manage Movies</h3>
      {loading ? (
        <div className="text-center">Loading...</div>
      ) : movies.length === 0 ? (
        <Alert variant="info">No movies found. Add some movies!</Alert>
      ) : (
        <Table striped bordered hover responsive>
          <thead>
            <tr>
              <th>Thumbnail</th>
              <th>Title</th>
              <th>Genre</th>
              <th>Year</th>
              <th>Rating</th>
              <th>Views</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {movies.map(movie => (
              <tr key={movie._id}>
                <td style={{ width: '80px' }}>
                  <img 
                    src={movie.thumbnailUrl || 'https://via.placeholder.com/50x70'} 
                    alt={movie.title}
                    style={{ width: '50px', height: '70px', objectFit: 'cover' }}
                  />
                </td>
                <td>{movie.title}</td>
                <td>{movie.genre}</td>
                <td>{movie.releaseYear}</td>
                <td>{movie.rating}/10</td>
                <td>{movie.views || 0}</td>
                <td>
                  <Button 
                    variant="danger" 
                    size="sm"
                    onClick={() => handleDelete(movie._id, movie.title)}
                    disabled={deleting === movie._id}
                  >
                    {deleting === movie._id ? 'Deleting...' : 'Delete'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default AdminDashboard;
