export default function Navbar({ savedCount, savedOnly, onToggleSaved }) {
  return (
    <nav className="navbar">
      <a className="nav-brand" href="#home">
        matcha maps <span aria-hidden="true">✳</span>
      </a>

      <div className="nav-links">
        <a href="#explore">The little guide</a>
        <a href="#map">Find us</a>
        <button
          className={`nav-save-btn ${savedOnly ? 'active' : ''}`}
          onClick={onToggleSaved}
          aria-pressed={savedOnly}
        >
          ♡ Saved ({savedCount})
        </button>
      </div>
    </nav>
  );
}
