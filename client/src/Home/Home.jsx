import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../Context/authContext';
import { Line } from 'react-chartjs-2';
import Navbar from '../Components/Navbar';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import axios from 'axios';
import WeeklyPlanner from '../Components/WeeklyPlanner';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const mapLabelToSentiment = (label) => {
  switch (label) {
    case 'Very Positive': return { y: 5, label, color: 'green' };
    case 'Positive': return { y: 4, label, color: 'limegreen' };
    case 'Neutral': return { y: 3, label, color: 'gray' };
    case 'Negative': return { y: 2, label, color: 'orange' };
    case 'Very Negative': return { y: 1, label, color: 'red' };
    default: return { y: 3, label: 'Neutral', color: 'gray' };
  }
};

const Home = () => {
  const { currentUser } = useContext(AuthContext);
  const [sentimentData, setSentimentData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`/notes/get-sentiment-overtime/${currentUser.id}`);
        setSentimentData(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    if (currentUser?.id) {
      fetchData();
    }
  }, [currentUser]);

  const chartLabels = sentimentData.map(item => new Date(item.created_at).toLocaleDateString());

  const chartDataPoints = sentimentData.map(item => mapLabelToSentiment(item.sentiment_label));

  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Sentiment',
        data: chartDataPoints.map(point => point.y),
        borderColor: 'rgba(75,192,192,1)',
        backgroundColor: 'rgba(75,192,192,0.2)',
        pointBackgroundColor: chartDataPoints.map(point => {
          const colorMap = {
            'Very Positive': 'green',
            'Positive': 'limegreen',
            'Neutral': 'gray',
            'Negative': 'orange',
            'Very Negative': 'red',
          };
          return colorMap[point.label];
        }),
        fill: true,
        tension: 0.3,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: {
        display: true,
        text: 'Sentiment Analysis Over Time',
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const yVal = context.parsed.y;
            const sentimentLabel = {
              5: 'Very Positive',
              4: 'Positive',
              3: 'Neutral',
              2: 'Negative',
              1: 'Very Negative',
            }[yVal];
            return `Sentiment: ${sentimentLabel}`;
          },
        },
      },
    },
    scales: {
      y: {
        min: 1,
        max: 5,
        ticks: {
          stepSize: 1,
          callback: function (value) {
            return {
              5: 'Very Positive',
              4: 'Positive',
              3: 'Neutral',
              2: 'Negative',
              1: 'Very Negative',
            }[value] || '';
          },
        },
        title: {
          display: true,
          text: 'Sentiment',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Date',
        },
      },
    },
  };

  return (
    <div className='container'>
      <Navbar />
      <div className="main-content">
        <div className='dashboard-container'>
          <Line data={chartData} options={options} className='sentiment-chart' />
          <WeeklyPlanner />
        </div>
      </div>
    </div>
  );
};

export default Home;
