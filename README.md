# Payment Approval Mini-System

A complete payment approval workflow application built with vanilla JavaScript, HTML, and CSS. This system simulates a multi-role approval process for payment requests with comprehensive audit logging and data persistence.

![Payment Approval System](https://via.placeholder.com/800x400?text=Payment+Approval+System+Dashboard)

## 🚀 Features

### Core Functionality
- **Multi-Role System**: Switch between Employee, Manager, and MD roles
- **Payment Request Management**: Create, edit, and track payment requests
- **Smart Approval Workflow**: Automatic routing based on amount thresholds
- **Resubmission Logic**: One-time resubmission for rejected requests
- **Audit Trail**: Complete history of all status changes with timestamps
- **Data Persistence**: LocalStorage ensures data survives page refreshes

### User Interface
- **Modern Dashboard**: Clean, professional design with card-based layout
- **Real-time Statistics**: Summary cards showing pending, approved, and rejected counts
- **Advanced Filtering**: Filter by status, vendor, invoice number
- **Smart Search**: Search across vendors and invoice numbers
- **Sorting**: Click column headers to sort data
- **Pagination**: Navigate through large datasets easily
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile

### Additional Features
- **Dark Mode**: Toggle between light and dark themes
- **Toast Notifications**: Real-time feedback for all actions
- **CSV Export**: Export audit log to CSV file
- **Duplicate Detection**: Warns about duplicate invoice numbers
- **Keyboard Shortcuts**: Ctrl+N for new request, Escape to close modals
- **Loading Indicators**: Visual feedback during data operations
- **Modal Confirmations**: Prevent accidental approvals/rejections

## 📋 Business Rules

### Approval Workflow
1. **Employee** creates payment requests (starts as `Pending_Manager`)
2. **Manager** can approve or reject `Pending_Manager` requests:
   - If amount **≤ ₹50,000** → Status changes to `Approved`
   - If amount **> ₹50,000** → Status changes to `Pending_MD` (escalated to MD)
3. **MD** can approve or reject `Pending_MD` requests
4. All rejections require a comment (minimum 5 characters)

### Resubmission Rules
- Rejected requests can be **edited and resubmitted ONCE**
- After one resubmission, if rejected again, it becomes final
- Resubmit counter tracks the number of resubmissions

### Validation Rules
- Vendor must exist in the vendor list
- Amount must be greater than 0
- Request date cannot be in the future
- Invoice number duplicate warning (allows override with confirmation)
- Rejection comment minimum 5 characters

### Audit Logging
Every status change creates an audit log entry with:
- Timestamp
- Role performing the action
- Payment ID
- From Status
- To Status
- Comment/Reason

## 🏗️ Project Structure

```
payment-approval-system/
│
├── index.html              # Main HTML structure
├── style.css               # Complete styling with dark mode
├── script.js               # All JavaScript logic
├── data/
│   └── section5_seed_data.json   # Initial seed data
├── README.md               # This file
└── NOTES.md                # Technical notes and decisions
```

## 🔧 Setup Instructions

### Option 1: Simple File Open
1. Download or clone this repository
2. Open `index.html` in any modern web browser
3. The system will automatically load seed data on first run

### Option 2: Using Live Server (Recommended)
1. Install [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"
4. Application opens at `http://localhost:5500`

### Option 3: Local HTTP Server
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js http-server
npx http-server

# Then open: http://localhost:8000
```

## 💻 Usage Guide

### Getting Started
1. **Select Role**: Use the dropdown in the header to switch roles
2. **View Dashboard**: See summary statistics and all payment requests
3. **Use Filters**: Filter by status, vendor, or search by invoice/vendor name

### As Employee
- Click **"New Request"** button to create a payment request
- Fill in all required fields (Vendor, Invoice Number, Amount, Purpose, Date)
- Submit the request (starts as `Pending_Manager`)
- Edit and resubmit rejected requests (one time only)

### As Manager
- View all `Pending_Manager` requests
- Click **"Approve"** to approve (auto-routes based on amount)
- Click **"Reject"** to reject (requires comment)
- Amounts ≤ ₹50,000 get approved immediately
- Amounts > ₹50,000 escalate to MD

### As MD
- View all `Pending_MD` requests (amounts > ₹50,000)
- Click **"Approve"** to approve
- Click **"Reject"** to reject (requires comment)

### Audit Log
- Click **"Audit Log"** in the sidebar
- View complete history of all status changes
- Export to CSV using the **"Export to CSV"** button

## 🎨 UI Components

### Summary Cards
- **Pending Manager**: Yellow/Warning color
- **Pending MD**: Blue/Info color
- **Approved**: Green/Success color
- **Rejected**: Red/Danger color
- **Total Pending Amount**: Sum of Pending_Manager + Pending_MD
- **Total Approved Amount**: Sum of all approved payments

### Status Badges
- Visual indicators for each status with appropriate colors
- Easy to distinguish at a glance

### Action Buttons
- Context-aware buttons based on role and status
- Only show valid actions for current user role
- Disabled state for unavailable actions

## 🔍 Filters & Search

### Available Filters
- **Status**: All, Pending_Manager, Pending_MD, Approved, Rejected
- **Vendor**: Dropdown with all vendors
- **Invoice Search**: Real-time search in invoice numbers
- **Vendor Search**: Real-time search in vendor names

### Sorting
Click any column header with a sort icon to sort:
- ID, Vendor, Invoice Number, Amount, Request Date, Status

## 📊 Data Management

### LocalStorage Keys
- `payment_requests`: All payment request data
- `vendors`: Vendor list
- `audit_log`: Complete audit trail
- `data_initialized`: First-time load flag
- `theme_preference`: Dark/Light mode preference

### Seed Data
Initial data is loaded from `data/section5_seed_data.json`:
- 10 sample payment requests
- 5 vendor companies
- Various statuses and amounts for testing

### Data Persistence
- All changes are automatically saved to LocalStorage
- Data persists across browser sessions
- Clear browser data to reset to seed data

## ⌨️ Keyboard Shortcuts

- **Ctrl/Cmd + N**: Create new request (Employee role only)
- **Escape**: Close any open modal

## 🌙 Dark Mode

Toggle dark mode using the moon/sun icon in the header:
- Automatic persistence of theme preference
- Smooth transitions between themes
- Optimized for readability in both modes

## 🔔 Notifications

Toast notifications appear for:
- Success actions (green)
- Error messages (red)
- Warnings (yellow)
- Information (blue)

## 📱 Responsive Design

The application is fully responsive:
- **Desktop**: Full-featured layout with sidebar
- **Tablet**: Adjusted grid layouts
- **Mobile**: Stacked layout, icon-only navigation

## 🛠️ Technology Stack

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with CSS variables, Grid, Flexbox
- **JavaScript ES6+**: Vanilla JS with modern features
- **LocalStorage API**: Client-side data persistence
- **Font Awesome**: Icon library

## 🔐 Security Notes

This is a **client-side demonstration** application:
- No real authentication system
- Data stored in browser LocalStorage
- Not suitable for production without backend integration
- No server-side validation

## 🐛 Troubleshooting

### Data Not Loading
- Check browser console for errors
- Ensure `section5_seed_data.json` is in the `data/` folder
- Verify JSON file is properly formatted

### LocalStorage Issues
- Clear browser cache and reload
- Check if LocalStorage is enabled in browser
- Some browsers limit LocalStorage in private/incognito mode

### Display Issues
- Ensure browser is modern (Chrome 90+, Firefox 88+, Safari 14+)
- Check browser zoom level
- Try hard refresh (Ctrl+F5)

## 📄 License

This project is open source and available for educational purposes.

## 👨‍💻 Development

Built as a demonstration of:
- Clean JavaScript architecture
- Modern CSS techniques
- Responsive design principles
- State management with LocalStorage
- Role-based UI rendering

---

**Version**: 1.0.0  
**Last Updated**: July 2026  
**Status**: Production Ready ✅
