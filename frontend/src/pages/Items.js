import React, { useEffect, useState, useCallback } from 'react';
import { useData } from '../state/DataContext';
import { Link, useSearchParams } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import { SearchInput } from '../components/SearchInput';
import { FixedSizeList as List } from 'react-window';

function Items() {
  const { items = [], setItems, fetchItems } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);

  const page = parseInt(searchParams.get('page') || '1');
  const q = searchParams.get('q') || '';

  useEffect(() => {
    // Avoiding memory leaks with AbortController. Making sure we don't update state after unmount.
    const controller = new AbortController();
    setLoading(true);

    fetchItems({ page, q }, controller.signal)
      .then(data => {
        if (data) {
          setItems(data.items);
          setPagination(data.pagination);
        }
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          console.error(err);
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [page, q]);

  const updateSearchParams = useCallback((value) => {
    setSearchParams({ q: value, page: '1' });
  }, [setSearchParams]);

  const debouncedSearch = useDebounce(updateSearchParams, 300);

  const handleSearch = useCallback((value) => {
    debouncedSearch(value);
  }, [debouncedSearch]);

  const handlePageChange = (newPage) => {
    setSearchParams({ q, page: String(newPage) });
  };

  // Implementing row rendering for react-window (virtualized list)
  const renderRow = ({ index, style }) => {
    const item = items[index];
    if (!item) return <div style={style}>Loading...</div>;

    return (
      <div
        key={item.id}
        style={{
          ...style,
          ...styles.listItem,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = styles.listItemHover.backgroundColor;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = styles.listItem.backgroundColor;
        }}
      >
        <Link to={`/items/${item.id}`} style={styles.link}>
          {item.name}
        </Link>
      </div>
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.searchWrapper}>
        <SearchInput
          initialValue={q}
          onSearch={handleSearch}
        />
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          {items.length === 0 ? (
            <p>No items found.</p>
          ) : (
            <div style={styles.listWrapper}>
              <List
                height={400}
                itemCount={items.length}
                itemSize={60}
                width="100%"
              >
                {renderRow}
              </List>
            </div>
          )}

          <div style={styles.pagination}>
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1}
              style={{
                ...styles.button,
                ...(page <= 1 && styles.buttonDisabled),
              }}
            >
              ← Previous
            </button>

            <span style={styles.pageInfo}>
              Page {page} of {pagination.pages ?? '...'}
            </span>

            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= pagination.pages}
              style={{
                ...styles.button,
                ...(page >= pagination.pages && styles.buttonDisabled),
              }}
            >
              Next →
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '640px',
    margin: '2rem auto',
    padding: '1rem',
    fontFamily: 'sans-serif',
  },

  searchWrapper: {
    marginBottom: '1rem',
  },

  listWrapper: {
    border: '1px solid #ddd',
    borderRadius: '6px',
    overflow: 'hidden',
  },

  listItem: {
    padding: '14px 20px',
    borderBottom: '1px solid #eee',
    backgroundColor: 'white',
    transition: 'background-color 0.2s',
    display: 'flex',
    alignItems: 'center',
    boxSizing: 'border-box',
    width: '100%',
  },

  listItemHover: {
    backgroundColor: '#f6f6f6',
  },

  link: {
    textDecoration: 'none',
    color: '#333',
    fontSize: '16px',
    fontWeight: 500,
  },

  pagination: {
    marginTop: '1.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
  },

  button: {
    padding: '8px 16px',
    fontSize: '14px',
    fontWeight: 500,
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },

  buttonDisabled: {
    backgroundColor: '#cccccc',
    cursor: 'not-allowed',
  },

  pageInfo: {
    fontSize: '14px',
    color: '#555',
  },
};

export default Items;