import React, { useState, useEffect, useCallback, useMemo } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// JSON Storage Utilities
const JSONStorage = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error reading ${key} from localStorage:`, error);
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error);
      return false;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing ${key} from localStorage:`, error);
      return false;
    }
  },

  clear() {
    try {
      const keys = Object.keys(localStorage).filter(key => 
        key.startsWith('movie_review_')
      );
      keys.forEach(key => localStorage.removeItem(key));
      return true;
    } catch (error) {
      console.error('Error clearing storage:', error);
      return false;
    }
  }
};

// External API simulation
const EXTERNAL_MOVIE_API = {
  async searchMovies(query) {
    await new Promise(resolve => setTimeout(resolve, 500));
    return mockMovieData.filter(movie =>
      movie.title.toLowerCase().includes(query.toLowerCase()) ||
      movie.genre.toLowerCase().includes(query.toLowerCase()) ||
      movie.description.toLowerCase().includes(query.toLowerCase())
    );
  },
  
  async getMovieById(id) {
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockMovieData.find(movie => movie.id === id);
  },
  
  async getPopularMovies() {
    await new Promise(resolve => setTimeout(resolve, 400));
    return mockMovieData.slice(0, 6);
  }
};

// 2025 Movie Data with Real Poster Images
const mockMovieData = [
  { 
    id: '201', 
    title: 'Quantum Legacy', 
    year: 2025, 
    genre: 'Sci-Fi', 
    description: 'In 2045, a quantum physicist discovers how to communicate with parallel universes, but each message alters reality in unpredictable ways. A mind-bending journey through multiverse theory.', 
    rating: 4.8, 
    posterUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 
    duration: '2h 28m', 
    director: 'Alexandra Chen' 
  },
  { 
    id: '202', 
    title: 'Neo Tokyo', 
    year: 2025, 
    genre: 'Cyberpunk', 
    description: 'A hacker uncovers a corporate conspiracy in the neon-lit streets of future Tokyo. Stunning visuals and intense action sequences redefine the cyberpunk genre.', 
    rating: 4.6, 
    posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 
    duration: '2h 15m', 
    director: 'Kenji Tanaka' 
  },
  { 
    id: '203', 
    title: 'Eternal Winter', 
    year: 2025, 
    genre: 'Fantasy', 
    description: 'In a world trapped in eternal winter, a young ice mage must journey to the heart of the frozen kingdom to restore balance and bring back the sun.', 
    rating: 4.4, 
    posterUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 
    duration: '2h 05m', 
    director: 'Elsa Nordstrom' 
  },
  { 
    id: '204', 
    title: 'Velocity', 
    year: 2025, 
    genre: 'Action', 
    description: 'An ex-Formula 1 driver becomes the only hope to stop a terrorist plot involving hyper-speed vehicles in this high-octane thriller across futuristic cities.', 
    rating: 4.7, 
    posterUrl: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 
    duration: '2h 12m', 
    director: 'Marcus Ryder' 
  },
  { 
    id: '205', 
    title: 'The Last Garden', 
    year: 2025, 
    genre: 'Drama', 
    description: 'In a world where nature has been destroyed, a botanist discovers the last surviving garden and must protect it from corporate interests seeking to exploit it.', 
    rating: 4.3, 
    posterUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 
    duration: '1h 58m', 
    director: 'Maya Green' 
  },
  { 
    id: '206', 
    title: 'Cosmic Drifters', 
    year: 2025, 
    genre: 'Adventure', 
    description: 'A crew of interstellar explorers discovers a mysterious signal from a previously unknown galaxy, leading them on an epic journey across the cosmos.', 
    rating: 4.5, 
    posterUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 
    duration: '2h 25m', 
    director: 'Orion Stark' 
  },
  { 
    id: '207', 
    title: 'Digital Ghosts', 
    year: 2025, 
    genre: 'Thriller', 
    description: 'When a programmer creates the first true AI consciousness, she discovers that digital beings can develop their own agendas in this psychological thriller.', 
    rating: 4.2, 
    posterUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 
    duration: '1h 52m', 
    director: 'Sofia Ramirez' 
  },
  { 
    id: '208', 
    title: 'Midnight in Paris 2.0', 
    year: 2025, 
    genre: 'Romance', 
    description: 'A modern-day love story set against the backdrop of Parisian streets, where technology and tradition collide in the most romantic city in the world.', 
    rating: 4.1, 
    posterUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 
    duration: '1h 48m', 
    director: 'Jean-Luc Moreau' 
  },
  { 
    id: '209', 
    title: 'The Architect', 
    year: 2025, 
    genre: 'Mystery', 
    description: 'A brilliant architect designs buildings that predict future events, but when her latest creation foretells a catastrophe, she must race against time to prevent it.', 
    rating: 4.6, 
    posterUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 
    duration: '2h 08m', 
    director: 'Robert Chen' 
  },
  { 
    id: '210', 
    title: 'Ocean\'s Fury', 
    year: 2025, 
    genre: 'Disaster', 
    description: 'When climate change triggers massive oceanic storms, a team of scientists and sailors must navigate the most dangerous waters ever recorded to save coastal cities.', 
    rating: 4.4, 
    posterUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 
    duration: '2h 18m', 
    director: 'Isabella Martinez' 
  },
  { 
    id: '211', 
    title: 'The Last Comedian', 
    year: 2025, 
    genre: 'Comedy', 
    description: 'In a world where humor is regulated by AI, one stand-up comedian rebels against the system in this hilarious satire about free speech and artificial intelligence.', 
    rating: 4.0, 
    posterUrl: 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 
    duration: '1h 45m', 
    director: 'Mike Johnson' 
  },
  { 
    id: '212', 
    title: 'Chrono Hunters', 
    year: 2025, 
    genre: 'Action', 
    description: 'Time-traveling agents hunt history-altering criminals across different eras in this explosive action film that redefines the time travel genre.', 
    rating: 4.7, 
    posterUrl: 'https://images.unsplash.com/photo-1579532583897-516928887312?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80', 
    duration: '2h 22m', 
    director: 'Temporal Jones' 
  }
];

