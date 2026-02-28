/* --- SHARED THEME LOGIC --- */
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// 1. Initialize Theme from LocalStorage
const savedTheme = localStorage.getItem('theme') || 'dark'; // Default to dark
if (savedTheme === 'dark') {
    body.classList.add('dark-mode');
}

// 2. Toggle Event
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        const currentTheme = body.classList.contains('dark-mode') ? 'dark' : 'light';
        localStorage.setItem('theme', currentTheme);

        // If there's a chart on the page, we need to refresh it (for dashboard)
        if (typeof updateChartColors === "function") {
            updateChartColors(body.classList.contains('dark-mode'));
        }
    });
}

/* --- DATA HELPER --- */
// This fetches your transactions from the browser's memory
function getTransactions() {
    return JSON.parse(localStorage.getItem('transactions')) || [];
}

function saveTransactions(data) {
    localStorage.setItem('transactions', JSON.stringify(data));
}