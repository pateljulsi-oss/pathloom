# Pathloom

> **Your future, woven around you.**

Pathloom is a personalised career development and learning roadmap platform built to help students move from career confusion to a clear, structured, and actionable pathway toward their dream technology roles.

---

## Live Links & Demo

- **Live Deployed Application:** https://pathloom.onrender.com
- **GitHub Repository:** https://github.com/pateljulsi-oss/pathloom
- **Demo Video (Google Drive):** https://drive.google.com/file/d/1hQ6HAvKl-czaXi3aGSW8hcBj2CBcX-_T/view?usp=drive_link

---

## Problem Statement

Students exploring technology careers often face overwhelming choices, generic advice, and static roadmaps that ignore their actual skill baseline, available study hours, and learning preferences. Self-reported skill checkboxes alone also misjudge real readiness—leaving learners unsure what to study first or how to close specific gaps.

## Solution Overview

Pathloom combines **structured student onboarding** with an **interactive, multi-difficulty technical skill assessment** (Beginner, Intermediate, and Advanced) to build a realistic baseline. Using Google's Gemini API behind a secure Node.js backend, Pathloom generates explainable career recommendations, prioritized skill-gap analyses, hours-balanced adaptive weekly roadmaps, hands-on projects, and career preparation checklists—all persisted seamlessly in Supabase and local browser storage.

---

## Key Features

1. **Interactive Onboarding & Technical Skill Assessment**
   - Multi-step profile builder (education level, experience, skills, interests, dream career, weekly hours budget, target duration, and learning preferences).
   - 10-question multi-level technical check across *Programming Logic*, *Python & Data*, *Web Development*, *Databases & APIs*, and *Cloud & Security* with domain-wise scoring and gap detection.

2. **Explainable Career Exploration**
   - Recommends 4 tailored technology careers with match percentages, interest alignment reasoning, relevant existing skills, skills to improve, and concrete next steps.
   - Displays a transparency banner showing exact profile inputs used and explicitly avoids claiming guaranteed outcomes.

3. **Visual Skill-Gap Analysis**
   - Compares current skills and quiz scores against target role expectations with a readiness gauge, existing strengths, prioritized missing skills (`High` / `Medium` / `Low`), and recommended learning areas.

4. **Adaptive Weekly Learning Roadmap**
   - Generates a week-by-week plan whose topic hours automatically balance to match the student's real weekly study budget.
   - Allows students to adjust weekly hours, target duration, or skill level (or retake the quiz) while **preserving completed milestones**.
   - Verifies and constrains external resource links to reputable official documentation and free learning platforms.

5. **Student Progress Dashboard**
   - Visual completion ring, assessment domain breakdown bars, completed milestones tracker, logged study hours, and "Up Next" activity launcher.

6. **Practical Project Recommendations & Career Prep**
   - Tailored hands-on projects mapped to skill gaps, resume tips, interactive portfolio checklist, interview Q&A accordion, and internship readiness plan.

7. **Learning Consistency Tracker**
   - Weekly learning calendar to view completed learning activities.
   - Study session logging with date, topic, duration, and notes.
   - Weekly study targets compared with actual learning hours.
   - Learning activity trends and progress charts.
   - Missed milestone indicators and upcoming activities.

8. **Opportunity Launchpad**
   - **Resume Studio:** Helps students work on their resumes as they prepare for career opportunities.
   - **Gemini Interview Arena:** AI-powered interview practice to help students prepare for interviews.
   - **Opportunity Tracker:** Keeps track of career opportunities and application progress.
   - **Career Readiness Insights:** Provides insights into career preparation and areas that need further improvement.

9. **Cloud Persistence (Supabase + Local Backup)**
   - Automatically saves progress locally and syncs to Supabase PostgreSQL with a shareable Sync Code (`PL-XXXXXX`) to restore journeys across devices.

---

## Technology Stack

- **Frontend:** React, Vite, Tailwind CSS v4, Lucide React
- **Backend:** Node.js, Express
- **Personalisation Engine:** Google Gemini API (`@google/genai` SDK)
- **Database:** Supabase (PostgreSQL) + Browser `localStorage` fallback
- **Version Control & Hosting:** GitHub & Render

---

## Application Architecture

```text
+-----------------------+        HTTPS / JSON        +---------------------------+
|  React + Tailwind UI  | <------------------------> |  Node.js + Express API    |
|  (client/)            |                            |  (server/index.js)        |
+-----------------------+                            +-------------+-------------+
                                                                   |
                                           +-----------------------+-----------------------+
                                           |                                               |
                                           v                                               v
                             +---------------------------+                   +---------------------------+
                             |   Google Gemini API       |                   |   Supabase PostgreSQL     |
                             |   (Structured JSON)       |                   |   (student_sessions)      |
                             +---------------------------+                   +---------------------------+
```

---

## Screenshots

The following screenshots show the main sections of the Pathloom application.

### 1. Landing Page
![Pathloom Landing Page](screenshots/landing.png)

### 2. Technical Skill Assessment
![Technical Skill Assessment](screenshots/assessment.png)

### 3. Career Recommendations
![Career Recommendations](screenshots/careers.png)

### 4. Skill-Gap Analysis
![Skill-Gap Analysis](screenshots/skill-gap.png)

### 5. Adaptive Learning Roadmap
![Adaptive Learning Roadmap](screenshots/roadmap.png)

### 6. Student Progress Dashboard
![Student Progress Dashboard](screenshots/dashboard.png)

### 7. Opportunity Launchpad
![Opportunity Launchpad](screenshots/launchpad.png)

---

## Getting Started

### Prerequisites

- Node.js and npm
- Google Gemini API key
- Supabase project and database credentials

### Installation

Clone the repository:

```bash
git clone https://github.com/pateljulsi-oss/pathloom.git
cd pathloom
```

Install the project dependencies and configure the required environment variables before starting the application.

Refer to the project configuration for the required frontend and backend commands.

---

## Acknowledgements

Built as a solution to the **AI-Powered Career Development Platform** hackathon challenge.

