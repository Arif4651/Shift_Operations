# Shift Operations Analytics Dashboard

A professional-grade **data analysis and visualization web application** that transforms raw factory shift records into actionable operational insights. Built with **React + TypeScript**, this dashboard detects unreliable data, measures operational efficiency, identifies recurring breakdown patterns, and generates dynamic management insights.

> This dashboard does not merely visualize factory shift records. It detects unreliable data, measures operational efficiency, identifies recurring breakdown patterns, and converts raw activity logs into actionable management insights.

---

## Features

### Core Analytics
- **Operational Efficiency Score** — `(Productive Hours / Total Hours) × 100`
  - Productive Hours = All hours where the activity is **not** Breakdown and **not** Unknown Failure
  - Total Hours = Sum of all valid shift hours
- **Breakdown Streak Detection** — Automatically identifies periods where breakdowns occur on **2+ consecutive calendar days**, indicating recurring equipment failures
- **Dynamic Insight Engine** — Generates 6+ data-driven insights that update reactively when filters change

### Data Quality
- **Automated Validation** — Every record is classified with a quality status:
  - `Valid` — Timestamps and duration are consistent
  - `Missing Timestamp` — Start or End is empty
  - `Invalid Timestamp` — Start or End cannot be parsed (e.g., `invalid-time`)
  - `Negative Duration` — End time is before Start time
  - `Duration Mismatch` — Reported HOURS differs from calculated duration by >15 minutes
  - `Suspicious Duration` — Single activity spanning >12 hours
- **Transparent Handling** — Invalid records are flagged but **never silently deleted**, preserving operational visibility

### Visualizations
1. **Shift Activity Timeline** — Time-of-day bar chart showing when each activity occurs, colored by reason
2. **Activity Distribution** — Horizontal bar chart ranking activity reasons by total hours consumed
3. **Daily Activity Breakdown** — Stacked bar chart revealing daily operational patterns
4. **Breakdown Streak Timeline** — Visual dot-and-line timeline of consecutive breakdown days
5. **Data Quality Ring** — Circular progress showing overall data quality percentage

### Filtering & Interactivity
- **Date Range** picker
- **Activity Reason** multi-select
- **Data Quality Status** filter
- **Toggle Invalid Records** visibility
- **Reset Filters** button
- All charts and insights update reactively with filters

---

## Technology Stack

| Layer          | Technology                  |
| -------------- | --------------------------- |
| Frontend       | React 19 + TypeScript       |
| Build Tool     | Vite 8                      |
| Charts         | Recharts                    |
| Date Handling  | date-fns                    |
| CSV Parsing    | PapaParse                   |
| Icons          | Lucide React                |
| Styling        | Vanilla CSS (Dark Theme)    |

---

## Dataset Structure

The dashboard consumes a CSV file (`public/shift_data.csv`) with the following columns:

| Column     | Type     | Description                              |
| ---------- | -------- | ---------------------------------------- |
| `DAY_DATE` | String   | The calendar date of the activity        |
| `START`    | ISO 8601 | Activity start timestamp                 |
| `END`      | ISO 8601 | Activity end timestamp                   |
| `HOURS`    | Number   | Reported duration in hours               |
| `REASON`   | String   | Activity category (e.g., Breakdown, Training) |

The dataset contains **51 records** spanning **12 activity categories** across October 2025.

---

## Data Cleaning Rules

1. **Timestamp-first duration**: `calculatedDuration = END - START` is used for all time-based analysis
2. **HOURS column retained for comparison**: Mismatches are flagged but calculated duration takes precedence
3. **15-minute tolerance**: A duration mismatch is flagged when `|calculatedHours - reportedHours| > 0.25`
4. **Invalid records excluded from time analysis**: Records with missing/unparseable timestamps are excluded from charts and KPIs but shown in the Data Quality panel
5. **No silent data deletion**: All records are visible; invalid ones are clearly marked

---

## Operational Efficiency Formula

```
Operational Efficiency Score = (Productive Hours / Total Hours) × 100
```

Where:
- **Productive Hours** = Hours where activity is NOT `Breakdown` AND NOT `Unknown Failure`
- **Total Hours** = Sum of all valid shift hours

> **Note:** The efficiency score follows the assignment definition. In a real production environment, additional categories such as Power Failure, Machine Jam, and Material Shortage may also be classified as non-productive.

---

## Breakdown Streak Definition

A **meaningful breakdown streak** is defined as:

> Breakdown activity occurring on **2 or more consecutive calendar days**.

**Rationale:** A single breakdown may be random. Two or more consecutive days indicates a recurring operational issue that warrants root-cause investigation and preventive maintenance review.

The algorithm:
1. Collects all dates with at least one Breakdown record
2. Sorts dates chronologically
3. Groups consecutive calendar days into streaks
4. Reports streaks of ≥2 days with total breakdown hours

---

## Assumptions

