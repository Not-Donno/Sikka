# Sikka

A Nepal-focused personal finance dashboard built with Next.js, TypeScript, Tailwind CSS, Recharts, React Hook Form and Zod.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Current features

- NPR-based income and expense tracking
- Borrowed/lent money and repayment records
- Monthly spending budget
- Savings goals and contributions
- Dashboard with balance, money-flow chart, spending breakdown and recent activity
- Transaction search, filtering, editing and deletion
- Local browser persistence (localStorage)

## Data note

This version stores data in the current browser on the current device. It does not yet include cloud sync, authentication or multi-device backup. Export/backup should be added before relying on it as the only record of your finances.
