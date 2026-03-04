import React, { useState } from 'react';
import SortingVisualizer from './components/SortingVisualizer';
import './index.css';

function App() {
  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>🎯 Web-Based Sorting Algorithm Visualizer</h1>
          <p>Compare and analyze sorting algorithms in real-time</p>
        </header>
        <SortingVisualizer />
      </div>
    </div>
  );
}

export default App;