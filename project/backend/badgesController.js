const express = require('express');
const badgesService = require('./badgesService');
const router = require('./appController');

router.get('/user-badges', async (req, res) => {
    if (req.session.user) {
        const badges = await badgesService.fetchEarnedBadges(req.session.user.EMAIL);
        res.json({success: true, badges: badges});
    } else {
        res.json({success: false, message: "Failed to fetch badges"});
    }
});

router.get('/customer-badges', async (req, res) => {
    const badges = await badgesService.fetchEarnedBadgesByNickname(req.body.name);
    if (badges) {
        console.log(badges);
        res.json({success: true, badges: badges});
    } else {
        res.json({success: false, message: "Failed to fetch badges"})
    }
});

router.get('/reviewers-1', async (req, res) => {
    const data = await badgesService.fetchReviewersAndUpdateEarn();
    if (data) {
        console.log(data);
        res.json({success: true, names: data.nicknames, newEarns: data.earns});
    } else {
        res.json({success: false, message: "Failed to fetch reviewers"});
    }
});

router.get('/top-reactors', async (req, res) => {
    const data = await badgesService.fetchTopReactorsAndUpdateEarn();
    if (data) {
        console.log(data);
        res.json({success: true, names: data.nicknames, newEarns: data.earns});
    } else {
        res.json({success: false, message: "Failed to fetch top reactors"});
    }
});

router.get('/top-achievers', async (req, res) => {
    const data = await badgesService.fetchTopAchieversAndUpdateEarn();
    if (data) {
        console.log(data);
        res.json({success: true, names: data.nicknames, newEarns: data.earns});
    } else {
        res.json({success: false, message: "Failed to fetch top achievers"});
    }
});

module.exports = router;




