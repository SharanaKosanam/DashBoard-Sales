const salesData = [
  ["2025-12-04", "Aarav Mehta", "Laptop Pro 14", "North", "Electronics", 3, 246000, 54000],
  ["2025-12-08", "Maya Singh", "Cloud Suite Basic", "West", "Software", 12, 96000, 42000],
  ["2025-12-15", "Rohan Iyer", "Ergo Chair", "South", "Furniture", 8, 104000, 26000],
  ["2025-12-21", "Priya Shah", "Desk Organizer", "East", "Office Supplies", 30, 45000, 13500],
  ["2026-01-06", "Dev Patel", "Standing Desk", "West", "Furniture", 5, 145000, 36000],
  ["2026-01-11", "Neha Kapoor", "Wireless Keyboard", "North", "Electronics", 18, 63000, 17100],
  ["2026-01-18", "Kabir Rao", "Analytics Pro", "East", "Software", 7, 154000, 73500],
  ["2026-01-25", "Ananya Das", "Printer Paper Case", "South", "Office Supplies", 42, 37800, 8800],
  ["2026-02-03", "Vikram Nair", "4K Monitor", "West", "Electronics", 9, 189000, 40500],
  ["2026-02-10", "Sara Khan", "CRM Enterprise", "North", "Software", 4, 220000, 99000],
  ["2026-02-16", "Meera Joshi", "Conference Table", "South", "Furniture", 2, 132000, 31500],
  ["2026-02-22", "Ishaan Bose", "Notebook Bundle", "East", "Office Supplies", 65, 52000, 14300],
  ["2026-03-02", "Tara Menon", "Tablet Air", "South", "Electronics", 11, 231000, 50800],
  ["2026-03-09", "Nikhil Jain", "Design Studio", "West", "Software", 9, 198000, 81200],
  ["2026-03-17", "Leela Roy", "Storage Cabinet", "East", "Furniture", 6, 87000, 19200],
  ["2026-03-24", "Aditya Sen", "Ink Cartridge Pack", "North", "Office Supplies", 48, 76800, 21000],
  ["2026-04-02", "Aisha Verma", "Noise Cancel Headset", "North", "Electronics", 16, 112000, 30400],
  ["2026-04-08", "Farhan Ali", "Security Suite", "South", "Software", 6, 174000, 78300],
  ["2026-04-16", "Reva Thomas", "Lounge Sofa", "West", "Furniture", 3, 165000, 41200],
  ["2026-04-23", "Om Sharma", "Label Maker", "East", "Office Supplies", 20, 58000, 15600],
  ["2026-05-01", "Kavya Reddy", "Workstation Dock", "West", "Electronics", 14, 154000, 36500],
  ["2026-05-04", "Arjun Malhotra", "Data Warehouse", "North", "Software", 3, 255000, 121000],
  ["2026-05-07", "Simran Gill", "Executive Desk", "South", "Furniture", 4, 152000, 38200],
  ["2026-05-09", "Harsh Soni", "Binder Set", "East", "Office Supplies", 90, 67500, 18200],
].map(([date, customer, product, region, category, units, revenue, profit]) => ({
  date,
  customer,
  product,
  region,
  category,
  units,
  revenue,
  profit,
}));

const palette = {
  blue: "#2563eb",
  green: "#10b981",
  amber: "#f59e0b",
  rose: "#f43f5e",
  violet: "#7c3aed",
  text: "#172033",
  muted: "#667085",
  grid: "#eef1f5",
};

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const shortCurrency = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const controls = {
  startDate: document.querySelector("#startDate"),
  endDate: document.querySelector("#endDate"),
  region: document.querySelector("#regionFilter"),
  category: document.querySelector("#categoryFilter"),
  search: document.querySelector("#searchInput"),
};

const kpis = {
  sales: document.querySelector("#totalSales"),
  revenue: document.querySelector("#totalRevenue"),
  profit: document.querySelector("#totalProfit"),
  orders: document.querySelector("#totalOrders"),
};

