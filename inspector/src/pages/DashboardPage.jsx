import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [itemCode, setItemCode] = React.useState('');
  const [error, setError] = React.useState('');

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!itemCode.trim()) {
      setError('Please enter an item code');
      return;
    }
    setError('');
    navigate(`/product/code/${encodeURIComponent(itemCode.trim())}`);
  };

  return (
    <div className="max-w-4xl mx-auto mt-10 bg-white rounded-lg shadow-lg p-8 text-black">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-blue-900 mb-2">Inspector Dashboard</h2>
        <p className="text-gray-600">Choose an option to get started with your inspection tasks</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* QR Scan Card */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg border-2 border-blue-200">
          <div className="text-center">
            <div className="bg-blue-900 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h2M4 4h4m12 0h2M4 20h4m12 0h2" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-blue-900 mb-2">QR Code Scanner</h3>
            <p className="text-gray-600 mb-4">Scan a product QR code for instant access</p>
            <button
              className="bg-blue-900 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-all transform hover:scale-105 text-lg font-semibold w-full"
              onClick={() => navigate('/scan')}
            >
              Scan QR Code
            </button>
          </div>
        </div>

        {/* Browse Vendors Card */}
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border-2 border-green-200">
          <div className="text-center">
            <div className="bg-green-700 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-green-800 mb-2">Browse All Vendors</h3>
            <p className="text-gray-600 mb-4">View and search through all vendor records</p>
            <button
              className="bg-green-700 text-white py-3 px-6 rounded-lg hover:bg-green-600 transition-all transform hover:scale-105 text-lg font-semibold w-full"
              onClick={() => navigate('/vendors')}
            >
              Browse Vendors
            </button>
          </div>
        </div>
      </div>

      {/* Manual Entry Section */}
      <div className="bg-gray-50 p-6 rounded-lg border-2 border-gray-200 mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">Manual Entry</h3>
        <form onSubmit={handleManualSubmit} className="max-w-md mx-auto">
          <div className="flex flex-col gap-3">
            <input
              type="text"
              placeholder="Enter Item Code manually"
              value={itemCode}
              onChange={e => setItemCode(e.target.value)}
              className="border-2 border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
            />
            {error && <div className="text-red-600 text-sm bg-red-50 p-2 rounded">{error}</div>}
            <button
              type="submit"
              className="bg-blue-700 text-white py-3 rounded-lg hover:bg-blue-900 transition-all font-semibold"
            >
              Get Product by Item Code
            </button>
          </div>
        </form>
      </div>

      {/* History Section */}
      <div className="text-center">
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            className="bg-gray-800 text-white py-3 px-8 rounded-lg hover:bg-gray-700 transition-all transform hover:scale-105 text-lg font-semibold inline-flex items-center gap-2"
            onClick={() => navigate('/history')}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            View Past Records
          </button>
          
          <button
            className="bg-purple-600 text-white py-3 px-6 rounded-lg hover:bg-purple-700 transition-all text-sm font-medium"
            onClick={() => navigate('/test')}
          >
            🔧 Debug Connection
          </button>
          
          <button
            className="bg-red-600 text-white py-3 px-6 rounded-lg hover:bg-red-700 transition-all text-sm font-medium"
            onClick={() => navigate('/debug')}
          >
            🔍 Full Database Debug
          </button>
        </div>
      </div>
    </div>
  );
}
