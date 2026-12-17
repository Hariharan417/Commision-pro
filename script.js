// Initial Seed Data
const defaultAgents = [
  { id: 1, name: "Rajesh Kumar", email: "rajesh@agent.com", phone: "+91 9876543210", tier: "Platinum", total_sales: 850000, total_commission: 255000, join_date: "2022-01-15", status: "Active" },
  { id: 2, name: "Priya Singh", email: "priya@agent.com", phone: "+91 9876543211", tier: "Gold", total_sales: 620000, total_commission: 155000, join_date: "2022-04-10", status: "Active" },
  { id: 3, name: "Arun Sharma", email: "arun@agent.com", phone: "+91 9876543212", tier: "Silver", total_sales: 400000, total_commission: 80000, join_date: "2023-02-20", status: "Active" }
];

const commissionStructures = [
  { id: 1, tier: "Platinum", percentage: 30, type: "First Year", min_sales: "₹8,00,000+", bonus: 5 },
  { id: 2, tier: "Gold", percentage: 25, type: "First Year", min_sales: "₹5,00,000 - ₹7,99,999", bonus: 3 },
  { id: 3, tier: "Silver", percentage: 20, type: "First Year", min_sales: "₹2,50,000 - ₹4,99,999", bonus: 2 },
  { id: 4, tier: "Bronze", percentage: 15, type: "First Year", min_sales: "₹1,00,000 - ₹2,49,999", bonus: 1 },
  { id: 5, tier: "Starter", percentage: 10, type: "First Year", min_sales: "₹0 - ₹99,999", bonus: 0 }
];

const tierRates = { Platinum: 30, Gold: 25, Silver: 20, Bronze: 15, Starter: 10 };

const defaultCommissions = [
  { id: 101, agent_id: 1, policy_id: "LIC-8841", premium: 150000, rate: 30, amount: 45000, type: "First Year", date: "2026-12-05" },
  { id: 102, agent_id: 2, policy_id: "LIC-8842", premium: 120000, rate: 25, amount: 30000, type: "First Year", date: "2026-12-08" }
];

const defaultPayouts = [
  { id: 501, agent_id: 1, amount: 45000, method: "NEFT / Bank Transfer", date: "2026-12-10", status: "Paid" },
  { id: 502, agent_id: 2, amount: 30000, method: "UPI", date: "2026-12-12", status: "Pending" }
];

// State Management with localStorage
let agents = JSON.parse(localStorage.getItem("cp_agents")) || defaultAgents;
let commissions = JSON.parse(localStorage.getItem("cp_commissions")) || defaultCommissions;
let payouts = JSON.parse(localStorage.getItem("cp_payouts")) || defaultPayouts;

function saveData() {
  localStorage.setItem("cp_agents", JSON.stringify(agents));
  localStorage.setItem("cp_commissions", JSON.stringify(commissions));
  localStorage.setItem("cp_payouts", JSON.stringify(payouts));
  renderAll();
}

// Simulated Login
const authModal = document.getElementById("auth-modal");
const appContainer = document.getElementById("app-container");

document.getElementById("auth-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const user = document.getElementById("auth-user").value;
  const role = document.getElementById("auth-role").value;
  localStorage.setItem("cp_user", JSON.stringify({ user, role }));
  checkAuth();
});

document.getElementById("logout-btn").addEventListener("click", () => {
  localStorage.removeItem("cp_user");
  checkAuth();
});

function checkAuth() {
  const session = JSON.parse(localStorage.getItem("cp_user"));
  if (session) {
    authModal.style.display = "none";
    appContainer.style.display = "flex";
    document.getElementById("current-user-badge").textContent = `${session.user} (${session.role})`;
    renderAll();
  } else {
    authModal.style.display = "flex";
    appContainer.style.display = "none";
  }
}

// Navigation
document.querySelectorAll(".nav-item").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    document.querySelectorAll(".nav-item").forEach((el) => el.classList.remove("active"));
    document.querySelectorAll(".content-section").forEach((sec) => sec.classList.remove("active"));

    link.classList.add("active");
    const target = link.getAttribute("data-section");
    document.getElementById(target).classList.add("active");
    document.getElementById("page-title").textContent = link.textContent.trim();
    document.getElementById("sidebar").classList.remove("open");
  });
});

