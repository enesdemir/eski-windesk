import React from 'react';
import { Button } from 'primereact/button';

const ListItem = ({ name, onDelete }) => (
  <div style={styles.card}>
    <div style={styles.content}>
      <span style={styles.name}>{name}</span>
      <Button icon="pi pi-times" rounded text severity="danger" aria-label="Cancel" onClick={onDelete} style={{opacity:0.7}}/>
    </div>
  </div>
);

const styles = {
  card: {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '10px',
    marginBottom: '10px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    backgroundColor: '#f9f9f9',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
  },
  content: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    padding: '0 0 0 5px',
  },
  name: {
    fontSize: '16px',
    fontWeight: '500',
  },
  deleteButton: {
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    color: 'red',
    fontSize: '18px',
  },
  cardHover: {
    transform: 'scale(1.02)',
    boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
  },
};

export default ListItem;
