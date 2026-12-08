const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const transactionList = document.getElementById("transactionList");

const totalIncomeElement = document.getElementById("totalIncome");
const totalExpensesElement = document.getElementById("totalExpenses");
const balanceElement = document.getElementById("balance");
const transactionCountElement = document.getElementById("transactionCount");
const emptyState = document.getElementById("emptyState");
const formMessage = document.getElementById("formMessage");

let transactions = loadTransactions();

function loadTransactions() {
  try {
    const savedTransactions = JSON.parse(
      localStorage.getItem("moneyTrackTransactions")
    );
    return Array.isArray(savedTransactions) ? savedTransactions : [];
  } catch (error) {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(
    "moneyTrackTransactions",
    JSON.stringify(transactions)
  );
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(amount);
}

function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function updateSummary() {
  const totalIncome = transactions
    .filter(item => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const totalExpenses = transactions
    .filter(item => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  totalIncomeElement.textContent = formatCurrency(totalIncome);
  totalExpensesElement.textContent = formatCurrency(totalExpenses);
  balanceElement.textContent = formatCurrency(totalIncome - totalExpenses);

  transactionCountElement.textContent =
    `${transactions.length} ${transactions.length === 1 ? "entry" : "entries"}`;
}

function renderTransactions() {
  transactionList.innerHTML = "";

  if (transactions.length === 0) {
    transactionList.appendChild(emptyState);
    emptyState.hidden = false;
    updateSummary();
    return;
  }

  emptyState.hidden = true;

  const sortedTransactions = [...transactions].sort((a, b) => {
    return new Date(b.date) - new Date(a.date) || b.createdAt - a.createdAt;
  });

  sortedTransactions.forEach(transaction => {
    const item = document.createElement("article");
    item.className = `transaction-item ${transaction.type}`;

    const symbol = document.createElement("div");
    symbol.className = "transaction-symbol";
    symbol.textContent = transaction.type === "income" ? "↗" : "↘";

    const info = document.createElement("div");
    info.className = "transaction-info";

    const title = document.createElement("p");
    title.className = "transaction-title";
    title.textContent = transaction.description;

    const meta = document.createElement("p");
    meta.className = "transaction-meta";
    meta.textContent =
      `${transaction.category} · ${formatDate(transaction.date)}`;

    info.append(title, meta);

    const right = document.createElement("div");
    right.className = "transaction-right";

    const amount = document.createElement("span");
    amount.className = "transaction-amount";
    amount.textContent =
      `${transaction.type === "income" ? "+" : "−"}${formatCurrency(transaction.amount)}`;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute(
      "aria-label",
      `Delete ${transaction.description}`
    );

    deleteButton.addEventListener("click", () => {
      deleteTransaction(transaction.id);
    });

    right.append(amount, deleteButton);
    item.append(symbol, info, right);
    transactionList.appendChild(item);
  });

  updateSummary();
}

function clearErrors() {
  document.getElementById("descriptionError").textContent = "";
  document.getElementById("amountError").textContent = "";
  document.getElementById("dateError").textContent = "";
}

function validateForm(description, amount, date) {
  clearErrors();
  let isValid = true;

  if (!description.trim()) {
    document.getElementById("descriptionError").textContent =
      "Please enter a description.";
    isValid = false;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    document.getElementById("amountError").textContent =
      "Amount must be greater than zero.";
    isValid = false;
  }

  if (!date) {
    document.getElementById("dateError").textContent =
      "Please select a date.";
    isValid = false;
  }

  return isValid;
}

function addTransaction(event) {
  event.preventDefault();
  formMessage.textContent = "";

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;

  if (!validateForm(description, amount, date)) return;

  const transaction = {
    id: (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : String(Date.now()),
    description,
    amount,
    type: typeInput.value,
    category: categoryInput.value,
    date,
    createdAt: Date.now()
  };

  transactions.push(transaction);
  saveTransactions();
  renderTransactions();

  form.reset();
  dateInput.value = getTodayDate();
  clearErrors();

  formMessage.textContent = "Transaction added successfully!";
  descriptionInput.focus();
}

function deleteTransaction(id) {
  transactions = transactions.filter(
    transaction => transaction.id !== id
  );

  saveTransactions();
  renderTransactions();
}

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

document.getElementById("todayDate").textContent =
  new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });

dateInput.value = getTodayDate();

form.addEventListener("submit", addTransaction);

renderTransactions();