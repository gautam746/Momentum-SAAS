import { useState, useEffect } from 'react';
import { databases, DATABASE_ID, ACTIVITY_COLLECTION_ID } from '../appwrite/config';
import { Query } from 'appwrite';
import { 
  Activity as ActivityIcon, 
  CheckCircle2, 
  Upload, 
  Trash2, 
  Edit2,
  Clock,
  Calendar
} from 'lucide-react';

const Activity = ({ user }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, [user]);

  const fetchActivities = async () => {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        ACTIVITY_COLLECTION_ID,
        [Query.equal('userId', user.$id), Query.orderDesc('$createdAt'), Query.limit(50)]
      );
      setActivities(response.documents);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (action) => {
    if (action.includes('Created')) return CheckCircle2;
    if (action.includes('Updated') || action.includes('Edit')) return Edit2;
    if (action.includes('Deleted')) return Trash2;
    if (action.includes('Uploaded') || action.includes('Downloaded')) return Upload;
    if (action.includes('Completed')) return CheckCircle2;
    return ActivityIcon;
  };

  const getActivityColor = (action) => {
    if (action.includes('Created') || action.includes('Completed')) 
      return 'from-green-500/20 to-emerald-500/20 text-green-400 border-green-500/30';
    if (action.includes('Updated') || action.includes('Edit')) 
      return 'from-blue-500/20 to-indigo-500/20 text-blue-400 border-blue-500/30';
    if (action.includes('Deleted')) 
      return 'from-red-500/20 to-pink-500/20 text-red-400 border-red-500/30';
    if (action.includes('Uploaded') || action.includes('Downloaded')) 
      return 'from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/30';
    return 'from-slate-500/20 to-slate-600/20 text-slate-400 border-slate-500/30';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };

  const groupActivitiesByDate = (activities) => {
    const groups = {};
    
    activities.forEach(activity => {
      const date = new Date(activity.$createdAt);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      let groupKey;
      if (date.toDateString() === today.toDateString()) {
        groupKey = 'Today';
      } else if (date.toDateString() === yesterday.toDateString()) {
        groupKey = 'Yesterday';
      } else {
        groupKey = date.toLocaleDateString('en-US', { 
          month: 'long', 
          day: 'numeric',
          year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
        });
      }
      
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(activity);
    });
    
    return groups;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const groupedActivities = groupActivitiesByDate(activities);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="text-4xl font-serif gradient-text mb-2">Activity</h1>
        <p className="text-slate-400">Track your productivity history</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="glass-effect rounded-xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/20">
              <ActivityIcon className="text-amber-400" size={20} />
            </div>
            <span className="text-slate-400 text-sm font-medium">Total Actions</span>
          </div>
          <p className="text-3xl font-bold text-slate-100">{activities.length}</p>
        </div>

        <div className="glass-effect rounded-xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-green-500/20 to-emerald-500/20">
              <Calendar className="text-green-400" size={20} />
            </div>
            <span className="text-slate-400 text-sm font-medium">This Week</span>
          </div>
          <p className="text-3xl font-bold text-slate-100">
            {activities.filter(a => {
              const activityDate = new Date(a.$createdAt);
              const weekAgo = new Date();
              weekAgo.setDate(weekAgo.getDate() - 7);
              return activityDate > weekAgo;
            }).length}
          </p>
        </div>

        <div className="glass-effect rounded-xl p-6 border border-white/10">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/20">
              <Clock className="text-indigo-400" size={20} />
            </div>
            <span className="text-slate-400 text-sm font-medium">Today</span>
          </div>
          <p className="text-3xl font-bold text-slate-100">
            {activities.filter(a => {
              const activityDate = new Date(a.$createdAt);
              const today = new Date();
              return activityDate.toDateString() === today.toDateString();
            }).length}
          </p>
        </div>
      </div>

      {/* Activity Timeline */}
      {activities.length === 0 ? (
        <div className="glass-effect rounded-2xl p-12 text-center border border-white/10 animate-scale-in">
          <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mx-auto mb-4">
            <ActivityIcon className="text-slate-600" size={40} />
          </div>
          <h3 className="text-xl font-semibold text-slate-300 mb-2">No activity yet</h3>
          <p className="text-slate-400">Start creating tasks and uploading files to see your activity</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedActivities).map(([date, dayActivities], groupIndex) => (
            <div key={date} className="animate-slide-up" style={{ animationDelay: `${0.2 + groupIndex * 0.1}s` }}>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-lg font-semibold text-slate-300">{date}</h2>
                <div className="flex-1 h-px bg-gradient-to-r from-slate-700 to-transparent" />
              </div>
              
              <div className="space-y-3">
                {dayActivities.map((activity, index) => {
                  const Icon = getActivityIcon(activity.action);
                  const colorClass = getActivityColor(activity.action);
                  
                  return (
                    <div
                      key={activity.$id}
                      className="glass-effect rounded-xl p-4 border border-white/10 hover:border-amber-500/20 transition-all duration-300 group"
                      style={{ animationDelay: `${0.3 + groupIndex * 0.1 + index * 0.05}s` }}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl bg-gradient-to-br border ${colorClass}`}>
                          <Icon size={20} />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <p className="text-slate-200 font-medium">
                            {activity.action}
                            {activity.taskTitle && (
                              <span className="text-amber-400 ml-1">"{activity.taskTitle}"</span>
                            )}
                          </p>
                          <p className="text-slate-500 text-sm">
                            {formatDate(activity.$createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Activity;