1. START and END timestamps are treated as the **primary source** for duration calculations.
2. The HOURS column is retained for comparison but is **not trusted** when it conflicts with timestamp-derived duration.
3. Records with invalid or missing timestamps are **excluded from time-based calculations** but shown in the Data Quality panel.
4. A duration mismatch is flagged when reported HOURS differs from calculated duration by more than **15 minutes** (0.25 hours).
5. A meaningful breakdown streak is defined as Breakdown activity occurring on at least **two consecutive calendar days**.
6. The Operational Efficiency Score follows the assignment formula and treats only **Breakdown** and **Unknown Failure** as non-productive.
7. New reasons are handled **dynamically** and automatically appear in charts, filters, and legends.
8. Duplicate records (e.g., identical Cleaning entries on 10/20/2025) are preserved as-is, since they may represent valid parallel activities.
9. The record with `DAY_DATE = "2025-15-55"` is classified as having an invalid day-date but its timestamps are still used for analysis since they are valid ISO 8601.

---

## Installation Steps

```bash
# Clone or navigate to the project
cd shift-analysis-dashboard

# Install dependencies
npm install

# Start development server
npm run dev
```

---

## How to Run

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

To build for production:

```bash
npm run build
npm run preview
```

---

## Dashboard Features

| Section                    | Purpose                                                    |
| -------------------------- | ---------------------------------------------------------- |
| **Filter Panel**           | Filter by date range, reason, quality status               |
| **KPI Cards**              | At-a-glance metrics: hours, efficiency, streaks, quality   |
| **Shift Timeline**         | When activities happen during the day                      |
| **Activity Distribution**  | Which reasons consume the most time                        |
| **Daily Breakdown**        | How each day's hours are split across activities            |
| **Streak Analysis**        | Consecutive breakdown day detection with timeline           |
| **Insights Panel**         | 6+ dynamically generated actionable insights               |
| **Data Quality Report**    | Quality ring, status breakdown, flagged records table       |

---

## Future Category Handling

The system is designed to handle new activity categories without code changes:

- **Dynamic color generation**: Known categories get curated colors; unknown categories receive deterministic auto-generated colors via string hashing
- **Automatic filter population**: All unique reasons from the dataset appear in filter dropdowns
- **Chart inclusion**: New reasons automatically appear in all chart legends and data series
- **KPI calculation**: The efficiency formula dynamically classifies any non-Breakdown/non-Unknown-Failure reason as productive

---

## Known Dataset Issues

| Record   | Issue                                              | Handling                                 |
| -------- | -------------------------------------------------- | ---------------------------------------- |
| Row 12   | Missing START timestamp                            | Flagged as "Missing Timestamp"           |
| Row 20   | DAY_DATE is `2025-15-55` (invalid date)            | Timestamps still used for analysis       |
| Row 22   | Reported HOURS is `-3` (negative)                  | Duration Mismatch flagged, calculated used |
| Row 32   | Missing END timestamp                              | Flagged as "Missing Timestamp"           |
| Row 42   | START is `invalid-time`                            | Flagged as "Invalid Timestamp"           |
| Row 5    | Reported 10.5h but calculated ~2.9h               | Duration Mismatch flagged                |
| Row 9    | Spans Oct 4 07:30 to Oct 5 08:00 (24.5h)          | Flagged as "Suspicious Duration"         |
| Row 47   | Reported 18h but calculated 4h                     | Duration Mismatch flagged                |
| Rows 26-27 | Exact duplicate Cleaning records                 | Preserved (may be valid parallel activities) |

---

## Project Structure

```
shift-analysis-dashboard/
├── public/
│   └── shift_data.csv              # Raw dataset
├── src/
│   ├── components/
│   │   ├── DashboardHeader.tsx      # Header with branding
│   │   ├── FilterPanel.tsx          # Date, reason, quality filters
│   │   ├── KPIGrid.tsx              # 6 KPI metric cards
│   │   ├── ShiftTimelineChart.tsx   # Time-of-day activity bars
│   │   ├── ReasonDistributionChart.tsx # Hours by reason
│   │   ├── DailyHoursChart.tsx      # Daily stacked bars
│   │   ├── BreakdownStreakCard.tsx   # Streak alert and timeline
│   │   ├── InsightsPanel.tsx        # Dynamic insights
│   │   └── DataQualityPanel.tsx     # Quality ring and table
│   ├── hooks/
│   │   └── useShiftData.ts          # Central data hook
│   ├── types/
│   │   └── shift.ts                 # TypeScript interfaces
│   ├── utils/
│   │   ├── analytics.ts             # KPI and aggregation logic
│   │   ├── categoryConfig.ts        # Dynamic color/category system
│   │   ├── dataParser.ts            # CSV parsing
│   │   ├── dataValidator.ts         # Record validation
│   │   └── streakDetector.ts        # Breakdown streak algorithm
│   ├── App.tsx                      # Main layout
│   ├── index.css                    # Design system
│   └── main.tsx                     # Entry point
├── index.html
├── package.json
├── tsconfig.json
└── README.md
```

---

## Screenshots

See the live dashboard at `http://localhost:5173` after running `npm run dev`.
