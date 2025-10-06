if (navigator.serviceWorker) {
    navigator.serviceWorker.register('sw.js').then(function(registration){});
}

// HEADER
document.addEventListener('DOMContentLoaded', async() => {
    const header = document.getElementById('header');
    const response = await fetch('./header.html');
    header.innerHTML = await response.text();
    const loginButton = document.getElementById('login-button');
    const userSession = document.getElementById('user-session');
    const nameLabel = document.getElementById('name-label');
    const lineStatus = document.getElementById('line-status');
    const logoutButton = document.getElementById('logout-button');
    const authenticatedUser = JSON.parse(localStorage.getItem('authenticatedUser'));

    if (authenticatedUser) {
        loginButton.classList.add('hidden');
        userSession.classList.remove('hidden');
        userSession.classList.add('flex');
        nameLabel.textContent = authenticatedUser.name;

        logoutButton.addEventListener('click', () => {
            localStorage.removeItem('authenticatedUser');
            window.location.href = './login.html';
        });
    }

    function onlineOrOffline() {
        if (navigator.onLine) {
            lineStatus.textContent = '🟢Online';
            lineStatus.classList.remove('text-red-500');
            lineStatus.classList.add('text-green-500');
        } else {
            lineStatus.textContent = '🔴Offline';
            lineStatus.classList.remove('text-green-500');
            lineStatus.classList.add('text-red-500');
        }
    }
    onlineOrOffline();

    window.addEventListener('online', onlineOrOffline());
    window.addEventListener('offline', onlineOrOffline());
});