// ===========================
// Global State Management
// ===========================
let currentRole = 'Employee';
let paymentRequests = [];
let vendors = [];
let auditLog = [];
let currentPage = 1;
let itemsPerPage = 10;
let sortColumn = null;
let sortDirection = 'asc';
let confirmCallback = null;

// ===========================
// Constants
// ===========================
const STORAGE_KEYS = {
    PAYMENTS: 'payment_requests',
    VENDORS: 'vendors',
    AUDIT_LOG: 'audit_log',
    INITIALIZED: 'data_initialized',
    THEME: 'theme_preference'
};

const STATUS = {
    PENDING_MANAGER: 'Pending_Manager',
    PENDING_MD: 'Pending_MD',
    APPROVED: 'Approved',
    REJECTED: 'Rejected'
};

const THRESHOLD_AMOUNT = 50000;

// ===========================
// Initialization
// ===========================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    attachEventListeners();
    loadThemePreference();
});

function initializeApp() {
    const isInitialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    
    if (!isInitialized) {
        console.log('First time load - fetching seed data...');
        loadSeedData();
    } else {
        console.log('Loading from LocalStorage...');
        showLoading();
        loadFromLocalStorage();
        updateUI();
        hideLoading();
    }
}

// ===========================
// Data Loading
// ===========================
function loadSeedData() {
    showLoading();
    
    fetch('./data/Section5_Seed_Data.json')
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Seed data loaded:', data);
            
            // Transform seed data to application format
            const vendorNames = data.vendors || [];
            vendors = vendorNames.map((name, index) => ({
                id: index + 1,
                name: name
            }));
            
            console.log('Vendors loaded:', vendors);
            
            // Transform requests to match application schema
            paymentRequests = (data.requests || []).map(req => ({
                id: parseInt(req.req_id.replace('PR-', '')),
                vendor: req.vendor,
                invoice_number: req.invoice_no,
                amount: req.amount,
                purpose: req.purpose,
                request_date: req.request_date,
                status: req.status,
                resubmit_count: req.resubmit_count || 0
            }));
            
            console.log('Payment requests loaded:', paymentRequests);
            
            // Transform history to audit log
            auditLog = [];
            (data.requests || []).forEach(req => {
                if (req.history && req.history.length > 0) {
                    req.history.forEach(entry => {
                        auditLog.push({
                            timestamp: entry.at,
                            role: entry.by_role,
                            payment_id: parseInt(req.req_id.replace('PR-', '')),
                            from_status: entry.from,
                            to_status: entry.to,
                            comment: entry.comment
                        });
                    });
                }
            });
            
            console.log('Audit log entries:', auditLog.length);
            
            saveToLocalStorage();
            localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
            showToast('Data loaded successfully! ' + paymentRequests.length + ' requests loaded.', 'success');
            hideLoading();
            updateUI();
        })
        .catch(error => {
            console.error('Error loading seed data:', error);
            showToast('Error loading data: ' + error.message + '. Please check if file exists.', 'error');
            hideLoading();
            // Initialize with empty data instead of leaving undefined
            paymentRequests = [];
            vendors = [];
            auditLog = [];
            updateUI();
        });
}

function loadFromLocalStorage() {
    try {
        const paymentsData = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
        const vendorsData = localStorage.getItem(STORAGE_KEYS.VENDORS);
        const auditData = localStorage.getItem(STORAGE_KEYS.AUDIT_LOG);
        
        paymentRequests = paymentsData ? JSON.parse(paymentsData) : [];
        vendors = vendorsData ? JSON.parse(vendorsData) : [];
        auditLog = auditData ? JSON.parse(auditData) : [];
        
        console.log('Loaded from LocalStorage:', {
            payments: paymentRequests.length,
            vendors: vendors.length,
            auditLog: auditLog.length
        });
        
        if (paymentRequests.length > 0) {
            showToast('Data loaded from storage: ' + paymentRequests.length + ' requests', 'info');
        }
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        showToast('Error loading saved data', 'error');
        // Reset to empty if corrupted
        paymentRequests = [];
        vendors = [];
        auditLog = [];
    }
}

