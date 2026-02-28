let transactions = [];
let filterType = 'all';

document.addEventListener('DOMContentLoaded', loadTransactionPage);

async function loadTransactionPage() {
    const response = await fetch('api.php');
    transactions = await response.json();
    renderTable();
}

async function handleFormSubmit(e) {
    e.preventDefault();

    const newT = {
        description: document.getElementById('desc').value,
        amount: parseFloat(document.getElementById('amount').value),
        category: document.getElementById('category').value,
        date: new Date().toISOString().split('T')[0] // SQL format: YYYY-MM-DD
    };

    await fetch('api.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newT)
    });

    closeModal();
    loadTransactionPage(); // Refresh from SQL
    e.target.reset();
}

function renderTable() {
    const tbody = document.getElementById('transaction-rows');
    const searchTerm = document.getElementById('t-search').value.toLowerCase();
    tbody.innerHTML = "";

    let filtered = transactions.filter(t => {
        const matchesSearch = t.description.toLowerCase().includes(searchTerm);
        const amt = parseFloat(t.amount);
        const matchesFilter = filterType === 'all' || 
                             (filterType === 'income' && amt > 0) || 
                             (filterType === 'expense' && amt < 0);
        return matchesSearch && matchesFilter;
    });

    filtered.forEach(t => {
        const amt = parseFloat(t.amount);
        tbody.innerHTML += `
            <tr>
                <td>${t.date}</td>
                <td>${t.description}</td>
                <td><span class="category-badge">${t.category}</span></td>
                <td class="${amt > 0 ? 'income-text' : 'expense-text'}">
                    ${amt > 0 ? '+' : '-'} RM ${Math.abs(amt).toFixed(2)}
                </td>
                <td><i class="fa-solid fa-trash" onclick="deleteTFromSQL(${t.id})" style="cursor:pointer"></i></td>
            </tr>
        `;
    });
}

async function deleteTFromSQL(id) {
    if (confirm("Delete this entry from SQL?")) {
        await fetch(`api.php?id=${id}`, { method: 'DELETE' });
        loadTransactionPage();
    }
}

// Event Listeners
const tForm = document.getElementById('transactionForm');
if(tForm) tForm.addEventListener('submit', handleFormSubmit);

document.getElementById('t-search').addEventListener('input', renderTable);

function filterData(type) {
    filterType = type;
    document.querySelectorAll('.pill').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    renderTable();
}

function openModal() { document.getElementById('transactionModal').style.display = 'flex'; }
function closeModal() { document.getElementById('transactionModal').style.display = 'none'; }