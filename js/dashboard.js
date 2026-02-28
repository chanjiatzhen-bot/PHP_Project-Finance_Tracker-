/* =======================================================
   DASHBOARD MASTER SCRIPT (SQL VERSION)
   ======================================================= */

// Global variables to store chart instances (prevents "Giant Bar" bug)
let incExpChartInstance = null;
let categoryChartInstance = null;

// Start everything when page loads
document.addEventListener('DOMContentLoaded', () => {
    initDashboard();
});

async function initDashboard() {
    try {
        // 1. Fetch real data from your SQL Database via PHP
        const response = await fetch('api.php');
        const transactions = await response.json();

        // 2. Run Calculations (Current Month vs Previous Month)
        const totals = calculateTotals(transactions);

        // 3. Update the RM numbers on the screen
        updateUI(totals);

        // 4. Render the Lists and Charts using the SQL data
        renderRecentList(transactions);
        renderIncomeExpenseChart(totals);
        renderCategoryChart(transactions);

    } catch (error) {
        console.error("Database connection failed:", error);
    }
}

function calculateTotals(transactions) {
    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();

    let prevMonth = curMonth - 1;
    let prevYear = curYear;
    if (prevMonth < 0) { prevMonth = 11; prevYear--; }

    let data = { balance: 0, curInc: 0, curExp: 0, prevInc: 0, prevExp: 0 };

    transactions.forEach(t => {
        const amount = parseFloat(t.amount);
        data.balance += amount;

        // SQL usually returns YYYY-MM-DD. 
        // If your date is different, adjust the split('-') below
        const dateParts = t.date.includes('-') ? t.date.split('-') : t.date.split('/');
        
        // Handling YYYY-MM-DD format from SQL
        const ty = parseInt(dateParts[0]);
        const tm = parseInt(dateParts[1]) - 1;

        if (ty === curYear && tm === curMonth) {
            if (amount > 0) data.curInc += amount;
            else data.curExp += Math.abs(amount);
        } else if (ty === prevYear && tm === prevMonth) {
            if (amount > 0) data.prevInc += amount;
            else data.prevExp += Math.abs(amount);
        }
    });
    return data;
}

function updateUI(data) {
    document.getElementById('total-balance').innerText = `RM ${data.balance.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`;
    document.getElementById('total-income').innerText = `RM ${data.curInc.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`;
    document.getElementById('total-expense').innerText = `RM ${data.curExp.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`;

    document.getElementById('income-prev').innerText = `Previous: RM ${data.prevInc.toLocaleString()}`;
    document.getElementById('expense-prev').innerText = `Previous: RM ${data.prevExp.toLocaleString()}`;
}

function renderRecentList(transactions) {
    const list = document.getElementById('recent-transaction-list');
    if (!list) return;
    if (transactions.length === 0) return;

    document.getElementById('empty-state').style.display = 'none';
    
    // Show only the 4 most recent transactions from SQL
    list.innerHTML = transactions.slice(0, 4).map(t => {
        const amount = parseFloat(t.amount);
        return `
            <li style="display: flex; justify-content: space-between; padding: 1.2rem 0; border-bottom: 1px solid var(--border);">
                <p style="font-weight: 600; font-size: 1.4rem;">${t.description}</p>
                <span style="font-weight: 700; font-size: 1.4rem; color: ${amount > 0 ? 'var(--income)' : 'var(--expense)'}">
                    ${amount > 0 ? '+' : '-'} RM ${Math.abs(amount).toFixed(2)}
                </span>
            </li>
        `;
    }).join('');
}

function renderIncomeExpenseChart(totals) {
    const canvas = document.getElementById('incomeExpenseChart');
    if (!canvas) return;
    if (incExpChartInstance) incExpChartInstance.destroy();

    const isDark = document.body.classList.contains('dark-mode');
    const textColor = isDark ? '#94a3b8' : '#7f8c8d';

    incExpChartInstance = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
            labels: ['Previous Month', 'Current Month'],
            datasets: [
                { label: 'Income', data: [totals.prevInc, totals.curInc], backgroundColor: '#2ecc71', borderRadius: 5 },
                { label: 'Expense', data: [totals.prevExp, totals.curExp], backgroundColor: '#e74c3c', borderRadius: 5 }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: textColor, font: { family: 'Poppins' } } }
            },
            scales: {
                y: { beginAtZero: true, ticks: { color: textColor } },
                x: { ticks: { color: textColor } }
            }
        }
    });
}

function renderCategoryChart(transactions) {
    const canvas = document.getElementById('categoryPieChart');
    if (!canvas) return;
    if (categoryChartInstance) categoryChartInstance.destroy();

    const expenses = transactions.filter(t => parseFloat(t.amount) < 0);
    const categories = {};
    expenses.forEach(t => { 
        categories[t.category] = (categories[t.category] || 0) + Math.abs(parseFloat(t.amount)); 
    });

    const isDark = document.body.classList.contains('dark-mode');
    const textColor = isDark ? '#94a3b8' : '#7f8c8d';

    categoryChartInstance = new Chart(canvas.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: Object.keys(categories),
            datasets: [{
                data: Object.values(categories),
                backgroundColor: ['#004d40', '#2ecc71', '#e74c3c', '#f1c40f', '#9b59b6'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: textColor, font: { family: 'Poppins' } } }
            },
            cutout: '75%'
        }
    });
}