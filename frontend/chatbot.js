// Chatbot Logic with Interactive Forms

const chatbotKnowledge = {
    'emergency|urgent|help|sos': {
        responses: ['Please provide details about the emergency immediately so we can alert nearby teams.'],
        formId: 'emergency-form'
    },
    'report|incident|disaster': {
        responses: ['Please provide the incident location and details below.'],
        formId: 'incident-form-chat'
    },
    'volunteer|join|help out': {
        responses: ['Thank you for offering to help! Please complete this quick registration.'],
        formId: 'volunteer-form-chat'
    },
    'resources|supplies': {
        responses: ['What specific resources do you need?', 'Our supply depot has food, water, and medical kits.'],
        formId: 'resource-form-chat'
    },
    // Standard responses (no form)
    'hello|hi|hey': {
        responses: ['Hello! I am the Emergency Support Assistant. \nSelect an option below or type a message.'],
        formId: null
    },
    'thank': {
        responses: ['You are welcome! Stay safe.'],
        formId: null
    },
    'bye': {
        responses: ['Goodbye. Stay safe.'],
        formId: null
    }
};

function getFormHTML(formId) {
    if (formId === 'emergency-form') {
        return `
            <div class="chat-form-container" data-form-type="emergency">
                <div class="chat-form-field">
                    <label class="chat-form-label">Type</label>
                    <select class="chat-form-input" id="chat-emer-type">
                        <option value="Medical">Medical</option>
                        <option value="Fire">Fire</option>
                        <option value="Flood">Flood</option>
                        <option value="Rescue Needed">Rescue Needed</option>
                    </select>
                </div>
                <div class="chat-form-field">
                    <label class="chat-form-label">Location</label>
                    <input type="text" class="chat-form-input" placeholder="Current Location" id="chat-emer-loc" required>
                </div>
                <button class="chat-form-submit" onclick="submitChatForm('emergency')">SEND ALERT</button>
            </div>
        `;
    }
    if (formId === 'incident-form-chat') {
        return `
            <div class="chat-form-container" data-form-type="incident">
                <div class="chat-form-field">
                    <label class="chat-form-label">Title</label>
                    <input type="text" class="chat-form-input" placeholder="e.g. Flooding" id="chat-incident-title" required>
                </div>
                <div class="chat-form-field">
                    <label class="chat-form-label">Location</label>
                    <input type="text" class="chat-form-input" placeholder="Location" id="chat-incident-location" required>
                </div>
                <div class="chat-form-field">
                    <label class="chat-form-label">Details</label>
                    <input type="text" class="chat-form-input" placeholder="Describe situation..." id="chat-incident-details">
                </div>
                <button class="chat-form-submit" onclick="submitChatForm('incident')">SUBMIT REPORT</button>
            </div>
        `;
    }
    if (formId === 'volunteer-form-chat') {
        return `
            <div class="chat-form-container" data-form-type="volunteer">
                <div class="chat-form-field">
                    <label class="chat-form-label">Name</label>
                    <input type="text" class="chat-form-input" placeholder="Full Name" id="chat-vol-name" required>
                </div>
                <div class="chat-form-field">
                    <label class="chat-form-label">Phone</label>
                    <input type="text" class="chat-form-input" placeholder="Contact #" id="chat-vol-phone" required>
                </div>
                <div class="chat-form-field">
                    <label class="chat-form-label">Skills</label>
                    <select class="chat-form-input" id="chat-vol-skills">
                        <option value="Medical">Medical</option>
                        <option value="Rescue">Rescue</option>
                        <option value="Transport">Transport</option>
                        <option value="General">General Help</option>
                    </select>
                </div>
                <button class="chat-form-submit" onclick="submitChatForm('volunteer')">REGISTER</button>
            </div>
        `;
    }
    if (formId === 'resource-form-chat') {
        return `
            <div class="chat-form-container" data-form-type="help">
                <div class="chat-form-field">
                    <label class="chat-form-label">What do you need?</label>
                    <select class="chat-form-input" id="chat-help-type">
                        <option value="Food">Food</option>
                        <option value="Water">Water</option>
                        <option value="Medical">Medical Supplies</option>
                        <option value="Shelter">Shelter</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
                <div class="chat-form-field">
                    <label class="chat-form-label">Location</label>
                    <input type="text" class="chat-form-input" placeholder="Your Location" id="chat-help-location" required>
                </div>
                <div class="chat-form-field">
                    <label class="chat-form-label">Details</label>
                    <input type="text" class="chat-form-input" placeholder="Additional details..." id="chat-help-details">
                </div>
                <button class="chat-form-submit" onclick="submitChatForm('help')">REQUEST HELP</button>
            </div>
        `;
    }
    return '';
}

