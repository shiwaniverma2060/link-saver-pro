import React, { useState } from 'react';

const BookmarkCard = ({ bookmark, onDelete }) => {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this bookmark?')) {
      setDeleting(true);
      await onDelete(bookmark.id);
      setDeleting(false);
    }
  };

  return (
    <div className="card bookmark-card fade-in">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          {bookmark.favicon && (
            <img
              src={bookmark.favicon}
              alt="Favicon"
              className="w-6 h-6"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          )}
          <div className="text-2xl">🔗</div>
        </div>
        
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-red-500 hover:text-red-700 p-1"
          title="Delete bookmark"
        >
          {deleting ? (
            <div className="loading-spinner w-4 h-4"></div>
          ) : (
            '🗑️'
          )}
        </button>
      </div>

      <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
        {bookmark.title || bookmark.url}
      </h3>

      <a
        href={bookmark.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary-600 hover:text-primary-800 text-sm mb-3 block truncate"
      >
        {bookmark.url}
      </a>

      {bookmark.summary && (
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
            📝 AI Summary
          </h4>
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
            {bookmark.summary}
          </p>
        </div>
      )}

      <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
        Added {new Date(bookmark.created_at).toLocaleDateString()}
      </div>
    </div>
  );
};

export default BookmarkCard;
