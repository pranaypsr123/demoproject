const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const multer = require('multer');
const fs = require('fs-extra');
const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/uploads/videos', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
}, express.static(path.join(__dirname, 'uploads/videos')));

// Ensure upload directories exist
const uploadDir = path.join(__dirname, 'uploads');
const videosDir = path.join(uploadDir, 'videos');
const thumbnailsDir = path.join(uploadDir, 'thumbnails');

// Create directories if they don't exist
fs.ensureDirSync(videosDir);
fs.ensureDirSync(thumbnailsDir);

console.log('Upload directories created/verified:');
console.log('- Videos:', videosDir);
console.log('- Thumbnails:', thumbnailsDir);

// Serve static files
app.use('/uploads', express.static(uploadDir));

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'video') {
      cb(null, videosDir);
    } else if (file.fieldname === 'thumbnail') {
      cb(null, thumbnailsDir);
    } else {
      cb(null, uploadDir);
    }
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'video') {
    const allowedTypes = ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/webm'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid video format: ${file.mimetype}. Allowed: MP4, MPEG, MOV, AVI, WebM`), false);
    }
  } else if (file.fieldname === 'thumbnail') {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid image format: ${file.mimetype}. Allowed: JPG, PNG, GIF, WebP`), false);
    }
  } else {
    cb(null, true);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 1024 * 1024 * 1024, // 1GB
    files: 2
  }
});

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/movieDB';
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000
}).then(() => {
  console.log('✅ Connected to MongoDB');
  createDefaultAdmin();
}).catch(err => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});

// User Schema
const userSchema = new mongoose.Schema({
  username: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true,
    minlength: 3
  },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  password: { 
    type: String, 
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  watchlist: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Movie' 
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.models.User || mongoose.model('User', userSchema);

// Movie Schema
const movieSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  genre: { type: String, required: true },
  releaseYear: { type: Number, required: true, min: 1900, max: new Date().getFullYear() + 5 },
  duration: { type: Number, required: true, min: 1 },
  rating: { type: Number, required: true, min: 0, max: 10 },
  videoUrl: { type: String },
  videoFileName: { type: String },
  videoSize: { type: Number },
  thumbnailUrl: { type: String },
  thumbnailFileName: { type: String },
  uploadDate: { type: Date, default: Date.now },
  views: { type: Number, default: 0 },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

const Movie = mongoose.models.Movie || mongoose.model('Movie', movieSchema);

// Series Schema
const seriesSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  genre: { type: String, required: true },
  releaseYear: { type: Number, required: true },
  thumbnailUrl: { type: String },
  thumbnailFileName: { type: String },
  seasons: [{
    seasonNumber: { type: Number, required: true },
    episodes: [{
      episodeNumber: { type: Number, required: true },
      title: { type: String, required: true },
      description: { type: String },
      videoUrl: { type: String, required: true },
      videoFileName: { type: String },
      videoSize: { type: Number },
      duration: { type: Number },
      thumbnailUrl: { type: String }
    }]
  }],
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  uploadDate: { type: Date, default: Date.now },
  views: { type: Number, default: 0 }
});

const Series = mongoose.models.Series || mongoose.model('Series', seriesSchema);

// Authentication Middleware
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    if (!authHeader) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    const token = authHeader.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Invalid token format' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-this');
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    
    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    console.error('Auth error:', error.message);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    res.status(401).json({ error: 'Please authenticate' });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Access denied. Admin only.' });
  }
};

const optionalAuthenticate = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-this');
      const user = await User.findById(decoded.userId).select('-password');
      if (user) {
        req.user = user;
      }
    }
    next();
  } catch (error) {
    next();
  }
};

// Create default admin
const createDefaultAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: 'admin@moviestream.com' });
    if (!adminExists) {
      const admin = new User({
        username: 'admin',
        email: 'admin@moviestream.com',
        password: 'Admin123!',
        role: 'admin'
      });
      await admin.save();
      console.log('\n╔════════════════════════════════════════════════════╗');
      console.log('║     ✅ DEFAULT ADMIN USER CREATED!                ║');
      console.log('║     📧 Email: admin@moviestream.com               ║');
      console.log('║     🔑 Password: Admin123!                        ║');
      console.log('╚════════════════════════════════════════════════════╝\n');
    } else {
      console.log('✅ Admin user already exists');
    }
  } catch (error) {
    console.error('Error creating admin:', error);
  }
};

// ============= AUTHENTICATION ROUTES =============

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    const user = new User({ username, email, password });
    await user.save();
    
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key-change-this',
      { expiresIn: '7d' }
    );
    
    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key-change-this',
      { expiresIn: '7d' }
    );
    
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Get current user
app.get('/api/auth/me', authenticate, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role
    }
  });
});

// ============= MOVIE ROUTES =============

// Upload movie (Admin only)
app.post('/api/movies/upload', authenticate, isAdmin, upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 }
]), async (req, res) => {
  try {
    console.log('\n📤 Upload request received');
    console.log('User:', req.user.email);
    console.log('Files received:', req.files ? Object.keys(req.files) : 'none');
    
    // Parse movie data
    let movieData;
    try {
      movieData = JSON.parse(req.body.movieData);
      console.log('Movie data:', { ...movieData, password: undefined });
    } catch (e) {
      console.error('JSON parse error:', e);
      return res.status(400).json({ error: 'Invalid movie data format' });
    }
    
// ============= SERIES ROUTES =============

// Upload series with episodes (Admin only)
app.post('/api/series/upload', authenticate, isAdmin, upload.array('episodes', 50), async (req, res) => {
  try {
    console.log('\n📤 Series upload request received');
    console.log('User:', req.user.email);
    console.log('Files received:', req.files ? req.files.length : 0);
    
    // Parse series data
    let seriesData;
    try {
      seriesData = JSON.parse(req.body.seriesData);
      console.log('Series data:', { ...seriesData, episodes: undefined });
    } catch (e) {
      console.error('JSON parse error:', e);
      return res.status(400).json({ error: 'Invalid series data format' });
    }
    
    // Validate required fields
    if (!seriesData.title || !seriesData.description || !seriesData.genre) {
      return res.status(400).json({ error: 'Missing required fields: title, description, genre' });
    }
    
    // Process thumbnail
    let thumbnailUrl = null;
    let thumbnailFileName = null;
    
    if (req.files && req.files.length > 0) {
      // Check if there's a thumbnail file (first file might be thumbnail)
      const thumbnailFile = req.files.find(f => f.fieldname === 'thumbnail');
      if (thumbnailFile) {
        thumbnailUrl = `/uploads/thumbnails/${thumbnailFile.filename}`;
        thumbnailFileName = thumbnailFile.filename;
        console.log('✅ Thumbnail saved:', thumbnailUrl);
      }
    }
    
    // Process episodes and their videos
    const episodes = seriesData.episodes || [];
    const processedEpisodes = [];
    
    // Separate episode videos from other files
    const episodeVideos = req.files?.filter(f => f.fieldname === 'episodes') || [];
    
    for (let i = 0; i < episodes.length; i++) {
      const episode = episodes[i];
      const videoFile = episodeVideos[i];
      
      if (!videoFile) {
        console.error(`No video file found for episode ${i + 1}`);
        return res.status(400).json({ error: `Missing video file for episode ${i + 1}` });
      }
      
      processedEpisodes.push({
        episodeNumber: episode.episodeNumber || i + 1,
        title: episode.title,
        description: episode.description || '',
        videoUrl: `/uploads/videos/${videoFile.filename}`,
        videoFileName: videoFile.filename,
        videoSize: videoFile.size,
        duration: episode.duration || 0,
        thumbnailUrl: episode.thumbnailUrl || null
      });
    }
    
    // Group episodes by season
    const seasonsMap = new Map();
    for (const episode of processedEpisodes) {
      const seasonNumber = episodes[processedEpisodes.indexOf(episode)].seasonNumber || 1;
      if (!seasonsMap.has(seasonNumber)) {
        seasonsMap.set(seasonNumber, {
          seasonNumber: seasonNumber,
          episodes: []
        });
      }
      seasonsMap.get(seasonNumber).episodes.push(episode);
    }
    
    const seasons = Array.from(seasonsMap.values()).sort((a, b) => a.seasonNumber - b.seasonNumber);
    
    // Create series
    const series = new Series({
      title: seriesData.title.trim(),
      description: seriesData.description.trim(),
      genre: seriesData.genre,
      releaseYear: parseInt(seriesData.releaseYear) || new Date().getFullYear(),
      thumbnailUrl: thumbnailUrl,
      thumbnailFileName: thumbnailFileName,
      seasons: seasons,
      uploadedBy: req.user._id,
      uploadDate: new Date()
    });
    
    const savedSeries = await series.save();
    console.log('✅ Series saved to database with ID:', savedSeries._id);
    console.log(`   Seasons: ${seasons.length}, Total Episodes: ${processedEpisodes.length}`);
    
    res.status(201).json({
      message: 'Series uploaded successfully',
      series: savedSeries
    });
    
  } catch (error) {
    console.error('❌ Series upload error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      error: 'Failed to upload series',
      details: error.message 
    });
  }
});

// Get all series
app.get('/api/series', optionalAuthenticate, async (req, res) => {
  try {
    const series = await Series.find().sort({ uploadDate: -1 }).limit(50);
    res.json(series);
  } catch (error) {
    console.error('Error fetching series:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single series by ID
app.get('/api/series/:id', optionalAuthenticate, async (req, res) => {
  try {
    const series = await Series.findById(req.params.id);
    if (!series) {
      return res.status(404).json({ error: 'Series not found' });
    }
    series.views += 1;
    await series.save();
    res.json(series);
  } catch (error) {
    console.error('Error fetching series:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete series (Admin only)
app.delete('/api/series/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const series = await Series.findById(req.params.id);
    if (!series) {
      return res.status(404).json({ error: 'Series not found' });
    }
    
    // Delete all episode videos
    for (const season of series.seasons) {
      for (const episode of season.episodes) {
        if (episode.videoFileName) {
          const videoPath = path.join(videosDir, episode.videoFileName);
          if (await fs.pathExists(videoPath)) {
            await fs.remove(videoPath);
            console.log('Deleted episode video:', videoPath);
          }
        }
      }
    }
    
    // Delete thumbnail if exists
    if (series.thumbnailFileName) {
      const thumbnailPath = path.join(thumbnailsDir, series.thumbnailFileName);
      if (await fs.pathExists(thumbnailPath)) {
        await fs.remove(thumbnailPath);
        console.log('Deleted series thumbnail:', thumbnailPath);
      }
    }
    
    await Series.findByIdAndDelete(req.params.id);
    res.json({ message: 'Series deleted successfully' });
  } catch (error) {
    console.error('Error deleting series:', error);
    res.status(500).json({ error: error.message });
  }
});    
    
    // Validate required fields
    const requiredFields = ['title', 'description', 'genre', 'releaseYear', 'duration', 'rating'];
    for (const field of requiredFields) {
      if (!movieData[field]) {
        return res.status(400).json({ error: `Missing required field: ${field}` });
      }
    }
    
    // Prepare video URL
    let videoUrl = null;
    let videoFileName = null;
    let videoSize = null;
    
    if (req.files && req.files['video'] && req.files['video'][0]) {
      videoUrl = `/uploads/videos/${req.files['video'][0].filename}`;
      videoFileName = req.files['video'][0].filename;
      videoSize = req.files['video'][0].size;
      console.log('✅ Video saved:', videoUrl);
    } else if (movieData.videoUrl) {
      videoUrl = movieData.videoUrl;
      console.log('Using video URL:', videoUrl);
    } else {
      return res.status(400).json({ error: 'Either video file or video URL is required' });
    }
    
    // Prepare thumbnail URL
    let thumbnailUrl = null;
    let thumbnailFileName = null;
    
    if (req.files && req.files['thumbnail'] && req.files['thumbnail'][0]) {
      thumbnailUrl = `/uploads/thumbnails/${req.files['thumbnail'][0].filename}`;
      thumbnailFileName = req.files['thumbnail'][0].filename;
      console.log('✅ Thumbnail saved:', thumbnailUrl);
    }
    
    // Create and save movie
    const movie = new Movie({
      title: movieData.title.trim(),
      description: movieData.description.trim(),
      genre: movieData.genre,
      releaseYear: parseInt(movieData.releaseYear),
      duration: parseInt(movieData.duration),
      rating: parseFloat(movieData.rating),
      videoUrl: videoUrl,
      videoFileName: videoFileName,
      videoSize: videoSize,
      thumbnailUrl: thumbnailUrl,
      thumbnailFileName: thumbnailFileName,
      uploadedBy: req.user._id,
      uploadDate: new Date()
    });
    
    const savedMovie = await movie.save();
    console.log('✅ Movie saved to database with ID:', savedMovie._id);
    
    res.status(201).json({
      message: 'Movie uploaded successfully',
      movie: savedMovie
    });
    
  } catch (error) {
    console.error('❌ Upload error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      error: 'Failed to upload movie',
      details: error.message 
    });
  }
});

// Get all movies
app.get('/api/movies', optionalAuthenticate, async (req, res) => {
  try {
    const movies = await Movie.find().sort({ uploadDate: -1 }).limit(50);
    res.json(movies);
  } catch (error) {
    console.error('Error fetching movies:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single movie
app.get('/api/movies/:id', optionalAuthenticate, async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    movie.views += 1;
    await movie.save();
    res.json(movie);
  } catch (error) {
    console.error('Error fetching movie:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete movie (Admin only)
app.delete('/api/movies/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    
    // Delete video file if exists
    if (movie.videoFileName) {
      const videoPath = path.join(videosDir, movie.videoFileName);
      if (await fs.pathExists(videoPath)) {
        await fs.remove(videoPath);
        console.log('Deleted video file:', videoPath);
      }
    }
    
    // Delete thumbnail file if exists
    if (movie.thumbnailFileName) {
      const thumbnailPath = path.join(thumbnailsDir, movie.thumbnailFileName);
      if (await fs.pathExists(thumbnailPath)) {
        await fs.remove(thumbnailPath);
        console.log('Deleted thumbnail file:', thumbnailPath);
      }
    }
    
    await Movie.findByIdAndDelete(req.params.id);
    res.json({ message: 'Movie deleted successfully' });
  } catch (error) {
    console.error('Error deleting movie:', error);
    res.status(500).json({ error: error.message });
  }
});

// Search movies
app.get('/api/search', optionalAuthenticate, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.json([]);
    }
    
    const movies = await Movie.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { genre: { $regex: q, $options: 'i' } }
      ]
    }).limit(20);
    
    res.json(movies);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get movies by genre
app.get('/api/movies/genre/:genre', optionalAuthenticate, async (req, res) => {
  try {
    const movies = await Movie.find({ 
      genre: { $regex: new RegExp(`^${req.params.genre}$`, 'i') }
    }).limit(50);
    res.json(movies);
  } catch (error) {
    console.error('Genre filter error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============= SERIES ROUTES =============

// Upload series with episodes (Admin only)
app.post('/api/series/upload', authenticate, isAdmin, upload.array('episodes', 50), async (req, res) => {
  try {
    console.log('\n📤 Series upload request received');
    console.log('User:', req.user.email);
    console.log('Files received:', req.files ? req.files.length : 0);
    
    // Parse series data
    let seriesData;
    try {
      seriesData = JSON.parse(req.body.seriesData);
      console.log('Series data:', seriesData.title);
    } catch (e) {
      console.error('JSON parse error:', e);
      return res.status(400).json({ error: 'Invalid series data format' });
    }
    
    // Validate required fields
    if (!seriesData.title || !seriesData.description || !seriesData.genre) {
      return res.status(400).json({ error: 'Missing required fields: title, description, genre' });
    }
    
    // Handle thumbnail
    let thumbnailUrl = null;
    let thumbnailFileName = null;
    
    // Check if thumbnail was uploaded (it might be in req.files with fieldname 'thumbnail')
    if (req.files) {
      const thumbnailFile = req.files.find(f => f.fieldname === 'thumbnail');
      if (thumbnailFile) {
        thumbnailUrl = `/uploads/thumbnails/${thumbnailFile.filename}`;
        thumbnailFileName = thumbnailFile.filename;
        console.log('✅ Thumbnail saved:', thumbnailUrl);
      }
    }
    
    // Process episodes
    const episodes = seriesData.episodes || [];
    const episodeVideos = req.files?.filter(f => f.fieldname === 'episodes') || [];
    
    if (episodes.length !== episodeVideos.length) {
      console.log(`Warning: ${episodes.length} episodes but ${episodeVideos.length} videos`);
    }
    
    const processedEpisodes = [];
    for (let i = 0; i < episodes.length; i++) {
      const episode = episodes[i];
      const videoFile = episodeVideos[i];
      
      if (!videoFile) {
        console.log(`No video file for episode ${i + 1}, skipping`);
        continue;
      }
      
      processedEpisodes.push({
        episodeNumber: episode.episodeNumber || i + 1,
        title: episode.title,
        description: episode.description || '',
        videoUrl: `/uploads/videos/${videoFile.filename}`,
        videoFileName: videoFile.filename,
        videoSize: videoFile.size,
        duration: episode.duration || 0,
        thumbnailUrl: episode.thumbnailUrl || null
      });
    }
    
    // Group episodes by season
    const seasonsMap = new Map();
    for (let i = 0; i < processedEpisodes.length; i++) {
      const episode = processedEpisodes[i];
      const seasonNumber = episodes[i]?.seasonNumber || 1;
      
      if (!seasonsMap.has(seasonNumber)) {
        seasonsMap.set(seasonNumber, {
          seasonNumber: seasonNumber,
          episodes: []
        });
      }
      seasonsMap.get(seasonNumber).episodes.push(episode);
    }
    
    const seasons = Array.from(seasonsMap.values()).sort((a, b) => a.seasonNumber - b.seasonNumber);
    
    // Create series
    const series = new Series({
      title: seriesData.title.trim(),
      description: seriesData.description.trim(),
      genre: seriesData.genre,
      releaseYear: parseInt(seriesData.releaseYear) || new Date().getFullYear(),
      thumbnailUrl: thumbnailUrl,
      thumbnailFileName: thumbnailFileName,
      seasons: seasons,
      uploadedBy: req.user._id,
      uploadDate: new Date()
    });
    
    const savedSeries = await series.save();
    console.log('✅ Series saved to database with ID:', savedSeries._id);
    console.log(`   Seasons: ${seasons.length}, Total Episodes: ${processedEpisodes.length}`);
    
    res.status(201).json({
      message: 'Series uploaded successfully',
      series: savedSeries
    });
    
  } catch (error) {
    console.error('❌ Series upload error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      error: 'Failed to upload series',
      details: error.message 
    });
  }
});

// Get all series
app.get('/api/series', optionalAuthenticate, async (req, res) => {
  try {
    const series = await Series.find().sort({ uploadDate: -1 }).limit(50);
    res.json(series);
  } catch (error) {
    console.error('Error fetching series:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single series by ID
app.get('/api/series/:id', optionalAuthenticate, async (req, res) => {
  try {
    const series = await Series.findById(req.params.id);
    if (!series) {
      return res.status(404).json({ error: 'Series not found' });
    }
    series.views += 1;
    await series.save();
    res.json(series);
  } catch (error) {
    console.error('Error fetching series:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete series (Admin only)
app.delete('/api/series/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const series = await Series.findById(req.params.id);
    if (!series) {
      return res.status(404).json({ error: 'Series not found' });
    }
    
    // Delete all episode videos
    for (const season of series.seasons) {
      for (const episode of season.episodes) {
        if (episode.videoFileName) {
          const videoPath = path.join(videosDir, episode.videoFileName);
          const fs = require('fs-extra');
          if (await fs.pathExists(videoPath)) {
            await fs.remove(videoPath);
            console.log('Deleted episode video:', videoPath);
          }
        }
      }
    }
    
    // Delete thumbnail if exists
    if (series.thumbnailFileName) {
      const thumbnailPath = path.join(thumbnailsDir, series.thumbnailFileName);
      const fs = require('fs-extra');
      if (await fs.pathExists(thumbnailPath)) {
        await fs.remove(thumbnailPath);
        console.log('Deleted series thumbnail:', thumbnailPath);
      }
    }
    
    await Series.findByIdAndDelete(req.params.id);
    res.json({ message: 'Series deleted successfully' });
  } catch (error) {
    console.error('Error deleting series:', error);
    res.status(500).json({ error: error.message });
  }
});

// Add to watchlist
app.post('/api/watchlist/:movieId', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const movieId = req.params.movieId;
    
    if (!user.watchlist.includes(movieId)) {
      user.watchlist.push(movieId);
      await user.save();
    }
    
    res.json({ message: 'Added to watchlist', watchlist: user.watchlist });
  } catch (error) {
    console.error('Watchlist error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get watchlist
app.get('/api/watchlist', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('watchlist');
    res.json(user.watchlist);
  } catch (error) {
    console.error('Watchlist fetch error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════════════════╗');
  console.log(`║     🚀 Server running on port ${PORT}                    ║`);
  console.log(`║     📁 Upload directory: ${uploadDir}     ║`);
  console.log('║     🌐 API: http://localhost:' + PORT + '/api/health      ║');
  console.log('╚════════════════════════════════════════════════════╝\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});

module.exports = app;
