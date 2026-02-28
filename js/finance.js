/* =======================================================
   SQL-CONNECTED FINANCE LOGIC
   ======================================================= */

const transactionTable = document.getElementById('transactionTableBody');
const balanceEl = document.getElementById('total-balance');
const incomeEl = document.getElementById('total-income');
const expenseEl = document.getElementById('total-expense');

document.addEventListener('DOMContentLoaded', () => {
    loadTransactions(); // Load from SQL on startup
});

// 1. FETCH ALL FROM SQL
async function loadTransactions() {
    try {
        const response = await fetch('api.php');
        const data = await response.json();
        renderUI(data);
    } catch (error) {
        console.error("Error loading data:", error);
    }
}

// 2. RENDER TABLE AND CARDS
function renderUI(transactions) {
    // Clear Table
    if (transactionTable) transactionTable.innerHTML = '';
    
    let totalBalance = 0;
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(t => {
        const amount = parseFloat(t.amount);
        totalBalance += amount;
        if (amount > 0) totalIncome += amount;
        else totalExpense += Math.abs(amount);

        // Add to table if we are on the transactions page
        if (transactionTable) {
            const row = `
                <tr>
                    <td>${t.date}</td>
                    <td>${t.description}</td>
                    <td><span class="badge">${t.category}</span></td>
                    <td class="${amount > 0 ? 'income-text' : 'expense-text'}">
                        ${amount > 0 ? '+' : '-'} RM ${Math.abs(amount).toFixed(2)}
                    </td>
                    <td><i class="fa-solid fa-trash" onclick="deleteFromSQL(${t.id})" style="cursor:pointer"></i></td>
                </tr>
            `;
            transactionTable.innerHTML += row;
        }
    });

    // Update Summary Cards
    if (balanceEl) balanceEl.innerText = `RM ${totalBalance.toLocaleString()}`;
    if (incomeEl) incomeEl.innerText = `RM ${totalIncome.toLocaleString()}`;
    if (expenseEl) expenseEl.innerText = `RM ${totalExpense.toLocaleString()}`;
}

// 3. SAVE TO SQL
async function saveTransaction(e) {
    e.preventDefault();

    const newTransaction = {
        description: document.getElementById('desc').value,
        amount: parseFloat(document.getElementById('amount').value),
        category: document.getElementById('category').value,
        date: new Date().toISOString().split('T')[0] // YYYY-MM-DD for SQL
    };

    await fetch('api.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTransaction)
    });

    closeModal(); // If using a modal
    loadTransactions(); // Refresh the whole UI
}

// 4. DELETE FROM SQL
async function deleteFromSQL(id) {
    if (confirm("Permanently delete this from SQL database?")) {
        await fetch(`api.php?id=${id}`, { method: 'DELETE' });
        loadTransactions();
    }
}

// 5. MODAL CONTROLS
function openModal() { document.getElementById('transactionModal').style.display = 'flex'; }
function closeModal() { document.getElementById('transactionModal').style.display = 'none'; }

// Attach form listener
const form = document.getElementById('transactionForm');
if (form) form.addEventListener('submit', saveTransaction);