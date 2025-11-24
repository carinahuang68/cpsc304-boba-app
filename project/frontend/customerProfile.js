async function fetchAndDisplayProfile() {
    const nickname = document.getElementById('c-nickname');
    const email = document.getElementById('c-email');

        const response = await fetch('/user', {
            method: 'GET',
            credentials: 'include'
        });
        const data = await response.json();
        if (data.user) {
            nickname.textContent = data.user.NICKNAME;
            email.textContent = data.user.EMAIL;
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
