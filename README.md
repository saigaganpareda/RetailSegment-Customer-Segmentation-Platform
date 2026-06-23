# RetailSegment — Customer Segmentation & Personalized Campaign Tool

> Built as a product development portfolio project showcasing RFM-based customer segmentation, customer retention analytics, and omnichannel campaign management — key capabilities in retail marketing and customer engagement platforms.

---

## 📋 Overview

**RetailSegment** is a full-stack SaaS-style customer intelligence platform designed for retail businesses. It enables you to upload customer purchase data, automatically classify customers using the industry-standard **RFM (Recency, Frequency, Monetary)** model, visualize segment analytics, and launch personalized **Email, SMS, and WhatsApp** campaigns — all from a single, elegant dashboard.

---

## 🎯 Why This Project?

Traditional retail businesses lose revenue because they treat all customers the same. RetailSegment solves this by:

- **Identifying Champions** who deserve VIP treatment and rewards
- **Re-engaging At Risk customers** before they churn
- **Winning back Lost customers** with targeted discounts
- **Personalizing messaging** with merge tags for higher conversion rates
- **Tracking campaign performance** with open rates and sent counts

---

## 🛠️ Tech Stack

| Layer       | Technology                    |
|-------------|-------------------------------|
| Frontend    | React 18 + Vite               |
| Styling     | Tailwind CSS                  |
| Charts      | Recharts                      |
| CSV Parsing | PapaParse                     |
| Icons       | lucide-react                  |
| Notifications | react-hot-toast             |
| Backend     | Node.js + Express             |
| Database    | SQLite (better-sqlite3)       |
| Dev Runner  | concurrently                  |

---

## ✨ Features

### 📊 Dashboard
- 4 KPI cards: Total Customers, Active Campaigns, Avg RFM Score, Retention Rate
- Segment distribution donut chart
- Customer acquisition trend line chart (6 months)
- Campaign open rate bar chart
- Channel distribution pie chart
- Recent campaigns table

### 📁 Data Upload
- Drag-and-drop CSV file upload
- PapaParse integration for fast parsing
- Real-time validation (missing columns, invalid dates, bad numbers, invalid channels)
- Preview first 5 rows before confirming upload
- Load 30 realistic sample customers (Indian + global names)
- Clear all customer data with confirmation

### 📈 RFM Scores Table
- Calculate RFM scores for all customers
- Sortable columns (name, email, dates, scores, segment)
- Search by name or email
- Pagination (10 rows per page)
- Color-coded segment badges
- Visual score bars per dimension

### 🧩 Segment View
- Total customers KPI card with retention rate
- Segment distribution pie chart
- Average RFM score per segment bar chart
- Expandable segment sections showing all customers
- Export individual segment as CSV
- Progress bars per segment

### 📣 Campaign Builder
- Campaign name, target segment, channel selection
- Channel tabs: Email, SMS, WhatsApp
- Subject line field (Email only)
- Merge tag insertion: `{{name}}`, `{{segment}}`, `{{last_purchase}}`, `{{discount_code}}`
- Live preview panel with sample customer data
- SMS character counter with 160-char warning
- Audience size indicator per segment
- Save as Draft / Send Campaign with success modal

---

## 📂 Folder Structure

```
retailsegment/
├── client/                    # React frontend (Vite)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js         # Proxy: /api → localhost:5000
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx            # Root with routing & Toaster
│       ├── index.css          # Global styles + Tailwind
│       ├── api/
│       │   └── api.js         # Typed API client functions
│       ├── components/
│       │   ├── Sidebar.jsx    # Collapsible navigation sidebar
│       │   ├── Navbar.jsx     # Top bar with title & user info
│       │   ├── StatCard.jsx   # KPI card with trend indicator
│       │   ├── LoadingSpinner.jsx
│       │   └── EmptyState.jsx
│       └── pages/
│           ├── Dashboard.jsx      # Charts, KPIs, campaign table
│           ├── DataUpload.jsx     # CSV upload, sample data, delete
│           ├── RFMTable.jsx       # Sortable, searchable score table
│           ├── SegmentView.jsx    # Segment analytics + CSV export
│           └── CampaignBuilder.jsx # Campaign form + live preview
├── server/                    # Express backend
│   ├── index.js               # Server entry, middleware, routes
│   ├── package.json
│   ├── db/
│   │   └── database.js        # SQLite init, table creation
│   ├── routes/
│   │   ├── customers.js       # Upload, sample, get all, delete
│   │   ├── segments.js        # RFM calculate, summary
│   │   └── campaigns.js       # CRUD campaigns, send
│   └── utils/
│       ├── rfm.js             # RFM scoring & segment logic
│       └── sampleData.js      # 30 realistic mock customers
├── package.json               # Root with concurrently scripts
├── .gitignore
└── README.md
```

---

## 🔌 API Endpoints

| Method | Endpoint                    | Description                          |
|--------|-----------------------------|--------------------------------------|
| POST   | `/api/customers/upload`     | Upload customer JSON array           |
| POST   | `/api/customers/sample`     | Insert 30 sample customers           |
| GET    | `/api/customers`            | Get all customers                    |
| DELETE | `/api/customers`            | Delete all customers                 |
| POST   | `/api/segments/calculate`   | Recalculate RFM for all customers    |
| GET    | `/api/segments/summary`     | Segment summary + retention rate     |
| GET    | `/api/campaigns`            | Get all campaigns                    |
| POST   | `/api/campaigns`            | Create campaign (draft or sent)      |
| PUT    | `/api/campaigns/:id/send`   | Update campaign to sent status       |

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+ and npm installed
- No external database required (SQLite is file-based)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd retailsegment

# Install all dependencies (root + client + server)
npm run install-all
```

### Running the App

```bash
npm run dev
```

This starts both servers concurrently:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

---

## 🎬 Demo Flow

1. **Start the app** with `npm run dev`
2. Go to **Upload Data** → Click **"Load Sample Data"** to insert 30 customers
3. Navigate to **RFM Scores** → Click **"Calculate Scores"** to run RFM analysis
4. Go to **Segments** to see customer distribution charts and explore each segment
5. Navigate to **Campaign Builder** → Select a segment (e.g., "At Risk") → Choose "SMS"
6. Write a message using merge tags → Click **"Send Campaign"**
7. Return to **Dashboard** to see the updated charts and campaign table

---

## 📸 Screenshots

> _Add screenshots after running the app_

| Page | Screenshot |
|------|------------|
| Dashboard | _(screenshot)_ |
| Upload Data | _(screenshot)_ |
| RFM Scores | _(screenshot)_ |
| Segments | _(screenshot)_ |
| Campaign Builder | _(screenshot)_ |

---

## 💼 Resume Bullets

- Built a full-stack customer segmentation and campaign management platform using React, Node.js, Express, SQLite, and REST APIs.
- Implemented RFM scoring logic to classify customers into Champions, Loyal Customers, At Risk, Needs Attention, and Lost segments.
- Developed CSV-based customer data import, automated segmentation, analytics dashboards, and personalized campaign creation features.
- Designed campaign workflows with Email, SMS, and WhatsApp targeting, merge-tag personalization, and simulated campaign performance metrics.
- Created a responsive SaaS-style dashboard to visualize retention rate, segment distribution, customer behavior, and campaign performance.

---

## 📄 License

MIT — free to use for personal or portfolio projects.
