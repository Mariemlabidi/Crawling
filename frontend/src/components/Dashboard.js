import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import PostCard from './PostCard';
import PlatformSelector from './PlatformSelector';
import TwitterAnalytics from './TwitterAnalytics'; 
import apiService from '../services/api';
import '../dashboard.css';

const Dashboard = () => {
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  const [timeRange, setTimeRange] = useState(30);

  // Récupération des posts
  const { data: posts, isLoading: postsLoading } = useQuery({
    queryKey: ['posts', selectedPlatform, timeRange],
    queryFn: () => apiService.getPosts(selectedPlatform, timeRange),
    refetchInterval: 300000
  });

  // Récupération des analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['analytics', timeRange],
    queryFn: () => apiService.getAnalytics(timeRange),
    refetchInterval: 300000
  });

  // Préparer les données pour le graphique
  const chartData = posts?.posts.reduce((acc, post) => {
    const date = new Date(post.created_at).toLocaleDateString();
    const existing = acc.find(item => item.date === date);

    if (existing) {
      existing.views += post.metrics.views;
      existing.likes += post.metrics.likes;
      existing.engagement += post.metrics.engagement_rate;
      existing.posts += 1;
    } else {
      acc.push({
        date,
        views: post.metrics.views,
        likes: post.metrics.likes,
        engagement: post.metrics.engagement_rate,
        posts: 1
      });
    }
    return acc;
  }, []) || [];

  if (postsLoading || analyticsLoading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Social Media Analytics Dashboard</h1>
        <div className="controls">
          <PlatformSelector 
            value={selectedPlatform} 
            onChange={setSelectedPlatform} 
          />
          <select value={timeRange} onChange={(e) => setTimeRange(Number(e.target.value))}>
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>
      </header>

      {/* ✅ affichage conditionnel */}
      {selectedPlatform === 'twitter' ? (
        <TwitterAnalytics />   // ton composant Twitter uniquement
      ) : (
        <>
          <div className="analytics-overview">
            <div className="metric-card">
              <h3>Total Views</h3>
              <p className="metric-value">{analytics?.total_metrics.views.toLocaleString()}</p>
            </div>
            <div className="metric-card">
              <h3>Total Likes</h3>
              <p className="metric-value">{analytics?.total_metrics.likes.toLocaleString()}</p>
            </div>
            <div className="metric-card">
              <h3>Total Comments</h3>
              <p className="metric-value">{analytics?.total_metrics.comments.toLocaleString()}</p>
            </div>
            <div className="metric-card">
              <h3>Total Shares</h3>
              <p className="metric-value">{analytics?.total_metrics.shares.toLocaleString()}</p>
            </div>
          </div>

          <div className="charts-section">
            <div className="chart-container">
              <h3>Views Over Time</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="views" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-container">
              <h3>Platform Performance</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={Object.entries(analytics?.platforms || {}).map(([platform, data]) => ({
                  platform,
                  views: data.total_views,
                  likes: data.total_likes,
                  engagement: data.avg_engagement_rate
                }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="platform" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="views" fill="#8884d8" />
                  <Bar dataKey="likes" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="posts-section">
            <h3>Recent Posts</h3>
            <div className="posts-grid">
              {posts?.posts.map(post => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