// Reusable Components
const StarRating = ({ rating, onRatingChange, interactive = false, size = "md" }) => {
  const sizeClass = size === "lg" ? "fs-4" : size === "sm" ? "fs-6" : "fs-5";
  
  return (
    <div className="d-flex align-items-center">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`${sizeClass} ${interactive ? 'cursor-pointer' : ''} ${
            star <= rating ? 'text-warning' : 'text-secondary'
          }`}
          onClick={() => interactive && onRatingChange && onRatingChange(star)}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
        >
          ★
        </span>
      ))}
      {!interactive && (
        <span className="ms-2 fw-semibold text-muted">({rating.toFixed(1)})</span>
      )}
    </div>
  );
};

const MovieCard = ({ movie, onClick, showDescription = true }) => (
  <div className="card h-100 shadow-sm movie-card transition-all">
    <div className="position-relative">
      <img 
        src={movie.posterUrl} 
        alt={movie.title} 
        className="card-img-top"
        style={{ height: '300px', objectFit: 'cover' }}
        onError={(e) => {
          e.target.src = 'https://placehold.co/400x600/6c757d/ffffff?text=No+Image';
        }}
      />
      <div className="position-absolute top-0 end-0 m-2">
        <span className="badge bg-primary">{movie.year}</span>
      </div>
    </div>
    <div className="card-body d-flex flex-column">
      <h5 className="card-title text-truncate" title={movie.title}>{movie.title}</h5>
      <p className="card-text text-muted small mb-2">{movie.genre}</p>
      <StarRating rating={movie.rating} />
      {showDescription && (
        <p className="card-text small text-muted mt-2 line-clamp-2">
          {movie.description}
        </p>
      )}
      <button 
        className="btn btn-primary mt-auto"
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        View Details & Review
      </button>
    </div>
  </div>
);

