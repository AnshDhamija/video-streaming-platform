import { useCallback, useEffect, useMemo, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import SitePage from './components/SitePage';
import { SearchProvider } from './context/SearchContext';

// These routes preserve the original page addresses while React owns navigation.
const pageFiles = {
  '/': 'index.html', '/index.html': 'index.html', '/movies.html': 'movies.html',
  '/series.html': 'series.html', '/anime.html': 'anime.html', '/mylist.html': 'mylist.html',
  '/login.html': 'login.html', '/signup.html': 'signup.html',
  '/settings.html': 'settings.html', '/feedback.html': 'feedback.html'
};

function SiteRoutes() {
  const location = useLocation();
  const file = pageFiles[location.pathname];
  // The ref lets the keyboard shortcut focus the controlled search component.
  const searchInput = useRef(null);
  const title = useMemo(() => file?.replace('.html', '') || 'not found', [file]);
  const focusSearch = useCallback(() => searchInput.current?.focus(), []);

  useEffect(() => {
    // Initialize the same guest session and saved theme used by the original site.
    try {
      const user = JSON.parse(localStorage.getItem('eclipsa_user') || 'null');
      if (!user?.loggedIn) localStorage.setItem('eclipsa_user', JSON.stringify({
        name: 'Guest Explorer', email: 'guest@eclipsa.stream', initial: 'G', loggedIn: true, isGuest: true
      }));
    } catch (error) { console.error('Session initialization failed', error); }
    document.body.classList.toggle('light-theme', localStorage.getItem('eclipsa-theme') === 'light');
  }, [location.pathname]);

  useEffect(() => {
    const onShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault(); focusSearch();
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [focusSearch]);

  if (!file) return <Navigate to="/404" replace />;
  return <main aria-label={`${title} page`}><SitePage key={file} file={file} inputRef={searchInput} /></main>;
}

function NotFound() {
  return <main className="react-error"><h1>404 — Page not found</h1><p>That Eclipsa page does not exist.</p><a href="/index.html">Return to Eclipsa</a></main>;
}

export default function App() {
  return <SearchProvider><BrowserRouter><Routes>
    <Route path="/404" element={<NotFound />} />
    <Route path="*" element={<SiteRoutes />} />
  </Routes></BrowserRouter></SearchProvider>;
}
