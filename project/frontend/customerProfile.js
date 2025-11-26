
async function fetchAndDisplayProfile() {
    const nickname = document.getElementById('c-nickname');
    const email = document.getElementById('c-email');
    const message = document.getElementById('msg');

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

async function fetchAndDisplayBadges() {
    const badgeList = document.getElementById('profile-badges');
    const response = await fetch('/user-badges', {
        method: 'GET'
    });
    const responseData = await response.json();
    console.log(responseData.badges);
    responseData.badges.forEach((badge) => {
        const item = document.createElement("li");
        item.innerText = badge.BNAME + " - " + badge.CRITERIA;
        badgeList.append(item);
    })

    if (responseData.badges.length === 0) {
        console.log('no badges!');
        const msg = document.getElementById('no-badge');
        msg.classList.remove('d-none');
    }
}

async function fetchAndDisplayNumReviews() {
    const num = document.getElementById('num-review');
    const response = await fetch('/count-review', {
        method: 'GET'
    });
    const responseData = await response.json();
    console.log(responseData);
    num.innerText = responseData.count;
}

async function logout() {
    window.location.href = "login.html";
}

window.onload = function () {
    console.log("successfully loaded!")
    fetchProfileData();
    document.getElementById('logout-btn').addEventListener("click", logout);
}

function fetchProfileData() {
    fetchAndDisplayProfile();
    fetchAndDisplayBadges();
    fetchAndDisplayNumReviews();
}
