import { vibes } from '../data/places';

export default function VibeGrid({ onPickVibe }) {
  return (
    <section className="vibe-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">WHAT'S THE PLAN, BABE?</span>
          <h2>Pick your vibe.</h2>
        </div>
        <span className="results-count">your mood, your rules ♡</span>
      </div>

      <div className="vibe-grid">
        {vibes.map((vibe) => (
          <button key={vibe.name} className="vibe-card" onClick={() => onPickVibe(vibe)}>
            <span className="vibe-emoji">{vibe.icon}</span>
            <span className="vibe-name">{vibe.name}</span>
            <span className="vibe-caption">{vibe.caption}</span>
            <span className="vibe-arrow">↗</span>
          </button>
        ))}
      </div>
    </section>
  );
}
