import mongoose from 'mongoose';

const sortingResultSchema = new mongoose.Schema({
  algorithm: {
    type: String,
    required: true,
    enum: ['A1', 'Bubble Sort', 'Selection Sort', 'Merge Sort', 'Quick Sort']
  },
  inputSize: {
    type: Number,
    required: true
  },
  inputArray: {
    type: [Number],
    required: true
  },
  sortedArray: {
    type: [Number],
    required: true
  },
  metrics: {
    timeMs: Number,
    comparisons: Number,
    swaps: Number
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('SortingResult', sortingResultSchema);