import { createPortal } from 'react-dom';

// Page-specific navigation is preserved as one reusable component because each
// source page has its own links, active tab, and account controls.
export default function NavBar({ markup, target }) {
  if (!target) return null;
  return createPortal(<div className="react-navbar-slot" dangerouslySetInnerHTML={{ __html: markup }} />, target);
}
