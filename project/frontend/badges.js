let updated = 0;

window.onload = function () {
    console.log('successfully loaded!');
    document.getElementById('search').addEventListener('submit', searchBadge);
    setUpBadges();
}

const badges = [
    {
        bname: "Reviewer Lv1",
        criteria: "Wrote first review",
        path: "/reviewers1"
    },
    {
        bname: "Top Reactor",
        criteria: "Reacted to all reviews",
        path: "/top-reactors"
    },
    {
        bname: "Top Achiever",
        criteria: "Earned the most number of badges",
        path: "/top-achievers"
    }
]

async function setUpBadges() {
    const badgeList = document.getElementById('badge-list');
    
    for (let badge of badges) {
        const div = document.createElement('div');
        // div.classList.add('pt-4');
        div.className = 'p-4 bg-white border rounded w-50 mb-3';
        const bname = document.createElement('h2');
        bname.textContent = badge.bname;
        const criteria = document.createElement('p');
        criteria.textContent = badge.criteria;
        const button = document.createElement('button');
        button.className = 'btn btn-info btn-sm';
        button.textContent = 'Get Achievers';
        button.addEventListener('click', () => {
            fetchAndDisplayAchievers(badge.path, criteria);
            button.classList.add('d-none');
        })
        div.append(bname, criteria, button);
        badgeList.append(div);
    }
}

async function fetchAndDisplayAchievers(path, element) {
    console.log(path);
    const response = await fetch(path, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    const responseData = await response.json();
    const nextElement = element.nextElementSibling;
    if (nextElement && (nextElement.tagName === 'UL' || nextElement.tagName === 'P')) {
        nextElement.remove();
        console.log('item has been removed');
    }
    if (responseData.newEarns.length != 0) {
        const message = document.getElementById('update-earn-msg');
        const earns = responseData.newEarns;
        message.classList.remove('d-none');
        const inserts = document.getElementById('inserts');
        for (let earn of earns) {
            const li = document.createElement('li');
            li.innerText = `Inserted tuple ('${earn.email}', '${earn.bname}') into Earn`;
            inserts.append(li);
        }
        
    } 
    if (responseData.names.length == 0) {
        const message = document.createElement("p");
        message.classList.add('text-danger');
        message.textContent = "No achievers found. Be the first!"
        element.after(message);
    } else {
        const newList = document.createElement('ul');
        responseData.names.forEach(name => {
            const item = document.createElement('li');
            item.textContent = name;
            newList.append(item);
        });
        element.after(newList);
    }
    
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

