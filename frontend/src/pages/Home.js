import React from 'react';

const Home = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            🚨 HOME COMPONENT WORKING!
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            If you see this, the routing is working but Dashboard has issues
          </p>
        </div>
        
        <div style={{backgroundColor: 'green', color: 'white', padding: '20px', borderRadius: '10px'}}>
          <h2>Direct HTML Test</h2>
          <p>This should definitely show up!</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
