import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function TestPage() {
  const [vendorsData, setVendorsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function testConnection() {
      setLoading(true);
      try {
        // Test basic connection and fetch first 5 vendors
        const { data, error } = await supabase
          .from('vendors')
          .select('*')
          .limit(5);
        
        if (error) {
          console.error('Supabase error:', error);
          setError(error.message);
        } else {
          console.log('Vendors data fetched successfully:', data);
          setVendorsData(data || []);
        }
      } catch (err) {
        console.error('Connection error:', err);
        setError(err.message);
      }
      setLoading(false);
    }
    
    testConnection();
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <h2 className="text-2xl font-bold mb-4">Testing Supabase Connection...</h2>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <h2 className="text-2xl font-bold mb-4 text-red-600">Connection Error</h2>
        <div className="bg-red-50 border border-red-200 rounded p-4">
          <p className="text-red-800">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h2 className="text-2xl font-bold mb-4 text-green-600">✅ Supabase Connection Working!</h2>
      
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2">Vendors Table Data (First 5 rows):</h3>
        <p className="text-gray-600 mb-4">Total records found: {vendorsData.length}</p>
        
        {vendorsData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200 rounded-lg">
              <thead className="bg-gray-50">
                <tr>
                  {Object.keys(vendorsData[0]).map(column => (
                    <th key={column} className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {vendorsData.map((vendor, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    {Object.values(vendor).map((value, colIndex) => (
                      <td key={colIndex} className="px-4 py-2 text-sm text-gray-900 max-w-xs truncate">
                        {value ? String(value) : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
            <p className="text-yellow-800">No data found in vendors table</p>
          </div>
        )}
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-2">Test Item Code Search:</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vendorsData.slice(0, 3).map((vendor, index) => (
            <div key={index} className="bg-blue-50 border border-blue-200 rounded p-4">
              <h4 className="font-medium text-blue-900 mb-2">Test Vendor {index + 1}</h4>
              <div className="text-sm space-y-1">
                <div><strong>ID:</strong> {vendor.id || 'N/A'}</div>
                <div><strong>Item Code:</strong> {vendor.item_code || 'N/A'}</div>
                <div><strong>Item UID:</strong> {vendor.item_uid || 'N/A'}</div>
                <div><strong>Type:</strong> {vendor.item_type || 'N/A'}</div>
              </div>
              {vendor.item_code && (
                <a 
                  href={`/product/code/${encodeURIComponent(vendor.item_code)}`}
                  className="inline-block mt-2 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                >
                  Test Search: {vendor.item_code}
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}