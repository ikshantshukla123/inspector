import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function ProductDetailsPage() {
  const { itemCode } = useParams(); // This will capture the :itemCode parameter
  const [vendor, setVendor] = useState(null);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(false); // Changed to false
  const [manualItemCode, setManualItemCode] = useState(itemCode || '');
  const [error, setError] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('testing');
  const navigate = useNavigate();

  // Test connection on component mount
  useEffect(() => {
    const testConnection = async () => {
      try {
        console.log('🔗 Testing Supabase connection on mount...');
        setConnectionStatus('testing');
        
        // Simple connection test
        const { data, error, count } = await supabase
          .from('vendors')
          .select('item_code, vendor_id, name', { count: 'exact' })
          .limit(3);
        
        if (error) {
          console.error('❌ Connection failed:', error);
          setConnectionStatus('error');
          setError(`Connection failed: ${error.message}`);
        } else {
          console.log('✅ Connection successful! Sample data:', data);
          console.log('📊 Total records:', count);
          setConnectionStatus('connected');
          
          // If we have an itemCode from URL, search for it
          if (itemCode) {
            fetchProductByItemCode(itemCode);
          }
        }
      } catch (err) {
        console.error('💥 Connection error:', err);
        setConnectionStatus('error');
        setError(`Connection error: ${err.message}`);
      }
    };
    
    testConnection();
  }, [itemCode]);

  const fetchProductByItemCode = async (code) => {
    if (!code) {
      setError('Please enter an item code');
      return;
    }

    console.log('🚀 Starting search for:', code);
    setLoading(true);
    setError(null);
    
    try {
      // First, test the connection and get sample data
      console.log('🔗 Testing database connection...');
      const { data: sampleData, error: sampleError } = await supabase
        .from('vendors')
        .select('item_code, vendor_id, name, item_type')
        .limit(5);
      
      if (sampleError) {
        console.error('❌ Connection failed:', sampleError);
        throw new Error(`Database connection failed: ${sampleError.message}`);
      }
      
      console.log('✅ Connection successful! Sample data:', sampleData);
      console.log('📝 Available item codes:', sampleData?.map(item => item.item_code).filter(Boolean));
      
      // Strategy 1: Exact match on item_code
      console.log('🎯 Trying exact match for:', code);
      let { data: products, error: fetchError } = await supabase
        .from('vendors')
        .select('*')
        .eq('item_code', code);
      
      console.log('📋 Exact match results:', { products, error: fetchError });
      
      // Strategy 2: Case-insensitive search
      if (!products || products.length === 0) {
        console.log('🔤 Trying case-insensitive search...');
        const { data: products2, error: fetchError2 } = await supabase
          .from('vendors')
          .select('*')
          .ilike('item_code', code);
        
        console.log('📋 Case-insensitive results:', { products: products2, error: fetchError2 });
        products = products2;
        fetchError = fetchError2;
      }
      
      // Strategy 3: Search by vendor_id
      if (!products || products.length === 0) {
        console.log('🆔 Trying vendor_id search...');
        const { data: products3, error: fetchError3 } = await supabase
          .from('vendors')
          .select('*')
          .eq('vendor_id', code);
        
        console.log('📋 Vendor ID results:', { products: products3, error: fetchError3 });
        products = products3;
        fetchError = fetchError3;
      }
      
      // Strategy 4: Partial search across multiple fields
      if (!products || products.length === 0) {
        console.log('🔍 Trying partial search...');
        const { data: products4, error: fetchError4 } = await supabase
          .from('vendors')
          .select('*')
          .or(`item_code.ilike.%${code}%,vendor_id.ilike.%${code}%,name.ilike.%${code}%`);
        
        console.log('📋 Partial search results:', { products: products4, error: fetchError4 });
        products = products4;
        fetchError = fetchError4;
      }
      
      if (fetchError) {
        console.error('❌ Database query error:', fetchError);
        throw new Error(`Query failed: ${fetchError.message}`);
      }
      
      if (!products || products.length === 0) {
        const availableCodes = sampleData?.map(item => item.item_code).filter(Boolean).join(', ') || 'None found';
        const errorMsg = `❌ No product found with code: "${code}". Available codes: ${availableCodes}`;
        console.log(errorMsg);
        setError(errorMsg);
        setVendor(null);
      } else {
        console.log('✅ SUCCESS! Found product:', products[0]);
        setVendor(products[0]);
        setError(null);
        
        // Fetch related inspections
        if (products[0].item_uid) {
          console.log('📋 Fetching inspections for item_uid:', products[0].item_uid);
          const { data: inspData, error: inspError } = await supabase
            .from('inspections')
            .select('*')
            .eq('item_uid', products[0].item_uid)
            .order('created_at', { ascending: false });
          
          console.log('📋 Inspection results:', { inspData, inspError });
          setInspections(inspData || []);
        }
      }
    } catch (err) {
      console.error('💥 SEARCH ERROR:', err);
      setError(`Search failed: ${err.message}. Please check console for details.`);
      setVendor(null);
    } finally {
      setLoading(false);
      console.log('🏁 Search completed');
    }
  };

  const handleSearch = () => {
    console.log('🔍 Button clicked! Manual item code:', manualItemCode);
    if (!manualItemCode.trim()) {
      setError('Please enter an item code before searching');
      return;
    }
    fetchProductByItemCode(manualItemCode.trim());
  };

  const handleUpdateInspection = () => {
    if (vendor) {
      navigate(`/update-inspection/${vendor.item_code || vendor.vendor_id}`);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      <span className="ml-3 text-blue-900 text-lg">Loading product details...</span>
    </div>
  );
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-800 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            🚆 <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Railway Product Inspector</span>
          </h1>
          <p className="text-blue-200 text-lg">Advanced Product Search & Inspection System</p>
        </div>

        {/* Search Section */}
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 p-8 mb-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            🔍 <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Product Search</span>
          </h2>
          
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <input
                type="text"
                value={manualItemCode}
                onChange={(e) => setManualItemCode(e.target.value)}
                placeholder="Enter Item Code (e.g., FN-005, RL-005, RC-011)"
                className="w-full px-6 py-4 bg-white/10 backdrop-blur-lg border border-white/30 rounded-2xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all text-lg"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-semibold text-lg hover:from-blue-600 hover:to-purple-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 shadow-lg"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  Searching...
                </div>
              ) : (
                'Search Product'
              )}
            </button>
          </div>
          
          {error && (
            <div className="bg-red-500/20 backdrop-blur-lg border border-red-400/30 rounded-2xl p-6 mb-6">
              <p className="text-red-200 font-medium mb-2">❌ {error}</p>
              <p className="text-red-300 text-sm mb-3">
                📝 Try these sample codes: <strong className="text-red-100">FN-005, RL-005, RC-011, RC-010, BP-004</strong>
              </p>
              <p className="text-blue-200 text-xs">
                💡 Open browser console (F12) to see detailed search logs
              </p>
            </div>
          )}
          
          {/* Connection Status */}
          <div className="bg-gray-800/50 backdrop-blur-lg rounded-2xl border border-gray-600/30 p-4">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-blue-300">🔍 Search Engine:</span>
                <span className="text-white font-medium">4-Strategy Fallback</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-blue-300">📊 Database:</span>
                <span className="text-white font-medium">Supabase/vendors</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-blue-300">Connection:</span>
                {connectionStatus === 'testing' && <span className="text-yellow-400 flex items-center gap-1"><div className="animate-pulse w-2 h-2 bg-yellow-400 rounded-full"></div>Testing...</span>}
                {connectionStatus === 'connected' && <span className="text-green-400 flex items-center gap-1"><div className="w-2 h-2 bg-green-400 rounded-full"></div>Connected</span>}
                {connectionStatus === 'error' && <span className="text-red-400 flex items-center gap-1"><div className="w-2 h-2 bg-red-400 rounded-full"></div>Failed</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Product Details */}
        {vendor ? (
          <div className="space-y-8">
            {/* Product Header */}
            <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 backdrop-blur-lg rounded-3xl border border-white/20 p-8 shadow-2xl">
              <h3 className="text-3xl font-bold text-white mb-4 flex items-center gap-3">
                🏢 <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">{vendor.name || vendor.item_code}</span>
              </h3>
              <div className="flex flex-wrap gap-6 text-lg">
                <div className="flex items-center gap-2 bg-blue-500/20 backdrop-blur-lg px-4 py-2 rounded-full border border-blue-400/30">
                  <span className="text-blue-300">🏷️ Code:</span>
                  <span className="text-white font-bold">{vendor.item_code}</span>
                </div>
                <div className="flex items-center gap-2 bg-purple-500/20 backdrop-blur-lg px-4 py-2 rounded-full border border-purple-400/30">
                  <span className="text-purple-300">🏢 Type:</span>
                  <span className="text-white font-bold">{vendor.item_type}</span>
                </div>
                <div className="flex items-center gap-2 bg-green-500/20 backdrop-blur-lg px-4 py-2 rounded-full border border-green-400/30">
                  <span className="text-green-300">🏭 Factory:</span>
                  <span className="text-white font-bold">{vendor.factory_name}</span>
                </div>
              </div>
            </div>

            {/* Information Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Basic Information */}
              <div className="bg-blue-500/10 backdrop-blur-lg rounded-3xl border border-blue-400/30 p-8 shadow-xl">
                <h4 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  📋 <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Basic Info</span>
                </h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-blue-400/20">
                    <span className="text-blue-200 font-medium">Vendor ID:</span>
                    <span className="text-white font-bold">{vendor.vendor_id || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-blue-400/20">
                    <span className="text-blue-200 font-medium">Name:</span>
                    <span className="text-white font-bold">{vendor.name || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-blue-400/20">
                    <span className="text-blue-200 font-medium">Item Code:</span>
                    <span className="text-cyan-400 font-bold text-lg">{vendor.item_code || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-blue-400/20">
                    <span className="text-blue-200 font-medium">Item Type:</span>
                    <span className="bg-blue-500/30 text-blue-100 px-3 py-1 rounded-full text-sm font-medium">
                      {vendor.item_type || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-blue-200 font-medium">Category:</span>
                    <span className="text-white font-bold">{vendor.category || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Manufacturing Details */}
              <div className="bg-green-500/10 backdrop-blur-lg rounded-3xl border border-green-400/30 p-8 shadow-xl">
                <h4 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  🏭 <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">Manufacturing</span>
                </h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-green-400/20">
                    <span className="text-green-200 font-medium">Factory Name:</span>
                    <span className="text-white font-bold">{vendor.factory_name || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-green-400/20">
                    <span className="text-green-200 font-medium">Location:</span>
                    <span className="text-white font-bold">{vendor.factory_location || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-green-400/20">
                    <span className="text-green-200 font-medium">Manufactured:</span>
                    <span className="text-white font-bold">
                      {vendor.manufac_datetime ? new Date(vendor.manufac_datetime).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-green-400/20">
                    <span className="text-green-200 font-medium">Warranty Period:</span>
                    <span className="text-emerald-400 font-bold">{vendor.warrnaty_period || 'N/A'} years</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-green-200 font-medium">Batch ID:</span>
                    <span className="text-white font-bold text-xs break-all">{vendor.batch_uid || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="bg-purple-500/10 backdrop-blur-lg rounded-3xl border border-purple-400/30 p-8 shadow-xl">
                <h4 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  ⚙️ <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Technical</span>
                </h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-purple-400/20">
                    <span className="text-purple-200 font-medium">Item UID:</span>
                    <span className="text-white font-bold text-xs break-all">{vendor.item_uid || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-purple-400/20">
                    <span className="text-purple-200 font-medium">Material:</span>
                    <span className="text-white font-bold">{vendor.material || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-purple-400/20">
                    <span className="text-purple-200 font-medium">Specifications:</span>
                    <span className="text-white font-bold">{vendor.specifications || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-purple-400/20">
                    <span className="text-purple-200 font-medium">Weight:</span>
                    <span className="text-white font-bold">{vendor.weight || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-purple-200 font-medium">Dimensions:</span>
                    <span className="text-white font-bold">{vendor.dimensions || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Warranty Status */}
            {vendor.manufac_datetime && vendor.warrnaty_period && (
              <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-lg rounded-3xl border border-yellow-400/30 p-8 shadow-xl">
                <h4 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  🛡️ <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">Warranty Status</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center bg-yellow-500/10 backdrop-blur-lg rounded-2xl border border-yellow-400/30 p-6">
                    <div className="text-3xl font-bold text-yellow-400 mb-2">
                      {new Date(vendor.manufac_datetime).toLocaleDateString()}
                    </div>
                    <div className="text-yellow-200">Manufacturing Date</div>
                  </div>
                  <div className="text-center bg-orange-500/10 backdrop-blur-lg rounded-2xl border border-orange-400/30 p-6">
                    <div className="text-3xl font-bold text-orange-400 mb-2">
                      {new Date(new Date(vendor.manufac_datetime).setFullYear(
                        new Date(vendor.manufac_datetime).getFullYear() + vendor.warrnaty_period
                      )).toLocaleDateString()}
                    </div>
                    <div className="text-orange-200">Warranty Expiry</div>
                  </div>
                  <div className="text-center bg-blue-500/10 backdrop-blur-lg rounded-2xl border border-blue-400/30 p-6">
                    <div className="text-3xl font-bold text-cyan-400 mb-2">
                      {Math.ceil((new Date(new Date(vendor.manufac_datetime).setFullYear(
                        new Date(vendor.manufac_datetime).getFullYear() + vendor.warrnaty_period
                      )).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))}
                    </div>
                    <div className="text-cyan-200">Days Remaining</div>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <button
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 px-12 rounded-3xl hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 text-xl font-bold shadow-2xl border border-white/20 backdrop-blur-lg"
                onClick={handleUpdateInspection}
              >
                <span className="flex items-center gap-3">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Start New Inspection
                </span>
              </button>
              
              <button
                className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 px-12 rounded-3xl hover:from-green-700 hover:to-emerald-700 transition-all transform hover:scale-105 text-xl font-bold shadow-2xl border border-white/20 backdrop-blur-lg"
                onClick={() => navigate(`/update-condition/${vendor.item_code || vendor.vendor_id}`)}
              >
                <span className="flex items-center gap-3">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Update Current Condition
                </span>
              </button>
            </div>

            {/* Complete Data Display */}
            <div className="bg-gray-800/50 backdrop-blur-lg rounded-3xl border border-gray-600/30 p-8 shadow-xl">
              <h4 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                📊 <span className="bg-gradient-to-r from-gray-400 to-gray-200 bg-clip-text text-transparent">Complete Database Record</span>
              </h4>
              <details>
                <summary className="cursor-pointer text-cyan-400 hover:text-cyan-300 font-medium mb-4 text-lg">
                  Click to view all available fields from database
                </summary>
                <pre className="bg-gray-900/80 text-green-400 p-6 rounded-2xl text-sm overflow-auto max-h-96 border border-gray-600/30">
                  {JSON.stringify(vendor, null, 2)}
                </pre>
              </details>
            </div>

            {/* Inspection History */}
            {inspections.length > 0 && (
              <div className="bg-indigo-500/10 backdrop-blur-lg rounded-3xl border border-indigo-400/30 p-8 shadow-xl">
                <h4 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  📋 <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Inspection History</span>
                </h4>
                <div className="overflow-x-auto">
                  <table className="min-w-full bg-gray-900/50 backdrop-blur-lg rounded-2xl overflow-hidden border border-gray-600/30">
                    <thead className="bg-indigo-600/30">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-bold text-indigo-200 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-4 text-left text-sm font-bold text-indigo-200 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-left text-sm font-bold text-indigo-200 uppercase tracking-wider">Remarks</th>
                        <th className="px-6 py-4 text-left text-sm font-bold text-indigo-200 uppercase tracking-wider">Image</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-600/30">
                      {inspections.map((insp, index) => (
                        <tr key={insp.id} className={index % 2 === 0 ? 'bg-gray-800/30' : 'bg-gray-900/30'}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                            {new Date(insp.created_at || insp.last_inspection_date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                              insp.current_status === 'OK' ? 'bg-green-500/20 text-green-400 border border-green-400/30' :
                              insp.current_status === 'Damaged' ? 'bg-red-500/20 text-red-400 border border-red-400/30' :
                              insp.current_status === 'Needs Repair' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-400/30' :
                              'bg-gray-500/20 text-gray-400 border border-gray-400/30'
                            }`}>
                              {insp.current_status || 'Unknown'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-300">
                            <div className="max-w-xs truncate" title={insp.remarks}>
                              {insp.remarks || '—'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {insp.current_image_url ? (
                              <a 
                                href={insp.current_image_url} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="text-cyan-400 hover:text-cyan-300 underline"
                              >
                                View Image
                              </a>
                            ) : (
                              <span className="text-gray-500">No image</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : (
          !loading && (
            <div className="text-center py-20">
              <div className="bg-gray-800/50 backdrop-blur-lg rounded-3xl border border-gray-600/30 p-12 shadow-2xl max-w-2xl mx-auto">
                <div className="text-6xl mb-6">🔍</div>
                <div className="text-gray-300 text-2xl font-bold mb-4">No product selected</div>
                <p className="text-gray-400 mb-6 text-lg">
                  Enter an item code above to search for product details.
                </p>
                <div className="bg-blue-500/10 backdrop-blur-lg rounded-2xl border border-blue-400/30 p-6">
                  <p className="text-blue-300 font-medium mb-2">Available sample codes:</p>
                  <p className="text-cyan-400 font-mono text-lg">
                    FN-005, RL-005, RC-011, RC-010, BP-004, RL-010, RJ-009, FP-020, FP-001, RL-001, FP-002
                  </p>
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
