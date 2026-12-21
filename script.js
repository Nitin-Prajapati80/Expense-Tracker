
let transactions = JSON.parse(localStorage.getItem("myTransactions")) || [];

let form = document.getElementById("transactionForm");
let title = document.getElementById("title");
let amount = document.getElementById("amount");
let type = document.getElementById("type");
let category = document.getElementById("category");
let date = document.getElementById("date");

let message = document.getElementById("message");
let transactionList = document.getElementById("transactionList");

let searchInput = document.getElementById("searchInput");
let typeFilter = document.getElementById("typeFilter");
let monthFilter = document.getElementById("monthFilter");

let saveBtn = document.getElementById("saveBtn");
let cancelBtn = document.getElementById("cancelBtn");

let editId = null;

// Set today's date
date.value = new Date().toLocaleDateString("en-CA");

// Set current month
monthFilter.value = new Date().toLocaleDateString("en-CA").slice(0, 7);

// Save data in browser
function saveData() {
    localStorage.setItem("myTransactions", JSON.stringify(transactions));
}

// Format amount
function formatMoney(value) {
    return "₹" + value.toFixed(2);
}

// Update dashboard
function updateDashboard() {

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function(item) {

        if (item.type === "income") {
            totalIncome += item.amount;
        }
        else {
            totalExpense += item.amount;
        }
    });

    document.getElementById("income").textContent = formatMoney(totalIncome);

    document.getElementById("expense").textContent = formatMoney(totalExpense);

    document.getElementById("balance").textContent =
        formatMoney(totalIncome - totalExpense);
}

// Update monthly summary
function updateMonthlySummary() {

    let monthlyIncome = 0;
    let monthlyExpense = 0;

    transactions.forEach(function(item) {

        if (item.date.slice(0, 7) === monthFilter.value) {

            if (item.type === "income") {
                monthlyIncome += item.amount;
            }
            else {
                monthlyExpense += item.amount;
            }
        }
    });

    document.getElementById("monthlyIncome").textContent =
        formatMoney(monthlyIncome);

    document.getElementById("monthlyExpense").textContent =
        formatMoney(monthlyExpense);
}

// Show transaction list
function showTransactions() {

    transactionList.innerHTML = "";

    let searchText = searchInput.value.toLowerCase();

    let filteredTransactions = transactions.filter(function(item) {

        let matchesSearch =
            item.title.toLowerCase().includes(searchText) ||
            item.category.toLowerCase().includes(searchText);

        let matchesType = true;

        if (typeFilter.value !== "all") {
            matchesType = item.type === typeFilter.value;
        }

        let matchesMonth = true;

        if (monthFilter.value !== "") {
            matchesMonth = item.date.slice(0, 7) === monthFilter.value;
        }

        return matchesSearch && matchesType && matchesMonth;
    });

    filteredTransactions.sort(function(a, b) {
        return b.date.localeCompare(a.date) || b.id - a.id;
    });

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML =
            '<p class="empty-message">No transactions found!</p>';
    }

    filteredTransactions.forEach(function(item) {

        let row = document.createElement("div");
        row.className = "transaction";

        let info = document.createElement("div");
        info.className = "transaction-info";

        let name = document.createElement("h3");
        name.textContent = item.title;

        let details = document.createElement("p");
        details.textContent = item.category + " | " + item.date;

        info.appendChild(name);
        info.appendChild(details);

        let money = document.createElement("span");
        money.className = "transaction-amount";

        if (item.type === "income") {
            money.classList.add("income-text");
            money.textContent = "+ " + formatMoney(item.amount);
        }
        else {
            money.classList.add("expense-text");
            money.textContent = "- " + formatMoney(item.amount);
        }

        let buttons = document.createElement("div");
        buttons.className = "transaction-buttons";

        let editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.textContent = "Edit";

        editBtn.onclick = function() {
            editTransaction(item.id);
        };

        let deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.onclick = function() {
            deleteTransaction(item.id);
        };

        buttons.appendChild(editBtn);
        buttons.appendChild(deleteBtn);

        row.appendChild(info);
        row.appendChild(money);
        row.appendChild(buttons);

        transactionList.appendChild(row);
    });

    updateDashboard();
    updateMonthlySummary();
}

// Add or update transaction
form.onsubmit = function(event) {

    event.preventDefault();

    let name = title.value.trim();
    let money = Number(amount.value);

    if (name === "") {
        message.textContent = "Please enter transaction title!";
        return;
    }

    if (amount.value === "" || !Number.isFinite(money) || money <= 0) {
        message.textContent = "Please enter a valid amount!";
        return;
    }

    if (date.value === "") {
        message.textContent = "Please select a date!";
        return;
    }

    if (editId === null) {

        let newTransaction = {
            id: Date.now(),
            title: name,
            amount: money,
            type: type.value,
            category: category.value,
            date: date.value
        };

        transactions.push(newTransaction);
    }
    else {

        transactions = transactions.map(function(item) {

            if (item.id === editId) {
                item.title = name;
                item.amount = money;
                item.type = type.value;
                item.category = category.value;
                item.date = date.value;
            }

            return item;
        });

        editId = null;
    }

    saveData();

    form.reset();
    date.value = new Date().toLocaleDateString("en-CA");

    saveBtn.textContent = "Add Transaction";
    cancelBtn.style.display = "none";

    message.textContent = "";

    showTransactions();
};

// Edit transaction
function editTransaction(id) {

    let item = transactions.find(function(transaction) {
        return transaction.id === id;
    });

    if (item) {

        title.value = item.title;
        amount.value = item.amount;
        type.value = item.type;
        category.value = item.category;
        date.value = item.date;

        editId = id;

        saveBtn.textContent = "Update Transaction";
        cancelBtn.style.display = "block";

        message.textContent = "";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }
}

// Cancel editing
cancelBtn.onclick = function() {

    editId = null;

    form.reset();
    date.value = new Date().toLocaleDateString("en-CA");

    saveBtn.textContent = "Add Transaction";
    cancelBtn.style.display = "none";

    message.textContent = "";
};

// Delete transaction
function deleteTransaction(id) {

    let confirmDelete = confirm("Do you want to delete this transaction?");

    if (confirmDelete) {

        transactions = transactions.filter(function(item) {
            return item.id !== id;
        });

        if (editId === id) {
            cancelBtn.click();
        }

        saveData();
        showTransactions();
    }
}

// Search transactions
searchInput.oninput = function() {
    showTransactions();
};

// Filter by type
typeFilter.onchange = function() {
    showTransactions();
};

// Filter by month
monthFilter.onchange = function() {
    showTransactions();
};

// Show saved transactions when page opens
showTransactions();
