const express = require('express');
// NOTE: Belina removed this line: const appController = require('./appController');

const path = require("path");
const session = require('express-session');
require('./db');

// NOTE: Belina added this line:
const reviewsController = require('./reviewsController');
const usersController = require('./usersController');
const badgesController = require('./badgesController');

//Christine added below:
const shopsController = require('./shopsController');
const drinksController = require('./drinksController');

// Load environment variables from .env file
// Ensure your .env file has the required database credentials.
const loadEnvFile = require('../utils/envUtil');
const envVariables = loadEnvFile('./.env');

const app = express();
const PORT = envVariables.PORT || 65534;  // Adjust the PORT if needed (e.g., if you encounter a "port already occupied" error)

// Middleware setup
// app.use(express.static('../frontend'));  // Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, '../frontend')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());             // Parse incoming JSON payloads

// adds a session object to every req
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

// If you prefer some other file as default page other than 'index.html',
//      you can adjust and use the bellow line of code to
//      route to send 'DEFAULT_FILE_NAME.html' as default for root URL
app.get('/', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../frontend/badges.html'));
});

// NOTE: Belina added this route for homepage
app.get('/homepage', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../frontend/homepage.html'));
});

// mount the router
// NOTE: Belina removed this line: app.use('/', appController);
app.use('/', usersController);
app.use('/', badgesController);

// NOTE: Belina added this line:
app.use('/', reviewsController);

//Christine added this line:
app.use('/', shopsController);
app.use('/', drinksController);

// ----------------------------------------------------------
// Starting the server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});