// Check if Firebase is available
function isChatbotFirebaseReady() {
    return window.firebaseApp && typeof window.firebaseApp.addIncident === 'function';
}

async function submitChatForm(formType) {
    const btn = event.target;
    const formContainer = btn.closest('.chat-form-container');
    
    // Disable button immediately to prevent double-submit
    btn.disabled = true;
    btn.innerHTML = '⏳ Submitting...';
    
    let success = false;
    let successMsg = '';
    
    try {
        if (formType === 'emergency') {
            const type = document.getElementById('chat-emer-type').value;
            const location = document.getElementById('chat-emer-loc').value.trim();
            
            if (!location) {
                alert('Please enter the location');
                btn.disabled = false;
                btn.innerHTML = 'SEND ALERT';
                return;
            }
            
            const newIncident = {
                title: type + ' Emergency',
                type: type,
                location: location,
                severity: 'High',
                status: 'Active',
                timestamp: new Date().toISOString(),
                source: 'Chatbot'
            };
            
            // Try Firebase first, fallback to localStorage
            if (isChatbotFirebaseReady()) {
                await window.firebaseApp.addIncident(newIncident);
            } else {
                const incidents = JSON.parse(localStorage.getItem('incidents') || '[]');
                newIncident.id = Date.now();
                incidents.push(newIncident);
                localStorage.setItem('incidents', JSON.stringify(incidents));
            }
            
            successMsg = 'Emergency Alert Sent!';
            success = true;
        }
        
        if (formType === 'incident') {
            const title = document.getElementById('chat-incident-title').value.trim();
            const location = document.getElementById('chat-incident-location').value.trim();
            const details = document.getElementById('chat-incident-details').value.trim();
            
            if (!title || !location) {
                alert('Please fill in title and location');
                btn.disabled = false;
                btn.innerHTML = 'SUBMIT REPORT';
                return;
            }
            
            const newIncident = {
                title: title,
                type: 'General',
                location: location,
                description: details,
                severity: 'Medium',
                status: 'Active',
                timestamp: new Date().toISOString(),
                source: 'Chatbot'
            };
            
            if (isChatbotFirebaseReady()) {
                await window.firebaseApp.addIncident(newIncident);
            } else {
                const incidents = JSON.parse(localStorage.getItem('incidents') || '[]');
                newIncident.id = Date.now();
                incidents.push(newIncident);
                localStorage.setItem('incidents', JSON.stringify(incidents));
            }
            
            successMsg = 'Report Submitted!';
            success = true;
        }
        
        if (formType === 'volunteer') {
            const name = document.getElementById('chat-vol-name').value.trim();
            const phone = document.getElementById('chat-vol-phone').value.trim();
            const skills = document.getElementById('chat-vol-skills').value;
            
            if (!name || !phone) {
                alert('Please fill in name and phone');
                btn.disabled = false;
                btn.innerHTML = 'REGISTER';
                return;
            }
            
            const newVolunteer = {
                name: name,
                phone: phone,
                skills: skills,
                status: 'Available',
                timestamp: new Date().toISOString(),
                source: 'Chatbot'
            };
            
            if (isChatbotFirebaseReady()) {
                await window.firebaseApp.addVolunteer(newVolunteer);
            } else {
                const volunteers = JSON.parse(localStorage.getItem('volunteers') || '[]');
                newVolunteer.id = Date.now();
                volunteers.push(newVolunteer);
                localStorage.setItem('volunteers', JSON.stringify(volunteers));
            }
            
            successMsg = 'Registered Successfully!';
            success = true;
        }
        
        if (formType === 'help') {
            const type = document.getElementById('chat-help-type').value;
            const location = document.getElementById('chat-help-location').value.trim();
            const details = document.getElementById('chat-help-details').value.trim();
            
            if (!location) {
                alert('Please enter your location');
                btn.disabled = false;
                btn.innerHTML = 'REQUEST HELP';
                return;
            }
            
            const newRequest = {
                type: type,
                location: location,
                description: details,
                status: 'Pending',
                priority: 'Medium',
                timestamp: new Date().toISOString(),
                source: 'Chatbot'
            };
            
            if (isChatbotFirebaseReady()) {
                await window.firebaseApp.addHelpRequest(newRequest);
            } else {
                const helpRequests = JSON.parse(localStorage.getItem('helpRequests') || '[]');
                newRequest.id = Date.now();
                helpRequests.push(newRequest);
                localStorage.setItem('helpRequests', JSON.stringify(helpRequests));
            }
            
            successMsg = 'Request Submitted!';
            success = true;
        }
        
        if (success) {
            btn.innerHTML = '✓ ' + successMsg;
            btn.style.background = '#059669';
            
            // Disable all inputs in the form
            const inputs = formContainer.querySelectorAll('input, select');
            inputs.forEach(input => input.disabled = true);
            
            // Refresh dashboard if visible
            if (typeof updateDashboard === 'function') {
                updateDashboard();
            }
            
            // Auto-reply
            setTimeout(() => {
                displayChatMessage('✅ Your submission has been saved to the database! It will appear in the dashboard. Is there anything else I can help with?', 'bot');
            }, 1200);
        }
    } catch (error) {
        console.error('Error submitting form:', error);
        btn.disabled = false;
        btn.innerHTML = 'Try Again';
        btn.style.background = '#dc2626';
        alert('Error submitting form: ' + error.message);
    }
}

