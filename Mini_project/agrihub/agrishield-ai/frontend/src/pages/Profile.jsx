import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  Check,
  Edit3,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Sprout,
  Trash2,
  User as UserIcon,
  X,
  ShieldCheck,
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import GlassCard from '../components/ui/GlassCard';
import ProgressButton from '../components/ui/ProgressButton';
import { statesData, statesList } from '../data/statesData';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'F';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function resizeImageToDataUrl(file, size = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function Profile() {
  const { user, updateProfile, logout } = useContext(AuthContext);
  const { t } = useLanguage();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    name: '',
    bio: '',
    crops: '',
    phone: '',
    email: '',
    state: 'Karnataka',
    district: 'Mandya',
    village: '',
    avatar: '',
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        bio: user.bio || '',
        crops: user.crops || '',
        phone: user.phone || '',
        email: user.email || '',
        state: user.state || 'Karnataka',
        district: user.district || 'Mandya',
        village: user.village || '',
        avatar: user.avatar || '',
      });
    }
  }, [user]);

  if (!user) return null;

  const districtsForState = statesData[form.state] || [];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'state') {
      const nextDistricts = statesData[value] || [];
      setForm((prev) => ({
        ...prev,
        state: value,
        district: nextDistricts[0] || prev.district,
      }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      setForm((prev) => ({ ...prev, avatar: dataUrl }));
      toast.success('Photo updated — save changes to apply');
    } catch {
      toast.error('Failed to load image');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(form);
      setSuccess(true);
      toast.success('Profile updated!');
      setTimeout(() => {
        setSuccess(false);
        setIsEditing(false);
      }, 650);
    } catch (err) {
      const msg =
        err.response?.data?.msg ||
        err.response?.data?.errors?.[0]?.msg ||
        err.message ||
        'Could not update profile';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setForm({
      name: user.name || '',
      bio: user.bio || '',
      crops: user.crops || '',
      phone: user.phone || '',
      email: user.email || '',
      state: user.state || 'Karnataka',
      district: user.district || 'Mandya',
      village: user.village || '',
      avatar: user.avatar || '',
    });
    setIsEditing(false);
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/', { replace: true });
  };

  const joinedYear = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
    : t('active');

  const cropTags = (user.crops || '')
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);

  return (
    <div className="page-container pb-24 max-w-xl mx-auto">
      <AnimatePresence mode="wait">
        {!isEditing ? (
          <motion.div
            key="view-profile"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            {/* Instagram-style Profile Header Card */}
            <GlassCard className="p-6">
              <div className="flex items-center gap-5">
                {/* Gradient-ring Avatar */}
                <div
                  className="shrink-0"
                  style={{
                    width: 88,
                    height: 88,
                    borderRadius: '50%',
                    padding: 3,
                    background: 'linear-gradient(135deg, #34D399, #10B981, #F59E0B)',
                    boxShadow: '0 0 24px rgba(52,211,153,0.22)',
                  }}
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-full h-full rounded-full object-cover bg-[#0f2419]"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-[#0f2419] flex items-center justify-center text-emerald-400 text-2xl font-extrabold">
                      {getInitials(user.name)}
                    </div>
                  )}
                </div>

                {/* Stats Row (Instagram layout) */}
                <div className="flex-1 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-white font-extrabold text-sm truncate">{user.district || '—'}</p>
                    <p className="text-slate-300 text-[11px] mt-0.5">{t('district')}</p>
                  </div>
                  <div>
                    <p className="text-white font-extrabold text-sm truncate">{user.state || 'India'}</p>
                    <p className="text-slate-300 text-[11px] mt-0.5">{t('state')}</p>
                  </div>
                  <div>
                    <p className="text-emerald-400 font-extrabold text-sm truncate">{joinedYear}</p>
                    <p className="text-slate-300 text-[11px] mt-0.5">{t('joined')}</p>
                  </div>
                </div>
              </div>

              {/* Name, Verified Badge, Bio, Crops */}
              <div className="mt-5">
                <div className="flex items-center gap-2">
                  <h1 className="text-white text-xl font-extrabold tracking-tight">{user.name}</h1>
                  <ShieldCheck size={17} className="text-emerald-400 shrink-0" title="Verified AgriHub Farmer" />
                </div>

                <p className="text-emerald-300 text-xs font-medium mt-0.5 flex items-center gap-1">
                  <MapPin size={12} />
                  {[user.village, user.district, user.state].filter(Boolean).join(', ')}
                </p>

                <p className="text-slate-200 text-sm mt-2.5 leading-relaxed">
                  {user.bio ? (
                    user.bio
                  ) : (
                    <span className="text-slate-300 italic">
                      {t('empty_bio_hint')}
                    </span>
                  )}
                </p>

                {cropTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {cropTags.map((crop, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/25"
                      >
                        <Sprout size={11} />
                        {crop}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Instagram-style Action Buttons Row */}
              <div className="grid grid-cols-2 gap-3 mt-5">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-sm text-[#0B0F12] bg-emerald-400 hover:bg-emerald-300 transition-colors cursor-pointer"
                >
                  <Edit3 size={15} />
                  <span>{t('edit_profile')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-sm text-rose-300 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 transition-colors cursor-pointer"
                >
                  <LogOut size={15} />
                  <span>{t('logout')}</span>
                </button>
              </div>
            </GlassCard>

            {/* Contact & Farm Details Card */}
            <GlassCard className="p-5 space-y-3.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                {t('account_details')}
              </h2>

              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-emerald-400 shrink-0">
                  <Phone size={15} />
                </div>
                <div>
                  <p className="text-[11px] text-slate-300">{t('phone')}</p>
                  <p className="text-white font-semibold">{user.phone || t('not_added')}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-emerald-400 shrink-0">
                  <Mail size={15} />
                </div>
                <div>
                  <p className="text-[11px] text-slate-300">{t('email_address')}</p>
                  <p className="text-white font-semibold">{user.email || t('not_added')}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-emerald-400 shrink-0">
                  <UserIcon size={15} />
                </div>
                <div>
                  <p className="text-[11px] text-slate-300">{t('village')}</p>
                  <p className="text-white font-semibold">{user.village || t('not_specified')}</p>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div
            key="edit-profile"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <GlassCard className="p-6">
              {/* Edit Header */}
              <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/10">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-slate-300 hover:text-white flex items-center gap-1 text-sm font-semibold cursor-pointer"
                >
                  <X size={17} />
                  <span>{t('cancel')}</span>
                </button>
                <h2 className="text-white font-extrabold text-base">{t('edit_profile')}</h2>
                <button
                  type="submit"
                  form="edit-profile-form"
                  disabled={loading}
                  className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 text-sm font-bold cursor-pointer disabled:opacity-50"
                >
                  <Check size={17} />
                  <span>{t('done')}</span>
                </button>
              </div>

              {/* Instagram-style Avatar Picker */}
              <div className="flex flex-col items-center mb-6">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="relative cursor-pointer group"
                  style={{
                    width: 92,
                    height: 92,
                    borderRadius: '50%',
                    padding: 3,
                    background: 'linear-gradient(135deg, #34D399, #10B981, #F59E0B)',
                  }}
                >
                  {form.avatar ? (
                    <img
                      src={form.avatar}
                      alt={form.name}
                      className="w-full h-full rounded-full object-cover bg-[#0f2419]"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-[#0f2419] flex items-center justify-center text-emerald-400 text-2xl font-extrabold">
                      {getInitials(form.name)}
                    </div>
                  )}
                  <div className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-emerald-400 text-[#0B0F12] flex items-center justify-center shadow-lg border-2 border-[#0f2419]">
                    <Camera size={14} />
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />

                <div className="flex items-center gap-4 mt-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-emerald-400 hover:text-emerald-300 text-xs font-bold cursor-pointer"
                  >
                    {t('change_photo')}
                  </button>
                  {form.avatar && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, avatar: '' }))}
                      className="text-rose-400 hover:text-rose-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 size={12} />
                      {t('remove_photo')}
                    </button>
                  )}
                </div>
              </div>

              {/* Edit Form */}
              <form id="edit-profile-form" onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="text-xs text-slate-300 font-bold block mb-1 uppercase tracking-wider">
                    {t('name')}
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleInputChange}
                    className="input-field w-full"
                    placeholder="e.g., Nandeesh Gavayi"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-300 font-bold block mb-1 uppercase tracking-wider">
                    {t('bio')}
                  </label>
                  <textarea
                    name="bio"
                    value={form.bio}
                    onChange={handleInputChange}
                    rows={2}
                    maxLength={160}
                    className="input-field w-full resize-none"
                    placeholder={t('bio_placeholder')}
                  />
                  <p className="text-[11px] text-slate-400 text-right mt-0.5">
                    {form.bio.length}/160
                  </p>
                </div>

                <div>
                  <label className="text-xs text-slate-300 font-bold block mb-1 uppercase tracking-wider">
                    {t('primary_crops')}
                  </label>
                  <input
                    type="text"
                    name="crops"
                    value={form.crops}
                    onChange={handleInputChange}
                    className="input-field w-full"
                    placeholder={t('crops_placeholder')}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-300 font-bold block mb-1 uppercase tracking-wider">
                      {t('phone')}
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleInputChange}
                      className="input-field w-full"
                      placeholder="e.g., +919876543210"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-bold block mb-1 uppercase tracking-wider">
                      {t('email_address')}
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleInputChange}
                      className="input-field w-full"
                      placeholder="farmer@example.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-300 font-bold block mb-1 uppercase tracking-wider">
                      {t('state')}
                    </label>
                    <select
                      name="state"
                      value={form.state}
                      onChange={handleInputChange}
                      className="input-field w-full bg-[#0d1714]"
                    >
                      {statesList.map((st) => (
                        <option key={st} value={st} style={{ background: '#0e1915', color: '#fff' }}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 font-bold block mb-1 uppercase tracking-wider">
                      {t('district')}
                    </label>
                    {districtsForState.length > 0 ? (
                      <select
                        name="district"
                        value={form.district}
                        onChange={handleInputChange}
                        className="input-field w-full bg-[#0d1714]"
                      >
                        {!districtsForState.includes(form.district) && form.district && (
                          <option value={form.district} style={{ background: '#0e1915', color: '#fff' }}>
                            {form.district}
                          </option>
                        )}
                        {districtsForState.map((d) => (
                          <option key={d} value={d} style={{ background: '#0e1915', color: '#fff' }}>
                            {d}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        name="district"
                        value={form.district}
                        onChange={handleInputChange}
                        className="input-field w-full"
                        required
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-300 font-bold block mb-1 uppercase tracking-wider">
                    {t('village')}
                  </label>
                  <input
                    type="text"
                    name="village"
                    value={form.village}
                    onChange={handleInputChange}
                    className="input-field w-full"
                    placeholder="e.g., Maddur"
                  />
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="flex-1 py-2.5 rounded-xl border border-white/15 text-slate-300 hover:text-white font-semibold text-sm cursor-pointer"
                  >
                    {t('cancel')}
                  </button>
                  <ProgressButton
                    type="submit"
                    isLoading={loading}
                    isSuccess={success}
                    className="flex-1"
                  >
                    {t('save_changes')}
                  </ProgressButton>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
