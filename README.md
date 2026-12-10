# WardPulse Bed Control
### Smart Hospital Bed Monitoring & Management System

WardPulse Bed Control is an academic prototype of a web-based hospital bed management system with Progressive Web App (PWA) capabilities. It helps nursing teams and hospital staff monitor bed availability, update bed statuses, and coordinate bed management across 12 hospital departments.

The project was developed as part of an academic project in **Healthcare Projects with Artificial Intelligence**.

> [!IMPORTANT]
> **Sample Data Disclaimer:** All numbers, bed records, activity logs, and analytics displayed in this prototype are sample data for demonstration and testing purposes only. The application does not contain real patient data and is not intended for clinical use.

---

## Table of Contents
- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Project Objectives](#project-objectives)
- [User Roles](#user-roles)
- [Main Features](#main-features)
- [AI Analytics](#ai-analytics)
- [Progressive Web App (PWA)](#progressive-web-app-pwa)
- [Technology Stack](#technology-stack)
- [Design System](#design-system)
- [Application Screenshots](#application-screenshots)
- [Getting Started](#getting-started)
- [Deployment](#deployment)
- [Sample Data and Privacy](#sample-data-and-privacy)
- [Project Scope](#project-scope)

## Project Overview

WardPulse provides a shared view of hospital bed status to support coordination between nursing staff and hospital administration.

The prototype includes two role-based interfaces:

- **Nursing interface:** designed for mobile use, allowing nurses to find beds, view their current status, and update that status.
- **Hospital staff dashboard:** provides a hospital-wide overview of bed statistics, department information, activity records, notifications, and bed-utilization analysis.

The demonstration setup shown in the supplied application screenshots contains **12 departments and 79 beds**. These figures are sample values and may differ from other test data.

## Problem Statement

Hospital teams need a clear and timely way to identify which beds are available, occupied, or awaiting sterilization. When this information is difficult to access or keep updated, coordinating bed allocation across departments can take additional time.

WardPulse explores how a shared digital bed-monitoring system can make bed status easier to view and update, while giving hospital staff an overview of bed utilization.

## Project Objectives

- Make bed status information easier for staff to access.
- Support quick bed-status updates by nursing staff.
- Provide visibility across multiple hospital departments.
- Maintain an activity record showing who made a change and when.
- Present bed-utilization summaries and short-term demand estimates based on sample records.
- Offer a responsive experience that can be installed as a PWA.

## User Roles

### 1. Nursing Staff

Nurses sign in through the nursing interface using a username and password.

Available functions include:

- View counts of available, occupied, and beds requiring sterilization.
- Search for a bed using its unique bed code.
- Browse bed information across the 12 departments.
- Filter beds by status.
- Update a bed status when its condition changes.
- Review the activity log, including the nurse's name and the time of the change.

### 2. Hospital Staff

Hospital staff sign in through a separate staff interface.

Available functions include:

- View the total number of hospital beds.
- Monitor available, occupied, and beds requiring sterilization.
- View the overall hospital occupancy indicator.
- Review bed statistics across the departments.
- Search for a bed by its code and filter the bed list.
- View notifications related to bed availability and sterilization needs.
- Review activity records.
- Access bed-utilization analysis and short-term demand estimates.

## Main Features

| Feature | Description |
|---|---|
| Role-based login | Separate interfaces for nursing staff and hospital staff |
| Bed status overview | Summary of available, occupied, and beds requiring sterilization |
| Department monitoring | Bed information across 12 hospital departments |
| Bed-code search | Find a bed using its unique code |
| Status filtering | Filter the bed list by bed status |
| Bed status updates | Update a bed's status as its condition changes |
| Activity log | Record the user associated with an activity and its timestamp |
| Notifications | Display relevant bed-status notifications |
| Responsive interface | Layout designed for mobile and web screens |
| Arabic and English | Language selection in the interface |
| Light and dark modes | Appearance options in the interface |

## Bed Statuses

WardPulse uses three main bed statuses:

| Status | Meaning |
|---|---|
| **Available** | The bed is available for use. |
| **Occupied** | The bed is currently occupied. |
| **Needs Sterilization** | The bed requires sterilization before it can be used again. |

## AI Analytics

The hospital staff dashboard includes an analytics area designed to summarize bed utilization and estimate short-term bed demand using the prototype's sample activity records.

The analytics area includes:

- **Bed Usage Analysis:** an overview of bed utilization.
- **Bed Usage Pattern Summary:** a summary of available, occupied, and beds requiring sterilization.
- **Highest-Occupancy Departments:** highlights departments with comparatively high occupancy.
- **Short-Term Bed Demand Forecast:** an estimate of near-term bed demand based on the sample records.

> The figures and forecasts in this academic prototype are illustrative. They should not be treated as validated operational predictions or used to make real patient-care or hospital-capacity decisions.

## Progressive Web App (PWA)

WardPulse is designed as a Progressive Web App (PWA), using a Web App Manifest and a Service Worker.

The PWA approach is intended to support:

- Installing the application on a mobile or desktop home screen.
- A more app-like experience through a browser.
- Partial operation when the internet connection is unavailable.
- Synchronization when the connection becomes available again.

Offline behavior and synchronization depend on the implemented Service Worker and application data logic.

## Technology Stack

| Technology / Tool | Role in the project |
|---|---|
| **React** | Front-end application interface |
| **Vite** | Development and build tooling |
| **Web App Manifest** | PWA application metadata and installation support |
| **Service Worker** | PWA caching and offline-related behavior |
| **Google AI Studio** | AI-assisted code generation and application development |
| **Supabase** | Database and application data storage |
| **GitHub** | Source-code hosting and version control |
| **Vercel** | Application deployment and hosting |

## Design System

The interface uses a consistent design system to make bed information easy to scan.

- **Status colors:** distinct colors help users identify each bed status.
- **Light and dark themes:** users can switch the visual appearance.
- **Typography and hierarchy:** key numbers, headings, and statuses are emphasized for quick reading.
- **Reusable components:** headers, cards, buttons, and the bed icon follow a consistent visual style.
- **Responsive layout:** screens are designed to adapt to mobile and larger web displays.
- **Bilingual interface:** Arabic and English language options are available.


## Application Screenshots

### 1. Role Selection
![Role Selection](im1.PNG)

### 2. Nurse Bed Status
![Nurse Bed Status](im2.PNG)

### 3. Bed Search
![Bed Search](im3.PNG)

### 4. Application Screen
![Application Screen](im4.PNG)

### 5. Hospital Staff Login
![Hospital Staff Login](im5.PNG)

### 6. Hospital Dashboard
![Hospital Dashboard](im6.PNG)


## Application Screenshots

Add screenshots of the actual application to the repository, for example in `docs/screenshots/`. Then update the image paths below to match the filenames you upload.

| Screen | Suggested file |
|---|---|
| Role selection | `./im1.PNG` |
| Nurse bed-status screen | `./im2.PNG` |
| Hospital staff login | `./im5.PNG` |
| Hospital overview dashboard | `./im6.PNG` |
| AI analytics | `./im6.PNG` |
| Bed search and bed list | `./im3.PNG` |

To display a screenshot in this README, use Markdown image syntax:

```md
![WardPulse hospital dashboard](docs/screenshots/hospital-dashboard.png)
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) installed on your computer.
- Access to the WardPulse GitHub repository.
- The required Supabase project configuration, if the local application needs it.

### Run the project locally

1. Clone the repository:

   ```bash
git clone https://github.com/yossef334/smart-hospital-bed-monitoring.git
cd smart-hospital-bed-monitoring
   ```

2. Open the project folder:

   ```bash
   cd YOUR_PROJECT_FOLDER
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Configure the required environment variables for the Supabase connection, using the variable names expected by the project. Do not commit private keys or secrets.

5. Start the Vite development server:

   ```bash
   npm run dev
   ```

6. Open the local URL displayed in the terminal.

> If the project uses different scripts, check the `scripts` section in `package.json` and follow the commands defined there.

## Deployment

The project uses:

- **GitHub** to store and manage the source code.
- **Vercel** to deploy and host the web application.

When the GitHub repository is connected to Vercel, the deployment can be configured to build and publish the application from the repository.

**Live Demo:** `https://smart-hospital-bed-monitoring.vercel.app`

**GitHub Repository:** `https://github.com/yossef334/smart-hospital-bed-monitoring`

## Sample Data and Privacy

This project is an academic prototype.

- All bed counts, activity records, and analytics shown in the application are sample data.
- No real patient information is included.
- The prototype is intended for educational demonstration and testing.
- It is not a certified hospital information system and must not be used as the source of truth for real bed allocation or clinical decisions.

## Project Scope

WardPulse demonstrates how a digital application can support hospital bed monitoring and coordination between nursing staff and hospital administration. It combines role-based interfaces, bed-status tracking, activity records, PWA capabilities, and sample-data analytics in one prototype.

---

**WardPulse Bed Control — Clearer Bed Status. Better Hospital Coordination.**
