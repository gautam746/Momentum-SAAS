import { useState, useEffect } from 'react';
import { databases, DATABASE_ID, TASKS_COLLECTION_ID, ACTIVITY_COLLECTION_ID } from '../appwrite/config';
import { Query } from 'appwrite';
import { 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Target,
  Zap,
  Calendar,
  ArrowUpRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = ({ user }) => {
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    recentActivity: 0
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      // Fetch tasks
      const tasksResponse = await databases.listDocuments(
        DATABASE_ID,
        TASKS_COLLECTION_ID,
        [Query.equal('userId', user.$id), Query.orderDesc('$createdAt'), Query.limit(5)]
      );

      const tasks = tasksResponse.documents;
      const completed = tasks.filter(t => t.status === 'completed').length;
      const pending = tasks.filter(t => t.status === 'pending' || t.status === 'in-progress').length;

      // Fetch recent activity
      const activityResponse = await databases.listDocuments(
        DATABASE_ID,
        ACTIVITY_COLLECTION_ID,
        [Query.equal('userId', user.$id), Query.limit(10)]
      );

      setStats({
        totalTasks: tasks.length,
        completedTasks: completed,
        pendingTasks: pending,
        recentActivity: activityResponse.documents.length
      });

      setRecentTasks(tasks);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, subtitle, color, delay }) => (
    <div 
      className="glass-effect rounded-2xl p-6 card-hover border border-white/10 animate-slide-up"
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl bg-gradient-to-br ${color} shadow-lg`}>
          <Icon className="text-slate-950" size={24} />
        </div>
        <div className="text-green-400 flex items-center gap-1 text-sm">
          <ArrowUpRight size={16} />
          <span>+12%</span>
        </div>
      </div>
      <h3 className="text-3xl font-bold text-slate-100 mb-1">{value}</h3>
      <p className="text-slate-400 text-sm font-medium">{title}</p>
      {subtitle && <p className="text-slate-500 text-xs mt-2">{subtitle}</p>}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const completionRate = stats.totalTasks > 0 
    ? Math.round((stats.completedTasks / stats.totalTasks) * 100) 
    : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="text-5xl font-serif gradient-text mb-3">
          Welcome back, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-slate-400 text-lg">
          Here's what's happening with your productivity today
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Target}
          title="Total Tasks"
          value={stats.totalTasks}
          subtitle="All time tasks"
          color="from-amber-400 to-orange-500"
          delay={0.1}
        />
        <StatCard
          icon={CheckCircle2}
          title="Completed"
          value={stats.completedTasks}
          subtitle={`${completionRate}% completion rate`}
          color="from-green-400 to-emerald-500"
          delay={0.2}
        />
        <StatCard
          icon={Clock}
          title="Pending"
          value={stats.pendingTasks}
          subtitle="Tasks in progress"
          color="from-blue-400 to-indigo-500"
          delay={0.3}
        />
        <StatCard
          icon={Zap}
          title="Activity"
          value={stats.recentActivity}
          subtitle="Recent actions"
          color="from-pink-400 to-purple-500"
          delay={0.4}
        />
      </div>

      {/* Recent Tasks */}
      <div className="glass-effect rounded-2xl p-8 border border-white/10 animate-slide-up" style={{ animationDelay: '0.5s' }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-serif text-slate-100 mb-1">Recent Tasks</h2>
            <p className="text-slate-400 text-sm">Your latest work items</p>
          </div>
          <Link 
            to="/tasks" 
            className="btn-ghost text-sm flex items-center gap-2"
          >
            View All
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {recentTasks.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mx-auto mb-4">
              <Target className="text-slate-600" size={32} />
            </div>
            <p className="text-slate-400 mb-4">No tasks yet</p>
            <Link to="/tasks" className="btn-primary inline-flex items-center gap-2">
              Create Your First Task
              <ArrowUpRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentTasks.map((task, index) => (
              <div
                key={task.$id}
                className="flex items-center gap-4 p-4 rounded-xl bg-slate-900/30 border border-slate-800/50 hover:border-amber-500/30 transition-all duration-300 group"
                style={{ animationDelay: `${0.6 + index * 0.1}s` }}
              >
                <div className={`
                  w-10 h-10 rounded-lg flex items-center justify-center
                  ${task.status === 'completed' 
                    ? 'bg-green-500/20 text-green-400' 
                    : task.status === 'in-progress'
                    ? 'bg-blue-500/20 text-blue-400'
                    : 'bg-yellow-500/20 text-yellow-400'
                  }
                `}>
                  {task.status === 'completed' ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <Clock size={20} />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-slate-200 truncate group-hover:text-amber-400 transition-colors">
                    {task.title}
                  </h3>
                  <p className="text-sm text-slate-500 truncate">
                    {task.description || 'No description'}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`
                    px-3 py-1 rounded-full text-xs font-medium border
                    ${task.status === 'completed' 
                      ? 'badge-completed' 
                      : task.status === 'in-progress'
                      ? 'badge-progress'
                      : 'badge-pending'
                    }
                  `}>
                    {task.status === 'in-progress' ? 'In Progress' : task.status}
                  </span>
                  
                  {task.priority && (
                    <span className={`
                      w-2 h-2 rounded-full
                      ${task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}
                    `} />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up" style={{ animationDelay: '0.7s' }}>
        <Link to="/tasks" className="glass-effect rounded-2xl p-6 border border-white/10 hover:border-amber-500/30 transition-all duration-300 group">
          <div className="flex items-center gap-4 mb-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 group-hover:from-amber-500/30 group-hover:to-orange-500/30 transition-all">
              <CheckCircle2 className="text-amber-400" size={24} />
            </div>
            <h3 className="text-lg font-semibold text-slate-200 group-hover:text-amber-400 transition-colors">
              Manage Tasks
            </h3>
          </div>
          <p className="text-slate-400 text-sm">Create, update, and organize your tasks</p>
        </Link>

        <Link to="/files" className="glass-effect rounded-2xl p-6 border border-white/10 hover:border-indigo-500/30 transition-all duration-300 group">
          <div className="flex items-center gap-4 mb-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 group-hover:from-indigo-500/30 group-hover:to-purple-500/30 transition-all">
              <Calendar className="text-indigo-400" size={24} />
            </div>
            <h3 className="text-lg font-semibold text-slate-200 group-hover:text-indigo-400 transition-colors">
              File Manager
            </h3>
          </div>
          <p className="text-slate-400 text-sm">Upload and manage your work files</p>
        </Link>

        <Link to="/activity" className="glass-effect rounded-2xl p-6 border border-white/10 hover:border-pink-500/30 transition-all duration-300 group">
          <div className="flex items-center gap-4 mb-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-pink-500/20 to-purple-500/20 group-hover:from-pink-500/30 group-hover:to-purple-500/30 transition-all">
              <TrendingUp className="text-pink-400" size={24} />
            </div>
            <h3 className="text-lg font-semibold text-slate-200 group-hover:text-pink-400 transition-colors">
              View Activity
            </h3>
          </div>
          <p className="text-slate-400 text-sm">Track your productivity history</p>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
