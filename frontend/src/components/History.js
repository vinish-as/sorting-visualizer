import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiTrash2 } from 'react-icons/fi';

const API_URL = 'http://localhost:5000/api';

const History = ({ refreshTrigger }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, [refreshTrigger]);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_URL}/history`);
      setHistory(response.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    if (window.confirm('Are you sure you want to clear all history? This action cannot be undone.')) {
      try {
        setClearing(true);
        await axios.delete(`${API_URL}/history`);
        setHistory([]);
        // Show success message (you can add a toast notification here)
        alert('History cleared successfully!');
      } catch (error) {
        console.error('Error clearing history:', error);
        alert('Error clearing history. Please try again.');
      } finally {
        setClearing(false);
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  if (loading) return <div className="loading">Loading history...</div>;

  return (
    <div className="history-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ margin: 0 }}>📜 Recent Sorting History</h3>
        {history.length > 0 && (
          <button 
            onClick={clearHistory}
            disabled={clearing}
            style={{
              background: '#ef4444',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: clearing ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.9rem',
              fontWeight: '600',
              transition: 'all 0.3s ease',
              opacity: clearing ? 0.7 : 1
            }}
            onMouseEnter={(e) => e.target.style.background = '#dc2626'}
            onMouseLeave={(e) => e.target.style.background = '#ef4444'}
          >
            <FiTrash2 size={18} />
            {clearing ? 'Clearing...' : 'Clear All History'}
          </button>
        )}
      </div>
      
      {history.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '40px', 
          background: '#f8f9fa', 
          borderRadius: '10px',
          color: '#666'
        }}>
          <p style={{ fontSize: '1.1rem' }}>No history available</p>
          <p style={{ fontSize: '0.9rem', marginTop: '10px' }}>Run some sorting algorithms to see history here!</p>
        </div>
      ) : (
        <div className="history-grid">
          {history.map((item) => (
            <div key={item._id} className="history-card">
              <h4>{item.algorithm}</h4>
              <p>📊 Size: {item.inputSize} elements</p>
              <p>⚡ Time: {item.metrics.timeMs.toFixed(2)} ms</p>
              <p>🔄 Comparisons: {item.metrics.comparisons}</p>
              <p>💫 Swaps: {item.metrics.swaps}</p>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginTop: '10px'
              }}>
                <p style={{ fontSize: '0.8rem', color: '#999', margin: 0 }}>
                  {formatDate(item.createdAt)}
                </p>
                <div style={{
                  display: 'flex',
                  gap: '5px'
                }}>
                  {item.inputArray && (
                    <span style={{
                      background: '#e5e7eb',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '0.7rem',
                      color: '#666'
                    }}>
                      {item.inputArray.slice(0, 3).join(', ')}
                      {item.inputArray.length > 3 && '...'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;