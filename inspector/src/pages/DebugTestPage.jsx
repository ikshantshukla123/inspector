import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function DebugTestPage() {
  const [connectionStatus, setConnectionStatus] = useState('testing');
  const [allVendors, setAllVendors] = useState([]);
  const [tableStructure, setTableStructure] = useState(null);
  const [searchTest, setSearchTest] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    testEverything();
  }, []);

  const testEverything = async () => {
    try {
      console.log('🔗 Testing complete database access...');
      
      // Test 1: Connection
      setConnectionStatus('testing');
      const { data: testData, error: testError } = await supabase
        .from('vendors')
        .select('*')
        .limit(1);
      
      if (testError) {
        console.error('❌ Connection failed:', testError);
        setConnectionStatus('error');
        return;
      }
      
      setConnectionStatus('connected');
      console.log('✅ Connection successful!');
      
      // Test 2: Get all vendors data
      const { data: vendors, error: vendorError } = await supabase
        .from('vendors')
        .select('*');
      
      if (!vendorError && vendors) {
        setAllVendors(vendors);
        console.log('📊 All vendors data:', vendors);
        console.log('📝 Available item_codes:', vendors.map(v => v.item_code).filter(Boolean));
        
        // Get table structure from first record
        if (vendors.length > 0) {
          setTableStructure(Object.keys(vendors[0]));
          console.log('🏗️ Table structure (columns):', Object.keys(vendors[0]));
        }
      }
      
    } catch (err) {
      console.error('💥 Test error:', err);
      setConnectionStatus('error');
    }
  };

  const testSearch = async (itemCode) => {
    console.log('🔍 Testing search for:', itemCode);
    
    try {
      // Test all possible search strategies
      const searches = [
        { name: 'Exact match', query: supabase.from('vendors').select('*').eq('item_code', itemCode) },
        { name: 'Case insensitive', query: supabase.from('vendors').select('*').ilike('item_code', itemCode) },
        { name: 'Contains search', query: supabase.from('vendors').select('*').ilike('item_code', `%${itemCode}%`) },
        { name: 'All fields search', query: supabase.from('vendors').select('*').or(`item_code.ilike.%${itemCode}%,vendor_id.ilike.%${itemCode}%,name.ilike.%${itemCode}%`) }
      ];
      
      const results = [];
      
      for (const search of searches) {
        const { data, error } = await search.query;
        results.push({
          strategy: search.name,
          data: data || [],
          error: error?.message || null,
          count: data?.length || 0
        });
        console.log(`${search.name}:`, { data, error });
      }
      
      setSearchResults(results);
      
    } catch (err) {
      console.error('Search test error:', err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8 bg-white text-black">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-blue-900 mb-4">🔍 Database Debug Test Page</h1>
        
        {/* Connection Status */}
        <div className={`p-4 rounded-lg mb-6 ${
          connectionStatus === 'connected' ? 'bg-green-100 border-green-500' :
          connectionStatus === 'error' ? 'bg-red-100 border-red-500' : 
          'bg-yellow-100 border-yellow-500'
        } border`}>
          <h3 className="font-semibold">Connection Status: {connectionStatus}</h3>
        </div>
        
        {/* Table Structure */}
        {tableStructure && (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border">
            <h3 className="font-semibold text-blue-900 mb-2">📋 Table Columns:</h3>
            <div className="flex flex-wrap gap-2">
              {tableStructure.map((col) => (
                <span key={col} className="px-2 py-1 bg-blue-200 rounded text-sm">
                  {col}
                </span>
              ))}
            </div>
          </div>
        )}
        
        {/* All Vendors Data */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
          <h3 className="font-semibold text-gray-900 mb-2">📊 All Vendors Data ({allVendors.length} records):</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-200">
                  <th className="border border-gray-300 px-2 py-1 text-left">item_code</th>
                  <th className="border border-gray-300 px-2 py-1 text-left">vendor_id</th>
                  <th className="border border-gray-300 px-2 py-1 text-left">name</th>
                  <th className="border border-gray-300 px-2 py-1 text-left">item_type</th>
                  <th className="border border-gray-300 px-2 py-1 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {allVendors.slice(0, 10).map((vendor, index) => (
                  <tr key={index} className="hover:bg-gray-100">
                    <td className="border border-gray-300 px-2 py-1 font-mono bg-yellow-100">
                      {vendor.item_code || 'NULL'}
                    </td>
                    <td className="border border-gray-300 px-2 py-1">{vendor.vendor_id || 'NULL'}</td>
                    <td className="border border-gray-300 px-2 py-1">{vendor.name || 'NULL'}</td>
                    <td className="border border-gray-300 px-2 py-1">{vendor.item_type || 'NULL'}</td>
                    <td className="border border-gray-300 px-2 py-1">
                      <button 
                        onClick={() => testSearch(vendor.item_code)}
                        className="px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                      >
                        Test Search
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {allVendors.length > 10 && (
            <p className="text-gray-600 mt-2">Showing first 10 records out of {allVendors.length} total records</p>
          )}
        </div>
        
        {/* Manual Search Test */}
        <div className="mb-6 p-4 bg-purple-50 rounded-lg border">
          <h3 className="font-semibold text-purple-900 mb-2">🧪 Manual Search Test:</h3>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={searchTest}
              onChange={(e) => setSearchTest(e.target.value)}
              placeholder="Enter item_code to test..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded"
            />
            <button
              onClick={() => testSearch(searchTest)}
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
            >
              Test Search
            </button>
          </div>
          
          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold">Search Results:</h4>
              {searchResults.map((result, index) => (
                <div key={index} className={`p-3 rounded border ${
                  result.count > 0 ? 'bg-green-100 border-green-300' : 'bg-red-100 border-red-300'
                }`}>
                  <div className="font-semibold">{result.strategy}: {result.count} results</div>
                  {result.error && <div className="text-red-600">Error: {result.error}</div>}
                  {result.data.length > 0 && (
                    <div className="mt-2">
                      <pre className="text-xs bg-white p-2 rounded border overflow-x-auto">
                        {JSON.stringify(result.data[0], null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Raw Data Debug */}
        <details className="mb-6 p-4 bg-gray-100 rounded-lg border">
          <summary className="font-semibold cursor-pointer">🔧 Raw Data Debug (Click to expand)</summary>
          <pre className="mt-4 text-xs bg-white p-4 rounded border overflow-x-auto">
            {JSON.stringify(allVendors, null, 2)}
          </pre>
        </details>
      </div>
    </div>
  );
}