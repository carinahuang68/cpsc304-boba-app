let updated = 0;

window.onload = function () {
    console.log('successfully loaded!');
    document.getElementById('seach').addEventListener('submit', searchBadge);
}


async function searchBadge(e) {
    e.preventDefault();
}