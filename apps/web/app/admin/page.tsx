import { AdminDashboard } from "../../components/admin-dashboard";

export const metadata = { title: "Founder support · Astrogeek" };

export default function AdminPage() {
  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="Astrogeek home">
          <span aria-hidden="true">A°</span>
          Astrogeek
        </a>
        <span className="alpha-badge">Restricted</span>
      </header>
      <AdminDashboard />
    </main>
  );
}
