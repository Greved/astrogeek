import { AlphaJourney } from "../components/alpha-journey";
import { messages } from "../lib/messages";

export default function HomePage() {
  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Astrogeek home">
          <span aria-hidden="true">A°</span>
          {messages.brand}
        </a>
        <span className="alpha-badge">Invited alpha</span>
      </header>
      <section className="intro" id="top" aria-labelledby="page-title">
        <div>
          <p className="context-label">A personal astrology companion for adults</p>
          <h1 id="page-title">{messages.headline}</h1>
        </div>
        <p>{messages.subhead}</p>
      </section>
      <AlphaJourney />
      <footer>
        <p>For entertainment and self-reflection. Not professional advice or a prediction.</p>
        <nav aria-label="Legal">
          <a href="#privacy">Privacy</a>
          <a href="#method">Method</a>
        </nav>
      </footer>
    </main>
  );
}
