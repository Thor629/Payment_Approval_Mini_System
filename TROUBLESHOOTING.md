# 🔧 Troubleshooting Guide

Quick solutions to common issues with the Payment Approval Mini-System.

---

## 🚨 Common Issues & Solutions

### ❌ Issue: "Data not loading / Empty table"

**Symptoms:**
- Dashboard shows "No payment requests found"
- Summary cards all show 0
- No data appears after page load

**Solutions:**

1. **Check file location**
   ```
   Verify: data/Section5_Seed_Data.json exists
   File name is case-sensitive!
   ```

2. **Check browser console**
   - Press F12 to open DevTools
   - Look for errors in Console tab
   - Common error: "Failed to fetch" or 404

3. **Fix: Use HTTP server instead of file:///**
   ```bash
   # The fetch() API may not work with file:// protocol
   # Use one of these methods:
   
   # Python
   python -m http.server 8000
   
   # Node.js
   npx http-server
   
   # VS Code Live Server
   Right-click index.html → "Open with Live Server"
   ```

4. **Reset LocalStorage**
   ```javascript
   // Open browser console (F12) and run:
   localStorage.clear();
   location.reload();
   ```

---

### ❌ Issue: "Data persists even after deleting JSON file"

**Symptoms:**
- Deleted seed data file but old data still shows
- Changes to JSON file don't reflect in UI

**Reason:**
Data is cached in LocalStorage after first load.

**Solution:**
```javascript
// Open browser console (F12) and run:
localStorage.removeItem('data_initialized');
localStorage.removeItem('payment_requests');
localStorage.removeItem('vendors');
localStorage.removeItem('audit_log');
location.reload();
```

Or manually:
1. Open DevTools (F12)
2. Go to Application → Storage → Local Storage
3. Clear all entries
4. Refresh page

---

### ❌ Issue: "Action buttons not showing"

**Symptoms:**
- Can't see Approve/Reject buttons
- Edit button missing on rejected requests
- "No actions" showing when buttons should appear

**Solutions:**

1. **Check role selection**
   - Verify correct role selected in dropdown
   - Employee: Can only edit rejected requests
   - Manager: Can approve/reject Pending_Manager
   - MD: Can approve/reject Pending_MD

2. **Check request status**
   - Approved/Rejected requests have no actions
   - Pending_Manager needs Manager role
   - Pending_MD needs MD role

3. **Check resubmit count**
   - If resubmit_count >= 1, edit button won't show
   - This is correct behavior (max 1 resubmit)

---

### ❌ Issue: "Can't reject request - form won't submit"

**Symptoms:**
- Rejection modal opens but won't submit
- No error message visible

**Solution:**
- Rejection comment must be **minimum 5 characters**
- Check if comment field has enough text
- Look for validation error near comment field

---

### ❌ Issue: "Exactly ₹50,000 going to Pending_MD instead of Approved"

**Symptoms:**
- Amount exactly 50000.00 escalates to MD
- Should be approved directly by Manager

**Check:**
This is a bug if it happens. Verify script.js has:
```javascript
if (request.amount > THRESHOLD_AMOUNT) {  // Should be > not >=
    newStatus = STATUS.PENDING_MD;
} else {
    newStatus = STATUS.APPROVED;  // 50000 exactly goes here
}
```

**Fix:**
Ensure the condition is `>` (greater than) not `>=` (greater or equal)

---

### ❌ Issue: "Dark mode not persisting"

**Symptoms:**
- Switch to dark mode
- Refresh page
- Back to light mode

**Solution:**
Check browser settings:
1. LocalStorage must be enabled
2. Not in Private/Incognito mode (some browsers restrict storage)
3. Check if browser clears storage on exit

Test:
```javascript
// In console:
localStorage.setItem('theme_preference', 'dark');
location.reload();
// Should load in dark mode
```

---

### ❌ Issue: "Date picker showing wrong format"

**Symptoms:**
- Date format looks strange
- Can't select dates

**Note:**
Date input uses browser's native picker:
- Format depends on browser/OS locale
- Internally stored as YYYY-MM-DD
- Display format may vary

**Not a bug**: Different browsers show dates differently.

---

### ❌ Issue: "CSV export not working"

**Symptoms:**
- Click "Export to CSV" but nothing happens
- No file downloads

**Solutions:**

1. **Check popup blocker**
   - Browser may be blocking download
   - Allow popups for this site

2. **Check if audit log has data**
   - CSV export only works if audit log has entries
   - Perform some actions first

3. **Browser compatibility**
   - Works in all modern browsers
   - May not work in very old browsers

---

### ❌ Issue: "Filter/Search not working"

**Symptoms:**
- Type in search box but table doesn't update
- Select filter but no change

**Solutions:**

1. **Check if data exists**
   - Can't filter empty table
   - Verify requests are loaded

2. **Check filter combination**
   - Multiple filters work together (AND logic)
   - May filter out all results

3. **Reset filters**
   - Click "Reset" button
   - Should show all data again

---

### ❌ Issue: "Sorting not working"

**Symptoms:**
- Click column header but order doesn't change
- Sort icon doesn't update

**Solutions:**

1. **Click the actual header cell**
   - Must click cells marked "sortable"
   - Look for sort icon next to text

2. **Check if data exists**
   - Can't sort empty table

3. **Click twice for reverse order**
   - First click: ascending
   - Second click: descending

---

