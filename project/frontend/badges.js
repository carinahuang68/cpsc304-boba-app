let updated = 0;

window.onload = function () {
    console.log('successfully loaded!');
    document.getElementById('search').addEventListener('submit', searchBadge);
}


async function searchBadge(e) {
    e.preventDefault();
    const message = document.getElementById('earn-msg');
    message.classList.add('d-none');
    const nameValue = document.getElementById('search-name').value;
    const response = await fetch(`/customer-badges?name=${encodeURIComponent(nameValue)}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    const responseData = await response.json();
    const list = document.getElementById('badges');
    if (list.childElementCount != 0) {
        list.innerHTML = '';
    }
    if (responseData.badges.length == 0) {
        message.classList.remove('d-none');
    } else {
        responseData.badges.forEach(badge => {
            const item = document.createElement('li');
            item.textContent = badge;
            list.append(item);
        });
        document.getElementById('name').textContent = nameValue;
        const searchResult = document.getElementById('search-result');
        searchResult.classList.remove('d-none');
        document.getElementById('close-btn').addEventListener('click', () => {
            searchResult.classList.add('d-none');
            list.innerHTML = ''; // remove all list item
        })
    }
    document.getElementById('search-name').value = '';
}

