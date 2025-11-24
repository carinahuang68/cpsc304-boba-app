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
        const data = await response.json();
        console.log(data);
        if (data.user) {
            console.log(data.user);
            console.log(data.user.NICKNAME);
            nickname.textContent = data.user.NICKNAME;
            email.textContent = data.user.EMAIL;
            verified.textContent = data.user.VERIFIED;
            shop.textContent = data.user.SHOPNAME;
        } else {
            console.log("failed in html");
            message.classList.add('text-danger');
            message.textContent = data.message;
        }
}

async function logout() {
    window.location.href = "login.html";
}

window.onload = function() {
    console.log("successfully loaded!")
    fetchAndDisplayProfile();
    document.getElementById('logout-btn').addEventListener("click", logout);
}
