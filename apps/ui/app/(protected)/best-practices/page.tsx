"use client";
import { useEffect, useState } from "react";
import { useApiHelpers } from "@/lib/api";
import { withAuth } from "@/lib/auth";

type Filters = { product?: string; work_type?: string; procedure?: string };

function BestPracticesPage() {
  const { getBestPractices } = useApiHelpers();
  const [filters, setFilters] = useState<Filters>(() => {
    try { return JSON.parse(localStorage.getItem('bp_filters') || '{}'); } catch { return {}; }
  });
  const [items, setItems] = useState<any[]>([]);

  async function load() {
    const data = await getBestPractices(filters);
    setItems(data);
    try { localStorage.setItem('bp_filters', JSON.stringify(filters)); } catch {}
  }

  useEffect(() => { void load(); }, [filters.product, filters.work_type, filters.procedure]);

  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold mb-3">Best Practices</h1>
      <div className="grid grid-cols-3 gap-2 mb-3">
        <input placeholder="Product" value={filters.product || ''} onChange={e=>setFilters(f=>({...f, product: e.target.value||undefined}))} className="border p-2 rounded"/>
        <input placeholder="Work Type" value={filters.work_type || ''} onChange={e=>setFilters(f=>({...f, work_type: e.target.value||undefined}))} className="border p-2 rounded"/>
        <input placeholder="Procedure" value={filters.procedure || ''} onChange={e=>setFilters(f=>({...f, procedure: e.target.value||undefined}))} className="border p-2 rounded"/>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {items.map((bp) => (
          <div key={bp.bp_id} className="border rounded overflow-hidden">
            {bp.thumb_url ? <img src={bp.thumb_url} alt={bp.title} className="w-full h-32 object-cover"/> : <div className="h-32 bg-gray-200"/>}
            <div className="p-2">
              <div className="font-medium truncate">{bp.title}</div>
              {bp.description && <div className="text-xs text-gray-600 line-clamp-2">{bp.description}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default withAuth(BestPracticesPage);


