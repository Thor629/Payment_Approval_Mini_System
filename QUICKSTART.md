# ⚡ Quick Start Guide

Get the Payment Approval Mini-System running in **under 2 minutes**!

---

## 🎯 Step 1: Verify Files

Make sure you have all these files:

```
payment-approval-system/
├── index.html                    ✅
├── style.css                     ✅
├── script.js                     ✅
├── data/
│   └── Section5_Seed_Data.json   ✅
├── README.md                     ✅
├── NOTES.md                      ✅
├── PROJECT_SUMMARY.md            ✅
├── TROUBLESHOOTING.md            ✅
└── QUICKSTART.md                 ✅ (this file)
```

---

## 🚀 Step 2: Choose Your Launch Method

### ⭐ Option A: Live Server (RECOMMENDED)

1. **Install Live Server** (if not already installed)
   - Open VS Code
   - Go to Extensions (Ctrl+Shift+X)
   - Search "Live Server"
   - Install by Ritwick Dey

2. **Launch**
   - Right-click `index.html`
   - Select "Open with Live Server"
   - Browser opens automatically at `http://localhost:5500`

**✅ Done! Application is running!**

---

### Option B: Python HTTP Server

```bash
# Navigate to project folder
cd path/to/payment-approval-system

# Python 3
python -m http.server 8000

# Open browser to:
http://localhost:8000
```

---

### Option C: Node.js HTTP Server

```bash
# Navigate to project folder
cd path/to/payment-approval-system

# Run server
npx http-server

# Open browser to displayed URL (usually):
http://localhost:8080
```

---

### Option D: Direct File Open (May Have Issues)

**⚠️ Warning**: `fetch()` may not work with `file://` protocol in some browsers

1. Double-click `index.html`
2. Opens in default browser

**If data doesn't load**, use Option A, B, or C instead.

---

## 🎮 Step 3: First Actions

### 1️⃣ Check the Dashboard
- See **6 summary cards** with statistics
- View **10 pre-loaded payment requests** in the table
- Notice the **role dropdown** showing "Employee"

### 2️⃣ Test Employee Actions
- Click **"New Request"** button
- Fill the form:
  - **Vendor**: Select any vendor
  - **Invoice Number**: TEST-001
  - **Amount**: 35000
  - **Purpose**: Testing the system
  - **Request Date**: Today's date (or any past date)
- Click **"Save Request"**
- ✅ See success notification
- ✅ New request appears in table with status **Pending_Manager**

### 3️⃣ Test Manager Approval
- Change role dropdown to **"Manager"**
- Find your new request (TEST-001)
- Click **"Approve"** button
- Confirm the action
- ✅ Status changes to **Approved** (because ₹35,000 ≤ ₹50,000)

### 4️⃣ Test Manager Escalation
- Switch back to **"Employee"**
- Create another request with amount **75000** (>₹50,000)
- Switch to **"Manager"**
- Approve this request
- ✅ Status changes to **Pending_MD** (escalated to MD)

### 5️⃣ Test MD Approval
- Change role to **"MD"**
- Find the Pending_MD request
- Click **"Approve"**
- ✅ Status changes to **Approved**

### 6️⃣ Test Rejection Flow
- As Manager, find a Pending_Manager request
- Click **"Reject"**
- Try submitting with short comment (3 chars) → ❌ Should fail
- Enter comment with 5+ characters: "Need proper documentation"
- Submit → ✅ Status changes to **Rejected**

### 7️⃣ Test Resubmission
- Switch to **"Employee"**
- Find the rejected request
- Click **"Edit & Resubmit"**
- Modify amount or purpose
- Save → ✅ Status returns to **Pending_Manager**
- Notice **Resubmit Count** is now **1**

### 8️⃣ Check Audit Log
- Click **"Audit Log"** in the sidebar
- ✅ See complete history of all your actions
- Each entry shows: timestamp, role, payment ID, status change, comment
- Click **"Export to CSV"** to download

### 9️⃣ Test Filters
- Go back to **"Dashboard"**
- Try **Status filter**: Select "Approved" → See only approved requests
- Try **Vendor filter**: Select a vendor → See only that vendor's requests
- Try **Search**: Type invoice number → Real-time filtering
- Click **"Reset"** → All filters clear

### 🔟 Test Dark Mode
- Click **moon icon** in header
- ✅ Theme switches to dark
- Refresh page → ✅ Theme persists

---

## 📋 Quick Feature Tour

### Summary Cards (Top of Dashboard)
| Card | Shows |
|------|-------|
| 🟡 Pending Manager | Count of requests awaiting manager approval |
| 🔵 Pending MD | Count of requests awaiting MD approval |
| 🟢 Approved | Count of approved requests |
| 🔴 Rejected | Count of rejected requests |
| 💰 Total Pending | Sum of amounts in Pending_Manager + Pending_MD |
| 💵 Total Approved | Sum of amounts in Approved status |

### Role-Based Actions

#### As Employee
- ➕ Create new payment requests
- ✏️ Edit & resubmit rejected requests (once)

