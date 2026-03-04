import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import SortingResult from './models/SortingResult.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sorting-visualizer')
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.log('❌ MongoDB connection error:', err));

// Sorting Algorithms Implementation
class SortingAlgorithms {
  // Custom Algorithm A1 (O(n²)) - Exact algorithm as specified
  static algorithmA1(arr) {
    const array = [...arr];
    let comparisons = 0;
    let swaps = 0;
    const startTime = performance.now();

    for (let i = 0; i < array.length - 1; i++) {
      for (let j = 0; j < array.length - 1; j++) {
        comparisons++;
        if (array[i] < array[j]) {
          [array[i], array[j]] = [array[j], array[i]];
          swaps++;
        }
      }
    }

    const endTime = performance.now();
    return {
      sortedArray: array,
      timeMs: endTime - startTime,
      comparisons,
      swaps
    };
  }

  // Bubble Sort
  static bubbleSort(arr) {
    const array = [...arr];
    let comparisons = 0;
    let swaps = 0;
    const startTime = performance.now();

    for (let i = 0; i < array.length - 1; i++) {
      for (let j = 0; j < array.length - i - 1; j++) {
        comparisons++;
        if (array[j] > array[j + 1]) {
          [array[j], array[j + 1]] = [array[j + 1], array[j]];
          swaps++;
        }
      }
    }

    const endTime = performance.now();
    return {
      sortedArray: array,
      timeMs: endTime - startTime,
      comparisons,
      swaps
    };
  }

  // Selection Sort
  static selectionSort(arr) {
    const array = [...arr];
    let comparisons = 0;
    let swaps = 0;
    const startTime = performance.now();

    for (let i = 0; i < array.length - 1; i++) {
      let minIdx = i;
      for (let j = i + 1; j < array.length; j++) {
        comparisons++;
        if (array[j] < array[minIdx]) {
          minIdx = j;
        }
      }
      if (minIdx !== i) {
        [array[i], array[minIdx]] = [array[minIdx], array[i]];
        swaps++;
      }
    }

    const endTime = performance.now();
    return {
      sortedArray: array,
      timeMs: endTime - startTime,
      comparisons,
      swaps
    };
  }

  // Merge Sort
  static mergeSort(arr) {
    const array = [...arr];
    let comparisons = 0;
    let swaps = 0;
    const startTime = performance.now();

    function merge(left, right) {
      const result = [];
      let i = 0, j = 0;

      while (i < left.length && j < right.length) {
        comparisons++;
        if (left[i] <= right[j]) {
          result.push(left[i++]);
        } else {
          result.push(right[j++]);
          swaps++;
        }
      }

      return result.concat(left.slice(i)).concat(right.slice(j));
    }

    function sort(items) {
      if (items.length <= 1) return items;
      
      const mid = Math.floor(items.length / 2);
      const left = sort(items.slice(0, mid));
      const right = sort(items.slice(mid));
      
      return merge(left, right);
    }

    const sortedArray = sort(array);
    const endTime = performance.now();

    return {
      sortedArray,
      timeMs: endTime - startTime,
      comparisons,
      swaps
    };
  }

  // Quick Sort
  static quickSort(arr) {
    const array = [...arr];
    let comparisons = 0;
    let swaps = 0;
    const startTime = performance.now();

    function partition(low, high) {
      const pivot = array[high];
      let i = low - 1;

      for (let j = low; j < high; j++) {
        comparisons++;
        if (array[j] <= pivot) {
          i++;
          [array[i], array[j]] = [array[j], array[i]];
          swaps++;
        }
      }
      [array[i + 1], array[high]] = [array[high], array[i + 1]];
      swaps++;
      return i + 1;
    }

    function sort(low, high) {
      if (low < high) {
        const pi = partition(low, high);
        sort(low, pi - 1);
        sort(pi + 1, high);
      }
    }

    sort(0, array.length - 1);
    const endTime = performance.now();

    return {
      sortedArray: array,
      timeMs: endTime - startTime,
      comparisons,
      swaps
    };
  }

  // Helper method to get all algorithms for comparison
  static runAllAlgorithms(arr) {
    return {
      A1: this.algorithmA1(arr),
      bubbleSort: this.bubbleSort(arr),
      selectionSort: this.selectionSort(arr),
      mergeSort: this.mergeSort(arr),
      quickSort: this.quickSort(arr)
    };
  }
}

// ==================== ROUTES ====================

// Health check route
app.get('/', (req, res) => {
  res.json({ 
    message: '🎯 Sorting Algorithm Visualizer API',
    status: 'running',
    endpoints: {
      sort: 'POST /api/sort',
      compare: 'POST /api/compare',
      history: 'GET /api/history',
      clearHistory: 'DELETE /api/history',
      stats: 'GET /api/stats'
    }
  });
});

