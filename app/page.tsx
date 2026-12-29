"use client";
<<<<<<< HEAD
import { useState } from "react";
import Link from "next/link";
import { Activity, ArrowDownLeft, ArrowUpRight, MoreHorizontal, Plus, TrendingUp, PiggyBank } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from "recharts";
import { series } from "@/lib/finance";
import { money, COLORS, StatCard, ChartTooltip, EmptyState, TransactionList } from "@/components/ui";
import { useFinance } from "@/components/app-shell";

export default function OverviewPage() {
  const { list, budget, setEditing, setModal, remove, t, mt, remaining, categoryData } = useFinance();
  const [range, setRange] = useState(30);
  const chartData = series(list, range);
  const [chartMode, setChartMode] = useState("Income & expenses");
  const lineKeys = chartMode === "Income & expenses" ? ["Income", "Expenses"] : [chartMode];
  const latest = [...list].sort((a,b) => b.date.localeCompare(a.date)).slice(0,5);
  return <>
=======
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Activity, ArrowDownLeft, ArrowUpRight, CalendarDays, ChevronDown,
  CircleHelp, CreditCard, Download, LayoutDashboard, Menu, MoreHorizontal,
  Pencil, Plus, Search, Sparkles, Target, Trash2, TrendingUp,
  Wallet, X, HandCoins, PiggyBank, ChartNoAxesCombined
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
  PieChart, Pie, Cell
} from "recharts";
import { Entry, Kind, KINDS, categories, schema, totals, series, rs, today } from "@/lib/finance";

const KEY = "sikka-ledger";
const BUDGET_KEY = "sikka-budget-v1";
const GOALS_KEY = "sikka-goals-v1";
const NAV = [
  { id: "Overview", icon: LayoutDashboard }, { id: "Transactions", icon: Activity },
  { id: "Budgets", icon: Wallet }, { id: "Savings", icon: PiggyBank },
  { id: "Debts", icon: HandCoins }, { id: "Analytics", icon: ChartNoAxesCombined },
];
const COLORS = ["#8a9bff", "#f3ad72", "#70c6a2", "#e58ba5", "#b6a0ed", "#75b9d7", "#d2bd75", "#a5b1c2"];
const money = (n: number) => rs(n);
const monthLabel = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "Asia/Kathmandu" }).format(new Date());

type Goal = { id: string; name: string; target: number; saved: number; deadline: string };

