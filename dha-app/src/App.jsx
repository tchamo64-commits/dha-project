import { useState, useEffect } from 'react'
import { db } from './firebase'
import { doc, getDoc } from 'firebase/firestore'
import heroIllustration from './assets/hero.svg'
import './App.css'

function Card({ icon, title, desc, value }) {
  return (
    <article className="dha-card">
      <div className="dha-card-icon" aria-hidden="true">{icon}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
      {value && <div className="dha-card-badge">{value}</div>}
    </article>
  )
}

export default function App() {
  const [status, setStatus] = useState('checking')
  const [users, setUsers] = useState(0)

  useEffect(() => {
    async function check() {
      try {
        const d = await getDoc(doc(db, 'healthData', 'test'))
        setStatus(d.exists() ? 'connected' : 'connected')
        const u = await getDoc(doc(db, 'Users', 'count'))
        setUsers(u.exists() ? (u.data().count || 0) : 0)
      } catch (e) {
        setStatus('error')
      }
    }
    check()
  }, [])

  return (
    <div className="dha-root">
      <header className="dha-hero">
        <img src={heroIllustration} alt="Health illustration" className="dha-hero-img" />
        <h1>Daily Health Assistant</h1>
        <p className="dha-sub">Minor checkups, daily reminders, and quick vitals — all in one place.</p>
        <div className={`dha-badge ${status}`}>
          {status === 'checking' && 'Checking Firebase…'}
          {status === 'connected' && 'Firebase connected · Health data ready'}
          {status === 'error' && 'Firebase connection error'}
        </div>
      </header>

      <main className="dha-grid">
        <Card
          icon="♥"
          title="Vitals Check"
          desc="Log blood pressure, pulse, temperature and note changes over time."
          value={users ? `${users} records` : '—'}
        />
        <Card
          icon="✎"
          title="Symptom Logger"
          desc="Quick entries for headaches, fatigue, appetite, sleep quality, and mood."
        />
        <Card
          icon="⏰"
          title="Daily Reminder"
          desc="Scheduled nudges for medication, hydration, and quick breathing exercises."
          value="Today: 9:30 AM"
        />
      </main>

      <section className="dha-cta">
        <h2>Start your checkup</h2>
        <p>Choose a category above and save a quick entry to Firestore.</p>
        <a className="dha-btn" href="#">Open Health Dashboard</a>
      </section>

      <footer className="dha-footer">
        <small>DHA v1 · Daily Health Assistant · {new Date().toLocaleDateString('en-CM', { year: 'numeric', month: 'long', day: 'numeric' })}</small>
      </footer>
    </div>
  )
}
