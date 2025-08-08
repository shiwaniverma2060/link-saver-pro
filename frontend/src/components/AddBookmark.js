import React, { useState } from 'react';
import { useBookmarks } from '../hooks/useBookmarks';

const AddBookmark = () => {
  const [url, setUrl] = useState('');
  const { createBookmark, creating } = useBookmarks();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    const result = await createBookmark(url.trim());
    if (result.success) {
      setUrl(''); // Clear the input
    }
  };

  return (
    <div className="card">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
        Add New Bookmark
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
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
            className="input-field"
            required
          />
        </div>
        
        <button
          type="submit"
          disabled={creating || !url.trim()}
          className="btn-primary w-full sm:w-auto"
        >
          {creating ? (
            <span className="flex items-center">
              <div className="loading-spinner mr-2"></div>
              Generating Summary...
            </span>
          ) : (
            'Save Bookmark'
          )}
        </button>
      </form>
    </div>
  );
};

export default AddBookmark;
