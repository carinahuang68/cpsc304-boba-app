window.addEventListener('DOMContentLoaded', async () => {
    const navbar = document.getElementById('navbar');
    if (!navbar) return; // stop if the page doesn't have a navbar
    const header = document.getElementById('header');
    header.innerHTML = `<header class="text-center py-3">
                            <div class="h1 m-0 fw-bold">⭐️ CPSC 304 Boba App 🧋</div>
                        </header>`;

    try {
        const res = await fetch('/user', {
            method: 'GET',
            credentials: 'include'
        });

        const data = await res.json();

        let html = '';

        if (data.user) {
            if (!("VERIFIED" in data.user)) { // customer
                html = `
                    <nav class="text-center mb-4">
                        <div class="d-inline-flex gap-4">
                            <a href="/homepage.html" class="fw-semibold">Home</a>
                            <a href="/shops.html" class="fw-semibold">Shops</a>
                            <a href="/badges.html" class="fw-semibold" id="badge-link">Badges</a>
                            <a href="/customerProfile.html" class="fw-semibold">Profile</a>
                        </div>
                    </nav>`;
            } else { // shop owner
                html = `
                    <nav class="text-center mb-4">
                        <div class="d-inline-flex gap-4">
                            <a href="/homepage.html" class="fw-semibold">Home</a>
                            <a href="/shops.html" class="fw-semibold">Shops</a>
                            <a href="/badges.html" class="fw-semibold" id="badge-link">Badges</a>
                            <a href="/shopOwnerProfile.html" class="fw-semibold">Profile</a>
                        </div>
                    </nav>`;
            }
        } else { // not logged in
            html = `
                <nav class="text-center mb-4">
                    <div class="d-inline-flex gap-4">
                        <a href="/homepage.html" class="fw-semibold">Home</a>
                        <a href="/shops.html" class="fw-semibold">Shops</a>
                        <a href="/badges.html" class="fw-semibold" id="badge-link">Badges</a>
                        <a href="/login.html" class="fw-semibold">Login</a>
                    </div>
                </nav>`;
        }

        navbar.innerHTML = html;

    } catch (err) {
        console.error("Failed to load navbar:", err);
        navbar.innerHTML = '<p>Failed to load navbar</p>';
    }
});
