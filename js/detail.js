// detail.js – Gestion de la page détail d'un événement

document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const eventId = parseInt(params.get('id'));

    if (!eventId) {
        document.getElementById('event-detail').innerHTML = '<p class="no-results">Aucun événement spécifié.</p>';
        return;
    }

    const bannerDiv = document.getElementById('event-banner');
    const titleEl = document.getElementById('event-title');
    const descEl = document.getElementById('event-description');
    const dateEl = document.getElementById('event-date');
    const timeEl = document.getElementById('event-time');
    const locationEl = document.getElementById('event-location');
    const organizerEl = document.getElementById('event-organizer');
    const faculteEl = document.getElementById('event-faculte');
    const placesRestantesEl = document.getElementById('places-restantes');
    const btnInscription = document.getElementById('btn-inscription');
    const inscriptionMessage = document.getElementById('inscription-message');
    const commentsList = document.getElementById('comments-list');
    const shareFacebook = document.getElementById('share-facebook');
    const shareTwitter = document.getElementById('share-twitter');
    const shareLinkedin = document.getElementById('share-linkedin');

    let eventData = null;

    fetch('data/evenements.json')
        .then(res => res.json())
        .then(events => {
            eventData = events.find(e => e.id === eventId);
            if (!eventData) {
                document.getElementById('event-detail').innerHTML = '<p class="no-results">Événement introuvable.</p>';
                return;
            }
            populateEventDetails(eventData);
            setupInscription();
            setupShareLinks(eventData);
        })
        .catch(err => {
            document.getElementById('event-detail').innerHTML = '<p class="no-results">Erreur de chargement.</p>';
        });

    function populateEventDetails(event) {
        bannerDiv.innerHTML = `<img src="${event.image}" alt="${event.titre}" class="banner-img">`;
        titleEl.textContent = event.titre;
        descEl.textContent = event.description;

        const dateObj = new Date(event.date);
        dateEl.textContent = dateObj.toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' });
        timeEl.textContent = event.heure;
        locationEl.textContent = event.lieu;
        organizerEl.textContent = event.organisateur;
        faculteEl.textContent = getFaculteName(event.faculte);
        updatePlaces(event.places_restantes, event.places_total);

        if (event.commentaires && event.commentaires.length > 0) {
            commentsList.innerHTML = event.commentaires.map(comment =>
                `<div class="comment">
                    <p class="comment-author">${comment.auteur}</p>
                    <p class="comment-text">${comment.texte}</p>
                </div>`
            ).join('');
        } else {
            commentsList.innerHTML = '<p>Aucun commentaire pour le moment.</p>';
        }
    }

    function updatePlaces(restantes, total) {
        placesRestantesEl.textContent = restantes > 0 ? `${restantes} / ${total}` : 'Complet';
        placesRestantesEl.style.color = restantes > 0 ? '#2e7d32' : '#d32f2f';
        if (restantes === 0) {
            btnInscription.disabled = true;
            btnInscription.textContent = 'Complet';
            btnInscription.style.opacity = '0.6';
        }
    }

    function setupInscription() {
        btnInscription.addEventListener('click', () => {
            const currentUser = JSON.parse(localStorage.getItem('eduCurrentUser'));
            if (!currentUser) {
                inscriptionMessage.textContent = 'Vous devez être connecté pour vous inscrire.';
                inscriptionMessage.style.color = '#d32f2f';
                return;
            }

            const allInscriptions = JSON.parse(localStorage.getItem('eduInscriptions')) || [];
            const already = allInscriptions.some(ins => ins.userEmail === currentUser.email && ins.eventId == eventData.id);
            if (already) {
                inscriptionMessage.textContent = 'Vous êtes déjà inscrit à cet événement.';
                inscriptionMessage.style.color = '#ff9800';
                return;
            }

            if (eventData.places_restantes <= 0) {
                inscriptionMessage.textContent = 'Désolé, cet événement est complet.';
                inscriptionMessage.style.color = '#d32f2f';
                return;
            }

            const newInscription = {
                userEmail: currentUser.email,
                eventId: eventData.id,
                eventTitle: eventData.titre,
                eventDate: eventData.date,
                eventLocation: eventData.lieu,
                eventDescription: eventData.description
            };
            allInscriptions.push(newInscription);
            localStorage.setItem('eduInscriptions', JSON.stringify(allInscriptions));

            eventData.places_restantes--;
            updatePlaces(eventData.places_restantes, eventData.places_total);
            inscriptionMessage.textContent = 'Inscription réussie !';
            inscriptionMessage.style.color = '#2e7d32';
        });
    }

    function setupShareLinks(event) {
        const url = encodeURIComponent(window.location.href);
        const titre = encodeURIComponent(event.titre);
        shareFacebook.href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
        shareTwitter.href = `https://twitter.com/intent/tweet?text=${titre}&url=${url}`;
        shareLinkedin.href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    }

    function getFaculteName(code) {
        const facultes = {
            'FSG': 'Faculté des Sciences et de Génie',
            'FSS': 'Faculté des Sciences de la Santé',
            'FSHS': 'Faculté des Sciences Humaines et Sociales',
            'FASE': 'Faculté des Arts et des Sciences de l\'Éducation',
            'FSAHAL': 'Faculté des Sciences Agronomiques, Halieutiques et Agroalimentaires',
            'FSTEAT': 'Faculté des Sciences de la Terre, de l\'Environnement et de l\'Aménagement du Territoire'
        };
        return facultes[code] || code;
    }
});