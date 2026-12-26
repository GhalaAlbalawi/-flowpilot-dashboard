# FlowPilot — Smart Workflow Dashboard
An AI-assisted portfolio project demonstrating an internal task and workflow management tool.

**[Live demo](https://flowpilot-workflow-dashboard.wittyelderberry.chatgpt.site)**

## Features
- Create, edit, and delete tasks
- Search, filters, priority sorting, and Kanban board
- Live analytics and transparent rule-based Smart Focus
- CSV export, demo reset, and local persistence

## Run
Serve the dist directory with a static HTTP server, or open index.html in a browser.

## Implementation
HTML provides the accessible structure; CSS handles responsive layout and charts. Vanilla JavaScript manages CRUD, filtering, status, sorting and derived analytics. Browser localStorage persists tasks on the same browser. Smart Focus ranks incomplete tasks using a transparent score: priority 30/15/5; overdue +40; due today +20; due within two days +10; in progress +2. No API keys, backend or live AI model are used.

## Test
Create a task, edit its priority and status, filter it, confirm metrics update, reload to verify persistence, export CSV, delete it and reset the demo. The demo data is fictional.

## Production improvements
Shared database, user authentication, role-based access, audit logging, notifications, automated tests, and integrations with workflow tools.
