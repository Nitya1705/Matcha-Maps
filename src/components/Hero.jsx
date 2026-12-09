const photos = [
  {
    className: 'hero-photo-one',
    src: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=500&q=80',
    alt: 'Coffee for a slow morning',
    caption: 'coffee first ☕',
  },
  {
    className: 'hero-photo-two',
    src: 'https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=500&q=80',
    alt: 'A day out with friends',
    caption: "the girls' day ♡",
  },
  {
    className: 'hero-photo-three',
    src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=500&q=80',
    alt: 'A pretty café moment',
    caption: 'little treat ✳',
  },
];

export default function Hero({ query, onQueryChange }) {
  return (
    <header className="hero-section" id="home">
      <div className="hero-content">
        <span className="hero-badge">YOUR LITTLE GUIDE TO THE GOOD LIFE</span>

        <h1>
          Your city.
          <br />
          Your <em>era.</em>
        </h1>

        <p>Cute little places, coffee dates and corners of the city that just get you.</p>

        <div className="search-bar-container">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Where are we romanticising life today?"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            aria-label="Search places"
          />
          {query && (
            <button
              className="clear-search"
              onClick={() => onQueryChange('')}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="hero-note">a little treat for your location-sharing era ♡</div>
      </div>

      <div className="hero-photo-strip">
        {photos.map((photo) => (
          <div key={photo.className} className={`hero-photo ${photo.className}`}>
            <img src={photo.src} alt={photo.alt} />
            <span>{photo.caption}</span>
          </div>
        ))}
      </div>

      <div className="hero-stamp" aria-hidden="true">
        <span>GOOD</span>
        <span>PLACES</span>
        <span>ONLY ✳</span>
      </div>
    </header>
  );
}
