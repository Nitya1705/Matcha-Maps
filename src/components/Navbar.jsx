import { useEffect, useState } from 'react';

export default function Navbar({
  savedCount,
  collectionsCount,
  savedOnly,
  onToggleSaved,
  onOpenCollections,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <nav className="navbar" aria-label="Primary navigation">
      <a className="nav-brand" href="#home" onClick={() => setMenuOpen(false)}>
        matcha maps <span aria-hidden="true">✳</span>
      </a>

      <div className="nav-links">
        <a href="#explore">The little guide</a>
        <a href="#map">Find us</a>
        <button
          type="button"
          className="nav-boards-btn"
          onClick={() => {
            setMenuOpen(false);
            onOpenCollections();
          }}
        >
          Boards ({collectionsCount})
        </button>
        <button
          type="button"
          className={`nav-save-btn ${savedOnly ? 'active' : ''}`}
          onClick={() => {
            setMenuOpen(false);
            onToggleSaved();
          }}
          aria-pressed={savedOnly}
        >
          {savedOnly ? '♥' : '♡'} Saved ({savedCount})
        </button>

        <button
          type="button"
          className="nav-menu-btn"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-nav-menu" className="mobile-nav-menu">
          <a href="#explore" onClick={() => setMenuOpen(false)}>
            The little guide
          </a>
          <a href="#map" onClick={() => setMenuOpen(false)}>
            Find us
          </a>
          <button
            type="button"
            className="mobile-nav-action"
            onClick={() => {
              setMenuOpen(false);
              onOpenCollections();
            }}
          >
            Collections & Boards ({collectionsCount})
          </button>
        </div>
      )}
    </nav>
  );
}
