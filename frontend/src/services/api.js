import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

class ApiService {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
    });

    // Add token to requests
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Token ${token}`;
      }
      return config;
    });

    // Handle token expiry
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Authentication methods
  async login(email, password) {
    try {
      const response = await this.client.post('/auth/login/', { email, password });
      const { token, user } = response.data;
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  }

  async logout() {
    try {
      await this.client.post('/auth/logout/');
    } catch (error) {
      // Continue with logout even if API call fails
      console.warn('Logout API call failed:', error);
    } finally {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      localStorage.removeItem('connectedAccounts');
    }
  }

  async register(userData) {
    const response = await this.client.post('/auth/register/', userData);
    return response.data;
  }

  // Posts and Analytics methods (existing)
  async getPosts(platform = 'all', days = 30) {
    const params = { days };
    if (platform !== 'all') {
      params.platform = platform;
    }
    const response = await this.client.get('/posts/', { params });
    return response.data;
  }

  async getAnalytics(days = 30) {
    const response = await this.client.get('/analytics/overview/', { 
      params: { days } 
    });
    return response.data;
  }

  // Platform connection methods (enhanced)
  async connectPlatform(platform, code) {
    try {
      const response = await this.client.post(`/oauth/connect/${platform}/`, { code });
      
      // Update local storage with connected account info
      const connectedAccounts = JSON.parse(localStorage.getItem('connectedAccounts') || '[]');
      const existingIndex = connectedAccounts.findIndex(acc => acc.id === platform);
      
      const accountInfo = {
        id: platform,
        name: this.getPlatformName(platform),
        username: response.data.username || `@${platform}_user`,
        connectedAt: new Date().toISOString(),
        isActive: true,
        ...response.data.account_info
      };

      if (existingIndex >= 0) {
        connectedAccounts[existingIndex] = accountInfo;
      } else {
        connectedAccounts.push(accountInfo);
      }
      
      localStorage.setItem('connectedAccounts', JSON.stringify(connectedAccounts));
      
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || `Failed to connect ${platform}`);
    }
  }

  async disconnectPlatform(platform) {
    try {
      const response = await this.client.delete(`/oauth/disconnect/${platform}/`);
      
      // Update local storage
      const connectedAccounts = JSON.parse(localStorage.getItem('connectedAccounts') || '[]');
      const updatedAccounts = connectedAccounts.filter(acc => acc.id !== platform);
      localStorage.setItem('connectedAccounts', JSON.stringify(updatedAccounts));
      
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || `Failed to disconnect ${platform}`);
    }
  }

  async getConnectionStatus() {
    try {
      const response = await this.client.get('/oauth/status/');
      
      // Update local storage with server data
      localStorage.setItem('connectedAccounts', JSON.stringify(response.data.connected_accounts || []));
      
      return response.data;
    } catch (error) {
      // Fallback to local storage if API fails
      const localAccounts = JSON.parse(localStorage.getItem('connectedAccounts') || '[]');
      return {
        connected_accounts: localAccounts,
        total_connected: localAccounts.length
      };
    }
  }

  async refreshPlatformData(platform) {
    const response = await this.client.post(`/refresh/${platform}/`);
    return response.data;
  }

  // OAuth URL generation methods
  async getOAuthUrl(platform) {
    try {
      const response = await this.client.get(`/oauth/url/${platform}/`);
      return response.data.auth_url;
    } catch (error) {
      // Fallback to mock OAuth URLs for development
      const mockUrls = {
        twitter: 'https://api.twitter.com/oauth/authorize',
        instagram: 'https://api.instagram.com/oauth/authorize',
        facebook: 'https://www.facebook.com/v18.0/dialog/oauth',
        tiktok: 'https://www.tiktok.com/auth/authorize'
      };
      return mockUrls[platform] || '#';
    }
  }

  // User profile methods
  async getUserProfile() {
    try {
      const response = await this.client.get('/auth/profile/');
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      // Fallback to local storage
      const localUser = localStorage.getItem('user');
      return localUser ? JSON.parse(localUser) : null;
    }
  }

  async updateUserProfile(profileData) {
    const response = await this.client.patch('/auth/profile/', profileData);
    localStorage.setItem('user', JSON.stringify(response.data));
    return response.data;
  }

  // Utility methods
  getPlatformName(platformId) {
    const platformNames = {
      twitter: 'Twitter',
      instagram: 'Instagram',
      facebook: 'Facebook',
      tiktok: 'TikTok'
    };
    return platformNames[platformId] || platformId;
  }

  isAuthenticated() {
    return !!localStorage.getItem('authToken');
  }

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  getConnectedAccounts() {
    const accountsStr = localStorage.getItem('connectedAccounts');
    return accountsStr ? JSON.parse(accountsStr) : [];
  }

  // Analytics helper methods
  async getPlatformAnalytics(platform, days = 30) {
    const response = await this.client.get(`/analytics/platform/${platform}/`, {
      params: { days }
    });
    return response.data;
  }

  async getEngagementMetrics(days = 30) {
    const response = await this.client.get('/analytics/engagement/', {
      params: { days }
    });
    return response.data;
  }

  // Content management methods
  async schedulePost(postData) {
    const response = await this.client.post('/posts/schedule/', postData);
    return response.data;
  }

  async getScheduledPosts() {
    const response = await this.client.get('/posts/scheduled/');
    return response.data;
  }

  async deletePost(postId) {
    const response = await this.client.delete(`/posts/${postId}/`);
    return response.data;
  }

  // Error handling helper
  handleApiError(error) {
    if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const message = error.response.data?.message || error.response.data?.detail || 'An error occurred';
      
      switch (status) {
        case 400:
          throw new Error(`Bad Request: ${message}`);
        case 401:
          throw new Error('Authentication required. Please log in again.');
        case 403:
          throw new Error('Access denied. Check your permissions.');
        case 404:
          throw new Error('Resource not found.');
        case 429:
          throw new Error('Too many requests. Please try again later.');
        case 500:
          throw new Error('Server error. Please try again later.');
        default:
          throw new Error(message);
      }
    } else if (error.request) {
      // Network error
      throw new Error('Network error. Please check your internet connection.');
    } else {
      // Other error
      throw new Error(error.message || 'An unexpected error occurred.');
    }
  }

  // Development/fallback methods for when backend is not available
  async _fallbackGetPosts(platform = 'all', days = 30) {
    // Mock data fallback
    const mockPosts = [
      {
        id: 1,
        platform: 'twitter',
        content: 'Just launched our new feature! 🚀 #excited #newfeature',
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        metrics: {
          views: 1250,
          likes: 89,
          comments: 12,
          shares: 24,
          engagement_rate: 9.6
        }
      },
      {
        id: 2,
        platform: 'instagram',
        content: 'Beautiful sunset from our office today 🌅',
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        metrics: {
          views: 2340,
          likes: 187,
          comments: 23,
          shares: 45,
          engagement_rate: 10.9
        }
      }
    ];

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let filteredPosts = mockPosts;
    if (platform !== 'all') {
      filteredPosts = mockPosts.filter(post => post.platform === platform);
    }
    
    return {
      posts: filteredPosts,
      total: filteredPosts.length
    };
  }

  async _fallbackGetAnalytics(days = 30) {
    // Mock analytics fallback
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return {
      total_metrics: {
        views: 125340,
        likes: 8967,
        comments: 1234,
        shares: 2456
      },
      platforms: {
        twitter: {
          total_views: 45230,
          total_likes: 3456,
          avg_engagement_rate: 8.2
        },
        instagram: {
          total_views: 38900,
          total_likes: 2890,
          avg_engagement_rate: 9.8
        },
        facebook: {
          total_views: 23450,
          total_likes: 1678,
          avg_engagement_rate: 12.3
        },
        tiktok: {
          total_views: 17760,
          total_likes: 943,
          avg_engagement_rate: 6.7
        }
      }
    };
  }
}

export default new ApiService();