document.getElementById("menu-toggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// Agent CRUD
document.getElementById("agent-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("agent-id").value;
  const name = document.getElementById("agent-name").value;
  const email = document.getElementById("agent-email").value;
  const phone = document.getElementById("agent-phone").value;
  const tier = document.getElementById("agent-tier").value;
  const status = document.getElementById("agent-status").value;

  if (id) {
    const idx = agents.findIndex((a) => a.id == id);
    agents[idx] = { ...agents[idx], name, email, phone, tier, status };
  } else {
    agents.push({
      id: Date.now(),
      name,
      email,
      phone,
      tier,
      total_sales: 0,
      total_commission: 0,
      join_date: new Date().toISOString().split("T")[0],
      status
    });
  }
  e.target.reset();
  document.getElementById("agent-id").value = "";
  saveData();
});

function editAgent(id) {
  const a = agents.find((x) => x.id === id);
  document.getElementById("agent-id").value = a.id;
  document.getElementById("agent-name").value = a.name;
  document.getElementById("agent-email").value = a.email;
  document.getElementById("agent-phone").value = a.phone;
  document.getElementById("agent-tier").value = a.tier;
  document.getElementById("agent-status").value = a.status;
}

function deleteAgent(id) {
  agents = agents.filter((a) => a.id !== id);
  saveData();
}

document.getElementById("agent-search").addEventListener("input", renderAgents);

// Commission Calculation Engine
document.getElementById("calc-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const agentId = Number(document.getElementById("calc-agent").value);
  const policyId = document.getElementById("calc-policy").value;
  const premium = Number(document.getElementById("calc-premium").value);
  const type = document.getElementById("calc-type").value;

  const agent = agents.find((a) => a.id === agentId);
  let rate = tierRates[agent.tier] || 10;
  if (type === "Renewal") rate = rate * 0.5;
  if (type === "Bonus") rate = rate + 5;

  const earned = Math.round((premium * rate) / 100);

  agent.total_sales += premium;
  agent.total_commission += earned;

  commissions.unshift({
    id: Math.floor(100 + Math.random() * 900),
    agent_id: agentId,
    policy_id: policyId,
    premium,
    rate,
    amount: earned,
    type,
    date: new Date().toISOString().split("T")[0]
  });

  const preview = document.getElementById("calc-preview");
  preview.style.display = "block";
  preview.textContent = `Calculated ₹${earned.toLocaleString()} (${rate}%) commission for ${agent.name} on Policy ${policyId}.`;

  e.target.reset();
  saveData();
});

// Payout Processing
document.getElementById("payout-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const agentId = Number(document.getElementById("payout-agent").value);
  const amount = Number(document.getElementById("payout-amount").value);
  const method = document.getElementById("payout-method").value;
  const status = document.getElementById("payout-status").value;

  payouts.unshift({
    id: Math.floor(500 + Math.random() * 500),
    agent_id: agentId,
    amount,
    method,
    date: new Date().toISOString().split("T")[0],
    status
  });

  e.target.reset();
  saveData();
});

function togglePayoutStatus(id) {
  const p = payouts.find((x) => x.id === id);
  p.status = p.status === "Paid" ? "Pending" : "Paid";
  saveData();
}

// Export CSV
document.getElementById("export-csv-btn").addEventListener("click", () => {
  let csv = "ID,Agent,Policy ID,Type,Premium,Rate(%),Commission,Date\n";
  commissions.forEach((c) => {
    const agent = agents.find((a) => a.id === c.agent_id);
    csv += `${c.id},"${agent ? agent.name : "Unknown"}",${c.policy_id},${c.type},${c.premium},${c.rate},${c.amount},${c.date}\n`;
  });
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "CommissionPro_Report.csv";
  a.click();
});

// Render Functions
function renderAgents() {
  const query = document.getElementById("agent-search").value.toLowerCase();
  const tbody = document.querySelector("#agents-table tbody");
  tbody.innerHTML = "";

  agents
    .filter((a) => a.name.toLowerCase().includes(query) || a.tier.toLowerCase().includes(query))
    .forEach((a) => {
      tbody.innerHTML += `
        <tr>
          <td>#${a.id}</td>
          <td><strong>${a.name}</strong></td>
          <td>${a.email}<br><small>${a.phone}</small></td>
          <td><span class="badge badge-gold">${a.tier}</span></td>
          <td>₹${a.total_sales.toLocaleString()}</td>
          <td>₹${a.total_commission.toLocaleString()}</td>
          <td><span class="badge ${a.status === "Active" ? "badge-green" : "badge-red"}">${a.status}</span></td>
          <td>
            <button class="btn btn-outline btn-sm" onclick="editAgent(${a.id})">Edit</button>
            <button class="btn btn-outline btn-sm" onclick="deleteAgent(${a.id})">Delete</button>
          </td>
        </tr>`;
    });
}

