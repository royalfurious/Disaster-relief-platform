# 🚨 Disaster Relief Coordination Platform

A real-time web platform for coordinating disaster relief efforts, managing incidents, volunteers, and resources.

**Live Demo:** [https://disasterrelief-c718d.web.app](https://disasterrelief-c718d.web.app)

## ✨ Features

- **Live Dashboard** - Real-time statistics and incident tracking
- **Incident Reporting** - Report disasters with location and details
- **Help Requests** - Request assistance with categorized needs
- **Volunteer Management** - Register volunteers with skills
- **Interactive Map** - Visualize incidents on a map
- **Weather Integration** - Real-time weather data
- **AI Chatbot** - Intelligent assistant for quick help
- **User Authentication** - Secure login with role-based access
- **Emergency SOS** - One-click emergency alert
- **Responsive Design** - Works on desktop and mobile

## 📸 Screenshots

![Home](frontend/assets/screenshots/home.png)
![Login](frontend/assets/screenshots/login.png)
![Register](frontend/assets/screenshots/register.png)
![Dashboard](frontend/assets/screenshots/dashboard.png)

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Firebase (Firestore, Authentication)
- **Hosting:** Firebase Hosting
- **Maps:** Leaflet.js
- **Icons:** Custom SVG

## 📁 Project Structure

```
├── frontend/
│   ├── assets/
│   │   └── screenshots/ # Project screenshots
│   ├── index.html       # Main HTML file
│   ├── styles.css       # All styles
│   ├── app.js           # Main application logic
│   ├── auth.js          # Authentication functions
│   ├── chatbot.js       # AI chatbot functionality
│   ├── firebase.js      # Firebase configuration & operations
│   ├── manifest.json    # PWA manifest
│   ├── favicon.svg      # Site icon
│   └── service-worker.js # Offline support
```

## 🚀 Deployment

The site is deployed on Firebase Hosting. To deploy your own:

1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Initialize: `firebase init hosting`
4. Deploy: `firebase deploy --only hosting`

## 👤 User Roles

- **Citizen** - Report incidents, request help
- **Volunteer** - Respond to help requests
- **Coordinator** - Manage incidents and volunteers
- **Admin** - Full access to all features

## 📱 Responsive

Fully responsive design with:
- Desktop navigation
- Mobile hamburger menu
- Touch-friendly interface

## 📄 License

MIT License - Feel free to use this project for your own purposes.

---

Made with ❤️ for disaster relief coordination
