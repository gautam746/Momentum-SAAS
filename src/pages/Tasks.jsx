import { useState, useEffect } from 'react';
import { databases, DATABASE_ID, TASKS_COLLECTION_ID, ACTIVITY_COLLECTION_ID } from '../appwrite/config';
import { Query, ID } from 'appwrite';
import { 
  Plus, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  Edit2, 
  X,
  Filter,
  Search
} from 'lucide-react';

const Tasks = ({ user }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'pending',
    priority: 'medium'
  });

  useEffect(() => {
    fetchTasks();
  }, [user]);

  const fetchTasks = async () => {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        TASKS_COLLECTION_ID,
        [Query.equal('userId', user.$id), Query.orderDesc('$createdAt')]
      );
      setTasks(response.documents);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const logActivity = async (action, taskTitle) => {
    try {
      await databases.createDocument(
        DATABASE_ID,
        ACTIVITY_COLLECTION_ID,
        ID.unique(),
        {
          userId: user.$id,
          action: action,
          taskTitle: taskTitle,
          timestamp: new Date().toISOString()
        }
      );
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingTask) {
        await databases.updateDocument(
          DATABASE_ID,
          TASKS_COLLECTION_ID,
          editingTask.$id,
          formData
        );
        await logActivity('Updated task', formData.title);
      } else {
        await databases.createDocument(
          DATABASE_ID,
          TASKS_COLLECTION_ID,
          ID.unique(),
          {
            ...formData,
            userId: user.$id
          }
        );
        await logActivity('Created task', formData.title);
      }

      await fetchTasks();
      resetForm();
      setShowModal(false);
    } catch (error) {
      console.error('Error saving task:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (taskId, taskTitle) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await databases.deleteDocument(DATABASE_ID, TASKS_COLLECTION_ID, taskId);
      await logActivity('Deleted task', taskTitle);
      await fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleStatusToggle = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    
    try {
      await databases.updateDocument(
        DATABASE_ID,
        TASKS_COLLECTION_ID,
        task.$id,
        { status: newStatus }
      );
      await logActivity(
        newStatus === 'completed' ? 'Completed task' : 'Reopened task',
        task.title
      );
      await fetchTasks();
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      status: 'pending',
      priority: 'medium'
    });
    setEditingTask(null);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority || 'medium'
    });
    setShowModal(true);
  };

  const filteredTasks = tasks.filter(task => {
    const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (task.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (loading && tasks.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-in">
        <div>
          <h1 className="text-4xl font-serif gradient-text mb-2">Tasks</h1>
          <p className="text-slate-400">Manage your work and track progress</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="btn-primary flex items-center gap-2 w-full md:w-auto justify-center"
        >
          <Plus size={20} />
          New Task
        </button>
      </div>

      {/* Filters */}
      <div className="glass-effect rounded-xl p-4 border border-white/10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="input-field pl-11 w-full"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-slate-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field"
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="glass-effect rounded-2xl p-12 text-center border border-white/10 animate-scale-in">
            <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="text-slate-600" size={40} />
            </div>
            <h3 className="text-xl font-semibold text-slate-300 mb-2">No tasks found</h3>
            <p className="text-slate-400 mb-6">
              {searchQuery || filterStatus !== 'all' 
                ? 'Try adjusting your filters' 
                : 'Create your first task to get started'
              }
            </p>
            {!searchQuery && filterStatus === 'all' && (
              <button
                onClick={() => setShowModal(true)}
                className="btn-primary inline-flex items-center gap-2"
              >
                <Plus size={20} />
                Create Task
              </button>
            )}
          </div>
        ) : (
          filteredTasks.map((task, index) => (
            <div
              key={task.$id}
              className="glass-effect rounded-xl p-5 border border-white/10 hover:border-amber-500/30 transition-all duration-300 group animate-slide-up"
              style={{ animationDelay: `${0.2 + index * 0.05}s` }}
            >
              <div className="flex items-start gap-4">
                <button
                  onClick={() => handleStatusToggle(task)}
                  className={`
                    mt-1 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-300
                    ${task.status === 'completed'
                      ? 'bg-green-500 border-green-500'
                      : 'border-slate-600 hover:border-amber-500'
                    }
                  `}
                >
                  {task.status === 'completed' && (
                    <CheckCircle2 className="text-slate-950" size={16} />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <h3 className={`
                    text-lg font-semibold mb-1 transition-colors
                    ${task.status === 'completed' 
                      ? 'text-slate-500 line-through' 
                      : 'text-slate-200 group-hover:text-amber-400'
                    }
                  `}>
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="text-slate-400 text-sm mb-3">{task.description}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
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
                    <span className={`
                      px-3 py-1 rounded-full text-xs font-medium
                      ${task.priority === 'high' 
                        ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                        : task.priority === 'medium'
                        ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                        : 'bg-green-500/20 text-green-300 border border-green-500/30'
                      }
                    `}>
                      {task.priority} priority
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEditModal(task)}
                    className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 transition-colors"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(task.$id, task.title)}
                    className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="glass-effect rounded-2xl p-8 max-w-lg w-full border border-white/10 animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-serif gradient-text">
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X size={24} className="text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Task Title
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input-field"
                  placeholder="Enter task title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field min-h-[100px] resize-none"
                  placeholder="Enter task description (optional)"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="input-field"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="input-field"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 btn-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 btn-primary"
                >
                  {loading ? 'Saving...' : editingTask ? 'Update Task' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
