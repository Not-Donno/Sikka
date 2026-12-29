"use client";
import { ArrowDownLeft, ArrowUpRight, Plus } from "lucide-react";
import { money, TransactionList } from "@/components/ui";
import { useFinance } from "@/components/app-shell";
export default function DebtsPage() {
const { list, setEditing, remove, t } = useFinance();
const debts = { borrowed: t.owe, lent: t.owed };
return <>
<section className="page-surface">
  <div className="page-intro">
    <div>
      <h2>Keep track of what’s owed.</h2>
      <p>Money borrowed and lent, clearly separated.</p>
    </div>
    <button className="primary-button" onClick={()=>setEditing("new")}>
      <Plus size={17}/> Record debt</button>
    </div>
    <div className="debt-grid">
      <div className="surface debt-card">
        <div className="debt-icon borrowed">
          <ArrowDownLeft/>
        </div>
        <span>YOU OWE</span>
        <h2>
          {money(debts.borrowed)}</h2>
          <p>Money you’ve borrowed</p>
        </div>
        <div className="surface debt-card">
          <div className="debt-icon lent">
            <ArrowUpRight/>
          </div>
          <span>OWED TO YOU</span>
          <h2>
            {money(debts.lent)}</h2>
            <p>Money you’ve lent to others</p>
          </div>
        </div>
        <div className="surface">
          <div className="section-heading">
            <div>
              <h3>Debt activity</h3>
              <p>Borrowing, lending and repayments</p>
            </div>
          </div>
          <TransactionList list={list.filter(e=>["borrow","lend","repayOut","repayIn"].includes(e.kind)).sort((a,b)=>b.date.localeCompare(a.date))} edit={setEditing} remove={remove} full/>
          </div>
        </section>
        </>;
        }
