import React, { useState } from 'react';

const Dashboard = () => {
  const [url, setUrl] = useState('');
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleAddBookmark = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
      const newBookmark = {
        id: Date.now(),
        url: url.trim(),
        title: `Bookmark for ${url.trim()}`,
        summary: 'This is a test bookmark created to verify the dashboard functionality is working correctly.',
        favicon: '🔗',
        created_at: new Date().toISOString()
      };
      setBookmarks([newBookmark, ...bookmarks]);
      setUrl('');
      setLoading(false);
    }, 1000);
  };

  const handleDelete = (id) => {
    setBookmarks(bookmarks.filter(bookmark => bookmark.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Add Bookmark Form */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          ✅ Add New Bookmark
        </h2>
        
        <form onSubmit={handleAddBookmark} className="space-y-4">
          <div>
            <label htmlFor="url" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              URL
            </label>
            <input
              type="url"
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
              disabled={loading}
            />
          </div>
          
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
          >
            {loading ? (
              <span className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </span>
            ) : (
              'Save Bookmark'
            )}
          </button>
        </form>
      </div>

      {/* Bookmarks List */}
      <div className="space-y-6">
        {bookmarks.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No bookmarks yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Add your first URL above to test the functionality!
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {bookmarks.map((bookmark) => (
              <div key={bookmark.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="text-2xl">{bookmark.favicon}</div>
                  <button
                    onClick={() => handleDelete(bookmark.id)}
                    className="text-red-500 hover:text-red-700 p-1 rounded"
                    title="Delete bookmark"
                  >
                    🗑️
                  </button>
                </div>

                <h3 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">
                  {bookmark.title}
                </h3>

                <a
                  href={bookmark.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 text-xs mb-3 block truncate"
                >
                  {bookmark.url}
                </a>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 mb-3">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                    📝 Summary
                  </h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {bookmark.summary}
                  </p>
                </div>

                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Added {new Date(bookmark.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
