import React from 'react';

const PlaceholderImage = ({ 
  width = 400, 
  height = 300, 
  text = 'Image Placeholder', 
  className = '',
  alt = 'Placeholder'
}) => {
  const placeholderUrl = `https://via.placeholder.com/${width}x${height}/4F46E5/FFFFFF?text=${encodeURIComponent(text)}`;
  
  return (
    <img 
      src={placeholderUrl}
      alt={alt}
      className={className}
      onError={(e) => {
        // Fallback to a solid color div if placeholder service fails
        e.target.style.display = 'none';
        const fallback = document.createElement('div');
        fallback.className = `${className} bg-gray-300 flex items-center justify-center text-gray-600 font-semibold`;
        fallback.style.width = `${width}px`;
        fallback.style.height = `${height}px`;
        fallback.textContent = text;
        e.target.parentNode.insertBefore(fallback, e.target);
      }}
    />
  );
};

export default PlaceholderImage;