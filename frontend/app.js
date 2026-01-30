// Initialize local storage with empty arrays if they don't exist (fallback)
if (!localStorage.getItem('incidents')) {
    localStorage.setItem('incidents', JSON.stringify([]));
}
if (!localStorage.getItem('helpRequests')) {
    localStorage.setItem('helpRequests', JSON.stringify([]));
}
if (!localStorage.getItem('volunteers')) {
    localStorage.setItem('volunteers', JSON.stringify([]));
}
if (!localStorage.getItem('resources')) {
    localStorage.setItem('resources', JSON.stringify([]));
}
if (!localStorage.getItem('messages')) {
    localStorage.setItem('messages', JSON.stringify([]));
}

// ==================== MOBILE MENU ====================

function toggleMobileMenu() {
    const nav = document.getElementById('main-nav');
    const btn = document.querySelector('.mobile-menu-btn');
    
    if (nav && btn) {
        nav.classList.toggle('active');
        btn.classList.toggle('active');
    }
}

function closeMobileMenu() {
    const nav = document.getElementById('main-nav');
    const btn = document.querySelector('.mobile-menu-btn');
    
    if (nav && btn) {
        nav.classList.remove('active');
        btn.classList.remove('active');
    }
}

// Close menu when clicking outside
document.addEventListener('click', function(e) {
    const nav = document.getElementById('main-nav');
    const btn = document.querySelector('.mobile-menu-btn');
    
    if (nav && btn && nav.classList.contains('active')) {
        if (!nav.contains(e.target) && !btn.contains(e.target)) {
            closeMobileMenu();
        }
    }
});

// Check if Firebase is available
function isFirebaseReady() {
    return window.firebaseApp && typeof window.firebaseApp.getIncidents === 'function';
}

// ==================== FIREBASE DATA HELPERS ====================

// Get incidents (Firebase or localStorage)
async function getIncidentsData() {
    if (isFirebaseReady()) {
        try {
            return await window.firebaseApp.getIncidents();
        } catch (e) {
            console.warn('Firebase getIncidents failed, using localStorage:', e);
        }
    }
    return JSON.parse(localStorage.getItem('incidents') || '[]');
}

// Add incident (Firebase or localStorage)
async function addIncidentData(incidentData) {
    if (isFirebaseReady()) {
        try {
            const result = await window.firebaseApp.addIncident(incidentData);
            if (result.success) {
                showNotification('Incident reported successfully!', 'success');
                return result;
            }
        } catch (e) {
            console.warn('Firebase addIncident failed, using localStorage:', e);
        }
    }
    
    // Fallback to localStorage
    const incidents = JSON.parse(localStorage.getItem('incidents') || '[]');
    incidentData.id = Date.now();
    incidents.push(incidentData);
    localStorage.setItem('incidents', JSON.stringify(incidents));
    showNotification('Incident reported successfully!', 'success');
    return { success: true, id: incidentData.id };
}

// Get help requests (Firebase or localStorage)
async function getHelpRequestsData() {
    if (isFirebaseReady()) {
        try {
            return await window.firebaseApp.getHelpRequests();
        } catch (e) {
            console.warn('Firebase getHelpRequests failed, using localStorage:', e);
        }
    }
    return JSON.parse(localStorage.getItem('helpRequests') || '[]');
}

// Add help request (Firebase or localStorage)
async function addHelpRequestData(requestData) {
    if (isFirebaseReady()) {
        try {
            const result = await window.firebaseApp.addHelpRequest(requestData);
            if (result.success) {
                showNotification('Help request submitted!', 'success');
                return result;
            }
        } catch (e) {
            console.warn('Firebase addHelpRequest failed, using localStorage:', e);
        }
    }
    
    // Fallback to localStorage
    const helpRequests = JSON.parse(localStorage.getItem('helpRequests') || '[]');
    requestData.id = Date.now();
    helpRequests.push(requestData);
    localStorage.setItem('helpRequests', JSON.stringify(helpRequests));
    showNotification('Help request submitted!', 'success');
    return { success: true, id: requestData.id };
}

// Get volunteers (Firebase or localStorage)
async function getVolunteersData() {
    if (isFirebaseReady()) {
        try {
            return await window.firebaseApp.getVolunteers();
        } catch (e) {
            console.warn('Firebase getVolunteers failed, using localStorage:', e);
        }
    }
    return JSON.parse(localStorage.getItem('volunteers') || '[]');
}

// Add volunteer (Firebase or localStorage)
async function addVolunteerData(volunteerData) {
    if (isFirebaseReady()) {
        try {
            const result = await window.firebaseApp.addVolunteer(volunteerData);
            if (result.success) {
                showNotification('Volunteer registered!', 'success');
                return result;
            }
        } catch (e) {
            console.warn('Firebase addVolunteer failed, using localStorage:', e);
        }
    }
    
    // Fallback to localStorage
    const volunteers = JSON.parse(localStorage.getItem('volunteers') || '[]');
    volunteerData.id = Date.now();
    volunteers.push(volunteerData);
    localStorage.setItem('volunteers', JSON.stringify(volunteers));
    showNotification('Volunteer registered!', 'success');
    return { success: true, id: volunteerData.id };
}

