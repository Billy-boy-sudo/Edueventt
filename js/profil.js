// profil.js – Gestion du profil étudiant, des inscriptions et de la photo de profil

document.addEventListener('DOMContentLoaded', () => {
    // ========== RÉFÉRENCES AUX ÉLÉMENTS DU DOM ==========
    const authSection = document.getElementById('auth-section');
    const profileSection = document.getElementById('profile-section');
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const loginEmail = document.getElementById('login-email');
    const loginPassword = document.getElementById('login-password');
    const loginEmailError = document.getElementById('login-email-error');
    const loginPasswordError = document.getElementById('login-password-error');
    const loginGlobalError = document.getElementById('login-global-error');
    const regFullname = document.getElementById('reg-fullname');
    const regEmail = document.getElementById('reg-email');
    const regPassword = document.getElementById('reg-password');
    const regFaculte = document.getElementById('reg-faculte');
    const regProgramme = document.getElementById('reg-programme');
    const regNiveau = document.getElementById('reg-niveau');
    const regAnnee = document.getElementById('reg-annee');
    const regPhotoInput = document.getElementById('reg-photo');
    const regPhotoPreview = document.getElementById('reg-photo-preview');
    const customPhotoBtn = document.getElementById('custom-photo-btn'); // Nouveau bouton personnalisé
    const regFullnameError = document.getElementById('reg-fullname-error');
    const regEmailError = document.getElementById('reg-email-error');
    const regPasswordError = document.getElementById('reg-password-error');
    const registerGlobalError = document.getElementById('register-global-error');
    const profileName = document.getElementById('profile-name');
    const profileFaculte = document.getElementById('profile-faculte');
    const profileProgramme = document.getElementById('profile-programme');
    const profileNiveau = document.getElementById('profile-niveau');
    const profileAnnee = document.getElementById('profile-annee');
    const profilePic = document.getElementById('profile-pic');
    const logoutBtn = document.getElementById('logout-btn');
    const inscriptionsList = document.getElementById('inscriptions-list');
    const emptyMessage = document.getElementById('empty-inscriptions');

    // ========== GESTION DES ONGLETS CONNEXION / INSCRIPTION ==========
    tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        clearErrors();
    });

    tabRegister.addEventListener('click', () => {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
        clearErrors();
    });

    // ========== EFFACER TOUS LES MESSAGES D'ERREUR ==========
    function clearErrors() {
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
        if (loginGlobalError) loginGlobalError.textContent = '';
        if (registerGlobalError) registerGlobalError.textContent = '';
    }

    // ========== VALIDATION DE L'EMAIL ==========
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // ========== VALIDATION DU FORMULAIRE DE CONNEXION ==========
    function validateLoginForm() {
        let valid = true;
        if (!loginEmail.value.trim() || !isValidEmail(loginEmail.value)) {
            loginEmailError.textContent = 'Veuillez entrer un email valide.';
            valid = false;
        } else loginEmailError.textContent = '';
        if (loginPassword.value.length < 6) {
            loginPasswordError.textContent = 'Le mot de passe doit contenir au moins 6 caractères.';
            valid = false;
        } else loginPasswordError.textContent = '';
        return valid;
    }

    // ========== VALIDATION DU FORMULAIRE D'INSCRIPTION ==========
    function validateRegisterForm() {
        let valid = true;
        if (regFullname.value.trim() === '') {
            regFullnameError.textContent = 'Le nom complet est requis.';
            valid = false;
        } else regFullnameError.textContent = '';
        if (!regEmail.value.trim() || !isValidEmail(regEmail.value)) {
            regEmailError.textContent = 'Email invalide.';
            valid = false;
        } else regEmailError.textContent = '';
        if (regPassword.value.length < 6) {
            regPasswordError.textContent = 'Minimum 6 caractères.';
            valid = false;
        } else regPasswordError.textContent = '';
        return valid;
    }

    // ========== GESTION DU BOUTON PHOTO PERSONNALISÉ ET APERÇU ==========
    if (customPhotoBtn && regPhotoInput) {
        // Quand on clique sur le bouton personnalisé, on déclenche l'input file caché
        customPhotoBtn.addEventListener('click', function() {
            regPhotoInput.click(); // Simule un clic sur le vrai input file
        });

        // Mettre à jour le texte du bouton et afficher l'aperçu quand un fichier est choisi
        regPhotoInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                // Change le texte du bouton pour montrer le nom du fichier
                customPhotoBtn.innerHTML = '📷 ' + file.name;
                // Affiche l'aperçu de l'image
                const reader = new FileReader();
                reader.onload = function(e) {
                    regPhotoPreview.src = e.target.result;
                    regPhotoPreview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            } else {
                // Remet le texte par défaut si aucun fichier
                customPhotoBtn.innerHTML = '📷 Choisissez une photo de profil';
                regPhotoPreview.style.display = 'none';
            }
        });
    }

    // ========== SOUMISSION DU FORMULAIRE D'INSCRIPTION ==========
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors();
        if (!validateRegisterForm()) return;

        const users = JSON.parse(localStorage.getItem('eduUsers')) || [];
        if (users.find(user => user.email === regEmail.value.trim())) {
            registerGlobalError.textContent = 'Un compte avec cet email existe déjà.';
            return;
        }

        // Gestion photo
        if (regPhotoInput && regPhotoInput.files && regPhotoInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                creerCompte(e.target.result);
            };
            reader.readAsDataURL(regPhotoInput.files[0]);
        } else {
            creerCompte('images/avatar-placeholder.png');
        }
    });

    // ========== FONCTION QUI CRÉE LE COMPTE AVEC LA PHOTO FOURNIE ==========
    function creerCompte(photo) {
        const users = JSON.parse(localStorage.getItem('eduUsers')) || [];
        const newUser = {
            fullname: regFullname.value.trim(),
            email: regEmail.value.trim(),
            password: regPassword.value,
            faculte: regFaculte.value,
            programme: regProgramme.value.trim(),
            niveau: regNiveau.value,
            annee: regAnnee.value.trim(),
            photo: photo
        };
        users.push(newUser);
        localStorage.setItem('eduUsers', JSON.stringify(users));
        localStorage.setItem('eduCurrentUser', JSON.stringify(newUser));
        displayProfile(newUser);
    }

    // ========== SOUMISSION DU FORMULAIRE DE CONNEXION ==========
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors();
        if (!validateLoginForm()) return;

        const users = JSON.parse(localStorage.getItem('eduUsers')) || [];
        const user = users.find(u => u.email === loginEmail.value.trim() && u.password === loginPassword.value);
        if (!user) {
            loginGlobalError.textContent = 'Email ou mot de passe incorrect.';
            return;
        }
        localStorage.setItem('eduCurrentUser', JSON.stringify(user));
        displayProfile(user);
    });

    // ========== AFFICHAGE DU PROFIL ==========
    function displayProfile(user) {
        authSection.style.display = 'none';
        profileSection.style.display = 'block';
        profileName.textContent = user.fullname;
        profileFaculte.textContent = `Faculté : ${getFaculteName(user.faculte)}`;
        profileProgramme.textContent = `Programme : ${user.programme}`;
        profileNiveau.textContent = `Niveau : ${user.niveau}`;
        profileAnnee.textContent = `Année académique : ${user.annee}`;
        profilePic.src = user.photo || 'images/avatar-placeholder.png';
        loadInscriptions();
    }

    // ========== NOM COMPLET DE LA FACULTÉ À PARTIR DU CODE ==========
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

    // ========== CHARGEMENT DES INSCRIPTIONS ==========
    function loadInscriptions() {
        const currentUser = JSON.parse(localStorage.getItem('eduCurrentUser'));
        if (!currentUser) return;
        const allInscriptions = JSON.parse(localStorage.getItem('eduInscriptions')) || [];
        const myInscriptions = allInscriptions.filter(ins => ins.userEmail === currentUser.email);
        inscriptionsList.innerHTML = '';
        if (myInscriptions.length === 0) {
            emptyMessage.style.display = 'block';
            return;
        }
        emptyMessage.style.display = 'none';
        myInscriptions.forEach(ins => {
            const card = document.createElement('div');
            card.className = 'inscription-card';
            card.innerHTML = `
                <div class="inscription-details">
                    <h4>${ins.eventTitle}</h4>
                    <p><strong>Date :</strong> ${ins.eventDate}</p>
                    <p><strong>Lieu :</strong> ${ins.eventLocation}</p>
                    <p class="description">${ins.eventDescription}</p>
                </div>
                <button class="btn-cancel" data-id="${ins.eventId}">Annuler</button>
            `;
            inscriptionsList.appendChild(card);
        });
        document.querySelectorAll('.btn-cancel').forEach(btn => {
            btn.addEventListener('click', cancelInscription);
        });
    }

    // ========== ANNULATION D'UNE INSCRIPTION ==========
    function cancelInscription(e) {
        const eventId = e.target.getAttribute('data-id');
        const currentUser = JSON.parse(localStorage.getItem('eduCurrentUser'));
        if (!currentUser) return;
        let allInscriptions = JSON.parse(localStorage.getItem('eduInscriptions')) || [];
        allInscriptions = allInscriptions.filter(ins => !(ins.userEmail === currentUser.email && ins.eventId == eventId));
        localStorage.setItem('eduInscriptions', JSON.stringify(allInscriptions));
        loadInscriptions();
    }

    // ========== DÉCONNEXION ==========
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('eduCurrentUser');
        profileSection.style.display = 'none';
        authSection.style.display = 'block';
        loginForm.reset();
        registerForm.reset();
        // Réinitialiser aussi le bouton photo
        if (customPhotoBtn) {
            customPhotoBtn.innerHTML = '📷 Choisissez une photo de profil';
        }
        if (regPhotoPreview) {
            regPhotoPreview.style.display = 'none';
        }
        clearErrors();
    });

    // ========== VÉRIFICATION AU CHARGEMENT DE LA PAGE ==========
    const savedUser = JSON.parse(localStorage.getItem('eduCurrentUser'));
    if (savedUser) {
        displayProfile(savedUser);
    } else {
        authSection.style.display = 'block';
        profileSection.style.display = 'none';
    }
});