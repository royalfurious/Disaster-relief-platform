// Authentication Module for Disaster Relief Platform
// Supports Firebase (primary) and localStorage (fallback)

// User Roles
const ROLES = {
    ADMIN: 'admin',
    COORDINATOR: 'coordinator',
    VOLUNTEER: 'volunteer',
    CITIZEN: 'citizen'
};

console.log('✅ Auth module loaded');

// Check if Firebase is available
function isFirebaseReady() {
    return window.firebaseApp && typeof window.firebaseApp.loginUser === 'function';
}

// Initialize auth system
function initializeAuth() {
    console.log('🔐 Initializing auth system...');
    
    // Wait for Firebase to load, then listen for auth changes
    setTimeout(() => {
        if (isFirebaseReady()) {
            console.log('🔥 Firebase auth detected');
            window.firebaseApp.onAuthChange((user) => {
                if (user) {
                    console.log('✅ Firebase user logged in:', user.name);
                    // Store in localStorage for quick access
                    const session = {
                        user: user,
                        loginTime: new Date().toISOString(),
                        source: 'firebase'
                    };
                    localStorage.setItem('currentUser', JSON.stringify(session));
                    updateAuthUI();
                } else {
                    console.log('ℹ️ No Firebase user');
                }
            });
        } else {
            console.log('ℹ️ Using localStorage auth (Firebase not ready)');
            initializeLocalAuth();
        }
    }, 1000);
    
    // Also initialize local auth as fallback
    initializeLocalAuth();
}

// Initialize localStorage auth (fallback)
function initializeLocalAuth() {
    try {
        if (!localStorage.getItem('users')) {
            localStorage.setItem('users', JSON.stringify([]));
        }
        if (!localStorage.getItem('currentUser')) {
            localStorage.setItem('currentUser', JSON.stringify(null));
        }
        
        // Create default admin if no users exist
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        if (users.length === 0) {
            const adminPassword = hashPassword('admin123');
            const adminUser = {
                id: 'admin-001',
                email: 'admin@disasterrelief.com',
                password: adminPassword,
                name: 'Admin User',
                role: ROLES.ADMIN,
                createdAt: new Date().toISOString()
            };
            users.push(adminUser);
            localStorage.setItem('users', JSON.stringify(users));
            console.log('✅ Created default admin (localStorage fallback)');
        }
    } catch (error) {
        console.error('❌ Auth initialization error:', error);
    }
}

// Hash password (simple implementation - use bcrypt in production)
function hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return hash.toString();
}

// Register new user
async function registerUser(email, password, name, role = ROLES.CITIZEN) {
    // Try Firebase first
    if (isFirebaseReady()) {
        console.log('📝 Registering with Firebase...');
        const result = await window.firebaseApp.registerUser(name, email, password, role);
        
        if (result.success) {
            showNotification('Registration successful! Please login.', 'success');
            alert('Registration successful! Please login.');
            return result;
        } else {
            alert('Registration failed: ' + result.message);
            return result;
        }
    }
    
    // Fallback to localStorage
    console.log('📝 Registering with localStorage...');
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    if (users.find(u => u.email === email)) {
        return { success: false, message: 'Email already registered' };
    }
    
    if (password.length < 6) {
        return { success: false, message: 'Password must be at least 6 characters' };
    }
    
    const newUser = {
        id: 'user-' + Date.now(),
        email,
        password: hashPassword(password),
        name,
        role,
        createdAt: new Date().toISOString(),
        verified: false
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    showNotification('Registration successful! Please login.', 'success');
    alert('Registration successful! Please login.');
    return { success: true, message: 'User registered successfully' };
}

// Login user
async function loginUser(email, password) {
    console.log('🔐 Login attempt for:', email);
    
    // Try Firebase first
    if (isFirebaseReady()) {
        console.log('🔥 Attempting Firebase login...');
        try {
            const result = await window.firebaseApp.loginUser(email, password);
            
            if (result.success) {
                console.log('✅ Firebase login successful:', result.user.name);
                
                // Store session locally
                const session = {
                    user: result.user,
                    loginTime: new Date().toISOString(),
                    source: 'firebase'
                };
                localStorage.setItem('currentUser', JSON.stringify(session));
                
                showNotification('Login successful! Welcome ' + result.user.name, 'success');
                updateAuthUI();
                showSection('dashboard');
                return result;
            } else {
                console.log('❌ Firebase login failed:', result.message);
                // Don't alert here, try localStorage fallback
            }
        } catch (error) {
            console.log('⚠️ Firebase error, trying localStorage...', error);
        }
    }
    
    // Fallback to localStorage
    console.log('📦 Attempting localStorage login...');
    try {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email);
        
        if (!user) {
            alert('User not found: ' + email);
            return { success: false, message: 'User not found' };
        }
        
        const hashedPassword = hashPassword(password);
        
        if (user.password !== hashedPassword) {
            alert('Invalid password');
            return { success: false, message: 'Invalid password' };
        }
        
        // Create session
        const session = {
            user: { id: user.id, email: user.email, name: user.name, role: user.role },
            loginTime: new Date().toISOString(),
            source: 'localStorage'
        };
        
        localStorage.setItem('currentUser', JSON.stringify(session));
        console.log('✅ localStorage login successful:', user.name);
        
        showNotification('Login successful! Welcome ' + user.name, 'success');
        updateAuthUI();
        showSection('dashboard');
        return { success: true, user: session.user };
    } catch (error) {
        console.error('❌ Login error:', error);
        alert('Login error: ' + error.message);
        return { success: false, message: error.message };
    }
}

