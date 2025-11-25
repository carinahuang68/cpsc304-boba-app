const express = require('express');
// NOTE: Belina removed this line: const appController = require('./appController');

const path = require('path');

// Try to load express-session if available.
// If not, fall back to a dummy session.
let session = null;
try {
    session = require('express-session');
    console.log('express-session loaded: real sessions enabled');
} catch (e) {
    console.warn('express-session not available, running with dummy sessions');
}

// Controllers
const reviewsController = require('./reviewsController');
const usersController = require('./usersController');

// Load environment variables from .env file
const loadEnvFile = require('../utils/envUtil');
const envVariables = loadEnvFile('./.env');

const app = express();
const PORT = envVariables.PORT || 65534; // Adjust the PORT if needed

// -------------------- MIDDLEWARE --------------------

// Serve static files from frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Body parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.json()); // Parse incoming JSON payloads

// Session handling:
// - If express-session is available, use below configuration
// - Otherwise use dummy session
if (session) {
    app.use(session({
        secret: 'secret_key',
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: false,
            sameSite: 'lax',
            maxAge: 1000 * 60 * 60 // 1 hour
        }
    }));
} else {
    // Dummy session
    app.use((req, res, next) => {
        if (!req.session) {
            req.session = {};
        }
        next();
    });
}

// -------------------- ROUTES --------------------

// Root: login page
app.get('/', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../frontend/login.html'));
});

// Homepage
app.get('/homepage', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../frontend/homepage.html'));
});

// -------------------- CONTROLLERS --------------------

// NOTE: Belina removed this line: app.use('/', appController);

// Mount user-related routes
app.use('/', usersController);

// Mount review-related routes
app.use('/', reviewsController);

// ----------------------------------------------------------
// Starting the server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
