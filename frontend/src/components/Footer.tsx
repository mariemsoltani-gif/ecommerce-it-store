/** Pied de page simple. */
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <span>© {new Date().getFullYear()} Octet — Matériel informatique</span>
        <span>Paiement sécurisé par Stripe (mode test)</span>
      </div>
    </footer>
  );
}
