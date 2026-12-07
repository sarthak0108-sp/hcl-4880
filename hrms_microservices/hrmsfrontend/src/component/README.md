# Nexora HRMS — redesigned React components

This folder contains the redesigned frontend component layer. It is intended to replace the existing HRMS component folder; it does not include or modify the Spring Boot backend, router, package configuration, environment files, or database setup.

## Included files

```text
components/
├── Home.jsx
├── Home.css
├── Login.jsx
├── Login.css
├── Registration.jsx
├── Registration.css
├── Dashboard.jsx
├── Dashboard.css
├── DashboardPremium.css
├── UseFetchApi.jsx
├── UseFetchApi.css
├── SampleCode.jsx
├── SampleCode.css
└── shared/
    ├── NexoraBrand.jsx
    ├── NexoraUI.css
    └── Auth.css
```

## Design direction

The UI uses a premium light theme with soft neutral surfaces, deep navy typography, indigo accents, refined data tables, and responsive layouts. Dashboard metrics, charts, and downloadable reports are derived from employee, attendance, and payroll responses; unsupported leave, announcements, and birthday data are not fabricated.

## Backend integration retained

The components use the existing API base URL convention:

```js
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
```

The current Spring Boot endpoints used by the components are:

- `POST /v1/user/api/login` with `{ "empId": 123, "password": "..." }`
- `POST /v1/user/addemp`
- `GET /v1/user/api/` for the employee directory
- `GET /v1/user/attendance/by-employee/{empId}`
- `POST /v1/user/attendance/markattendance`
- `GET /v1/user/attendance/employee/{empId}/monthly?month={month}&year={year}`
- `PUT /v1/user/api/updatebyid/{empId}`
- `DELETE /v1/user/api/deletebyid/{empId}`
- `GET /api/payroll/structure/{empId}` and `GET /api/payroll/history/{empId}`
- `POST /api/payroll/structure` and `POST /api/payroll/calculate-from-attendance`

Registration sends the Java model's expected JSON property names: `empId`, `empName`, `designation`, `stack`, and `password`. The password is required by the backend service, even though it was missing from the original registration form.

The dashboard's check-in action sends the employee ID, local attendance date, and local `HH:mm:ss` time. Profile editing and the employee directory retain the existing request formats. Payroll calculations are delegated to the existing payroll endpoint; the frontend does not calculate or invent payroll values.

## Routes expected by the current component code

The existing navigation targets are preserved:

- `/` — `Home`
- `/Login` — `Login`
- `/Registration` — `Registration`
- `/Dashboard` — `Dashboard`

Keep your current router configuration and map these components to the routes already used by your app. No router changes are included in this package.

## Setup

1. Back up your current component folder.
2. Replace its component files with the files in this package, preserving the `shared/` subfolder.
3. Keep the existing React, React Router, and Vite setup.
4. During local development, Vite proxies API requests to `http://localhost:8030`. Set `VITE_API_BASE_URL` only when using a different gateway URL.
5. Start the backend and frontend as usual.

No new npm packages are required. The shared stylesheet loads Inter, DM Sans, and Manrope from Google Fonts; system sans-serif fallbacks are included.

## Scope notes

Leave management, holiday calendars, approvals, notifications, announcements, and birthday/anniversary data are not represented as working modules because no corresponding integrations are present in this frontend. The redesign changes only the frontend component layer and leaves the Spring Boot backend, API base URL, and application configuration untouched.
