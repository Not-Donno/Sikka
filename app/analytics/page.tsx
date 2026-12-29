"use client";
import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, TrendingUp, PiggyBank } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { series } from "@/lib/finance";
import { money, StatCard, ChartTooltip } from "@/components/ui";
import { useFinance } from "@/components/app-shell";
export default function AnalyticsPage() {
const { list, t } = useFinance();
const [range, setRange] = useState(30);
const chartData = series(list, range);
return <>
<section className="page-surface">
  <div className="page-intro">
    <div>
      <h2>Your financial picture.</h2>
      <p>Understand the patterns behind your money.</p>
    </div>
  </div>
  <div className="stat-grid">
    <StatCard label="Income" value={t.income} icon={<ArrowDownLeft/>} tone="green" note="All time"/>
    <StatCard label="Expenses" value={t.expense} icon={<ArrowUpRight/>} tone="coral" note="All time"/>
    <StatCard label="Savings" value={t.saved} icon={<PiggyBank/>} tone="purple" note="All time"/>
    <StatCard label="Cash flow" value={t.net} icon={<TrendingUp/>} tone="blue" note="Income minus expenses"/>
  </div>
  <div className="surface chart-panel analytics-chart">
    <div className="section-heading">
      <div>
        <h3>Income & expenses over time</h3>
        <p>Compare your money movement</p>
      </div>
      <select aria-label="Time range" value={range} onChange={e=>setRange(+e.target.value)}>
        <option value={30}>30 days</option>
        <option value={90}>3 months</option>
        <option value={180}>6 months</option>
        <option value={365}>1 year</option>
      </select>
    </div>
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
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
          <XAxis dataKey="date" tickLine={false} axisLine={false}/>
          <YAxis tickLine={false} axisLine={false}/>
          <Tooltip content={<ChartTooltip/>}/>
          <Area type="monotone" dataKey="Income" stroke="#7185ee" fill="url(#incomeFill)" strokeWidth={2.5}/>
          <Area type="monotone" dataKey="Expenses" stroke="#e99a7d" fill="url(#expenseFill)" strokeWidth={2.5}/>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </div>
</section>
</>;
}
