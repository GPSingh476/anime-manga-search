# Anime & Manga Search Explorer

A React app for searching anime and manga titles with the Jikan API. Users can browse top anime on first load, filter results, open detailed modal views, and save favorites to a local watchlist.

## Features

- Search anime and manga by title
- Filter by category, type, and minimum score
- Browse top-rated anime on initial load
- View posters, ratings, genres, status, and synopsis
- Save favorites to a watchlist with `localStorage`
- Open MyAnimeList pages from the details modal

## Tech Stack

- React 19
- Vite 7
- Tailwind CSS 4
- Jikan REST API

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Build for production:

```bash
npm run build
```

4. Preview the production build:

```bash
npm run preview
```

## How It Works

- The app loads top-rated anime when the page first opens.
- Searches are sent to the Jikan API using the selected category and filters.
- Clicking a result opens a modal with expanded details.
- Favorites are stored in the browser under `anime-watchlist`.

## API Notes

- This project uses the public Jikan API: `https://api.jikan.moe/v4`
- No API key is required
- Because the API is public, temporary rate limits or slower responses can happen

## Project Structure

```text
src/
  App.jsx
  App.css
  index.css
  main.jsx
```

## Scripts

- `npm run dev` - start the Vite dev server
- `npm run build` - create a production build
- `npm run preview` - preview the production build
- `npm run lint` - run ESLint
