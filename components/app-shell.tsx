"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, CalendarDays, LayoutDashboard, Menu, Sparkles, Wallet, X, HandCoins, PiggyBank, ChartNoAxesCombined } from "lucide-react";
import { Entry, totals, today } from "@/lib/finance";
import { money, monthLabel } from "@/components/ui";
import { TransactionModal, BudgetModal, GoalModal } from "@/components/modals";
import { Goal } from "@/components/types";
const KEY = "sikka-ledger";
const BUDGET_KEY = "sikka-budget-v1";
const GOALS_KEY = "sikka-goals-v1";
function useStore() {
const [list, setList] = useState<Entry[]>([]);
const [budget, setBudget] = useState(25000);
const [goals, setGoals] = useState<Goal[]>([]);
const [ready, setReady] = useState(false);
const [editing, setEditing] = useState<Entry | "new" | null>(null);
const [modal, setModal] = useState<"budget" | "goal" | null>(null);
const [message, setMessage] = useState("");
useEffect(() => {
try {
setList(JSON.parse(localStorage.getItem(KEY) || "[]"));
setBudget(Number(localStorage.getItem(BUDGET_KEY) || 25000));
setGoals(JSON.parse(localStorage.getItem(GOALS_KEY) || "[]"));
} catch { setMessage("Some saved data could not be loaded. Nothing has been overwritten."); return; }
setReady(true);
}, []);
useEffect(() => {
const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setEditing(null); setModal(null); } };
window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc);
}, []);
function commit(next: Entry[], done = "Changes saved") {
const t = totals(next);
if (t.owe < 0 || t.owed < 0) { setMessage("Repayments cannot be greater than the recorded debt.");
return false;
}
try { localStorage.setItem(KEY, JSON.stringify(next));
}
catch { setMessage("Unable to save. Check your browser storage.");
return false;
}
setList(next);
setMessage(done);
return true;
}
function saveBudget(value: number) { setBudget(value);
localStorage.setItem(BUDGET_KEY, String(value));
setModal(null);
setMessage("Monthly budget updated");
}
function saveGoal(goal: Goal) {
if (goals.some(g => g.name.toLowerCase() === goal.name.toLowerCase())) { setMessage("You already have a goal with that name.");
return;
}
const next = [...goals, goal];
setGoals(next);
localStorage.setItem(GOALS_KEY, JSON.stringify(next));
setModal(null);
setMessage("Savings goal saved");
}
function contributeToGoal(goal: Goal) {
const raw = window.prompt(`How much are you adding to ${goal.name}? (NPR)`);
if (raw === null) return;
const amount = Number(raw);
if (!Number.isFinite(amount) || amount <= 0) { setMessage("Enter a valid amount greater than zero.");
return;
}
commit([...list, { id: crypto.randomUUID(), kind: "save", amount, category: goal.name, date: today(), note: `Contribution to ${goal.name}` }], "Savings contribution recorded");
}
const goalSaved = (name: string) => totals(list.filter(e => e.category === name)).saved;
function deleteGoal(goal: Goal) {
if (!confirm(`Delete the goal “${goal.name}”? Its transactions stay in your history.`)) return;
const next = goals.filter(g => g.id !== goal.id);
try { localStorage.setItem(GOALS_KEY, JSON.stringify(next));
} catch { setMessage("Unable to delete this goal.");
return;
}
setGoals(next);
setMessage("Savings goal deleted");
}
const t = useMemo(() => totals(list), [list]);
const currentMonth = today().slice(0, 7);
const monthList = list.filter(e => e.date.startsWith(currentMonth));
const mt = totals(monthList);
const remaining = budget - mt.expense;
const categoryData = Object.entries(monthList.filter(e => e.kind === "expense").reduce<Record<string,number>>((acc,e) => { acc[e.category] = (acc[e.category] || 0) + e.amount; return acc; }, {})).map(([name,value]) => ({ name,value })).sort((a,b) => b.value-a.value);
const remove = (e: Entry) => { if (confirm("Delete this transaction?")) commit(list.filter(x => x.id !== e.id), "Transaction deleted");
};
return { list, budget, goals, ready, editing, setEditing, modal, setModal, message, setMessage, commit, saveBudget, saveGoal, contributeToGoal, goalSaved, deleteGoal, remove, t, mt, remaining, categoryData };
}
const Ctx = createContext<ReturnType<typeof useStore> | null>(null);
export const useFinance = () => useContext(Ctx)!;
const NAV = [
{ href: "/", id: "Overview", icon: LayoutDashboard }, { href: "/transactions", id: "Transactions", icon: Activity },
{ href: "/budgets", id: "Budgets", icon: Wallet }, { href: "/savings", id: "Savings", icon: PiggyBank },
{ href: "/debts", id: "Debts", icon: HandCoins }, { href: "/analytics", id: "Analytics", icon: ChartNoAxesCombined },
];
export default function AppShell({ children }: { children: React.ReactNode }) {
const store = useStore();
const { list, budget, goals, ready, editing, setEditing, modal, setModal, message, setMessage, commit, saveBudget, saveGoal } = store;
const path = usePathname();
const active = NAV.find(n => n.href === path)?.id ?? "Overview";
const [mobileNav, setMobileNav] = useState(false);
useEffect(() => setMobileNav(false), [path]);
useEffect(() => {
const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileNav(false); };
window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc);
}, []);
if (!ready) return <div className="loading-screen">
<div className="brand-mark">सि</div>
<p>
  {message || "Getting your finances ready…"}</p>
