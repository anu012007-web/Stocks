import React, { useState } from 'react';
import axios from 'axios';
import { UploadCloud, FileType, CheckCircle2 } from 'lucide-react';

const API_BASE = 'http://localhost:8000/api';

export default function Upload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files?.length) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await axios.post(`${API_BASE}/upload`, formData);
      setResult(res.data);
      setTimeout(onUploadSuccess, 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-12">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold">Upload Sales Data</h2>
        <p className="text-slate-400 mt-2">Drop your CSV to generate AI forecasts</p>
      </div>

      <div 
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="glass-panel p-12 text-center border-dashed border-2 border-indigo-500/30 hover:border-indigo-500/60 transition-colors cursor-pointer"
      >
        {!file ? (
          <div className="flex flex-col items-center relative">
            <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4">
              <UploadCloud className="w-8 h-8 text-indigo-400" />
            </div>
            <p className="font-medium text-lg">Drag & drop your CSV here</p>
            <p className="text-sm text-slate-500 mt-1">or click to browse from your computer</p>
            <input 
              type="file" 
              accept=".csv" 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={(e) => setFile(e.target.files?.[0])}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <FileType className="w-12 h-12 text-indigo-400 mb-4" />
            <p className="font-medium text-lg">{file.name}</p>
            <p className="text-sm text-slate-400">{(file.size / 1024).toFixed(2)} KB</p>
            
            <button 
              onClick={handleUpload}
              disabled={loading}
              className="mt-6 inline-flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 px-6 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-500/25 transition-all w-full justify-center max-w-xs"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Analyze Data</>
              )}
            </button>
          </div>
        )}
      </div>

      {result && (
        <div className="mt-8 glass-panel p-6 border-emerald-500/30">
          <div className="flex items-center gap-3 text-emerald-400 mb-2">
            <CheckCircle2 className="w-5 h-5" />
            <h3 className="font-semibold text-lg">Analysis Complete</h3>
          </div>
          <p className="text-sm text-slate-300">Successfully processed {result.total_rows} rows.</p>
          <div className="mt-4 text-xs text-slate-400 bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono">
            {JSON.stringify(result.suggested_mapping, null, 2)}
          </div>
        </div>
      )}
    </div>
  );
}
