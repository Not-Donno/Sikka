"use client";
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
<section className="welcome-row">
  <div>
    <h2>Your money, made clearer.</h2>
    <p>Here’s what’s happening with your finances.</p>
  </div>
  <button className="primary-button" onClick={() => setEditing("new")}>
    <Plus size={17}/> Add transaction</button>
  </section>
  <section className="hero-card">
    <div className="hero-copy">
      <div className="hero-label">
        <span className="live-dot"/> TOTAL AVAILABLE BALANCE</div>
        <h2>
          {money(t.balance)}</h2>
          <p>
            <span className={mt.net >= 0 ? "positive-text" : "negative-text"}>
              {mt.net >= 0 ? "+" : ""}{money(mt.net)}</span> net cash flow this month</p>
              <div className="hero-bottom">
                <span>
                  <ArrowUpRight size={15}/> Income {money(mt.income)}</span>
                  <span>
                    <ArrowDownLeft size={15}/> Expenses {money(mt.expense)}</span>
                  </div>
                </div>
                <div className="hero-art">
                  <div className="orbit orbit-one"/>
                  <div className="orbit orbit-two"/>
                  <div className="coin coin-back">रु</div>
                  <div className="coin coin-front">रु</div>
                  <div className="sparkle s1">✦</div>
                  <div className="sparkle s2">✧</div>
                </div>
              </section>
              <section className="stat-grid">
                <StatCard label="Total income" value={mt.income} icon={<ArrowDownLeft/>} tone="green" note="This month" />
                <StatCard label="Total expenses" value={mt.expense} icon={<ArrowUpRight/>} tone="coral" note="This month" />
                <StatCard label="Savings" value={t.saved} icon={<PiggyBank/>} tone="purple" note="All time contributions" />
                <StatCard label="Net worth*" value={t.balance + t.saved + t.owed - t.owe} icon={<TrendingUp/>} tone="blue" note="Cash, savings and debts" />
              </section>
              <section className="content-grid">
                <div className="surface chart-panel">
                  <div className="section-heading">
                    <div>
                      <h3>Money flow</h3>
                      <p>Track how your money moves over time</p>
                    </div>
                    <div className="chart-controls">
                      <select aria-label="Chart shows" value={chartMode} onChange={e=>setChartMode(e.target.value)}>
                        <option>Income & expenses</option>
                        <option>Income</option>
                        <option>Expenses</option>
                        <option>Savings</option>
                      </select>
                      <select aria-label="Time range" value={range} onChange={e=>setRange(+e.target.value)}>
                        <option value={7}>7 days</option>
                        <option value={30}>30 days</option>
                        <option value={90}>3 months</option>
                        <option value={180}>6 months</option>
                        <option value={365}>1 year</option>
                      </select>
                    </div>
                  </div>
                  <div className="chart-legend">
                    {lineKeys.map(k=>
                    <span key={k}>
                      <i className={k.toLowerCase()}/>
                      {k}</span>)}</div>
                      <div className="chart-wrap">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartData} margin={{top:12,right:8,left:0,bottom:0}}>
                            <defs>
                              <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#6f83ed" stopOpacity={.19}/>
                                <stop offset="95%" stopColor="#6f83ed" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#ee987c" stopOpacity={.16}/>
                                <stop offset="95%" stopColor="#ee987c" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid stroke="#edf0f5" vertical={false}/>
                            <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{fill:"#9299aa",fontSize:11}} tickMargin={12}/>
                            <YAxis tickLine={false} axisLine={false} tick={{fill:"#9299aa",fontSize:11}} tickFormatter={v=>v>=1000?`${(v/1000).toFixed(0)}k`:v} width={38}/>
                              <Tooltip content={<ChartTooltip/>}/>
                              {lineKeys.map(k=>
                              <Area key={k} type="monotone" dataKey={k} stroke={k==="Income"?"#7185ee":k==="Expenses"?"#e99a7d":"#a88be7"} strokeWidth={2.5} fill={k==="Income"?"url(#incomeFill)":k==="Expenses"?"url(#expenseFill)":"#a88be7"} fillOpacity={k==="Savings"?.1:1} activeDot={{r:5,strokeWidth:3,stroke:"white"}}/>)}</AreaChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                        <div className="surface budget-panel">
                          <div className="section-heading">
                            <div>
                              <h3>Monthly budget</h3>
                              <p>Your spending limit</p>
                            </div>
                            <button className="more-button" onClick={()=>setModal("budget")}>
                              <MoreHorizontal/>
                            </button>
                          </div>
                          <div className="budget-ring-wrap">
                            <div className="budget-ring" style={{"--progress":`${Math.min(100,Math.max(0,mt.expense/Math.max(1,budget)*100))}%`} as React.CSSProperties}>
                              <div>
                                <strong>
                                  {Math.round(mt.expense/Math.max(1,budget)*100)}<small>%</small>
                                </strong>
                                <span>used</span>
                              </div>
                            </div>
                          </div>
                          <div className="budget-amount">
                            <div>
                              <span>Spent</span>
                              <strong>
                                {money(mt.expense)}</strong>
                              </div>
                              <div>
                                <span>Remaining</span>
                                <strong className={remaining<0?"negative-text":""}>
                                  {money(remaining)}</strong>
                                </div>
                              </div>
                              <div className="budget-track">
                                <span style={{width:`${Math.min(100,mt.expense/Math.max(1,budget)*100)}%`}}/>
                              </div>
                              <p className="budget-foot">Monthly limit: <strong>
                                {money(budget)}</strong>
                                <button onClick={()=>setModal("budget")}>Edit budget</button>
                              </p>
                            </div>
                          </section>
                          <section className="content-grid lower-grid">
                            <div className="surface">
                              <div className="section-heading">
                                <div>
                                  <h3>Recent transactions</h3>
                                  <p>Your latest money movements</p>
                                </div>
                                <Link className="text-button" href="/transactions">View all</Link>
                              </div>
                              <TransactionList list={latest} edit={setEditing} remove={remove}/>
                            </div>
                            <div className="surface breakdown-panel">
                              <div className="section-heading">
                                <div>
                                  <h3>Where it goes</h3>
                                  <p>This month’s expenses</p>
                                </div>
                                <Link className="more-button" aria-label="Open analytics" href="/analytics">
                                  <MoreHorizontal/>
                                </Link>
                              </div>
                              {categoryData.length ? <>
                              <div className="donut-wrap">
                                <ResponsiveContainer width="100%" height="100%">
                                  <PieChart>
                                    <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={57} outerRadius={79} paddingAngle={3} stroke="none">
                                      {categoryData.map((x,i)=>
                                      <Cell key={x.name} fill={COLORS[i%COLORS.length]}/>)}</Pie>
                                      <Tooltip formatter={v=>money(Number(v))}/>
                                      </PieChart>
                                    </ResponsiveContainer>
                                    <div className="donut-center">
                                      <strong>
                                        {money(mt.expense)}</strong>
                                        <span>Total spent</span>
                                      </div>
                                    </div>
                                    <div className="category-list">
                                      {categoryData.slice(0,4).map((x,i)=>
                                      <div key={x.name}>
                                        <span>
                                          <i style={{background:COLORS[i%COLORS.length]}}/>
                                          {x.name}</span>
                                          <strong>
                                            {money(x.value)}</strong>
                                          </div>)}</div>
                                          </> : <EmptyState icon={<Activity/>} title="Your spending story starts here" text="Add an expense to see your category breakdown."/>}</div>
                                        </section>
                                        </>;
                                        }
