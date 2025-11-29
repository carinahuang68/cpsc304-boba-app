let user;

async function fetchAndDisplayProfile() {
    const nickname = document.getElementById('s-nickname');
    const email = document.getElementById('s-email');
    const verified = document.getElementById('verified');
    const shop = document.getElementById('s-shop');
    const message = document.getElementById('msg');

        const response = await fetch('/user', {
            method: 'GET',
            credentials: 'include'
        });
        data = await response.json();
        user = data.user;
        console.log(data);
        if (data.user) {
            nickname.textContent = user.NICKNAME;
            email.textContent = user.EMAIL;
            verified.textContent = user.VERIFIED;
            shop.textContent = user.SHOPNAME;
        } else {
            console.log("failed in html");
            message.classList.add('text-danger');
            message.textContent = data.message;
        }
}

async function logout() {
    window.location.href = "login.html";
}

async function manageShop() {
    window.location.href = `/shopDetail.html?shopName=${encodeURIComponent(user.SHOPNAME)}`;
}

window.onload = function() {
    console.log("successfully loaded!")
    fetchAndDisplayProfile();
    document.getElementById('logout-btn').addEventListener("click", logout);
    document.getElementById('manage-shop-btn').addEventListener('click', manageShop);
}


