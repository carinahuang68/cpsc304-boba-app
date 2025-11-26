const express = require('express');
// NOTE: Belina removed this line: const appController = require('./appController');

const path = require("path");
const session = require('express-session');
require('./db');

// NOTE: Belina added this line:
const reviewsController = require('./reviewsController');
const usersController = require('./usersController');
const badgesController = require('./badgesController');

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
    res.sendFile(path.resolve(__dirname, '../frontend/badges.html'));
});

// Homepage
app.get('/homepage', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../frontend/homepage.html'));
});

// -------------------- CONTROLLERS --------------------

// NOTE: Belina removed this line: app.use('/', appController);

// Mount user-related routes
app.use('/', usersController);
app.use('/', badgesController);

// NOTE: Belina added this line:
app.use('/', reviewsController);



// ----------------------------------------------------------
// Starting the server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
