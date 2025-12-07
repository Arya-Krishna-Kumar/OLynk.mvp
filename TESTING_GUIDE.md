# 🧪 Testing Guide - Verify Your Supabase Setup

This guide will help you test that your Supabase database is properly connected and working.

---

## ✅ Pre-Testing Checklist

Before testing, make sure:

- [ ] Backend is running (`python main.py` in backend folder)
- [ ] Frontend is running (`npm run dev` in frontend folder)
- [ ] Supabase database schema has been run
- [ ] `.env` files are configured correctly

---

## 🎯 Test 1: Backend Health Check

### **Step 1: Test Basic Connection**

1. **Open your browser** and go to:
   ```
   http://localhost:8000/health
   ```

2. **Expected Result:**
   ```json
   {
     "status": "healthy",
     "message": "Backend is running"
   }
   ```

3. **If you see this** ✅ → Backend is running correctly!

---

### **Step 2: Check API Documentation**

1. **Go to:**
   ```
   http://localhost:8000/docs
   ```

2. **You should see:**
   - Interactive Swagger UI
   - List of all available API endpoints
   - Ability to test endpoints directly

3. **If you see this** ✅ → API is working!

---

## 🎯 Test 2: Database Connection Test

### **Step 1: Check Backend Terminal**

Look at your backend terminal output. You should see:

```
✓ Supabase client initialized successfully (using service_role key)
Initializing database tables...
Database connection verified
```

**If you see this** ✅ → Database connection is working!

**If you see:**
```
⚠ Supabase not configured - using in-memory storage
```

❌ **Problem:** Check your `backend/.env` file and Supabase credentials.

---

### **Step 2: Test Database Query via API**

1. **Go to:** http://localhost:8000/docs

2. **Find the endpoint:** `GET /api/waitlist`

3. **Click "Try it out"** → **Execute**

4. **Expected Result:**
   ```json
   {
     "success": true,
     "count": 0,
     "waitlist": []
   }
   ```

5. **If you see this** ✅ → Database is connected and queryable!

**If you get an error:**
- Check Supabase credentials in `.env`
- Verify tables exist in Supabase dashboard
- Check backend terminal for error messages

---

## 🎯 Test 3: Frontend Connection Test

### **Step 1: Open Frontend**

1. **Go to:**
   ```
   http://localhost:3000
   ```

2. **Open Browser Console** (Press `F12` or `Right-click → Inspect → Console`)

3. **Look for:**
   ```
   ✅ Supabase client initialized
   ```

4. **If you see this** ✅ → Frontend is connected to Supabase!

**If you see:**
```
⚠️ Supabase credentials not configured!
```

❌ **Problem:** Check your `frontend/.env.local` file.

---

### **Step 2: Check Network Requests**

1. **Open Browser DevTools** (F12)
2. **Go to Network tab**
3. **Refresh the page** (F5)
4. **Look for requests to:**
   - `http://localhost:8000/api/...` (Backend API)
   - `https://xxxxx.supabase.co/...` (Supabase)

5. **If you see these requests** ✅ → Frontend is communicating with both!

---

## 🎯 Test 4: CSV Upload Test (Full Pipeline)

This tests the complete data pipeline: Upload → Database → Query

### **Step 1: Create a Test CSV File**

1. **Create a file:** `test_data.csv` with this content:
   ```csv
   date,revenue,customers,product
   2024-01-01,1000,50,Widget A
   2024-01-02,1200,55,Widget A
   2024-01-03,1100,52,Widget B
   2024-01-04,1300,60,Widget A
   2024-01-05,1250,58,Widget B
   ```

2. **Save it** somewhere easy to find (Desktop or Downloads)

---

### **Step 2: Upload via Frontend**

1. **Go to:** http://localhost:3000
2. **Navigate to:** Data page (or Upload page)
3. **Click "Upload CSV"** or drag & drop
4. **Select your `test_data.csv` file**
5. **Wait for upload to complete**

**Expected:**
- Upload progress bar
- Success message
- File appears in upload history

**If this works** ✅ → Upload pipeline is working!

---

### **Step 3: Verify Data in Supabase**

