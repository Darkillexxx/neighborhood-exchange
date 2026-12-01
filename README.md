# Neighborhood Exchange

Your local market place: furniture and household items, exchanged between neighbors.
Mobile web app built with React + Vite.

## Run locally

```bash
npm install
npm run dev -- --host
```

Open the **Local** link on your computer, or the **Network** link on a phone in the same Wi-Fi.

## Checks

```bash
npm test         # unit tests (vitest)
npm run lint
npm run build
```

## Live version

Every push to `main` is built and published to GitHub Pages automatically
(see `.github/workflows/deploy.yml`):
https://darkillexxx.github.io/neighborhood-exchange/

To check the production build locally:

```bash
npm run build
npm run preview
```

## Project structure

```
public/items/         photos of the previous mock items (unused since #7, see the PR)
src/
  main.jsx            app entry, router
  App.jsx             routes + bottom navigation
  index.css           design tokens (colors, fonts, radius, spacing) and global styles
  data/               mock data and pure logic, each with a vitest test:
    items.js          listings, filtering and sorting
    categories.js     the 12 categories, sub-filters and quick filters
    sellers.js        neighbours who sell
    user.js           the current user (Mia, Neukölln)
    format.js         price, distance, walking time, condition
    settings.js       what the user can change in Settings (stored in localStorage)
    listing.js        rules of the Sell flow; postedItems.js stores the user's listings
    saved.js          saved items and their badges
    notifications.js  the "Updates" feed and its read state
    handovers.js      pickups, handed-over listings, ratings and the story texts
    calendar.js       the move-in calendar
    map.js            radius and positions on the Nearby map
    search.js         search, recent searches and the "no results" texts
    reservations.js   what the user reserved, applied on top of the listings
    sale.js           the seller page: moving-out sale, "Take all", "Follow"
    chats.js          conversations, pickup proposals and their times
    starterPack.js    the Starter Pack: answers, matching, pickups of a reserved pack
    rooms.js          the room-by-room guide: rooms, things and hotspots
    van.js            transport options and the route of the pickup day
  assets/illustrations/  item, category and room illustrations exported from Figma (WebP)
  assets/halftone-floorplan.svg  the floor plan of the guide's intro, coloured through a CSS mask
  components/         reusable UI pieces (BottomNav, ItemCard, DuskHero, NoResults, ...)
  pages/              one file per screen (Home, Nearby, Sell, Chats, You, Settings, ...);
                      the Starter Pack flow is Starter*.jsx, the room guide Guide*.jsx
  useSaved.js, useSettings.js, useStarterPlan.js   hooks over the stores in data/
  useBack.js          "Back" for a screen that can be opened directly: one step back, or a fallback page
```

## Branches

- `main`: stable, only updated through pull requests from `dev`
- `dev`: integration branch
- `<issue-number>-<short-name>`: one branch per issue, merged into `dev` through a pull request

The working rules for developers and AI assistants are in `CLAUDE.md`.
