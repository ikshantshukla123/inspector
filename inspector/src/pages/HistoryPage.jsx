import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function HistoryPage({ inspector }) {
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      setLoading(true);
      const { data } = await supabase
        .from('inspections')
        .select('*')
        .eq('inspector_id', inspector.inspector_id)
        .order('last_inspection_date', { ascending: false });
      setInspections(data || []);
      setLoading(false);
    }
    fetchHistory();
  }, [inspector]);

  if (loading) return <div className="text-center text-blue-900">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto bg-white rounded shadow p-8 text-black">
      <h2 className="text-2xl font-bold mb-4 text-blue-900">Inspection History</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-blue-100">
              <th className="px-2 py-1">Date</th>
              <th className="px-2 py-1">Item UID</th>
              <th className="px-2 py-1">Status</th>
              <th className="px-2 py-1">Remarks</th>
              <th className="px-2 py-1">Image</th>
            </tr>
          </thead>
          <tbody>
            {inspections.map((insp) => (
              <tr key={insp.id} className="border-b">
                <td className="px-2 py-1">{new Date(insp.last_inspection_date).toLocaleDateString()}</td>
                <td className="px-2 py-1">{insp.item_uid}</td>
                <td className="px-2 py-1">{insp.current_status}</td>
                <td className="px-2 py-1">{insp.remarks}</td>
                <td className="px-2 py-1">
                  {insp.current_image_url ? (
                    <a href={insp.current_image_url} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">View</a>
                  ) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
