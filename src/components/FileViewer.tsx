
import React from 'react';
import { X, Download, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FileViewerProps {
  file: {
    name: string;
    url: string;
    type: string;
    content?: string;
  } | null;
  onClose: () => void;
}

export default function FileViewer({ file, onClose }: FileViewerProps) {
  if (!file) return null;

  const isImage = file.type.startsWith('image/');
  const isPDF = file.type === 'application/pdf';
  const isVideo = file.type.startsWith('video/');
  const isText = file.type === 'text/plain' || !!file.content;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden"
        >
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                <ExternalLink size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">{file.name}</h3>
                <p className="text-xs text-slate-500">{file.type}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={file.url}
                download={file.name}
                className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
                title="Download"
              >
                <Download size={20} />
              </a>
              <button
                onClick={onClose}
                className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="flex-1 bg-slate-50 overflow-auto flex items-center justify-center p-8">
            {isImage ? (
              <img
                src={file.url}
                alt={file.name}
                className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                referrerPolicy="no-referrer"
              />
            ) : isPDF ? (
              <iframe
                src={file.url}
                className="w-full h-full rounded-lg border border-slate-200"
                title={file.name}
              />
            ) : isVideo ? (
              <video
                src={file.url}
                controls
                className="max-w-full max-h-full rounded-lg shadow-lg"
                autoPlay
              />
            ) : isText ? (
              <div className="w-full h-full bg-white p-8 rounded-lg border border-slate-200 overflow-auto font-mono text-sm whitespace-pre-wrap text-slate-800">
                {file.content || "No content available"}
              </div>
            ) : (
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-slate-200 rounded-3xl flex items-center justify-center mx-auto text-slate-400">
                  <ExternalLink size={40} />
                </div>
                <div>
                  <p className="text-slate-900 font-bold">Preview not available</p>
                  <p className="text-slate-500 text-sm">This file type cannot be previewed directly.</p>
                </div>
                <a
                  href={file.url}
                  download={file.name}
                  className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 transition-colors"
                >
                  <Download size={18} />
                  Download to View
                </a>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
