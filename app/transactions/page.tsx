"use client";
import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { KINDS } from "@/lib/finance";
import { TransactionList } from "@/components/ui";
import { useFinance } from "@/components/app-shell";
export default function TransactionsPage() {
const { list, setEditing, remove } = useFinance();
const [query, setQuery] = useState("");
const [filter, setFilter] = useState("all");
const filtered = list.filter(e => (filter === "all" || e.kind === filter) && `${e.category} ${e.note} ${e.date}`.toLowerCase().includes(query.toLowerCase())).sort((a,b) => b.date.localeCompare(a.date));
return <>
<section className="surface page-surface">
  <div className="page-intro">
    <div>
      <h2>All transactions</h2>
      <p>Every rupee in and out, in one place.</p>
    </div>
    <button className="primary-button" onClick={()=>setEditing("new")}>
      <Plus size={17}/> Add transaction</button>
    </div>
    <div className="filter-row">
      <div className="search-box">
        <Search size={17}/>
        <input aria-label="Search transactions" placeholder="Search transactions…" value={query} onChange={e=>setQuery(e.target.value)}/>
        </div>
        <select aria-label="Transaction type" value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="all">All transactions</option>
          {Object.entries(KINDS).map(([k,v])=>
          <option key={k} value={k}>
            {v}</option>)}</select>
          </div>
          <TransactionList list={filtered} edit={setEditing} remove={remove} full/>
        </section>
        </>;
        }
