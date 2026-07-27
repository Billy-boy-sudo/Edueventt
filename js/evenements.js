// evenements.js – Gestion de la liste des événements

document.addEventListener('DOMContentLoaded', () => {
    const eventsContainer = document.getElementById('events-container');
    const loadMoreBtn = document.getElementById('load-more-btn');
    const loadMoreContainer = document.getElementById('load-more-container');
    const searchInput = document.getElementById('search-input');
    const filterCategory = document.getElementById('filter-category');
    const filterDate = document.getElementById('filter-date');
    const gridViewBtn = document.getElementById('grid-view-btn');
    const listViewBtn = document.getElementById('list-view-btn');
    const noResultsMsg = document.getElementById('no-results-message');

    let allEvents = [];
    let filteredEvents = [];
    let displayedCount = 0;
    const EVENTS_PER_PAGE = 6;
    let currentView = 'grid';

    // Chargement des événements
    fetch('data/evenements.json')
        .then(response => response.json())
        .then(data => {
            allEvents = data;
            applyFilters();
        })
        .catch(error => {
            eventsContainer.innerHTML = '<p class="no-results">Impossible de charger les événements.</p>';
            loadMoreContainer.style.display = 'none';
        });

    function getDateOnly(dateString) {
        const date = new Date(dateString);
        date.setHours(0, 0, 0, 0);
        return date;
    }

    function applyFilters() {
        const category = filterCategory.value;
        const dateFilter = filterDate.value;
        const searchTerm = searchInput.value.trim().toLowerCase();

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const startOfWeek = new Date(today);
        const dayOfWeek = today.getDay();
        const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        startOfWeek.setDate(today.getDate() - diffToMonday);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        filteredEvents = allEvents.filter(event => {
            if (category !== 'all' && event.categorie !== category) return false;
            if (dateFilter !== 'all') {
                const eventDate = getDateOnly(event.date);
                if (dateFilter === 'today' && eventDate.getTime() !== today.getTime()) return false;
                if (dateFilter === 'week' && (eventDate < startOfWeek || eventDate > endOfWeek)) return false;
                if (dateFilter === 'month' && (eventDate < startOfMonth || eventDate > endOfMonth)) return false;
            }
            if (searchTerm !== '') {
                const searchString = `${event.titre} ${event.description} ${event.lieu} ${event.categorie}`.toLowerCase();
                if (!searchString.includes(searchTerm)) return false;
            }
            return true;
        });

        displayedCount = 0;
        eventsContainer.innerHTML = '';
        if (currentView === 'list') {
            eventsContainer.classList.add('list-view');
        } else {
            eventsContainer.classList.remove('list-view');
        }
        loadMoreEvents();

        if (filteredEvents.length === 0) {
            noResultsMsg.style.display = 'block';
            loadMoreContainer.style.display = 'none';
        } else {
            noResultsMsg.style.display = 'none';
            loadMoreContainer.style.display = displayedCount < filteredEvents.length ? 'block' : 'none';
        }
    }

    function loadMoreEvents() {
        const nextEvents = filteredEvents.slice(displayedCount, displayedCount + EVENTS_PER_PAGE);
        nextEvents.forEach(event => {
            const card = createEventCard(event);
            eventsContainer.appendChild(card);
        });
        displayedCount += nextEvents.length;
        if (displayedCount >= filteredEvents.length) {
            loadMoreContainer.style.display = 'none';
        }
    }

    function createEventCard(event) {
        const article = document.createElement('article');
        article.className = 'event-card';
        article.innerHTML = `
            <img src="${event.image}" alt="${event.titre}">
            <div class="event-card-body">
                <span class="event-category">${event.categorie}</span>
                <h3>${event.titre}</h3>
                <p class="event-date">${formatDate(event.date)} | ${event.heure}</p>
                <p class="event-lieu">${event.lieu}</p>
                <a href="detail.html?id=${event.id}" class="btn btn-outline">Voir détails</a>
            </div>
        `;
        return article;
    }

    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('fr-FR', options);
    }

    gridViewBtn.addEventListener('click', () => {
        currentView = 'grid';
        eventsContainer.classList.remove('list-view');
        gridViewBtn.classList.add('active');
        listViewBtn.classList.remove('active');
    });

    listViewBtn.addEventListener('click', () => {
        currentView = 'list';
        eventsContainer.classList.add('list-view');
        listViewBtn.classList.add('active');
        gridViewBtn.classList.remove('active');
    });

    searchInput.addEventListener('input', applyFilters);
    filterCategory.addEventListener('change', applyFilters);
    filterDate.addEventListener('change', applyFilters);
    loadMoreBtn.addEventListener('click', loadMoreEvents);
});