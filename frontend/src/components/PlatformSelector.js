import React from 'react';

const PlatformSelector = ({ value, onChange }) => {
  const platforms = [
    { id: 'all', name: 'All Platforms', icon: '📱' },
    { id: 'twitter', name: 'Twitter', icon: '🐦' },
    { id: 'instagram', name: 'Instagram', icon: '📷' },
    { id: 'facebook', name: 'Facebook', icon: '📘' },
    { id: 'tiktok', name: 'TikTok', icon: '🎵' }
  ];

  return (
    <div className="platform-selector">
      <label htmlFor="platform-select">Platform:</label>
      <select 
        id="platform-select"
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        className="platform-select"
      >
        {platforms.map(platform => (
          <option key={platform.id} value={platform.id}>
            {platform.icon} {platform.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default PlatformSelector;