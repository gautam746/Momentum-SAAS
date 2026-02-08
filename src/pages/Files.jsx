import { useState, useEffect } from 'react';
import { storage, databases, BUCKET_ID, DATABASE_ID, ACTIVITY_COLLECTION_ID } from '../appwrite/config';
import { ID } from 'appwrite';
import { 
  Upload, 
  File as FileIcon, 
  Trash2, 
  Download,
  Search,
  Image as ImageIcon,
  FileText,
  Film
} from 'lucide-react';

const Files = ({ user }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const response = await storage.listFiles(BUCKET_ID);
      setFiles(response.files);
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setLoading(false);
    }
  };

  const logActivity = async (action, fileName) => {
    try {
      await databases.createDocument(
        DATABASE_ID,
        ACTIVITY_COLLECTION_ID,
        ID.unique(),
        {
          userId: user.$id,
          action: action,
          taskTitle: fileName,
          timestamp: new Date().toISOString()
        }
      );
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      await storage.createFile(BUCKET_ID, ID.unique(), file);
      await logActivity('Uploaded file', file.name);
      await fetchFiles();
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload file. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (fileId, fileName) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;

    try {
      await storage.deleteFile(BUCKET_ID, fileId);
      await logActivity('Deleted file', fileName);
      await fetchFiles();
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  };

  const handleDownload = (fileId, fileName) => {
    const result = storage.getFileDownload(BUCKET_ID, fileId);
    const link = document.createElement('a');
    link.href = result.href;
    link.download = fileName;
    link.click();
    logActivity('Downloaded file', fileName);
  };

  const getFileIcon = (mimeType) => {
    if (mimeType.startsWith('image/')) return ImageIcon;
    if (mimeType.startsWith('video/')) return Film;
    if (mimeType.includes('pdf') || mimeType.includes('document')) return FileText;
    return FileIcon;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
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
          <h1 className="text-4xl font-serif gradient-text mb-2">Files</h1>
          <p className="text-slate-400">Upload and manage your documents</p>
        </div>
        <label className="btn-primary flex items-center gap-2 w-full md:w-auto justify-center cursor-pointer">
          <Upload size={20} />
          {uploading ? 'Uploading...' : 'Upload File'}
          <input
            type="file"
            onChange={handleFileUpload}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>

      {/* Search */}
      <div className="glass-effect rounded-xl p-4 border border-white/10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files..."
            className="input-field pl-11 w-full"
          />
        </div>
      </div>

      {/* Files Grid */}
      {filteredFiles.length === 0 ? (
        <div className="glass-effect rounded-2xl p-12 text-center border border-white/10 animate-scale-in">
          <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mx-auto mb-4">
            <Upload className="text-slate-600" size={40} />
          </div>
          <h3 className="text-xl font-semibold text-slate-300 mb-2">No files found</h3>
          <p className="text-slate-400 mb-6">
            {searchQuery ? 'Try adjusting your search' : 'Upload your first file to get started'}
          </p>
          {!searchQuery && (
            <label className="btn-primary inline-flex items-center gap-2 cursor-pointer">
              <Upload size={20} />
              Upload File
              <input
                type="file"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFiles.map((file, index) => {
            const Icon = getFileIcon(file.mimeType);
            
            return (
              <div
                key={file.$id}
                className="glass-effect rounded-xl p-5 border border-white/10 hover:border-amber-500/30 transition-all duration-300 group animate-slide-up"
                style={{ animationDelay: `${0.2 + index * 0.05}s` }}
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20">
                    <Icon className="text-amber-400" size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-slate-200 truncate group-hover:text-amber-400 transition-colors">
                      {file.name}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {formatFileSize(file.sizeOriginal)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDownload(file.$id, file.name)}
                    className="flex-1 btn-ghost text-sm flex items-center justify-center gap-2"
                  >
                    <Download size={16} />
                    Download
                  </button>
                  <button
                    onClick={() => handleDelete(file.$id, file.name)}
                    className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Files;
