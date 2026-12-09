# Matcha Maps ✳

A little guide to cute cafés, study spots and green escapes in Kanpur.
React 19 + Vite + react-leaflet.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run lint
```

## Project structure

```
src/
  data/places.js          places, categories, vibes, map defaults  <- edit content here
  components/             Navbar, Hero, VibeGrid, ExploreSection, PlaceCard, MapSection, Footer
  hooks/
    useSavedPlaces.js     saved hearts, persisted in localStorage
    useGeolocation.js     "near me" (only asks for location on a user click)
  utils/
    filters.js            search / category / saved filtering + sorting
    distance.js           haversine distance + "700 m away" formatting
    maps.js               Google Maps directions URL
    scroll.js             reduced-motion-aware scrolling + focusing a card
  App.jsx                 state + wiring only
```

## Adding a place

Add an object to `src/data/places.js`. `coords` is `[lat, lng]`; use `rating: null`
for places that aren't rated yet (they show a "New" badge).
Use a unique `image` for each place.

## Next up

A place detail drawer, richer data (hours, price, wifi/outlets), verified coordinates and
photos, image optimisation, merging the overlapping rules in `App.css`, and a production tile
provider (OpenStreetMap's public tiles are for demos only).
