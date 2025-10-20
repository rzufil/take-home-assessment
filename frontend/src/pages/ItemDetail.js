import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';

function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    apiFetch('/api/items/' + id)
      .then(res => (res.ok ? res.json() : Promise.reject(res)))
      .then(setItem)
      .catch(() => navigate('/'));
  }, [id, navigate]);

  if (!item) return <p style={styles.loading}>Loading...</p>;

  return (
    <div style={styles.container}>
      <button style={styles.button} onClick={() => navigate(-1)}>
        ← Back
      </button>

      <h2 style={styles.title}>{item.name}</h2>

      <p style={styles.field}>
        <strong>Category:</strong> {item.category}
      </p>

      <p style={styles.field}>
        <strong>Price:</strong> ${item.price}
      </p>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '640px',
    margin: '2rem auto',
    padding: '1rem',
    fontFamily: 'sans-serif',
    backgroundColor: 'white',
    border: '1px solid #ddd',
    borderRadius: '6px',
    boxSizing: 'border-box',
    boxShadow: 'none',
  },

  loading: {
    textAlign: 'center',
    fontSize: '16px',
    color: '#555',
    marginTop: '2rem',
    fontFamily: 'sans-serif',
  },

  title: {
    fontSize: '22px',
    fontWeight: '500',
    marginBottom: '1rem',
    color: '#333',
  },

  field: {
    fontSize: '16px',
    color: '#555',
    marginBottom: '0.75rem',
  },

  button: {
    marginBottom: '1rem',
    padding: '8px 16px',
    fontSize: '14px',
    fontWeight: 500,
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
};

export default ItemDetail;
