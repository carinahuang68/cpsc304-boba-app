const express = require('express');
const usersService = require('./usersService');

const router = express.Router();

router.post('/login-user', async (req, res) => {
    const { email, role } = req.body;
    console.log(req.body);
    let user;
    if (role === "customer") {
        user = await usersService.loginCustomer(email);
    } else {
        user = await usersService.loginShopOwner(email);
    }
    if (user) {
        req.session.user = user;
        console.log(req.session.user);
        res.json({ success: true, message: "Logged in successfully!", user });
    } else {
        res.json({ success: false, message: "Login failed: Invalid credentials!" });
    }

})

router.get('/user', async (req, res) => {
    if (req.session.user) {
        res.json({success: true, user: req.session.user})
    } else {
        console.log("failed");
        res.json({success: false, message: "Failed to fetch user"});
    }
});

router.get('/user-badges', async (req, res) => {
    if (req.session.user) {
        const badges = await usersService.fetchEarnedBadges(req.session.user.EMAIL);
        res.json({success: true, badges: badges});
    } else {
        res.json({success: false, message: "Failed to fetch badges"});
    }
});

router.get('/count-review', async (req, res) => {
    if (req.session.user) {
        const numReview = await usersService.fetchNumReviews(req.session.user.EMAIL);
        res.json({success: true, count: numReview});
    } else {
        res.json({success: false, message: "Failed to fetch num review"});
    }
});


module.exports = router;