// Typing indicator functions
function showTypingIndicator() {
    const messagesContainer = document.getElementById('chatbot-messages');
    if (!messagesContainer) return;
    
    // Remove existing typing indicator if any
    hideTypingIndicator();
    
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-message chat-bot typing-message';
    typingDiv.innerHTML = `
        <div class="support-avatar">⛑️</div>
        <div class="message-bubble">
            <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    `;
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function hideTypingIndicator() {
    const typingMessage = document.querySelector('.typing-message');
    if (typingMessage) {
        typingMessage.remove();
    }
}

// Initialize chatbot UI bindings
function initializeChatbot() {
    const chatInput = document.getElementById('chatbot-input');
    if (!chatInput) return;

    chatInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            sendChatMessage();
        }
    });
}

// Send chat message
function sendChatMessage() {
    const input = document.getElementById('chatbot-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Display user message
    displayChatMessage(message, 'user');
    input.value = '';
    
    // Show typing
    showTypingIndicator();
    
    // Logic
    setTimeout(() => {
        hideTypingIndicator();
        processBotResponse(message);
    }, 600);
}

function processBotResponse(userMessage) {
    const lower = userMessage.toLowerCase();
    let match = null;
    
    // Find match
    for (let pattern in chatbotKnowledge) {
        if (pattern.split('|').some(p => lower.includes(p))) {
            match = chatbotKnowledge[pattern];
            break;
        }
    }
    
    if (match) {
        const text = match.responses[Math.floor(Math.random() * match.responses.length)];
        displayChatMessage(text, 'bot', match.formId);
    } else {
        // Show message with inline quick reply chips
        displayChatMessageWithChips("How can I help you? Please select an option:");
    }
}

// Display message with inline quick reply chips
function displayChatMessageWithChips(message) {
    const messagesContainer = document.getElementById('chatbot-messages');
    
    // Hide welcome section
    const welcome = messagesContainer.querySelector('.welcome-section');
    if (welcome) welcome.style.display = 'none';
    
    // Hide original quick actions
    const quickActions = messagesContainer.querySelector('.quick-actions');
    if (quickActions) quickActions.style.display = 'none';

    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message chat-bot';
    
    const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    const chipStyle = 'background:#dc2626;color:#fff;border:none;border-radius:20px;padding:10px 16px;font-size:13px;font-weight:600;cursor:pointer;margin:4px;box-shadow:0 2px 4px rgba(0,0,0,0.1);';
    
    messageDiv.innerHTML = `
        <div class="support-avatar">⛑️</div>
        <div class="message-bubble">
            <div class="message-content">${message}</div>
            <div class="inline-chips">
                <button style="${chipStyle}" onclick="quickReply('Report Emergency')">🚨 Report Emergency</button>
                <button style="${chipStyle}" onclick="quickReply('Need Help')">🆘 Need Help</button>
                <button style="${chipStyle}" onclick="quickReply('Volunteer')">🤝 Volunteer</button>
                <button style="${chipStyle}" onclick="quickReply('Resources')">📦 Resources</button>
            </div>
            <div class="message-time">${time}</div>
        </div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Display chat message with optional Form
// showQuickActions parameter forces quick actions to be visible
function displayChatMessage(message, sender, formId = null, showQuickActions = false) {
    const messagesContainer = document.getElementById('chatbot-messages');
    
    // Hide welcome section
    const welcome = messagesContainer.querySelector('.welcome-section');
    if (welcome) welcome.style.display = 'none';
    
    // Handle quick actions visibility
    const quickActions = messagesContainer.querySelector('.quick-actions');
    const showBtn = document.getElementById('show-options-btn');
    
    if (showQuickActions) {
        // Force show quick actions
        if (quickActions) quickActions.style.display = 'flex';
        if (showBtn) showBtn.style.display = 'none';
    } else if (quickActions && quickActions.style.display !== 'none') {
        // Hide quick actions - we'll add inline options in bot messages instead
        quickActions.style.display = 'none';
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message chat-${sender}`;
    
    let contentHtml = `<div class="message-content">${message}</div>`;
    
    // Append Form if exists
    if (sender === 'bot' && formId) {
        contentHtml += getFormHTML(formId);
    }
    
    if (sender === 'bot') {
        const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        messageDiv.innerHTML = `
            <div class="support-avatar">⛑️</div>
            <div class="message-bubble">
                ${contentHtml}
                <div class="message-time">${time}</div>
            </div>
        `;
    } else {
        messageDiv.innerHTML = `
            <div class="message-bubble">
                ${contentHtml}
            </div>
        `;
    }
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Quick Reply (from Chips)
function quickReply(text) {
    // Map text to simpler keywords if needed (case-insensitive)
    const lower = text.toLowerCase();
    let keyword = text;
    if (lower.includes("report") || lower.includes("incident") || lower.includes("emergency")) keyword = "incident";
    else if (lower.includes("volunteer")) keyword = "volunteer";
    else if (lower.includes("help") || lower.includes("assistance")) keyword = "help";
    else if (lower.includes("resource") || lower.includes("information")) keyword = "resources";
    
    // Send as user
    displayChatMessage(text, 'user');
    showTypingIndicator();
    setTimeout(() => {
        hideTypingIndicator();
        processBotResponse(keyword);
    }, 600);
}

// Toggle chatbot visibility
function toggleChatbot() {
    try {
        const chatbot = document.getElementById('chatbot-container');
        const toggle = document.getElementById('chatbot-toggle');
        
        if (!chatbot || !toggle) {
            console.error('Chatbot elements not found');
            return;
        }
        
        if (chatbot.style.display === 'none' || chatbot.style.display === '') {
            chatbot.style.display = 'flex';
            toggle.innerHTML = '<span class="support-icon">✕</span>';
            toggle.style.background = 'linear-gradient(135deg, #dc2626 0%, #7f1d1d 100%)';
            // Focus input
            const input = document.getElementById('chatbot-input');
            if (input) input.focus();
        } else {
            chatbot.style.display = 'none';
            toggle.innerHTML = '<span class="support-icon">📞</span><span class="status-indicator"></span>';
            toggle.style.background = 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)';
        }
    } catch (error) {
        console.error('Error toggling chatbot:', error);
    }
}

// Close chatbot
function closeChatbot() {
    try {
        const chatbot = document.getElementById('chatbot-container');
        const toggle = document.getElementById('chatbot-toggle');
        
        if (chatbot && toggle) {
            chatbot.style.display = 'none';
            toggle.innerHTML = '<span class="support-icon">📞</span><span class="status-indicator"></span>';
            toggle.style.background = 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)';
        }
    } catch (error) {
        console.error('Error closing chatbot:', error);
    }
}

