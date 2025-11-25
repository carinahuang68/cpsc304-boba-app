document.addEventListener('DOMContentLoaded', () => {
    const reviewsList = document.getElementById('reviewsList');
    const loadMoreBtn = document.getElementById('loadMore');

    const reviewForm = document.getElementById('reviewForm');
    const postStatus = document.getElementById('postStatus');
    const cancelPostBtn = document.getElementById('cancelPost');
    const postFormSection = document.getElementById('postForm');

    const conditionsContainer = document.getElementById('conditionsContainer');
    const addConditionBtn = document.getElementById('addCondition');
    const runSelectionBtn = document.getElementById('runSelection');

    if (!reviewsList) return;
    if (loadMoreBtn) loadMoreBtn.style.display = 'none'; // no pagination for now

    // ---------- render helpers ----------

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
            let whenText = '';
            if (postDate instanceof Date) {
                whenText = postDate.toLocaleString();
            } else if (postDate) {
                whenText = String(postDate);
            }

            const card = document.createElement('div');
            card.className = 'review-card';
            const formattedDate = postDate ? formatDate(postDate) : '';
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
                    ${formattedDate ? `${formattedDate}` : ''}
                    ${formattedDate ? ' | ' : ''}

                    Size: ${drinkSize || 'N/A'} |
                    Ice: ${iceLevel ?? 'N/A'} |
                    Sugar: ${sugarLevel ?? 'N/A'} |
                    Topping: ${extraTopping || 'None'} |
                    Price: $${price}
                    </small>
                </div>
            `;
            reviewsList.appendChild(card);
        });
    }


    // ---------- build one condition row ----------

    function createConditionRow() {
        if (!conditionsContainer) return;
        const row = document.createElement('div');
        row.className = 'condition-row';

        // AND/OR
        const logic = document.createElement('select');
        logic.className = 'cond-logic';
        ['AND', 'OR'].forEach(v => {
            const o = document.createElement('option');
            o.value = v;
            o.textContent = v;
            logic.appendChild(o);
        });

        // Field (no user email)
        const field = document.createElement('select');
        field.className = 'cond-field';
        [
            ['rating', 'Rating'],
            ['shopName', 'Shop name'],
            ['drinkName', 'Drink name']
        ].forEach(([val, text]) => {
            const o = document.createElement('option');
            o.value = val;
            o.textContent = text;
            field.appendChild(o);
        });

        // Operator (depends on field)
        const op = document.createElement('select');
        op.className = 'cond-operator';

        function setOperatorsForField(fieldValue) {
            op.innerHTML = '';

            if (fieldValue === 'rating') {
                // numeric operators
                ['=', '>', '<', '>=', '<='].forEach(v => {
                    const o = document.createElement('option');
                    o.value = v;       // sent to backend
                    o.textContent = v; // displayed
                    op.appendChild(o);
                });
            } else if (fieldValue === 'shopName' || fieldValue === 'drinkName') {
                // text operators: is (=) or contains (LIKE)
                const ops = [
                    { value: '=', label: 'is' },
                    { value: 'LIKE', label: 'contains' }
                ];
                ops.forEach(item => {
                    const o = document.createElement('option');
                    o.value = item.value;      // '=', 'LIKE' for backend
                    o.textContent = item.label; // "is", "contains" in UI
                    op.appendChild(o);
                });
            }
        }

        // initial operators for default field
        setOperatorsForField(field.value);

        // when field changes, change operator options
        field.addEventListener('change', () => {
            setOperatorsForField(field.value);
        });

        // Value input
        const valInput = document.createElement('input');
        valInput.type = 'text';
        valInput.className = 'cond-value';
        valInput.placeholder = 'Value';

        // Remove button
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.textContent = '✕';
        removeBtn.addEventListener('click', () => {
            conditionsContainer.removeChild(row);
        });

        // First row: AND/OR not needed
        if (conditionsContainer.children.length === 0) {
            logic.disabled = true;
        }

        row.appendChild(logic);
        row.appendChild(field);
        row.appendChild(op);
        row.appendChild(valInput);
        row.appendChild(removeBtn);
        conditionsContainer.appendChild(row);
    }

    if (addConditionBtn && conditionsContainer) {
        addConditionBtn.addEventListener('click', createConditionRow);
        // Start with one empty row so user sees something
        createConditionRow();
    }

    // ---------- run filters ----------

    async function runSelection() {
        if (!conditionsContainer) return;
        const rows = Array.from(conditionsContainer.getElementsByClassName('condition-row'));
        const filters = [];

        rows.forEach((row, idx) => {
            const logicEl = row.querySelector('.cond-logic');
            const fieldEl = row.querySelector('.cond-field');
            const opEl = row.querySelector('.cond-operator');
            const valEl = row.querySelector('.cond-value');

            const valueRaw = valEl.value.trim();
            if (valueRaw === '') return; // skip empty rows

            const field = fieldEl.value;
            const operator = opEl.value;
            const logic = idx === 0 ? 'AND' : (logicEl.value || 'AND');

            let value = valueRaw;
            if (field === 'rating') {
                const parsed = Number(valueRaw);
                if (!Number.isInteger(parsed)) return; // invalid rating, skip row
                value = parsed;
            }

            filters.push({ field, operator, logic, value });
        });

        reviewsList.innerHTML = '<p>Loading reviews...</p>';

        try {
            const res = await fetch('/reviews/selection', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filters })
            });

            if (!res.ok) {
                reviewsList.innerHTML = `<p>Error running filters (status ${res.status}).</p>`;
                return;
            }

            const data = await res.json();
            renderReviews(data, 'No reviews match these filters.');
        } catch {
            reviewsList.innerHTML = '<p>Error running filters (network).</p>';
        }
    }

    if (runSelectionBtn) {
        runSelectionBtn.addEventListener('click', runSelection);
    }

    // ---------- post review ----------

    if (reviewForm && postStatus) {
        reviewForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const data = {
                shopName: document.getElementById('shopInput').value,
                drinkName: document.getElementById('drinkInput').value,
                rating: parseInt(document.getElementById('ratingInput').value),
                reviewComment: document.getElementById('textInput').value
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
                    // Reload using current filters (or no filters if none filled)
                    runSelection();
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

    // ---------- initial load: no filters = latest 10 ----------
    runSelection();
});