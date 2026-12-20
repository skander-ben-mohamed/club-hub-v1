import { useState } from 'react'
import AdminEvents from '../components/admin/AdminEvents.jsx'
import AdminWorkshops from '../components/admin/AdminWorkshops.jsx'
import AdminMembers from '../components/admin/AdminMembers.jsx'
import './AdminPage.css'

const TABS = [
  { id: 'events', label: 'Événements' },
  { id: 'workshops', label: 'Ateliers' },
  { id: 'members', label: 'Membres' },
]

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('events')

  return (
    <section>
      <h1>Administration</h1>

      <div className="admin-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={activeTab === tab.id ? 'admin-tabs__button admin-tabs__button--active' : 'admin-tabs__button'}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Affichage conditionnel : un seul onglet est monté à la fois */}
      {activeTab === 'events' && <AdminEvents />}
      {activeTab === 'workshops' && <AdminWorkshops />}
      {activeTab === 'members' && <AdminMembers />}
    </section>
  )
}
