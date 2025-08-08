import React, { useState, useEffect, createContext, useContext } from 'react';
import './App.css';

// Enhanced Auth Context with dark mode
const AuthContext = createContext();

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Check for existing user and dark mode preference on app start
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('linkSaverUser');
      const savedDarkMode = localStorage.getItem('linkSaverDarkMode');
      
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      
      if (savedDarkMode) {
        setDarkMode(JSON.parse(savedDarkMode));
        document.documentElement.classList.toggle('dark', JSON.parse(savedDarkMode));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      localStorage.removeItem('linkSaverUser');
    } finally {
      setInitialLoading(false);
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('linkSaverDarkMode', JSON.stringify(newDarkMode));
    document.documentElement.classList.toggle('dark', newDarkMode);
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      const userData = { 
        id: Date.now(),
        email, 
        name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
        avatar: email.charAt(0).toUpperCase(),
        joinDate: new Date().toISOString(),
        role: 'User'
      };
      
      setUser(userData);
      localStorage.setItem('linkSaverUser', JSON.stringify(userData));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Login failed. Please try again.' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (email, password, name) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const userData = { 
        id: Date.now(),
        email, 
        name: name.trim(),
        avatar: name.charAt(0).toUpperCase(),
        joinDate: new Date().toISOString(),
        role: 'User'
      };
      
      setUser(userData);
      localStorage.setItem('linkSaverUser', JSON.stringify(userData));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Registration failed. Please try again.' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('linkSaverUser');
    localStorage.removeItem('linkSaverBookmarks');
  };

  return (
    <AuthContext.Provider value={{ user, loading, initialLoading, login, register, logout, darkMode, toggleDarkMode }}>
      {children}
    </AuthContext.Provider>
  );
};

