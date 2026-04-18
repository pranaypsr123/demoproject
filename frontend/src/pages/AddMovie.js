import React, { useState } from 'react';
import { Form, Button, Container, Alert, ProgressBar, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AddMovie = () => {
  const navigate = useNavigate();
  const { token, isAdmin } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    genre: 'Action',
    releaseYear: new Date().getFullYear(),
    duration: '',
    rating: '',
    videoUrl: '',
    thumbnailUrl: ''
  });
  
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [videoPreview, setVideoPreview] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);

  if (!isAdmin) {
    return (
      <Container className="mt-5 text-center">
        <Alert variant="danger">Admin access required</Alert>
      </Container>
    );
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleVideoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1024 * 1024 * 1024) {
        setError('Video file size must be less than 1GB');
        return;
      }
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleThumbnailSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Thumbnail size must be less than 5MB');
        return;
      }
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!token) {
      setError('Please login again');
      navigate('/login');
      return;
    }
    
    if (!videoFile && !formData.videoUrl) {
      setError('Please select a video file or provide a video URL');
      return;
    }
    
    if (!thumbnailFile && !formData.thumbnailUrl) {
      setError('Please select a thumbnail image or provide a thumbnail URL');
      return;
    }
    
    setUploading(true);
    setUploadProgress(0);
    setError('');
    setSuccess('');

    try {
      const uploadFormData = new FormData();
      
      uploadFormData.append('movieData', JSON.stringify({
        title: formData.title,
        description: formData.description,
        genre: formData.genre,
        releaseYear: parseInt(formData.releaseYear),
        duration: parseInt(formData.duration),
        rating: parseFloat(formData.rating),
        videoUrl: formData.videoUrl || '',
        thumbnailUrl: formData.thumbnailUrl || ''
      }));
      
      if (videoFile) uploadFormData.append('video', videoFile);
      if (thumbnailFile) uploadFormData.append('thumbnail', thumbnailFile);
      
      const response = await axios.post('http://localhost:5000/api/movies/upload', uploadFormData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        }
      });
      
      setSuccess('Movie uploaded successfully!');
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Container className="mt-4" style={{ maxWidth: '900px' }}>
      <h2 className="mb-4">Add New Movie</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      
      {uploading && (
        <div className="mb-3">
          <ProgressBar now={uploadProgress} label={`${uploadProgress}%`} />
          <p className="text-center mt-2">Uploading... Please wait</p>
        </div>
      )}

      <Form onSubmit={handleSubmit}>
        <Row>
          <Col md={8}>
            <Form.Group className="mb-3">
              <Form.Label>Title *</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Genre *</Form.Label>
                  <Form.Select name="genre" value={formData.genre} onChange={handleChange}>
                    <option value="Action">Action</option>
                    <option value="Comedy">Comedy</option>
                    <option value="Drama">Drama</option>
                    <option value="Sci-Fi">Sci-Fi</option>
                    <option value="Horror">Horror</option>
                    <option value="Thriller">Thriller</option>
                    <option value="Romance">Romance</option>
                    <option value="Documentary">Documentary</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Release Year *</Form.Label>
                  <Form.Control
                    type="number"
                    name="releaseYear"
                    value={formData.releaseYear}
                    onChange={handleChange}
                    min="1900"
                    max={new Date().getFullYear()}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Duration (minutes) *</Form.Label>
                  <Form.Control
                    type="number"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Rating (0-10) *</Form.Label>
                  <Form.Control
                    type="number"
                    name="rating"
                    value={formData.rating}
                    onChange={handleChange}
                    min="0"
                    max="10"
                    step="0.1"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <hr />
            <h5>Video Source (Choose one)</h5>
            
            <Form.Group className="mb-3">
              <Form.Label>📁 Upload Video File (MP4, MOV, AVI - Max 1GB)</Form.Label>
              <Form.Control
                type="file"
                accept="video/*"
                onChange={handleVideoSelect}
              />
              {videoPreview && (
                <div className="mt-2">
                  <video src={videoPreview} width="100%" controls style={{ maxHeight: '200px' }} />
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>🔗 OR Provide Video URL</Form.Label>
              <Form.Control
                type="url"
                name="videoUrl"
                value={formData.videoUrl}
                onChange={handleChange}
                placeholder="https://example.com/video.mp4"
              />
              <Form.Text className="text-muted">
                Supported: MP4, WebM, OGG URLs
              </Form.Text>
            </Form.Group>

            <hr />
            <h5>Thumbnail Source (Choose one)</h5>

            <Form.Group className="mb-3">
              <Form.Label>🖼️ Upload Thumbnail Image (JPG, PNG - Max 5MB)</Form.Label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={handleThumbnailSelect}
              />
              {thumbnailPreview && (
                <div className="mt-2">
                  <img src={thumbnailPreview} alt="Thumbnail preview" style={{ maxWidth: '200px', maxHeight: '150px' }} />
                </div>
              )}
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>🔗 OR Provide Thumbnail URL</Form.Label>
              <Form.Control
                type="url"
                name="thumbnailUrl"
                value={formData.thumbnailUrl}
                onChange={handleChange}
                placeholder="https://example.com/thumbnail.jpg"
              />
            </Form.Group>
          </Col>

          <Col md={4}>
            <div className="p-3" style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}>
              <h5>Preview</h5>
              {thumbnailPreview || formData.thumbnailUrl ? (
                <img 
                  src={thumbnailPreview || formData.thumbnailUrl} 
                  alt="Movie poster"
                  style={{ width: '100%', borderRadius: '10px', marginBottom: '10px' }}
                />
              ) : (
                <div style={{ width: '100%', height: '200px', background: '#333', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  No thumbnail
                </div>
              )}
              <h6 className="mt-2">{formData.title || 'Movie Title'}</h6>
              <p className="text-muted small">{formData.genre || 'Genre'} • {formData.releaseYear || 'Year'}</p>
              <div className="text-warning">⭐ {formData.rating || '0'}/10</div>
            </div>
          </Col>
        </Row>

        <Button 
          type="submit" 
          variant="primary" 
          size="lg"
          className="mt-3 w-100"
          disabled={uploading}
        >
          {uploading ? 'Uploading...' : 'Upload Movie'}
        </Button>
      </Form>
    </Container>
  );
};

export default AddMovie;
