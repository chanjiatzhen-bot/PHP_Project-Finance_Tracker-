let transactions = [];
let categories = [];

document.addEventListener('DOMContentLoaded', loadCategoryPage);

async function loadCategoryPage() {
    try {
        // Fetch both Transactions and Categories from SQL
        const [resT, resC] = await Promise.all([
            fetch('api.php'),
            fetch('api_category.php')
        ]);
        
        transactions = await resT.json();
        categories = await resC.json();

        renderCategories();
    } catch (error) {
        console.error("Database Error:", error);
    }
}

function renderCategories() {
    const grid = document.getElementById('categoryGrid');
    if (!grid) return;
    grid.innerHTML = '';

    categories.forEach(cat => {
        // Calculate total spent for this specific category from SQL data
        const totalSpent = transactions
            .filter(t => t.category === cat.name && parseFloat(t.amount) < 0)
            .reduce((acc, t) => acc + Math.abs(parseFloat(t.amount)), 0);

        grid.innerHTML += `
            <div class="content-card cat-card">
                <i class="fa-solid fa-trash-can cat-delete" onclick="deleteCategoryFromSQL(${cat.id})"></i>
                <div class="cat-icon-wrapper">
                    <i class="fa-solid ${cat.icon}"></i>
                </div>
                <h4>${cat.name}</h4>
                <span>RM ${totalSpent.toLocaleString(undefined, {minimumFractionDigits: 2})} spent</span>
            </div>
        `;
    });
}

// Add New Category to SQL
document.getElementById('catForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        name: document.getElementById('catName').value,
        icon: document.getElementById('catIcon').value
    };

    await fetch('api_category.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    closeCatModal();
    loadCategoryPage(); // Refresh
    e.target.reset();
});

async function deleteCategoryFromSQL(id) {
    if(confirm("Delete this category from database?")) {
        await fetch(`api_category.php?id=${id}`, { method: 'DELETE' });
        loadCategoryPage();
    }
}

function openCatModal() { document.getElementById('catModal').style.display = 'flex'; }
function closeCatModal() { document.getElementById('catModal').style.display = 'none'; }