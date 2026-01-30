// Firebase Configuration and Initialization
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import { getFirestore, collection, doc, addDoc, getDoc, getDocs, updateDoc, deleteDoc, query, where, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

// Your Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDZ2H9LuAJ6CUftp4j9HzxZwF7cOjtwvok",
    authDomain: "disasterrelief-c718d.firebaseapp.com",
    projectId: "disasterrelief-c718d",
    storageBucket: "disasterrelief-c718d.firebasestorage.app",
    messagingSenderId: "80689769691",
    appId: "1:80689769691:web:09fc2b5b737ab57ab2f0fe",
    measurementId: "G-SDTQHSHS1K"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ==================== AUTHENTICATION ====================

// Register new user
async function registerUser(name, email, password, role = 'user') {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Store additional user data in Firestore
        await addDoc(collection(db, 'users'), {
            uid: user.uid,
            name: name,
            email: email,
            role: role,
            createdAt: serverTimestamp()
        });
        
        return { success: true, user: { uid: user.uid, name, email, role } };
    } catch (error) {
        console.error('Registration error:', error);
        return { success: false, message: error.message };
    }
}

// Login user
async function loginUser(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Get user data from Firestore
        const usersQuery = query(collection(db, 'users'), where('uid', '==', user.uid));
        const querySnapshot = await getDocs(usersQuery);
        
        let userData = { uid: user.uid, email: user.email, name: user.email, role: 'user' };
        
        if (!querySnapshot.empty) {
            const userDoc = querySnapshot.docs[0].data();
            userData = {
                uid: user.uid,
                name: userDoc.name,
                email: userDoc.email,
                role: userDoc.role || 'user'
            };
        }
        
        return { success: true, user: userData };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, message: error.message };
    }
}

// Logout user
async function logoutUser() {
    try {
        await signOut(auth);
        return { success: true };
    } catch (error) {
        console.error('Logout error:', error);
        return { success: false, message: error.message };
    }
}

// Get current user
function getCurrentUser() {
    return auth.currentUser;
}

// Listen for auth state changes
function onAuthChange(callback) {
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            // Get user data from Firestore
            const usersQuery = query(collection(db, 'users'), where('uid', '==', user.uid));
            const querySnapshot = await getDocs(usersQuery);
            
            let userData = { uid: user.uid, email: user.email, name: user.email, role: 'user' };
            
            if (!querySnapshot.empty) {
                const userDoc = querySnapshot.docs[0].data();
                userData = {
                    uid: user.uid,
                    name: userDoc.name,
                    email: userDoc.email,
                    role: userDoc.role || 'user'
                };
            }
            callback(userData);
        } else {
            callback(null);
        }
    });
}

// ==================== INCIDENTS ====================

// Add incident
async function addIncident(incidentData) {
    try {
        const docRef = await addDoc(collection(db, 'incidents'), {
            ...incidentData,
            createdAt: serverTimestamp(),
            status: incidentData.status || 'Active'
        });
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error adding incident:', error);
        return { success: false, message: error.message };
    }
}

// Get all incidents
async function getIncidents() {
    try {
        const querySnapshot = await getDocs(query(collection(db, 'incidents'), orderBy('createdAt', 'desc')));
        const incidents = [];
        querySnapshot.forEach((doc) => {
            incidents.push({ id: doc.id, ...doc.data() });
        });
        return incidents;
    } catch (error) {
        console.error('Error getting incidents:', error);
        return [];
    }
}

