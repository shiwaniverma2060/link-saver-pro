import { useState, useEffect } from 'react';
import { bookmarkAPI } from '../utils/api';
import toast from 'react-hot-toast';

export const useBookmarks = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  // Fetch all bookmarks
  const fetchBookmarks = async () => {
    try {
      setLoading(true);
      const response = await bookmarkAPI.getAll();
      setBookmarks(response.data);
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
      toast.error('Failed to load bookmarks');
    } finally {
      setLoading(false);
    }
  };

  // Create new bookmark
  const createBookmark = async (url) => {
    try {
      setCreating(true);
      const response = await bookmarkAPI.create({ url });
      const newBookmark = response.data;
      
      setBookmarks(prev => [newBookmark, ...prev]);
      toast.success('Bookmark saved successfully!');
      return { success: true, bookmark: newBookmark };
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to save bookmark';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setCreating(false);
    }
  };

  // Delete bookmark
  const deleteBookmark = async (id) => {
    try {
      await bookmarkAPI.delete(id);
      setBookmarks(prev => prev.filter(bookmark => bookmark.id !== id));
      toast.success('Bookmark deleted successfully!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to delete bookmark';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  return {
    bookmarks,
    loading,
    creating,
    createBookmark,
    deleteBookmark,
    refreshBookmarks: fetchBookmarks,
  };
};
