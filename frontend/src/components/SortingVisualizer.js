import React, { useState } from 'react';
import axios from 'axios';
import PerformanceChart from './PerformanceChart';
import History from './History';

const API_URL = 'http://localhost:5000/api';

const SortingVisualizer = () => {
  const [algorithm, setAlgorithm] = useState('Quick Sort');
  const [inputArray, setInputArray] = useState('');
  const [inputSize, setInputSize] = useState(10);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [historyRefresh, setHistoryRefresh] = useState(0);

  const algorithms = [
    'A1',
    'Bubble Sort',
    'Selection Sort',
    'Merge Sort',
    'Quick Sort'
  ];

  const generateRandomArray = () => {
    const arr = [];
    for (let i = 0; i < inputSize; i++) {
      arr.push(Math.floor(Math.random() * 100) + 1);
    }
    setInputArray(arr.join(', '));
  };

  const handleSort = async () => {
    try {
      setLoading(true);
      setError('');
      
      const array = inputArray.split(',').map(num => parseInt(num.trim()));
      
      if (array.some(isNaN)) {
        throw new Error('Please enter valid numbers');
      }

      const response = await axios.post(`${API_URL}/sort`, {
        algorithm,
        array,
        inputSize: array.length
      });

      setResult(response.data);
      // Trigger history refresh
      setHistoryRefresh(prev => prev + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderArrayBars = (array, isOriginal = true) => {
    if (!array) return null;
    const maxValue = Math.max(...array);
    
    return (
      <div className="array-bars">
        {array.map((value, index) => (
          <div key={index} className="bar-container" style={{ flex: 1, textAlign: 'center' }}>
            <div 
              className="bar" 
              style={{ 
                height: `${(value / maxValue) * 250}px`,
                background: isOriginal ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'linear-gradient(135deg, #34d399 0%, #059669 100%)'
              }}
            />
            <div className="bar-label">{value}</div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <div className="controls">
        <div className="control-group">
          <div className="control-item">
            <label>Algorithm</label>
            <select 
              value={algorithm} 
              onChange={(e) => setAlgorithm(e.target.value)}
            >
              {algorithms.map(algo => (
                <option key={algo} value={algo}>{algo}</option>
              ))}
            </select>
          </div>
          
          <div className="control-item">
            <label>Input Size</label>
            <input 
              type="number" 
              min="2" 
              max="20" 
              value={inputSize}
              onChange={(e) => setInputSize(parseInt(e.target.value))}
            />
          </div>
          
          <div className="control-item array-input">
            <label>Input Array (comma-separated)</label>
            <input 
              type="text" 
              value={inputArray}
              onChange={(e) => setInputArray(e.target.value)}
              placeholder="e.g., 64, 34, 25, 12, 22, 11, 90"
            />
          </div>
        </div>
        
        <div className="buttons">
          <button className="btn btn-secondary" onClick={generateRandomArray}>
            🎲 Generate Random
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleSort}
            disabled={loading}
          >
            {loading ? '⏳ Sorting...' : '🔍 Sort & Analyze'}
          </button>
        </div>
      </div>

      {error && <div className="error">❌ {error}</div>}

      {result && (
        <>
          <div className="visualization">
            <div className="array-visualization">
              <h3>📊 Sorted Array Visualization</h3>
              {renderArrayBars(result.sortedArray, false)}
            </div>
            
            <div className="metrics-visualization">
              <h3>📈 Performance Metrics</h3>
              <div className="metrics-grid">
                <div className="metric-card">
                  <h4>⏱️ Time</h4>
                  <span className="value">{result.metrics.timeMs}</span>
                  <span className="unit">ms</span>
                </div>
                <div className="metric-card">
                  <h4>🔄 Comparisons</h4>
                  <span className="value">{result.metrics.comparisons}</span>
                </div>
                <div className="metric-card">
                  <h4>💫 Swaps</h4>
                  <span className="value">{result.metrics.swaps}</span>
                </div>
              </div>
              
              <div className="sorted-array">
                <h4>✅ Sorted Array</h4>
                <div className="array-values">
                  {result.sortedArray.map((value, index) => (
                    <span key={index} className="array-value">{value}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          <PerformanceChart currentResult={result} />
        </>
      )}

      <History refreshTrigger={historyRefresh} />
    </div>
  );
};

export default SortingVisualizer;