1. **Go to Supabase Dashboard**
2. **Click:** Table Editor (left sidebar)
3. **Open:** `file_uploads` table
4. **You should see:**
   - Your uploaded file with filename, row_count, etc.

5. **Open:** `csv_data` table
6. **You should see:**
   - Rows with `row_data` containing your CSV data as JSONB

**If you see data** ✅ → Data is being stored correctly!

---

### **Step 4: Verify via API**

1. **Go to:** http://localhost:8000/docs
2. **Find:** `GET /api/upload-history`
3. **Click "Try it out"** → **Execute**
4. **You should see:**
   ```json
   {
     "uploads": [
       {
         "id": "...",
         "filename": "test_data.csv",
         "row_count": 5,
         ...
       }
     ]
   }
   ```

**If you see your file** ✅ → API can read from database!

---

## 🎯 Test 5: Chat Feature Test

This tests the chat → database pipeline

### **Step 1: Send a Chat Message**

1. **Go to:** http://localhost:3000/chat (or just the main page)
2. **Type a message:** "Hello, can you analyze my data?"
3. **Press Enter** or click Send
4. **Wait for AI response**

**Expected:**
- Your message appears
- AI response appears (may take a few seconds)

**If you get a response** ✅ → Chat is working!

---

### **Step 2: Verify Chat Data in Database**

1. **Go to Supabase Dashboard**
2. **Open:** `conversations` table
3. **You should see:**
   - A new conversation with a conversation_id

4. **Open:** `messages` table
5. **You should see:**
   - Your user message
   - AI assistant response

**If you see messages** ✅ → Chat data is being stored!

---

### **Step 3: Test Conversation Retrieval**

1. **Go to:** http://localhost:8000/docs
2. **Find:** `GET /api/conversation/current`
3. **Click "Try it out"** → **Execute**
4. **You should see:**
   ```json
   {
     "conversation_id": "...",
     "messages": [
       {
         "role": "user",
         "content": "Hello, can you analyze my data?"
       },
       {
         "role": "assistant",
         "content": "..."
       }
     ]
   }
   ```

**If you see your messages** ✅ → Conversation retrieval works!

---

## 🎯 Test 6: Analytics Dashboard Test

### **Step 1: View Dashboard**

1. **Go to:** http://localhost:3000/dashboard (or Analytics page)
2. **You should see:**
   - KPI cards
   - Charts
   - Data visualizations

**If dashboard loads** ✅ → Frontend is working!

---

### **Step 2: Test Analytics API**

1. **Go to:** http://localhost:8000/docs
2. **Find:** `GET /api/dashboard-summary`
3. **Click "Try it out"** → **Execute**
4. **You should see:**
   ```json
   {
     "total_revenue": ...,
     "total_customers": ...,
     ...
   }
   ```

**If you get data** ✅ → Analytics API works!

---

## 🎯 Test 7: Waitlist Feature Test

### **Step 1: Test Waitlist API**

1. **Go to:** http://localhost:8000/docs
2. **Find:** `POST /api/waitlist/check`
3. **Click "Try it out"**
4. **Enter test data:**
   ```json
   {
     "email": "test@example.com",
     "first_name": "Test",
     "last_name": "User",
     "company_name": "Test Company"
   }
   ```
5. **Click "Execute"**

**Expected Result:**
```json
{
  "allowed": false,
  "message": "We're currently in closed beta...",
  "waitlist": true
}
```

**If you see this** ✅ → Waitlist API works!

---

### **Step 2: Verify in Database**

1. **Go to Supabase Dashboard**
2. **Open:** `waitlist` table
3. **You should see:**
   - Your test entry with email, name, company, etc.

**If you see the entry** ✅ → Waitlist data is being stored!

---

## 🎯 Test 8: Schema Detection Test

### **Step 1: Upload CSV with Schema Detection**

1. **Upload a CSV file** (use the test_data.csv from Test 4)
2. **After upload, check the response** or go to Schemas page
3. **You should see:**
   - Detected column types (date, revenue, customers, product)
   - Data quality scores
   - Schema information

---

### **Step 2: Verify Schema in Database**