function saveToLocalStorage() {
    try {
        localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(paymentRequests));
        localStorage.setItem(STORAGE_KEYS.VENDORS, JSON.stringify(vendors));
        localStorage.setItem(STORAGE_KEYS.AUDIT_LOG, JSON.stringify(auditLog));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        showToast('Error saving data', 'error');
    }
}

// ===========================
// Event Listeners
// ===========================
function attachEventListeners() {
    // Role Change
    document.getElementById('roleDropdown').addEventListener('change', handleRoleChange);
    
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', handleNavigation);
    });
    
    // New Request
    document.getElementById('btnNewRequest').addEventListener('click', openNewRequestModal);
    
    // Modal Controls
    document.getElementById('closeModal').addEventListener('click', closeRequestModal);
    document.getElementById('cancelModal').addEventListener('click', closeRequestModal);
    document.getElementById('requestForm').addEventListener('submit', handleRequestSubmit);
    
    // Rejection Modal
    document.getElementById('closeRejectionModal').addEventListener('click', closeRejectionModal);
    document.getElementById('cancelRejection').addEventListener('click', closeRejectionModal);
    document.getElementById('rejectionForm').addEventListener('submit', handleRejectionSubmit);
    
    // Confirmation Modal
    document.getElementById('closeConfirmation').addEventListener('click', closeConfirmationModal);
    document.getElementById('cancelConfirmation').addEventListener('click', closeConfirmationModal);
    document.getElementById('confirmAction').addEventListener('click', handleConfirmAction);
    
    // Filters
    document.getElementById('filterStatus').addEventListener('change', applyFilters);
    document.getElementById('filterVendor').addEventListener('change', applyFilters);
    document.getElementById('searchInvoice').addEventListener('input', applyFilters);
    document.getElementById('searchVendor').addEventListener('input', applyFilters);
    document.getElementById('btnResetFilters').addEventListener('click', resetFilters);
    
    // Pagination
    document.getElementById('btnPrevPage').addEventListener('click', () => changePage(-1));
    document.getElementById('btnNextPage').addEventListener('click', () => changePage(1));
    
    // Sorting
    document.querySelectorAll('.sortable').forEach(th => {
        th.addEventListener('click', handleSort);
    });
    
    // Export Audit Log
    document.getElementById('btnExportAudit').addEventListener('click', exportAuditLog);
    
    // Theme Toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    
    // Invoice Number Duplicate Check
    document.getElementById('invoiceNumber').addEventListener('input', checkDuplicateInvoice);
}

// ===========================
// Role Management
// ===========================
function handleRoleChange(e) {
    currentRole = e.target.value;
    showToast(`Switched to ${currentRole} role`, 'info');
    updateUI();
}

