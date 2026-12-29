"use client";
import { Plus, Target, Trash2, PiggyBank } from "lucide-react";
import { money, StatCard, EmptyState } from "@/components/ui";
import { useFinance } from "@/components/app-shell";
export default function SavingsPage() {
const { goals, setModal, contributeToGoal, goalSaved, deleteGoal, t } = useFinance();
return <>
<section className="page-surface">
  <div className="page-intro">
    <div>
      <h2>Make room for what matters.</h2>
      <p>Turn your plans into savings milestones.</p>
    </div>
    <button className="primary-button" onClick={()=>setModal("goal")}>
      <Plus size={17}/> New savings goal</button>
    </div>
    <div className="stat-grid savings-summary">
      <StatCard label="Total contributions" value={t.saved} icon={<PiggyBank/>} tone="purple" note="All time"/>
      <div className="surface mini-stat">
        <span>Active goals</span>
        <strong>
          {goals.length}</strong>
          <small>Keep building momentum</small>
        </div>
      </div>
      <div className="goal-grid">
        {goals.map((g,i)=>
        <div className="surface goal-card" key={g.id}>
          <div className="goal-top">
            <div className={`goal-icon goal-${i%4}`}>
              <Target/>
            </div>
            <button className="more-button" aria-label={`Delete ${g.name}`} onClick={()=>deleteGoal(g)}>
              <Trash2 size={16}/>
            </button>
          </div>
          <h3>
            {g.name}</h3>
            <p>
              {g.deadline?`Target date · ${g.deadline}`:"No target date"}</p>
              <div className="goal-amount">
                <strong>
                  {money(goalSaved(g.name))}</strong>
                  <span>of {money(g.target)}</span>
                </div>
                <div className="big-progress">
                  <div style={{width:`${Math.min(100,goalSaved(g.name)/Math.max(1,g.target)*100)}%`}}/>
                </div>
                <div className="goal-bottom">
                  <span>
                    {Math.round(goalSaved(g.name)/Math.max(1,g.target)*100)}% completed</span>
                    <button onClick={()=>contributeToGoal(g)}>Add money</button>
                  </div>
                </div>)}{!goals.length&&<div className="surface goal-empty">
                <EmptyState icon={<Target/>} title="Your next goal starts here" text="Create a savings goal for something you’re working towards."/>
                <button className="secondary-button" onClick={()=>setModal("goal")}>
                  <Plus size={16}/> Create a goal</button>
                </div>}</div>
              </section>
              </>;
              }
