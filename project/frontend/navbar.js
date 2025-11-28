window.onload = async function loadNavbar() {
    const navbar = document.getElementById('navbar');
    const res = await fetch('/user', {
        method: 'GET',
        credentials: 'include'
    })

    const data = await res.json();

    let html = '';

    if (data.user) {
        if (!("VERIFIED" in data.user)) { // customer
            html = `<nav class="text-center mb-4">
                    <div class="d-inline-flex gap-4">
                        <a href="/homepage.html" class="fw-semibold">Home</a>
                        <a href="/shops.html" class="fw-semibold">Shops</a>
                        <a href="/badges.html" class="fw-semibold" id="badge-link">Badges</a>
                        <a href="/customerProfile.html" class="fw-semibold">Profile</a>
                    </div>
                    </nav>`;
        } else { // shop owner
            html = `<nav class="text-center mb-4">
                    <div class="d-inline-flex gap-4">
                        <a href="/homepage.html" class="fw-semibold">Home</a>
                        <a href="/shops.html" class="fw-semibold">Shops</a>
                        <a href="/badges.html" class="fw-semibold" id="badge-link">Badges</a>
                        <a href="/shopOwnerProfile.html" class="fw-semibold">Profile</a>
                    </div>
                    </nav>`;
        }
    } else { // not logged in
        html = `<nav class="text-center mb-4">
                    <div class="d-inline-flex gap-4">
                        <a href="/homepage.html" class="fw-semibold">Home</a>
                        <a href="/shops.html" class="fw-semibold">Shops</a>
                        <a href="/badges.html" class="fw-semibold" id="badge-link">Badges</a>
                        <a href="/login.html" class="fw-semibold">Login</a>
                    </div>
                </nav>`;
    }
    navbar.innerHTML = html;
}