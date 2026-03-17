# 📊 Google Sheets Monitoring — Complete Guide

## How New-Row Detection Works

The Google Sheets monitoring workflow works as follows:

### 1. Detection mechanism

`GoogleSheetsNode` detects new rows by comparing the current sheet state with the previous one:

1. **First run:**
   - Reads all rows from the sheet.
   - Stores `lastRowId` (ID of the last row).
   - **Does not detect new rows** (first run serves as baseline).

2. **Subsequent runs:**
   - Reads all rows again.
   - Compares with the stored `lastRowId`.
   - If there are rows after `lastRowId`, they are marked as **new rows**.
   - Updates `lastRowId` to the current last row.

### 2. Workflow flow

```
┌─────────┐
│  Start  │
└────┬────┘
     │
     ▼
┌──────────────────┐
│ Read Google Sheets│ ← Reads sheet and detects new rows
└────┬─────────────┘
     │
     ▼
┌──────────────────┐
│ Has New Data?    │ ← Checks hasNewData === true
└────┬─────────────┘
     │
     ├─ Yes ─────────────────┐
     │                        │
     ▼                        ▼
┌──────────────────┐  ┌──────────────┐
│ Format Message   │  │ (Do nothing)  │
└────┬─────────────┘  └──────────────┘
     │
     ▼
┌──────────────────┐
│ Send Telegram    │
└──────────────────┘
```

### 3. Monitoring behavior

#### A. Via web UI (Executions)

1. Go to **"Executions"** in the dashboard.
2. Click a specific execution.
3. Open **"Execution timeline"** with all logs.
4. Look for logs like `Google Sheets: ✅ X new row(s) detected`.

#### B. Via Worker Engine logs

The Worker prints detailed logs in the terminal:

```bash
cd apps/worker-engine
pnpm dev
```

You will see logs like:
```
🔄 Executing node: googleSheets1 (googleSheets)
   ✅ Node executed successfully
   📊 Result success: true
```

#### C. Via execution results

On the execution detail page, see **"Results by block"**:

- **googleSheets1:** Shows `hasNewData`, `newRowCount`, `rowCount`, etc.
- **detectionInfo:** How detection was performed.

### 4. Automatic scheduling (cron)

To monitor continuously, schedule the workflow:

```typescript
// Example: Every 5 minutes
scheduleCron: "*/5 * * * *"

// Example: Every hour
scheduleCron: "0 * * * *"

// Example: Every 30 minutes
scheduleCron: "*/30 * * * *"
```

**How to configure:**
1. Edit the workflow.
2. Set the **"Schedule (Cron)"** field.
3. Save the workflow.
4. The system will run automatically according to the cron.

### 5. Monitoring data

Each Google Sheets node execution can include:

```json
{
  "rows": [...],           // All sheet rows
  "newRows": [...],        // Only newly detected rows
  "rowCount": 10,          // Total rows
  "newRowCount": 2,        // Number of new rows
  "hasNewData": true,      // Boolean: any new rows?
  "headers": [...],        // Sheet headers
  "lastRowId": "row-10",   // Last row ID (for next run)
  "detectionInfo": {
    "previousLastRowId": "row-8",
    "currentTotalRows": 10,
    "newRowsDetected": 2,
    "detectionMethod": "comparison"
  }
}
```

### 6. Troubleshooting

#### Not detecting new rows

**Possible causes:**
1. **First run:** There is no `lastRowId` yet, so no new rows are reported.
2. **lastRowId not persisted:** Ensure the workflow saves state.
3. **Sheet not updated:** Confirm there really are new rows.

**Solution:**
- Run the workflow manually twice.
- First run establishes the baseline.
- Second run detects new rows.

#### All rows reported as new

**Cause:** The previous `lastRowId` was not found in the current sheet.

**Solution:** This is normal on the first run or if the sheet was reset.

### 7. Example usage

1. **Configure the workflow:**
   - Sheet URL: `https://docs.google.com/spreadsheets/d/YOUR_ID/edit`
   - Method: `csv` (public) or `api` (with API key).
   - Range: `A:Z` (all columns).

2. **Schedule execution:**
   - Cron: `*/5 * * * *` (every 5 minutes).

3. **Monitor:**
   - Go to "Executions" in the dashboard.
   - Check logs for each run.
   - Confirm when new rows are detected.

4. **Receive notifications:**
   - When new rows are detected, the workflow can send Telegram/Email/WhatsApp automatically.

## 📝 Notes

- **First run:** Always returns `hasNewData: false` (establishes baseline).
- **Persistence:** `lastRowId` is stored in the node result and used on the next run.
- **Performance:** For large sheets, consider a specific range (e.g. `A1:Z100`).
- **API Key:** For private sheets, use the `api` method with a Google API key.
