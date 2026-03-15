import React, { useState, useEffect } from 'react';
import TechnicianCard from '../components/TechnicianCard';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';

export default function Home() {
  const [techs, setTechs] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
    fetchTechs();
  }, [selectedCategory]);

  const fetchCategories = async () => {
    const res = await fetch('/api/categories');
    const data = await res.json();
    setCategories(data);
  };

  const fetchTechs = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory) params.append('category', selectedCategory);
    if (search) params.append('search', search);
    
    const res = await fetch(`/api/technicians?${params.toString()}`);
    const data = await res.json();
    setTechs(data);
    setLoading(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTechs();
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="text-center space-y-4 py-12">
        <h1 className="text-4xl md:text-6xl font-black tracking-tight text-stone-900">
          Encontre o <span className="text-emerald-600">Técnico Ideal</span>
        </h1>
        <p className="text-stone-500 max-w-2xl mx-auto text-lg">
          Conectamos você com os melhores profissionais de Moçambique para serviços de manutenção, reparação e construção.
        </p>
        
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2 p-2 bg-white rounded-2xl shadow-lg border border-stone-100">
          <div className="flex-1 flex items-center gap-2 px-4">
            <Search className="w-5 h-5 text-stone-400" />
            <input 
              type="text" 
              placeholder="Pesquisar por nome ou serviço..."
              className="w-full bg-transparent border-none focus:ring-0 text-stone-900 placeholder:text-stone-400"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-colors">
            Pesquisar
          </button>
        </form>
      </section>

      {/* Filters & Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <aside className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Filter className="w-5 h-5" /> Filtros
            </h2>
            <button 
              onClick={() => { setSelectedCategory(''); setSearch(''); }}
              className="text-xs font-bold text-emerald-600 hover:underline"
            >
              Limpar
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Categorias</label>
            <div className="flex flex-wrap lg:flex-col gap-2">
              {categories.map((cat: any) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.name === selectedCategory ? '' : cat.name)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all text-left ${
                    selectedCategory === cat.name 
                    ? 'bg-emerald-600 text-white shadow-md' 
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-emerald-300'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Feed */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-80 bg-stone-200 animate-pulse rounded-2xl"></div>
              ))}
            </div>
          ) : techs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {techs.map((tech: any) => (
                <div key={tech.id}>
                  <TechnicianCard tech={tech} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-stone-300">
              <SlidersHorizontal className="w-12 h-12 text-stone-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-stone-900">Nenhum técnico encontrado</h3>
              <p className="text-stone-500">Tente ajustar seus filtros ou pesquisar por outro termo.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
