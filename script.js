// Confetti - Birthday Planning Dashboard
// Beginner-friendly JavaScript with arrays, functions and localStorage.

var partyData = JSON.parse(localStorage.getItem("confettiParty")) || {
    name: "Confetti",
    date: "2026-12-19",
    budget: 60700,
    guests: [],
    expenses: [],
    suppliers: [],
    tasks: [
        { text: "Choose a party theme and colours", done: true },
        { text: "Shortlist and confirm the venue", done: true },
        { text: "Send invitations to friends and family", done: false },
        { text: "Book a magician or face painter", done: false },
        { text: "Order the custom birthday cake", done: false },
        { text: "Arrange return gift hampers", done: false }
    ],
    gifts: [],
    notes: "Add little ideas, reminders and details here. Keep all your party thoughts together."
};

function saveData() {
    localStorage.setItem("confettiParty", JSON.stringify(partyData));
}

function money(amount) {
    return "₹" + Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function safe(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function updatePage() {
    document.getElementById("partyHeading").innerHTML = safe(partyData.name) + ' <span class="edit-heading" onclick="openModal(\'eventModal\')">✎</span>';
    document.getElementById("notesText").innerHTML = safe(partyData.notes);
    updateDate();
    updateBudget();
    updateGuests();
    updateTasks();
    updateSuppliers();
    updateGifts();
    saveData();
}

function updateDate() {
    if (!partyData.date) {
        document.getElementById("bannerDate").innerHTML = "Set a date";
        document.getElementById("countdownText").innerHTML = "Add your birthday date";
        return;
    }
    var date = new Date(partyData.date + "T00:00:00");
    document.getElementById("bannerDate").innerHTML = date.toLocaleDateString("en-GB");
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var days = Math.ceil((date - today) / (1000 * 60 * 60 * 24));
    if (days > 0) document.getElementById("countdownText").innerHTML = days + " days left until the party";
    else if (days === 0) document.getElementById("countdownText").innerHTML = "The big day is today!";
    else document.getElementById("countdownText").innerHTML = "Hope it was a wonderful celebration!";
}

function updateBudget() {
    var total = 0;
    for (var i = 0; i < partyData.expenses.length; i++) total += Number(partyData.expenses[i].amount);
    var planned = partyData.suppliers.reduce(function(sum, item) { return sum + Number(item.cost || 0); }, 0);
    var available = Number(partyData.budget) - total - planned;
    var plannedPercent = Math.min(planned / partyData.budget * 100, 100);
    var expensePercent = Math.min(total / partyData.budget * 100, 100);
    var availablePercent = Math.max(0, Math.min(available / partyData.budget * 100, 100));
    document.getElementById("budgetHeading").innerHTML = money(partyData.budget);
    document.getElementById("plannedValue").innerHTML = money(planned);
    document.getElementById("expenseValue").innerHTML = money(total);
    document.getElementById("availableValue").innerHTML = money(available);
    document.getElementById("plannedBar").style.width = plannedPercent + "%";
    document.getElementById("expenseBar").style.width = expensePercent + "%";
    document.getElementById("availableBar").style.width = availablePercent + "%";
}

function updateGuests() {
    var count = 0;
    for (var i = 0; i < partyData.guests.length; i++) count++;
    document.getElementById("guestNumber").innerHTML = count;
}

function updateTasks() {
    var done = 0;
    var left = 0;
    var list = document.getElementById("taskList");
    var timeline = document.getElementById("timelineList");
    list.innerHTML = "";
    timeline.innerHTML = "";
    for (var i = 0; i < partyData.tasks.length; i++) {
        var task = partyData.tasks[i];
        if (task.done) done++; else left++;
        list.innerHTML += '<div class="check-task ' + (task.done ? "done" : "") + '"><input type="checkbox" ' + (task.done ? "checked" : "") + ' onchange="toggleTask(' + i + ')"><span>' + safe(task.text) + '</span><button class="delete-task" onclick="removeTask(' + i + ')" style="margin-left:auto;border:0;background:transparent;color:#c58aa3">×</button></div>';
        if (i < 4) timeline.innerHTML += '<div class="timeline-item"><span class="timeline-check">' + (task.done ? "✓" : "○") + '</span><div><b>' + safe(task.text) + '</b><small>' + (task.done ? "Completed" : "Still on your list") + '</small></div></div>';
    }
    document.getElementById("todoNumber").innerHTML = left;
    if (partyData.tasks.length === 0) list.innerHTML = '<p class="modal-note">Your checklist is empty. Add a task to get started.</p>';
}

function updateSuppliers() {
    var area = document.getElementById("addedSuppliers");
    area.innerHTML = "";
    for (var i = 0; i < partyData.suppliers.length; i++) {
        var supplier = partyData.suppliers[i];
        area.innerHTML += '<span class="added-chip">' + safe(supplier.type) + ': ' + safe(supplier.name) + ' · ' + safe(supplier.status) + ' <button onclick="removeSupplier(' + i + ')">×</button></span>';
    }
}

function updateGifts() {
    var list = document.getElementById("giftList");
    list.innerHTML = "";
    for (var i = 0; i < partyData.gifts.length; i++) {
        list.innerHTML += '<div class="gift-entry">' + safe(partyData.gifts[i]) + '<button onclick="removeGift(' + i + ')" style="border:0;background:transparent;color:#c45b85">×</button></div>';
    }
}

function openModal(id) { document.getElementById(id).classList.add("show"); }
function closeModal(id) { document.getElementById(id).classList.remove("show"); }

document.getElementById("eventForm").addEventListener("submit", function(event) {
    event.preventDefault();
    partyData.name = document.getElementById("partyName").value;
    partyData.date = document.getElementById("partyDate").value;
    closeModal("eventModal");
    updatePage();
});

document.getElementById("guestForm").addEventListener("submit", function(event) {
    event.preventDefault();
    partyData.guests.push({ name: document.getElementById("guestName").value, status: document.getElementById("guestStatus").value });
    this.reset();
    closeModal("guestModal");
    updatePage();
});

document.getElementById("expenseForm").addEventListener("submit", function(event) {
    event.preventDefault();
    var amount = Number(document.getElementById("expenseAmount").value);
    if (amount <= 0) { alert("Enter an amount greater than zero."); return; }
    partyData.expenses.push({ name: document.getElementById("expenseName").value, amount: amount });
    this.reset();
    closeModal("expenseModal");
    updatePage();
});

document.getElementById("supplierForm").addEventListener("submit", function(event) {
    event.preventDefault();
    partyData.suppliers.push({
        type: document.getElementById("supplierType").value,
        name: document.getElementById("supplierName").value,
        status: document.getElementById("supplierStatus").value,
        cost: 0
    });
    this.reset();
    closeModal("supplierModal");
    updatePage();
});

document.getElementById("giftForm").addEventListener("submit", function(event) {
    event.preventDefault();
    partyData.gifts.push(document.getElementById("giftName").value);
    this.reset();
    updateGifts();
    saveData();
});

function editBudget() {
    var amount = prompt("Enter your total party budget in rupees:", partyData.budget);
    if (amount !== null && amount !== "" && Number(amount) > 0) {
        partyData.budget = Number(amount);
        updatePage();
    } else if (amount !== null) alert("Please enter a valid amount.");
}

function addTask() {
    var task = prompt("What do you need to do?");
    if (task !== null && task.trim() !== "") {
        partyData.tasks.push({ text: task.trim(), done: false });
        updatePage();
    }
}

function toggleTask(index) {
    partyData.tasks[index].done = !partyData.tasks[index].done;
    updatePage();
}

function removeTask(index) {
    if (confirm("Remove this task?")) {
        partyData.tasks.splice(index, 1);
        updatePage();
    }
}

function addQuickSupplier(type) {
    var name = prompt("Enter the " + type + " business or contact name:");
    if (name !== null && name.trim() !== "") {
        partyData.suppliers.push({ type: type, name: name.trim(), status: "To contact", cost: 0 });
        updatePage();
    }
}

function removeSupplier(index) {
    if (confirm("Remove this supplier?")) {
        partyData.suppliers.splice(index, 1);
        updatePage();
    }
}

function removeGift(index) {
    partyData.gifts.splice(index, 1);
    updateGifts();
    saveData();
}

function editNotes() {
    var notes = prompt("Write your party notes:", partyData.notes);
    if (notes !== null) {
        partyData.notes = notes;
        updatePage();
    }
}

function showNotifications() {
    alert("You're all caught up! Check your to-do list for the latest party tasks.");
}

window.addEventListener("click", function(event) {
    var modals = document.getElementsByClassName("modal");
    for (var i = 0; i < modals.length; i++) {
        if (event.target === modals[i]) modals[i].classList.remove("show");
    }
});

document.getElementById("partyName").value = partyData.name;
document.getElementById("partyDate").value = partyData.date;
updatePage();
