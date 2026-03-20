import { useState, useEffect } from 'react';
import API from '../api/axios';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { 
  FileText, 
  Link as LinkIcon, 
  Plus, 
  Search, 
  ExternalLink, 
  Trash2, 
  Star,
  Download
} from 'lucide-react';

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  
  // Form State
  const [title, setTitle] = useState('');
  const [type, setType] = useState('link');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState(null);
  const [subject, setSubject] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const { data } = await API.get('/resources');
      setResources(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      if (type === 'file' && !file) return alert('Please select a file');

      const formData = new FormData();
      formData.append('title', title);
      formData.append('type', type);
      formData.append('subject', subject);
      if (type === 'file') {
        formData.append('file', file);
      } else {
        formData.append('url', url);
      }

      await API.post('/resources', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      fetchResources();
      setIsModalOpen(false);
      resetForm();
    } catch (err) {
      alert('Upload failed');
    } finally {
      setSubmitLoading(false);
    }
  };

  const toggleFavorite = async (id) => {
    try {
      const { data } = await API.patch(`/resources/${id}/favorite`);
      setResources(resources.map(r => r._id === id ? data.data : r));
    } catch (err) {
      alert('Failed to update favorite');
    }
  };

  const deleteResource = async (id) => {
    if (!window.confirm('Delete this resource?')) return;
    try {
      await API.delete(`/resources/${id}`);
      setResources(resources.filter(r => r._id !== id));
    } catch (err) {
      alert('Failed to delete');
    }
  };

  const resetForm = () => {
    setTitle('');
    setType('link');
    setUrl('');
    setFile(null);
    setSubject('');
  };

  const filteredResources = resources.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(search.toLowerCase()) || 
                          r.subject?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || r.type === filter || (filter === 'favorite' && r.isFavorite);
    return matchesSearch && matchesFilter;
  });

  if (loading) return <div className="text-center py-10">Loading resources...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Resource Hub</h3>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Resource
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-4 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800"
            placeholder="Search by title or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex space-x-2">
          {['all', 'file', 'link', 'favorite'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-4 py-2 text-xs font-bold capitalize transition-all ${
                filter === f 
                ? 'bg-primary-600 text-white' 
                : 'bg-white text-gray-500 hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredResources.map((res) => (
          <div key={res._id} className="group relative rounded-2xl border bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
            <button 
              onClick={() => toggleFavorite(res._id)}
              className="absolute right-4 top-4 text-gray-300 hover:text-yellow-500 transition-colors"
            >
              <Star className={`h-5 w-5 ${res.isFavorite ? 'fill-yellow-500 text-yellow-500' : ''}`} />
            </button>
            
            <div className="mb-4">
              {res.type === 'file' ? (
                <div className="rounded-xl bg-blue-50 p-3 dark:bg-blue-900/30">
                  <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              ) : (
                <div className="rounded-xl bg-orange-50 p-3 dark:bg-orange-900/30">
                  <LinkIcon className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
              )}
            </div>

            <h4 className="mb-1 font-bold text-gray-900 dark:text-white truncate pr-6">{res.title}</h4>
            <p className="mb-4 text-xs font-medium text-primary-600 uppercase tracking-wider">{res.subject || 'No Subject'}</p>

            <div className="flex items-center justify-between border-t pt-4 dark:border-gray-700">
              <div className="flex space-x-2">
                {res.type === 'file' ? (
                  <a 
                    href={`${import.meta.env.VITE_API_URL.replace('/api', '')}${res.url}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-600 hover:bg-primary-600 hover:text-white dark:bg-gray-700 transition-all font-bold"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                ) : (
                  <a 
                    href={res.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-600 hover:bg-primary-600 hover:text-white dark:bg-gray-700 transition-all font-bold"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                <button 
                  onClick={() => deleteResource(res._id)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-600 hover:bg-red-600 hover:text-white dark:bg-gray-700 transition-all"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <span className="text-[10px] text-gray-400">
                {new Date(res.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
        {filteredResources.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500 italic">
            No resources found matching your criteria.
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Resource">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="flex space-x-2 rounded-lg bg-gray-100 p-1 dark:bg-gray-700">
            <button
              type="button"
              onClick={() => setType('link')}
              className={`flex-1 rounded-md py-1.5 text-xs font-bold transition-all ${type === 'link' ? 'bg-white shadow-sm dark:bg-gray-600 dark:text-white' : 'text-gray-500'}`}
            >
              URL Link
            </button>
            <button
              type="button"
              onClick={() => setType('file')}
              className={`flex-1 rounded-md py-1.5 text-xs font-bold transition-all ${type === 'file' ? 'bg-white shadow-sm dark:bg-gray-600 dark:text-white' : 'text-gray-500'}`}
            >
              Upload File
            </button>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Resource Title</label>
            <input
              type="text"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Subject / Category</label>
            <input
              type="text"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Physics, DBMS"
            />
          </div>

          {type === 'link' ? (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">URL</label>
              <input
                type="url"
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">File (PDF, Image, Max 5MB)</label>
              <input
                type="file"
                required
                className="w-full text-sm text-gray-500 file:mr-4 file:rounded-full file:border-0 file:bg-primary-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-primary-700 hover:file:bg-primary-100 dark:file:bg-primary-900/30 dark:file:text-primary-400"
                onChange={(e) => setFile(e.target.files[0])}
              />
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={submitLoading}>Save Resource</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Resources;
