import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Ruler, Weight, Calendar, Venus, Mars, Genderless, User, Mail, Edit2, Save, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const genderLabels = {
  male: 'Male',
  female: 'Female',
  other: 'Other',
  'prefer-not-to-say': 'Prefer not to say',
};

const ProfilePage = () => {
  const { user, updateProfile, refreshUser, loading } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    height: '',
    weight: '',
    bodyMeasurements: '',
    medicalHistory: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        age: user.profile?.age || '',
        gender: user.profile?.gender || '',
        height: user.profile?.height || '',
        weight: user.profile?.weight || '',
        bodyMeasurements: user.profile?.bodyMeasurements || '',
        medicalHistory: user.profile?.medicalHistory || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const calculateBMI = () => {
    const heightM = Number(formData.height) / 100;
    const weight = Number(formData.weight);
    if (!heightM || !weight) return '';
    const bmi = weight / (heightM * heightM);
    if (!bmi || isNaN(bmi)) return '';
    return bmi.toFixed(1);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const profile = {
        age: Number(formData.age),
        gender: formData.gender,
        height: Number(formData.height),
        weight: Number(formData.weight),
        bodyMeasurements: formData.bodyMeasurements,
        medicalHistory: formData.medicalHistory,
      };
      await updateProfile({ name: formData.name, profile });
      await refreshUser();
      setEditMode(false);
      toast.success('Profile updated!');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-10 h-10 text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-8">
        <div className="flex items-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mr-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
            <p className="text-gray-600">Manage your health information</p>
          </div>
        </div>
        <div className="space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <div className="flex items-center mt-1">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!editMode}
                className="input w-full"
              />
            </div>
          </div>
          {/* Email (read-only) */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <div className="flex items-center mt-1">
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="input w-full bg-gray-100 cursor-not-allowed"
              />
            </div>
          </div>
          {/* Age */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Age</label>
            <div className="flex items-center mt-1">
              <Calendar className="w-5 h-5 text-gray-400 mr-2" />
              <input
                type="number"
                name="age"
                min="13"
                max="120"
                value={formData.age}
                onChange={handleChange}
                disabled={!editMode}
                className="input w-full"
              />
            </div>
          </div>
          {/* Gender */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Gender</label>
            <div className="flex items-center mt-1">
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                disabled={!editMode}
                className="input w-full"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
            </div>
          </div>
          {/* Height */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Height (cm)</label>
            <div className="flex items-center mt-1">
              <Ruler className="w-5 h-5 text-gray-400 mr-2" />
              <input
                type="number"
                name="height"
                min="100"
                max="250"
                value={formData.height}
                onChange={handleChange}
                disabled={!editMode}
                className="input w-full"
              />
            </div>
          </div>
          {/* Weight */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Weight (kg)</label>
            <div className="flex items-center mt-1">
              <Weight className="w-5 h-5 text-gray-400 mr-2" />
              <input
                type="number"
                name="weight"
                min="30"
                max="300"
                value={formData.weight}
                onChange={handleChange}
                disabled={!editMode}
                className="input w-full"
              />
            </div>
          </div>
          {/* BMI */}
          <div>
            <label className="block text-sm font-medium text-gray-700">BMI</label>
            <div className="flex items-center mt-1">
              <span className="input w-full bg-gray-100 cursor-not-allowed">{calculateBMI() || '--'}</span>
            </div>
          </div>
          {/* Body Measurements */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Body Measurements</label>
            <textarea
              name="bodyMeasurements"
              value={formData.bodyMeasurements}
              onChange={handleChange}
              disabled={!editMode}
              className="input w-full min-h-[60px]"
              placeholder="e.g., Waist: 80cm, Hips: 95cm, Chest: 90cm"
            />
          </div>
          {/* Medical History */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Medical History</label>
            <textarea
              name="medicalHistory"
              value={formData.medicalHistory}
              onChange={handleChange}
              disabled={!editMode}
              className="input w-full min-h-[60px]"
              placeholder="e.g., Asthma, Allergies, Previous injuries"
            />
          </div>
        </div>
        <div className="flex justify-end mt-8 space-x-2">
          {editMode ? (
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn btn-primary flex items-center space-x-2"
            >
              {saving ? <Loader2 className="animate-spin w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span>Save</span>
            </button>
          ) : (
            <button
              onClick={() => setEditMode(true)}
              className="btn btn-secondary flex items-center space-x-2"
            >
              <Edit2 className="w-4 h-4" />
              <span>Edit</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;