// Notification System
function showNotification(message, type = 'success', duration = 3000) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.animation = 'slideIn 0.3s ease-in-out';
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in-out';
        setTimeout(() => notification.remove(), 300);
    }, duration);
}

// Function to show different sections
function showSection(sectionId) {
    const user = getCurrentUser();
    const role = user ? user.role : null;
    
    // Define role-based access
    // Citizen: dashboard, alerts, disaster-guide, weather, map, request-help, emergency-contacts
    // Volunteer: all citizen + volunteer, resources, messages
    // Coordinator: all volunteer + report-incident, statistics
    // Admin: everything + admin
    
    const citizenSections = ['dashboard', 'alerts', 'disaster-guide', 'weather', 'map', 'request-help', 'emergency-contacts', 'login', 'register'];
    const volunteerSections = [...citizenSections, 'volunteer', 'resources', 'messages'];
    const coordinatorSections = [...volunteerSections, 'report-incident', 'statistics'];
    const adminSections = [...coordinatorSections, 'admin'];
    
    // Public sections (no login required)
    const publicSections = ['login', 'register', 'disaster-guide', 'weather', 'alerts', 'emergency-contacts'];
    
    // Check if login required
    if (!publicSections.includes(sectionId) && !isAuthenticated()) {
        showNotification('Please login first', 'error');
        showSection('login');
        return;
    }
    
    // Check role-based access
    if (isAuthenticated()) {
        let allowedSections = citizenSections;
        if (role === 'volunteer') allowedSections = volunteerSections;
        if (role === 'coordinator') allowedSections = coordinatorSections;
        if (role === 'admin') allowedSections = adminSections;
        
        if (!allowedSections.includes(sectionId)) {
            showNotification('You do not have access to this section', 'error');
            showSection('dashboard');
            return;
        }
    }
    
    document.querySelectorAll('section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    
    // Update UI based on authentication
    updateAuthUI();
    updateNavVisibility();
    
    if (sectionId === 'dashboard') updateDashboard();
    if (sectionId === 'statistics') generateStatistics();
    if (sectionId === 'admin') updateAdminDashboard();
}

// Function to update dashboard statistics
async function updateDashboard() {
    try {
        const incidents = await getIncidentsData();
        const helpRequests = await getHelpRequestsData();
        const volunteers = await getVolunteersData();

        document.getElementById('active-incidents').textContent = incidents.length;
        document.getElementById('help-requests').textContent = helpRequests.length;
        document.getElementById('available-volunteers').textContent = volunteers.length;

        // Update incidents list
        const incidentsContainer = document.getElementById('incidents-container');
        incidentsContainer.innerHTML = '';
        
        if (incidents.length === 0) {
            incidentsContainer.innerHTML = '<p class="no-data">No incidents reported yet</p>';
        } else {
            incidents.forEach(incident => {
                const incidentCard = document.createElement('div');
                incidentCard.className = 'incident-card';
                const timestamp = incident.createdAt?.toDate ? incident.createdAt.toDate() : new Date(incident.timestamp || incident.date);
                incidentCard.innerHTML = `
                    <h4>${incident.title || 'Untitled'}</h4>
                    <p><strong>Type:</strong> ${incident.type || 'General'}</p>
                    <p><strong>Location:</strong> ${incident.location || 'Unknown'}</p>
                    <p>${incident.description || ''}</p>
                    <small>Reported: ${timestamp.toLocaleString()}</small>
                    ${incident.source === 'Chatbot' ? '<span class="badge badge-info">Via Chatbot</span>' : ''}
                `;
                incidentsContainer.appendChild(incidentCard);
            });
        }
    } catch (error) {
        console.error('Error updating dashboard:', error);
    }
}

// Handle incident form submission
document.getElementById('incident-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const newIncident = {
        title: document.getElementById('incident-title').value,
        description: document.getElementById('incident-description').value,
        location: document.getElementById('incident-location').value,
        type: document.getElementById('incident-type').value,
        timestamp: new Date().toISOString(),
        status: 'Active',
        source: 'Web Form'
    };

    await addIncidentData(newIncident);
    
    this.reset();
    showSection('dashboard');
});

// Handle help request form submission
document.getElementById('help-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const newRequest = {
        title: document.getElementById('help-title').value,
        description: document.getElementById('help-description').value,
        location: document.getElementById('help-location').value,
        type: document.getElementById('help-type').value,
        timestamp: new Date().toISOString(),
        status: 'Pending',
        source: 'Web Form'
    };

    await addHelpRequestData(newRequest);
    
    this.reset();
    showSection('dashboard');
});

