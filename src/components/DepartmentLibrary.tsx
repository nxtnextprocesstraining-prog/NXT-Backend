
import React, { useState, useRef } from 'react';
import { FileText, Upload, Trash2, Download, BookOpen, FileUp, Eye } from 'lucide-react';
import FileViewer from './FileViewer';

interface LectureFile {
  id: string;
  title: string;
  format: string;
  date: string;
  size: string;
  url: string;
  type: string;
}

export default function DepartmentLibrary({ department }: { department: string }) {
  const [files, setFiles] = useState<LectureFile[]>([
    { 
      id: '1', 
      title: 'Introduction_to_Subject.pdf', 
      format: 'PDF', 
      date: '2024-03-01', 
      size: '2.4 MB',
      url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      type: 'application/pdf'
    },
  ]);
  const [viewingFile, setViewingFile] = useState<LectureFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const newFile: LectureFile = {
      id: Math.random().toString(36).substr(2, 9),
      title: file.name,
      format: file.name.split('.').pop()?.toUpperCase() || 'FILE',
      date: new Date().toISOString().split('T')[0],
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      url: URL.createObjectURL(file),
      type: file.type
    };
    setFiles([newFile, ...files]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const deleteFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <BookOpen className="text-blue-600" size={18} />
          <h3 className="font-bold text-slate-700 text-sm">{department} Library</h3>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 hover:bg-blue-700 transition-colors"
        >
          <FileUp size={14} />
          Upload File
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
        />
      </div>
      <div className="divide-y divide-slate-100">
        {files.length === 0 ? (
          <div className="p-12 text-center text-slate-400 italic text-sm">
            No files in this library yet.
          </div>
        ) : (
          files.map(file => (
            <div key={file.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                  <FileText size={16} />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">{file.title}</p>
                  <p className="text-[10px] text-slate-500 uppercase">{file.format} • {file.size} • {file.date}</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button 
                  onClick={() => setViewingFile(file)}
                  className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                  title="View"
                >
                  <Eye size={16} />
                </button>
                <a 
                  href={file.url} 
                  download={file.title}
                  className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
                  title="Download"
                >
                  <Download size={16} />
                </a>
                <button 
                  onClick={() => deleteFile(file.id)}
                  className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <FileViewer 
        file={viewingFile ? { name: viewingFile.title, url: viewingFile.url, type: viewingFile.type } : null} 
        onClose={() => setViewingFile(null)} 
      />
    </div>
  );
}
