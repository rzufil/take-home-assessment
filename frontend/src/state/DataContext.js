import React, { createContext, useContext, useState } from 'react';
import { apiFetch } from '../utils/api';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);

  const fetchItems = async (params = {}, signal) => {
    const searchParams = new URLSearchParams({
      page: params.page || 1,
      limit: params.limit || 10,
      ...(params.q ? { q: params.q } : {})
    });

    const res = await apiFetch(`/api/items?${searchParams}`, { signal });
    if (!res.ok) throw new Error('Failed to fetch items');
    return res.json();
  };

  return (
    <DataContext.Provider value={{ items, setItems, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);