// Reset chatbot to initial state
function resetChatbot() {
    const messagesContainer = document.getElementById('chatbot-messages');
    if (!messagesContainer) return;
    
    // Remove all chat messages
    const messages = messagesContainer.querySelectorAll('.chat-message');
    messages.forEach(msg => msg.remove());
    
    // Remove show options button
    const showBtn = document.getElementById('show-options-btn');
    if (showBtn) showBtn.remove();
    
    // Show welcome section and quick actions
    const welcome = messagesContainer.querySelector('.welcome-section');
    if (welcome) welcome.style.display = 'block';
    
    const quickActions = messagesContainer.querySelector('.quick-actions');
    if (quickActions) quickActions.style.display = 'flex';
    
    // Scroll to top
    messagesContainer.scrollTop = 0;
}

// Make functions globally available
window.toggleChatbot = toggleChatbot;
window.closeChatbot = closeChatbot;
window.sendChatMessage = sendChatMessage;
window.quickReply = quickReply;
window.submitChatForm = submitChatForm;
window.resetChatbot = resetChatbot;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing chatbot...');
    try {
        initializeChatbot();
    } catch (e) {
        console.warn('Chatbot init failed:', e);
    }
    
    // Add click event listener as backup
    const toggle = document.getElementById('chatbot-toggle');
    if (toggle) {
        toggle.addEventListener('click', toggleChatbot);
        toggle.addEventListener('keydown', function(event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleChatbot();
            }
        });
        console.log('Chatbot toggle event listener added');
    }
});
