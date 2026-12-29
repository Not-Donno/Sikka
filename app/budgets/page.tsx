"use client";
import { Plus } from "lucide-react";
import { categories } from "@/lib/finance";
import { money, monthLabel, COLORS, EmptyState } from "@/components/ui";
import { useFinance } from "@/components/app-shell";
export default function BudgetsPage() {
const { budget, setModal, mt, remaining, categoryData } = useFinance();
return <>
<section className="page-surface">
  <div className="page-intro">
    <div>
      <h2>Budgets that keep you on track.</h2>
      <p>Give every rupee a purpose.</p>
    </div>
    <button className="primary-button" onClick={()=>setModal("budget")}>
      <Plus size={17}/> Set monthly budget</button>
    </div>
    <div className="surface budget-feature">
      <div>
        <span className="eyebrow">
          {monthLabel.toUpperCase()}</span>
          <h2>
            {money(remaining)}</h2>
            <p>left in your monthly budget</p>
          </div>
          <div className="budget-feature-side">
            <span>You've spent</span><strong>{money(mt.expense)}</strong><span>of {money(budget)}</span></div></div><div className="surface budget-detail"><div className="section-heading"><div><h3>Monthly spending</h3><p>Budget usage overview</p></div></div><div className="big-progress"><div style={{width:`${Math.min(100,mt.expense/Math.max(1,budget)*100)}%`}}/></div><div className="budget-detail-labels"><span>{Math.round(mt.expense/Math.max(1,budget)*100)}% used</span><strong>{money(budget)} limit</strong></div><h3 className="subheading">Expense categories</h3>{categoryData.length?categoryData.map((x,i)=><div className="budget-category" key={x.name}><div><span>{x.name}</span><strong>{money(x.value)}</strong></div><div className="mini-track"><i style={{width:`${Math.min(100,x.value/Math.max(1,budget)*100)}%`,background:COLORS[i%COLORS.length]}}/></div></div>):<EmptyState title="No expenses yet" text="Your category budgets will appear here as you track spending."/>}</div></section>
  </>;
}
