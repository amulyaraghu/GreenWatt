
// GREENWATT - Electricity Consumption Tracker

let appliances = JSON.parse(localStorage.getItem("greenwattAppliances")) || [];

const form = document.getElementById("applianceForm");
const applianceList = document.getElementById("applianceList");
const rateInput = document.getElementById("rate");
const savingRange = document.getElementById("savingRange");

let usageChart;

// Illustrative emission factor, not a live grid measurement.
const EMISSION_FACTOR = 0.70;

// Save appliance information
function saveData() {
    localStorage.setItem("greenwattAppliances", JSON.stringify(appliances));
}

// Calculate daily units for one appliance
function calculateUnits(appliance) {
    return (appliance.wattage * appliance.hours) / 1000;
}

// Add a new appliance
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("applianceName").value.trim();
    const wattage = Number(document.getElementById("wattage").value);
    const hours = Number(document.getElementById("hours").value);

    if (!name || !Number.isFinite(wattage) ||
        !Number.isFinite(hours) || wattage <= 0 ||
        hours <= 0 || hours > 24) {
        alert("Please enter valid appliance details.");
        return;
    }

    appliances.push({
        id: Date.now() + Math.random(),
        name,
        wattage,
        hours
    });

    saveData();
    renderDashboard();
    form.reset();
});

// Display appliance table
function renderAppliances() {
    applianceList.replaceChildren();

    if (appliances.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.className = "empty";
        cell.textContent = "No appliances added yet.";

        row.appendChild(cell);
        applianceList.appendChild(row);
        return;
    }

    appliances.forEach(function(appliance) {
        const row = document.createElement("tr");

        const values = [
            appliance.name,
            appliance.wattage + " W",
            appliance.hours + " hrs",
            calculateUnits(appliance).toFixed(3) + " kWh"
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", function() {
            appliances = appliances.filter(item => item.id !== appliance.id);
            saveData();
            renderDashboard();
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        applianceList.appendChild(row);
    });
}

// Update dashboard calculations
function updateStatistics() {
    const dailyUnits = appliances.reduce(
        (total, item) => total + calculateUnits(item), 0
    );

    const monthlyUnits = dailyUnits * 30;
    const rate = Math.max(0, Number(rateInput.value) || 0);
    const monthlyBill = monthlyUnits * rate;

    // Illustrative estimated emissions
    const carbon = monthlyUnits * EMISSION_FACTOR;

    document.getElementById("dailyUnits").textContent =
        dailyUnits.toFixed(2);

    document.getElementById("monthlyUnits").textContent =
        monthlyUnits.toFixed(2);

    document.getElementById("monthlyBill").textContent =
        "₹" + monthlyBill.toFixed(2);

    document.getElementById("carbon").textContent =
        carbon.toFixed(2);

    updateSimulator(dailyUnits, rate);
}

// Energy saving simulator
function updateSimulator(dailyUnits, rate) {
    const percentage = Number(savingRange.value);

    document.getElementById("savingValue").textContent =
        percentage + "%";

    const monthlyUnits = dailyUnits * 30;
    const savedUnits = monthlyUnits * percentage / 100;
    const savedMoney = savedUnits * rate;

    document.getElementById("savedUnits").textContent =
        savedUnits.toFixed(2) + " kWh";

    document.getElementById("savedMoney").textContent =
        "₹" + savedMoney.toFixed(2);
}

// Create and update chart
function updateChart() {
    const labels = appliances.map(item => item.name);
    const values = appliances.map(item => calculateUnits(item));

    const ctx = document.getElementById("usageChart");

    if (usageChart) {
        usageChart.destroy();
    }

    usageChart = new Chart(ctx, {
        type: "doughnut",

        data: {
            labels: labels,
            datasets: [{
                label: "Daily Units",
                data: values,
                backgroundColor: [
                    "#16865a",
                    "#65b985",
                    "#a7d9b8",
                    "#f0bd69",
                    "#68a8c8",
                    "#9c8bc9",
                    "#e88f88"
                ],
                borderWidth: 2,
                borderColor: "#ffffff"
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        padding: 15,
                        usePointStyle: true
                    }
                },

                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ": " +
                                context.parsed.toFixed(3) + " kWh/day";
                        }
                    }
                }
            }
        }
    });
}

// Update everything
function renderDashboard() {
    renderAppliances();
    updateStatistics();
    updateChart();
}

// Clear all appliances
document.getElementById("clearAll").addEventListener("click", function() {
    if (appliances.length === 0) {
        alert("There are no appliances to clear.");
        return;
    }

    if (confirm("Are you sure you want to delete all appliances?")) {
        appliances = [];
        saveData();
        renderDashboard();
    }
});

// Update when electricity rate changes
rateInput.addEventListener("input", updateStatistics);

// Update when simulator slider changes
savingRange.addEventListener("input", function() {
    const dailyUnits = appliances.reduce(
        (total, item) => total + calculateUnits(item), 0
    );

    updateSimulator(
        dailyUnits,
        Math.max(0, Number(rateInput.value) || 0)
    );
});

// Initial dashboard display
renderDashboard();