const tableBody = document.querySelector("#salesTable");
const charts = {};

Chart.defaults.font.family =
  'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
Chart.defaults.color = palette.muted;
Chart.defaults.plugins.tooltip.backgroundColor = "#172033";
Chart.defaults.plugins.tooltip.padding = 12;
Chart.defaults.plugins.tooltip.cornerRadius = 8;

function getFilteredRows() {
  const start = new Date(`${controls.startDate.value}T00:00:00`);
  const end = new Date(`${controls.endDate.value}T23:59:59`);
  const query = controls.search.value.trim().toLowerCase();

  return salesData.filter((row) => {
    const date = new Date(`${row.date}T12:00:00`);
    const matchesDate = date >= start && date <= end;
    const matchesRegion = controls.region.value === "all" || row.region === controls.region.value;
    const matchesCategory =
      controls.category.value === "all" || row.category === controls.category.value;
    const matchesSearch =
      !query ||
      row.product.toLowerCase().includes(query) ||
      row.customer.toLowerCase().includes(query);

    return matchesDate && matchesRegion && matchesCategory && matchesSearch;
  });
}

function groupBy(rows, key) {
  return rows.reduce((groups, row) => {
    const label = typeof key === "function" ? key(row) : row[key];
    groups[label] = groups[label] || [];
    groups[label].push(row);
    return groups;
  }, {});
}

function sum(rows, key) {
  return rows.reduce((total, row) => total + row[key], 0);
}

function formatMonth(dateValue) {
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "2-digit",
  }).format(new Date(`${dateValue}T12:00:00`));
}

function formatDate(dateValue) {
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${dateValue}T12:00:00`));
}

function tooltipCurrency(context) {
  const label = context.dataset.label ? `${context.dataset.label}: ` : "";
  return `${label}${currency.format(context.parsed.y)}`;
}

function makeOrUpdateChart(id, config) {
  if (charts[id]) {
    charts[id].destroy();
  }

  charts[id] = new Chart(document.querySelector(`#${id}`), config);
}

function baseOptions(extra = {}) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 650,
      easing: "easeOutQuart",
    },
    plugins: {
      legend: {
        labels: {
          boxWidth: 12,
          usePointStyle: true,
        },
      },
      tooltip: {
        callbacks: {
          label: tooltipCurrency,
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: palette.grid,
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: palette.grid,
        },
        ticks: {
          callback: (value) => `₹${shortCurrency.format(value)}`,
        },
      },
    },
    ...extra,
  };
}

function updateKpis(rows) {
  const revenue = sum(rows, "revenue");
  const profit = sum(rows, "profit");
  const units = sum(rows, "units");

  kpis.sales.textContent = units.toLocaleString("en-IN");
  kpis.revenue.textContent = currency.format(revenue);
  kpis.profit.textContent = currency.format(profit);
  kpis.orders.textContent = rows.length.toLocaleString("en-IN");
}

function drawMonthlySales(rows) {
  const grouped = groupBy(rows, (row) => formatMonth(row.date));
  const labels = Object.keys(grouped);
  const data = labels.map((label) => sum(grouped[label], "revenue"));

  makeOrUpdateChart("monthlySalesChart", {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Revenue",
          data,
          borderColor: palette.blue,
          backgroundColor: "rgba(37, 99, 235, 0.12)",
          borderWidth: 3,
          pointRadius: 4,
          pointHoverRadius: 7,
          tension: 0.35,
          fill: true,
        },
      ],
    },
    options: baseOptions(),
  });
}

function drawCategorySales(rows) {
  const grouped = groupBy(rows, "category");
  const labels = Object.keys(grouped);
  const data = labels.map((label) => sum(grouped[label], "revenue"));

  makeOrUpdateChart("categorySalesChart", {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Revenue",
          data,
          backgroundColor: [palette.blue, palette.green, palette.amber, palette.violet],
          borderRadius: 7,
        },
      ],
    },
    options: baseOptions({
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: (context) => `Revenue: ${currency.format(context.parsed.x)}`,
          },
        },
      },
    }),
  });
}

