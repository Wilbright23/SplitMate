# SplitMate – Smart Expense Sharing App

\<p align="center">   \<strong>Share expenses effortlessly. Settle up without the math.\</strong> \</p>

\<p align="center">   \<a href="[https://split-mate-lake.vercel.app/login](https://split-mate-lake.vercel.app/login)">🚀 Live Demo\</a> |   \<a href="[https://github.com/Wilbright23/SplitMate](https://github.com/Wilbright23/SplitMate)">💻 GitHub Repository\</a> \</p>

A modern React-based expense-sharing application that helps friends and groups manage shared expenses, track balances, split bills and simplify settlements.

## Key Highlights

- Three expense splitting modes: Equal, Exact and Percentage.
- Automatic balance calculation.
- Smart debt simplification.
- Group and member management.
- Expense tracking and settlement history.
- Responsive dashboard.

## Tech Stack

React.js | Redux Toolkit | JavaScript | Tailwind CSS | Vite | React Router | Local Storage


# SplitMate — Expense Sharing App

SplitMate is a modern, responsive frontend-only expense sharing web application inspired by Splitwise. Built with **React**, **Redux Toolkit**, **React Router DOM**, **Tailwind CSS**, **Lucide React**, and **Vite**. All data persists locally in the browser using **Local Storage**.

> **Security Disclaimer:** SplitMate is a frontend-only demonstration app. User accounts and passwords are stored locally in browser `localStorage` for learning purposes and are **not** production-grade security.

## Features

- **Authentication**: Register, Login, Logout, form validation, protected routes, persistent session, quick demo sign-in accounts.
- **Dashboard**: Live balance totals (`Total Balance`, `You Are Owed`, `You Owe`, `Total Groups`), quick actions, suggested settlements, recent expenses, recent settlements.
- **Group Management**: Create/edit/delete groups with categories, add/remove members by email, discover & join mock groups, cascade cleanup on delete.
- **Expense Management**: Add/edit/delete expenses with **Equal**, **Exact**, and **Percentage** splits using exact integer-cent rounding (Largest Remainder Method).
- **Balance Tracking & Debt Simplification**: Real-time net balance calculations and a greedy debt simplification algorithm that minimizes the number of payments required.
- **Settlements**: Record payments with validation preventing invalid or over-settled amounts, view searchable settlement history, undo/remove entries.
- **Profile & Settings**: Edit profile, avatar color, display currency symbol, password, or reset demo data.

## Tech Stack

- React 18 (functional components & Hooks)
- Vite 6
- Tailwind CSS 4
- Redux Toolkit & React Redux
- React Router DOM 7
- Lucide React icons
- Browser Local Storage

## Demo Accounts

Password for all demo accounts: `password123`

- `alex@splitmate.demo` — Alex Morgan
- `sarah@splitmate.demo` — Sarah Chen
- `john@splitmate.demo` — John Patel
- `maya@splitmate.demo` — Maya Lopez

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Deploying to Vercel

This project includes a `vercel.json` rewrite rule so client-side routes (like `/dashboard` and `/groups/:groupId`) work properly when refreshed.

1. Push this repository to GitHub.
2. Import the repository at [vercel.com](https://vercel.com).
3. Keep the default Vite settings (`npm run build`, output directory `dist`).
4. Click **Deploy**.