#### As Manager
- ✅ Approve Pending_Manager (≤₹50K → Approved, >₹50K → Pending_MD)
- ❌ Reject Pending_Manager

#### As MD
- ✅ Approve Pending_MD
- ❌ Reject Pending_MD

---

## 🎯 Business Rules Cheat Sheet

### ₹50,000 Threshold
```
Amount ≤ ₹50,000  →  Manager approves  →  Status: Approved
Amount > ₹50,000   →  Manager approves  →  Status: Pending_MD
                   →  MD approves       →  Status: Approved
```

**IMPORTANT**: Exactly ₹50,000.00 → Approved directly (not escalated)

### Rejection Rules
- ✅ Requires comment
- ✅ Comment minimum 5 characters
- ✅ Cannot submit without valid comment

### Resubmission Rules
- ✅ Can resubmit rejected request ONCE
- ✅ After 2nd rejection, becomes final
- ✅ Resubmit counter tracks this

### Validation Rules
- ✅ Vendor must exist in vendor list
- ✅ Amount must be > 0
- ✅ Request date cannot be in future
- ⚠️ Duplicate invoice warning (can override)

---

## 🔍 Quick Troubleshooting

### ❌ "No data showing"
```
Solution: Use HTTP server (Option A, B, or C)
Not: Double-click file (may not work)
```

### ❌ "Can't create request"
```
Check: Are you in Employee role?
Check: All required fields filled?
Check: Date not in future?
Check: Amount > 0?
```

### ❌ "Action buttons not showing"
```
Check: Correct role selected?
Check: Request status matches role permissions?
Employee → Only rejected requests (with resubmit < 1)
Manager → Only Pending_Manager requests
MD → Only Pending_MD requests
```

### ❌ "Can't reject request"
```
Check: Comment has at least 5 characters
```

### 🔄 Reset Everything
```javascript
// Open browser console (F12) and run:
localStorage.clear();
location.reload();
// This will reload seed data fresh
```

---

## 🎨 UI Tips

### Dark Mode
- Toggle with 🌙 icon in header
- Preference persists across sessions

### Keyboard Shortcuts
- **Ctrl+N**: New request (Employee role)
- **Escape**: Close any modal

### Sorting
- Click any column header with ⬍ icon
- Click again to reverse order

### Pagination
- 10 items per page
- Use ← Previous / Next → buttons
- Shows "Page X of Y"

---

## 📱 Mobile/Tablet Usage

The app is fully responsive:

- **Desktop**: Full layout with sidebar
- **Tablet**: Adjusted grids
- **Mobile**: 
  - Sidebar becomes horizontal icons
  - Table scrolls horizontally
  - Cards stack vertically

---

## 💾 Data Persistence

### How It Works
1. First visit: Loads `Section5_Seed_Data.json`
2. Saves to **LocalStorage**
3. All changes auto-saved to LocalStorage
4. Data persists across browser sessions

### To Reset to Original Data
```javascript
localStorage.removeItem('data_initialized');
localStorage.clear();
location.reload();
```

---

## 📊 Sample Test Scenarios

### Scenario 1: End-to-End Approval (Small Amount)
1. Employee creates request (₹25,000)
2. Manager approves
3. ✅ Result: Status = Approved

### Scenario 2: End-to-End Approval (Large Amount)
1. Employee creates request (₹75,000)
2. Manager approves → Status = Pending_MD
3. MD approves → Status = Approved
4. ✅ Result: Status = Approved

### Scenario 3: Rejection & Resubmission
1. Employee creates request
2. Manager rejects with comment
3. Employee edits & resubmits
4. Manager approves
5. ✅ Result: Status = Approved, Resubmit Count = 1

### Scenario 4: Final Rejection
1. Employee creates request
2. Manager rejects
3. Employee resubmits
4. Manager rejects again
5. ✅ Result: No more edit button (final rejection)

---

## ✅ Success Checklist

After 5 minutes, you should be able to:

- [ ] See 10 pre-loaded payment requests
- [ ] Switch between Employee/Manager/MD roles
- [ ] Create new payment requests
- [ ] Approve requests (amounts ≤₹50K and >₹50K work differently)
- [ ] Reject requests with mandatory comments
- [ ] Edit & resubmit rejected requests once
- [ ] View complete audit log
- [ ] Export audit log to CSV
- [ ] Filter by status and vendor
- [ ] Search by invoice or vendor name
- [ ] Sort table columns
- [ ] Toggle dark mode
- [ ] See data persist after page refresh

---

## 🎓 Next Steps

Once comfortable with basics:

1. **Read README.md** - Complete feature documentation
2. **Check NOTES.md** - Technical decisions and design details
3. **Review PROJECT_SUMMARY.md** - Full feature checklist
4. **Reference TROUBLESHOOTING.md** - If issues arise

---

## 🏆 You're Ready!

The system is fully functional and ready to use. Explore all features, test different workflows, and enjoy the complete payment approval experience!

**Need help?** Check TROUBLESHOOTING.md or open browser console (F12) for error messages.

---

**Happy Testing! 🚀**

---

*Last Updated: July 14, 2026*