function drawRegionalSales(rows) {
  const grouped = groupBy(rows, "region");
  const labels = Object.keys(grouped);
  const data = labels.map((label) => sum(grouped[label], "revenue"));

  makeOrUpdateChart("regionalSalesChart", {
    type: "pie",
    data: {
      labels,
      datasets: [
        {
          data,
          backgroundColor: [palette.blue, palette.green, palette.amber, palette.rose],
          borderColor: "#ffffff",
          borderWidth: 3,
        },
      ],
    },
    options: baseOptions({
      scales: {},
      plugins: {
        legend: {
          position: "bottom",
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              const total = context.dataset.data.reduce((value, item) => value + item, 0);
              const percent = total ? Math.round((context.parsed / total) * 100) : 0;
              return `${context.label}: ${currency.format(context.parsed)} (${percent}%)`;
            },
          },
        },
      },
    }),
  });
}

function drawProfitRevenue(rows) {
  makeOrUpdateChart("profitRevenueChart", {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Orders",
          data: rows.map((row) => ({
            x: row.revenue,
            y: row.profit,
            product: row.product,
          })),
          pointBackgroundColor: palette.violet,
          pointBorderColor: "#ffffff",
          pointBorderWidth: 2,
          pointRadius: 6,
          pointHoverRadius: 8,
        },
      ],
    },
    options: baseOptions({
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            title: (items) => items[0].raw.product,
            label: (context) => [
              `Revenue: ${currency.format(context.parsed.x)}`,
              `Profit: ${currency.format(context.parsed.y)}`,
            ],
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: {
            color: palette.grid,
          },
          title: {
            display: true,
            text: "Revenue",
          },
          ticks: {
            callback: (value) => `₹${shortCurrency.format(value)}`,
          },
        },
        y: {
          beginAtZero: true,
          grid: {
            color: palette.grid,
          },
          title: {
            display: true,
            text: "Profit",
          },
          ticks: {
            callback: (value) => `₹${shortCurrency.format(value)}`,
          },
        },
      },
    }),
  });
}

function drawTopProducts(rows) {
  const grouped = groupBy(rows, "product");
  const products = Object.keys(grouped)
    .map((product) => ({
      product,
      revenue: sum(grouped[product], "revenue"),
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  makeOrUpdateChart("topProductsChart", {
    type: "bar",
    data: {
      labels: products.map((item) => item.product),
      datasets: [
        {
          label: "Revenue",
          data: products.map((item) => item.revenue),
          backgroundColor: "rgba(37, 99, 235, 0.82)",
          borderRadius: 7,
        },
      ],
    },
    options: baseOptions({
      indexAxis: "y",
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: tooltipCurrency,
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: {
            color: palette.grid,
          },
          ticks: {
            callback: (value) => `₹${shortCurrency.format(value)}`,
          },
        },
        y: {
          grid: {
            display: false,
          },
        },
      },
    }),
  });
}

function renderTable(rows) {
  const recentRows = [...rows].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);

  if (!recentRows.length) {
    tableBody.innerHTML = `
      <tr>
        <td class="empty-row" colspan="7">No sales match the selected filters.</td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = recentRows
    .map(
      (row) => `
        <tr>
          <td>${formatDate(row.date)}</td>
          <td>${row.customer}</td>
          <td>${row.product}</td>
          <td>${row.region}</td>
          <td>${row.category}</td>
          <td class="number">${currency.format(row.revenue)}</td>
          <td class="number">${currency.format(row.profit)}</td>
        </tr>
      `
    )
    .join("");
}

function updateDashboard() {
  const rows = getFilteredRows();

  updateKpis(rows);
  drawMonthlySales(rows);
  drawCategorySales(rows);
  drawRegionalSales(rows);
  drawProfitRevenue(rows);
  drawTopProducts(rows);
  renderTable(rows);
}

Object.values(controls).forEach((control) => {
  control.addEventListener("input", updateDashboard);
});

window.addEventListener("load", updateDashboard);
