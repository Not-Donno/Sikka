"use client";
import { Activity, ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import { Entry, KINDS, rs } from "@/lib/finance";
export const COLORS = ["#8a9bff", "#f3ad72", "#70c6a2", "#e58ba5", "#b6a0ed", "#75b9d7", "#d2bd75", "#a5b1c2"];
export const money = (n: number) => rs(n);
export const monthLabel = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "Asia/Kathmandu" }).format(new Date());
export function StatCard({label,value,icon,tone,note}:{label:string;value:number;icon:React.ReactNode;tone:string;note:string}) {return <div className="surface stat-card">
<div className={`stat-icon ${tone}`}>
  {icon}</div>
  <span className="stat-label">
    {label}</span>
    <strong>
      {money(value)}</strong>
      <small>
        {note}</small>
      </div>}
      export function ChartTooltip({active,payload,label}:any){if(!active||!payload?.length)return null;
      return <div className="chart-tooltip">
      <span>
        {label}</span>
        {payload.map((p:any)=>
        <p key={p.name}>
          <i style={{background:p.color}}/>
          {p.name}<strong>
          {money(Number(p.value))}</strong>
        </p>)}</div>}
        export function EmptyState({icon,title,text}:{icon?:React.ReactNode;title:string;text:string}){return <div className="empty-state">
        {icon&&<div className="empty-icon">
        {icon}</div>}<strong>
        {title}</strong>
        <p>
          {text}</p>
        </div>}
        export function TransactionList({list,edit,remove,full=false}:{list:Entry[];edit:(e:Entry)=>void;remove:(e:Entry)=>void;full?:boolean}) {return <div className="transaction-list">
        {list.length?list.map(e=>
        {const plus=["income","borrow","repayIn"].includes(e.kind);return <div className="transaction-row" key={e.id}>
        <div className={`transaction-icon ${plus?"income-bg":"expense-bg"}`}>
          {plus?<ArrowDownLeft size={17}/>:<ArrowUpRight size={17}/>}</div>
          <div className="transaction-info">
            <strong>
              {e.category==="Debt"?KINDS[e.kind]:e.category}</strong>
              <span>
                {e.note||KINDS[e.kind]} · {e.date}</span>
              </div>
              <strong className={plus?"positive-text":"negative-text"}>
                {plus?"+":"−"}{money(e.amount)}</strong>
                <div className="row-actions">
                  <button aria-label="Edit transaction" onClick={()=>edit(e)}>
                    <Pencil size={15}/>
                  </button>
                  <button aria-label="Delete transaction" onClick={()=>remove(e)}>
                    <Trash2 size={15}/>
                  </button>
                </div>
              </div>;}):<EmptyState icon={<Activity/>} title="Nothing to show yet" text="Your transactions will appear here once you add them."/>}</div>}
