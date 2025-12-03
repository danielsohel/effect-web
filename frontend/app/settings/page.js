'use client';

import { useState, useRef, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Save, Camera, Briefcase } from 'lucide-react';
import { profileApi } from '@/lib/api';
import { useProfile } from '@/contexts/ProfileContext';

export default function SettingsPage() {
  const { profile: contextProfile, updateProfile, loading: contextLoading } = useProfile();

  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    role: '',
  });
  const [profileImage, setProfileImage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pendingImageFile, setPendingImageFile] = useState(null);
  const fileInputRef = useRef(null);

  // Sync local state with context when context loads
  useEffect(() => {
    if (!contextLoading) {
      setProfile({
        firstName: contextProfile.firstName,
        lastName: contextProfile.lastName,
        email: contextProfile.email,
        phone: contextProfile.phone,
        address: contextProfile.address,
        role: contextProfile.role || '',
      });
      if (contextProfile.imageUrl) {
        setProfileImage(contextProfile.imageUrl);
      }
    }
  }, [contextLoading, contextProfile]);

  const handleChange = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check file size (2MB limit)
    if (file.size > 2 * 1024 * 1024) {
      alert('הקובץ גדול מדי. גודל מקסימלי: 2MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      alert('יש להעלות קובץ תמונה בלבד');
      return;
    }

    // Create preview URL and store file for upload
    const imageUrl = URL.createObjectURL(file);
    setProfileImage(imageUrl);
    setPendingImageFile(file);
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      let newImageUrl = profileImage;

      // Upload image if there's a pending one
      if (pendingImageFile) {
        const imageResult = await profileApi.uploadImage(pendingImageFile);
        newImageUrl = imageResult.image_url;
        setPendingImageFile(null);
      }

      // Save profile data
      await profileApi.update({
        first_name: profile.firstName,
        last_name: profile.lastName,
        email: profile.email,
        phone: profile.phone,
        address: profile.address,
        role: profile.role,
      });

      // Update the shared context so Header updates immediately
      updateProfile({
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        phone: profile.phone,
        address: profile.address,
        role: profile.role,
        imageUrl: newImageUrl,
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Failed to save profile:', error);
      alert('שגיאה בשמירת הפרופיל');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">הגדרות</h1>
        <p className="text-sm text-white/40 mt-1">נהל את פרטי החשבון שלך</p>
      </div>

      {/* Profile Card */}
      <div className="bg-[#111] border border-white/[0.06] rounded-xl overflow-hidden">
        {/* Profile Header */}
        <div className="p-6 border-b border-white/[0.06]">
          <h2 className="text-lg font-semibold text-white">פרטי פרופיל</h2>
          <p className="text-sm text-white/40 mt-1">עדכן את המידע האישי שלך</p>
        </div>

        {/* Profile Content */}
        <div className="p-6 space-y-6">
          {/* Profile Picture */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-[#8B5CF6]/20 border-2 border-[#8B5CF6]/30 flex items-center justify-center overflow-hidden">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-10 h-10 text-[#8B5CF6]" />
                )}
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 w-8 h-8 bg-[#8B5CF6] rounded-full flex items-center justify-center border-2 border-[#111] hover:bg-[#A78BFA] transition-colors"
              >
                <Camera className="w-4 h-4 text-white" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
            </div>
            <div>
              <p className="text-sm font-medium text-white">תמונת פרופיל</p>
              <p className="text-xs text-white/40 mt-0.5">JPG, PNG עד 2MB</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="mt-2 text-xs text-[#8B5CF6] hover:text-[#A78BFA] transition-colors"
              >
                העלה תמונה
              </button>
            </div>
          </div>

          {/* Name Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">
                שם פרטי
              </label>
              <input
                type="text"
                value={profile.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                placeholder="הכנס שם פרטי"
                className="w-full h-11 px-4 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">
                שם משפחה
              </label>
              <input
                type="text"
                value={profile.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                placeholder="הכנס שם משפחה"
                className="w-full h-11 px-4 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none"
              />
            </div>
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              <span className="flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                תפקיד בחברה
              </span>
            </label>
            <input
              type="text"
              value={profile.role}
              onChange={(e) => handleChange('role', e.target.value)}
              placeholder="למשל: מנהל אירועים, צלם, DJ"
              className="w-full h-11 px-4 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              <span className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                אימייל
              </span>
            </label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="example@email.com"
              className="w-full h-11 px-4 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none"
              dir="ltr"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              <span className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                טלפון
              </span>
            </label>
            <input
              type="tel"
              value={profile.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="050-0000000"
              className="w-full h-11 px-4 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none"
              dir="ltr"
            />
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                כתובת
              </span>
            </label>
            <input
              type="text"
              value={profile.address}
              onChange={(e) => handleChange('address', e.target.value)}
              placeholder="הכנס כתובת מלאה"
              className="w-full h-11 px-4 bg-white/[0.04] border border-white/[0.08] rounded-lg text-white placeholder-white/30 focus:border-[#8B5CF6]/50 transition-all outline-none"
            />
          </div>
        </div>

        {/* Save Button */}
        <div className="p-6 border-t border-white/[0.06] flex items-center justify-between">
          {saved && (
            <span className="text-sm text-[#10b981]">השינויים נשמרו בהצלחה!</span>
          )}
          {!saved && <span />}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#8B5CF6] text-white font-medium rounded-lg hover:bg-[#A78BFA] transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'שומר...' : 'שמור שינויים'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
