document.addEventListener('DOMContentLoaded', () => {
    const togglePostBtn = document.getElementById('togglePost');
    const postFormSection = document.getElementById('postForm');
    const cancelPostBtn = document.getElementById('cancelPost');
    const reviewForm = document.getElementById('reviewForm');
    const postStatus = document.getElementById('postStatus');
    const reviewsList = document.getElementById('reviewsList');
    const loadMoreBtn = document.getElementById('loadMore');

    const shopFilter = document.getElementById('f-shop');
    const ratingFilter = document.getElementById('f-rating');
    const timeFilter = document.getElementById('f-time');
    const applyFiltersBtn = document.getElementById('applyFilters');

    let reviewsOffset = 0;
    const reviewsLimit = 5;

    togglePostBtn.addEventListener('click', () => {
        postFormSection.setAttribute('aria-hidden', false);
    });

    cancelPostBtn.addEventListener('click', () => {
        postFormSection.setAttribute('aria-hidden', true);
        reviewForm.reset();
        postStatus.textContent = '';
    });

    reviewForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const data = {
            shopName: document.getElementById('shopInput').value,
            drinkName: document.getElementById('drinkInput').value,
            rating: parseInt(document.getElementById('ratingInput').value),
            reviewComment: document.getElementById('textInput').value
        };

        const res = await fetch('/reviews/insert', {
            method: 'POST',
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify(data)
        });

        const result = await res.json();
        postStatus.textContent = result.success ? "Review posted!" : "Error posting review";

        if (result.success) {
            reviewForm.reset();
            loadReviews(true); // reload from start
        }
    });

    async function loadReviews(reset = false) {
    if (reset) reviewsOffset = 0;

    const params = new URLSearchParams({
        shopName: shopFilter.value,
        rating: ratingFilter.value,
        time: timeFilter.value,
        offset: reviewsOffset,
        limit: reviewsLimit
    });

    const res = await fetch(`/reviews/search?${params.toString()}`);
    const data = await res.json();

    if (reset) reviewsList.innerHTML = '';

    data.forEach(r => {
        const card = document.createElement('div');
        card.className = 'review-card';
        card.innerHTML = `
            <div class="review-header">
                <strong>${r.POST_EMAIL || r.post_email}</strong> reviewed <em>${r.DRINKNAME || r.drinkName}</em> at <strong>${r.SHOPNAME || r.shopName}</strong>
                <span class="rating">${r.RATING || r.rating}/5</span>
            </div>
            <div class="review-body">
                <p>${r.REVIEWCOMMENT || r.reviewComment}</p>
            </div>
            <div class="review-footer">
                <small>Reactions: Like ${r.LIKECOUNT || r.Like || 0}, Love ${r.LOVECOUNT || r.Love || 0}, Laugh ${r.LAUGHCOUNT || r.Laugh || 0}, Wow ${r.WOWCOUNT || r.Wow || 0}</small>
            </div>
        `;
        reviewsList.appendChild(card);
    });

    reviewsOffset += data.length;
    loadMoreBtn.style.display = data.length < reviewsLimit ? 'none' : 'block';
}


    loadMoreBtn.addEventListener('click', () => loadReviews());

    applyFiltersBtn.addEventListener('click', () => loadReviews(true));

    // initial load
    loadReviews();
});
