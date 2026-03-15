import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { MapPin, Phone, Mail, Calendar, GraduationCap, Languages, History, Send, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function TechnicianDetail() {
  const { id } = useParams();
  const [tech, setTech] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    client_name: '',
    client_phone: '',
    address: '',
    description: ''
  });

  useEffect(() => {
    fetch(`/api/technicians/${id}`)
      .then(res => res.json())
      .then(data => {
        setTech(data);
        setLoading(false);
      });
  }, [id]);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/services/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, technician_id: id })
    });
    if (res.ok) {
      setFormSubmitted(true);
      setTimeout(() => {
        setShowForm(false);
        setFormSubmitted(false);
      }, 3000);
    }
  };

  if (loading) return <div className="py-20 text-center">Carregando perfil...</div>;
  if (!tech) return <div className="py-20 text-center">Técnico não encontrado.</div>;

  return (
    <div className="space-y-8">
      {/* Header Profile */}
      <div className="bg-white rounded-3xl border border-stone-200 p-8 flex flex-col md:flex-row gap-8 items-start">
        <div className="w-48 h-48 rounded-3xl overflow-hidden shrink-0 border-4 border-emerald-50 shadow-lg">
          <img 
            src={tech.photo_url || `https://picsum.photos/seed/${tech.id}/400/400`} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex-1 space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
              {tech.category_name}
            </span>
            <h1 className="text-3xl font-black text-stone-900 mt-2">{tech.full_name}</h1>
            <div className="flex items-center gap-4 mt-2 text-stone-500 text-sm">
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" /> Maputo, MZ
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" /> {tech.availability || 'Disponibilidade sob consulta'}
              </div>
            </div>
          </div>
          <p className="text-stone-600 leading-relaxed max-w-3xl">
            {tech.description || 'Este técnico ainda não adicionou uma descrição profissional.'}
          </p>
          <button 
            onClick={() => setShowForm(true)}
            className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 flex items-center gap-2"
          >
            <Send className="w-5 h-5" /> Solicitar Serviço
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Experience */}
          <section className="bg-white rounded-3xl border border-stone-200 p-8">
            <h2 className="text-xl font-black mb-6 flex items-center gap-2">
              <History className="w-6 h-6 text-emerald-600" /> Experiência Profissional
            </h2>
            {tech.experiences?.length > 0 ? (
              <div className="space-y-6">
                {tech.experiences.map((exp: any) => (
                  <div key={exp.id} className="relative pl-6 border-l-2 border-stone-100 pb-6 last:pb-0">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-emerald-600 border-4 border-white"></div>
                    <h4 className="font-bold text-stone-900">{exp.location}</h4>
                    <p className="text-xs text-stone-400 font-medium">{exp.start_date} - {exp.end_date || 'Presente'}</p>
                    <p className="text-sm text-stone-600 mt-2">{exp.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-stone-400 text-sm italic">Nenhuma experiência registrada.</p>
            )}
          </section>

          {/* Education */}
          <section className="bg-white rounded-3xl border border-stone-200 p-8">
            <h2 className="text-xl font-black mb-6 flex items-center gap-2">
              <GraduationCap className="w-6 h-6 text-emerald-600" /> Educação e Formação
            </h2>
            {tech.education?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tech.education.map((edu: any) => (
                  <div key={edu.id} className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                    <h4 className="font-bold text-stone-900">{edu.degree}</h4>
                    <p className="text-xs text-stone-500">{edu.institution}</p>
                    <p className="text-[10px] text-stone-400 mt-1">{edu.start_date} - {edu.end_date}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-stone-400 text-sm italic">Nenhuma formação registrada.</p>
            )}
          </section>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-8">
          {/* Contacts */}
          <section className="bg-white rounded-3xl border border-stone-200 p-8">
            <h2 className="text-xl font-black mb-6">Contactos</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-stone-400 uppercase">Telefone</p>
                  <p className="text-sm font-medium">{tech.contacts?.phone1 || 'Não informado'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-stone-400 uppercase">Email</p>
                  <p className="text-sm font-medium">{tech.contacts?.email || 'Não informado'}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Languages */}
          <section className="bg-white rounded-3xl border border-stone-200 p-8">
            <h2 className="text-xl font-black mb-6 flex items-center gap-2">
              <Languages className="w-6 h-6 text-emerald-600" /> Idiomas
            </h2>
            <div className="flex flex-wrap gap-2">
              {tech.languages?.length > 0 ? (
                tech.languages.map((lang: any) => (
                  <span key={lang.id} className="bg-stone-100 text-stone-700 px-3 py-1 rounded-lg text-sm font-medium">
                    {lang.language}
                  </span>
                ))
              ) : (
                <p className="text-stone-400 text-sm italic">Não informado.</p>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Request Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
            onClick={() => setShowForm(false)}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
          >
            {formSubmitted ? (
              <div className="p-12 text-center space-y-4">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                </div>
                <h3 className="text-2xl font-black text-stone-900">Solicitação Enviada!</h3>
                <p className="text-stone-500">O técnico {tech.full_name} foi notificado e entrará em contacto em breve.</p>
              </div>
            ) : (
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-black text-stone-900">Solicitar Serviço</h3>
                  <button onClick={() => setShowForm(false)} className="p-2 hover:bg-stone-100 rounded-full">
                    <X className="w-6 h-6 text-stone-400" />
                  </button>
                </div>
                <form onSubmit={handleRequestSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Seu Nome</label>
                    <input 
                      type="text" required
                      className="w-full bg-stone-50 border-stone-200 rounded-xl py-3 px-4"
                      value={formData.client_name}
                      onChange={(e) => setFormData({...formData, client_name: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Telefone</label>
                      <input 
                        type="tel" required
                        className="w-full bg-stone-50 border-stone-200 rounded-xl py-3 px-4"
                        value={formData.client_phone}
                        onChange={(e) => setFormData({...formData, client_phone: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Endereço</label>
                      <input 
                        type="text" required
                        className="w-full bg-stone-50 border-stone-200 rounded-xl py-3 px-4"
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Descrição do Problema</label>
                    <textarea 
                      required
                      className="w-full bg-stone-50 border-stone-200 rounded-xl py-3 px-4 h-32 resize-none"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                    ></textarea>
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100">
                    Enviar Solicitação
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}

function X({ className, ...props }: any) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
      {...props}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
