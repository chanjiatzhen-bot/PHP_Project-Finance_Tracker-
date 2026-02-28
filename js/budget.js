// 1. DATA CONTAINERS
let transactions = [];
let budgets = [];

// 2. INITIALIZE PAGE
document.addEventListener('DOMContentLoaded', () => {
    loadBudgetData();
});

// 3. FETCH DATA FROM SQL (Asynchronous)
async function loadBudgetData() {
    try {
        // Fetch all transactions from your main api.php
        const resT = await fetch('api.php');
        transactions = await resT.json();

        // Fetch all budget limits from your api_budget.php
        const resB = await fetch('api_budget.php');
        budgets = await resB.json();

        // Now that data is here, draw the cards
        renderBudgets();
        
    } catch (error) {
        console.error("Error connecting to SQL Database:", error);
    }
}

// 4. RENDER BUDGET CARDS
function renderBudgets() {
    const grid = document.getElementById('budgetGrid');
    if (!grid) return;
    
    grid.innerHTML = '';

    if (budgets.length === 0) {
        grid.innerHTML = `<div class="empty-state" style="grid-column: 1/-1"><p>No budgets set in SQL. Create one to start!</p></div>`;
        return;
    }

    budgets.forEach(budget => {
        // Calculate real spending from the SQL transactions list
        const spent = transactions
            .filter(t => t.category === budget.category && parseFloat(t.amount) < 0)
            .reduce((acc, t) => acc + Math.abs(parseFloat(t.amount)), 0);

        // SQL Column mapping: budget.limit is now budget.amount_limit
        const limit = parseFloat(budget.amount_limit);
        const percent = Math.min((spent / limit) * 100, 100).toFixed(0);
        const remaining = Math.max(limit - spent, 0).toFixed(2);
        const isDanger = percent >= 90 ? 'danger' : '';

        const card = `
            <div class="content-card budget-card">
                <!-- Using budget.id from SQL for the delete function -->
                <i class="fa-solid fa-trash-can trash-btn" onclick="deleteBudgetFromSQL(${budget.id})"></i>
                <div class="budget-header">
                    <div class="budget-title">
                        <h4>${budget.category}</h4>
                        <small>RM ${spent.toLocaleString()} of RM ${limit.toLocaleString()}</small>
                    </div>
                    <span class="percent-badge">${percent}%</span>
                </div>
                <div class="progress-outer">
                    <div class="progress-inner ${isDanger}" style="width: ${percent}%"></div>
                </div>
                <p class="remaining-text">Remaining: <span>RM ${parseFloat(remaining).toLocaleString()}</span></p>
            </div>
        `;
        grid.innerHTML += card;
    });
}

// 5. SAVE NEW BUDGET TO SQL
const budgetForm = document.getElementById('budgetForm');
if (budgetForm) {
    budgetForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const newBudget = {
            category: document.getElementById('budgetCategory').value,
            limit: document.getElementById('budgetLimit').value
        };

        // Send to SQL via PHP
        const response = await fetch('api_budget.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newBudget)
        });

        if (response.ok) {
            closeBudgetModal();
            loadBudgetData(); // Re-fetch everything to show the update
            budgetForm.reset();
        }
    });
}

// 6. DELETE BUDGET FROM SQL
async function deleteBudgetFromSQL(id) {
    if (confirm("Permanently delete this budget from SQL?")) {
        // We use a query parameter (?id=) to tell PHP which one to delete
        const response = await fetch(`api_budget.php?id=${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            loadBudgetData(); // Refresh UI
        }
    }
}

// --- UI Helpers ---
function openBudgetModal() { document.getElementById('budgetModal').style.display = 'flex'; }
function closeBudgetModal() { document.getElementById('budgetModal').style.display = 'none'; }