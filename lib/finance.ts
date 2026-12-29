import { z } from "zod";
export const KINDS = { expense: "Expense", income: "Income", save: "Savings contribution", borrow: "Money borrowed", lend: "Money lent", repayOut: "I repaid", repayIn: "Repaid to me" } as const;
export type Kind = keyof typeof KINDS;
export const categories = (k: Kind) =>
  k === "expense" ? ["Food & Dining","Transportation","Shopping","Rent & Housing","Education","Healthcare","Entertainment","Utilities","Internet & Mobile","Travel","Personal Care","Other"]
  : k === "income" ? ["Salary","Freelancing","Business","Allowance","Investments","Gifts","Other"]
  : k === "save" ? ["Emergency Fund","New Laptop","New Phone","Education","Travel","Personal Goals"]
  : ["Debt"];

export const schema = z.object({
  kind: z.enum(Object.keys(KINDS) as [Kind, ...Kind[]]),
  amount: z.coerce.number().positive("Enter an amount above 0").multipleOf(0.01, "Use at most 2 decimals"),
  category: z.string().min(1),
  date: z.string().min(1, "Pick a date"),
  note: z.string().max(120),
});
export type Entry = z.infer<typeof schema> & { id: string };

// One ledger, one row per money movement, so nothing is counted twice.
export function totals(list: Entry[]) {
  const s = (k: Kind) => list.reduce((a, e) => (e.kind === k ? a + Math.round(e.amount * 100) : a), 0); // paisa
  const income = s("income"), expense = s("expense"), saved = s("save");
  const owe = s("borrow") - s("repayOut"), owed = s("lend") - s("repayIn");
  return { income: income / 100, expense: expense / 100, saved: saved / 100, owe: owe / 100, owed: owed / 100,
    net: (income - expense) / 100, balance: (income - expense - saved + s("borrow") - s("lend") - s("repayOut") + s("repayIn")) / 100 };
}
export const rs = (n: number) => `${n < 0 ? "−" : ""}Rs. ${Math.abs(n).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());

export function series(list: Entry[], days: number) {
  const step = Math.ceil(days / 30), end = Date.parse(today()), out = [];
  for (let i = Math.ceil(days / step) - 1; i >= 0; i--) {
    const to = end - i * step * 864e5, from = to - step * 864e5;
    const t = totals(list.filter(e => Date.parse(e.date) > Math.max(from, end - days * 864e5) && Date.parse(e.date) <= to));
    out.push({ date: new Date(to).toISOString().slice(5, 10), Income: t.income, Expenses: t.expense, Savings: t.saved });
  }
  return out;
}
