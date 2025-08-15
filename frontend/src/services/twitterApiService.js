// src/services/twitterApiService.js
const API_BASE_URL = "http://127.0.0.1:8000"; // ⚠️ adapte si backend sur autre port/host

const twitterApiService = {
  async getTwitterAnalytics(days = 30) {
    const response = await fetch(`${API_BASE_URL}/oauth/twitter/analytics/`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Token ${localStorage.getItem("authToken")}` // si tu utilises DRF Token Auth
      }
    });

    if (!response.ok) {
      throw new Error("Erreur lors de la récupération des données Twitter");
    }

    const data = await response.json();

    // Transformation des données reçues en format compatible avec ton Dashboard
    const tweets = data.tweets?.data || [];
    const user = data.user?.data || {};

    const analytics = {
      summary: {
        total_views: tweets.reduce((acc, t) => acc + (t.public_metrics?.impression_count || 0), 0),
        total_likes: tweets.reduce((acc, t) => acc + (t.public_metrics?.like_count || 0), 0),
        total_comments: tweets.reduce((acc, t) => acc + (t.public_metrics?.reply_count || 0), 0),
        total_shares: tweets.reduce((acc, t) => acc + (t.public_metrics?.retweet_count || 0), 0),
        total_posts: tweets.length,
        avg_engagement_rate: tweets.length > 0 
          ? (tweets.reduce((acc, t) =>
              acc + ((t.public_metrics?.like_count || 0) + (t.public_metrics?.retweet_count || 0) + (t.public_metrics?.reply_count || 0)) / 
              (t.public_metrics?.impression_count || 1), 0) / tweets.length) * 100
          : 0
      },
      top_tweets: tweets.slice(0, 5).map(t => ({
        id: t.id,
        content: t.text,
        url: `https://twitter.com/${user.username}/status/${t.id}`,
        metrics: {
          views: t.public_metrics?.impression_count || 0,
          likes: t.public_metrics?.like_count || 0,
          comments: t.public_metrics?.reply_count || 0,
          shares: t.public_metrics?.retweet_count || 0,
          engagement_rate: ((t.public_metrics?.like_count || 0) + (t.public_metrics?.retweet_count || 0) + (t.public_metrics?.reply_count || 0)) /
            (t.public_metrics?.impression_count || 1) * 100
        },
        created_at: t.created_at
      })),
      daily_stats: [] // si tu veux générer un graphe par jour, on pourra grouper ici
    };

    return analytics;
  },

  async triggerTwitterSync() {
    // si tu prévois un bouton pour forcer une sync côté backend
    const response = await fetch(`${API_BASE_URL}/oauth/twitter/sync/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Token ${localStorage.getItem("authToken")}`
      }
    });

    if (!response.ok) {
      throw new Error("Erreur lors de la synchronisation Twitter");
    }

    return response.json();
  }
};

export default twitterApiService;
