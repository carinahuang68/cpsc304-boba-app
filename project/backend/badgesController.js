const express = require('express');
const badgesService = require('./badgesService');

router.get('/user-badges', async (req, res) => {
    if (req.session.user) {
        const badges = await badgesService.fetchEarnedBadges(req.session.user.EMAIL);
        res.json({success: true, badges: badges});
    } else {
        res.json({success: false, message: "Failed to fetch badges"});
    }
});

