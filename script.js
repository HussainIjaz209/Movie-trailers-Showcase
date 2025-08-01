// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

// TMDB API Configuration
const TMDB_API_KEY = '9ae75704c464725aab7116b7ed84a8bb';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    hamburger.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        hamburger.classList.remove('active');
    });
});

// Navbar background change on scroll
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.background = 'rgba(20, 20, 20, 0.9)';
        navbar.style.padding = '10px 0';
    } else {
        navbar.style.background = 'var(--dark-color)';
        navbar.style.padding = '15px 0';
    }
});

// Fetch popular movies
async function fetchPopularMovies() {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error('Error fetching popular movies:', error);
        return [];
    }
}

// Fetch movie details by ID
async function fetchMovieDetails(movieId) {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching movie details:', error);
        return null;
    }
}

// Fetch movie videos (trailers) by ID
async function fetchMovieVideos(movieId) {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}/videos?api_key=${TMDB_API_KEY}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error('Error fetching movie videos:', error);
        return [];
    }
}

// Render movies to the DOM
async function renderPopularMovies() {
    const movies = await fetchPopularMovies();
    const moviesContainer = document.getElementById('movies-container');
    
    // Clear existing content
    moviesContainer.innerHTML = '';
    
    // Limit to 5 movies for your "Top Picks" section
    const topMovies = movies.slice(0, 8);
    
    topMovies.forEach(async (movie) => {
        const movieCard = document.createElement('div');
        movieCard.className = 'movie-card';
        movieCard.innerHTML = `
            <div class="movie-poster" style="background-image: url(${TMDB_IMAGE_BASE}${movie.poster_path})">
                <div class="play-icon" data-movie-id="${movie.id}" style="display: none;">
                    <i class="fas fa-play"></i>
                </div>
            </div>
            <h3>${movie.title}</h3>
            <p>${movie.release_date.split('-')[0]} · ${movie.vote_average}/10</p>
        `;
        
        moviesContainer.appendChild(movieCard);
        
        // Add hover effect for play button
        const poster = movieCard.querySelector('.movie-poster');
        const playIcon = movieCard.querySelector('.play-icon');
        
        poster.addEventListener('mouseenter', () => {
            playIcon.style.display = 'flex';
        });
        
        poster.addEventListener('mouseleave', () => {
            playIcon.style.display = 'none';
        });
        
        // Add click handler for trailer
        playIcon.addEventListener('click', async () => {
            const videos = await fetchMovieVideos(movie.id);
            const trailer = videos.find(v => v.type === 'Trailer' && v.site === 'YouTube');
            
            if (trailer) {
                // Create modal with trailer
                showTrailerModal(trailer.key);
            } else {
                alert('No trailer available for this movie');
            }
        });
    });
}

// Show trailer in modal
function showTrailerModal(youtubeKey) {
    const modal = document.createElement('div');
    modal.className = 'trailer-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal">&times;</span>
            <iframe width="560" height="315" 
                src="https://www.youtube.com/embed/${youtubeKey}?autoplay=1" 
                frameborder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowfullscreen>
            </iframe>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal handlers
    modal.querySelector('.close-modal').addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    renderPopularMovies();
});