1. **Go to Supabase Dashboard**
2. **Open:** `schema_registry` table
3. **You should see:**
   - Rows for each column in your CSV
   - `detected_type`, `sample_values`, `quality_score`, etc.

**If you see schema data** ✅ → Schema detection works!

---

## 🎯 Test 9: End-to-End Data Flow Test

This tests the complete flow: Upload → Analyze → Chat about it

### **Step 1: Upload Data**
- Upload `test_data.csv` (from Test 4)

### **Step 2: Ask AI About Data**
1. **Go to Chat**
2. **Send message:** "What's the total revenue in my data?"
3. **AI should:**
   - Query the database
   - Analyze the CSV data
   - Return an answer with numbers

**If AI responds with data insights** ✅ → Complete pipeline works!

---

## 🎯 Test 10: Database Direct Query Test

### **Step 1: Query via Supabase SQL Editor**

1. **Go to Supabase Dashboard**
2. **Click:** SQL Editor
3. **Run this query:**
   ```sql
   SELECT COUNT(*) as total_uploads FROM file_uploads;
   ```

4. **Expected:** Returns a number (count of uploaded files)

5. **Run this query:**
   ```sql
   SELECT COUNT(*) as total_messages FROM messages;
   ```

6. **Expected:** Returns number of chat messages

**If queries work** ✅ → Database is fully functional!

---

## 📊 Test Results Summary

After running all tests, you should have:

| Test | Status | Notes |
|------|--------|-------|
| Backend Health | ✅/❌ | |
| Database Connection | ✅/❌ | |
| Frontend Connection | ✅/❌ | |
| CSV Upload | ✅/❌ | |
| Chat Feature | ✅/❌ | |
| Analytics Dashboard | ✅/❌ | |
| Waitlist | ✅/❌ | |
| Schema Detection | ✅/❌ | |
| End-to-End Flow | ✅/❌ | |
| Direct Database Query | ✅/❌ | |

---

## 🐛 Common Issues & Solutions

### **Issue: Backend can't connect to Supabase**

**Symptoms:**
- Backend shows: `⚠ Supabase not configured`
- API returns errors

**Solution:**
1. Check `backend/.env` file exists
2. Verify `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` are correct
3. No extra spaces or quotes
4. Restart backend

---

### **Issue: Frontend can't connect**

**Symptoms:**
- Console shows: `⚠️ Supabase credentials not configured!`
- Features don't work

**Solution:**
1. Check `frontend/.env.local` file exists
2. Verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Restart frontend (Next.js needs restart for env changes)

---

### **Issue: Tables don't exist**

**Symptoms:**
- API errors about missing tables
- Supabase shows no tables

**Solution:**
1. Go to Supabase SQL Editor
2. Re-run `SUPABASE_COMPLETE_SCHEMA.sql`
3. Check for error messages

---

### **Issue: RLS Policy Errors**

**Symptoms:**
- `permission denied` errors
- `row-level security policy violation`

**Solution:**
1. Check Supabase Dashboard → Authentication → Policies
2. Verify policies exist for all tables
3. For MVP, policies should allow public access

---

### **Issue: CSV Upload Fails**

**Symptoms:**
- Upload doesn't complete
- No data in database

**Solution:**
1. Check file size (max 10MB)
2. Check backend terminal for errors
3. Verify `csv_data` table exists
4. Check file format (must be valid CSV)

---

## ✅ Success Criteria

Your setup is working correctly if:

- ✅ Backend starts without errors
- ✅ Frontend loads without errors
- ✅ Can upload CSV files
- ✅ Data appears in Supabase tables
- ✅ Chat messages are stored
- ✅ Can query data via API
- ✅ Dashboard shows data
- ✅ No errors in browser console
- ✅ No errors in backend terminal

---

## 🎉 Next Steps After Testing

Once all tests pass:

1. **Start using the application** for real data
2. **Monitor Supabase Dashboard** for data growth
3. **Check Supabase Logs** for any issues
4. **Review API documentation** at http://localhost:8000/docs
5. **Customize policies** for production (restrict public access)

---

**Testing Complete!** 🎊

If all tests pass, your Supabase integration is working perfectly!

