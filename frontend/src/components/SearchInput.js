import React, { useState, useEffect } from 'react';

export const SearchInput = React.memo(({ initialValue = '', onSearch }) => {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setValue(newValue);
    onSearch(newValue);
  };

  const clearInput = () => {
    setValue('');
    onSearch('');
  };

  return (
    <div style={styles.wrapper}>
      <svg
        style={styles.icon}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#999"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>

      <input
        type="search"
        class="search-input"
        value={value}
        onChange={handleChange}
        placeholder="Search items..."
        style={styles.input}
      />

      {value && (
        <button
          onClick={clearInput}
          aria-label="Clear search"
          style={styles.clearButton}
          type="button"
        >
          &times;
        </button>
      )}
    </div>
  );
});

const styles = {
  wrapper: {
    position: 'relative',
    width: '100%',
    maxWidth: 400,
    marginBottom: 20,
  },
  icon: {
    position: 'absolute',
    top: '50%',
    left: 12,
    transform: 'translateY(-50%)',
    pointerEvents: 'none',
    width: 20,
    height: 20,
  },
  input: {
    width: '100%',
    padding: '10px 40px 10px 40px',
    fontSize: 16,
    borderRadius: 25,
    border: '1.5px solid #ccc',
    outline: 'none',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    boxSizing: 'border-box',
  },
  clearButton: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'transparent',
    border: 'none',
    color: '#999',
    fontSize: 20,
    cursor: 'pointer',
    lineHeight: 1,
    padding: 0,
  },
};
