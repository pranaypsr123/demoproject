import React, { useState } from 'react';
import { Card, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AnimatedMovieCard = ({ movie, index, onDelete }) => {
  const navigate = useNavigate();
  const { isAdmin, token } = useAuth();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!window.confirm(`Are you sure you want to delete "${movie.title}"?`)) {
      return;
    }
    
    setDeleting(true);
    try {
      await axios.delete(`http://localhost:5000/api/movies/${movie._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Movie deleted successfully!');
      if (onDelete) onDelete(movie._id);
      window.location.reload();
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete movie');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      style={{
        animation: 'fadeInUp 0.5s ease-out',
        animationDelay: `${index * 0.1}s`,
        animationFillMode: 'both'
      }}
    >
      <Card className="movie-card" style={{
        background: 'linear-gradient(135deg, rgba(20,20,40,0.95) 0%, rgba(30,30,50,0.95) 100%)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '15px',
        overflow: 'hidden',
        transition: 'all 0.3s ease',
        cursor: 'pointer'
      }}>
        <div style={{ position: 'relative', overflow: 'hidden' }}>
          <Link to={`/movie/${movie._id}`}>
            <Card.Img 
              variant="top" 
              src={movie.thumbnailUrl || 'https://via.placeholder.com/300x450/4a90e2/ffffff?text=No+Image'} 
              style={{ 
                height: '300px', 
                objectFit: 'cover',
                transition: 'transform 0.5s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            />
          </Link>
          <div style={{
            position: 'absolute',
            top: 10,
            right: 10,
            background: 'rgba(0,0,0,0.7)',
            padding: '5px 10px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: 'bold'
          }}>
            ⭐ {movie.rating}/10
          </div>
          {isAdmin && (
            <Button
              variant="danger"
              size="sm"
              style={{
                position: 'absolute',
                bottom: 10,
                right: 10,
                borderRadius: '20px',
                fontSize: '12px'
              }}
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? '...' : '🗑️ Delete'}
            </Button>
          )}
        </div>
        
        <Card.Body>
          <Link to={`/movie/${movie._id}`} style={{ textDecoration: 'none' }}>
            <Card.Title style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '10px' }}>
              {movie.title}
            </Card.Title>
          </Link>
          <Card.Text style={{ color: '#aaa', fontSize: '0.9rem' }}>
            <span style={{ color: '#4a90e2' }}>{movie.genre}</span> • {movie.releaseYear} • {movie.duration}min
          </Card.Text>
          <Link to={`/movie/${movie._id}`}>
            <Button 
              variant="primary" 
              style={{
                background: 'linear-gradient(90deg, #4a90e2, #6c5ce7)',
                border: 'none',
                borderRadius: '25px',
                padding: '8px 20px',
                fontWeight: 'bold'
              }}
              className="w-100"
            >
              Watch Now
            </Button>
          </Link>
        </Card.Body>
      </Card>
    </div>
  );
};

export default AnimatedMovieCard;