</div>;
return <Ctx.Provider value={store}>
<div className="app-shell">
  <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
    <div className="brand">
      <div className="brand-mark">सि</div>
      <div>
        <strong>sikka<span>.</span>
      </strong>
      <small>YOUR MONEY, IN BALANCE</small>
    </div>
    <button className="mobile-close" aria-label="Close menu" onClick={() => setMobileNav(false)}>
      <X size={18}/>
    </button>
  </div>
  <div className="workspace-label">MENU</div>
  <nav>
    {NAV.map(item => { const Icon = item.icon; return <Link key={item.href} href={item.href} className={`nav-item ${path===item.href ? "active" : ""}`}>
    <Icon size={18}/>
    <span>
      {item.id}</span>
      {item.id==="Transactions" && list.length>0 && <em>
      {list.length}</em>}</Link>; })}</nav>
      <div className="sidebar-bottom">
        <div className="tip-card">
          <div className="tip-icon">
            <Sparkles size={16}/>
          </div>
          <strong>A little reminder</strong>
          <p>Small steps today make a big difference tomorrow.</p>
        </div>
        <div className="profile">
          <div className="avatar">S</div>
          <div>
            <strong>My Sikka</strong>
            <small>Personal account</small>
          </div>
        </div>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left">
          <button className="menu-toggle" aria-label="Open menu" onClick={() => setMobileNav(true)}>
            <Menu/>
          </button>
          <div>
            <p className="eyebrow">PERSONAL FINANCE</p>
            <h1>
              {active === "Overview" ? "Good to see you" : active}</h1>
            </div>
          </div>
          <div className="top-actions">
            <div className="date-pill">
              <CalendarDays size={15}/>
              {monthLabel}</div>
            </div>
          </header>
          {children}
          <footer className="footer-note">
            <span>सिक्का · Sikka</span>
            <span>Made for mindful money habits in Nepal 🇳🇵</span>
            <span>*Net worth counts only what you record here.</span>
          </footer>
        </main>
        {editing && <TransactionModal goals={goals.map(g=>g.name)} entry={editing==="new"?null:editing} close={()=>setEditing(null)} save={v=>
        {const row={...v,id:editing==="new"?crypto.randomUUID():editing.id};
        if(commit(editing==="new"?[...list,row]:list.map(x=>x.id===row.id?row:x),"Transaction saved"))setEditing(null);
        }}/>}
        {modal==="budget"&&<BudgetModal current={budget} close={()=>setModal(null)} save={saveBudget}/>}
        {modal==="goal"&&<GoalModal close={()=>setModal(null)} save={saveGoal}/>}
        {message&&<div className="toast" role="status">
        <span>
          {message}</span>
          <button onClick={()=>setMessage("")}>
            <X size={15}/>
          </button>
        </div>}
      </div>
    </Ctx.Provider>;
    }
