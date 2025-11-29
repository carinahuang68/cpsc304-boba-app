document.addEventListener('DOMContentLoaded', () => {
    const reviewsList = document.getElementById('reviewsList');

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

    // top shops list rendering
    function renderTopShops(rows) {
        if (!topShopsList) return;

        if (!rows || rows.length === 0) {
            topShopsList.innerHTML = '<p>No top shops (rating >= 4.0) found.</p>';
            return;
        }

        topShopsList.innerHTML = '';
        const list = document.createElement('ul');
        list.className = 'topshops-ul';

        rows.forEach((r) => {
            const shopName = r.SHOPNAME;
            const avgRating = r.AVGRATING;
            const numReviews = r.NUMREVIEWS;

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

    // update reaction counts per review
    async function loadReactionCounts() {
        const containers = document.querySelectorAll('.review-reactions');
        if (!containers.length) return;

        // first reset all to 0
        containers.forEach((container) => {
            const likeSpan = container.querySelector('.count-like');
            const loveSpan = container.querySelector('.count-love');
            const wowSpan = container.querySelector('.count-wow');
            const laughSpan = container.querySelector('.count-laugh');

            if (likeSpan) likeSpan.textContent = '0';
            if (loveSpan) loveSpan.textContent = '0';
            if (wowSpan) wowSpan.textContent = '0';
            if (laughSpan) laughSpan.textContent = '0';
        });

        try {
            const res = await fetch('/reactions/summary');
            if (!res.ok) return;

            const data = await res.json();

            // render every row returned by GROUP BY query
            data.forEach((row) => {
                const reviewID = row.REVIEWID;
                const emoji = row.EMOJI;
                const num = row.NUMREACTIONS;

                const container = document.querySelector(
                    `.review-reactions[data-review-id="${reviewID}"]`,
                );
                if (!container) return;

                let span = null;
                if (emoji === 'Like') {
                    span = container.querySelector('.count-like');
                } else if (emoji === 'Love') {
                    span = container.querySelector('.count-love');
                } else if (emoji === 'Wow') {
                    span = container.querySelector('.count-wow');
                } else if (emoji === 'Laugh') {
                    span = container.querySelector('.count-laugh');
                }
                if (span) {
                    span.textContent = String(num);
                }
            });
        } catch (err) {
            console.error('Error loading reaction summary:', err);
        }
    }

    // send a reaction (reactionID not used, only reviewID and emoji)
    async function sendReaction(reviewID, label) {
        try {
            const res = await fetch('/reactions/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reviewID, emoji: label }),
            });
            const result = await res.json();

            if (result.alreadyReacted) {
                alert('You already reacted to this review. Clear your reaction first if you want to change it.');
                return;
            }
            if (!result.success) {
                alert('Error adding reaction.');
                return;
            }

            await loadReactionCounts();
        } catch (err) {
            console.error('Error sending reaction:', err);
            alert('Error adding reaction.');
        }
    }

    // clear a reaction
    async function clearReaction(reviewID) {
        try {
            const res = await fetch('/reactions/clear', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reviewID }),
            });
            const result = await res.json();

            if (!result.success) {
                alert('No reaction to clear or error clearing reaction.');
                return;
            }

            await loadReactionCounts();
        } catch (err) {
            console.error('Error clearing reaction:', err);
            alert('Error clearing reaction.');
        }
    }

    // load shop list for posting reviews
    async function loadShops() {
        if (!shopSelect) return;
        try {
            const res = await fetch('/reviews/shops');
            if (!res.ok) {
                console.error('Failed to load shops');
                return;
            }
            const shops = await res.json();

            shopSelect.innerHTML = '<option value="">Select a shop</option>';

            shops.forEach((name) => {
                const opt = document.createElement('option');
                opt.value = name;
                opt.textContent = name;
                shopSelect.appendChild(opt);
            });

            if (drinkSelect) {
                drinkSelect.innerHTML = '<option value="">Select a shop first</option>';
                drinkSelect.disabled = true;
            }
        } catch (err) {
            console.error('Error loading shops:', err);
        }
    }

    // load drinks when a shop is chosen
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
            const drinks = await res.json();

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

    if (shopSelect && drinkSelect) {
        shopSelect.addEventListener('change', () => {
            const shopName = shopSelect.value;
            loadDrinksForShop(shopName);
        });
    }

    loadShops();

    // date formatting for reviews
    function formatDate(dt) {
        try {
            const d = new Date(dt);
            if (isNaN(d)) return '';
            return d.toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        } catch {
            return '';
        }
    }

    // render review cards
    function renderReviews(rows) {
        if (!rows || rows.length === 0) {
            reviewsList.innerHTML = '<p>No reviews found.</p>';
            return;
        }

        const template = document.getElementById('review-template');
        if (!template) {
            console.error('review-template not found in DOM');
            return;
        }

        reviewsList.innerHTML = '';

        rows.forEach((r) => {
            // read values from row (Oracle gives UPPERCASE keys)
            const nickname = r.NICKNAME;
            const email = r.POST_EMAIL;
            const displayName = nickname || email || 'Unknown user';

            const drinkName = r.DRINKNAME;
            const shopName = r.SHOPNAME;
            const ratingVal = r.RATING;

            const reviewText = r.REVIEWCOMMENT;

            const iceLevel = r.ICELEVEL;
            const sugarLevel = r.SUGARLEVEL;
            const drinkSize = r.DRINKSIZE;
            const extraTopping = r.EXTRATOPPING;
            const rawPrice = r.PRICE;

            const postDate = r.POSTDATE;
            const formattedDate = postDate ? formatDate(postDate) : '';

            const reviewID = r.REVIEWID;

            const priceText = rawPrice != null ? `$${rawPrice}` : 'N/A';

            // fill review card template
            const frag = template.content.cloneNode(true);

            const authorEl = frag.querySelector('.review-author');
            const drinkEl = frag.querySelector('.review-drink');
            const shopEl = frag.querySelector('.review-shop');
            const ratingEl = frag.querySelector('.review-rating');
            const textEl = frag.querySelector('.review-text');
            const dateEl = frag.querySelector('.review-date');
            const sizeEl = frag.querySelector('.review-size');
            const iceEl = frag.querySelector('.review-ice');
            const sugarEl = frag.querySelector('.review-sugar');
            const toppingEl = frag.querySelector('.review-topping');
            const priceEl = frag.querySelector('.review-price');

            if (authorEl) authorEl.textContent = displayName;
            if (drinkEl) drinkEl.textContent = drinkName;
            if (shopEl) shopEl.textContent = shopName;
            if (ratingEl) ratingEl.textContent = `${ratingVal}/5`;
            if (textEl) textEl.textContent = reviewText;
            if (dateEl) dateEl.textContent = formattedDate;
            if (sizeEl) sizeEl.textContent = drinkSize || 'N/A';
            if (iceEl) iceEl.textContent = iceLevel ?? 'N/A';
            if (sugarEl) sugarEl.textContent = sugarLevel ?? 'N/A';
            if (toppingEl) toppingEl.textContent = extraTopping || 'None';
            if (priceEl) priceEl.textContent = priceText;

            // reactions: hardcode all 4 buttons + clear
            const reactionsDiv = frag.querySelector('.review-reactions');
            if (reactionsDiv && reviewID != null) {
                reactionsDiv.dataset.reviewId = String(reviewID);

                const buttonsWrapper = reactionsDiv.querySelector('.reaction-buttons');

                function makeReactionButton(label, emoji) {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'reaction-btn btn btn-sm btn-outline-secondary rounded-pill me-2';
                    btn.textContent = emoji;
                    btn.addEventListener('click', () => {
                        sendReaction(reviewID, label);
                    });
                    return btn;
                }

                if (buttonsWrapper) {
                    buttonsWrapper.appendChild(makeReactionButton('Like', '👍'));
                    buttonsWrapper.appendChild(makeReactionButton('Love', '❤️'));
                    buttonsWrapper.appendChild(makeReactionButton('Wow', '😮'));
                    buttonsWrapper.appendChild(makeReactionButton('Laugh', '😂'));

                    const clearBtn = document.createElement('button');
                    clearBtn.type = 'button';
                    clearBtn.className = 'reaction-clear-btn btn btn-sm btn-danger rounded-pill ms-1';
                    clearBtn.textContent = 'Clear reaction';
                    clearBtn.addEventListener('click', () => {
                        clearReaction(reviewID);
                    });
                    buttonsWrapper.appendChild(clearBtn);
                }
            }

            reviewsList.appendChild(frag);
        });
    }

    // load reviews from filters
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
            renderReviews(data);
            await loadReactionCounts();
        } catch (err) {
            console.error('Error in loadReviewsFromFilters:', err);
            reviewsList.innerHTML = '<p>Error loading reviews.</p>';
        }
    }

    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', () => {
            loadReviewsFromFilters();
        });
    }

    // post review
    if (reviewForm && postStatus) {
        reviewForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const data = {
                shopName: document.getElementById('shopInput').value,
                drinkName: document.getElementById('drinkInput').value,
                rating: parseInt(document.getElementById('ratingInput').value),
                reviewComment: document.getElementById('textInput').value,
                price:
                    parseFloat(document.getElementById('priceInput').value) ||
                    undefined,
                iceLevel:
                    parseInt(document.getElementById('iceInput').value) ||
                    undefined,
                sugarLevel:
                    parseInt(document.getElementById('sugarInput').value) ||
                    undefined,
                drinkSize: document.getElementById('sizeInput').value,
                extraTopping:
                    document.getElementById('toppingInput').value || undefined,
            };

            try {
                const res = await fetch('/reviews/insert', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data),
                });
                const result = await res.json();
                postStatus.textContent = result.success
                    ? 'Review posted!'
                    : 'Error posting review';

                if (result.success) {
                    reviewForm.reset();
                    loadReviewsFromFilters();
                    loadTopShops();
                }
            } catch (err) {
                console.error('Error posting review:', err);
                postStatus.textContent = 'Error posting review.';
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