// ===========================
// Navigation
// ===========================
function handleNavigation(e) {
    const section = e.currentTarget.dataset.section;
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    e.currentTarget.classList.add('active');
    
    // Show corresponding section
    document.querySelectorAll('.content-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(section).classList.add('active');
    
    // Update content
    if (section === 'audit-log') {
        renderAuditLog();
    } else {
        renderPaymentTable();
    }
}

// ===========================
// UI Update
// ===========================
function updateUI() {
    updateSummaryCards();
    renderPaymentTable();
    populateVendorDropdowns();
    updateActionButtons();
}

function updateSummaryCards() {
    const stats = calculateStatistics();
    
    document.getElementById('pendingManagerCount').textContent = stats.pendingManager;
    document.getElementById('pendingMDCount').textContent = stats.pendingMD;
    document.getElementById('approvedCount').textContent = stats.approved;
    document.getElementById('rejectedCount').textContent = stats.rejected;
    document.getElementById('totalPendingAmount').textContent = formatCurrency(stats.totalPending);
    document.getElementById('totalApprovedAmount').textContent = formatCurrency(stats.totalApproved);
}

function calculateStatistics() {
    const stats = {
        pendingManager: 0,
        pendingMD: 0,
        approved: 0,
        rejected: 0,
        totalPending: 0,
        totalApproved: 0
    };
    
    paymentRequests.forEach(request => {
        switch (request.status) {
            case STATUS.PENDING_MANAGER:
                stats.pendingManager++;
                stats.totalPending += parseFloat(request.amount);
                break;
            case STATUS.PENDING_MD:
                stats.pendingMD++;
                stats.totalPending += parseFloat(request.amount);
                break;
            case STATUS.APPROVED:
                stats.approved++;
                stats.totalApproved += parseFloat(request.amount);
                break;
            case STATUS.REJECTED:
                stats.rejected++;
                break;
        }
    });
    
    return stats;
}

function populateVendorDropdowns() {
    const vendorSelect = document.getElementById('vendorSelect');
    const filterVendor = document.getElementById('filterVendor');
    
    // Clear existing options
    vendorSelect.innerHTML = '<option value="">Select Vendor</option>';
    filterVendor.innerHTML = '<option value="">All Vendors</option>';
    
    vendors.forEach(vendor => {
        const option1 = document.createElement('option');
        option1.value = vendor.name;
        option1.textContent = vendor.name;
        vendorSelect.appendChild(option1);
        
        const option2 = document.createElement('option');
        option2.value = vendor.name;
        option2.textContent = vendor.name;
        filterVendor.appendChild(option2);
    });
}

function updateActionButtons() {
    const btnNewRequest = document.getElementById('btnNewRequest');
    btnNewRequest.style.display = currentRole === 'Employee' ? 'inline-flex' : 'none';
}

// ===========================
// Payment Table Rendering
// ===========================
function renderPaymentTable() {
    const tbody = document.getElementById('paymentTableBody');
    tbody.innerHTML = '';
    
    let filteredRequests = getFilteredRequests();
    
    // Apply sorting
    if (sortColumn) {
        filteredRequests = sortRequests(filteredRequests);
    }
    
    // Calculate pagination
    const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageRequests = filteredRequests.slice(startIndex, endIndex);
    
    if (pageRequests.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center" style="padding: 2rem;">
                    <i class="fas fa-inbox" style="font-size: 3rem; color: var(--text-light);"></i>
                    <p style="margin-top: 1rem; color: var(--text-secondary);">No payment requests found</p>
                </td>
            </tr>
        `;
        updatePagination(0, 0);
        return;
    }
    
    pageRequests.forEach(request => {
        const row = createPaymentRow(request);
        tbody.appendChild(row);
    });
    
    updatePagination(currentPage, totalPages);
}

function createPaymentRow(request) {
    const tr = document.createElement('tr');
    
    tr.innerHTML = `
        <td>#${request.id}</td>
        <td>${request.vendor}</td>
        <td>${request.invoice_number}</td>
        <td>${formatCurrency(request.amount)}</td>
        <td>${truncateText(request.purpose, 50)}</td>
        <td>${formatDate(request.request_date)}</td>
        <td>${getStatusBadge(request.status)}</td>
        <td>${request.resubmit_count || 0}</td>
        <td>${getActionButtons(request)}</td>
    `;
    
    return tr;
}

function getActionButtons(request) {
    const buttons = [];
    
    // Employee actions
    if (currentRole === 'Employee') {
        if (request.status === STATUS.REJECTED && (request.resubmit_count || 0) < 1) {
            buttons.push(`<button class="btn btn-warning btn-sm" onclick="editRequest(${request.id})">
                <i class="fas fa-edit"></i> Edit & Resubmit
            </button>`);
        }
    }
    
    // Manager actions
    if (currentRole === 'Manager') {
        if (request.status === STATUS.PENDING_MANAGER) {
            buttons.push(`<button class="btn btn-success btn-sm" onclick="approveRequest(${request.id})">
                <i class="fas fa-check"></i> Approve
            </button>`);
            buttons.push(`<button class="btn btn-danger btn-sm" onclick="openRejectionModal(${request.id})">
                <i class="fas fa-times"></i> Reject
            </button>`);
        }
    }
    
    // MD actions
    if (currentRole === 'MD') {
        if (request.status === STATUS.PENDING_MD) {
            buttons.push(`<button class="btn btn-success btn-sm" onclick="approveRequest(${request.id})">
                <i class="fas fa-check"></i> Approve
            </button>`);
            buttons.push(`<button class="btn btn-danger btn-sm" onclick="openRejectionModal(${request.id})">
                <i class="fas fa-times"></i> Reject
            </button>`);
        }
    }
    
    if (buttons.length === 0) {
        return '<span style="color: var(--text-light);">No actions</span>';
    }
    
    return buttons.join(' ');
}

function getStatusBadge(status) {
    const badgeMap = {
        [STATUS.PENDING_MANAGER]: 'badge-pending-manager',
        [STATUS.PENDING_MD]: 'badge-pending-md',
        [STATUS.APPROVED]: 'badge-approved',
        [STATUS.REJECTED]: 'badge-rejected'
    };
    
    const displayText = status.replace(/_/g, ' ');
    return `<span class="badge ${badgeMap[status]}">${displayText}</span>`;
}

// ===========================
// Filtering & Sorting
// ===========================
function getFilteredRequests() {
    const statusFilter = document.getElementById('filterStatus').value;
    const vendorFilter = document.getElementById('filterVendor').value;
    const invoiceSearch = document.getElementById('searchInvoice').value.toLowerCase();
    const vendorSearch = document.getElementById('searchVendor').value.toLowerCase();
    
    return paymentRequests.filter(request => {
        if (statusFilter && request.status !== statusFilter) return false;
        if (vendorFilter && request.vendor !== vendorFilter) return false;
        if (invoiceSearch && !request.invoice_number.toLowerCase().includes(invoiceSearch)) return false;
        if (vendorSearch && !request.vendor.toLowerCase().includes(vendorSearch)) return false;
        return true;
    });
}

function sortRequests(requests) {
    return [...requests].sort((a, b) => {
        let valA = a[sortColumn];
        let valB = b[sortColumn];
        
        // Handle numeric sorting for amount and id
        if (sortColumn === 'amount' || sortColumn === 'id') {
            valA = parseFloat(valA);
            valB = parseFloat(valB);
        } else {
            valA = String(valA).toLowerCase();
            valB = String(valB).toLowerCase();
        }
        
        if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
        if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
    });
}

function handleSort(e) {
    const column = e.currentTarget.dataset.sort;
    
    if (sortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn = column;
        sortDirection = 'asc';
    }
    
    // Update sort indicators
    document.querySelectorAll('.sortable i').forEach(icon => {
        icon.className = 'fas fa-sort';
    });
    
    const icon = e.currentTarget.querySelector('i');
    icon.className = sortDirection === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down';
    
    renderPaymentTable();
}

function applyFilters() {
    currentPage = 1;
    renderPaymentTable();
}

function resetFilters() {
    document.getElementById('filterStatus').value = '';
    document.getElementById('filterVendor').value = '';
    document.getElementById('searchInvoice').value = '';
    document.getElementById('searchVendor').value = '';
    currentPage = 1;
    sortColumn = null;
    sortDirection = 'asc';
    
    document.querySelectorAll('.sortable i').forEach(icon => {
        icon.className = 'fas fa-sort';
    });
    
    renderPaymentTable();
    showToast('Filters reset', 'info');
}

// ===========================
// Pagination
// ===========================
function updatePagination(current, total) {
    document.getElementById('pageInfo').textContent = `Page ${current} of ${total}`;
    document.getElementById('btnPrevPage').disabled = current <= 1;
    document.getElementById('btnNextPage').disabled = current >= total;
}

function changePage(delta) {
    currentPage += delta;
    renderPaymentTable();
}

// ===========================
// New Request Modal
// ===========================
function openNewRequestModal() {
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-file-invoice"></i> New Payment Request';
    document.getElementById('requestForm').reset();
    document.getElementById('editRequestId').value = '';
    document.getElementById('invoiceWarning').classList.add('hidden');
    
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('requestDate').value = today;
    
    document.getElementById('requestModal').classList.add('active');
}

function editRequest(id) {
    const request = paymentRequests.find(r => r.id === id);
    if (!request) return;
    
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-edit"></i> Edit & Resubmit Request';
    document.getElementById('editRequestId').value = request.id;
    document.getElementById('vendorSelect').value = request.vendor;
    document.getElementById('invoiceNumber').value = request.invoice_number;
    document.getElementById('amount').value = request.amount;
    document.getElementById('purpose').value = request.purpose;
    document.getElementById('requestDate').value = request.request_date;
    document.getElementById('invoiceWarning').classList.add('hidden');
    
    document.getElementById('requestModal').classList.add('active');
}

function closeRequestModal() {
    document.getElementById('requestModal').classList.remove('active');
}

function checkDuplicateInvoice() {
    const invoiceNumber = document.getElementById('invoiceNumber').value;
    const editId = document.getElementById('editRequestId').value;
    const warning = document.getElementById('invoiceWarning');
    
    const duplicate = paymentRequests.find(r => 
        r.invoice_number === invoiceNumber && r.id !== parseInt(editId)
    );
    
    if (duplicate) {
        warning.classList.remove('hidden');
    } else {
        warning.classList.add('hidden');
    }
}

function handleRequestSubmit(e) {
    e.preventDefault();
    
    const vendor = document.getElementById('vendorSelect').value;
    const invoiceNumber = document.getElementById('invoiceNumber').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const purpose = document.getElementById('purpose').value;
    const requestDate = document.getElementById('requestDate').value;
    const editId = document.getElementById('editRequestId').value;
    
    // Validate vendor exists
    if (!vendors.find(v => v.name === vendor)) {
        showToast('Invalid vendor selected', 'error');
        return;
    }
    
    // Validate amount
    if (amount <= 0) {
        showToast('Amount must be greater than 0', 'error');
        return;
    }
    
    // Validate request date not in future
    const today = new Date().toISOString().split('T')[0];
    if (requestDate > today) {
        showToast('Request date cannot be in the future', 'error');
        return;
    }
    
    // Check for duplicate invoice and warn
    const duplicate = paymentRequests.find(r => 
        r.invoice_number === invoiceNumber && r.id !== parseInt(editId)
    );
    
    if (duplicate && !document.getElementById('invoiceWarning').classList.contains('hidden')) {
        if (!confirm('This invoice number already exists. Do you want to continue?')) {
            return;
        }
    }
    
    if (editId) {
        // Resubmit existing request
        resubmitRequest(parseInt(editId), { vendor, invoiceNumber, amount, purpose, requestDate });
    } else {
        // Create new request
        createNewRequest({ vendor, invoiceNumber, amount, purpose, requestDate });
    }
    
    closeRequestModal();
}

function createNewRequest(data) {
    const newId = paymentRequests.length > 0 ? Math.max(...paymentRequests.map(r => r.id)) + 1 : 1;
    
    const newRequest = {
        id: newId,
        vendor: data.vendor,
        invoice_number: data.invoiceNumber,
        amount: data.amount,
        purpose: data.purpose,
        request_date: data.requestDate,
        status: STATUS.PENDING_MANAGER,
        resubmit_count: 0
    };
    
    paymentRequests.push(newRequest);
    
    createAuditLog(newId, currentRole, null, STATUS.PENDING_MANAGER, 'Request created');
    
    saveToLocalStorage();
    updateUI();
    showToast('Payment request created successfully', 'success');
}

function resubmitRequest(id, data) {
    const request = paymentRequests.find(r => r.id === id);
    if (!request) return;
    
    if ((request.resubmit_count || 0) >= 1) {
        showToast('This request has already been resubmitted once', 'error');
        return;
    }
    
    const oldStatus = request.status;
    
    request.vendor = data.vendor;
    request.invoice_number = data.invoiceNumber;
    request.amount = data.amount;
    request.purpose = data.purpose;
    request.request_date = data.requestDate;
    request.status = STATUS.PENDING_MANAGER;
    request.resubmit_count = (request.resubmit_count || 0) + 1;
    
    createAuditLog(id, currentRole, oldStatus, STATUS.PENDING_MANAGER, 'Request resubmitted after rejection');
    
    saveToLocalStorage();
    updateUI();
    showToast('Request resubmitted successfully', 'success');
}

// ===========================
// Approval Workflow
// ===========================
function approveRequest(id) {
    const request = paymentRequests.find(r => r.id === id);
    if (!request) return;
    
    const message = `Are you sure you want to approve payment request #${id} for ${formatCurrency(request.amount)}?`;
    
    showConfirmation(message, () => {
        processApproval(id);
    });
}

function processApproval(id) {
    const request = paymentRequests.find(r => r.id === id);
    if (!request) return;
    
    const oldStatus = request.status;
    let newStatus;
    
    if (currentRole === 'Manager') {
        if (request.amount > THRESHOLD_AMOUNT) {
            newStatus = STATUS.PENDING_MD;
        } else {
            newStatus = STATUS.APPROVED;
        }
    } else if (currentRole === 'MD') {
        newStatus = STATUS.APPROVED;
    } else {
        showToast('Unauthorized action', 'error');
        return;
    }
    
    request.status = newStatus;
    
    const comment = newStatus === STATUS.PENDING_MD 
        ? `Amount exceeds ₹${THRESHOLD_AMOUNT.toLocaleString()}, escalated to MD`
        : 'Approved';
    
    createAuditLog(id, currentRole, oldStatus, newStatus, comment);
    
    saveToLocalStorage();
    updateUI();
    
    if (newStatus === STATUS.APPROVED) {
        showToast('Request approved successfully', 'success');
    } else {
        showToast('Request escalated to MD for approval', 'info');
    }
}

// ===========================
// Rejection Workflow
// ===========================
function openRejectionModal(id) {
    document.getElementById('rejectRequestId').value = id;
    document.getElementById('rejectionComment').value = '';
    document.getElementById('rejectionModal').classList.add('active');
}

function closeRejectionModal() {
    document.getElementById('rejectionModal').classList.remove('active');
}

function handleRejectionSubmit(e) {
    e.preventDefault();
    
    const id = parseInt(document.getElementById('rejectRequestId').value);
    const comment = document.getElementById('rejectionComment').value.trim();
    
    if (comment.length < 5) {
        showToast('Rejection comment must be at least 5 characters', 'error');
        return;
    }
    
    processRejection(id, comment);
    closeRejectionModal();
}

function processRejection(id, comment) {
    const request = paymentRequests.find(r => r.id === id);
    if (!request) return;
    
    const oldStatus = request.status;
    request.status = STATUS.REJECTED;
    
    createAuditLog(id, currentRole, oldStatus, STATUS.REJECTED, comment);
    
    saveToLocalStorage();
    updateUI();
    showToast('Request rejected', 'warning');
}

// ===========================
// Confirmation Modal
// ===========================
function showConfirmation(message, callback) {
    document.getElementById('confirmationMessage').textContent = message;
    confirmCallback = callback;
    document.getElementById('confirmationModal').classList.add('active');
}

function closeConfirmationModal() {
    document.getElementById('confirmationModal').classList.remove('active');
    confirmCallback = null;
}

function handleConfirmAction() {
    if (confirmCallback) {
        confirmCallback();
        confirmCallback = null;
    }
    closeConfirmationModal();
}

// ===========================
// Audit Log
// ===========================
function createAuditLog(paymentId, role, fromStatus, toStatus, comment) {
    const logEntry = {
        timestamp: new Date().toISOString(),
        role: role,
        payment_id: paymentId,
        from_status: fromStatus,
        to_status: toStatus,
        comment: comment
    };
    
    auditLog.unshift(logEntry);
    saveToLocalStorage();
}

function renderAuditLog() {
    const tbody = document.getElementById('auditLogTableBody');
    tbody.innerHTML = '';
    
    if (auditLog.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center" style="padding: 2rem;">
                    <i class="fas fa-clipboard-list" style="font-size: 3rem; color: var(--text-light);"></i>
                    <p style="margin-top: 1rem; color: var(--text-secondary);">No audit log entries yet</p>
                </td>
            </tr>
        `;
        return;
    }
    
    auditLog.forEach(entry => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${formatDateTime(entry.timestamp)}</td>
            <td><strong>${entry.role}</strong></td>
            <td>#${entry.payment_id}</td>
            <td>${entry.from_status ? getStatusBadge(entry.from_status) : '<span class="badge" style="background: #ccc;">-</span>'}</td>
            <td>${getStatusBadge(entry.to_status)}</td>
            <td>${entry.comment}</td>
        `;
        tbody.appendChild(tr);
    });
}

function exportAuditLog() {
    if (auditLog.length === 0) {
        showToast('No audit log entries to export', 'warning');
        return;
    }
    
    let csv = 'Timestamp,Role,Payment ID,From Status,To Status,Comment\n';
    
    auditLog.forEach(entry => {
        const row = [
            formatDateTime(entry.timestamp),
            entry.role,
            entry.payment_id,
            entry.from_status || '-',
            entry.to_status,
            `"${entry.comment.replace(/"/g, '""')}"`
        ];
        csv += row.join(',') + '\n';
    });
    
    downloadCSV(csv, 'audit_log_export.csv');
    showToast('Audit log exported successfully', 'success');
}

function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// ===========================
// Theme Toggle
// ===========================
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    
    localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
    
    const icon = document.querySelector('#themeToggle i');
    icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    
    showToast(`${isDark ? 'Dark' : 'Light'} mode enabled`, 'info');
}

