import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Smartphone, AlertTriangle, AlertCircle, CheckCircle2 } from 'lucide-react';

const API_BASE = 'http://localhost:8000/api';

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [whatsappMockMsg, setWhatsappMockMsg] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await axios.get(`${API_BASE}/dashboard`);
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendAlert = async (product) => {
    try {
      const res = await axios.post(`${API_BASE}/whatsapp-mock`, {
        product_name: product.product,
        alert_level: product.alert,
        recommendation: product.recommendation
      });
      setWhatsappMockMsg(res.data.message);
      setTimeout(() => setWhatsappMockMsg(null), 5000);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center p-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory Intelligence</h1>
          <p className="text-slate-400 mt-1">AI-powered forecasts & recommendations</p>
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/50">
              <th className="p-4 font-semibold text-slate-300">Product</th>
              <th className="p-4 font-semibold text-slate-300">Current Stock</th>
              <th className="p-4 font-semibold text-slate-300 pr-8 text-right">Forecast (4W)</th>
              <th className="p-4 font-semibold text-slate-300">Status</th>
              <th className="p-4 font-semibold text-slate-300">Recommendation</th>
              <th className="p-4 font-semibold text-slate-300 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {products.map((p, idx) => (
              <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                <td className="p-4 font-medium flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-800 border border-slate-700">
                    <Package className="w-4 h-4 text-indigo-400" />
                  </div>
                  {p.product}
                </td>
                <td className="p-4 text-slate-300">{p.current_stock}</td>
                <td className="p-4 text-right pr-8">
                  <span className="font-semibold text-slate-200">{p.forecast_4week}</span>
                  <div className="text-xs text-slate-500 mt-1">Range: {p.confidence_lower}-{p.confidence_upper}</div>
                </td>
                <td className="p-4">
                  {p.alert_icon === '🔴' && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-500 border border-red-500/20"><AlertCircle className="w-3.5 h-3.5"/> Critical</span>}
                  {p.alert_icon === '🟡' && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20"><AlertTriangle className="w-3.5 h-3.5"/> Warning</span>}
                  {p.alert_icon === '🟢' && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"><CheckCircle2 className="w-3.5 h-3.5"/> Healthy</span>}
                </td>
                <td className="p-4 text-sm text-slate-300 max-w-xs">{p.recommendation}</td>
                <td className="p-4 text-right">
                  <button 
                    onClick={() => handleSendAlert(p)}
                    className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium bg-indigo-500 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
                  >
                    <Smartphone className="w-4 h-4" /> Alert
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {whatsappMockMsg && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className="bg-[#128C7E] text-white p-4 rounded-2xl shadow-xl max-w-sm border border-[#075E54]/20 flex gap-3">
            <div className="bg-white/20 p-2 rounded-full h-10 w-10 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100 mb-1">WhatsApp</p>
              <p className="text-sm font-medium leading-snug">{whatsappMockMsg}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
