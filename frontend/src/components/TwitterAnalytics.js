import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { RefreshCw, TrendingUp, Eye, Heart, MessageCircle, Repeat2, Quote, ExternalLink } from 'lucide-react';
import '../TwitterAnalytics.css';

const TwitterAnalytics = () => {
  const [timeRange, setTimeRange] = useState(30);
  const [syncStatus, setSyncStatus] = useState('idle');
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mock Twitter API service
  const twitterApiService = {
    async getTwitterAnalytics(days) {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return {
        summary: {
          total_views: 125340,
          total_likes: 8967,
          total_comments: 1234,
          total_shares: 2456,
          total_quotes: 567,
          total_profile_clicks: 890,
          total_url_clicks: 445,
          avg_engagement_rate: 7.8,
          total_posts: 45
        },
        top_tweets: [
          {
            id: '1',
            content: 'Just launched our new feature! 🚀 #excited #newfeature',
            url: 'https://twitter.com/user/status/1',
            metrics: {
              views: 15420,
              likes: 234,
              comments: 45,
              shares: 67,
              engagement_rate: 2.2
            },
            created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
          },
          {
            id: '2',
            content: 'Beautiful sunset from our office today 🌅 #office #sunset',
            url: 'https://twitter.com/user/status/2',
            metrics: {
              views: 8930,
              likes: 156,
              comments: 23,
              shares: 34,
              engagement_rate: 2.4
            },
            created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
          }
        ],
        daily_stats: Array.from({ length: days }, (_, i) => ({
          date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          views: Math.floor(Math.random() * 5000) + 1000,
          likes: Math.floor(Math.random() * 200) + 50,
          comments: Math.floor(Math.random() * 50) + 10,
          shares: Math.floor(Math.random() * 100) + 20,
          posts: Math.floor(Math.random() * 3) + 1
        }))
      };
    },

    async triggerTwitterSync() {
      await new Promise(resolve => setTimeout(resolve, 2000));
      return { message: 'Sync completed successfully' };
    }
  };

  // Fetch analytics data
  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await twitterApiService.getTwitterAnalytics(timeRange);
      setAnalytics(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle manual sync
  const handleSync = async () => {
    try {
      setSyncStatus('syncing');
      await twitterApiService.triggerTwitterSync();
      setSyncStatus('success');
      
      // Refresh data after sync
      setTimeout(async () => {
        await fetchAnalytics();
        setSyncStatus('idle');
      }, 1000);
    } catch (err) {
      setSyncStatus('error');
      setTimeout(() => setSyncStatus('idle'), 3000);
    }
  };

  // Load data on component mount and time range change
  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(fetchAnalytics, 300000);
    return () => clearInterval(interval);
  }, [timeRange]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Chargement des analytics Twitter...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-700">
          Erreur lors du chargement des données Twitter. 
          Vérifiez que votre compte Twitter est bien connecté.
        </p>
        <button 
          onClick={fetchAnalytics}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Réessayer
        </button>
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const topTweets = analytics?.top_tweets || [];
  const dailyStats = analytics?.daily_stats || [];

  // Prepare chart data
  const chartData = dailyStats.slice().reverse().map(day => ({
    date: new Date(day.date).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }),
    views: day.views || 0,
    likes: day.likes || 0,
    comments: day.comments || 0,
    shares: day.shares || 0,
    posts: day.posts || 0
  }));

  // Engagement distribution
  const engagementData = [
    { name: 'Likes', value: summary.total_likes || 0, color: '#ef4444' },
    { name: 'Commentaires', value: summary.total_comments || 0, color: '#3b82f6' },
    { name: 'Retweets', value: summary.total_shares || 0, color: '#10b981' },
    { name: 'Quotes', value: summary.total_quotes || 0, color: '#f59e0b' }
  ];

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num?.toString() || '0';
  };

  return (
    <div className="twitter-analytics  max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
              🐦
            </div>
            Analytics Twitter
          </h1>
          <p className="text-gray-600 mt-1">
            Analyse détaillée de vos performances sur Twitter
          </p>
        </div>
        
        {/* Sync Controls */}
        <div className="flex items-center gap-4">
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(Number(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value={7}>7 derniers jours</option>
            <option value={30}>30 derniers jours</option>
            <option value={90}>90 derniers jours</option>
          </select>
          
          <button
            onClick={handleSync}
            disabled={syncStatus === 'syncing'}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              syncStatus === 'syncing' 
                ? 'bg-gray-400 cursor-not-allowed' 
                : syncStatus === 'success'
                ? 'bg-green-600 hover:bg-green-700'
                : 'bg-blue-600 hover:bg-blue-700'
            } text-white`}
          >
            <RefreshCw className={`w-4 h-4 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            {syncStatus === 'syncing' ? 'Synchronisation...' : 
             syncStatus === 'success' ? 'Synchronisé ✓' : 'Synchroniser'}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Impressions</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(summary.total_views)}</p>
              <p className="text-xs text-green-600 mt-1">+12% vs période précédente</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Eye className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Likes</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(summary.total_likes)}</p>
              <p className="text-xs text-green-600 mt-1">+8% vs période précédente</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Retweets</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(summary.total_shares)}</p>
              <p className="text-xs text-green-600 mt-1">+15% vs période précédente</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <Repeat2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Engagement Rate</p>
              <p className="text-2xl font-bold text-gray-900">{summary.avg_engagement_rate?.toFixed(1)}%</p>
              <p className="text-xs text-green-600 mt-1">+3.2% vs période précédente</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Views Over Time */}
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Impressions au fil du temps</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="views" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Engagement Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribution de l'engagement</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={engagementData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {engagementData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Engagement Metrics Chart */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Métriques d'engagement détaillées</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="likes" fill="#ef4444" name="Likes" />
            <Bar dataKey="comments" fill="#3b82f6" name="Commentaires" />
            <Bar dataKey="shares" fill="#10b981" name="Retweets" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top Performing Tweets */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Tweets les plus performants</h3>
        <div className="space-y-4">
          {topTweets.map((tweet, index) => (
            <div key={tweet.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
                      #{index + 1}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(tweet.created_at).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <p className="text-gray-900 mb-3">{tweet.content}</p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium">{formatNumber(tweet.metrics.views)}</span>
                      <span className="text-xs text-gray-500">vues</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4 text-red-600" />
                      <span className="text-sm font-medium">{formatNumber(tweet.metrics.likes)}</span>
                      <span className="text-xs text-gray-500">likes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium">{formatNumber(tweet.metrics.comments)}</span>
                      <span className="text-xs text-gray-500">réponses</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Repeat2 className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium">{formatNumber(tweet.metrics.shares)}</span>
                      <span className="text-xs text-gray-500">retweets</span>
                    </div>
                  </div>
                </div>
                
                <div className="ml-4 flex flex-col items-end">
                  <div className="bg-purple-100 text-purple-800 text-xs font-medium px-2.5 py-0.5 rounded mb-2">
                    {tweet.metrics.engagement_rate.toFixed(1)}% engagement
                  </div>
                  <a 
                    href={tweet.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100">Posts publiés</p>
              <p className="text-2xl font-bold">{summary.total_posts}</p>
            </div>
            <div className="text-blue-200">📝</div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100">Clics profil</p>
              <p className="text-2xl font-bold">{formatNumber(summary.total_profile_clicks)}</p>
            </div>
            <div className="text-green-200">👤</div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100">Clics liens</p>
              <p className="text-2xl font-bold">{formatNumber(summary.total_url_clicks)}</p>
            </div>
            <div className="text-purple-200">🔗</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TwitterAnalytics;