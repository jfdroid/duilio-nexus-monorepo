# 📊 How Google Sheets Monitoring Works

## ⚠️ IMPORTANT: How the System Works

**The system does NOT monitor in real time!** It works as follows:

1. **Periodic execution:** The workflow runs at regular intervals (configured via cron).
2. **Point-in-time check:** On each run, the system reads the sheet and compares with the last execution.
3. **Change detection:** If there are new rows since the last run, they are detected.
4. **Notification:** If new rows are found, notifications are sent.

### Example:

```
10:00 - First run: Reads sheet, finds 5 rows, stores lastRowId = "row-5"
10:05 - Second run: Reads sheet, finds 7 rows, detects 2 new (row-6, row-7)
       → Sends notification with the 2 new rows
10:10 - Third run: Reads sheet, finds 7 rows, no new ones
       → No notification
10:15 - Fourth run: Reads sheet, finds 9 rows, detects 2 new (row-8, row-9)
       → Sends notification with the 2 new rows
```

## 🚀 How to Configure

### Step 1: Import the Template

1. Go to **"Templates"** in the menu.
2. Find **"Monitor Google Sheets - Complete"**.
3. Click **"Import"**.

### Step 2: Configure the Sheet

1. Open the imported workflow.
2. Click the **"Read Google Sheets"** block.
3. Configure:
   - **Sheet URL:** Paste the full Google Sheets URL.
     - Example: `https://docs.google.com/spreadsheets/d/1ABC123.../edit`
   - **Method:**
     - `csv` — For public sheets (simplest).
     - `api` — For private sheets (requires Google API Key).
   - **Range:** `A:Z` (all columns) or `A1:D100` (specific).

### Step 3: Configure Notifications

#### Telegram (configure with your credentials):
- Bot Token and Chat ID as per your Telegram bot setup.

#### Email (optional):
- Configure your SMTP credentials if you also want email notifications.

### Step 4: Configure Scheduling (CRITICAL!)

**This is the most important step!** Without scheduling, the workflow will not run automatically.

1. In the workflow editor, click **"Config"**.
2. Set:
   - **Trigger type:** Select **"Scheduled (run automatically)"**.
   - **Quick preset:** Choose an interval:
     - `*/5 * * * *` — Every 5 minutes (recommended for testing).
     - `*/15 * * * *` — Every 15 minutes.
     - `*/30 * * * *` — Every 30 minutes.
     - `0 * * * *` — Every hour.
   - **Workflow active:** ✅ Check this.
3. Click **"💾 Save settings"**.
4. **Save the workflow** (Save button at the top).

### Step 5: Ensure Worker Engine Is Running

The Worker Engine must be running to process scheduled runs:

```bash
cd apps/worker-engine
pnpm dev
```

You should see:
```
📅 Starting Workflow Scheduler...
   Found X scheduled workflows
   ✅ Scheduler started
🚀 Worker Engine started
```

## 📋 Sheet Structure

The sheet should have:
- **First row:** Headers (column names).
- **Following rows:** Data.

Example:
```
| name   | email            | team        | status |
|--------|------------------|-------------|--------|
| John   | john@email.com   | Team A      | Active |
| Jane   | jane@email.com    | Team B      | Active |
```

## 🔍 How Detection Works

### First run:
- Reads all rows from the sheet.
- Stores `lastRowId` (ID of the last row).
- **Does not report new rows** (establishes baseline).

### Later runs:
- Reads all rows again.
- Compares with the previous `lastRowId`.
- If there are rows after `lastRowId`, they are marked as **new**.
- Updates `lastRowId` to the current last row.

### Detection example

**Run 1 (10:00):**
```
Sheet has: [Row1, Row2, Row3]
lastRowId = "row-3"
hasNewData = false (first run)
```

**Run 2 (10:05) — 2 rows added:**
```
Sheet has: [Row1, Row2, Row3, Row4, Row5]
Compare: previous lastRowId = "row-3"
New rows: [Row4, Row5]
hasNewData = true
newRowCount = 2
→ Sends notification!
```

## 🧪 Manual Test

To test without scheduling:

1. Run the workflow manually (▶️ Execute button).
2. Add a new row to the sheet.
3. Run manually again.
4. It should detect the new row and send a notification.

## 📊 Monitoring

### View executions
1. Go to **"Executions"** in the menu.
2. See all executions for the workflow.
3. Click an execution for details.

### View results
On the execution detail page, check:
- **googleSheets1:** Read result.
  - `hasNewData`: `true` if there are new rows.
  - `newRowCount`: Number of new rows.
  - `rowCount`: Total rows.
  - `newRows`: Array of new rows detected.

### Logs
In **"Execution timeline"**, look for:
- `Google Sheets: ✅ X new row(s) detected` — When new rows are found.
- `Google Sheets: ℹ️ No new rows found` — When there are no new rows.

## ⚙️ Advanced Settings

### API method (private sheets)

1. Get a Google API Key:
   - Go to https://console.cloud.google.com/
   - Create a project.
   - Enable Google Sheets API.
   - Create a credential (API Key).

2. In the workflow:
   - Method: `api`.
   - API Key: Paste your API Key.
   - Share the sheet with the API Key email if required.

### Specific range

If the sheet has many columns, use a specific range:
- `A1:D100` — Columns A–D, rows 1–100.
- `A:Z` — All columns, all rows (default).

### Sheet name

If the spreadsheet has multiple sheets:
- Leave empty to use the first sheet.
- Or specify: `Sheet1`, `Data`, etc.

## 🐛 Troubleshooting

### Not detecting new rows

**Solution:**
1. Run manually twice.
2. First run establishes the baseline.
3. Second run detects changes.

### Workflow does not run automatically

**Check:**
1. ✅ Is the Worker Engine running?
2. ✅ Is the workflow marked as "Active"?
3. ✅ Is the trigger set to "Scheduled"?
4. ✅ Is the cron expression correct?

### Error reading sheet

**Check:**
1. Is the URL correct?
2. Is the sheet public (if using CSV method)?
3. Is the API Key correct (if using API method)?

## 📝 Summary

1. **Import the template.**
2. **Configure the sheet URL.**
3. **Configure scheduling (cron)** — CRITICAL!
4. **Activate the workflow.**
5. **Ensure the Worker Engine is running.**
6. **Wait for the first run** (establishes baseline).
7. **Add data to the sheet.**
8. **Wait for the next run** (detects and notifies).

**Remember:** The system runs periodically, not in real time. Set the interval to match your needs.
