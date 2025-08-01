// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

// TMDB API Configuration
const TMDB_API_KEY = '9ae75704c464725aab7116b7ed84a8bb';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const FALLBACK_IMAGE = 'https://via.placeholder.com/500x750?text=No+Poster';

// Pagination
let currentPage = 1;
let currentSearchQuery = '';

// Mobile menu toggle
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

// Fetch popular movies with pagination
async function fetchPopularMovies(page = 1) {
    try {
        const response = await fetch(
            `${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}` +
            `&page=${page}&include_adult=false` +
            `&with_genres=10751,16,12,14` // Family, Animation, Adventure, Fantasy
        );
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching popular movies:', error);
        return { results: [], total_pages: 0 };
    }
}

// Safe search function (maintains genre restrictions)
async function searchFamilyMovies(query, page = 1) {
    try {
        const response = await fetch(
            `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}` +
            `&query=${encodeURIComponent(query)}` +
            `&page=${page}&include_adult=false` +
            `&with_genres=10751,16,12,14` // Same family-friendly genres
        );
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error searching movies:', error);
        return { results: [], total_pages: 0 };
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
function renderMovies(movies) {
    const moviesContainer = document.getElementById('movies-container');
    moviesContainer.innerHTML = '';
    
    if (movies.length === 0) {
        moviesContainer.innerHTML = `
            <div class="no-results">
                No family-friendly movies found${currentSearchQuery ? ` for "${currentSearchQuery}"` : ''}
            </div>
        `;
        return;
    }

    const fragment = document.createDocumentFragment();
    
    movies.forEach(movie => {
        if (!movie.poster_path) return;
        
        const posterUrl = movie.poster_path
            ? `${TMDB_IMAGE_BASE}${movie.poster_path}`
            : FALLBACK_IMAGE;

        const movieCard = document.createElement('div');
        movieCard.className = 'movie-card';
        movieCard.innerHTML = `
            <div class="movie-poster" style="background-image: url(${posterUrl})">
                <div class="play-icon" data-movie-id="${movie.id}" style="display: none;">
                    <i class="fas fa-play"></i>
                </div>
            </div>
            <h3>${movie.title}</h3>
            <p>${movie.release_date?.split('-')[0] || 'N/A'} · ${movie.vote_average}/10</p>
        `;
        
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
                showTrailerModal(trailer.key);
            } else {
                alert('No trailer available for this movie');
            }
        });
        
        fragment.appendChild(movieCard);
    });
    
    moviesContainer.appendChild(fragment);
}

// Render popular movies with pagination
async function renderPopularMovies(page = 1) {
    currentSearchQuery = '';
    const data = await fetchPopularMovies(page);
    renderMovies(data.results);
    updatePaginationControls(page, data.total_pages);
}

// Render search results
async function renderSearchResults(query, page = 1) {
    currentSearchQuery = query;
    const data = await searchFamilyMovies(query, page);
    renderMovies(data.results);
    updatePaginationControls(page, data.total_pages);
}

// Update pagination buttons
function updatePaginationControls(page, totalPages) {
    document.getElementById('page-number').textContent = page;
    document.getElementById('prev-page').disabled = page <= 1;
    document.getElementById('next-page').disabled = page >= totalPages;
}

// Setup search event listeners
function setupSearch() {
    const searchInput = document.getElementById('movie-search');
    const searchBtn = document.getElementById('search-btn');
    
    const performSearch = () => {
        const query = searchInput.value.trim();
        if (query) {
            currentPage = 1;
            renderSearchResults(query);
        } else {
            // If search is empty, return to popular movies
            currentPage = 1;
            renderPopularMovies(currentPage);
        }
    };
    
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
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
    renderPopularMovies(1);
    setupSearch();
    
    // Pagination event listeners
    document.getElementById('next-page').addEventListener('click', () => {
        currentPage++;
        if (currentSearchQuery) {
            renderSearchResults(currentSearchQuery, currentPage);
        } else {
            renderPopularMovies(currentPage);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    document.getElementById('prev-page').addEventListener('click', () => {
        currentPage--;
        if (currentSearchQuery) {
            renderSearchResults(currentSearchQuery, currentPage);
        } else {
            renderPopularMovies(currentPage);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});