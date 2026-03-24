
import React, { useState, useRef } from 'react';
import { FileText, Search, Upload, Hash, Trash2, Download, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import FileViewer from './FileViewer';

interface AdmissionFile {
  id: string;
  fileNumber: string;
  name: string;
  type: string;
  date: string;
  size: string;
  url: string;
  mimeType: string;
}

export default function AdmissionLibrary() {
  const [files, setFiles] = useState<AdmissionFile[]>([
    { 
      id: '1', 
      fileNumber: 'NXT-1001', 
      name: 'Student_Registration_Form.pdf', 
      type: 'PDF', 
      date: '2024-03-01', 
      size: '1.2 MB',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      mimeType: 'application/pdf'
    },
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingFile, setViewingFile] = useState<AdmissionFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const newFile: AdmissionFile = {
      id: Math.random().toString(36).substr(2, 9),
      fileNumber: `NXT-${Math.floor(1000 + Math.random() * 9000)}`,
      name: file.name,
      type: file.name.split('.').pop()?.toUpperCase() || 'FILE',
      date: new Date().toISOString().split('T')[0],
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      url: URL.createObjectURL(file),
      mimeType: file.type
    };
    setFiles([newFile, ...files]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const deleteFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const filteredFiles = files.filter(f => 
    f.fileNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Admission Library</h2>
          <p className="text-slate-500">Manage student files and registration documents</p>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="bg-emerald-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-100"
        >
          <Upload size={20} />
          Upload Student File
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
        />
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
        <Search className="text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Search by File Number (e.g. NXT-1001) or Name..."
          className="flex-1 outline-none text-sm"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-bold text-slate-700">File Number</th>
              <th className="px-6 py-4 font-bold text-slate-700">Name</th>
              <th className="px-6 py-4 font-bold text-slate-700">Type</th>
              <th className="px-6 py-4 font-bold text-slate-700">Date</th>
              <th className="px-6 py-4 font-bold text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredFiles.map(file => (
              <tr key={file.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-md font-mono text-xs font-bold">
                    {file.fileNumber}
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-slate-900">{file.name}</td>
                <td className="px-6 py-4 text-slate-500">{file.type}</td>
                <td className="px-6 py-4 text-slate-500">{file.date}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setViewingFile(file)}
                      className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                      title="View"
                    >
                      <Eye size={18} />
                    </button>
                    <a 
                      href={file.url} 
                      download={file.name}
                      className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
                      title="Download"
                    >
                      <Download size={18} />
                    </a>
                    <button 
                      onClick={() => deleteFile(file.id)}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredFiles.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">No files found matching your search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <FileViewer 
        file={viewingFile ? { name: viewingFile.name, url: viewingFile.url, type: viewingFile.mimeType } : null} 
        onClose={() => setViewingFile(null)} 
      />
    </div>
  );
}
