// Initialize database with sample data
db = db.getSiblingDB('movieDB');

// Create movies collection
db.createCollection('movies');

// Insert sample movies
db.movies.insertMany([
  {
    title: "Inception",
    description: "A thief who steals corporate secrets through dream-sharing technology.",
    genre: "Sci-Fi",
    releaseYear: 2010,
    duration: 148,
    videoUrl: "/videos/inception.mp4",
    thumbnailUrl: "/thumbnails/inception.jpg",
    rating: 8.8,
    uploadDate: new Date()
  },
  {
    title: "The Dark Knight",
    description: "When the menace known as the Joker wreaks havoc and chaos on Gotham City.",
    genre: "Action",
    releaseYear: 2008,
    duration: 152,
    videoUrl: "/videos/dark-knight.mp4",
    thumbnailUrl: "/thumbnails/dark-knight.jpg",
    rating: 9.0,
    uploadDate: new Date()
  }
]);

// Create users collection
db.createCollection('users');
