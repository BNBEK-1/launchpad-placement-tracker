# Launchpad — Placement Prep Tracker

> **Live App (Use Directly, No Login Needed):** **[Open Launchpad Live App → https://bnbek-1.github.io/launchpad-placement-tracker/](https://bnbek-1.github.io/launchpad-placement-tracker/)**

A clean, dependency-free placement and internship application tracker built for students. Organize opportunities, filter and search applications, monitor interview/offer counts, and manage your interview-preparation checklist directly in the browser.

![Launchpad Placement Prep Tracker Preview](screenshots/preview.png)

---

## 1. Project Title & Overview

**Launchpad — Placement Prep Tracker** helps students track job and internship applications alongside daily preparation tasks without needing an account, backend server, or build toolchain. All records stay in your browser's `localStorage`.

- **Repository:** https://github.com/BNBEK-1/launchpad-placement-tracker
- **Live App:** https://bnbek-1.github.io/launchpad-placement-tracker/
- **License:** [MIT License](LICENSE)

---

## 2. Key Features

- **Application Tracking:** Add, view, and delete opportunities with Company, Role, Status (`Wishlist`, `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`), Applied Date, and Next Step.
- **Live Dashboard Metrics:** Automatically updates counters for Total Applications, In Progress, Interviews, and Offers.
- **Search & Status Filtering:** Instant search by company or role and filter dropdown by application status.
- **Interview Prep Checklist:** Add, toggle, and delete preparation tasks with a live weekly progress bar (`0%–100%`).
- **XSS-Safe Rendering & Local Persistence:** Escapes all user-entered fields via `esc()` before rendering and stores data strictly in browser `localStorage` (`launchpad-applications-v1`, `launchpad-tasks-v1`).
- **Zero-Dependency Static Architecture:** Runs directly in any modern browser or on GitHub Pages with zero build step.

---

## 3. Tech Stack & Dependencies

Based on the actual files in this repository (`index.html`, `styles.css`, `app.js`):

- **HTML5:** Semantic dashboard layout (`<aside>`, `<main>`, `<dialog>`, `<table>`).
- **CSS3:** Responsive layout, cards, badges, and progress indicators (`styles.css`).
- **Vanilla JavaScript (ES6+):** State management, `crypto.randomUUID()`, `localStorage` persistence, and DOM updates (`app.js`).
- **External Packages / Build Tools:** None (`package.json`, `requirements.txt`, and `Dockerfile` are not used).

---

## 4. Prerequisites

- Any modern web browser (Chrome, Edge, Firefox, or Safari).
- Optional (for local static serving): Python 3 (`python -m http.server`) or VS Code Live Server.
- Optional (for cloning): Git.

---

## 5. Project Structure

```text
launchpad-placement-tracker/
├── .github/workflows/
│   └── deploy-pages.yml    # Automated GitHub Pages deployment workflow
├── screenshots/
│   └── preview.png         # Frontend workspace preview screenshot
├── .gitignore              # Ignores OS/editor artifacts (.DS_Store, Thumbs.db, .vscode/)
├── index.html              # Semantic workspace layout, stats cards, table, checklist & modal dialog
├── styles.css              # Responsive dashboard, sidebar, badges, and modal styles
├── app.js                  # Application & task state, search/filter, escaping, and localStorage sync
├── LICENSE                 # MIT License
└── README.md               # Project documentation
```

---

## 6. Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/BNBEK-1/launchpad-placement-tracker.git
   cd launchpad-placement-tracker
   ```
2. **Dependencies & Environment Variables:**
   - No `npm install` or package installation is needed.
   - No `.env` file, environment variables, or API keys are used.

---

## 7. Usage

- **Use Online Immediately:** Open **[https://bnbek-1.github.io/launchpad-placement-tracker/](https://bnbek-1.github.io/launchpad-placement-tracker/)**.
- **Run Locally (Direct):** Open `index.html` in your browser.
- **Run Locally (Static Server):**
  ```bash
  python -m http.server 8080
  ```
  Then open `http://localhost:8080`, click **+ Add application**, and track your prep checklist in the right panel.
