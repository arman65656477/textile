// ============================================
// TEXTILE ERP MANAGEMENT SYSTEM - JavaScript
// ============================================

// Data Storage Keys
const STORAGE_KEYS = {
    PURCHASES: 'textile_purchases',
    INVENTORY: 'textile_inventory',
    PRODUCTION: 'textile_production',
    SALES: 'textile_sales',
    ACTIVITIES: 'textile_activities',
    USER: 'textile_user'
};

// Demo Data for Initial Setup
const DEMO_DATA = {
    purchases: [
        {
            id: 1,
            date: '2024-01-15',
            supplier: 'Yarn Suppliers Ltd.',
            material: 'Cotton Yarn',
            quantity: 500,
            unit: 'Kg',
            rate: 250,
            total: 125000,
            invoiceNo: 'INV-2024-001'
        },
        {
            id: 2,
            date: '2024-01-16',
            supplier: 'Fabric World',
            material: 'Raw Fabric',
            quantity: 1000,
            unit: 'Meter',
            rate: 80,
            total: 80000,
            invoiceNo: 'INV-2024-002'
        }
    ],
    production: [
        {
            id: 1,
            date: '2024-01-16',
            process: 'Weaving',
            machine: 'Loom-101',
            inputMaterial: 'Cotton Yarn',
            outputProduct: 'Cotton Fabric',
            inputQty: 100,
            outputQty: 95,
            waste: 5,
            efficiency: 95,
            operator: 'John Doe'
        }
    ],
    sales: [
        {
            id: 1,
            date: '2024-01-16',
            customer: 'Fashion Store',
            product: 'Cotton Fabric',
            quantity: 50,
            unit: 'Meter',
            rate: 120,
            total: 6000,
            status: 'Paid',
            invoiceNo: 'SINV-2024-001'
        }
    ]
};

// ============================================
// 1. AUTHENTICATION & SESSION MANAGEMENT
// ============================================

// Check if user is logged in
function checkAuth() {
    const user = localStorage.getItem(STORAGE_KEYS.USER);
    const currentPage = window.location.pathname.split('/').pop();
    
    // If not logged in and trying to access protected pages
    if (!user && currentPage !== 'login.html' && currentPage !== '') {
        window.location.href = 'login.html';
        return false;
    }
    
    // If logged in and trying to access login page
    if (user && currentPage === 'login.html') {
        window.location.href = 'dashboard.html';
        return false;
    }
    
    return !!user;
}

// Login Function
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');
    
    // Default credentials
    const DEFAULT_USERNAME = 'admin';
    const DEFAULT_PASSWORD = 'arman';
    
    if (username === DEFAULT_USERNAME && password === DEFAULT_PASSWORD) {
        // Save user session
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({
            username: username,
            loginTime: new Date().toISOString()
        }));
        
        // Record activity
        addActivity('User logged in');
        
        // Redirect to dashboard
        window.location.href = 'dashboard.html';
    } else {
        errorDiv.textContent = 'Invalid username or password';
        errorDiv.style.display = 'block';
        
        // Hide error after 3 seconds
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 3000);
    }
}

// Logout Function
function handleLogout() {
    localStorage.removeItem(STORAGE_KEYS.USER);
    addActivity('User logged out');
    window.location.href = 'login.html';
}

// ============================================
// 2. DATA MANAGEMENT FUNCTIONS
// ============================================

// Initialize Data Storage
function initializeData() {
    if (!localStorage.getItem(STORAGE_KEYS.PURCHASES)) {
        localStorage.setItem(STORAGE_KEYS.PURCHASES, JSON.stringify(DEMO_DATA.purchases));
    }
    
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTION)) {
        localStorage.setItem(STORAGE_KEYS.PRODUCTION, JSON.stringify(DEMO_DATA.production));
    }
    
    if (!localStorage.getItem(STORAGE_KEYS.SALES)) {
        localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(DEMO_DATA.sales));
    }
    
    if (!localStorage.getItem(STORAGE_KEYS.ACTIVITIES)) {
        localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify([]));
    }
    
    // Initialize inventory based on other data
    updateInventory();
}