// Handle volunteer form submission
document.getElementById('volunteer-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const newVolunteer = {
        name: document.getElementById('volunteer-name').value,
        email: document.getElementById('volunteer-email').value,
        phone: document.getElementById('volunteer-phone').value,
        skills: Array.from(document.getElementById('volunteer-skills').selectedOptions).map(option => option.value),
        timestamp: new Date().toISOString(),
        status: 'Available',
        source: 'Web Form'
    };

    await addVolunteerData(newVolunteer);
    
    this.reset();
    showSection('dashboard');
});

// Initialize map
let map;
function initMap() {
    // Initialize the map using your preferred mapping service (e.g., Leaflet, Google Maps)
    map = L.map('map-container').setView([0, 0], 2);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    
    // Get user's location and center map
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
            map.setView([position.coords.latitude, position.coords.longitude], 10);
            updateLocationBasedAlerts(position);
        });
    }
}

// Weather API configuration
const WEATHER_API_KEY = '9d48502382d243af94b75225250802';
const WEATHER_API_BASE_URL = 'https://api.weatherapi.com/v1';

// Weather and Environmental Data
async function fetchWeatherData() {
    try {
        // Show loading state
        document.getElementById('weather-data').innerHTML = '<p>Loading weather data...</p>';
        document.getElementById('uv-index').textContent = 'Loading...';
        document.getElementById('humidity').textContent = 'Loading...';
        document.getElementById('wind-speed').textContent = 'Loading...';
        document.getElementById('aqi').textContent = 'Loading...';

        // Get user's location
        const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                timeout: 10000,
                maximumAge: 0
            });
        });

        const { latitude, longitude } = position.coords;
        
        console.log('Fetching weather for:', latitude, longitude); // Debug log

        // Fetch current weather data
        const response = await fetch(
            `${WEATHER_API_BASE_URL}/current.json?key=${WEATHER_API_KEY}&q=${latitude},${longitude}&aqi=yes`
        );
        
        if (!response.ok) {
            const errorData = await response.json();
            console.error('Weather API Error:', errorData); // Debug log
            throw new Error(`Weather data fetch failed: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('Weather data received:', data); // Debug log
        
        return {
            temp: data.current.temp_c,
            condition: data.current.condition.text,
            uvIndex: data.current.uv,
            humidity: data.current.humidity,
            windSpeed: data.current.wind_kph,
            aqi: data.current.air_quality?.['us-epa-index'] || 'N/A'
        };
    } catch (error) {
        console.error('Error in fetchWeatherData:', error);
        throw error;
    }
}

async function updateWeatherData() {
    try {
        const weatherData = await fetchWeatherData();
        
        // Update weather display
        document.getElementById('weather-data').innerHTML = `
            <div class="weather-info">
                <h4>Temperature: ${weatherData.temp}°C</h4>
                <p>Condition: ${weatherData.condition}</p>
            </div>
        `;
        
        // Update environmental indicators
        document.getElementById('uv-index').textContent = weatherData.uvIndex;
        document.getElementById('humidity').textContent = `${weatherData.humidity}%`;
        document.getElementById('wind-speed').textContent = `${weatherData.windSpeed} km/h`;
        document.getElementById('aqi').textContent = getAQIDescription(weatherData.aqi);
    } catch (error) {
        document.getElementById('weather-data').innerHTML = '<p class="error">Unable to fetch weather data</p>';
        console.error('Error updating weather data:', error);
    }
}

// Helper function to convert AQI number to description
function getAQIDescription(aqiValue) {
    const aqiDescriptions = {
        1: 'Good',
        2: 'Moderate',
        3: 'Unhealthy for Sensitive',
        4: 'Unhealthy',
        5: 'Very Unhealthy',
        6: 'Hazardous'
    };
    return aqiDescriptions[aqiValue] || 'Unknown';
}

// Disaster Guide
const disasterGuides = {
    earthquake: {
        dos: [
            "Drop, Cover, and Hold On",
            "Stay away from windows",
            "If outdoors, move to open area"
        ],
        donts: [
            "Don't use elevators",
            "Don't run outside",
            "Don't use matches/lighters"
        ]
    }
    // Add other disaster types...
};

function showGuide(disasterType) {
    const guide = disasterGuides[disasterType];
    document.getElementById('guide-content').innerHTML = `
        <h3>${disasterType.charAt(0).toUpperCase() + disasterType.slice(1)} Safety Guide</h3>
        <div class="guide-section">
            <h4>Do's:</h4>
            <ul>${guide.dos.map(item => `<li>${item}</li>`).join('')}</ul>
        </div>
        <div class="guide-section">
            <h4>Don'ts:</h4>
            <ul>${guide.donts.map(item => `<li>${item}</li>`).join('')}</ul>
        </div>
    `;
}

// SOS Function
function triggerSOS() {
    if (confirm('Do you want to make an emergency call?')) {
        // Replace with your emergency number
        window.location.href = 'tel:101';
    }
}

// Share Alerts
function shareAlert() {
    if (navigator.share) {
        navigator.share({
            title: 'Disaster Alert',
            text: 'Current disaster alerts in your area',
            url: window.location.href
        });
    } else {
        alert('Sharing is not supported on this browser');
    }
}

// Update location-based alerts
function updateLocationBasedAlerts(position) {
    // Implement logic to fetch and display alerts based on location
    const alertsList = document.getElementById('alerts-list');
    // Example alert
    alertsList.innerHTML += `
        <div class="alert-card alert-severe">
            <h4>Severe Weather Warning</h4>
            <p>Heavy rainfall expected in your area</p>
            <small>Updated: ${new Date().toLocaleString()}</small>
        </div>
    `;
}

// Export Data Function
function exportData(format = 'json') {
    const incidents = JSON.parse(localStorage.getItem('incidents'));
    const helpRequests = JSON.parse(localStorage.getItem('helpRequests'));
    const volunteers = JSON.parse(localStorage.getItem('volunteers'));
    
    const allData = {
        incidents,
        helpRequests,
        volunteers,
        exportDate: new Date().toLocaleString()
    };
    
    let content, filename, type;
    
    if (format === 'json') {
        content = JSON.stringify(allData, null, 2);
        filename = `disaster-relief-data-${Date.now()}.json`;
        type = 'application/json';
    } else if (format === 'csv') {
        content = convertToCSV(allData);
        filename = `disaster-relief-data-${Date.now()}.csv`;
        type = 'text/csv';
    }
    
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification(`Data exported as ${format.toUpperCase()}`, 'success');
}

function convertToCSV(data) {
    let csv = 'Type,Title,Description,Location,Date\n';
    
    data.incidents.forEach(incident => {
        csv += `Incident,"${incident.title}","${incident.description}","${incident.location}","${incident.timestamp}"\n`;
    });
    
    data.helpRequests.forEach(request => {
        csv += `Help Request,"${request.title}","${request.description}","${request.location}","${request.timestamp}"\n`;
    });
    
    return csv;
}

// Search Functionality
function searchIncidents() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const incidents = JSON.parse(localStorage.getItem('incidents'));
    
    const filtered = incidents.filter(incident =>
        incident.title.toLowerCase().includes(query) ||
        incident.location.toLowerCase().includes(query) ||
        incident.type.toLowerCase().includes(query)
    );
    
    const incidentsContainer = document.getElementById('incidents-container');
    incidentsContainer.innerHTML = '';
    
    if (filtered.length === 0) {
        incidentsContainer.innerHTML = '<p>No incidents found</p>';
        return;
    }
    
    filtered.forEach(incident => {
        const incidentCard = document.createElement('div');
        incidentCard.className = 'incident-card';
        incidentCard.innerHTML = `
            <h4>${incident.title}</h4>
            <p><strong>Type:</strong> ${incident.type}</p>
            <p><strong>Location:</strong> ${incident.location}</p>
            <p>${incident.description}</p>
            <small>Reported: ${new Date(incident.timestamp).toLocaleString()}</small>
            <button onclick="deleteIncident('${incident.timestamp}')" class="delete-btn">Delete</button>
        `;
        incidentsContainer.appendChild(incidentCard);
    });
}

// Delete Incident
function deleteIncident(timestamp) {
    if (confirm('Are you sure you want to delete this incident?')) {
        let incidents = JSON.parse(localStorage.getItem('incidents'));
        incidents = incidents.filter(i => i.timestamp !== timestamp);
        localStorage.setItem('incidents', JSON.stringify(incidents));
        updateDashboard();
        showNotification('Incident deleted', 'success');
    }
}

// Resource Management
function addResource() {
    const resourceForm = document.getElementById('resource-form');
    if (!resourceForm) return;
    
    const resourceName = document.getElementById('resource-name')?.value;
    const resourceQuantity = document.getElementById('resource-quantity')?.value;
    const resourceLocation = document.getElementById('resource-location')?.value;
    
    if (!resourceName || !resourceQuantity || !resourceLocation) {
        showNotification('Please fill all fields', 'error');
        return;
    }
    
    const resources = JSON.parse(localStorage.getItem('resources'));
    resources.push({
        id: Date.now(),
        name: resourceName,
        quantity: resourceQuantity,
        location: resourceLocation,
        timestamp: new Date().toISOString()
    });
    
    localStorage.setItem('resources', JSON.stringify(resources));
    showNotification('Resource added successfully', 'success');
    displayResources();
    resourceForm.reset();
}

function displayResources() {
    const resources = JSON.parse(localStorage.getItem('resources'));
    const resourcesContainer = document.getElementById('resources-list');
    
    if (!resourcesContainer) return;
    
    resourcesContainer.innerHTML = '';
    
    if (resources.length === 0) {
        resourcesContainer.innerHTML = '<p>No resources added yet</p>';
        return;
    }
    
    resources.forEach(resource => {
        const card = document.createElement('div');
        card.className = 'resource-card';
        card.innerHTML = `
            <h4>${resource.name}</h4>
            <p><strong>Quantity:</strong> ${resource.quantity}</p>
            <p><strong>Location:</strong> ${resource.location}</p>
            <small>Added: ${new Date(resource.timestamp).toLocaleString()}</small>
            <button onclick="deleteResource(${resource.id})" class="delete-btn">Remove</button>
        `;
        resourcesContainer.appendChild(card);
    });
}

function deleteResource(id) {
    let resources = JSON.parse(localStorage.getItem('resources'));
    resources = resources.filter(r => r.id !== id);
    localStorage.setItem('resources', JSON.stringify(resources));
    displayResources();
    showNotification('Resource removed', 'success');
}

// Messaging System
function sendMessage() {
    const messageInput = document.getElementById('message-input');
    const senderName = document.getElementById('sender-name');
    
    if (!messageInput || !messageInput.value.trim()) {
        showNotification('Message cannot be empty', 'error');
        return;
    }
    
    const messages = JSON.parse(localStorage.getItem('messages'));
    messages.push({
        id: Date.now(),
        sender: senderName?.value || 'Anonymous',
        text: messageInput.value,
        timestamp: new Date().toISOString()
    });
    
    localStorage.setItem('messages', JSON.stringify(messages));
    showNotification('Message sent', 'success');
    messageInput.value = '';
    displayMessages();
}

function displayMessages() {
    const messages = JSON.parse(localStorage.getItem('messages'));
    const messagesContainer = document.getElementById('messages-list');
    
    if (!messagesContainer) return;
    
    messagesContainer.innerHTML = '';
    
    messages.slice().reverse().forEach(message => {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message-card';
        msgDiv.innerHTML = `
            <strong>${message.sender}</strong>
            <p>${message.text}</p>
            <small>${new Date(message.timestamp).toLocaleString()}</small>
        `;
        messagesContainer.appendChild(msgDiv);
    });
}

// Statistics Dashboard
function generateStatistics() {
    const incidents = JSON.parse(localStorage.getItem('incidents'));
    const helpRequests = JSON.parse(localStorage.getItem('helpRequests'));
    const volunteers = JSON.parse(localStorage.getItem('volunteers'));
    
    const stats = {
        totalIncidents: incidents.length,
        incidentsByType: {},
        helpRequestsByType: {},
        totalVolunteers: volunteers.length,
        volunteersBySkill: {}
    };
    
    incidents.forEach(i => {
        stats.incidentsByType[i.type] = (stats.incidentsByType[i.type] || 0) + 1;
    });
    
    helpRequests.forEach(h => {
        stats.helpRequestsByType[h.type] = (stats.helpRequestsByType[h.type] || 0) + 1;
    });
    
    volunteers.forEach(v => {
        v.skills.forEach(skill => {
            stats.volunteersBySkill[skill] = (stats.volunteersBySkill[skill] || 0) + 1;
        });
    });
    
    displayStatistics(stats);
}

function displayStatistics(stats) {
    const statsContainer = document.getElementById('statistics-content');
    if (!statsContainer) return;
    
    let html = `
        <div class="statistics-grid">
            <div class="stat-item">
                <h4>Total Incidents</h4>
                <p class="stat-number">${stats.totalIncidents}</p>
            </div>
            <div class="stat-item">
                <h4>Total Volunteers</h4>
                <p class="stat-number">${stats.totalVolunteers}</p>
            </div>
    `;
    
    if (Object.keys(stats.incidentsByType).length > 0) {
        html += '<div class="stat-item"><h4>Incidents by Type</h4><ul>';
        Object.entries(stats.incidentsByType).forEach(([type, count]) => {
            html += `<li>${type}: ${count}</li>`;
        });
        html += '</ul></div>';
    }
    
    if (Object.keys(stats.volunteersBySkill).length > 0) {
        html += '<div class="stat-item"><h4>Volunteers by Skill</h4><ul>';
        Object.entries(stats.volunteersBySkill).forEach(([skill, count]) => {
            html += `<li>${skill}: ${count}</li>`;
        });
        html += '</ul></div>';
    }
    
    html += '</div>';
    statsContainer.innerHTML = html;
}

// Emergency Contacts
const emergencyContacts = [
    { name: 'Emergency Services', number: '911', icon: '🚨' },
    { name: 'Police', number: '101', icon: '👮' },
    { name: 'Fire Department', number: '101', icon: '🔥' },
    { name: 'Medical Emergency', number: '102', icon: '🏥' },
    { name: 'Disaster Management', number: '1070', icon: '⚠️' }
];

function displayEmergencyContacts() {
    const contactsContainer = document.getElementById('emergency-contacts-list');
    if (!contactsContainer) return;
    
    contactsContainer.innerHTML = '';
    emergencyContacts.forEach(contact => {
        const contactCard = document.createElement('div');
        contactCard.className = 'contact-card';
        contactCard.innerHTML = `
            <div class="contact-icon">${contact.icon}</div>
            <div class="contact-info">
                <h4>${contact.name}</h4>
                <a href="tel:${contact.number}" class="call-btn">${contact.number}</a>
            </div>
        `;
        contactsContainer.appendChild(contactCard);
    });
}

// Update incident form submission
document.addEventListener('DOMContentLoaded', () => {
    const incidentForm = document.getElementById('incident-form');
    if (incidentForm) {
        incidentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const incidents = JSON.parse(localStorage.getItem('incidents'));
            
            const newIncident = {
                title: document.getElementById('incident-title').value,
                description: document.getElementById('incident-description').value,
                location: document.getElementById('incident-location').value,
                type: document.getElementById('incident-type').value,
                timestamp: new Date().toISOString()
            };

            incidents.push(newIncident);
            localStorage.setItem('incidents', JSON.stringify(incidents));
            
            this.reset();
            showNotification('Incident reported successfully!', 'success');
            showSection('dashboard');
        });
    }
});

// Update help form submission
document.addEventListener('DOMContentLoaded', () => {
    const helpForm = document.getElementById('help-form');
    if (helpForm) {
        helpForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const helpRequests = JSON.parse(localStorage.getItem('helpRequests'));
            
            const newRequest = {
                title: document.getElementById('help-title').value,
                description: document.getElementById('help-description').value,
                location: document.getElementById('help-location').value,
                type: document.getElementById('help-type').value,
                timestamp: new Date().toISOString()
            };

            helpRequests.push(newRequest);
            localStorage.setItem('helpRequests', JSON.stringify(helpRequests));
            
            this.reset();
            showNotification('Help request submitted!', 'success');
            showSection('dashboard');
        });
    }
});

// Update volunteer form submission
document.addEventListener('DOMContentLoaded', () => {
    const volunteerForm = document.getElementById('volunteer-form');
    if (volunteerForm) {
        volunteerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const volunteers = JSON.parse(localStorage.getItem('volunteers'));
            
            const newVolunteer = {
                name: document.getElementById('volunteer-name').value,
                email: document.getElementById('volunteer-email').value,
                phone: document.getElementById('volunteer-phone').value,
                skills: Array.from(document.getElementById('volunteer-skills').selectedOptions).map(option => option.value),
                timestamp: new Date().toISOString()
            };

            volunteers.push(newVolunteer);
            localStorage.setItem('volunteers', JSON.stringify(volunteers));
            
            this.reset();
            showNotification('Thank you for volunteering!', 'success');
            showSection('dashboard');
        });
    }
});

// Initialize features on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing app...');
    
    try {
        initializeAuth();
        console.log('✅ Auth initialized');
        updateAuthUI();
    } catch (err) {
        console.error('❌ Auth init failure', err);
    }
    
    // Show login or dashboard based on auth status
    try {
        if (isAuthenticated()) {
            showSection('dashboard');
        } else {
            showSection('login');
        }
    } catch (err) {
        console.error('❌ Section switch failure', err);
        const loginSection = document.getElementById('login');
        if (loginSection) loginSection.classList.add('active');
    }
    
    // Login form handler
    const loginForm = document.getElementById('login-form');
    console.log('🔍 Searching for login form...', loginForm);
    
    if (loginForm) {
        console.log('✅ Attaching login form listener');
        loginForm.addEventListener('submit', async function(e) {
            try {
                console.log('📝 LOGIN FORM SUBMITTED');
                e.preventDefault();
                
                const emailInput = document.getElementById('login-email');
                const passwordInput = document.getElementById('login-password');
                
                const email = emailInput ? emailInput.value : '';
                const password = passwordInput ? passwordInput.value : '';
                console.log('Form values - Email:', email, 'Password length:', password.length);
                
                if (!email || !password) {
                    alert('Please fill in all fields');
                    return;
                }
                
                // Show loading state
                const submitBtn = this.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'Logging in...';
                }
                
                const result = await loginUser(email, password);
                console.log('Login result:', result);
                
                if (result.success) {
                    console.log('✅ Login successful, redirecting to dashboard');
                    this.reset();
                } else {
                    console.log('❌ Login failed:', result.message);
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = 'Login';
                    }
                }
            } catch (err) {
                console.error('❌ Login handler error', err);
                alert('Login error: ' + err.message);
            }
        });
    } else {
        console.error('❌ Login form NOT found!');
    }
    
    // Register form handler
    const registerForm = document.getElementById('register-form');
    console.log('Register form element:', registerForm);
    
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            console.log('📝 Register form submitted');
            e.preventDefault();
            const name = document.getElementById('register-name').value;
            const email = document.getElementById('register-email').value;
            const password = document.getElementById('register-password').value;
            const role = document.getElementById('register-role').value;
            
            // Show loading state
            const submitBtn = this.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Registering...';
            }
            
            console.log('Attempting registration for:', email, 'with role:', role);
            const result = await registerUser(email, password, name, role);
            console.log('Register result:', result);
            
            if (result.success) {
                console.log('✅ Registration successful');
                this.reset();
                showSection('login');
            } else {
                console.log('❌ Registration failed:', result.message);
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Register';
                }
            }
        });
    } else {
        console.warn('⚠️ Register form not found');
    }
    
    updateDashboard();
    initMap();
    updateWeatherData();
    showGuide('earthquake');
    displayEmergencyContacts();
    displayResources();
    displayMessages();
    generateStatistics();
    
    // Update weather data every 30 minutes
    setInterval(updateWeatherData, 30 * 60 * 1000);

    // Add hover effect for all buttons except SOS
    const buttons = document.querySelectorAll('button:not(#sos-button)');
    buttons.forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            document.body.classList.add('hover');
        });

        btn.addEventListener('mouseleave', () => {
            document.body.classList.remove('hover');
        });
    });
    
    console.log('✅ App initialization complete');
});

// Update authentication UI
function updateAuthUI() {
    const user = getCurrentUser();
    const userInfo = document.getElementById('user-info');
    const loginLink = document.getElementById('login-link');
    const adminBtn = document.getElementById('admin-btn');
    const adminLink = document.getElementById('admin-link');
    const dropdownLogout = document.getElementById('dropdown-logout');
    const mobileLogout = document.getElementById('mobile-logout');
    const userInitial = document.getElementById('user-initial');
    
    if (user) {
        if (userInfo) {
            userInfo.style.display = 'flex';
            userInfo.style.cssText = 'display: flex !important; align-items: center; gap: 12px;';
            document.getElementById('user-name').textContent = user.name;
            document.getElementById('user-role').textContent = user.role.toUpperCase();
            if (userInitial) {
                userInitial.textContent = user.name.charAt(0).toUpperCase();
            }
        }
        if (loginLink) loginLink.style.display = 'none';
        if (dropdownLogout) dropdownLogout.style.display = 'block';
        if (mobileLogout) mobileLogout.style.display = 'block';
        if (adminBtn && user.role === 'admin') {
            adminBtn.style.display = 'inline-block';
        }
        if (adminLink && user.role === 'admin') {
            adminLink.style.display = 'inline-block';
        }
    } else {
        if (userInfo) userInfo.style.display = 'none';
        if (loginLink) loginLink.style.display = 'inline';
        if (dropdownLogout) dropdownLogout.style.display = 'none';
        if (mobileLogout) mobileLogout.style.display = 'none';
        if (adminBtn) adminBtn.style.display = 'none';
        if (adminLink) adminLink.style.display = 'none';
    }
}

// Update navigation visibility based on role
function updateNavVisibility() {
    const user = getCurrentUser();
    const role = user ? user.role : null;
    
    // All nav buttons
    const navButtons = {
        'dashboard': document.querySelector('button[onclick*="dashboard"]'),
        'alerts': document.querySelector('button[onclick*="alerts"]'),
        'disaster-guide': document.querySelector('button[onclick*="disaster-guide"]'),
        'weather': document.querySelector('button[onclick*="weather"]'),
        'map': document.querySelector('button[onclick*="map"]'),
        'report-incident': document.querySelector('button[onclick*="report-incident"]'),
        'request-help': document.querySelector('button[onclick*="request-help"]'),
        'volunteer': document.querySelector('button[onclick*="volunteer"]'),
        'resources': document.querySelector('button[onclick*="resources"]'),
        'messages': document.querySelector('button[onclick*="messages"]'),
        'statistics': document.querySelector('button[onclick*="statistics"]'),
        'emergency-contacts': document.querySelector('button[onclick*="emergency-contacts"]'),
        'admin': document.getElementById('admin-btn')
    };
    
    // Define which buttons each role can see
    const citizenButtons = ['dashboard', 'alerts', 'disaster-guide', 'weather', 'map', 'request-help', 'emergency-contacts'];
    const volunteerButtons = [...citizenButtons, 'volunteer', 'resources', 'messages'];
    const coordinatorButtons = [...volunteerButtons, 'report-incident', 'statistics'];
    const adminButtons = [...coordinatorButtons, 'admin'];
    
    let allowedButtons = [];
    if (!user) {
        allowedButtons = ['alerts', 'disaster-guide', 'weather', 'emergency-contacts'];
    } else if (role === 'citizen') {
        allowedButtons = citizenButtons;
    } else if (role === 'volunteer') {
        allowedButtons = volunteerButtons;
    } else if (role === 'coordinator') {
        allowedButtons = coordinatorButtons;
    } else if (role === 'admin') {
        allowedButtons = adminButtons;
    }
    
    // Show/hide buttons based on role
    for (const [section, btn] of Object.entries(navButtons)) {
        if (btn) {
            btn.style.display = allowedButtons.includes(section) ? 'inline-block' : 'none';
        }
    }
}

function getNextRole(role) {
    if (role === 'citizen') return 'volunteer';
    if (role === 'volunteer') return 'coordinator';
    if (role === 'coordinator') return null;
    return null;
}

function formatRole(role) {
    if (!role) return '';
    return role.charAt(0).toUpperCase() + role.slice(1);
}

// Admin Dashboard
function updateAdminDashboard() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const incidents = JSON.parse(localStorage.getItem('incidents') || '[]');
    const volunteers = JSON.parse(localStorage.getItem('volunteers') || '[]');
    const currentUser = getCurrentUser();
    
    document.getElementById('admin-total-users').textContent = users.length;
    document.getElementById('admin-pending-incidents').textContent = incidents.length;
    document.getElementById('admin-active-volunteers').textContent = volunteers.length;
    
    // Display incidents for verification
    const incidentsList = document.getElementById('admin-incidents-list');
    incidentsList.innerHTML = '';
    incidents.forEach(incident => {
        const card = document.createElement('div');
        card.className = 'admin-incident-card';
        card.innerHTML = `
            <h4>${incident.title}</h4>
            <p><strong>Type:</strong> ${incident.type}</p>
            <p><strong>Location:</strong> ${incident.location}</p>
            <p>${incident.description}</p>
            <button onclick="verifyIncident('${incident.timestamp}')" class="approve-btn">Approve</button>
            <button onclick="deleteIncident('${incident.timestamp}')" class="reject-btn">Reject</button>
        `;
        incidentsList.appendChild(card);
    });
    
    // Display users for management
    const usersList = document.getElementById('admin-users-list');
    usersList.innerHTML = '';
    users.forEach(user => {
        const isSelf = currentUser && currentUser.id === user.id;
        const nextRole = getNextRole(user.role);
        const promoteLabel = nextRole ? `Promote to ${formatRole(nextRole)}` : 'Max Role';
        const promoteDisabled = !nextRole || user.role === 'admin' || isSelf;
        const promoteTitle = isSelf
            ? 'You cannot change your own role'
            : (user.role === 'admin' ? 'Only one admin is allowed' : (nextRole ? `Upgrade role to ${formatRole(nextRole)}` : 'No higher role available'));

        const card = document.createElement('div');
        card.className = 'admin-user-card';
        card.innerHTML = `
            <h4>${user.name}</h4>
            <p><strong>Email:</strong> ${user.email}</p>
            <p><strong>Role:</strong> ${user.role}</p>
            <p><strong>Status:</strong> ${user.verified ? 'Verified' : 'Unverified'}</p>
            <button onclick="promoteUser('${user.id}')" class="promote-btn" title="${promoteTitle}" ${promoteDisabled ? 'disabled' : ''}>${promoteLabel}</button>
            <button onclick="suspendUser('${user.id}')" class="suspend-btn">Suspend</button>
        `;
        usersList.appendChild(card);
    });
}

function verifyIncident(timestamp) {
    showNotification('Incident verified', 'success');
}

function promoteUser(userId) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const currentUser = getCurrentUser();
    const target = users.find(u => u.id === userId);

    if (!target) {
        showNotification('User not found', 'error');
        return;
    }

    if (currentUser && currentUser.id === target.id) {
        showNotification('You cannot change your own role', 'error');
        return;
    }

    if (target.role === 'admin') {
        showNotification('Admin role is unique and cannot be promoted further', 'error');
        return;
    }

    const nextRole = getNextRole(target.role);
    if (!nextRole) {
        showNotification('No higher role available', 'error');
        return;
    }

    // Enforce single admin (no promotions to admin from UI)
    if (nextRole === 'admin') {
        const existingAdmin = users.find(u => u.role === 'admin');
        if (existingAdmin) {
            showNotification('Only one admin is allowed', 'error');
            return;
        }
    }

    target.role = nextRole;
    localStorage.setItem('users', JSON.stringify(users));
    showNotification(`Role updated: ${target.name} → ${formatRole(nextRole)}`, 'success');
    updateAdminDashboard();
}

function suspendUser(userId) {
    showNotification('User suspended', 'success');
} 