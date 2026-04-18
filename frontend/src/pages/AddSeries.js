import React, { useState } from 'react';
import { Form, Button, Container, Alert, ProgressBar, Card } from 'react-bootstrap';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AddSeries = () => {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [seriesData, setSeriesData] = useState({
    title: '',
    description: '',
    genre: 'Action',
    releaseYear: new Date().getFullYear()
  });
  
  const [currentSeason, setCurrentSeason] = useState(1);
  const [currentEpisode, setCurrentEpisode] = useState({
    title: '',
    description: '',
    episodeNumber: 1
  });
  const [episodes, setEpisodes] = useState([]);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSeriesChange = (e) => {
    setSeriesData({
      ...seriesData,
      [e.target.name]: e.target.value
    });
  };

  const handleEpisodeChange = (e) => {
    setCurrentEpisode({
      ...currentEpisode,
      [e.target.name]: e.target.value
    });
  };

  const addEpisode = () => {
    if (currentEpisode.title && currentEpisode.videoFile) {
      setEpisodes([...episodes, {
        ...currentEpisode,
        seasonNumber: currentSeason
      }]);
      setCurrentEpisode({
        title: '',
        description: '',
        episodeNumber: episodes.length + 1
      });
      // Reset file input
      document.getElementById('episodeVideo').value = '';
      setError('');
    } else {
      setError('Please fill episode title and select video file');
    }
  };

  const removeEpisode = (index) => {
    const newEpisodes = episodes.filter((_, i) => i !== index);
    setEpisodes(newEpisodes);
  };

  const handleThumbnailSelect = (e) => {
    setThumbnailFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!thumbnailFile) {
      setError('Please select a series thumbnail');
      return;
    }

    if (episodes.length === 0) {
      setError('Please add at least one episode');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError('');
    setSuccess('');

    try {
      const formData = new FormData();
      
      formData.append('seriesData', JSON.stringify({
        ...seriesData,
        episodes: episodes.map(ep => ({
          title: ep.title,
          description: ep.description,
          episodeNumber: ep.episodeNumber,
          seasonNumber: ep.seasonNumber
        }))
      }));
      
      formData.append('thumbnail', thumbnailFile);
      
      // Add all episode videos
      episodes.forEach((episode, index) => {
        formData.append('episodes', episode.videoFile);
      });
      
      const response = await axios.post('http://localhost:5000/api/series/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        }
      });
      
      setSuccess('Series uploaded successfully!');
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Error uploading series. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Container className="mt-4" style={{ maxWidth: '900px' }}>
      <h2 className="mb-4">Add New Series</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      
      {uploading && (
        <div className="mb-3">
          <ProgressBar now={uploadProgress} label={`${uploadProgress}%`} />
          <p className="text-center mt-2">Uploading series... Please wait</p>
        </div>
      )}

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Series Title *</Form.Label>
          <Form.Control
            type="text"
            name="title"
            value={seriesData.title}
            onChange={handleSeriesChange}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Description *</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            name="description"
            value={seriesData.description}
            onChange={handleSeriesChange}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Genre *</Form.Label>
          <Form.Select name="genre" value={seriesData.genre} onChange={handleSeriesChange}>
            <option value="Action">Action</option>
            <option value="Comedy">Comedy</option>
            <option value="Drama">Drama</option>
            <option value="Sci-Fi">Sci-Fi</option>
            <option value="Horror">Horror</option>
            <option value="Thriller">Thriller</option>
          </Form.Select>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Release Year *</Form.Label>
          <Form.Control
            type="number"
            name="releaseYear"
            value={seriesData.releaseYear}
            onChange={handleSeriesChange}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Series Thumbnail *</Form.Label>
          <Form.Control
            type="file"
            accept="image/*"
            onChange={handleThumbnailSelect}
            required
          />
        </Form.Group>

        <hr />
        
        <h4 className="mb-3">Add Episodes</h4>
        
        <Form.Group className="mb-3">
          <Form.Label>Season Number</Form.Label>
          <Form.Control
            type="number"
            value={currentSeason}
            onChange={(e) => setCurrentSeason(parseInt(e.target.value))}
            min="1"
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Episode Title *</Form.Label>
          <Form.Control
            id="episodeTitle"
            type="text"
            name="title"
            value={currentEpisode.title}
            onChange={handleEpisodeChange}
            placeholder="Enter episode title"
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Episode Description</Form.Label>
          <Form.Control
            id="episodeDescription"
            as="textarea"
            rows={2}
            name="description"
            value={currentEpisode.description}
            onChange={handleEpisodeChange}
            placeholder="Enter episode description"
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Episode Video File *</Form.Label>
          <Form.Control
            id="episodeVideo"
            type="file"
            accept="video/*"
            onChange={(e) => setCurrentEpisode({...currentEpisode, videoFile: e.target.files[0]})}
          />
        </Form.Group>

        <Button variant="secondary" onClick={addEpisode} className="mb-4">
          Add Episode
        </Button>

        {episodes.length > 0 && (
          <div className="mb-4">
            <h5>Episodes Added ({episodes.length})</h5>
            {episodes.map((ep, index) => (
              <Card key={index} className="mb-2">
                <Card.Body className="d-flex justify-content-between align-items-center">
                  <div>
                    <strong>S{ep.seasonNumber} E{ep.episodeNumber}: {ep.title}</strong>
                    <p className="mb-0 small text-muted">{ep.description}</p>
                  </div>
                  <Button 
                    variant="danger" 
                    size="sm" 
                    onClick={() => removeEpisode(index)}
                  >
                    Remove
                  </Button>
                </Card.Body>
              </Card>
            ))}
          </div>
        )}

        <Button 
          variant="primary" 
          type="submit" 
          disabled={uploading || episodes.length === 0}
          className="mt-3"
        >
          {uploading ? 'Uploading Series...' : 'Upload Series'}
        </Button>
      </Form>
    </Container>
  );
};

export default AddSeries;
