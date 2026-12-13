import { createPortal } from 'react-dom';
import { useSearch } from '../context/SearchContext';

// Controlled input that mounts into the source page's existing search pill.
export default function FocusInput({ target, inputRef, placeholder }) {
  const { search, setSearch } = useSearch();
  if (!target) return null;
  return createPortal(
    <input id="searchInput" ref={inputRef} type="text" placeholder={placeholder}
      autoComplete="off" value={search} onChange={(event) => setSearch(event.target.value)} />,
    target
  );
}