export default function Home() {
  const [list, setList] = useState<Entry[]>([]);
  const [budget, setBudget] = useState(25000);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState<Entry | "new" | null>(null);
  const [active, setActive] = useState("Overview");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [range, setRange] = useState(30);
  const [chartMode, setChartMode] = useState("Income & expenses");
  const [modal, setModal] = useState<"budget" | "goal" | null>(null);
  const [message, setMessage] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    try {
      setList(JSON.parse(localStorage.getItem(KEY) || "[]"));
      setBudget(Number(localStorage.getItem(BUDGET_KEY) || 25000));
      setGoals(JSON.parse(localStorage.getItem(GOALS_KEY) || "[]"));
    } catch { setMessage("Some saved data could not be loaded. Nothing has been overwritten."); return; }
    setReady(true);
  }, []);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setEditing(null); setModal(null); setMobileNav(false); } };
    window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc);
  }, []);

  function commit(next: Entry[], done = "Changes saved") {
    const t = totals(next);
    if (t.owe < 0 || t.owed < 0) { setMessage("Repayments cannot be greater than the recorded debt."); return false; }
    try { localStorage.setItem(KEY, JSON.stringify(next)); }
    catch { setMessage("Unable to save. Check your browser storage."); return false; }
    setList(next); setMessage(done); return true;
  }
  function saveBudget(value: number) { setBudget(value); localStorage.setItem(BUDGET_KEY, String(value)); setModal(null); setMessage("Monthly budget updated"); }
  function saveGoal(goal: Goal) {
    if (goals.some(g => g.name.toLowerCase() === goal.name.toLowerCase())) { setMessage("You already have a goal with that name."); return; }
    const next = [...goals, goal]; setGoals(next);
    localStorage.setItem(GOALS_KEY, JSON.stringify(next)); setModal(null); setMessage("Savings goal saved");
  }
  function contributeToGoal(goal: Goal) {
    const raw = window.prompt(`How much are you adding to ${goal.name}? (NPR)`);
    if (raw === null) return;
    const amount = Number(raw);
    if (!Number.isFinite(amount) || amount <= 0) { setMessage("Enter a valid amount greater than zero."); return; }
    commit([...list, { id: crypto.randomUUID(), kind: "save", amount, category: goal.name, date: today(), note: `Contribution to ${goal.name}` }], "Savings contribution recorded");
  }
  const goalSaved = (name: string) => totals(list.filter(e => e.category === name)).saved;
  function deleteGoal(goal: Goal) {
    if (!confirm(`Delete the goal “${goal.name}”? Its transactions stay in your history.`)) return;
    const next = goals.filter(g => g.id !== goal.id);
    try { localStorage.setItem(GOALS_KEY, JSON.stringify(next)); } catch { setMessage("Unable to delete this goal."); return; }
    setGoals(next); setMessage("Savings goal deleted");
  }
  const t = useMemo(() => totals(list), [list]);
  const currentMonth = today().slice(0, 7);
  const monthList = list.filter(e => e.date.startsWith(currentMonth));
  const mt = totals(monthList);
  const remaining = budget - mt.expense;
  const filtered = list.filter(e => (filter === "all" || e.kind === filter) && `${e.category} ${e.note} ${e.date}`.toLowerCase().includes(query.toLowerCase())).sort((a,b) => b.date.localeCompare(a.date));
  const categoryData = Object.entries(monthList.filter(e => e.kind === "expense").reduce<Record<string,number>>((acc,e) => { acc[e.category] = (acc[e.category] || 0) + e.amount; return acc; }, {})).map(([name,value]) => ({ name,value })).sort((a,b) => b.value-a.value);
  const chartData = series(list, range);
  const lineKeys = chartMode === "Income & expenses" ? ["Income", "Expenses"] : [chartMode];
  const latest = [...list].sort((a,b) => b.date.localeCompare(a.date)).slice(0,5);
  const debts = { borrowed: t.owe, lent: t.owed };

  if (!ready) return <div className="loading-screen"><div className="brand-mark">सि</div><p>{message || "Getting your finances ready…"}</p></div>;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark">सि</div><div><strong>sikka<span>.</span></strong><small>YOUR MONEY, IN BALANCE</small></div><button className="mobile-close" aria-label="Close menu" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-label">MENU</div>
      <nav>{NAV.map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => {setActive(item.id);setMobileNav(false);}} className={`nav-item ${active===item.id ? "active" : ""}`}><Icon size={18}/><span>{item.id}</span>{item.id==="Transactions" && list.length>0 && <em>{list.length}</em>}</button>; })}</nav>
      <div className="sidebar-bottom"><div className="tip-card"><div className="tip-icon"><Sparkles size={16}/></div><strong>A little reminder</strong><p>Small steps today make a big difference tomorrow.</p></div><div className="profile"><div className="avatar">S</div><div><strong>My Sikka</strong><small>Personal account</small></div></div></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="menu-toggle" aria-label="Open menu" onClick={() => setMobileNav(true)}><Menu/></button><div><p className="eyebrow">PERSONAL FINANCE</p><h1>{active === "Overview" ? "Good to see you" : active}</h1></div></div><div className="top-actions"><div className="date-pill"><CalendarDays size={15}/>{monthLabel}</div></div></header>

      {active === "Overview" && <>
>>>>>>> 905df2bdae76a0b34d44d9be34560fbccdb7ee7b
        <section className="welcome-row"><div><h2>Your money, made clearer.</h2><p>Here’s what’s happening with your finances.</p></div><button className="primary-button" onClick={() => setEditing("new")}><Plus size={17}/> Add transaction</button></section>
        <section className="hero-card"><div className="hero-copy"><div className="hero-label"><span className="live-dot"/> TOTAL AVAILABLE BALANCE</div><h2>{money(t.balance)}</h2><p><span className={mt.net >= 0 ? "positive-text" : "negative-text"}>{mt.net >= 0 ? "+" : ""}{money(mt.net)}</span> net cash flow this month</p><div className="hero-bottom"><span><ArrowUpRight size={15}/> Income {money(mt.income)}</span><span><ArrowDownLeft size={15}/> Expenses {money(mt.expense)}</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="coin coin-back">रु</div><div className="coin coin-front">रु</div><div className="sparkle s1">✦</div><div className="sparkle s2">✧</div></div></section>
        <section className="stat-grid">
          <StatCard label="Total income" value={mt.income} icon={<ArrowDownLeft/>} tone="green" note="This month" />
          <StatCard label="Total expenses" value={mt.expense} icon={<ArrowUpRight/>} tone="coral" note="This month" />
          <StatCard label="Savings" value={t.saved} icon={<PiggyBank/>} tone="purple" note="All time contributions" />
          <StatCard label="Net worth*" value={t.balance + t.saved + t.owed - t.owe} icon={<TrendingUp/>} tone="blue" note="Cash, savings and debts" />
        </section>
        <section className="content-grid">
          <div className="surface chart-panel"><div className="section-heading"><div><h3>Money flow</h3><p>Track how your money moves over time</p></div><div className="chart-controls"><select aria-label="Chart shows" value={chartMode} onChange={e=>setChartMode(e.target.value)}><option>Income & expenses</option><option>Income</option><option>Expenses</option><option>Savings</option></select><select aria-label="Time range" value={range} onChange={e=>setRange(+e.target.value)}><option value={7}>7 days</option><option value={30}>30 days</option><option value={90}>3 months</option><option value={180}>6 months</option><option value={365}>1 year</option></select></div></div><div className="chart-legend">{lineKeys.map(k=><span key={k}><i className={k.toLowerCase()}/>{k}</span>)}</div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{top:12,right:8,left:0,bottom:0}}><defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6f83ed" stopOpacity={.19}/><stop offset="95%" stopColor="#6f83ed" stopOpacity={0}/></linearGradient><linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ee987c" stopOpacity={.16}/><stop offset="95%" stopColor="#ee987c" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf0f5" vertical={false}/><XAxis dataKey="date" tickLine={false} axisLine={false} tick={{fill:"#9299aa",fontSize:11}} tickMargin={12}/><YAxis tickLine={false} axisLine={false} tick={{fill:"#9299aa",fontSize:11}} tickFormatter={v=>v>=1000?`${(v/1000).toFixed(0)}k`:v} width={38}/><Tooltip content={<ChartTooltip/>}/>{lineKeys.map(k=><Area key={k} type="monotone" dataKey={k} stroke={k==="Income"?"#7185ee":k==="Expenses"?"#e99a7d":"#a88be7"} strokeWidth={2.5} fill={k==="Income"?"url(#incomeFill)":k==="Expenses"?"url(#expenseFill)":"#a88be7"} fillOpacity={k==="Savings"?.1:1} activeDot={{r:5,strokeWidth:3,stroke:"white"}}/>)}</AreaChart></ResponsiveContainer></div></div>
          <div className="surface budget-panel"><div className="section-heading"><div><h3>Monthly budget</h3><p>Your spending limit</p></div><button className="more-button" onClick={()=>setModal("budget")}><MoreHorizontal/></button></div><div className="budget-ring-wrap"><div className="budget-ring" style={{"--progress":`${Math.min(100,Math.max(0,mt.expense/Math.max(1,budget)*100))}%`} as React.CSSProperties}><div><strong>{Math.round(mt.expense/Math.max(1,budget)*100)}<small>%</small></strong><span>used</span></div></div></div><div className="budget-amount"><div><span>Spent</span><strong>{money(mt.expense)}</strong></div><div><span>Remaining</span><strong className={remaining<0?"negative-text":""}>{money(remaining)}</strong></div></div><div className="budget-track"><span style={{width:`${Math.min(100,mt.expense/Math.max(1,budget)*100)}%`}}/></div><p className="budget-foot">Monthly limit: <strong>{money(budget)}</strong><button onClick={()=>setModal("budget")}>Edit budget</button></p></div>
        </section>
