import { createContext, useContext, useMemo, useState } from 'react';

// Shared search state is kept in context so the search box and shortcut use the same value.
const SearchContext = createContext(null);

export function SearchProvider({ children }) {
  const [search, setSearch] = useState('');
  const value = useMemo(() => ({ search, setSearch }), [search]);
  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
}

export function useSearch() {
  const value = useContext(SearchContext);
  if (!value) throw new Error('useSearch must be used inside SearchProvider');
  return value;
}
