import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const PerformanceChart = ({ currentResult }) => {
  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Algorithm Performance Analysis'
      }
    }
  };

  const data = {
    labels: ['Time (ms)', 'Comparisons', 'Swaps'],
    datasets: [
      {
        label: 'Current Algorithm Performance',
        data: [
          currentResult.metrics.timeMs,
          currentResult.metrics.comparisons,
          currentResult.metrics.swaps
        ],
        backgroundColor: [
          'rgba(102, 126, 234, 0.5)',
          'rgba(118, 75, 162, 0.5)',
          'rgba(255, 99, 132, 0.5)'
        ],
        borderColor: [
          'rgb(102, 126, 234)',
          'rgb(118, 75, 162)',
          'rgb(255, 99, 132)'
        ],
        borderWidth: 1
      }
    ]
  };

  return (
    <div style={{ background: 'white', padding: '20px', borderRadius: '15px', marginTop: '20px' }}>
      <Bar options={options} data={data} />
    </div>
  );
};

export default PerformanceChart;