function renderAll() {
  // Dashboard Stats
  const totalSales = agents.reduce((sum, a) => sum + a.total_sales, 0);
  const totalComm = agents.reduce((sum, a) => sum + a.total_commission, 0);
  const pendingPayout = payouts.filter((p) => p.status !== "Paid").reduce((sum, p) => sum + p.amount, 0);

  document.getElementById("stat-agents").textContent = agents.length;
  document.getElementById("stat-sales").textContent = `₹${totalSales.toLocaleString()}`;
  document.getElementById("stat-commissions").textContent = `₹${totalComm.toLocaleString()}`;
  document.getElementById("stat-pending").textContent = `₹${pendingPayout.toLocaleString()}`;

  // Leaderboard
  const sorted = [...agents].sort((a, b) => b.total_commission - a.total_commission);
  const lbBody = document.querySelector("#dashboard-leaderboard tbody");
  lbBody.innerHTML = sorted
    .map(
      (a, idx) => `
      <tr>
        <td>#${idx + 1}</td>
        <td><strong>${a.name}</strong></td>
        <td><span class="badge badge-gold">${a.tier}</span></td>
        <td>₹${a.total_sales.toLocaleString()}</td>
        <td>₹${a.total_commission.toLocaleString()}</td>
      </tr>`
    )
    .join("");

  // Populate Dropdowns
  const options = agents.map((a) => `<option value="${a.id}">${a.name} (${a.tier})</option>`).join("");
  document.getElementById("calc-agent").innerHTML = options;
  document.getElementById("payout-agent").innerHTML = options;

  // Structures Table
  document.querySelector("#structures-table tbody").innerHTML = commissionStructures
    .map(
      (s) => `
      <tr>
        <td><span class="badge badge-gold">${s.tier}</span></td>
        <td>${s.percentage}%</td>
        <td>${s.type}</td>
        <td>${s.min_sales}</td>
        <td>+${s.bonus}%</td>
      </tr>`
    )
    .join("");

  // Payouts Table
  document.querySelector("#payouts-table tbody").innerHTML = payouts
    .map((p) => {
      const agent = agents.find((a) => a.id === p.agent_id);
      return `
        <tr>
          <td>#PAY-${p.id}</td>
          <td>${agent ? agent.name : "Unknown"}</td>
          <td>₹${p.amount.toLocaleString()}</td>
          <td>${p.method}</td>
          <td>${p.date}</td>
          <td><span class="badge ${p.status === "Paid" ? "badge-green" : "badge-gold"}">${p.status}</span></td>
          <td><button class="btn btn-outline btn-sm" onclick="togglePayoutStatus(${p.id})">Toggle Status</button></td>
        </tr>`;
    })
    .join("");

  // History Table
  document.querySelector("#history-table tbody").innerHTML = commissions
    .map((c) => {
      const agent = agents.find((a) => a.id === c.agent_id);
      return `
        <tr>
          <td>#${c.id}</td>
          <td>${c.date}</td>
          <td>${agent ? agent.name : "Unknown"}</td>
          <td>${c.policy_id}</td>
          <td>${c.type}</td>
          <td>₹${c.premium.toLocaleString()}</td>
          <td>${c.rate}%</td>
          <td><strong>₹${c.amount.toLocaleString()}</strong></td>
        </tr>`;
    })
    .join("");

  // Performance Bars
  const maxSales = Math.max(...agents.map((a) => a.total_sales), 1);
  document.getElementById("performance-bars").innerHTML = sorted
    .map((a) => {
      const pct = Math.round((a.total_sales / maxSales) * 100);
      return `
        <div class="perf-row">
          <div class="perf-label">
            <span>${a.name} (${a.tier})</span>
            <span>Sales: ₹${a.total_sales.toLocaleString()} | Commission: ₹${a.total_commission.toLocaleString()}</span>
          </div>
          <div class="progress-bg"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>`;
    })
    .join("");

  renderAgents();
}

checkAuth();