// POST /api/sort - Sort array with specific algorithm
app.post('/api/sort', async (req, res) => {
  try {
    const { algorithm, array, inputSize } = req.body;
    
    if (!array || !Array.isArray(array)) {
      return res.status(400).json({ error: 'Invalid array provided' });
    }

    if (!algorithm) {
      return res.status(400).json({ error: 'Algorithm not specified' });
    }

    let result;
    switch (algorithm) {
      case 'A1':
        result = SortingAlgorithms.algorithmA1(array);
        break;
      case 'Bubble Sort':
        result = SortingAlgorithms.bubbleSort(array);
        break;
      case 'Selection Sort':
        result = SortingAlgorithms.selectionSort(array);
        break;
      case 'Merge Sort':
        result = SortingAlgorithms.mergeSort(array);
        break;
      case 'Quick Sort':
        result = SortingAlgorithms.quickSort(array);
        break;
      default:
        return res.status(400).json({ error: 'Invalid algorithm' });
    }

    // Save to database
    const sortingResult = new SortingResult({
      algorithm,
      inputSize: inputSize || array.length,
      inputArray: array,
      sortedArray: result.sortedArray,
      metrics: {
        timeMs: result.timeMs,
        comparisons: result.comparisons,
        swaps: result.swaps
      }
    });

    await sortingResult.save();
    console.log(`✅ Saved ${algorithm} result to database`);

    res.json({
      success: true,
      algorithm,
      sortedArray: result.sortedArray,
      metrics: {
        timeMs: Number(result.timeMs.toFixed(2)),
        comparisons: result.comparisons,
        swaps: result.swaps
      }
    });
  } catch (error) {
    console.error('❌ Error in /api/sort:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/compare - Compare all algorithms on the same array
app.post('/api/compare', async (req, res) => {
  try {
    const { array } = req.body;
    
    if (!array || !Array.isArray(array)) {
      return res.status(400).json({ error: 'Invalid array provided' });
    }

    const results = SortingAlgorithms.runAllAlgorithms(array);
    
    // Save all results to database
    const algorithms = ['A1', 'Bubble Sort', 'Selection Sort', 'Merge Sort', 'Quick Sort'];
    const savePromises = algorithms.map((algo, index) => {
      const result = Object.values(results)[index];
      const sortingResult = new SortingResult({
        algorithm: algo,
        inputSize: array.length,
        inputArray: array,
        sortedArray: result.sortedArray,
        metrics: {
          timeMs: result.timeMs,
          comparisons: result.comparisons,
          swaps: result.swaps
        }
      });
      return sortingResult.save();
    });

    await Promise.all(savePromises);
    console.log(`✅ Saved all algorithm comparisons to database`);

    // Format results for response
    const formattedResults = {};
    Object.keys(results).forEach(key => {
      formattedResults[key] = {
        ...results[key],
        timeMs: Number(results[key].timeMs.toFixed(2))
      };
    });

    res.json({
      success: true,
      inputArray: array,
      results: formattedResults
    });
  } catch (error) {
    console.error('❌ Error in /api/compare:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/history - Get recent sorting history
app.get('/api/history', async (req, res) => {
  try {
    const { limit = 50, algorithm } = req.query;
    
    let query = {};
    if (algorithm) {
      query.algorithm = algorithm;
    }
    
    const history = await SortingResult.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    
    console.log(`✅ Retrieved ${history.length} history records`);
    res.json(history);
  } catch (error) {
    console.error('❌ Error in /api/history:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/history - Clear all history
app.delete('/api/history', async (req, res) => {
  try {
    const result = await SortingResult.deleteMany({});
    console.log(`✅ Cleared ${result.deletedCount} history records`);
    res.json({ 
      success: true, 
      message: 'All history cleared successfully',
      deletedCount: result.deletedCount 
    });
  } catch (error) {
    console.error('❌ Error in /api/history DELETE:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/history/:id - Get specific history record
app.get('/api/history/:id', async (req, res) => {
  try {
    const record = await SortingResult.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }
    res.json(record);
  } catch (error) {
    console.error('❌ Error fetching history record:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/history/:id - Delete specific history record
app.delete('/api/history/:id', async (req, res) => {
  try {
    const record = await SortingResult.findByIdAndDelete(req.params.id);
    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }
    console.log(`✅ Deleted history record ${req.params.id}`);
    res.json({ 
      success: true, 
      message: 'Record deleted successfully' 
    });
  } catch (error) {
    console.error('❌ Error deleting history record:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/stats - Get statistics about all sorting operations
app.get('/api/stats', async (req, res) => {
  try {
    const totalOperations = await SortingResult.countDocuments();
    
    const algorithmStats = await SortingResult.aggregate([
      {
        $group: {
          _id: "$algorithm",
          count: { $sum: 1 },
          avgTime: { $avg: "$metrics.timeMs" },
          avgComparisons: { $avg: "$metrics.comparisons" },
          avgSwaps: { $avg: "$metrics.swaps" },
          minTime: { $min: "$metrics.timeMs" },
          maxTime: { $max: "$metrics.timeMs" }
        }
      },
      {
        $sort: { avgTime: 1 }
      }
    ]);

    const sizeStats = await SortingResult.aggregate([
      {
        $group: {
          _id: "$inputSize",
          count: { $sum: 1 },
          avgTime: { $avg: "$metrics.timeMs" }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.json({
      success: true,
      totalOperations,
      algorithmStats,
      sizeStats,
      lastUpdated: new Date()
    });
  } catch (error) {
    console.error('❌ Error in /api/stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: err.message 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`
🚀 Server is running on port ${PORT}
📝 API Documentation:
   - GET  /                 - API info
   - POST /api/sort         - Sort with specific algorithm
   - POST /api/compare      - Compare all algorithms
   - GET  /api/history      - View sorting history
   - DELETE /api/history    - Clear all history
   - GET  /api/stats        - View statistics
   - GET  /api/history/:id  - Get specific record
   - DELETE /api/history/:id- Delete specific record
   
📊 Connected to MongoDB: ${mongoose.connection.host}
  `);
});

// Handle graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('\n👋 MongoDB connection closed');
  process.exit(0);
});