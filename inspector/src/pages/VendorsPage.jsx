import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [sortBy, setSortBy] = useState('item_code');
  const [sortOrder, setSortOrder] = useState('asc');
  const navigate = useNavigate();

  useEffect(() => {
    fetchVendors();
  }, [sortBy, sortOrder]);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('vendors')
        .select('*')
        .order(sortBy, { ascending: sortOrder === 'asc' });

      const { data, error } = await query;
      
      if (error) {
        console.error('Error fetching vendors:', error);
      } else {
        setVendors(data || []);
      }
    } catch (err) {
      console.error('Error:', err);
    }
    setLoading(false);
  };

  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch = 
      vendor.item_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.item_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.factory_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.factory_location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.item_id?.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.item_uid?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === '' || vendor.item_type === filterType;
    
    return matchesSearch && matchesFilter;
  });

  const handleViewDetails = (vendor) => {
    if (vendor.item_code) {
      navigate(`/product/code/${encodeURIComponent(vendor.item_code)}`);
    } else if (vendor.item_uid) {
      navigate(`/product/${vendor.item_uid}`);
    } else if (vendor.item_id) {
      navigate(`/product/id/${vendor.item_id}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
        <span className="ml-3 text-blue-900 text-lg">Loading vendors...</span>
      </div>
    );
  }

  const uniqueTypes = [...new Set(vendors.map(v => v.item_type).filter(Boolean))];

  return (
    <div className="max-w-7xl mx-auto bg-white rounded-lg shadow-lg p-6 text-black">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-blue-900 mb-4">All Vendors</h2>
        <p className="text-gray-600 mb-4">Browse and search through all vendor records in the database</p>
        
        {/* Search and Filter Controls */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by Item Code, Type, Factory Name, Location, or UID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            >
              <option value="">All Types</option>
              {uniqueTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split('-');
                setSortBy(field);
                setSortOrder(order);
              }}
              className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            >
              <option value="item_code-asc">Item Code (A-Z)</option>
              <option value="item_code-desc">Item Code (Z-A)</option>
              <option value="item_type-asc">Type (A-Z)</option>
              <option value="item_type-desc">Type (Z-A)</option>
              <option value="manufac_datetime-desc">Newest First</option>
              <option value="manufac_datetime-asc">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="mb-4 text-gray-600">
        Showing {filteredVendors.length} of {vendors.length} vendors
      </div>

      {/* Vendors Grid */}
      {filteredVendors.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-2">No vendors found</div>
          <div className="text-gray-400">Try adjusting your search criteria</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVendors.map((vendor) => (
            <div
              key={vendor.id || vendor.item_code || vendor.item_id}
              className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer"
              onClick={() => handleViewDetails(vendor)}
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-semibold text-lg text-blue-900">
                  {vendor.item_code || vendor.item_id || 'N/A'}
                </h3>
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                  {vendor.item_type || 'Unknown'}
                </span>
              </div>
              
              <div className="space-y-2 text-sm">
                {vendor.item_code && (
                  <div>
                    <span className="font-medium">Code:</span> {vendor.item_code}
                  </div>
                )}
                {vendor.item_uid && (
                  <div>
                    <span className="font-medium">UID:</span> {vendor.item_uid}
                  </div>
                )}
                {vendor.batch_uid && (
                  <div>
                    <span className="font-medium">Batch:</span> {vendor.batch_uid}
                  </div>
                )}
                {vendor.factory_name && (
                  <div>
                    <span className="font-medium">Factory:</span> {vendor.factory_name}
                  </div>
                )}
                {vendor.factory_location && (
                  <div>
                    <span className="font-medium">Location:</span> {vendor.factory_location}
                  </div>
                )}
                {vendor.manufac_datetime && (
                  <div>
                    <span className="font-medium">Manufactured:</span>{' '}
                    {new Date(vendor.manufac_datetime).toLocaleDateString()}
                  </div>
                )}
              </div>
              
              <button className="mt-4 w-full bg-blue-900 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
                View Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}