function loadThemePreference() {
    const theme = localStorage.getItem(STORAGE_KEYS.THEME);
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
        document.querySelector('#themeToggle i').className = 'fas fa-sun';
    }
}

// ===========================
// Toast Notifications
// ===========================
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const iconMap = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    toast.innerHTML = `
        <i class="fas ${iconMap[type]}"></i>
        <span class="toast-message">${message}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => {
            container.removeChild(toast);
        }, 300);
    }, 3000);
}

// ===========================
// Loading Spinner
// ===========================
function showLoading() {
    document.getElementById('loadingSpinner').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loadingSpinner').classList.add('hidden');
}

// ===========================
// Utility Functions
// ===========================
function formatCurrency(amount) {
    return '₹' + parseFloat(amount).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatDateTime(dateTimeString) {
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// ===========================
// Keyboard Shortcuts
// ===========================
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + N: New Request (Employee only)
    if ((e.ctrlKey || e.metaKey) && e.key === 'n' && currentRole === 'Employee') {
        e.preventDefault();
        openNewRequestModal();
    }
    
    // Escape: Close modals
    if (e.key === 'Escape') {
        closeRequestModal();
        closeRejectionModal();
        closeConfirmationModal();
    }
    
    // Ctrl + Shift + R: Force reload data (for debugging)
    if (e.ctrlKey && e.shiftKey && e.key === 'R') {
        e.preventDefault();
        if (confirm('Reset all data and reload from seed file?')) {
            localStorage.clear();
            location.reload();
        }
    }
});

// ===========================
// Global Debug Functions (accessible from console)
// ===========================
window.debugApp = {
    showData: () => {
        console.log('Payment Requests:', paymentRequests);
        console.log('Vendors:', vendors);
        console.log('Audit Log:', auditLog);
    },
    resetData: () => {
        localStorage.clear();
        location.reload();
    },
    loadSeedData: () => {
        localStorage.removeItem(STORAGE_KEYS.INITIALIZED);
        loadSeedData();
    }
};
