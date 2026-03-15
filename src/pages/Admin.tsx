import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Check, X, Plus, Users, LayoutGrid } from 'lucide-react';

export default function Admin() {
  const { token } = useAuth();
  const [pendingCategories, setPendingCategories] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPendingCategories();
  }, []);

  const fetchPendingCategories = async () => {
    const res = await fetch('/api/admin/categories/pending', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setPendingCategories(data);
  };

  const approveCategory = async (id: number) => {
    await fetch(`/api/admin/categories/${id}/approve`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchPendingCategories();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <div className="bg-stone-900 p-3 rounded-2xl">
          <Shield className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-stone-900">Painel Administrativo</h1>
          <p className="text-stone-500">Gerencie categorias e solicitações do sistema.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center">
            <LayoutGrid className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-stone-400 uppercase">Categorias Pendentes</p>
            <p className="text-2xl font-black text-stone-900">{pendingCategories.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-stone-400 uppercase">Total de Técnicos</p>
            <p className="text-2xl font-black text-stone-900">--</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Categories */}
        <section className="bg-white rounded-3xl border border-stone-200 overflow-hidden">
          <div className="p-6 border-b border-stone-100 flex justify-between items-center">
            <h2 className="text-lg font-bold">Aprovar Categorias</h2>
            <button className="text-emerald-600 hover:bg-emerald-50 p-2 rounded-lg transition-colors">
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <div className="divide-y divide-stone-100">
            {pendingCategories.length === 0 ? (
              <div className="p-12 text-center text-stone-400 italic">
                Nenhuma categoria aguardando aprovação.
              </div>
            ) : (
              pendingCategories.map((cat: any) => (
                <div key={cat.id} className="p-4 flex items-center justify-between hover:bg-stone-50 transition-colors">
                  <span className="font-medium text-stone-700">{cat.name}</span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => approveCategory(cat.id)}
                      className="p-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* System Stats or Logs */}
        <section className="bg-white rounded-3xl border border-stone-200 p-6">
          <h2 className="text-lg font-bold mb-4">Ações Rápidas</h2>
          <div className="grid grid-cols-2 gap-4">
            <button className="p-4 bg-stone-50 rounded-2xl border border-stone-100 text-left hover:border-emerald-300 transition-all group">
              <p className="text-xs font-bold text-stone-400 uppercase mb-1">Exportar</p>
              <p className="font-bold text-stone-700 group-hover:text-emerald-600">Lista de Técnicos</p>
            </button>
            <button className="p-4 bg-stone-50 rounded-2xl border border-stone-100 text-left hover:border-emerald-300 transition-all group">
              <p className="text-xs font-bold text-stone-400 uppercase mb-1">Ver</p>
              <p className="font-bold text-stone-700 group-hover:text-emerald-600">Solicitações Globais</p>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
