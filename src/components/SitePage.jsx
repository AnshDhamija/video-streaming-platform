import { useEffect, useMemo, useRef, useState } from 'react';
import FocusInput from './FocusInput';
import NavBar from './NavBar';

// Maps the site's familiar URLs to their preserved content and page controllers.
const pageScripts = {
  'index.html': ['data.js', 'player.js', 'modal.js', 'app.js'],
  'movies.html': ['data.js', 'player.js', 'modal.js', 'catalog.js'],
  'series.html': ['data.js', 'player.js', 'modal.js', 'catalog.js'],
  'anime.html': ['data.js', 'player.js', 'modal.js', 'catalog.js'],
  'mylist.html': ['data.js', 'player.js', 'modal.js', 'mylist.js'],
  'login.html': ['auth.js'], 'signup.html': ['auth.js'],
  'settings.html': ['settings.js'], 'feedback.html': ['feedback.js']
};

// The source scripts use four old folder names. Keep that mapping in one place
// so every image uses the organized asset folders in public/site/assets.
function siteAssetUrl(value) {
  if (!value) return value;
  let path = value.trim();
  if (/^(data:|blob:|https?:)/i.test(path)) {
    try {
      const url = new URL(path, window.location.href);
      if (url.origin !== window.location.origin) return value;
      path = url.pathname;
    } catch { return value; }
  }
  if (path.startsWith('/site/assets/')) return value;
  path = path.replace(/^\/legacy\//i, '');
  path = path.replace(/^\.\//, '').replace(/^\//, '');
  try { path = decodeURIComponent(path); } catch { /* Keep the original path if malformed. */ }
  const match = path.match(/^(pictures|movies pictures|series pictures|anime pictures)\/(.+)$/i);
  if (!match) return value;
  const folder = {
    pictures: 'images', 'movies pictures': 'movies',
    'series pictures': 'series', 'anime pictures': 'anime'
  }[match[1].toLowerCase()];
  return `/site/assets/${folder}/${match[2].split('/').map((part) => encodeURIComponent(part)).join('/')}`;
}

function repairSiteAssets(root) {
  const fix = (element) => {
    ['src', 'poster'].forEach((attribute) => {
      const current = element.getAttribute(attribute);
      const corrected = siteAssetUrl(current);
      if (corrected && corrected !== current) element.setAttribute(attribute, corrected);
    });
    const style = element.getAttribute('style');
    if (style?.includes('url(')) {
      const corrected = style.replace(/url\((['"]?)([^'")]+)\1\)/g,
        (match, quote, path) => `url(${quote}${siteAssetUrl(path) || path}${quote})`);
      if (corrected !== style) element.setAttribute('style', corrected);
    }
  };
  const scan = (node) => {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.matches('img, source, video, [style]')) fix(node);
    node.querySelectorAll('img, source, video, [style]').forEach(fix);
  };

  scan(root);
  const observer = new MutationObserver((records) => records.forEach((record) => {
    if (record.type === 'attributes') scan(record.target);
    else record.addedNodes.forEach(scan);
  }));
  observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'poster', 'style'] });
  return () => observer.disconnect();
}

export default function SitePage({ file, inputRef }) {
  const [markup, setMarkup] = useState('');
  const [error, setError] = useState(false);
  const [searchTarget, setSearchTarget] = useState(null);
  const [navTarget, setNavTarget] = useState(null);
  const [navMarkup, setNavMarkup] = useState('');
  const [bodyClass, setBodyClass] = useState('');
  const pageNode = useRef(null);
  const scriptList = useMemo(() => pageScripts[file] || [], [file]);

  useEffect(() => {
    let active = true;
    setMarkup('');
    fetch(`/site/pages/${file}`)
      .then((response) => { if (!response.ok) throw new Error('Page unavailable'); return response.text(); })
      .then((html) => {
        const parsed = new DOMParser().parseFromString(html, 'text/html');
        setBodyClass(parsed.body.className);
        document.title = parsed.title || 'Eclipsa — Stream Cinema. Feel Everything.';

        // Extract the original navigation so React mounts it as its own component.
        const header = parsed.body.querySelector('header');
        const headerMarkup = header?.outerHTML || '';
        if (header) {
          const mount = parsed.createElement('span');
          mount.className = 'react-navbar-mount';
          header.replaceWith(mount);
        }
        const body = parsed.body.innerHTML
          .replace(/(src|poster)="(?!https?:|\/|data:)([^\"]+)"/g,
            (_match, attribute, path) => `${attribute}="${siteAssetUrl(path)}"`)
          .replace(/url\((['"]?)(?!https?:|\/|data:)([^'")]+)\1\)/g,
            (_match, quote, path) => `url(${quote}${siteAssetUrl(path)}${quote})`)
          .replace(/<input\b[^>]*\bid="searchInput"[^>]*>/i,
            '<span class="react-search-mount"></span>');
        if (active) {
          setError(false);
          setNavMarkup(headerMarkup);
          setMarkup(body);
        }
      })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [file]);

  useEffect(() => {
    document.body.className = bodyClass;
    document.body.classList.toggle('light-theme', localStorage.getItem('eclipsa-theme') === 'light');
  }, [bodyClass]);

  useEffect(() => {
    setSearchTarget(pageNode.current?.querySelector('.react-search-mount') || null);
    setNavTarget(pageNode.current?.querySelector('.react-navbar-mount') || null);
  }, [markup, navMarkup]);

  useEffect(() => {
    if (!markup || !pageNode.current) return undefined;
    // The detail modal and its recommendation cards are appended directly to
    // document.body by the legacy modal controller, outside pageNode.
    return repairSiteAssets(document.body);
  }, [markup]);

  useEffect(() => {
    // Bind the original event handlers only after React has mounted their targets.
    if (!markup || (markup.includes('react-search-mount') && !searchTarget) || (navMarkup && !navTarget)) return undefined;
    let loaded = 0;
    let readyEventSent = false;
    const dispatchReady = () => {
      loaded += 1;
      if (!readyEventSent && loaded === scriptList.length) {
        readyEventSent = true;
        // These legacy controllers initialize from DOMContentLoaded. Since React
        // loads them later, signal that the page markup is ready after they load.
        document.dispatchEvent(new Event('DOMContentLoaded', { bubbles: true }));
      }
    };
    const scripts = scriptList.map((name) => {
      const script = document.createElement('script');
      script.src = `/site/scripts/${name}`;
      script.async = false;
      script.onload = dispatchReady;
      script.onerror = dispatchReady;
      document.body.appendChild(script);
      return script;
    });
    return () => scripts.forEach((script) => script.remove());
  }, [markup, navMarkup, navTarget, searchTarget, scriptList]);

  if (error) return <main className="react-error"><h1>Page could not be loaded</h1><a href="/index.html">Return home</a></main>;
  const placeholder = file === 'index.html' ? 'Search movies, series...' : `Search ${file.replace('.html', '')}...`;
  return <>
    <div className="legacy-page" ref={pageNode} dangerouslySetInnerHTML={{ __html: markup }} />
    {navTarget && <NavBar markup={navMarkup} target={navTarget} />}
    <FocusInput target={searchTarget} inputRef={inputRef} placeholder={placeholder} />
  </>;
}
