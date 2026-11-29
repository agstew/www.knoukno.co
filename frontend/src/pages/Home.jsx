import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Home() {
  const { user } = useAuth();
  return (
    <section className="page home">
      <h1 className="home__title">Kno U Kno</h1>
      <p className="home__tagline">Know you know.</p>
      <p>Learn how to start a business from the basics to the finish: law, location, people, and hiring.</p>
      {!user && (
        <div className="home__actions">
          <Link className="btn btn--primary" to="/register">Register</Link>
          <Link className="btn btn--outline" to="/login">Login</Link>
        </div>
      )}
    </section>
  );
}
