import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function UpdateConditionPage() {
  const { itemCode } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Form state
  const [formData, setFormData] = useState({
    condition_assessment: '',
    wear_level: '',
    functionality_status: '',
    safety_status: '',
    environmental_conditions: '',
    temperature: '',
    humidity: '',
    maintenance_required: false,
    maintenance_notes: '',
    detailed_notes: '',
    inspector_recommendations: '',
    current_status: 'OK'
  });

  // Camera state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [cameraError, setCameraError] = useState('');
  
  // Form state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [vendor, setVendor] = useState(null);

  // Fetch vendor details on component mount
  useEffect(() => {
    fetchVendorDetails();
  }, [itemCode]);

  const fetchVendorDetails = async () => {
    try {
      const { data: vendors, error } = await supabase
        .from('vendors')
        .select('*')
        .eq('item_code', itemCode)
        .limit(1);

      if (error) throw error;
      if (vendors && vendors.length > 0) {
        setVendor(vendors[0]);
      }
    } catch (err) {
      console.error('Error fetching vendor details:', err);
    }
  };

  // Start camera
  const startCamera = async () => {
    try {
      setCameraError('');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'environment' // Use back camera on mobile
        }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      setCameraError('Camera access denied or not available. You can still upload a photo using the file input.');
      console.error('Camera error:', err);
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
    }
  };

  // Capture photo from camera
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);
      
      // Convert to blob
      canvas.toBlob((blob) => {
        const file = new File([blob], `inspection_${Date.now()}.jpg`, { type: 'image/jpeg' });
        setCapturedImage({
          file,
          preview: canvas.toDataURL('image/jpeg', 0.8)
        });
        stopCamera();
      }, 'image/jpeg', 0.8);
    }
  };

  // Handle file upload
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImage({
          file,
          preview: e.target.result
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove captured image
  const removeCapturedImage = () => {
    setCapturedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage('');

    try {
      // Prepare inspection data
      const inspectionData = {
        item_uid: vendor?.item_uid,
        item_code: itemCode,
        ...formData,
        inspector_name: 'Current Inspector', // You can get this from context
        inspection_date: new Date().toISOString(),
        created_at: new Date().toISOString()
      };

      // If there's a captured image, you would upload it to Supabase storage here
      if (capturedImage) {
        // For now, we'll just include a placeholder URL
        inspectionData.current_image_url = 'uploaded_image_url'; // Replace with actual upload logic
      }

      // Insert into inspections table
      const { data, error } = await supabase
        .from('inspections')
        .insert([inspectionData])
        .select();

      if (error) throw error;

      setSubmitMessage('✅ Condition updated successfully!');
      
      // Redirect back to product details after 2 seconds
      setTimeout(() => {
        navigate(`/product/code/${itemCode}`);
      }, 2000);

    } catch (err) {
      console.error('Submission error:', err);
      setSubmitMessage(`❌ Error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-800 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            📝 <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">Update Current Condition</span>
          </h1>
          {vendor && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-4 inline-block">
              <p className="text-green-200 text-lg">
                <strong className="text-white">{vendor.name || vendor.item_code}</strong> - {vendor.item_type}
              </p>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Photo Capture Section */}
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 p-8 shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              📸 <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Photo Documentation</span>
            </h2>
            
            {/* Camera Controls */}
            <div className="space-y-6">
              {!isCameraActive && !capturedImage && (
                <div className="text-center space-y-4">
                  <button
                    type="button"
                    onClick={startCamera}
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 px-8 rounded-2xl hover:from-blue-700 hover:to-cyan-700 transition-all transform hover:scale-105 font-semibold"
                  >
                    📷 Start Live Camera
                  </button>
                  
                  <div className="text-white">or</div>
                  
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="photo-upload"
                    />
                    <label
                      htmlFor="photo-upload"
                      className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-8 rounded-2xl hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105 font-semibold cursor-pointer inline-block"
                    >
                      📁 Upload Photo from Device
                    </label>
                  </div>
                </div>
              )}

              {/* Camera Error */}
              {cameraError && (
                <div className="bg-yellow-500/20 backdrop-blur-lg border border-yellow-400/30 rounded-2xl p-4">
                  <p className="text-yellow-200">{cameraError}</p>
                </div>
              )}

              {/* Live Camera View */}
              {isCameraActive && (
                <div className="text-center space-y-4">
                  <div className="relative inline-block rounded-2xl overflow-hidden border-4 border-white/20">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="max-w-full h-auto"
                      style={{ maxHeight: '400px' }}
                    />
                  </div>
                  
                  <div className="flex gap-4 justify-center">
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 px-8 rounded-2xl hover:from-green-700 hover:to-emerald-700 transition-all transform hover:scale-105 font-semibold"
                    >
                      📸 Capture Photo
                    </button>
                    
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="bg-gradient-to-r from-red-600 to-pink-600 text-white py-3 px-8 rounded-2xl hover:from-red-700 hover:to-pink-700 transition-all transform hover:scale-105 font-semibold"
                    >
                      ❌ Stop Camera
                    </button>
                  </div>
                </div>
              )}

              {/* Captured Image Preview */}
              {capturedImage && (
                <div className="text-center space-y-4">
                  <div className="relative inline-block rounded-2xl overflow-hidden border-4 border-green-400/50">
                    <img
                      src={capturedImage.preview}
                      alt="Captured inspection"
                      className="max-w-full h-auto"
                      style={{ maxHeight: '400px' }}
                    />
                  </div>
                  
                  <div className="flex gap-4 justify-center">
                    <button
                      type="button"
                      onClick={removeCapturedImage}
                      className="bg-gradient-to-r from-red-600 to-pink-600 text-white py-2 px-6 rounded-2xl hover:from-red-700 hover:to-pink-700 transition-all font-semibold"
                    >
                      🗑️ Remove Photo
                    </button>
                    
                    <button
                      type="button"
                      onClick={startCamera}
                      className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-2 px-6 rounded-2xl hover:from-blue-700 hover:to-cyan-700 transition-all font-semibold"
                    >
                      📷 Take Another
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Hidden canvas for photo capture */}
            <canvas ref={canvasRef} style={{ display: 'none' }} />
          </div>

          {/* Condition Assessment */}
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 p-8 shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              🔍 <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">Condition Assessment</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Overall Status */}
              <div>
                <label className="block text-blue-200 font-medium mb-2">Overall Status</label>
                <select
                  name="current_status"
                  value={formData.current_status}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-lg border border-white/30 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                  required
                >
                  <option value="OK" className="text-black">✅ OK - Good Condition</option>
                  <option value="Warning" className="text-black">⚠️ Warning - Needs Attention</option>
                  <option value="Damaged" className="text-black">❌ Damaged - Needs Repair</option>
                  <option value="Critical" className="text-black">🚨 Critical - Unsafe</option>
                </select>
              </div>

              {/* Condition Assessment */}
              <div>
                <label className="block text-blue-200 font-medium mb-2">Condition Assessment</label>
                <select
                  name="condition_assessment"
                  value={formData.condition_assessment}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-lg border border-white/30 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                  required
                >
                  <option value="" className="text-black">Select condition...</option>
                  <option value="Excellent" className="text-black">Excellent</option>
                  <option value="Good" className="text-black">Good</option>
                  <option value="Fair" className="text-black">Fair</option>
                  <option value="Poor" className="text-black">Poor</option>
                  <option value="Critical" className="text-black">Critical</option>
                </select>
              </div>

              {/* Wear Level */}
              <div>
                <label className="block text-blue-200 font-medium mb-2">Wear Level</label>
                <select
                  name="wear_level"
                  value={formData.wear_level}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-lg border border-white/30 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="" className="text-black">Select wear level...</option>
                  <option value="None" className="text-black">None</option>
                  <option value="Minimal" className="text-black">Minimal</option>
                  <option value="Moderate" className="text-black">Moderate</option>
                  <option value="Heavy" className="text-black">Heavy</option>
                  <option value="Severe" className="text-black">Severe</option>
                </select>
              </div>

              {/* Functionality Status */}
              <div>
                <label className="block text-blue-200 font-medium mb-2">Functionality Status</label>
                <select
                  name="functionality_status"
                  value={formData.functionality_status}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-lg border border-white/30 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="" className="text-black">Select functionality...</option>
                  <option value="Fully Functional" className="text-black">Fully Functional</option>
                  <option value="Partially Functional" className="text-black">Partially Functional</option>
                  <option value="Not Functional" className="text-black">Not Functional</option>
                  <option value="Unknown" className="text-black">Unknown</option>
                </select>
              </div>

              {/* Safety Status */}
              <div>
                <label className="block text-blue-200 font-medium mb-2">Safety Status</label>
                <select
                  name="safety_status"
                  value={formData.safety_status}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-lg border border-white/30 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="" className="text-black">Select safety status...</option>
                  <option value="Safe" className="text-black">✅ Safe</option>
                  <option value="Caution Required" className="text-black">⚠️ Caution Required</option>
                  <option value="Unsafe" className="text-black">❌ Unsafe</option>
                  <option value="Hazardous" className="text-black">🚨 Hazardous</option>
                </select>
              </div>

              {/* Environmental Conditions */}
              <div>
                <label className="block text-blue-200 font-medium mb-2">Environmental Conditions</label>
                <input
                  type="text"
                  name="environmental_conditions"
                  value={formData.environmental_conditions}
                  onChange={handleInputChange}
                  placeholder="e.g., Indoor, Outdoor, High humidity..."
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-lg border border-white/30 rounded-2xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>
          </div>

          {/* Environmental Data */}
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 p-8 shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              🌡️ <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">Environmental Data</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-blue-200 font-medium mb-2">Temperature (°C)</label>
                <input
                  type="number"
                  name="temperature"
                  value={formData.temperature}
                  onChange={handleInputChange}
                  placeholder="e.g., 25"
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-lg border border-white/30 rounded-2xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-blue-200 font-medium mb-2">Humidity (%)</label>
                <input
                  type="number"
                  name="humidity"
                  value={formData.humidity}
                  onChange={handleInputChange}
                  placeholder="e.g., 65"
                  min="0"
                  max="100"
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-lg border border-white/30 rounded-2xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>
          </div>

          {/* Maintenance Information */}
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 p-8 shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              🔧 <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Maintenance Information</span>
            </h3>
            
            <div className="space-y-6">
              {/* Maintenance Required */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="maintenance_required"
                  checked={formData.maintenance_required}
                  onChange={handleInputChange}
                  className="w-5 h-5 rounded focus:ring-2 focus:ring-purple-400"
                />
                <label className="text-purple-200 font-medium">Maintenance Required</label>
              </div>

              {/* Maintenance Notes */}
              <div>
                <label className="block text-purple-200 font-medium mb-2">Maintenance Notes</label>
                <textarea
                  name="maintenance_notes"
                  value={formData.maintenance_notes}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Describe any maintenance requirements..."
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-lg border border-white/30 rounded-2xl text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none"
                />
              </div>

              {/* Detailed Notes */}
              <div>
                <label className="block text-purple-200 font-medium mb-2">Detailed Inspection Notes</label>
                <textarea
                  name="detailed_notes"
                  value={formData.detailed_notes}
                  onChange={handleInputChange}
                  rows="4"
                  placeholder="Provide detailed observations and findings..."
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-lg border border-white/30 rounded-2xl text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none"
                />
              </div>

              {/* Inspector Recommendations */}
              <div>
                <label className="block text-purple-200 font-medium mb-2">Inspector Recommendations</label>
                <textarea
                  name="inspector_recommendations"
                  value={formData.inspector_recommendations}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Recommendations for future actions..."
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-lg border border-white/30 rounded-2xl text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="text-center space-y-4">
            {submitMessage && (
              <div className={`p-4 rounded-2xl ${
                submitMessage.includes('✅') 
                  ? 'bg-green-500/20 border border-green-400/30 text-green-200' 
                  : 'bg-red-500/20 border border-red-400/30 text-red-200'
              }`}>
                {submitMessage}
              </div>
            )}
            
            <div className="flex gap-4 justify-center">
              <button
                type="button"
                onClick={() => navigate(`/product/code/${itemCode}`)}
                className="bg-gray-600 text-white py-4 px-8 rounded-3xl hover:bg-gray-700 transition-all font-semibold"
              >
                Cancel
              </button>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 px-12 rounded-3xl hover:from-green-700 hover:to-emerald-700 transition-all transform hover:scale-105 font-bold shadow-2xl border border-white/20 backdrop-blur-lg disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    Updating...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    💾 Update Condition
                  </span>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}