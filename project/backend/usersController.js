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



module.exports = router;