// ================= BASE URL =================
const BASE = window.location.origin;
const API = BASE + "/expenses";

// ================= AUTH CHECK =================
if (!localStorage.getItem("auth")) {
    window.location.href = BASE + "/login.html";
}

// ================= LOGOUT =================
function logout() {
    localStorage.removeItem("auth");
    window.location.href = BASE + "/login.html";
}

// ================= LOAD EXPENSES =================
async function loadExpenses() {
    try {
        const res = await fetch(API);
        const data = await res.json();

        const expenses = [...data].sort((left, right) => {
            const leftDate = new Date(left.date || 0).getTime();
            const rightDate = new Date(right.date || 0).getTime();
            return rightDate - leftDate;
        });

        let total = 0;
        let html = "";
        let categoryData = {};
        let monthlyData = {};

        expenses.forEach(e => {
            total += Number(e.amount);

            html += `<tr>
                <td>${e.title}</td>
                <td>${e.amount}</td>
                <td>${e.category}</td>
                <td>${e.date}</td>
            </tr>`;

            categoryData[e.category] = (categoryData[e.category] || 0) + Number(e.amount);

            if (e.date) {
                let m = e.date.substring(0, 7);
                monthlyData[m] = (monthlyData[m] || 0) + Number(e.amount);
            }
        });

        const tableEl = document.getElementById("table");
        if (tableEl) {
            tableEl.innerHTML = html || `
                <tr>
                    <td colspan="4">
                        <div class="empty-state">No expenses added yet.</div>
                    </td>
                </tr>`;
        }

        if (document.getElementById("total"))
            document.getElementById("total").innerText = total.toFixed(2);

        drawCharts(categoryData, monthlyData, expenses);

    } catch (err) {
        console.error("Load error:", err);
    }
}

// ================= ADD EXPENSE =================
function addExpense() {
    const titleEl = document.getElementById("title");
    const amountEl = document.getElementById("amount");
    const categoryEl = document.getElementById("category");
    const dateEl = document.getElementById("date");

    if (!titleEl || !amountEl || !categoryEl || !dateEl) {
        alert("Form elements not found.");
        return;
    }

    const amountValue = parseFloat(amountEl.value);
    if (!titleEl.value || Number.isNaN(amountValue) || !categoryEl.value || !dateEl.value) {
        alert("Please fill all fields correctly.");
        return;
    }

    fetch(API, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            title: titleEl.value,
            amount: amountValue,
            category: categoryEl.value,
            date: dateEl.value
        })
    })
        .then(() => {
            alert("Expense Added ✅");
            window.location.href = BASE + "/index.html";
        })
        .catch(() => {
            alert("Failed to add expense");
        });
}

function saveIncome() {
    const incomeEl = document.getElementById("incomeInput");
    const amount = incomeEl ? incomeEl.value : "";

    if (!amount) {
        alert("Enter salary");
        return;
    }

    fetch(BASE + "/income", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ amount: parseFloat(amount) })
    })
        .then(() => {
            alert("Saved ✅");
        })
        .catch(() => {
            alert("Error ❌");
        });
}
// ================= LOAD SUMMARY =================
function loadSummary() {
    fetch(BASE + "/summary")
        .then(res => res.json())
        .then(data => {
            const salaryEl = document.getElementById("salary");
            const expenseEl = document.getElementById("expense");
            const remainingEl = document.getElementById("remaining");

            if (salaryEl) salaryEl.innerText = "Salary: ₹" + data.salary;
            if (expenseEl) expenseEl.innerText = "Expense: ₹" + data.expense;
            if (remainingEl) remainingEl.innerText = "Remaining: ₹" + data.remaining;
        });
}

// ================= CHART FIX =================
let pieChart = null;
let barChart = null;
let lineChart = null;

// ================= DRAW CHARTS =================
function drawCharts(cat, month, data) {

    if (pieChart) pieChart.destroy();
    if (barChart) barChart.destroy();
    if (lineChart) lineChart.destroy();

    if (document.getElementById("pie")) {
        pieChart = new Chart(document.getElementById("pie"), {
            type: 'pie',
            data: {
                labels: Object.keys(cat),
                datasets: [{ data: Object.values(cat) }]
            },
            options: {
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    if (document.getElementById("chart")) {
        barChart = new Chart(document.getElementById("chart"), {
            type: 'bar',
            data: {
                labels: data.map(e => e.title),
                datasets: [{ data: data.map(e => e.amount) }]
            },
            options: {
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    const lineCanvas = document.getElementById("line");
    if (lineCanvas) {
        const monthLabels = Object.keys(month).sort();
        lineChart = new Chart(lineCanvas, {
            type: 'line',
            data: {
                labels: monthLabels,
                datasets: [{
                    label: 'Monthly Spending',
                    data: monthLabels.map(label => month[label]),
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.12)',
                    tension: 0.35,
                    fill: true
                }]
            },
            options: {
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

// ================= INIT =================
window.onload = function () {
    loadExpenses();
    loadSummary();
};