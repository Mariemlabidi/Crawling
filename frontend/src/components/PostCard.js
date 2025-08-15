import { formatDistanceToNow } from 'date-fns';

const PostCard = ({ post }) => {
  const getPlatformIcon = (platform) => {
    const icons = {
      twitter: '🐦',
      instagram: '📷',
      facebook: '📘',
      tiktok: '🎵'
    };
    return icons[platform] || '📱';
  };

  const getPlatformColor = (platform) => {
    const colors = {
      twitter: '#1da1f2',
      instagram: '#e4405f',
      facebook: '#1877f2',
      tiktok: '#fe2c55'
    };
    return colors[platform] || '#333';
  };

  return (
    <div className="post-card" style={{ borderLeft: `4px solid ${getPlatformColor(post.platform)}` }}>
      <div className="post-header">
        <span className="platform-icon">{getPlatformIcon(post.platform)}</span>
        <span className="platform-name">{post.platform}</span>
        <span className="post-date">
          {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
        </span>
      </div>
      
      <div className="post-content">
        <p>{post.content}</p>
      </div>
      
      <div className="post-metrics">
        <div className="metric">
          <span className="metric-label">Views:</span>
          <span className="metric-value">{post.metrics.views.toLocaleString()}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Likes:</span>
          <span className="metric-value">{post.metrics.likes.toLocaleString()}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Comments:</span>
          <span className="metric-value">{post.metrics.comments.toLocaleString()}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Shares:</span>
          <span className="metric-value">{post.metrics.shares.toLocaleString()}</span>
        </div>
        <div className="metric engagement">
          <span className="metric-label">Engagement:</span>
          <span className="metric-value">{post.metrics.engagement_rate.toFixed(2)}%</span>
        </div>
      </div>
    </div>
  );
};

export default PostCard;