import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function UpdateInspectionPage({ inspector }) {
  const { item_uid } = useParams();
  const [status, setStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [recommandations, setRecommandations] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    let imageUrl = '';
    if (image) {
      const { data, error: uploadError } = await supabase.storage.from('inspection-images').upload(`${item_uid}/${Date.now()}_${image.name}`, image);
      if (uploadError) {
        setError('Image upload failed');
        setLoading(false);
        return;
      }
      imageUrl = data?.path ? supabase.storage.from('inspection-images').getPublicUrl(data.path).publicUrl : '';
    }
    // Get geolocation
    let geo = '';
    if (navigator.geolocation) {
      await new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition((pos) => {
          geo = `${pos.coords.latitude},${pos.coords.longitude}`;
          resolve();
        }, () => resolve());
      });
    }
    // Insert inspection record
    const { error: insertError } = await supabase.from('inspections').insert({
      inspector_id: inspector.inspector_id,
      item_uid,
      current_status: status,
      current_image_url: imageUrl,
      remarks,
      recommandations,
      last_inspection_date: new Date().toISOString(),
      geotag: geo,
      created_at: new Date().toISOString(),
      password: inspector.password
    });
    setLoading(false);
    if (insertError) {
      setError('Failed to update inspection');
    } else {
      navigate(`/product/${item_uid}`);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white rounded shadow p-8 text-black mt-8">
      <h2 className="text-2xl font-bold mb-4 text-blue-900">Update Current Condition</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          type="text"
          placeholder="Current Status"
          value={status}
          onChange={e => setStatus(e.target.value)}
          className="border px-3 py-2 rounded"
          required
        />
        <textarea
          placeholder="Remarks"
          value={remarks}
          onChange={e => setRemarks(e.target.value)}
          className="border px-3 py-2 rounded"
        />
        <textarea
          placeholder="Recommendations"
          value={recommandations}
          onChange={e => setRecommandations(e.target.value)}
          className="border px-3 py-2 rounded"
        />
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleImageChange}
          className="border px-3 py-2 rounded"
        />
        {error && <div className="text-red-600">{error}</div>}
        <button
          type="submit"
          className="bg-blue-900 text-white py-2 rounded hover:bg-blue-700"
          disabled={loading}
        >
          {loading ? 'Updating...' : 'Update'}
        </button>
      </form>
    </div>
  );
}
