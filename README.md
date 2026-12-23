# Accessibility Analyzer

An AI-powered web accessibility auditing platform that scans websites for WCAG accessibility violations, provides interactive reports, and generates AI-assisted remediation suggestions.

## Overview

Accessibility Analyzer helps developers identify, understand, and fix accessibility issues in web applications. It combines automated accessibility testing with interactive visual reports and Google Gemini-powered remediation suggestions to make websites more accessible.

The application uses Puppeteer and axe-core to scan websites, stores scan results in PostgreSQL, and provides an interactive dashboard for analyzing violations and tracking improvements over time.

## Features

### Automated Accessibility Scanning
- Scan websites for accessibility violations using Puppeteer and axe-core.
- Perform automated WCAG accessibility checks.
- Display scan progress in real time using Server-Sent Events (SSE).

### Interactive Accessibility Reports
- View violations categorized by severity: Critical, Serious, Moderate, and Minor.
- Filter and explore individual accessibility violations.
- Inspect affected HTML elements and their associated accessibility details.
- View full-page website screenshots with visual violation overlays.
- Toggle severity categories to focus on specific issues.

### AI-Powered Remediation
- Generate AI-powered explanations of accessibility violations using Google Gemini.
- Receive actionable remediation suggestions for identified issues.
- Cache AI-generated remediation responses to reduce redundant API requests.

### Scan History and Comparison
- Maintain a history of previous website scans.
- Compare scans to track accessibility improvements.
- Categorize changes as:
  - **Fixed:** Previously identified violations that are no longer present.
  - **New:** Newly introduced violations.
  - **Still Present:** Violations that remain unresolved.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| UI | Material UI (MUI) |
| Backend | Node.js, Express.js |
| Database | PostgreSQL (Neon) |
| Browser Automation | Puppeteer |
| Accessibility Testing | axe-core |
| AI Integration | Google Gemini |
| Real-time Communication | Server-Sent Events (SSE) |

## Project Structure

```text
accessibility-analyser/
│
├── accessibility-analyzer-frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── accessibility-analyzer-backend/
│   ├── index.js
│   ├── package.json
│   ├── package-lock.json
│   ├── wcag_data.json
│   ├── render-build.sh
│   └── ...
│
└── README.md
```

## Architecture

The application follows a frontend-backend architecture.

1. **Frontend:** The Next.js application provides the user interface for initiating scans, monitoring progress, exploring accessibility reports, and requesting AI-powered remediation.
2. **Backend:** The Express.js server handles scan requests, browser automation, accessibility analysis, database operations, and AI integration.
3. **Scanning Engine:** Puppeteer launches browser instances and axe-core performs automated accessibility checks on the target website.
4. **Database:** PostgreSQL stores scan history, accessibility violations, and cached AI remediation responses.
5. **AI Integration:** Google Gemini generates explanations and suggested fixes for accessibility violations.
6. **Real-time Updates:** Server-Sent Events stream scan progress from the backend to the frontend.

## Getting Started

### Prerequisites

- Node.js (v22 recommended)
- npm
- PostgreSQL database (Neon or another PostgreSQL instance)
- Google Gemini API key

### 1. Clone the Repository

```bash
[git clone https://github.com/Shreyas539/accessibility-analyser.git](https://github.com/Shreyas539/accessibility-analyser.git)
cd accessibility-analyser
```

### 2. Set Up the Backend

```bash
cd accessibility-analyzer-backend
npm install
```

Create a `.env` file in the backend directory and configure the required environment variables.

Example:

```env
PORT=5001
DATABASE_URL=your_postgresql_connection_string
GEMINI_API_KEY=your_gemini_api_key
FRONTEND_URL=http://localhost:3000
```

Replace the example values with your own credentials and configuration. Refer to the backend configuration for the exact environment variable names.

Start the backend:

```bash
npm start
```

### 3. Set Up the Frontend

Open another terminal:

```bash
cd accessibility-analyzer-frontend
npm install
```

Configure the frontend environment variables if required by the application.

Start the Next.js development server:

```bash
npm run dev
```

The frontend is typically available at:

```text
http://localhost:3000
```

Ensure the backend is running and the frontend API configuration points to the correct backend URL.

## Environment Configuration

Environment files are intentionally excluded from version control to protect sensitive credentials.

Each developer must create their own `.env` file using the required configuration.

Never commit:
- Database connection strings.
- API keys.
- Authentication secrets.
- Other sensitive credentials.

## Database

The application uses PostgreSQL to persist accessibility scan results and AI remediation data.

The database includes:

- **Scans:** Stores scanned URLs, scan timestamps, accessibility violations, and violation counts.
- **AI Remediation Cache:** Stores generated remediation responses to support caching and avoid unnecessary repeated AI requests.

## AI Integration

Google Gemini is integrated to provide additional context and remediation guidance for accessibility violations.

The AI remediation workflow:
1. A user selects an accessibility violation.
2. The frontend requests an AI-generated explanation and remediation suggestion.
3. The backend checks whether a cached response exists.
4. If no cached response is available, the backend requests a response from Gemini.
5. The generated response is cached and returned to the frontend.

## Future Enhancements

- Expand accessibility testing coverage.
- Improve automated remediation suggestions.
- Add support for additional accessibility reporting standards.
- Enhance historical reporting and accessibility trend analysis.

## License

This project is available for educational and development purposes.
