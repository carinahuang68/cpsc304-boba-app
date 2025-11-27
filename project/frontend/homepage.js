document.addEventListener('DOMContentLoaded', () => {
    const reviewsList = document.getElementById('reviewsList');
    const loadMoreBtn = document.getElementById('loadMore');

    const shopFilter = document.getElementById('f-shop');
    const drinkFilter = document.getElementById('f-drink');
    const ratingFilter = document.getElementById('f-rating');
    const applyFiltersBtn = document.getElementById('applyFilters');

    const reviewForm = document.getElementById('reviewForm');
    const postStatus = document.getElementById('postStatus');
    const cancelPostBtn = document.getElementById('cancelPost');
    const postFormSection = document.getElementById('postForm');

    const shopSelect = document.getElementById('shopInput');
    const drinkSelect = document.getElementById('drinkInput');

    const topShopsList = document.getElementById('topShopsList');


    if (!reviewsList) return;
    if (loadMoreBtn) loadMoreBtn.style.display = 'none';

    // ---------- Aggregation with GROUP BY and HAVING: render top shops ----------
    function renderTopShops(rows) {
        if (!topShopsList) return;

        if (!rows || rows.length === 0) {
            topShopsList.innerHTML = '<p>No shops meet this rating threshold.</p>';
            return;
        }

        topShopsList.innerHTML = '';
        const list = document.createElement('ul');
        list.className = 'topshops-ul';

        rows.forEach((r) => {
            const shopName = r.SHOPNAME || r.shopName;
            const avgRating = r.AVGRATING ?? r.avgRating;
            const numReviews = r.NUMREVIEWS ?? r.numReviews;

            const li = document.createElement('li');
            li.innerHTML = `
      <strong>${shopName}</strong>
      — average rating: ${Number(avgRating).toFixed(2)}
      (${numReviews} review${numReviews === 1 ? '' : 's'})
    `;
            list.appendChild(li);
        });

        topShopsList.appendChild(list);
    }


    // ---------- Aggregation with GROUP BY and HAVING: load top shops from backend ----------
    async function loadTopShops() {
        if (!topShopsList) return;

        topShopsList.innerHTML = '<p>Loading top shops...</p>';

        try {
            const res = await fetch('/reviews/top-shops');
            if (!res.ok) {
                topShopsList.innerHTML = '<p>Error loading top shops.</p>';
                return;
            }
            const data = await res.json();
            renderTopShops(data);
        } catch (err) {
            console.error('Error loading top shops:', err);
            topShopsList.innerHTML = '<p>Error loading top shops.</p>';
        }
    }



    // ---------- INSERT to PostedReview: load shops into dropdown ----------
    async function loadShops() {
        if (!shopSelect) return;
        try {
            const res = await fetch('/reviews/shops');
            if (!res.ok) {
                console.error('Failed to load shops');
                return;
            }
            const shops = await res.json(); // array of strings

            // clear existing options
            shopSelect.innerHTML = '<option value="">Select a shop</option>';

            shops.forEach((name) => {
                const opt = document.createElement('option');
                opt.value = name;
                opt.textContent = name;
                shopSelect.appendChild(opt);
            });

            // disable drink select until a shop is chosen
            if (drinkSelect) {
                drinkSelect.innerHTML = '<option value="">Select a shop first</option>';
                drinkSelect.disabled = true;
            }
        } catch (err) {
            console.error('Error loading shops:', err);
        }
    }

    // ---------- INSERT to PostedReview: load drinks for a chosen shop into dropdown ----------
    async function loadDrinksForShop(shopName) {
        if (!drinkSelect) return;
        if (!shopName) {
            drinkSelect.innerHTML = '<option value="">Select a shop first</option>';
            drinkSelect.disabled = true;
            return;
        }
        try {
            const params = new URLSearchParams({ shopName });
            const res = await fetch(`/reviews/drinks?${params.toString()}`);
            if (!res.ok) {
                console.error('Failed to load drinks');
                return;
            }
            const drinks = await res.json(); // array of strings

            drinkSelect.innerHTML = '<option value="">Select a drink</option>';
            drinks.forEach((name) => {
                const opt = document.createElement('option');
                opt.value = name;
                opt.textContent = name;
                drinkSelect.appendChild(opt);
            });
            drinkSelect.disabled = false;
        } catch (err) {
            console.error('Error loading drinks:', err);
        }
    }

    // when shop changes, reload drinks
    if (shopSelect && drinkSelect) {
        shopSelect.addEventListener('change', () => {
            const shopName = shopSelect.value;
            loadDrinksForShop(shopName);
        });
    }

    // initial load of shops on page load
    loadShops();


    // ---------- helper: date formating for reviews ----------
    function formatDate(dt) {
        try {
            const d = new Date(dt);
            if (isNaN(d)) return '';
            return d.toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return '';
        }
    }

    // ---------- helper: render reviews ----------
    function renderReviews(rows, emptyMsg) {
        if (!rows || rows.length === 0) {
            reviewsList.innerHTML = `<p>${emptyMsg}</p>`;
            return;
        }
        reviewsList.innerHTML = '';
        rows.forEach(r => {
            const nickname = r.NICKNAME || r.nickname;
            const email = r.POST_EMAIL || r.post_email;
            const displayName = nickname || email || 'Unknown user';

            const drinkName = r.DRINKNAME || r.drinkName;
            const shopName = r.SHOPNAME || r.shopName;
            const rating = r.RATING || r.rating;

            const reviewText = r.REVIEWCOMMENT || r.reviewComment;

            const iceLevel = r.ICELEVEL ?? r.iceLevel;
            const sugarLevel = r.SUGARLEVEL ?? r.sugarLevel;
            const drinkSize = r.DRINKSIZE || r.drinkSize;
            const extraTopping = r.EXTRATOPPING || r.extraTopping;
            const price = r.PRICE ?? r.price;

            const postDate = r.POSTDATE || r.postDate;
            const formattedDate = postDate ? formatDate(postDate) : '';

            const card = document.createElement('div');
            card.className = 'review-card';
            card.innerHTML = `
        <div class="review-header">
          <strong>${displayName}</strong>
          reviewed <em>${drinkName}</em>
          at <strong>${shopName}</strong>
          <span class="rating">${rating}/5</span>
        </div>

        <div class="review-body">
          <p>${reviewText}</p>
        </div>

        <div class="review-footer">
          <small>
            ${formattedDate ? `${formattedDate} | ` : ''}
            Size: ${drinkSize || 'N/A'} |
            Ice: ${iceLevel ?? 'N/A'} |
            Sugar: ${sugarLevel ?? 'N/A'} |
            Topping: ${extraTopping || 'None'} |
            ${price != null ? `Price: $${price}` : ''}
          </small>
        </div>
      `;
            reviewsList.appendChild(card);
        });
    }

    // ---------- load reviews with current simple filters ----------
    async function loadReviewsFromFilters() {
        reviewsList.innerHTML = '<p>Loading reviews...</p>';

        const params = new URLSearchParams();
        if (shopFilter && shopFilter.value.trim() !== '') {
            params.append('shopName', shopFilter.value.trim());
        }
        if (drinkFilter && drinkFilter.value.trim() !== '') {
            params.append('drinkName', drinkFilter.value.trim());
        }
        if (ratingFilter && ratingFilter.value !== '') {
            params.append('rating', ratingFilter.value);
        }

        const url = params.toString()
            ? `/reviews/search?${params.toString()}`
            : '/reviews/search';

        try {
            const res = await fetch(url);
            if (!res.ok) {
                reviewsList.innerHTML = '<p>Error loading reviews.</p>';
                return;
            }
            const data = await res.json();
            renderReviews(data, 'No reviews match these filters.');
        } catch {
            reviewsList.innerHTML = '<p>Error loading reviews (network).</p>';
        }
    }

    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', () => {
            loadReviewsFromFilters();
        });
    }

    // ---------- INSERT to PostedReview: post review ----------
    if (reviewForm && postStatus) {
        reviewForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const data = {
                shopName: document.getElementById('shopInput').value,
                drinkName: document.getElementById('drinkInput').value,
                rating: parseInt(document.getElementById('ratingInput').value),
                reviewComment: document.getElementById('textInput').value,
                price: parseFloat(document.getElementById('priceInput').value) || undefined,
                iceLevel: parseInt(document.getElementById('iceInput').value) || undefined,
                sugarLevel: parseInt(document.getElementById('sugarInput').value) || undefined,
                drinkSize: document.getElementById('sizeInput').value,
                extraTopping: document.getElementById('toppingInput').value || undefined,
            };

            try {
                const res = await fetch('/reviews/insert', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                const result = await res.json();
                postStatus.textContent = result.success ? 'Review posted!' : 'Error posting review';

                if (result.success) {
                    reviewForm.reset();
                    loadReviewsFromFilters();
                    loadTopShops(); 
                }
            } catch {
                postStatus.textContent = 'Network error posting review.';
            }
        });
    }

    if (cancelPostBtn && reviewForm && postStatus && postFormSection) {
        cancelPostBtn.addEventListener('click', () => {
            postFormSection.setAttribute('aria-hidden', 'true');
            reviewForm.reset();
            postStatus.textContent = '';
        });
    }

    loadReviewsFromFilters();
    loadTopShops();
});