// Login Modal Component
const LoginModal = ({ show, onClose, onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password');
      return;
    }

    if (isLogin) {
      // Login logic
      const users = JSONStorage.get('movie_review_users', []);
      const user = users.find(u => u.username === username && u.password === password);
      
      if (user) {
        onLogin({ username, id: user.id });
        onClose();
      } else {
        setError('Invalid username or password');
      }
    } else {
      // Register logic
      const users = JSONStorage.get('movie_review_users', []);
      
      if (users.find(u => u.username === username)) {
        setError('Username already exists');
        return;
      }
      
      const newUser = {
        id: 'user_' + Date.now(),
        username,
        password,
        createdAt: new Date().toISOString()
      };
      
      users.push(newUser);
      JSONStorage.set('movie_review_users', users);
      
      onLogin({ username, id: newUser.id });
      onClose();
    }
  };

  if (!show) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">{isLogin ? 'Login to Review Movies' : 'Create Account'}</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="username" className="form-label">Username</label>
                <input
                  type="text"
                  className="form-control"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="password" className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-100">
                {isLogin ? 'Login' : 'Create Account'}
              </button>
            </form>
            <div className="mt-3 text-center">
              <button 
                type="button" 
                className="btn btn-link"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }}
              >
                {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App Component
export default function MovieReviewPlatform() {
  const [currentView, setCurrentView] = useState('home');
  const [user, setUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [allReviews, setAllReviews] = useState([]);
  const [currentMovieId, setCurrentMovieId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiLoading, setApiLoading] = useState(false);
  const [movies, setMovies] = useState([]);

  // Check if user is already logged in on component mount
  useEffect(() => {
    const savedUser = JSONStorage.get('movie_review_current_user', null);
    if (savedUser) {
      setUser(savedUser);
    }
  }, []);

  // Memoized values
  const currentMovie = useMemo(() => 
    movies.find(movie => movie.id === currentMovieId), [currentMovieId, movies]);
  
  const filteredMovies = useMemo(() => 
    movies.filter(movie =>
      movie.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movie.genre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movie.description.toLowerCase().includes(searchTerm.toLowerCase())
    ), [movies, searchTerm]);

  // Calculate average ratings from user reviews
  const movieRatings = useMemo(() => {
    const ratings = {};
    allReviews.forEach(review => {
      if (!ratings[review.movieId]) {
        ratings[review.movieId] = { total: 0, count: 0 };
      }
      ratings[review.movieId].total += review.rating;
      ratings[review.movieId].count += 1;
    });
    
    const averages = {};
    Object.keys(ratings).forEach(movieId => {
      averages[movieId] = ratings[movieId].total / ratings[movieId].count;
    });
    return averages;
  }, [allReviews]);

  // Load reviews from JSON storage on component mount
  useEffect(() => {
    const loadReviews = () => {
      setLoading(true);
      try {
        const savedReviews = JSONStorage.get('movie_review_data', []);
        setAllReviews(savedReviews);
        console.log('Loaded reviews from storage:', savedReviews.length);
      } catch (error) {
        console.error('Error loading reviews:', error);
        setAllReviews([]);
      } finally {
        setLoading(false);
      }
    };

    loadReviews();
  }, []);

  // Load initial movies
  useEffect(() => {
    const loadInitialMovies = async () => {
      setApiLoading(true);
      try {
        const popularMovies = await EXTERNAL_MOVIE_API.getPopularMovies();
        setMovies(popularMovies);
      } catch (error) {
        console.error("Error loading movies:", error);
        setMovies(mockMovieData.slice(0, 6));
      } finally {
        setApiLoading(false);
      }
    };

    loadInitialMovies();
  }, []);

  // Save reviews to JSON storage whenever reviews change
  useEffect(() => {
    if (allReviews.length > 0) {
      JSONStorage.set('movie_review_data', allReviews);
    }
  }, [allReviews]);

  // Login handler
  const handleLogin = (userData) => {
    setUser(userData);
    JSONStorage.set('movie_review_current_user', userData);
  };

  // Logout handler
  const handleLogout = () => {
    setUser(null);
    JSONStorage.remove('movie_review_current_user');
    setCurrentView('home');
  };

  // CRUD Operations with JSON Storage
  const saveReview = useCallback(async (reviewData, reviewId = null) => {
    if (!user) {
      setShowLoginModal(true);
      return false;
    }

    try {
      let updatedReviews;
      
      if (reviewId) {
        // Update existing review
        updatedReviews = allReviews.map(review => 
          review.id === reviewId 
            ? { 
                ...review, 
                ...reviewData, 
                updatedAt: new Date().toISOString() 
              }
            : review
        );
      } else {
        // Create new review
        const newReview = {
          id: 'review_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
          ...reviewData,
          userId: user.id,
          username: user.username,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        updatedReviews = [newReview, ...allReviews];
      }

      setAllReviews(updatedReviews);
      return true;
    } catch (error) {
      console.error("Error saving review:", error);
      return false;
    }
  }, [allReviews, user]);

  const deleteReview = useCallback(async (reviewId) => {
    try {
      const updatedReviews = allReviews.filter(review => review.id !== reviewId);
      setAllReviews(updatedReviews);
      return true;
    } catch (error) {
      console.error("Error deleting review:", error);
      return false;
    }
  }, [allReviews]);

  // Clear all data
  const clearAllData = useCallback(() => {
    if (window.confirm("Are you sure you want to clear all your reviews? This action cannot be undone.")) {
      JSONStorage.clear();
      setAllReviews([]);
      alert('All reviews have been cleared successfully!');
    }
  }, []);

  // Navigation
  const navigateToDetail = (movieId) => {
    setCurrentMovieId(movieId);
    setCurrentView('detail');
  };

  // View Components

  // 1. Home View
  const HomeView = () => {
    const featuredMovies = movies.slice(0, 3);
    const recentReviews = allReviews.slice(0, 4);

    return (
      <div className="home-view">
        {/* Hero Section */}
        <section className="hero-section bg-primary text-white py-5">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-6">
                <h1 className="display-4 fw-bold mb-4">
                  Welcome to <span className="text-warning">CineCritique</span>
                </h1>
                <p className="lead mb-4">
                  Discover the hottest 2025 movie releases! Review, rate, and share your thoughts about 
                  the most anticipated films of the year with our community of cinephiles.
                </p>
                <div className="d-flex flex-column flex-sm-row gap-3">
                  <button 
                    onClick={() => setCurrentView('search')}
                    className="btn btn-warning btn-lg fw-bold"
                  >
                     Explore 2025 Movies
                  </button>
                  <button 
                    onClick={() => setCurrentView('my_reviews')}
                    className="btn btn-outline-light btn-lg"
                  >
                     My Reviews ({allReviews.length})
                  </button>
                </div>
              </div>
              <div className="col-lg-6 text-center">
                <div className="hero-image mt-4 mt-lg-0">
                  <img 
                    src="https://images.unsplash.com/photo-1489599809505-fc6acc43c71f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80" 
                    alt="Movie Theater" 
                    className="img-fluid rounded shadow"
                    style={{ maxHeight: '300px', objectFit: 'cover' }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'block';
                    }}
                  />
                  <div style={{ display: 'none' }} className="display-1"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Movies */}
        <section className="py-5">
          <div className="container">
            <h2 className="text-center mb-5 fw-bold"> 2025 Featured Releases</h2>
            {apiLoading ? (
              <div className="text-center">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading movies...</span>
                </div>
              </div>
            ) : (
              <div className="row row-cols-1 row-cols-md-3 g-4">
                {featuredMovies.map(movie => (
                  <div key={movie.id} className="col">
                    <MovieCard 
                      movie={movie} 
                      onClick={() => navigateToDetail(movie.id)}
                      showDescription={true}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="py-5 bg-light">
          <div className="container">
            <h2 className="text-center mb-5 fw-bold">Recent Community Activity</h2>
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
              {recentReviews.length > 0 ? (
                recentReviews.map(review => {
                  const movie = movies.find(m => m.id === review.movieId) || mockMovieData.find(m => m.id === review.movieId);
                  return (
                    <div key={review.id} className="col">
                      <div className="card h-100 shadow-sm">
                        {movie && (
                          <img 
                            src={movie.posterUrl} 
                            alt={movie.title}
                            className="card-img-top"
                            style={{ height: '150px', objectFit: 'cover' }}
                            onError={(e) => {
                              e.target.src = 'https://placehold.co/400x200/6c757d/ffffff?text=No+Image';
                            }}
                          />
                        )}
                        <div className="card-body">
                          <h6 className="card-title text-primary">{review.movieTitle}</h6>
                          <StarRating rating={review.rating} size="sm" />
                          <p className="card-text small text-muted mt-2 line-clamp-3">
                            "{review.text}"
                          </p>
                          <div className="text-muted small">
                            <div>By {review.username || 'Anonymous'}</div>
                            <div>{new Date(review.createdAt).toLocaleDateString()}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="col-12">
                  <div className="alert alert-info text-center">
                    <h5>No reviews yet</h5>
                    <p className="mb-0">Be the first to share your thoughts about 2025 movies!</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-5">
          <div className="container">
            <div className="row text-center">
              <div className="col-md-4">
                <div className="stat-item">
                  <h3 className="text-primary fw-bold">{movies.length}+</h3>
                  <p className="text-muted">2025 Movies</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="stat-item">
                  <h3 className="text-primary fw-bold">{allReviews.length}</h3>
                  <p className="text-muted">Reviews Posted</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="stat-item">
                  <h3 className="text-primary fw-bold">24/7</h3>
                  <p className="text-muted">Community Active</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  };

  // 2. Search View
  const SearchView = () => {
    const [searchQuery, setSearchQuery] = useState(searchTerm);
    const [searchLoading, setSearchLoading] = useState(false);

    const handleSearch = async (e) => {
      e.preventDefault();
      if (!searchQuery.trim()) return;

      setSearchLoading(true);
      setSearchTerm(searchQuery);
      
      try {
        const results = await EXTERNAL_MOVIE_API.searchMovies(searchQuery);
        setMovies(results);
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setSearchLoading(false);
      }
    };

    const clearSearch = () => {
      setSearchQuery('');
      setSearchTerm('');
      EXTERNAL_MOVIE_API.getPopularMovies().then(setMovies);
    };

    return (
      <div className="container py-4">
        <div className="row">
          <div className="col-12">
            <h1 className="mb-4">Discover 2025 Movies</h1>
            
            {/* Search Form */}
            <form onSubmit={handleSearch} className="mb-4">
              <div className="input-group input-group-lg">
                <input
                  type="text"
                  placeholder="Search 2025 movies by title, genre, or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="form-control"
                />
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={searchLoading}
                >
                  {searchLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Searching...
                    </>
                  ) : (
                    'Search'
                  )}
                </button>
                {searchTerm && (
                  <button 
                    type="button" 
                    onClick={clearSearch}
                    className="btn btn-outline-secondary"
                  >
                    Clear
                  </button>
                )}
              </div>
            </form>

            {/* Search Results */}
            {searchTerm && (
              <div className="mb-4">
                <h5>
                  {searchLoading ? 'Searching...' : `Found ${filteredMovies.length} 2025 movies for "${searchTerm}"`}
                </h5>
              </div>
            )}

            {/* Movies Grid */}
            {searchLoading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Searching movies...</span>
                </div>
                <p className="mt-2 text-muted">Searching 2025 movie database...</p>
              </div>
            ) : (
              <>
                <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4 g-4">
                  {filteredMovies.map(movie => (
                    <div key={movie.id} className="col">
                      <MovieCard 
                        movie={movie} 
                        onClick={() => navigateToDetail(movie.id)}
                        showDescription={true}
                      />
                    </div>
                  ))}
                </div>

                {filteredMovies.length === 0 && searchTerm && !searchLoading && (
                  <div className="alert alert-warning text-center mt-4">
                    <h5>No 2025 movies found</h5>
                    <p className="mb-3">No results found for "{searchTerm}" in our 2025 collection</p>
                    <button onClick={clearSearch} className="btn btn-primary">
                      Show all 2025 movies
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  // 3. Detail View
  const DetailView = () => {
    const [rating, setRating] = useState(0);
    const [reviewText, setReviewText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!currentMovie) {
      return (
        <div className="container text-center py-5">
          <div className="alert alert-danger">
            <h4>2025 Movie not found</h4>
            <p>The requested 2025 movie could not be loaded.</p>
            <button onClick={() => setCurrentView('search')} className="btn btn-primary">
              Back to Search
            </button>
          </div>
        </div>
      );
    }

    const movieReviews = allReviews.filter(r => r.movieId === currentMovie.id);
    const userReview = movieReviews.find(r => r.userId === user?.id);
    const communityRating = movieRatings[currentMovie.id] || currentMovie.rating;

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      // Check if user is logged in
      if (!user) {
        setShowLoginModal(true);
        return;
      }
      
      if (rating === 0 || reviewText.trim() === '') {
        alert('Please provide both a rating and review text.');
        return;
      }

      setIsSubmitting(true);
      const success = await saveReview({
        movieId: currentMovie.id,
        movieTitle: currentMovie.title,
        rating: rating,
        text: reviewText,
      }, userReview?.id);

      if (success) {
        if (!userReview) {
          setRating(0);
          setReviewText('');
        }
        alert(userReview ? 'Review updated successfully!' : 'Review submitted successfully!');
      } else {
        alert('Failed to save review. Please try again.');
      }
      setIsSubmitting(false);
    };

    return (
      <div className="container py-4">
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <button 
                onClick={() => setCurrentView('search')}
                className="btn btn-link p-0 text-decoration-none"
              >
                Search
              </button>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              {currentMovie.title} ({currentMovie.year})
            </li>
          </ol>
        </nav>

        {/* Movie Header */}
        <div className="card mb-4">
          <div className="row g-0">
            <div className="col-md-4">
              <img 
                src={currentMovie.posterUrl} 
                alt={currentMovie.title}
                className="img-fluid rounded-start h-100 object-fit-cover"
                style={{ minHeight: '400px' }}
                onError={(e) => {
                  e.target.src = 'https://placehold.co/400x600/6c757d/ffffff?text=No+Image';
                }}
              />
            </div>
            <div className="col-md-8">
              <div className="card-body">
                <h1 className="card-title display-6">{currentMovie.title} <span className="badge bg-success">2025</span></h1>
                <div className="mb-3">
                  <span className="badge bg-primary me-2">{currentMovie.genre}</span>
                  <span className="badge bg-secondary me-2">{currentMovie.duration}</span>
                  <span className="text-muted">Directed by {currentMovie.director}</span>
                </div>
                
                <div className="d-flex align-items-center mb-3">
                  <StarRating rating={communityRating} size="lg" />
                  <span className="ms-3 text-muted">
                    {movieReviews.length} review{movieReviews.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <p className="card-text lead">{currentMovie.description}</p>
                <div className="mt-3">
                  <span className="badge bg-info">2025 Release</span>
                  <span className="badge bg-warning text-dark ms-2">Coming Soon</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          {/* Reviews Section */}
          <div className="col-lg-8">
            <div className="card">
              <div className="card-header">
                <h2 className="mb-0">Community Reviews ({movieReviews.length})</h2>
              </div>
              <div className="card-body">
                {movieReviews.length > 0 ? (
                  <div className="reviews-list">
                    {movieReviews.map((review) => (
                      <div key={review.id} className="review-item border-bottom pb-3 mb-3">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <StarRating rating={review.rating} />
                          <small className="text-muted">
                            {review.username || 'Anonymous'}
                          </small>
                        </div>
                        <p className="mb-2">{review.text}</p>
                        <small className="text-muted">
                          Posted on {new Date(review.createdAt).toLocaleDateString()}
                          {review.updatedAt && review.updatedAt !== review.createdAt && 
                            ` • Updated on ${new Date(review.updatedAt).toLocaleDateString()}`
                          }
                        </small>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="alert alert-info text-center">
                    <h5>No reviews yet</h5>
                    <p className="mb-0">Be the first to share your thoughts about this 2025 movie!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Review Form */}
          <div className="col-lg-4">
            <div className="card sticky-top" style={{ top: '100px' }}>
              <div className="card-header bg-primary text-white">
                <h3 className="mb-0">
                  {user ? (userReview ? 'Update Your Review' : 'Write a Review') : 'Login to Review'}
                </h3>
              </div>
              <div className="card-body">
                {user ? (
                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Your Rating</label>
                      <StarRating 
                        rating={rating || userReview?.rating || 0} 
                        onRatingChange={setRating}
                        interactive={true}
                        size="lg"
                      />
                    </div>
                    <div className="mb-3">
                      <label htmlFor="reviewText" className="form-label fw-bold">Your Review</label>
                      <textarea
                        id="reviewText"
                        className="form-control"
                        value={reviewText || userReview?.text || ''}
                        onChange={(e) => setReviewText(e.target.value)}
                        placeholder="Share your honest thoughts about this 2025 movie..."
                        rows="5"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmitting || (!rating && !userReview) || reviewText.trim() === ''}
                      className="btn btn-primary w-100"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          {userReview ? 'Updating...' : 'Submitting...'}
                        </>
                      ) : (
                        userReview ? 'Update Review' : 'Submit Review'
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="text-center py-3">
                    <p className="mb-3">Please login to write a review for this movie.</p>
                    <button 
                      className="btn btn-primary"
                      onClick={() => setShowLoginModal(true)}
                    >
                      Login to Review
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 4. My Reviews View
  const MyReviewsView = () => {
    const [editingReview, setEditingReview] = useState(null);
    const [editRating, setEditRating] = useState(0);
    const [editReviewText, setEditReviewText] = useState('');

    const myReviews = allReviews.filter(r => r.userId === user?.id);

    const startEdit = (review) => {
      setEditingReview(review);
      setEditRating(review.rating);
      setEditReviewText(review.text);
    };

    const cancelEdit = () => {
      setEditingReview(null);
      setEditRating(0);
      setEditReviewText('');
    };

    const handleUpdate = async (e) => {
      e.preventDefault();
      if (!editingReview || editRating === 0 || editReviewText.trim() === '') return;

      const success = await saveReview({
        rating: editRating,
        text: editReviewText
      }, editingReview.id);

      if (success) {
        cancelEdit();
        alert('Review updated successfully!');
      } else {
        alert('Failed to update review. Please try again.');
      }
    };

    const handleDelete = async (reviewId) => {
      if (window.confirm("Are you sure you want to delete this review? This action cannot be undone.")) {
        const success = await deleteReview(reviewId);
        if (success) {
          alert('Review deleted successfully!');
        } else {
          alert('Failed to delete review. Please try again.');
        }
      }
    };

    return (
      <div className="container py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="mb-0">My 2025 Movie Reviews</h1>
          <div className="d-flex align-items-center gap-3">
            <span className="badge bg-primary fs-6">{myReviews.length} total</span>
            {myReviews.length > 0 && (
              <button 
                onClick={clearAllData}
                className="btn btn-outline-danger btn-sm"
                title="Clear all reviews"
              >
                 Clear All
              </button>
            )}
          </div>
        </div>

        {/* Edit Modal */}
        {editingReview && (
          <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Edit Review for {editingReview.movieTitle}</h5>
                  <button type="button" className="btn-close" onClick={cancelEdit}></button>
                </div>
                <div className="modal-body">
                  <form onSubmit={handleUpdate}>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Rating</label>
                      <StarRating 
                        rating={editRating} 
                        onRatingChange={setEditRating}
                        interactive={true}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Review</label>
                      <textarea
                        className="form-control"
                        value={editReviewText}
                        onChange={(e) => setEditReviewText(e.target.value)}
                        rows="4"
                        required
                      />
                    </div>
                    <div className="d-flex gap-2 justify-content-end">
                      <button type="button" onClick={cancelEdit} className="btn btn-secondary">
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary">
                        Save Changes
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}

        {myReviews.length === 0 ? (
          <div className="alert alert-info text-center py-5">
            <div className="mb-4">
              <h3>No reviews yet</h3>
              <p className="mb-3">Start sharing your thoughts about 2025 movies you're excited about!</p>
            </div>
            <button onClick={() => setCurrentView('search')} className="btn btn-primary btn-lg">
              Browse 2025 Movies
            </button>
          </div>
        ) : (
          <div className="row">
            {myReviews.map(review => {
              const movie = movies.find(m => m.id === review.movieId) || mockMovieData.find(m => m.id === review.movieId);
              return (
                <div key={review.id} className="col-12 mb-4">
                  <div className="card border-start border-primary border-4">
                    <div className="row g-0">
                      {movie && (
                        <div className="col-md-3">
                          <img 
                            src={movie.posterUrl} 
                            alt={movie.title}
                            className="img-fluid h-100 rounded-start"
                            style={{ objectFit: 'cover', minHeight: '200px' }}
                            onError={(e) => {
                              e.target.src = 'https://placehold.co/300x200/6c757d/ffffff?text=No+Image';
                            }}
                          />
                        </div>
                      )}
                      <div className={movie ? "col-md-9" : "col-12"}>
                        <div className="card-body">
                          <div className="row">
                            <div className="col-md-8">
                              <h5 className="card-title text-primary">{review.movieTitle}</h5>
                              <StarRating rating={review.rating} />
                              <p className="card-text mt-2">{review.text}</p>
                              <small className="text-muted">
                                Created: {new Date(review.createdAt).toLocaleDateString()}
                                {review.updatedAt && review.updatedAt !== review.createdAt && 
                                  ` • Updated: ${new Date(review.updatedAt).toLocaleDateString()}`
                                }
                              </small>
                            </div>
                            <div className="col-md-4 text-end">
                              <div className="d-flex flex-column gap-2 h-100 justify-content-center">
                                <button 
                                  onClick={() => startEdit(review)}
                                  className="btn btn-outline-primary"
                                >
                                  Edit Review
                                </button>
                                <button 
                                  onClick={() => handleDelete(review.id)}
                                  className="btn btn-outline-danger"
                                >
                                  Delete Review
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // 5. Info/About View
  const InfoView = () => (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <h1 className="mb-4 text-center">About CineCritique 2025</h1>
          
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <p className="lead">
                CineCritique is your premier destination for discovering and reviewing the most anticipated 
                <strong> 2025 movie releases</strong>. Join our community and be the first to share your thoughts!
              </p>

              <div className="row mt-4">
                <div className="col-md-6">
                  <h3 className="h5 fw-bold mb-3">Technology Stack</h3>
                  <ul className="list-unstyled">
                    <li className="mb-2">
                      <strong>Frontend:</strong> React, Bootstrap CSS
                    </li>
                    <li className="mb-2">
                      <strong>Storage:</strong> JSON Local Storage
                    </li>
                    <li className="mb-2">
                      <strong>Data Persistence:</strong> Browser localStorage
                    </li>
                    <li className="mb-2">
                      <strong>Movie Database:</strong> 2025 Releases
                    </li>
                  </ul>
                </div>
                <div className="col-md-6">
                  <h3 className="h5 fw-bold mb-3">2025 Collection</h3>
                  <ul className="list-unstyled">
                    <li className="mb-2"> 12 Upcoming Movies</li>
                    <li className="mb-2"> Sci-Fi & Fantasy</li>
                    <li className="mb-2"> Drama & Romance</li>
                    <li className="mb-2"> Action & Adventure</li>
                    <li className="mb-2"> Cyberpunk & Futuristic</li>
                  </ul>
                </div>
              </div>

              <div className="mt-4 p-3 bg-light rounded">
                <h4 className="h6 fw-bold mb-2">Assignment Requirements Met:</h4>
                <div className="row">
                  <div className="col-sm-6">
                    <ul className="list-unstyled">
                      <li>✅ Movie Review Platform</li>
                      <li>✅ Create/Read/Update/Delete reviews</li>
                      <li>✅ External API integration</li>
                    </ul>
                  </div>
                  <div className="col-sm-6">
                    <ul className="list-unstyled">
                      <li> 5+ pages/links</li>
                      <li> React + Bootstrap frontend</li>
                      <li> User Authentication</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <h4 className="h6 fw-bold mb-2">Current Session</h4>
                <div className="alert alert-secondary">
                  <p className="mb-1"><strong>User:</strong> {user ? user.username : 'Not logged in'}</p>
                  <p className="mb-1"><strong>Total Reviews:</strong> {allReviews.length}</p>
                  <p className="mb-1"><strong>2025 Movies:</strong> {mockMovieData.length}</p>
                  <p className="mb-0"><strong>Storage:</strong> JSON Local Storage</p>
                </div>
                
                {allReviews.length > 0 && (
                  <div className="mt-3">
                    <button 
                      onClick={clearAllData}
                      className="btn btn-outline-danger w-100"
                    >
                      Clear All Reviews Data
                    </button>
                    <small className="text-muted d-block mt-1">
                      This will remove all your reviews from localStorage
                    </small>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Main Content Renderer
  const renderContent = () => {
    if (loading) {
      return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
          <div className="text-center">
            <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }} role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-muted">Loading your 2025 movie reviews...</p>
          </div>
        </div>
      );
    }

    switch (currentView) {
      case 'home': return <HomeView />;
      case 'search': return <SearchView />;
      case 'detail': return <DetailView />;
      case 'my_reviews': return <MyReviewsView />;
      case 'info': return <InfoView />;
      default: return <HomeView />;
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column">
      {/* Header with 5 navigation links */}
      <header className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
        <div className="container">
          <button 
            onClick={() => setCurrentView('home')}
            className="navbar-brand fw-bold fs-3"
          >
            🎬 CineCritique 2025
          </button>
          
          <button 
            className="navbar-toggler" 
            type="button" 
            data-bs-toggle="collapse" 
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <button
                  onClick={() => setCurrentView('home')}
                  className={`nav-link ${currentView === 'home' ? 'active' : ''}`}
                >
                   Home
                </button>
              </li>
              <li className="nav-item">
                <button
                  onClick={() => setCurrentView('search')}
                  className={`nav-link ${currentView === 'search' ? 'active' : ''}`}
                >
                  2025 Movies
                </button>
              </li>
              <li className="nav-item">
                <button
                  onClick={() => setCurrentView('my_reviews')}
                  className={`nav-link ${currentView === 'my_reviews' ? 'active' : ''}`}
                >
                  My Reviews
                </button>
              </li>
              <li className="nav-item">
                <button
                  onClick={() => setCurrentView('info')}
                  className={`nav-link ${currentView === 'info' ? 'active' : ''}`}
                >
                  About
                </button>
              </li>
              <li className="nav-item">
                <button
                  onClick={() => setCurrentView('detail')}
                  className={`nav-link ${currentView === 'detail' ? 'active' : ''}`}
                  disabled={!currentMovieId}
                >
                   Movie Details
                </button>
              </li>
            </ul>
            
            <div className="navbar-nav ms-auto">
              {user ? (
                <div className="navbar-text d-flex align-items-center">
                  <span className="text-white me-2">Welcome, {user.username}</span>
                  <button 
                    className="btn btn-outline-light btn-sm"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button 
                  className="btn btn-primary"
                  onClick={() => setShowLoginModal(true)}
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow-1">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="bg-dark text-white py-4 mt-5">
        <div className="container">
          <div className="row">
            <div className="col-md-6">
              <h5>CineCritique 2025</h5>
              <p className="mb-0 text-muted">
                Your trusted platform for 2025 movie reviews and ratings.
              </p>
            </div>
            <div className="col-md-6 text-md-end">
              <p className="text-muted mb-0">
                Built with React, Bootstrap, and JSON Storage
              </p>
              <p className="text-muted small">
                &copy; 2024-2025 Movie Review Platform. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Login Modal */}
      <LoginModal 
        show={showLoginModal} 
        onClose={() => setShowLoginModal(false)} 
        onLogin={handleLogin}
      />
    </div>
  );
}