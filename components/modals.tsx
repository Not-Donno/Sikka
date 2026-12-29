"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Target, X } from "lucide-react";
import { Entry, Kind, KINDS, categories, schema, today } from "@/lib/finance";
import { Goal } from "@/components/types";
export function TransactionModal({entry,save,close,goals}:{goals:string[];entry:Entry|null;save:(v:Omit<Entry,"id">)=>void;close:()=>void}){const {register,handleSubmit,watch,setValue,formState:{errors}}=useForm<Omit<Entry,"id">>({resolver:zodResolver(schema),defaultValues:entry??{kind:"expense",category:"Food & Dining",date:today(),note:""}});
const kind=watch("kind");
return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&close()}>
<form className="modal-card" onSubmit={handleSubmit(save)}>
  <div className="modal-heading">
    <div>
      <span className="eyebrow">YOUR MONEY JOURNAL</span>
      <h2>
        {entry?"Edit transaction":"Add a transaction"}</h2>
      </div>
      <button type="button" className="icon-button" aria-label="Close" onClick={close}>
        <X/>
      </button>
    </div>
    <label>Amount in NPR<input className="form-field amount-field" type="number" step="0.01" min="0.01" placeholder="0.00" autoFocus {...register("amount")}/>
    </label>
    <label>Transaction type<select className="form-field" {...register("kind",{onChange:e=>setValue("category",categories(e.target.value as Kind)[0])})}>
      {Object.entries(KINDS).map(([k,v])=>
      <option key={k} value={k}>
        {v}</option>)}</select>
      </label>
      <label>Category<select className="form-field" {...register("category")}>
        {[...new Set([...categories(kind),...(kind==="save"?goals:[]),...(entry&&entry.kind===kind?[entry.category]:[])])].map(c=>
        <option key={c}>
          {c}</option>)}</select>
        </label>
        <div className="form-two">
          <label>Date<input className="form-field" type="date" {...register("date")}/>
          </label>
          <label>Note / person<input className="form-field" placeholder="Optional note" {...register("note")}/>
          </label>
        </div>
        {(errors.amount||errors.date||errors.note)&&<p className="form-error">
        {errors.amount?.message||errors.date?.message||errors.note?.message}</p>}<div className="modal-actions">
        <button type="button" className="secondary-button" onClick={close}>Cancel</button>
        <button className="primary-button">Save transaction</button>
      </div>
    </form>
  </div>}
  export function BudgetModal({current,save,close}:{current:number;save:(v:number)=>void;close:()=>void}){const [value,setValue]=useState(String(current));
  return <div className="modal-backdrop">
  <form className="modal-card compact-modal" onSubmit={e=>
    {e.preventDefault();
    if(Number(value)>0)save(Number(value));
    }}>
    <div className="modal-heading">
      <div>
        <span className="eyebrow">SPENDING PLAN</span>
        <h2>Monthly budget</h2>
      </div>
      <button type="button" className="icon-button" aria-label="Close" onClick={close}>
        <X/>
      </button>
    </div>
    <label>How much can you spend this month?<input className="form-field amount-field" type="number" min="1" value={value} onChange={e=>setValue(e.target.value)}/>
    </label>
    <div className="modal-actions">
      <button type="button" className="secondary-button" onClick={close}>Cancel</button>
      <button className="primary-button">Save budget</button>
    </div>
  </form>
</div>}
export function GoalModal({save,close}:{save:(g:Goal)=>void;close:()=>void}){const [name,setName]=useState("");
const [target,setTarget]=useState("");
const [deadline,setDeadline]=useState("");
return <div className="modal-backdrop">
<form className="modal-card compact-modal" onSubmit={e=>
  {e.preventDefault();
  if(name.trim()&&Number(target)>0)save({id:crypto.randomUUID(),name:name.trim(),target:Number(target),saved:0,deadline});
  }}>
  <div className="modal-heading">
    <div>
      <span className="eyebrow">SAVE FOR SOMETHING GOOD</span>
      <h2>Create a savings goal</h2>
    </div>
    <button type="button" className="icon-button" aria-label="Close" onClick={close}>
      <X/>
    </button>
  </div>
  <label>What are you saving for?<input className="form-field" placeholder="e.g. New laptop" value={name} onChange={e=>setName(e.target.value)} required/>
  </label>
  <label>Target amount (NPR)<input className="form-field amount-field" type="number" min="1" placeholder="50000" value={target} onChange={e=>setTarget(e.target.value)} required/>
  </label>
  <label>Target date <span className="optional">(optional)</span>
  <input className="form-field" type="date" value={deadline} onChange={e=>setDeadline(e.target.value)}/>
  </label>
  <div className="modal-actions">
    <button type="button" className="secondary-button" onClick={close}>Cancel</button>
    <button className="primary-button">Create goal</button>
  </div>
</form>
</div>}
