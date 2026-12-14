# Eclipsa React

This project uses React, React Router, and Vite. Run `npm install` once, then `npm run dev` from the project folder.

## Folder guide

```text
FEE_PROJ/
├── public/
│   └── site/
│       ├── assets/       # Artwork grouped by images, movies, series, and anime
│       ├── pages/        # Page content loaded by the React page component
│       ├── scripts/      # Page behavior, grouped in one place
│       └── styles/       # Existing visual styles
├── src/
│   ├── components/       # Navigation, search input, and page components
│   ├── context/          # Shared React state
│   ├── App.jsx           # Routes and application shell
│   ├── index.css         # Shared style entry point
│   └── main.jsx          # React root
├── index.html            # Vite entry document
├── package.json          # Commands and dependencies
└── vite.config.js        # React plugin and Vite configuration
```

## React concepts

- **Components and props:** `App`, `SitePage`, `NavBar`, and `FocusInput` divide the UI into reusable pieces.
- **Context and state:** `SearchContext` shares controlled search text with the search input.
- **Effects and refs:** route loading, controller setup, keyboard shortcuts, and input focus use hooks.
- **Memoization:** `useMemo` and `useCallback` keep route values and handlers stable.
- **Routing:** React Router maps the existing page URLs and displays a 404 page for unknown paths.

`public/site` is grouped by purpose. The original page and controller files remain there so the existing visual design and interactions continue to work alongside the React shell.