### ❌ Issue: "Page looks broken on mobile"

**Symptoms:**
- Elements overlapping
- Text too small
- Can't click buttons

**Solutions:**

1. **Check viewport meta tag**
   ```html
   <meta name="viewport" content="width=device-width, initial-scale=1.0">
   ```
   Should be in index.html <head>

2. **Try different mobile browser**
   - Chrome Mobile
   - Safari iOS
   - Firefox Mobile

3. **Check browser zoom**
   - Reset zoom to 100%

---

### ❌ Issue: "Console shows errors"

**Common errors and fixes:**

**Error: "Failed to fetch"**
```
Solution: Use HTTP server, not file:// protocol
```

**Error: "Cannot read property of undefined"**
```
Solution: Data structure mismatch. Check JSON file format.
```

**Error: "localStorage is not defined"**
```
Solution: 
- Enable localStorage in browser
- Not in private/incognito mode
- Check browser security settings
```

**Error: "Unexpected token in JSON"**
```
Solution: JSON file has syntax error
- Validate JSON at jsonlint.com
- Check for trailing commas
- Check for unquoted keys
```

---

## 🧪 Testing Checklist

If things aren't working, verify these basics:

### Environment Check
- [ ] Using modern browser (Chrome 90+, Firefox 88+, Safari 14+)
- [ ] JavaScript enabled in browser
- [ ] LocalStorage enabled
- [ ] Not in Private/Incognito mode (for persistence)
- [ ] No browser extensions blocking features

### File Check
- [ ] All files in correct locations
- [ ] data/Section5_Seed_Data.json exists
- [ ] File names match exactly (case-sensitive)
- [ ] index.html, style.css, script.js in root folder

### Loading Check
- [ ] Page loads without console errors (F12 → Console)
- [ ] Seed data loads on first visit
- [ ] Summary cards show numbers > 0
- [ ] Table shows payment requests

### Functionality Check
- [ ] Can switch roles via dropdown
- [ ] Can create new request (Employee)
- [ ] Can approve request (Manager/MD)
- [ ] Can reject with comment
- [ ] Can filter and search
- [ ] Can export audit log
- [ ] Dark mode toggles
- [ ] Data persists after refresh

---

## 🆘 Still Not Working?

### Debug Steps

1. **Open browser console**
   ```
   Press F12 → Console tab
   Look for red error messages
   ```

2. **Check LocalStorage**
   ```
   F12 → Application → Local Storage
   Should see: payment_requests, vendors, audit_log
   ```

3. **Check Network tab**
   ```
   F12 → Network tab
   Refresh page
   Look for failed requests (red)
   Check if Section5_Seed_Data.json loads (status 200)
   ```

4. **Test in different browser**
   ```
   Chrome, Firefox, Edge - try each
   Helps identify browser-specific issues
   ```

5. **Start fresh**
   ```javascript
   // Console:
   localStorage.clear();
   // Then close and reopen browser
   ```

---

## 🔍 Diagnostic Commands

Run these in browser console (F12) to check system state:

```javascript
// Check if data loaded
console.log('Payments:', JSON.parse(localStorage.getItem('payment_requests')));
console.log('Vendors:', JSON.parse(localStorage.getItem('vendors')));

// Check current role
console.log('Current role:', currentRole);

// Force reload seed data
localStorage.removeItem('data_initialized');
location.reload();

// Check app version (if variable exists)
console.log('App loaded:', typeof paymentRequests !== 'undefined');

// Manual data save test
localStorage.setItem('test', 'works');
console.log('LocalStorage:', localStorage.getItem('test'));
```

---

## 📝 Reporting Issues

If you find a bug, note these details:

1. **Browser & Version**: Chrome 120, Firefox 115, etc.
2. **Operating System**: Windows 11, macOS, etc.
3. **Steps to Reproduce**: Exact actions taken
4. **Expected Result**: What should happen
5. **Actual Result**: What actually happened
6. **Console Errors**: Any red errors in F12 console
7. **Screenshots**: If visual issue

---

## ✅ Quick Reset Procedure

To start completely fresh:

```javascript
// 1. Open browser console (F12)
// 2. Run:
localStorage.clear();

// 3. Close browser completely
// 4. Delete any cached files
// 5. Reopen browser
// 6. Open index.html
// 7. Should load fresh seed data
```

---

## 🎯 Performance Issues

### Slow Performance

**Symptoms:**
- App feels sluggish
- Table takes time to update
- Filters lag

**Solutions:**

1. **Check data size**
   ```javascript
   // Console:
   console.log('Request count:', paymentRequests.length);
   // If > 1000, pagination helps but may still be slow
   ```

2. **Reduce itemsPerPage**
   ```javascript
   // In script.js, change:
   let itemsPerPage = 5;  // Instead of 10
   ```

3. **Clear old data**
   ```javascript
   localStorage.clear();
   location.reload();
   ```

---

## 🌐 Browser Compatibility

### Recommended Browsers
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

### Known Issues
- ❌ Internet Explorer: Not supported (use Edge)
- ⚠️ Safari < 14: Some CSS features may not work
- ⚠️ Mobile browsers: Full functionality, may need scroll

---

**Need More Help?**

1. Re-read README.md for setup instructions
2. Check NOTES.md for technical details
3. Review PROJECT_SUMMARY.md for feature checklist
4. Inspect browser console for specific errors

---

**Last Updated**: July 14, 2026
