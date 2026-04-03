// ================= BASE URL =================
const BASE = "http://localhost:8082";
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

        let total = 0;
        let html = "";
        let categoryData = {};
        let monthlyData = {};

        data.forEach(e => {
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

        if (document.getElementById("table"))
            document.getElementById("table").innerHTML = html;

        if (document.getElementById("total"))
            document.getElementById("total").innerText = total;

        drawCharts(categoryData, monthlyData, data);

    } catch (err) {
        console.error("Load error:", err);
    }
}

// ================= ADD EXPENSE =================
function addExpense() {
    fetch(API, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            title: title.value,
            amount: parseFloat(amount.value),
            category: category.value,
            date: date.value
        })
    })
        .then(() => {
            alert("Expense Added ✅");
            window.location.href = BASE + "/index.html";
        });
}

function saveIncome() {
    let amount = document.getElementById("incomeInput").value;

    if (!amount) {
        alert("Enter salary");
        return;
    }

    fetch("http://localhost:8082/income", {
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
            document.getElementById("salary").innerText = "Salary: ₹" + data.salary;
            document.getElementById("expense").innerText = "Expense: ₹" + data.expense;
            document.getElementById("remaining").innerText = "Remaining: ₹" + data.remaining;
        });
}

// ================= CHART FIX =================
let pieChart = null;
let barChart = null;

// ================= DRAW CHARTS =================
function drawCharts(cat, month, data) {

    if (pieChart) pieChart.destroy();
    if (barChart) barChart.destroy();

    if (document.getElementById("pie")) {
        pieChart = new Chart(pie, {
            type: 'pie',
            data: {
                labels: Object.keys(cat),
                datasets: [{ data: Object.values(cat) }]
            }
        });
    }

    if (document.getElementById("chart")) {
        barChart = new Chart(chart, {
            type: 'bar',
            data: {
                labels: data.map(e => e.title),
                datasets: [{ data: data.map(e => e.amount) }]
            }
        });
    }
}

// ================= INIT =================
window.onload = function () {
    loadExpenses();
    loadSummary();
};