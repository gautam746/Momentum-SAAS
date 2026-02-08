import { useState } from 'react';
import { account } from '../appwrite/config';
import { User, Mail, Calendar, Shield, Edit2, Check, X } from 'lucide-react';

const Profile = ({ user, onUpdate }) => {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await account.updateName(name);
      await onUpdate();
      setEditing(false);
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="text-4xl font-serif gradient-text mb-2">Profile</h1>
        <p className="text-slate-400">Manage your account settings</p>
      </div>

      {/* Message */}
      {message && (
        <div className={`
          glass-effect rounded-xl p-4 border animate-slide-up
          ${message.includes('success') 
            ? 'border-green-500/30 bg-green-500/10 text-green-300' 
            : 'border-red-500/30 bg-red-500/10 text-red-300'
          }
        `}>
          {message}
        </div>
      )}

      {/* Profile Card */}
      <div className="glass-effect rounded-2xl border border-white/10 overflow-hidden animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {/* Header Section */}
        <div className="relative h-32 bg-gradient-to-br from-amber-500/20 via-pink-500/20 to-indigo-500/20">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIwLjUiIG9wYWNpdHk9IjAuMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-30" />
        </div>

        <div className="px-8 pb-8">
          {/* Avatar and Edit Button */}
          <div className="flex items-end justify-between -mt-16 mb-6">
            <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-amber-400 to-pink-500 flex items-center justify-center text-slate-950 font-bold text-5xl shadow-2xl border-4 border-slate-900">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="btn-secondary flex items-center gap-2"
              >
                <Edit2 size={18} />
                Edit Profile
              </button>
            )}
          </div>

          {/* Profile Form */}
          {editing ? (
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field pl-11"
                    placeholder="Your name"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setName(user?.name || '');
                  }}
                  className="flex-1 btn-ghost flex items-center justify-center gap-2"
                >
                  <X size={18} />
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 btn-primary flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check size={18} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-serif text-slate-100 mb-1">
                  {user?.name || 'User'}
                </h2>
                <p className="text-slate-400">Productivity enthusiast</p>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="glass-effect rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20">
                      <Mail className="text-amber-400" size={18} />
                    </div>
                    <span className="text-slate-400 text-sm font-medium">Email</span>
                  </div>
                  <p className="text-slate-200 font-medium">{user?.email}</p>
                </div>

                <div className="glass-effect rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/20">
                      <Calendar className="text-indigo-400" size={18} />
                    </div>
                    <span className="text-slate-400 text-sm font-medium">Joined</span>
                  </div>
                  <p className="text-slate-200 font-medium">
                    {user?.$createdAt ? formatDate(user.$createdAt) : 'Recently'}
                  </p>
                </div>

                <div className="glass-effect rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-green-500/20 to-emerald-500/20">
                      <Shield className="text-green-400" size={18} />
                    </div>
                    <span className="text-slate-400 text-sm font-medium">Status</span>
                  </div>
                  <p className="text-slate-200 font-medium">
                    {user?.emailVerification ? 'Verified' : 'Active'}
                  </p>
                </div>

                <div className="glass-effect rounded-xl p-4 border border-white/10">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-pink-500/20 to-purple-500/20">
                      <User className="text-pink-400" size={18} />
                    </div>
                    <span className="text-slate-400 text-sm font-medium">User ID</span>
                  </div>
                  <p className="text-slate-200 font-medium text-xs truncate">
                    {user?.$id || 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Additional Settings */}
      <div className="glass-effect rounded-2xl p-8 border border-white/10 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <h3 className="text-xl font-serif text-slate-100 mb-4">Account Settings</h3>
        <p className="text-slate-400 text-sm mb-6">
          Manage your account preferences and security settings through your Appwrite dashboard.
        </p>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/30 border border-slate-800/50">
            <div>
              <p className="font-medium text-slate-200">Email Notifications</p>
              <p className="text-sm text-slate-500">Receive updates about your tasks</p>
            </div>
            <div className="px-4 py-2 rounded-lg bg-green-500/20 text-green-400 text-sm font-medium border border-green-500/30">
              Enabled
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/30 border border-slate-800/50">
            <div>
              <p className="font-medium text-slate-200">Two-Factor Authentication</p>
              <p className="text-sm text-slate-500">Add an extra layer of security</p>
            </div>
            <div className="px-4 py-2 rounded-lg bg-slate-700/50 text-slate-400 text-sm font-medium border border-slate-700">
              Configure in Appwrite
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/30 border border-slate-800/50">
            <div>
              <p className="font-medium text-slate-200">Data Export</p>
              <p className="text-sm text-slate-500">Download your data anytime</p>
            </div>
            <div className="px-4 py-2 rounded-lg bg-slate-700/50 text-slate-400 text-sm font-medium border border-slate-700">
              Coming Soon
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
