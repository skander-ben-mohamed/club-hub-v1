import { Link } from 'react-router-dom'

export default function HomePage() {
  return (
    <section>
      <h1>Bienvenue sur Club Hub</h1>
      <p>Découvre les événements du club, inscris-toi et donne ton avis.</p>
      <Link to="/events">Voir les événements</Link>
    </section>
  )
}