// Logout user
async function logoutUser() {
    console.log('🚪 Logging out...');
    
    // Try Firebase logout
    if (isFirebaseReady()) {
        try {
            await window.firebaseApp.logoutUser();
            console.log('✅ Firebase logout successful');
        } catch (error) {
            console.log('⚠️ Firebase logout error:', error);
        }
    }
    
    // Always clear localStorage
    localStorage.setItem('currentUser', JSON.stringify(null));
    
    showNotification('Logged out successfully', 'success');
    setTimeout(() => {
        location.reload();
    }, 500);
}

// Get current user
function getCurrentUser() {
    const session = JSON.parse(localStorage.getItem('currentUser'));
    return session ? session.user : null;
}

// Check if user is authenticated
function isAuthenticated() {
    return getCurrentUser() !== null;
}

// Check user role
function hasRole(requiredRole) {
    const user = getCurrentUser();
    if (!user) return false;
    return user.role === requiredRole || user.role === ROLES.ADMIN;
}

// Generate token (simple JWT-like token)
function generateToken() {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
        user: getCurrentUser(),
        iat: Date.now(),
        exp: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
    }));
    const signature = btoa(Math.random().toString(36));
    
    return `${header}.${payload}.${signature}`;
}

// Update user profile
function updateUserProfile(updates) {
    const users = JSON.parse(localStorage.getItem('users'));
    const currentUser = getCurrentUser();
    
    if (!currentUser) return { success: false, message: 'Not authenticated' };
    
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex === -1) return { success: false, message: 'User not found' };
    
    users[userIndex] = { ...users[userIndex], ...updates };
    localStorage.setItem('users', JSON.stringify(users));
    
    // Update current session
    const session = JSON.parse(localStorage.getItem('currentUser'));
    session.user = { ...session.user, ...updates };
    localStorage.setItem('currentUser', JSON.stringify(session));
    
    showNotification('Profile updated successfully', 'success');
    return { success: true, user: session.user };
}

// Change password
function changePassword(oldPassword, newPassword) {
    const currentUser = getCurrentUser();
    if (!currentUser) return { success: false, message: 'Not authenticated' };
    
    const users = JSON.parse(localStorage.getItem('users'));
    const user = users.find(u => u.id === currentUser.id);
    
    if (user.password !== hashPassword(oldPassword)) {
        return { success: false, message: 'Current password is incorrect' };
    }
    
    if (newPassword.length < 6) {
        return { success: false, message: 'New password must be at least 6 characters' };
    }
    
    user.password = hashPassword(newPassword);
    localStorage.setItem('users', JSON.stringify(users));
    
    showNotification('Password changed successfully', 'success');
    return { success: true, message: 'Password updated' };
}

// Get user statistics (admin only)
function getUserStatistics() {
    if (!hasRole(ROLES.ADMIN)) {
        return { success: false, message: 'Unauthorized' };
    }
    
    const users = JSON.parse(localStorage.getItem('users'));
    const stats = {
        totalUsers: users.length,
        admins: users.filter(u => u.role === ROLES.ADMIN).length,
        coordinators: users.filter(u => u.role === ROLES.COORDINATOR).length,
        volunteers: users.filter(u => u.role === ROLES.VOLUNTEER).length,
        citizens: users.filter(u => u.role === ROLES.CITIZEN).length
    };
    
    return { success: true, stats };
}

// Initialize on load
document.addEventListener('DOMContentLoaded', initializeAuth);
