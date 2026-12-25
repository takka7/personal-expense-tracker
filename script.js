
const form = document.getElementById("expenseForm");
const expenseList = document.getElementById("expenseList");
const search = document.getElementById("search");

let expenses = [];

try {
  const saved = JSON.parse(
    localStorage.getItem("myExpenses") || "[]"
  );

  if (Array.isArray(saved)) {
    expenses = saved.filter(item =>
      item &&
      typeof item.id === "string" &&
      typeof item.title === "string" &&
      Number.isFinite(item.amount) &&
      typeof item.category === "string" &&
      typeof item.date === "string"
    );
  }
} catch {
  expenses = [];
}

function saveExpenses() {
  localStorage.setItem(
    "myExpenses",
    JSON.stringify(expenses)
  );
}

function formatMoney(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR"
  }).format(amount);
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const title = document.getElementById("title").value.trim();
  const amount = Number(document.getElementById("amount").value);
  const category = document.getElementById("category").value;
  const date = document.getElementById("date").value;

  if (
    !title ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > 100000000 ||
    !category ||
    !date
  ) {
    alert("Please enter valid expense details.");
    return;
  }

  const expense = {
    id: crypto.randomUUID(),
    title,
    amount,
    category,
    date
  };

  expenses.push(expense);

  saveExpenses();
  renderExpenses();

  form.reset();
});

function deleteExpense(id) {
  expenses = expenses.filter(item => item.id !== id);

  saveExpenses();
  renderExpenses();
}

function renderExpenses() {
  expenseList.replaceChildren();

  const query = search.value.toLowerCase().trim();

  const filtered = expenses.filter(item =>
    item.title.toLowerCase().includes(query) ||
    item.category.toLowerCase().includes(query)
  );

  filtered.sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  document.getElementById("emptyMessage").style.display =
    filtered.length ? "none" : "block";

  filtered.forEach(item => {
    const row = document.createElement("div");
    row.className = "expense";

    const details = document.createElement("div");

    const name = document.createElement("h3");
    name.textContent = item.title;

    const info = document.createElement("p");
    info.textContent =
      `${item.category} · ${item.date}`;

    details.append(name, info);

    const right = document.createElement("div");
    right.className = "expense-right";

    const amount = document.createElement("strong");
    amount.textContent = formatMoney(item.amount);

    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.textContent = "Delete";

    remove.addEventListener("click", () => {
      deleteExpense(item.id);
    });

    right.append(amount, remove);
    row.append(details, right);

    expenseList.append(row);
  });

  const total = expenses.reduce(
    (sum, item) => sum + item.amount, 0
  );

  const now = new Date();
  const currentMonth =
    now.getFullYear() + "-" +
    String(now.getMonth() + 1).padStart(2, "0");

  const monthly = expenses
    .filter(item => item.date.startsWith(currentMonth))
    .reduce((sum, item) => sum + item.amount, 0);

  document.getElementById("total").textContent =
    formatMoney(total);

  document.getElementById("monthly").textContent =
    formatMoney(monthly);

  document.getElementById("count").textContent =
    expenses.length;
}

search.addEventListener("input", renderExpenses);

renderExpenses();