<<<<<<< HEAD
        <section className="content-grid lower-grid"><div className="surface"><div className="section-heading"><div><h3>Recent transactions</h3><p>Your latest money movements</p></div><Link className="text-button" href="/transactions">View all</Link></div><TransactionList list={latest} edit={setEditing} remove={remove}/></div>
          <div className="surface breakdown-panel"><div className="section-heading"><div><h3>Where it goes</h3><p>This month’s expenses</p></div><Link className="more-button" aria-label="Open analytics" href="/analytics"><MoreHorizontal/></Link></div>{categoryData.length ? <><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={57} outerRadius={79} paddingAngle={3} stroke="none">{categoryData.map((x,i)=><Cell key={x.name} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip formatter={v=>money(Number(v))}/></PieChart></ResponsiveContainer><div className="donut-center"><strong>{money(mt.expense)}</strong><span>Total spent</span></div></div><div className="category-list">{categoryData.slice(0,4).map((x,i)=><div key={x.name}><span><i style={{background:COLORS[i%COLORS.length]}}/>{x.name}</span><strong>{money(x.value)}</strong></div>)}</div></> : <EmptyState icon={<Activity/>} title="Your spending story starts here" text="Add an expense to see your category breakdown."/>}</div>
        </section>
  </>;
}
=======
        <section className="content-grid lower-grid"><div className="surface"><div className="section-heading"><div><h3>Recent transactions</h3><p>Your latest money movements</p></div><button className="text-button" onClick={()=>setActive("Transactions")}>View all <span>→</span></button></div><TransactionList list={latest} edit={setEditing} remove={e=>confirm("Delete this transaction?")&&commit(list.filter(x=>x.id!==e.id),"Transaction deleted")}/></div>
          <div className="surface breakdown-panel"><div className="section-heading"><div><h3>Where it goes</h3><p>This month’s expenses</p></div><button className="more-button" onClick={()=>setActive("Analytics")}><MoreHorizontal/></button></div>{categoryData.length ? <><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={57} outerRadius={79} paddingAngle={3} stroke="none">{categoryData.map((x,i)=><Cell key={x.name} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip formatter={v=>money(Number(v))}/></PieChart></ResponsiveContainer><div className="donut-center"><strong>{money(mt.expense)}</strong><span>Total spent</span></div></div><div className="category-list">{categoryData.slice(0,4).map((x,i)=><div key={x.name}><span><i style={{background:COLORS[i%COLORS.length]}}/>{x.name}</span><strong>{money(x.value)}</strong></div>)}</div></> : <EmptyState icon={<Activity/>} title="Your spending story starts here" text="Add an expense to see your category breakdown."/>}</div>
        </section>
      </>}

      {active === "Transactions" && <section className="surface page-surface"><div className="page-intro"><div><h2>All transactions</h2><p>Every rupee in and out, in one place.</p></div><button className="primary-button" onClick={()=>setEditing("new")}><Plus size={17}/> Add transaction</button></div><div className="filter-row"><div className="search-box"><Search size={17}/><input aria-label="Search transactions" placeholder="Search transactions…" value={query} onChange={e=>setQuery(e.target.value)}/></div><select aria-label="Transaction type" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All transactions</option>{Object.entries(KINDS).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div><TransactionList list={filtered} edit={setEditing} remove={e=>confirm("Delete this transaction?")&&commit(list.filter(x=>x.id!==e.id),"Transaction deleted")} full/></section>}

      {active === "Budgets" && <section className="page-surface"><div className="page-intro"><div><h2>Budgets that keep you on track.</h2><p>Give every rupee a purpose.</p></div><button className="primary-button" onClick={()=>setModal("budget")}><Plus size={17}/> Set monthly budget</button></div><div className="surface budget-feature"><div><span className="eyebrow">{monthLabel.toUpperCase()}</span><h2>{money(remaining)}</h2><p>left in your monthly budget</p></div><div className="budget-feature-side"><span>You've spent</span><strong>{money(mt.expense)}</strong><span>of {money(budget)}</span></div></div><div className="surface budget-detail"><div className="section-heading"><div><h3>Monthly spending</h3><p>Budget usage overview</p></div></div><div className="big-progress"><div style={{width:`${Math.min(100,mt.expense/Math.max(1,budget)*100)}%`}}/></div><div className="budget-detail-labels"><span>{Math.round(mt.expense/Math.max(1,budget)*100)}% used</span><strong>{money(budget)} limit</strong></div><h3 className="subheading">Expense categories</h3>{categoryData.length?categoryData.map((x,i)=><div className="budget-category" key={x.name}><div><span>{x.name}</span><strong>{money(x.value)}</strong></div><div className="mini-track"><i style={{width:`${Math.min(100,x.value/Math.max(1,budget)*100)}%`,background:COLORS[i%COLORS.length]}}/></div></div>):<EmptyState title="No expenses yet" text="Your category budgets will appear here as you track spending."/>}</div></section>}

      {active === "Savings" && <section className="page-surface"><div className="page-intro"><div><h2>Make room for what matters.</h2><p>Turn your plans into savings milestones.</p></div><button className="primary-button" onClick={()=>setModal("goal")}><Plus size={17}/> New savings goal</button></div><div className="stat-grid savings-summary"><StatCard label="Total contributions" value={t.saved} icon={<PiggyBank/>} tone="purple" note="All time"/><div className="surface mini-stat"><span>Active goals</span><strong>{goals.length}</strong><small>Keep building momentum</small></div></div><div className="goal-grid">{goals.map((g,i)=><div className="surface goal-card" key={g.id}><div className="goal-top"><div className={`goal-icon goal-${i%4}`}><Target/></div><button className="more-button" aria-label={`Delete ${g.name}`} onClick={()=>deleteGoal(g)}><Trash2 size={16}/></button></div><h3>{g.name}</h3><p>{g.deadline?`Target date · ${g.deadline}`:"No target date"}</p><div className="goal-amount"><strong>{money(goalSaved(g.name))}</strong><span>of {money(g.target)}</span></div><div className="big-progress"><div style={{width:`${Math.min(100,goalSaved(g.name)/Math.max(1,g.target)*100)}%`}}/></div><div className="goal-bottom"><span>{Math.round(goalSaved(g.name)/Math.max(1,g.target)*100)}% completed</span><button onClick={()=>contributeToGoal(g)}>Add money</button></div></div>)}{!goals.length&&<div className="surface goal-empty"><EmptyState icon={<Target/>} title="Your next goal starts here" text="Create a savings goal for something you’re working towards."/><button className="secondary-button" onClick={()=>setModal("goal")}><Plus size={16}/> Create a goal</button></div>}</div></section>}

      {active === "Debts" && <section className="page-surface"><div className="page-intro"><div><h2>Keep track of what’s owed.</h2><p>Money borrowed and lent, clearly separated.</p></div><button className="primary-button" onClick={()=>setEditing("new")}><Plus size={17}/> Record debt</button></div><div className="debt-grid"><div className="surface debt-card"><div className="debt-icon borrowed"><ArrowDownLeft/></div><span>YOU OWE</span><h2>{money(debts.borrowed)}</h2><p>Money you’ve borrowed</p></div><div className="surface debt-card"><div className="debt-icon lent"><ArrowUpRight/></div><span>OWED TO YOU</span><h2>{money(debts.lent)}</h2><p>Money you’ve lent to others</p></div></div><div className="surface"><div className="section-heading"><div><h3>Debt activity</h3><p>Borrowing, lending and repayments</p></div></div><TransactionList list={list.filter(e=>["borrow","lend","repayOut","repayIn"].includes(e.kind)).sort((a,b)=>b.date.localeCompare(a.date))} edit={setEditing} remove={e=>confirm("Delete this record?")&&commit(list.filter(x=>x.id!==e.id),"Record deleted")} full/></div></section>}

      {active === "Analytics" && <section className="page-surface"><div className="page-intro"><div><h2>Your financial picture.</h2><p>Understand the patterns behind your money.</p></div></div><div className="stat-grid"><StatCard label="Income" value={t.income} icon={<ArrowDownLeft/>} tone="green" note="All time"/><StatCard label="Expenses" value={t.expense} icon={<ArrowUpRight/>} tone="coral" note="All time"/><StatCard label="Savings" value={t.saved} icon={<PiggyBank/>} tone="purple" note="All time"/><StatCard label="Cash flow" value={t.net} icon={<TrendingUp/>} tone="blue" note="Income minus expenses"/></div><div className="surface chart-panel analytics-chart"><div className="section-heading"><div><h3>Income & expenses over time</h3><p>Compare your money movement</p></div><select aria-label="Time range" value={range} onChange={e=>setRange(+e.target.value)}><option value={30}>30 days</option><option value={90}>3 months</option><option value={180}>6 months</option><option value={365}>1 year</option></select></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><CartesianGrid stroke="#edf0f5" vertical={false}/><XAxis dataKey="date" tickLine={false} axisLine={false}/><YAxis tickLine={false} axisLine={false}/><Tooltip content={<ChartTooltip/>}/><Area type="monotone" dataKey="Income" stroke="#7185ee" fill="url(#incomeFill)" strokeWidth={2.5}/><Area type="monotone" dataKey="Expenses" stroke="#e99a7d" fill="url(#expenseFill)" strokeWidth={2.5}/></AreaChart></ResponsiveContainer></div></div></section>}

      <footer className="footer-note"><span>सिक्का · Sikka</span><span>Made for mindful money habits in Nepal 🇳🇵</span><span>*Net worth counts only what you record here.</span></footer>
    </main>

    {editing && <TransactionModal goals={goals.map(g=>g.name)} entry={editing==="new"?null:editing} close={()=>setEditing(null)} save={v=>{const row={...v,id:editing==="new"?crypto.randomUUID():editing.id};if(commit(editing==="new"?[...list,row]:list.map(x=>x.id===row.id?row:x),"Transaction saved"))setEditing(null);}}/>}
    {modal==="budget"&&<BudgetModal current={budget} close={()=>setModal(null)} save={saveBudget}/>}
    {modal==="goal"&&<GoalModal close={()=>setModal(null)} save={saveGoal}/>}
    {message&&<div className="toast" role="status"><span>{message}</span><button onClick={()=>setMessage("")}><X size={15}/></button></div>}
  </div>;
}

function StatCard({label,value,icon,tone,note}:{label:string;value:number;icon:React.ReactNode;tone:string;note:string}) {return <div className="surface stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><span className="stat-label">{label}</span><strong>{money(value)}</strong><small>{note}</small></div>}
function ChartTooltip({active,payload,label}:any){if(!active||!payload?.length)return null;return <div className="chart-tooltip"><span>{label}</span>{payload.map((p:any)=><p key={p.name}><i style={{background:p.color}}/>{p.name}<strong>{money(Number(p.value))}</strong></p>)}</div>}
function EmptyState({icon,title,text}:{icon?:React.ReactNode;title:string;text:string}){return <div className="empty-state">{icon&&<div className="empty-icon">{icon}</div>}<strong>{title}</strong><p>{text}</p></div>}
function TransactionList({list,edit,remove,full=false}:{list:Entry[];edit:(e:Entry)=>void;remove:(e:Entry)=>void;full?:boolean}) {return <div className="transaction-list">{list.length?list.map(e=>{const plus=["income","borrow","repayIn"].includes(e.kind);return <div className="transaction-row" key={e.id}><div className={`transaction-icon ${plus?"income-bg":"expense-bg"}`}>{plus?<ArrowDownLeft size={17}/>:<ArrowUpRight size={17}/>}</div><div className="transaction-info"><strong>{e.category==="Debt"?KINDS[e.kind]:e.category}</strong><span>{e.note||KINDS[e.kind]} · {e.date}</span></div><strong className={plus?"positive-text":"negative-text"}>{plus?"+":"−"}{money(e.amount)}</strong><div className="row-actions"><button aria-label="Edit transaction" onClick={()=>edit(e)}><Pencil size={15}/></button><button aria-label="Delete transaction" onClick={()=>remove(e)}><Trash2 size={15}/></button></div></div>;}):<EmptyState icon={<Activity/>} title="Nothing to show yet" text="Your transactions will appear here once you add them."/>}</div>}
function TransactionModal({entry,save,close,goals}:{goals:string[];entry:Entry|null;save:(v:Omit<Entry,"id">)=>void;close:()=>void}){const {register,handleSubmit,watch,setValue,formState:{errors}}=useForm<Omit<Entry,"id">>({resolver:zodResolver(schema),defaultValues:entry??{kind:"expense",category:"Food & Dining",date:today(),note:""}});const kind=watch("kind");return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&close()}><form className="modal-card" onSubmit={handleSubmit(save)}><div className="modal-heading"><div><span className="eyebrow">YOUR MONEY JOURNAL</span><h2>{entry?"Edit transaction":"Add a transaction"}</h2></div><button type="button" className="icon-button" aria-label="Close" onClick={close}><X/></button></div><label>Amount in NPR<input className="form-field amount-field" type="number" step="0.01" min="0.01" placeholder="0.00" autoFocus {...register("amount")}/></label><label>Transaction type<select className="form-field" {...register("kind",{onChange:e=>setValue("category",categories(e.target.value as Kind)[0])})}>{Object.entries(KINDS).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label>Category<select className="form-field" {...register("category")}>{[...new Set([...categories(kind),...(kind==="save"?goals:[]),...(entry&&entry.kind===kind?[entry.category]:[])])].map(c=><option key={c}>{c}</option>)}</select></label><div className="form-two"><label>Date<input className="form-field" type="date" {...register("date")}/></label><label>Note / person<input className="form-field" placeholder="Optional note" {...register("note")}/></label></div>{(errors.amount||errors.date||errors.note)&&<p className="form-error">{errors.amount?.message||errors.date?.message||errors.note?.message}</p>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={close}>Cancel</button><button className="primary-button">Save transaction</button></div></form></div>}
function BudgetModal({current,save,close}:{current:number;save:(v:number)=>void;close:()=>void}){const [value,setValue]=useState(String(current));return <div className="modal-backdrop"><form className="modal-card compact-modal" onSubmit={e=>{e.preventDefault();if(Number(value)>0)save(Number(value));}}><div className="modal-heading"><div><span className="eyebrow">SPENDING PLAN</span><h2>Monthly budget</h2></div><button type="button" className="icon-button" aria-label="Close" onClick={close}><X/></button></div><label>How much can you spend this month?<input className="form-field amount-field" type="number" min="1" value={value} onChange={e=>setValue(e.target.value)}/></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={close}>Cancel</button><button className="primary-button">Save budget</button></div></form></div>}
function GoalModal({save,close}:{save:(g:Goal)=>void;close:()=>void}){const [name,setName]=useState("");const [target,setTarget]=useState("");const [deadline,setDeadline]=useState("");return <div className="modal-backdrop"><form className="modal-card compact-modal" onSubmit={e=>{e.preventDefault();if(name.trim()&&Number(target)>0)save({id:crypto.randomUUID(),name:name.trim(),target:Number(target),saved:0,deadline});}}><div className="modal-heading"><div><span className="eyebrow">SAVE FOR SOMETHING GOOD</span><h2>Create a savings goal</h2></div><button type="button" className="icon-button" aria-label="Close" onClick={close}><X/></button></div><label>What are you saving for?<input className="form-field" placeholder="e.g. New laptop" value={name} onChange={e=>setName(e.target.value)} required/></label><label>Target amount (NPR)<input className="form-field amount-field" type="number" min="1" placeholder="50000" value={target} onChange={e=>setTarget(e.target.value)} required/></label><label>Target date <span className="optional">(optional)</span><input className="form-field" type="date" value={deadline} onChange={e=>setDeadline(e.target.value)}/></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={close}>Cancel</button><button className="primary-button">Create goal</button></div></form></div>}
>>>>>>> 905df2bdae76a0b34d44d9be34560fbccdb7ee7b