// Get Data from LocalStorage
function getData(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

// Save Data to LocalStorage
function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Add Activity Log
function addActivity(description) {
    const activities = getData(STORAGE_KEYS.ACTIVITIES);
    activities.unshift({
        id: Date.now(),
        timestamp: new Date().toISOString(),
        description: description,
        type: 'system'
    });
    
    // Keep only last 50 activities
    if (activities.length > 50) {
        activities.pop();
    }
    
    saveData(STORAGE_KEYS.ACTIVITIES, activities);
}

// ============================================
// 3. PURCHASE MANAGEMENT
// ============================================

// Show/Hide Purchase Form
function showPurchaseForm() {
    document.getElementById('purchaseForm').style.display = 'block';
    document.getElementById('purchaseDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('invoiceNo').value = 'INV-' + new Date().getFullYear() + '-' + 
        String(Date.now()).slice(-4);
}

function hidePurchaseForm() {
    document.getElementById('purchaseForm').style.display = 'none';
    document.getElementById('addPurchaseForm').reset();
}

// Calculate Total Amount
function calculatePurchaseTotal() {
    const quantity = parseFloat(document.getElementById('quantity').value) || 0;
    const rate = parseFloat(document.getElementById('rate').value) || 0;
    const total = quantity * rate;
    document.getElementById('totalAmount').value = '₹' + total.toFixed(2);
}

// Save Purchase
function savePurchase(event) {
    event.preventDefault();
    
    const purchases = getData(STORAGE_KEYS.PURCHASES);
    
    const newPurchase = {
        id: Date.now(),
        date: document.getElementById('purchaseDate').value,
        supplier: document.getElementById('supplierName').value,
        material: document.getElementById('materialType').value,
        quantity: parseFloat(document.getElementById('quantity').value),
        unit: document.getElementById('unit').value,
        rate: parseFloat(document.getElementById('rate').value),
        total: parseFloat(document.getElementById('quantity').value) * 
               parseFloat(document.getElementById('rate').value),
        invoiceNo: document.getElementById('invoiceNo').value
    };
    
    purchases.push(newPurchase);
    saveData(STORAGE_KEYS.PURCHASES, purchases);
    
    // Update inventory
    updateInventory();
    
    // Record activity
    addActivity(`Purchased ${newPurchase.quantity} ${newPurchase.unit} of ${newPurchase.material}`);
    
    // Show success message
    alert('Purchase saved successfully!');
    
    // Reset form and reload data
    hidePurchaseForm();
    loadPurchaseData();
}

// Load Purchase Data
function loadPurchaseData() {
    const purchases = getData(STORAGE_KEYS.PURCHASES);
    const tableBody = document.getElementById('purchaseTableBody');
    
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    purchases.forEach(purchase => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(purchase.date)}</td>
            <td>${purchase.supplier}</td>
            <td>${purchase.material}</td>
            <td>${purchase.quantity} ${purchase.unit}</td>
            <td>₹${purchase.rate.toFixed(2)}</td>
            <td>₹${purchase.total.toFixed(2)}</td>
            <td>
                <button onclick="editPurchase(${purchase.id})" class="btn-small">✏️</button>
                <button onclick="deletePurchase(${purchase.id})" class="btn-small btn-danger">🗑️</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// ============================================
// 4. INVENTORY MANAGEMENT
// ============================================

// Update Inventory from all data sources
function updateInventory() {
    const purchases = getData(STORAGE_KEYS.PURCHASES);
    const production = getData(STORAGE_KEYS.PRODUCTION);
    const sales = getData(STORAGE_KEYS.SALES);
    
    // Process raw materials from purchases
    const rawMaterials = {};
    purchases.forEach(purchase => {
        const key = purchase.material;
        if (!rawMaterials[key]) {
            rawMaterials[key] = {
                name: purchase.material,
                type: 'Raw Material',
                quantity: 0,
                unit: purchase.unit,
                totalCost: 0,
                avgRate: 0
            };
        }
        rawMaterials[key].quantity += purchase.quantity;
        rawMaterials[key].totalCost += purchase.total;
        rawMaterials[key].avgRate = rawMaterials[key].totalCost / rawMaterials[key].quantity;
    });
    
    // Process finished goods from production and sales
    const finishedGoods = {};
    
    // Add from production
    production.forEach(prod => {
        const key = prod.outputProduct;
        if (!finishedGoods[key]) {
            finishedGoods[key] = {
                name: prod.outputProduct,
                category: prod.process,
                quantity: 0,
                unit: 'Meter',
                avgCost: 100, // Default cost
                totalValue: 0
            };
        }
        finishedGoods[key].quantity += prod.outputQty;
    });
    
    // Subtract from sales
    sales.forEach(sale => {
        if (finishedGoods[sale.product]) {
            finishedGoods[sale.product].quantity -= sale.quantity;
        }
    });
    
    // Save to localStorage
    const inventory = {
        rawMaterials: Object.values(rawMaterials),
        finishedGoods: Object.values(finishedGoods),
        lastUpdated: new Date().toISOString()
    };
    
    saveData(STORAGE_KEYS.INVENTORY, inventory);
    
    // Update dashboard if on dashboard page
    updateDashboard();
    
    return inventory;
}

// Load Inventory Data
function loadInventoryData() {
    const inventory = getData(STORAGE_KEYS.INVENTORY);
    const rawMaterialBody = document.getElementById('rawMaterialBody');
    const finishedGoodsBody = document.getElementById('finishedGoodsBody');
    
    if (!inventory.rawMaterials || !inventory.finishedGoods) {
        updateInventory();
        return;
    }
    
    // Update summary counts
    if (document.getElementById('rawMaterialCount')) {
        document.getElementById('rawMaterialCount').textContent = 
            inventory.rawMaterials.length + ' Items';
    }
    
    if (document.getElementById('finishedGoodsCount')) {
        document.getElementById('finishedGoodsCount').textContent = 
            inventory.finishedGoods.length + ' Items';
    }
    
    // Count low stock items
    let lowStockCount = 0;
    inventory.rawMaterials.forEach(item => {
        if (item.quantity < 100) lowStockCount++; // Threshold for low stock
    });
    
    if (document.getElementById('lowStockCount')) {
        document.getElementById('lowStockCount').textContent = lowStockCount + ' Items';
    }
    
    // Calculate total value
    let totalValue = 0;
    inventory.rawMaterials.forEach(item => {
        totalValue += item.totalCost;
    });
    inventory.finishedGoods.forEach(item => {
        totalValue += item.totalValue;
    });
    
    if (document.getElementById('totalInventoryValue')) {
        document.getElementById('totalInventoryValue').textContent = '₹' + totalValue.toFixed(2);
    }
    
    // Load raw materials table
    if (rawMaterialBody) {
        rawMaterialBody.innerHTML = '';
        inventory.rawMaterials.forEach(item => {
            const row = document.createElement('tr');
            const status = item.quantity < 100 ? '⚠ Low Stock' : '✅ In Stock';
            const statusClass = item.quantity < 100 ? 'status-warning' : 'status-success';
            
            row.innerHTML = `
                <td>${item.name}</td>
                <td>${item.type}</td>
                <td>${item.quantity.toFixed(2)}</td>
                <td>${item.unit}</td>
                <td>₹${item.avgRate ? item.avgRate.toFixed(2) : '0.00'}</td>
                <td>₹${item.totalCost ? item.totalCost.toFixed(2) : '0.00'}</td>
                <td class="${statusClass}">${status}</td>
            `;
            rawMaterialBody.appendChild(row);
        });
    }
    
    // Load finished goods table
    if (finishedGoodsBody) {
        finishedGoodsBody.innerHTML = '';
        inventory.finishedGoods.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.name}</td>
                <td>${item.category}</td>
                <td>${item.quantity.toFixed(2)}</td>
                <td>${item.unit}</td>
                <td>₹${item.avgCost ? item.avgCost.toFixed(2) : '0.00'}</td>
                <td>₹${(item.quantity * item.avgCost).toFixed(2)}</td>
                <td>${formatDate(inventory.lastUpdated)}</td>
            `;
            finishedGoodsBody.appendChild(row);
        });
    }
}

// ============================================
// 5. PRODUCTION MANAGEMENT
// ============================================

// Show/Hide Production Form
function showProductionForm() {
    document.getElementById('productionForm').style.display = 'block';
    document.getElementById('productionDate').value = new Date().toISOString().split('T')[0];
}

function hideProductionForm() {
    document.getElementById('productionForm').style.display = 'none';
    document.getElementById('addProductionForm').reset();
}

// Save Production
function saveProduction(event) {
    event.preventDefault();
    
    const production = getData(STORAGE_KEYS.PRODUCTION);
    
    const inputQty = parseFloat(document.getElementById('inputQuantity').value);
    const outputQty = parseFloat(document.getElementById('outputQuantity').value);
    const waste = parseFloat(document.getElementById('waste').value) || 0;
    const efficiency = ((outputQty / inputQty) * 100).toFixed(1);
    
    const newProduction = {
        id: Date.now(),
        date: document.getElementById('productionDate').value,
        process: document.getElementById('processType').value,
        machine: document.getElementById('machineName').value,
        inputMaterial: document.getElementById('inputMaterial').value,
        outputProduct: document.getElementById('outputProduct').value,
        inputQty: inputQty,
        outputQty: outputQty,
        waste: waste,
        efficiency: efficiency,
        operator: document.getElementById('operator').value || 'Not Specified'
    };
    
    production.push(newProduction);
    saveData(STORAGE_KEYS.PRODUCTION, production);
    
    // Update inventory
    updateInventory();
    
    // Record activity
    addActivity(`Produced ${outputQty} units via ${newProduction.process}`);
    
    alert('Production record saved successfully!');
    hideProductionForm();
    loadProductionData();
}

// Load Production Data
function loadProductionData() {
    const production = getData(STORAGE_KEYS.PRODUCTION);
    const tableBody = document.getElementById('productionTableBody');
    const today = new Date().toISOString().split('T')[0];
    
    if (!tableBody) return;
    
    // Filter today's production
    const todayProduction = production.filter(p => p.date === today);
    
    tableBody.innerHTML = '';
    
    let totalOutput = 0;
    let totalWaste = 0;
    let totalEfficiency = 0;
    
    todayProduction.forEach(prod => {
        const row = document.createElement('tr');
        const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        row.innerHTML = `
            <td>${time}</td>
            <td>${prod.process}</td>
            <td>${prod.inputQty} units</td>
            <td>${prod.outputQty} units</td>
            <td>${prod.waste} units</td>
            <td>${prod.efficiency}%</td>
            <td>${prod.operator}</td>
        `;
        tableBody.appendChild(row);
        
        totalOutput += prod.outputQty;
        totalWaste += prod.waste;
        totalEfficiency += parseFloat(prod.efficiency);
    });
    
    // Update summary
    if (document.getElementById('totalProductionToday')) {
        document.getElementById('totalProductionToday').textContent = 
            totalOutput.toFixed(2) + ' Units';
    }
    
    if (document.getElementById('totalWasteToday')) {
        document.getElementById('totalWasteToday').textContent = 
            totalWaste.toFixed(2) + ' Units';
    }
    
    if (document.getElementById('avgEfficiency')) {
        const avgEff = todayProduction.length > 0 ? 
            (totalEfficiency / todayProduction.length).toFixed(1) : 0;
        document.getElementById('avgEfficiency').textContent = avgEff + '%';
    }
}

// ============================================
// 6. SALES MANAGEMENT
// ============================================

// Show/Hide Sales Form
function showSalesForm() {
    document.getElementById('salesForm').style.display = 'block';
    document.getElementById('salesDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('salesInvoiceNo').value = 'SINV-' + 
        new Date().getFullYear() + '-' + String(Date.now()).slice(-4);
}

function hideSalesForm() {
    document.getElementById('salesForm').style.display = 'none';
    document.getElementById('addSalesForm').reset();
}

// Calculate Sales Total
function calculateSalesTotal() {
    const quantity = parseFloat(document.getElementById('salesQuantity').value) || 0;
    const rate = parseFloat(document.getElementById('salesRate').value) || 0;
    const total = quantity * rate;
    document.getElementById('salesTotalAmount').value = '₹' + total.toFixed(2);
}

// Save Sales
function saveSales(event) {
    event.preventDefault();
    
    const sales = getData(STORAGE_KEYS.SALES);
    
    const newSale = {
        id: Date.now(),
        date: document.getElementById('salesDate').value,
        customer: document.getElementById('customerName').value,
        phone: document.getElementById('customerPhone').value,
        product: document.getElementById('product').value,
        quantity: parseFloat(document.getElementById('salesQuantity').value),
        unit: document.getElementById('salesUnit').value,
        rate: parseFloat(document.getElementById('salesRate').value),
        total: parseFloat(document.getElementById('salesQuantity').value) * 
               parseFloat(document.getElementById('salesRate').value),
        status: document.getElementById('paymentStatus').value,
        invoiceNo: document.getElementById('salesInvoiceNo').value
    };
    
    sales.push(newSale);
    saveData(STORAGE_KEYS.SALES, sales);
    
    // Update inventory
    updateInventory();
    
    // Record activity
    addActivity(`Sold ${newSale.quantity} ${newSale.unit} of ${newSale.product} to ${newSale.customer}`);
    
    alert('Sales order saved successfully!');
    hideSalesForm();
    loadSalesData();
}

// Load Sales Data
function loadSalesData() {
    const sales = getData(STORAGE_KEYS.SALES);
    const tableBody = document.getElementById('salesTableBody');
    
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    let totalSales = 0;
    
    sales.forEach(sale => {
        const row = document.createElement('tr');
        const statusClass = sale.status === 'Paid' ? 'status-success' : 
                          sale.status === 'Pending' ? 'status-warning' : 'status-info';
        
        row.innerHTML = `
            <td>${formatDate(sale.date)}</td>
            <td>${sale.customer}</td>
            <td>${sale.product}</td>
            <td>${sale.quantity} ${sale.unit}</td>
            <td>₹${sale.rate.toFixed(2)}</td>
            <td>₹${sale.total.toFixed(2)}</td>
            <td class="${statusClass}">${sale.status}</td>
            <td>
                <button onclick="editSale(${sale.id})" class="btn-small">✏️</button>
                <button onclick="deleteSale(${sale.id})" class="btn-small btn-danger">🗑️</button>
            </td>
        `;
        tableBody.appendChild(row);
        
        totalSales += sale.total;
    });
    
    // Update total sales
    if (document.getElementById('totalSalesAmount')) {
        document.getElementById('totalSalesAmount').innerHTML = 
            `<strong>₹${totalSales.toFixed(2)}</strong>`;
    }
}

// ============================================
// 7. REPORTS MODULE
// ============================================

// Generate Report
function generateReport() {
    const reportType = document.getElementById('reportType').value;
    const dateFrom = document.getElementById('dateFrom').value;
    const dateTo = document.getElementById('dateTo').value;
    
    let data = [];
    let reportTitle = '';
    let headers = [];
    
    switch(reportType) {
        case 'purchase':
            data = getData(STORAGE_KEYS.PURCHASES);
            reportTitle = 'Purchase Report';
            headers = ['Date', 'Supplier', 'Material', 'Quantity', 'Rate', 'Total', 'Invoice No'];
            break;
        case 'sales':
            data = getData(STORAGE_KEYS.SALES);
            reportTitle = 'Sales Report';
            headers = ['Date', 'Customer', 'Product', 'Quantity', 'Rate', 'Total', 'Status'];
            break;
        case 'production':
            data = getData(STORAGE_KEYS.PRODUCTION);
            reportTitle = 'Production Report';
            headers = ['Date', 'Process', 'Input', 'Output', 'Waste', 'Efficiency', 'Operator'];
            break;
        case 'inventory':
            data = getData(STORAGE_KEYS.INVENTORY);
            reportTitle = 'Inventory Report';
            break;
    }
    
    // Filter by date if dates are provided
    if (dateFrom && dateTo) {
        data = data.filter(item => {
            const itemDate = new Date(item.date);
            const fromDate = new Date(dateFrom);
            const toDate = new Date(dateTo);
            return itemDate >= fromDate && itemDate <= toDate;
        });
    }
    
    // Update report title
    document.getElementById('reportTitle').textContent = reportTitle;
    
    // Generate report summary
    generateReportSummary(data, reportType);
    
    // Generate report table
    generateReportTable(data, reportType, headers);
    
    // Generate charts
    generateCharts();
}

// Generate Report Summary
function generateReportSummary(data, type) {
    const summaryDiv = document.getElementById('reportSummary');
    let summaryHTML = '';
    
    if (type === 'purchase') {
        const totalPurchases = data.reduce((sum, item) => sum + item.total, 0);
        const avgPurchase = data.length > 0 ? totalPurchases / data.length : 0;
        
        summaryHTML = `
            <div class="summary-cards">
                <div class="summary-card">
                    <h3>Total Purchases</h3>
                    <p>${data.length}</p>
                </div>
                <div class="summary-card">
                    <h3>Total Amount</h3>
                    <p>₹${totalPurchases.toFixed(2)}</p>
                </div>
                <div class="summary-card">
                    <h3>Average Purchase</h3>
                    <p>₹${avgPurchase.toFixed(2)}</p>
                </div>
                <div class="summary-card">
                    <h3>Date Range</h3>
                    <p>${document.getElementById('dateFrom').value || 'All'} to ${document.getElementById('dateTo').value || 'All'}</p>
                </div>
            </div>
        `;
    } else if (type === 'sales') {
        const totalSales = data.reduce((sum, item) => sum + item.total, 0);
        const paidSales = data.filter(item => item.status === 'Paid').reduce((sum, item) => sum + item.total, 0);
        
        summaryHTML = `
            <div class="summary-cards">
                <div class="summary-card">
                    <h3>Total Orders</h3>
                    <p>${data.length}</p>
                </div>
                <div class="summary-card">
                    <h3>Total Sales</h3>
                    <p>₹${totalSales.toFixed(2)}</p>
                </div>
                <div class="summary-card">
                    <h3>Paid Amount</h3>
                    <p>₹${paidSales.toFixed(2)}</p>
                </div>
                <div class="summary-card">
                    <h3>Collection Rate</h3>
                    <p>${totalSales > 0 ? ((paidSales / totalSales) * 100).toFixed(1) : 0}%</p>
                </div>
            </div>
        `;
    }
    
    summaryDiv.innerHTML = summaryHTML;
}

// Generate Report Table
function generateReportTable(data, type, headers) {
    const tableHead = document.getElementById('reportTableHead');
    const tableBody = document.getElementById('reportTableBody');
    const tableFoot = document.getElementById('reportTableFoot');
    
    // Clear existing content
    tableHead.innerHTML = '';
    tableBody.innerHTML = '';
    tableFoot.innerHTML = '';
    
    // Create table header
    let headHTML = '<tr>';
    headers.forEach(header => {
        headHTML += `<th>${header}</th>`;
    });
    headHTML += '</tr>';
    tableHead.innerHTML = headHTML;
    
    // Create table body
    let total = 0;
    data.forEach(item => {
        let rowHTML = '<tr>';
        
        switch(type) {
            case 'purchase':
                rowHTML += `
                    <td>${formatDate(item.date)}</td>
                    <td>${item.supplier}</td>
                    <td>${item.material}</td>
                    <td>${item.quantity} ${item.unit}</td>
                    <td>₹${item.rate.toFixed(2)}</td>
                    <td>₹${item.total.toFixed(2)}</td>
                    <td>${item.invoiceNo}</td>
                `;
                total += item.total;
                break;
            case 'sales':
                rowHTML += `
                    <td>${formatDate(item.date)}</td>
                    <td>${item.customer}</td>
                    <td>${item.product}</td>
                    <td>${item.quantity} ${item.unit}</td>
                    <td>₹${item.rate.toFixed(2)}</td>
                    <td>₹${item.total.toFixed(2)}</td>
                    <td>${item.status}</td>
                `;
                total += item.total;
                break;
            case 'production':
                rowHTML += `
                    <td>${formatDate(item.date)}</td>
                    <td>${item.process}</td>
                    <td>${item.inputQty} units</td>
                    <td>${item.outputQty} units</td>
                    <td>${item.waste} units</td>
                    <td>${item.efficiency}%</td>
                    <td>${item.operator}</td>
                `;
                break;
        }
        
        rowHTML += '</tr>';
        tableBody.innerHTML += rowHTML;
    });
    
    // Create table footer for financial reports
    if (type === 'purchase' || type === 'sales') {
        tableFoot.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: right;"><strong>Total:</strong></td>
                <td colspan="2"><strong>₹${total.toFixed(2)}</strong></td>
            </tr>
        `;
    }
}

// Generate Charts
function generateCharts() {
    const sales = getData(STORAGE_KEYS.SALES);
    const inventory = getData(STORAGE_KEYS.INVENTORY);
    
    // Group sales by month
    const monthlySales = {};
    sales.forEach(sale => {
        const month = sale.date.substring(0, 7); // YYYY-MM format
        if (!monthlySales[month]) {
            monthlySales[month] = 0;
        }
        monthlySales[month] += sale.total;
    });
    
    // Sales Chart
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
        new Chart(salesCtx, {
            type: 'line',
            data: {
                labels: Object.keys(monthlySales),
                datasets: [{
                    label: 'Monthly Sales (₹)',
                    data: Object.values(monthlySales),
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                }
            }
        });
    }
    
    // Inventory Chart
    const inventoryCtx = document.getElementById('inventoryChart');
    if (inventoryCtx && inventory.rawMaterials) {
        new Chart(inventoryCtx, {
            type: 'doughnut',
            data: {
                labels: inventory.rawMaterials.map(item => item.name),
                datasets: [{
                    data: inventory.rawMaterials.map(item => item.quantity),
                    backgroundColor: [
                        '#667eea', '#764ba2', '#f093fb', '#f5576c',
                        '#4facfe', '#00f2fe', '#43e97b', '#38f9d7'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'right',
                    }
                }
            }
        });
    }
}

// Export to CSV
function exportToCSV() {
    const reportType = document.getElementById('reportType').value;
    let data = [];
    let filename = '';
    
    switch(reportType) {
        case 'purchase':
            data = getData(STORAGE_KEYS.PURCHASES);
            filename = 'purchase_report.csv';
            break;
        case 'sales':
            data = getData(STORAGE_KEYS.SALES);
            filename = 'sales_report.csv';
            break;
        case 'production':
            data = getData(STORAGE_KEYS.PRODUCTION);
            filename = 'production_report.csv';
            break;
    }
    
    if (data.length === 0) {
        alert('No data to export!');
        return;
    }
    
    // Convert to CSV
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(item => 
        Object.values(item).map(value => 
            typeof value === 'string' ? `"${value}"` : value
        ).join(',')
    );
    
    const csv = [headers, ...rows].join('\n');
    
    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    
    addActivity(`Exported ${reportType} report to CSV`);
}

// Print Report
function printReport() {
    window.print();
}

// Export to PDF (simulated - in real app, use jsPDF library)
function exportToPDF() {
    alert('PDF export would require jsPDF library. For this demo, CSV export is available.');
    addActivity('Attempted PDF export');
}

// ============================================
// 8. DASHBOARD FUNCTIONS
// ============================================

// Update Dashboard
function updateDashboard() {
    const inventory = getData(STORAGE_KEYS.INVENTORY);
    const sales = getData(STORAGE_KEYS.SALES);
    const production = getData(STORAGE_KEYS.PRODUCTION);
    const today = new Date().toISOString().split('T')[0];
    
    // Calculate totals
    let totalStock = 0;
    if (inventory.rawMaterials) {
        inventory.rawMaterials.forEach(item => {
            totalStock += item.quantity;
        });
    }
    
    const totalOrders = sales.length;
    
    let todayProduction = 0;
    production.forEach(prod => {
        if (prod.date === today) {
            todayProduction += prod.outputQty;
        }
    });
    
    // Calculate monthly sales
    const currentMonth = today.substring(0, 7); // YYYY-MM
    let monthlySales = 0;
    sales.forEach(sale => {
        if (sale.date.startsWith(currentMonth)) {
            monthlySales += sale.total;
        }
    });
    
    // Update dashboard cards
    if (document.getElementById('totalStock')) {
        document.getElementById('totalStock').textContent = 
            totalStock.toFixed(2) + ' Units';
    }
    
    if (document.getElementById('totalOrders')) {
        document.getElementById('totalOrders').textContent = totalOrders;
    }
    
    if (document.getElementById('todayProduction')) {
        document.getElementById('todayProduction').textContent = 
            todayProduction.toFixed(2) + ' Units';
    }
    
    if (document.getElementById('monthlySales')) {
        document.getElementById('monthlySales').textContent = '₹' + monthlySales.toFixed(2);
    }
    
    // Load recent activities
    loadRecentActivities();
}

// Load Recent Activities
function loadRecentActivities() {
    const activities = getData(STORAGE_KEYS.ACTIVITIES);
    const activityList = document.getElementById('activityList');
    
    if (!activityList) return;
    
    activityList.innerHTML = '';
    
    // Show last 5 activities
    const recentActivities = activities.slice(0, 5);
    
    recentActivities.forEach(activity => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item fade-in';
        
        let icon = '📝';
        if (activity.description.includes('login')) icon = '🔐';
        if (activity.description.includes('logout')) icon = '🚪';
        if (activity.description.includes('Purchase')) icon = '🛒';
        if (activity.description.includes('Sold')) icon = '💰';
        if (activity.description.includes('Produced')) icon = '🏭';
        
        activityItem.innerHTML = `
            <div class="activity-icon" style="background: #e3f2fd;">${icon}</div>
            <div class="activity-content">
                <h4>${activity.description}</h4>
                <p>${formatDateTime(activity.timestamp)}</p>
            </div>
        `;
        
        activityList.appendChild(activityItem);
    });
}

// ============================================
// 9. UTILITY FUNCTIONS
// ============================================

// Format Date
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Format Date & Time
function formatDateTime(dateTimeString) {
    if (!dateTimeString) return 'N/A';
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Get Current Date
function updateCurrentDate() {
    const dateElements = document.querySelectorAll('#currentDate');
    if (dateElements.length > 0) {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        dateElements.forEach(el => {
            el.textContent = now.toLocaleDateString('en-US', options);
        });
    }
}

// Set greeting message
function setGreeting() {
    const greetingElement = document.getElementById('greeting');
    if (greetingElement) {
        const hour = new Date().getHours();
        let greeting = 'Good ';
        
        if (hour < 12) greeting += 'Morning';
        else if (hour < 18) greeting += 'Afternoon';
        else greeting += 'Evening';
        
        greetingElement.textContent = greeting + ', Admin!';
    }
}

// ============================================
// 10. EVENT LISTENERS & INITIALIZATION
// ============================================

// Initialize the application
function initializeApp() {
    // Check authentication
    if (!checkAuth()) {
        return;
    }
    
    // Initialize data storage
    initializeData();
    
    // Update current date
    updateCurrentDate();
    
    // Set greeting
    setGreeting();
    
    // Page-specific initializations
    const currentPage = window.location.pathname.split('/').pop();
    
    switch(currentPage) {
        case 'dashboard.html':
            updateDashboard();
            break;
        case 'purchase.html':
            loadPurchaseData();
            // Add event listeners for purchase form
            const purchaseForm = document.getElementById('addPurchaseForm');
            if (purchaseForm) {
                purchaseForm.addEventListener('submit', savePurchase);
                document.getElementById('quantity').addEventListener('input', calculatePurchaseTotal);
                document.getElementById('rate').addEventListener('input', calculatePurchaseTotal);
            }
            break;
        case 'inventory.html':
            loadInventoryData();
            break;
        case 'production.html':
            loadProductionData();
            // Add event listeners for production form
            const productionForm = document.getElementById('addProductionForm');
            if (productionForm) {
                productionForm.addEventListener('submit', saveProduction);
            }
            break;
        case 'sales.html':
            loadSalesData();
            // Add event listeners for sales form
            const salesForm = document.getElementById('addSalesForm');
            if (salesForm) {
                salesForm.addEventListener('submit', saveSales);
                document.getElementById('salesQuantity').addEventListener('input', calculateSalesTotal);
                document.getElementById('salesRate').addEventListener('input', calculateSalesTotal);
            }
            break;
        case 'reports.html':
            generateReport();
            break;
    }
    
    // Add logout button listeners
    const logoutBtns = document.querySelectorAll('#logoutBtn');
    logoutBtns.forEach(btn => {
        btn.addEventListener('click', handleLogout);
    });
    
    // Add login form listener
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

// Run initialization when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeApp);