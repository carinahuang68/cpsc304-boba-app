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
        console.log(req.session.user);
        console.log(req.session.user.SHOPNAME);
        res.json({success: true, user: req.session.user})
    } else {
        console.log("failed");
        res.json({success: false, message: "Failed to fetch user"});
    }
});



module.exports = router;