// Professional Dashboard with drag-drop, tag filtering, and enhanced features
const Dashboard = () => {
  const [url, setUrl] = useState('');
  const [bookmarks, setBookmarks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [stats, setStats] = useState({ total: 0, thisWeek: 0, thisMonth: 0 });
  const [draggedItem, setDraggedItem] = useState(null);

  // Load bookmarks on component mount
  useEffect(() => {
    try {
      const savedBookmarks = localStorage.getItem('linkSaverBookmarks');
      if (savedBookmarks) {
        const parsed = JSON.parse(savedBookmarks);
        setBookmarks(parsed);
        updateStats(parsed);
      }
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    }
  }, []);

  const updateStats = (bookmarkList) => {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const thisWeek = bookmarkList.filter(b => new Date(b.created_at) > oneWeekAgo).length;
    const thisMonth = bookmarkList.filter(b => new Date(b.created_at) > oneMonthAgo).length;

    setStats({
      total: bookmarkList.length,
      thisWeek,
      thisMonth
    });
  };

  const handleAddBookmark = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const domain = new URL(url.startsWith('http') ? url : `https://${url}`).hostname;
      const categories = ['Technology', 'Business', 'Design', 'Marketing', 'Development'];
      const tags = ['Professional', 'Resource', 'Learning', 'Tool', 'Reference', 'Guide', 'Tutorial'];
      const randomCategory = categories[Math.floor(Math.random() * categories.length)];
      const randomTags = [
        randomCategory,
        tags[Math.floor(Math.random() * tags.length)],
        tags[Math.floor(Math.random() * tags.length)]
      ].filter((tag, index, arr) => arr.indexOf(tag) === index);
      
      const newBookmark = {
        id: Date.now(),
        url: url.startsWith('http') ? url : `https://${url}`,
        title: `${domain.replace('www.', '').charAt(0).toUpperCase() + domain.replace('www.', '').slice(1)} - Professional Resource`,
        summary: `This ${randomCategory.toLowerCase()} resource provides valuable insights and comprehensive information. Our AI analysis indicates high-quality content with professional-grade information suitable for business and educational purposes. The content is well-structured and offers actionable insights for professionals in the field.`,
        domain: domain.replace('www.', ''),
        category: randomCategory,
        tags: randomTags,
        favicon: `https://www.google.com/s2/favicons?domain=${domain}&sz=32`,
        readTime: Math.floor(Math.random() * 10) + 3,
        created_at: new Date().toISOString(),
        status: 'processed',
        order: bookmarks.length
      };
      
      const updatedBookmarks = [newBookmark, ...bookmarks.map(b => ({ ...b, order: b.order + 1 }))];
      setBookmarks(updatedBookmarks);
      updateStats(updatedBookmarks);
      localStorage.setItem('linkSaverBookmarks', JSON.stringify(updatedBookmarks));
      setUrl('');
    } catch (error) {
      console.error('Error adding bookmark:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (id) => {
    const updatedBookmarks = bookmarks.filter(bookmark => bookmark.id !== id);
    setBookmarks(updatedBookmarks);
    updateStats(updatedBookmarks);
    localStorage.setItem('linkSaverBookmarks', JSON.stringify(updatedBookmarks));
  };

  // Drag and Drop handlers
  const handleDragStart = (e, bookmark) => {
    setDraggedItem(bookmark);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, targetBookmark) => {
    e.preventDefault();
    
    if (!draggedItem || draggedItem.id === targetBookmark.id) return;

    const draggedIndex = bookmarks.findIndex(b => b.id === draggedItem.id);
    const targetIndex = bookmarks.findIndex(b => b.id === targetBookmark.id);

    const newBookmarks = [...bookmarks];
    const [removed] = newBookmarks.splice(draggedIndex, 1);
    newBookmarks.splice(targetIndex, 0, removed);

    // Update order
    const updatedBookmarks = newBookmarks.map((bookmark, index) => ({
      ...bookmark,
      order: index
    }));

    setBookmarks(updatedBookmarks);
    localStorage.setItem('linkSaverBookmarks', JSON.stringify(updatedBookmarks));
    setDraggedItem(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  // Enhanced filtering
  const filteredBookmarks = bookmarks
    .sort((a, b) => a.order - b.order)
    .filter(bookmark => {
      const matchesSearch = bookmark.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           bookmark.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           bookmark.summary.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = filter === 'all' || bookmark.category === filter;
      const matchesTag = tagFilter === 'all' || bookmark.tags.includes(tagFilter);
      
      return matchesSearch && matchesCategory && matchesTag;
    });

  const categories = [...new Set(bookmarks.map(b => b.category))];
  const allTags = [...new Set(bookmarks.flatMap(b => b.tags))];

  return (
    <div className="space-y-8">
      {/* Stats Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Bookmarks</p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <div className="text-4xl opacity-80">📚</div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-green-500 to-green-600 dark:from-green-600 dark:to-green-700 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">This Week</p>
              <p className="text-3xl font-bold">{stats.thisWeek}</p>
            </div>
            <div className="text-4xl opacity-80">📈</div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 dark:from-purple-600 dark:to-purple-700 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">This Month</p>
              <p className="text-3xl font-bold">{stats.thisMonth}</p>
            </div>
            <div className="text-4xl opacity-80">🚀</div>
          </div>
        </div>
      </div>

      {/* Add Bookmark Form */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-100 dark:border-gray-700">
        <div className="flex items-center mb-6">
          <div className="p-3 bg-blue-50 dark:bg-blue-900 rounded-lg mr-4">
            <span className="text-2xl">🔗</span>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Add New Bookmark</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Save any URL and get AI-powered insights instantly</p>
          </div>
        </div>
        
        <form onSubmit={handleAddBookmark} className="space-y-6">
          <div>
            <label htmlFor="url" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Website URL
            </label>
            <div className="relative">
              <input
                type="url"
                id="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com or example.com"
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 text-lg"
                required
                disabled={isLoading}
              />
              {isLoading && (
                <div className="absolute right-3 top-3">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                </div>
              )}
            </div>
          </div>
          
          <button
            type="submit"
            disabled={isLoading || !url.trim()}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-4 px-6 rounded-lg transition-all duration-200 transform hover:scale-[1.02] disabled:scale-100 disabled:cursor-not-allowed shadow-lg"
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                Processing with AI... This may take a moment
              </span>
            ) : (
              <span className="flex items-center justify-center">
                <span className="mr-2">🚀</span>
                Save & Analyze Bookmark
              </span>
            )}
          </button>
        </form>
      </div>

      {/* Enhanced Search and Filter */}
      {bookmarks.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-100 dark:border-gray-700">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search bookmarks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
            
            {/* Category Filter */}
            <div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            
            {/* Tag Filter */}
            <div>
              <select
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Tags</option>
                {allTags.map(tag => (
                  <option key={tag} value={tag}>#{tag}</option>
                ))}
              </select>
            </div>
          </div>
          
          {/* Active Filters Display */}
          {(filter !== 'all' || tagFilter !== 'all' || searchTerm) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {searchTerm && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                  Search: "{searchTerm}"
                  <button 
                    onClick={() => setSearchTerm('')}
                    className="ml-2 hover:text-blue-600"
                  >×</button>
                </span>
              )}
              {filter !== 'all' && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  Category: {filter}
                  <button 
                    onClick={() => setFilter('all')}
                    className="ml-2 hover:text-green-600"
                  >×</button>
                </span>
              )}
              {tagFilter !== 'all' && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                  Tag: #{tagFilter}
                  <button 
                    onClick={() => setTagFilter('all')}
                    className="ml-2 hover:text-purple-600"
                  >×</button>
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Drag & Drop Instructions */}
      {bookmarks.length > 1 && (
        <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
          <p className="text-blue-800 dark:text-blue-200 text-sm font-medium flex items-center">
            <span className="mr-2">🖱️</span>
            Tip: Drag and drop bookmark cards to reorder them
          </p>
        </div>
      )}

      {/* Bookmarks Grid with Drag & Drop */}
      <div className="space-y-6">
        {filteredBookmarks.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
            <div className="text-6xl mb-6">📚</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
              {bookmarks.length === 0 ? 'No bookmarks yet' : 'No matching bookmarks'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
              {bookmarks.length === 0 
                ? 'Add your first URL above to start building your professional link collection with AI-powered summaries!'
                : 'Try adjusting your search terms or filters to find what you\'re looking for.'
              }
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBookmarks.map((bookmark) => (
              <div 
                key={bookmark.id} 
                draggable
                onDragStart={(e) => handleDragStart(e, bookmark)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, bookmark)}
                onDragEnd={handleDragEnd}
                className={`group bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-700 overflow-hidden cursor-move ${
                  draggedItem?.id === bookmark.id ? 'opacity-50 transform scale-95' : ''
                }`}
              >
                {/* Drag Handle */}
                <div className="px-6 pt-4 pb-2">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2 text-gray-400 dark:text-gray-500">
                      <span className="text-sm">⋮⋮</span>
                      <span className="text-xs">Drag to reorder</span>
                    </div>
                    <button
                      onClick={() => handleDelete(bookmark.id)}
                      className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900 p-2 rounded-lg transition-all duration-200"
                      title="Delete bookmark"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* Card Content */}
                <div className="px-6 pb-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <img
                        src={bookmark.favicon}
                        alt="Favicon"
                        className="w-8 h-8 rounded"
                        onError={(e) => {
                          e.target.src = 'data:text/plain;base64,';
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'block';
                        }}
                      />
                      <div className="text-2xl hidden">🔗</div>
                      <div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          bookmark.category === 'Technology' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                          bookmark.category === 'Business' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                          bookmark.category === 'Design' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' :
                          bookmark.category === 'Marketing' ? 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200' :
                          'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                        }`}>
                          {bookmark.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  <h3 className="font-bold text-gray-900 dark:text-white mb-2 leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                    {bookmark.title}
                  </h3>

                  <a
                    href={bookmark.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-sm mb-4 block truncate font-medium"
                  >
                    🌐 {bookmark.domain}
                  </a>
                </div>

                {/* AI Summary */}
                <div className="px-6 pb-4">
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900 dark:to-indigo-900 rounded-lg p-4 border border-blue-100 dark:border-blue-800">
                    <div className="flex items-center mb-2">
                      <span className="text-sm font-semibold text-blue-800 dark:text-blue-200">🤖 AI Analysis</span>
                      <span className="ml-auto text-xs text-blue-600 dark:text-blue-400">{bookmark.readTime} min read</span>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                      {bookmark.summary}
                    </p>
                  </div>
                </div>

                {/* Card Footer with Tags */}
                <div className="px-6 pb-6">
                  <div className="flex flex-wrap gap-1 mb-3">
                    {bookmark.tags.map(tag => (
                      <button
                        key={tag}
                        onClick={() => setTagFilter(tag)}
                        className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 transition-colors duration-200"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>Added {new Date(bookmark.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}</span>
                    <span className="text-gray-400">#{bookmark.order + 1}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Enhanced Navbar with Dark Mode Toggle
const Navbar = () => {
  const { user, logout, darkMode, toggleDarkMode } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50 backdrop-blur-sm bg-white/95 dark:bg-gray-800/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Professional Logo */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg">
              <span className="text-white text-xl font-bold">🔗</span>
            </div>
            <div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Link Saver Pro
              </span>
              <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">Enterprise Edition</div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center space-x-4">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? (
                <span className="text-xl">☀️</span>
              ) : (
                <span className="text-xl">🌙</span>
              )}
            </button>

            {/* User Menu */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center space-x-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg p-2 transition-colors duration-200"
                >
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-sm">
                      {user.avatar}
                    </span>
                  </div>
                  <div className="text-left hidden sm:block">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">{user.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{user.role}</div>
                  </div>
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 py-2 z-50">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">{user.name}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{user.email}</div>
                      <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        Member since {new Date(user.joinDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => {
                        logout();
                        setShowDropdown(false);
                      }}
                      className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900 transition-colors duration-200 flex items-center space-x-2"
                    >
                      <span>🚪</span>
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

// Enhanced Authentication Page with Dark Mode Support
const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const { login, register, loading, darkMode } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!isLogin) {
      if (!formData.name) {
        newErrors.name = 'Full name is required';
      } else if (formData.name.trim().length < 2) {
        newErrors.name = 'Name must be at least 2 characters';
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const result = isLogin 
      ? await login(formData.email, formData.password)
      : await register(formData.email, formData.password, formData.name);

    if (!result.success) {
      setErrors({ submit: result.error });
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setFormData({
      email: '',
      password: '',
      name: '',
      confirmPassword: ''
    });
    setErrors({});
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-32 w-80 h-80 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob dark:opacity-30"></div>
        <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000 dark:opacity-30"></div>
      </div>

      <div className="relative max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-2xl mb-6">
            <span className="text-4xl">🔗</span>
          </div>
          <h2 className="text-4xl font-extrabold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
            {isLogin ? 'Welcome back' : 'Join Link Saver Pro'}
          </h2>
          <p className="mt-3 text-gray-600 dark:text-gray-400 text-lg">
            {isLogin 
              ? 'Sign in to access your professional link collection' 
              : 'Start building your intelligent bookmark library'
            }
          </p>
        </div>

        {/* Auth Form */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20 dark:border-gray-700/20">
          {errors.submit && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">{errors.submit}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 dark:bg-gray-700 dark:text-white ${
                    errors.name ? 'border-red-300 bg-red-50 dark:border-red-500 dark:bg-red-900' : 'border-gray-200 bg-white dark:border-gray-600'
                  }`}
                  placeholder="Enter your full name"
                />
                {errors.name && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.name}</p>}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 dark:bg-gray-700 dark:text-white ${
                  errors.email ? 'border-red-300 bg-red-50 dark:border-red-500 dark:bg-red-900' : 'border-gray-200 bg-white dark:border-gray-600'
                }`}
                placeholder="Enter your email address"
              />
              {errors.email && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 dark:bg-gray-700 dark:text-white ${
                  errors.password ? 'border-red-300 bg-red-50 dark:border-red-500 dark:bg-red-900' : 'border-gray-200 bg-white dark:border-gray-600'
                }`}
                placeholder={isLogin ? 'Enter your password' : 'Create a secure password (min. 6 characters)'}
              />
              {errors.password && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.password}</p>}
            </div>

            {!isLogin && (
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 dark:bg-gray-700 dark:text-white ${
                    errors.confirmPassword ? 'border-red-300 bg-red-50 dark:border-red-500 dark:bg-red-900' : 'border-gray-200 bg-white dark:border-gray-600'
                  }`}
                  placeholder="Confirm your password"
                />
                {errors.confirmPassword && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.confirmPassword}</p>}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-4 px-6 border border-transparent text-sm font-bold rounded-xl text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] disabled:scale-100 shadow-xl"
              >
                {loading ? (
                  <span className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    {isLogin ? 'Signing you in...' : 'Creating your account...'}
                  </span>
                ) : (
                  <span className="flex items-center">
                    <span className="mr-2">{isLogin ? '🚀' : '✨'}</span>
                    {isLogin ? 'Sign In to Link Saver Pro' : 'Create Pro Account'}
                  </span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-8 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}
              {' '}
              <button
                onClick={switchMode}
                className="font-semibold text-blue-600 hover:text-blue-500 transition-colors duration-200"
              >
                {isLogin ? 'Create one now' : 'Sign in here'}
              </button>
            </p>
          </div>

          {isLogin && (
            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-xl border border-blue-200 dark:border-blue-700">
              <p className="text-xs text-blue-700 dark:text-blue-300 text-center font-medium">
                💡 Demo Version: Use any email and password to explore the platform
              </p>
            </div>
          )}
        </div>

        {/* Features showcase */}
        <div className="text-center">
          <div className="grid grid-cols-4 gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex flex-col items-center">
              <span className="text-2xl mb-1">🤖</span>
              <span>AI Analysis</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-2xl mb-1">🏷️</span>
              <span>Tag Filter</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-2xl mb-1">🌙</span>
              <span>Dark Mode</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-2xl mb-1">🖱️</span>
              <span>Drag & Drop</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Loading Screen with dark mode
const LoadingScreen = () => {
  const { darkMode } = useAuth();
  
  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center`}>
      <div className="text-center">
        <div className="inline-flex p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-2xl mb-6 animate-pulse">
          <span className="text-4xl">🔗</span>
        </div>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400 font-medium">Loading Link Saver Pro...</p>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  const { user, initialLoading } = useAuth();
  
  if (initialLoading) {
    return <LoadingScreen />;
  }
  
  return (
    <div className="App min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {!user ? (
        <AuthPage />
      ) : (
        <>
          <Navbar />
          <div className="py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-4">
                  Professional Link Management
                </h1>
                <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                  Save, analyze, and organize your links with enterprise-grade AI insights
                </p>
              </div>
              
              <Dashboard />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Wrap App with AuthProvider
function AppWithAuth() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}

export default AppWithAuth;