// Listen for realtime incident updates
function onIncidentsChange(callback) {
    const q = query(collection(db, 'incidents'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (querySnapshot) => {
        const incidents = [];
        querySnapshot.forEach((doc) => {
            incidents.push({ id: doc.id, ...doc.data() });
        });
        callback(incidents);
    });
}

// Update incident
async function updateIncident(id, data) {
    try {
        await updateDoc(doc(db, 'incidents', id), data);
        return { success: true };
    } catch (error) {
        console.error('Error updating incident:', error);
        return { success: false, message: error.message };
    }
}

// Delete incident
async function deleteIncident(id) {
    try {
        await deleteDoc(doc(db, 'incidents', id));
        return { success: true };
    } catch (error) {
        console.error('Error deleting incident:', error);
        return { success: false, message: error.message };
    }
}

// ==================== HELP REQUESTS ====================

// Add help request
async function addHelpRequest(requestData) {
    try {
        const docRef = await addDoc(collection(db, 'helpRequests'), {
            ...requestData,
            createdAt: serverTimestamp(),
            status: requestData.status || 'Pending'
        });
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error adding help request:', error);
        return { success: false, message: error.message };
    }
}

// Get all help requests
async function getHelpRequests() {
    try {
        const querySnapshot = await getDocs(query(collection(db, 'helpRequests'), orderBy('createdAt', 'desc')));
        const requests = [];
        querySnapshot.forEach((doc) => {
            requests.push({ id: doc.id, ...doc.data() });
        });
        return requests;
    } catch (error) {
        console.error('Error getting help requests:', error);
        return [];
    }
}

// Listen for realtime help request updates
function onHelpRequestsChange(callback) {
    const q = query(collection(db, 'helpRequests'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (querySnapshot) => {
        const requests = [];
        querySnapshot.forEach((doc) => {
            requests.push({ id: doc.id, ...doc.data() });
        });
        callback(requests);
    });
}

// Update help request
async function updateHelpRequest(id, data) {
    try {
        await updateDoc(doc(db, 'helpRequests', id), data);
        return { success: true };
    } catch (error) {
        console.error('Error updating help request:', error);
        return { success: false, message: error.message };
    }
}

// ==================== VOLUNTEERS ====================

// Add volunteer
async function addVolunteer(volunteerData) {
    try {
        const docRef = await addDoc(collection(db, 'volunteers'), {
            ...volunteerData,
            createdAt: serverTimestamp(),
            status: volunteerData.status || 'Available'
        });
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error adding volunteer:', error);
        return { success: false, message: error.message };
    }
}

// Get all volunteers
async function getVolunteers() {
    try {
        const querySnapshot = await getDocs(query(collection(db, 'volunteers'), orderBy('createdAt', 'desc')));
        const volunteers = [];
        querySnapshot.forEach((doc) => {
            volunteers.push({ id: doc.id, ...doc.data() });
        });
        return volunteers;
    } catch (error) {
        console.error('Error getting volunteers:', error);
        return [];
    }
}

// Listen for realtime volunteer updates
function onVolunteersChange(callback) {
    const q = query(collection(db, 'volunteers'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (querySnapshot) => {
        const volunteers = [];
        querySnapshot.forEach((doc) => {
            volunteers.push({ id: doc.id, ...doc.data() });
        });
        callback(volunteers);
    });
}

// ==================== RESOURCES ====================

// Add resource
async function addResource(resourceData) {
    try {
        const docRef = await addDoc(collection(db, 'resources'), {
            ...resourceData,
            createdAt: serverTimestamp()
        });
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error adding resource:', error);
        return { success: false, message: error.message };
    }
}

// Get all resources
async function getResources() {
    try {
        const querySnapshot = await getDocs(query(collection(db, 'resources'), orderBy('createdAt', 'desc')));
        const resources = [];
        querySnapshot.forEach((doc) => {
            resources.push({ id: doc.id, ...doc.data() });
        });
        return resources;
    } catch (error) {
        console.error('Error getting resources:', error);
        return [];
    }
}

// ==================== MESSAGES ====================

// Add message
async function addMessage(messageData) {
    try {
        const docRef = await addDoc(collection(db, 'messages'), {
            ...messageData,
            createdAt: serverTimestamp()
        });
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error adding message:', error);
        return { success: false, message: error.message };
    }
}

// Get messages
async function getMessages() {
    try {
        const querySnapshot = await getDocs(query(collection(db, 'messages'), orderBy('createdAt', 'desc')));
        const messages = [];
        querySnapshot.forEach((doc) => {
            messages.push({ id: doc.id, ...doc.data() });
        });
        return messages;
    } catch (error) {
        console.error('Error getting messages:', error);
        return [];
    }
}

// ==================== EXPORT ALL FUNCTIONS ====================

// Make functions globally available
window.firebaseApp = {
    // Auth
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    onAuthChange,
    
    // Incidents
    addIncident,
    getIncidents,
    onIncidentsChange,
    updateIncident,
    deleteIncident,
    
    // Help Requests
    addHelpRequest,
    getHelpRequests,
    onHelpRequestsChange,
    updateHelpRequest,
    
    // Volunteers
    addVolunteer,
    getVolunteers,
    onVolunteersChange,
    
    // Resources
    addResource,
    getResources,
    
    // Messages
    addMessage,
    getMessages,
    
    // Connection test
    testConnection
};

// Test Firebase connection
async function testConnection() {
    try {
        // Try to read from Firestore to verify connection
        const testQuery = await getDocs(collection(db, 'incidents'));
        return { 
            success: true, 
            message: 'Firebase connected!', 
            count: testQuery.size 
        };
    } catch (error) {
        return { 
            success: false, 
            message: error.message 
        };
    }
}

// Show connection status on page
async function showConnectionStatus() {
    // Create status indicator
    const statusDiv = document.createElement('div');
    statusDiv.id = 'firebase-status';
    statusDiv.style.cssText = 'position:fixed;bottom:80px;right:20px;padding:10px 15px;border-radius:8px;font-size:12px;font-weight:600;z-index:9999;display:flex;align-items:center;gap:8px;box-shadow:0 2px 10px rgba(0,0,0,0.2);';
    statusDiv.innerHTML = '⏳ Checking Firebase...';
    statusDiv.style.background = '#fef3c7';
    statusDiv.style.color = '#92400e';
    document.body.appendChild(statusDiv);
    
    try {
        const result = await testConnection();
        
        if (result.success) {
            statusDiv.innerHTML = `🔥 Firebase Connected (${result.count} incidents)`;
            statusDiv.style.background = '#d1fae5';
            statusDiv.style.color = '#065f46';
        } else {
            statusDiv.innerHTML = '❌ Firebase Error: ' + result.message;
            statusDiv.style.background = '#fee2e2';
            statusDiv.style.color = '#991b1b';
        }
    } catch (error) {
        statusDiv.innerHTML = '❌ Connection Failed';
        statusDiv.style.background = '#fee2e2';
        statusDiv.style.color = '#991b1b';
        console.error('Firebase connection error:', error);
    }
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        statusDiv.style.transition = 'opacity 0.5s';
        statusDiv.style.opacity = '0';
        setTimeout(() => statusDiv.remove(), 500);
    }, 5000);
}

// Run connection check when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showConnectionStatus);
} else {
    showConnectionStatus();
}

console.log('✅ Firebase initialized successfully!');
