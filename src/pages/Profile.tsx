import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Camera, Briefcase, FileText, History, GraduationCap, Languages, Clock, Phone, Bell, Check, X, Edit, Trash, Plus, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Profile() {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState('perfil');
  const [categories, setCategories] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [education, setEducation] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [contacts, setContacts] = useState({
    phone1: '',
    phone2: '',
    email: '',
    whatsapp: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Experience Form State
  const [showExpForm, setShowExpForm] = useState(false);
  const [editingExp, setEditingExp] = useState<any>(null);
  const [expFormData, setExpFormData] = useState({
    start_date: '',
    end_date: '',
    location: '',
    description: ''
  });
  const [expPhotos, setExpPhotos] = useState<FileList | null>(null);

  // Education Form State
  const [showEduForm, setShowEduForm] = useState(false);
  const [editingEdu, setEditingEdu] = useState<any>(null);
  const [eduFormData, setEduFormData] = useState({
    degree: '',
    institution: '',
    start_date: '',
    end_date: ''
  });

  // Language Form State
  const [newLanguage, setNewLanguage] = useState('');

  // Profile State
  const [profile, setProfile] = useState({
    full_name: '',
    category_id: '',
    description: '',
    availability: '',
    photo_url: ''
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  useEffect(() => {
    fetchCategories();
    fetchProfile();
    fetchNotifications();
    fetchExperiences();
    fetchEducation();
    fetchLanguages();
    fetchContacts();
  }, []);

  const fetchCategories = async () => {
    const res = await fetch('/api/categories');
    const data = await res.json();
    setCategories(data);
  };

  const fetchProfile = async () => {
    const res = await fetch('/api/technicians/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      setProfile(data);
    }
  };

  const fetchExperiences = async () => {
    const res = await fetch('/api/technicians/me/experiences', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setExperiences(data);
  };

  const fetchEducation = async () => {
    const res = await fetch('/api/technicians/me/education', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setEducation(data);
  };

  const fetchLanguages = async () => {
    const res = await fetch('/api/technicians/me/languages', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setLanguages(data);
  };

  const fetchContacts = async () => {
    const res = await fetch('/api/technicians/me/contacts', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      if (data) setContacts(data);
    }
  };

  const fetchNotifications = async () => {
    const res = await fetch('/api/technicians/me/notifications', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setNotifications(data);
  };

  const handleExpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingExp 
      ? `/api/technicians/me/experiences/${editingExp.id}` 
      : '/api/technicians/me/experiences';
    const method = editingExp ? 'PUT' : 'POST';

    const formData = new FormData();
    formData.append('start_date', expFormData.start_date);
    formData.append('end_date', expFormData.end_date);
    formData.append('location', expFormData.location);
    formData.append('description', expFormData.description);
    
    if (editingExp) {
      formData.append('existing_photos', editingExp.photos || '[]');
    }

    if (expPhotos) {
      for (let i = 0; i < expPhotos.length; i++) {
        formData.append('photos', expPhotos[i]);
      }
    }

    try {
      const res = await fetch(url, {
        method,
        headers: { 
          'Authorization': `Bearer ${token}` 
        },
        body: formData
      });
      if (res.ok) {
        fetchExperiences();
        setShowExpForm(false);
        setEditingExp(null);
        setExpFormData({ start_date: '', end_date: '', location: '', description: '' });
        setExpPhotos(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteExp = async (id: number) => {
    if (!confirm('Tem certeza que deseja remover esta experiência?')) return;
    try {
      const res = await fetch(`/api/technicians/me/experiences/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchExperiences();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEduSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingEdu 
      ? `/api/technicians/me/education/${editingEdu.id}` 
      : '/api/technicians/me/education';
    const method = editingEdu ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(eduFormData)
      });
      if (res.ok) {
        fetchEducation();
        setShowEduForm(false);
        setEditingEdu(null);
        setEduFormData({ degree: '', institution: '', start_date: '', end_date: '' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteEdu = async (id: number) => {
    if (!confirm('Tem certeza que deseja remover esta formação?')) return;
    try {
      const res = await fetch(`/api/technicians/me/education/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchEducation();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddLanguage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLanguage.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/technicians/me/languages', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ language: newLanguage })
      });
      if (res.ok) {
        fetchLanguages();
        setNewLanguage('');
        setMessage({ type: 'success', text: 'Idioma adicionado com sucesso!' });
      } else {
        const data = await res.json();
        setMessage({ type: 'error', text: data.error || 'Erro ao adicionar idioma.' });
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Erro de conexão ao adicionar idioma.' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const handleDeleteLanguage = async (id: number) => {
    try {
      const res = await fetch(`/api/technicians/me/languages/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchLanguages();
    } catch (err) {
      console.error(err);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append('full_name', profile.full_name);
    formData.append('category_id', profile.category_id);
    formData.append('description', profile.description);
    formData.append('availability', profile.availability);
    if (photoFile) formData.append('photo', photoFile);

    try {
      const res = await fetch('/api/technicians/profile', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (res.ok) setMessage({ type: 'success', text: 'Perfil atualizado com sucesso!' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Erro ao atualizar perfil.' });
    } finally {
      setLoading(false);
    }
  };

  const handleContactsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/technicians/me/contacts', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(contacts)
      });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Contactos atualizados com sucesso!' });
      } else {
        setMessage({ type: 'error', text: 'Erro ao atualizar contactos.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Erro de conexão ao atualizar contactos.' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  const tabs = [
    { id: 'perfil', label: 'Foto e Categoria', icon: Camera },
    { id: 'descricao', label: 'Descrição', icon: FileText },
    { id: 'experiencia', label: 'Experiência', icon: History },
    { id: 'educacao', label: 'Educação', icon: GraduationCap },
    { id: 'idiomas', label: 'Idiomas', icon: Languages },
    { id: 'disponibilidade', label: 'Disponibilidade', icon: Clock },
    { id: 'contactos', label: 'Contactos', icon: Phone },
    { id: 'notificacoes', label: 'Notificações', icon: Bell },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Sidebar Tabs */}
      <aside className="lg:col-span-1 space-y-2">
        <h2 className="text-xl font-black text-stone-900 mb-6">Configurações</h2>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
              activeTab === tab.id 
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' 
              : 'text-stone-500 hover:bg-stone-100'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
            {tab.id === 'notificacoes' && notifications.length > 0 && (
              <span className="ml-auto bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                {notifications.length}
              </span>
            )}
          </button>
        ))}
      </aside>

      {/* Content Area */}
      <div className="lg:col-span-3">
        <div className="bg-white rounded-3xl border border-stone-200 p-8 shadow-sm">
          {message.text && (
            <div className={`mb-6 p-4 rounded-xl text-sm font-bold flex items-center gap-2 ${
              message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
            }`}>
              {message.type === 'success' ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
              {message.text}
            </div>
          )}

          <AnimatePresence mode="wait">
            {activeTab === 'perfil' && (
              <motion.form 
                key="perfil"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={handleProfileSubmit}
                className="space-y-6"
              >
                <div className="flex items-center gap-8">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-3xl bg-stone-100 border-2 border-dashed border-stone-300 flex items-center justify-center overflow-hidden">
                      {photoFile ? (
                        <img src={URL.createObjectURL(photoFile)} className="w-full h-full object-cover" />
                      ) : (
                        <Camera className="w-8 h-8 text-stone-300" />
                      )}
                    </div>
                    <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl">
                      <span className="text-white text-xs font-bold">Alterar</span>
                      <input type="file" className="hidden" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} />
                    </label>
                  </div>
                  <div className="flex-1 space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Nome Completo</label>
                      <input 
                        type="text" 
                        className="w-full bg-stone-50 border-stone-200 rounded-xl py-3 px-4"
                        value={profile.full_name}
                        onChange={(e) => setProfile({...profile, full_name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Categoria Profissional</label>
                      <select 
                        className="w-full bg-stone-50 border-stone-200 rounded-xl py-3 px-4"
                        value={profile.category_id}
                        onChange={(e) => setProfile({...profile, category_id: e.target.value})}
                      >
                        <option value="">Selecionar categoria</option>
                        {categories.map((cat: any) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
                <button type="submit" className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all">
                  Salvar Alterações
                </button>
              </motion.form>
            )}

            {activeTab === 'experiencia' && (
              <motion.div 
                key="experiencia"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold">Experiência Profissional</h3>
                  <button 
                    onClick={() => {
                      setEditingExp(null);
                      setExpFormData({ start_date: '', end_date: '', location: '', description: '' });
                      setShowExpForm(true);
                    }}
                    className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all"
                  >
                    <Plus className="w-4 h-4" /> Adicionar
                  </button>
                </div>

                {showExpForm && (
                  <form onSubmit={handleExpSubmit} className="p-6 bg-stone-50 rounded-2xl border border-stone-200 space-y-4">
                    <h4 className="font-bold text-stone-900">{editingExp ? 'Editar Experiência' : 'Nova Experiência'}</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Data de Início</label>
                        <input 
                          type="text" placeholder="Ex: Jan 2020"
                          className="w-full bg-white border-stone-200 rounded-xl py-2 px-4 text-sm"
                          value={expFormData.start_date}
                          onChange={(e) => setExpFormData({...expFormData, start_date: e.target.value})}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Data de Fim</label>
                        <input 
                          type="text" placeholder="Ex: Atualmente"
                          className="w-full bg-white border-stone-200 rounded-xl py-2 px-4 text-sm"
                          value={expFormData.end_date}
                          onChange={(e) => setExpFormData({...expFormData, end_date: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Local / Empresa</label>
                      <input 
                        type="text" placeholder="Ex: Empresa de Construção X"
                        className="w-full bg-white border-stone-200 rounded-xl py-2 px-4 text-sm"
                        value={expFormData.location}
                        onChange={(e) => setExpFormData({...expFormData, location: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Descrição do Trabalho</label>
                      <textarea 
                        className="w-full bg-white border-stone-200 rounded-xl py-2 px-4 text-sm h-24 resize-none"
                        value={expFormData.description}
                        onChange={(e) => setExpFormData({...expFormData, description: e.target.value})}
                      ></textarea>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Fotos do Trabalho</label>
                      <div className="flex items-center gap-4">
                        <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-stone-200 rounded-xl cursor-pointer hover:bg-stone-50 transition-all">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <ImageIcon className="w-6 h-6 text-stone-400 mb-2" />
                            <p className="text-xs text-stone-500">Clique para selecionar fotos</p>
                          </div>
                          <input 
                            type="file" 
                            multiple 
                            className="hidden" 
                            onChange={(e) => setExpPhotos(e.target.files)}
                          />
                        </label>
                      </div>
                      {expPhotos && (
                        <p className="text-xs text-emerald-600 font-medium mt-1">{expPhotos.length} fotos selecionadas</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" className="bg-emerald-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-emerald-700">
                        {editingExp ? 'Salvar' : 'Adicionar'}
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setShowExpForm(false)}
                        className="bg-white text-stone-600 border border-stone-200 px-6 py-2 rounded-lg text-sm font-bold hover:bg-stone-100"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-4">
                  {experiences.length === 0 ? (
                    <p className="text-center py-12 text-stone-400 italic">Nenhuma experiência adicionada ainda.</p>
                  ) : (
                    experiences.map((exp: any) => (
                      <div key={exp.id} className="p-6 bg-white border border-stone-100 rounded-2xl flex justify-between items-start group hover:border-emerald-200 transition-all">
                        <div className="space-y-1">
                          <h4 className="font-bold text-stone-900">{exp.location}</h4>
                          <p className="text-xs text-stone-400 font-medium">{exp.start_date} - {exp.end_date || 'Presente'}</p>
                          <p className="text-sm text-stone-600 mt-2">{exp.description}</p>
                          {exp.photos && JSON.parse(exp.photos).length > 0 && (
                            <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                              {JSON.parse(exp.photos).map((photo: string, idx: number) => (
                                <img 
                                  key={idx} 
                                  src={photo} 
                                  alt="Trabalho" 
                                  className="w-20 h-20 object-cover rounded-lg border border-stone-100 flex-shrink-0"
                                  referrerPolicy="no-referrer"
                                />
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => {
                              setEditingExp(exp);
                              setExpFormData({
                                start_date: exp.start_date,
                                end_date: exp.end_date,
                                location: exp.location,
                                description: exp.description
                              });
                              setShowExpForm(true);
                            }}
                            className="p-2 text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteExp(exp.id)}
                            className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'educacao' && (
              <motion.div 
                key="educacao"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold">Educação e Formação</h3>
                  <button 
                    onClick={() => {
                      setEditingEdu(null);
                      setEduFormData({ degree: '', institution: '', start_date: '', end_date: '' });
                      setShowEduForm(true);
                    }}
                    className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all"
                  >
                    <Plus className="w-4 h-4" /> Adicionar
                  </button>
                </div>

                {showEduForm && (
                  <form onSubmit={handleEduSubmit} className="p-6 bg-stone-50 rounded-2xl border border-stone-200 space-y-4">
                    <h4 className="font-bold text-stone-900">{editingEdu ? 'Editar Formação' : 'Nova Formação'}</h4>
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Nome da Formação / Curso</label>
                      <input 
                        type="text" placeholder="Ex: Licenciatura em Engenharia Civil"
                        className="w-full bg-white border-stone-200 rounded-xl py-2 px-4 text-sm"
                        value={eduFormData.degree}
                        onChange={(e) => setEduFormData({...eduFormData, degree: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Instituição</label>
                      <input 
                        type="text" placeholder="Ex: Universidade Eduardo Mondlane"
                        className="w-full bg-white border-stone-200 rounded-xl py-2 px-4 text-sm"
                        value={eduFormData.institution}
                        onChange={(e) => setEduFormData({...eduFormData, institution: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Data de Início</label>
                        <input 
                          type="text" placeholder="Ex: 2015"
                          className="w-full bg-white border-stone-200 rounded-xl py-2 px-4 text-sm"
                          value={eduFormData.start_date}
                          onChange={(e) => setEduFormData({...eduFormData, start_date: e.target.value})}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold uppercase tracking-wider text-stone-400">Data de Fim</label>
                        <input 
                          type="text" placeholder="Ex: 2019"
                          className="w-full bg-white border-stone-200 rounded-xl py-2 px-4 text-sm"
                          value={eduFormData.end_date}
                          onChange={(e) => setEduFormData({...eduFormData, end_date: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" className="bg-emerald-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-emerald-700">
                        {editingEdu ? 'Salvar' : 'Adicionar'}
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setShowEduForm(false)}
                        className="bg-white text-stone-600 border border-stone-200 px-6 py-2 rounded-lg text-sm font-bold hover:bg-stone-100"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-4">
                  {education.length === 0 ? (
                    <p className="text-center py-12 text-stone-400 italic">Nenhuma formação adicionada ainda.</p>
                  ) : (
                    education.map((edu: any) => (
                      <div key={edu.id} className="p-6 bg-white border border-stone-100 rounded-2xl flex justify-between items-start group hover:border-emerald-200 transition-all">
                        <div className="space-y-1">
                          <h4 className="font-bold text-stone-900">{edu.degree}</h4>
                          <p className="text-sm text-stone-600">{edu.institution}</p>
                          <p className="text-xs text-stone-400 font-medium">{edu.start_date} - {edu.end_date || 'Presente'}</p>
                        </div>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => {
                              setEditingEdu(edu);
                              setEduFormData({
                                degree: edu.degree,
                                institution: edu.institution,
                                start_date: edu.start_date,
                                end_date: edu.end_date
                              });
                              setShowEduForm(true);
                            }}
                            className="p-2 text-stone-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteEdu(edu.id)}
                            className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'idiomas' && (
              <motion.div 
                key="idiomas"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <h3 className="text-lg font-bold">Idiomas</h3>
                
                <form onSubmit={handleAddLanguage} className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Ex: Português, Inglês, Changana..."
                    className="flex-1 bg-stone-50 border-stone-200 rounded-xl py-2 px-4 text-sm"
                    value={newLanguage}
                    onChange={(e) => setNewLanguage(e.target.value)}
                  />
                  <button 
                    type="submit"
                    className="bg-emerald-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Adicionar
                  </button>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {languages.length === 0 ? (
                    <p className="col-span-full text-center py-12 text-stone-400 italic">Nenhum idioma adicionado ainda.</p>
                  ) : (
                    languages.map((lang: any) => (
                      <div key={lang.id} className="flex justify-between items-center p-4 bg-white border border-stone-100 rounded-xl group hover:border-emerald-200 transition-all">
                        <span className="font-bold text-stone-700">{lang.language}</span>
                        <button 
                          onClick={() => handleDeleteLanguage(lang.id)}
                          className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'descricao' && (
              <motion.div 
                key="descricao"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <h3 className="text-lg font-bold">Apresentação Profissional</h3>
                <textarea 
                  className="w-full bg-stone-50 border-stone-200 rounded-2xl py-4 px-4 h-48 resize-none"
                  placeholder="Conte um pouco sobre sua trajetória e especialidades..."
                  maxLength={500}
                  value={profile.description}
                  onChange={(e) => setProfile({...profile, description: e.target.value})}
                ></textarea>
                <p className="text-xs text-stone-400 text-right">{profile.description.length}/500 caracteres</p>
                <button onClick={handleProfileSubmit} className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all">
                  Salvar Descrição
                </button>
              </motion.div>
            )}

            {activeTab === 'disponibilidade' && (
              <motion.div 
                key="disponibilidade"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <h3 className="text-lg font-bold">Disponibilidade</h3>
                <p className="text-sm text-stone-500 mb-4">Indique quando você está disponível para realizar serviços.</p>
                
                <div className="space-y-4">
                  <textarea 
                    className="w-full bg-stone-50 border-stone-200 rounded-2xl py-4 px-4 h-32 resize-none"
                    placeholder="Ex: Disponível todos os dias, Horário comercial, Apenas fins de semana..."
                    value={profile.availability}
                    onChange={(e) => setProfile({...profile, availability: e.target.value})}
                  ></textarea>
                  
                  <div className="flex flex-wrap gap-2">
                    {['Disponível todos os dias', 'Horário comercial', 'Apenas fins de semana', 'Noite e madrugadas'].map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => setProfile({...profile, availability: suggestion})}
                        className="text-xs bg-stone-100 hover:bg-emerald-50 hover:text-emerald-700 text-stone-600 px-3 py-1.5 rounded-full transition-all"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>

                  <button 
                    onClick={handleProfileSubmit} 
                    disabled={loading}
                    className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all disabled:opacity-50"
                  >
                    {loading ? 'Salvando...' : 'Salvar Disponibilidade'}
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'contactos' && (
              <motion.div 
                key="contactos"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <h3 className="text-lg font-bold">Informações de Contacto</h3>
                <p className="text-sm text-stone-500">Estes dados serão mostrados aos clientes que solicitarem seus serviços.</p>
                
                <form onSubmit={handleContactsSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-stone-400 uppercase">Telefone Principal</label>
                      <input 
                        type="tel" 
                        className="w-full bg-stone-50 border-stone-200 rounded-xl py-2 px-4 text-sm"
                        value={contacts.phone1}
                        onChange={(e) => setContacts({...contacts, phone1: e.target.value})}
                        placeholder="+258 ..."
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-stone-400 uppercase">Telefone Secundário</label>
                      <input 
                        type="tel" 
                        className="w-full bg-stone-50 border-stone-200 rounded-xl py-2 px-4 text-sm"
                        value={contacts.phone2}
                        onChange={(e) => setContacts({...contacts, phone2: e.target.value})}
                        placeholder="+258 ..."
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-stone-400 uppercase">Email de Contacto</label>
                      <input 
                        type="email" 
                        className="w-full bg-stone-50 border-stone-200 rounded-xl py-2 px-4 text-sm"
                        value={contacts.email}
                        onChange={(e) => setContacts({...contacts, email: e.target.value})}
                        placeholder="seuemail@exemplo.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-stone-400 uppercase">WhatsApp</label>
                      <input 
                        type="tel" 
                        className="w-full bg-stone-50 border-stone-200 rounded-xl py-2 px-4 text-sm"
                        value={contacts.whatsapp}
                        onChange={(e) => setContacts({...contacts, whatsapp: e.target.value})}
                        placeholder="+258 ..."
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={loading}
                    className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition-all disabled:opacity-50"
                  >
                    {loading ? 'Salvando...' : 'Salvar Contactos'}
                  </button>
                </form>
              </motion.div>
            )}

            {activeTab === 'notificacoes' && (
              <motion.div 
                key="notificacoes"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <h3 className="text-lg font-bold">Solicitações de Serviço</h3>
                {notifications.length === 0 ? (
                  <div className="text-center py-12 text-stone-400">
                    <Bell className="w-12 h-12 mx-auto mb-2 opacity-20" />
                    <p>Nenhuma nova solicitação no momento.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {notifications.map((notif: any) => (
                      <div key={notif.id} className="p-6 bg-stone-50 rounded-2xl border border-stone-100 space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-stone-900">{notif.client_name}</h4>
                            <p className="text-xs text-stone-500">{new Date(notif.created_at).toLocaleDateString()}</p>
                          </div>
                          <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase">Pendente</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-xs font-bold text-stone-400 uppercase">Telefone</p>
                            <p>{notif.client_phone}</p>
                          </div>
                          <div>
                            <p className="text-xs font-bold text-stone-400 uppercase">Endereço</p>
                            <p>{notif.address}</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-stone-400 uppercase">Descrição</p>
                          <p className="text-sm text-stone-600">{notif.service_description}</p>
                        </div>
                        <div className="flex gap-2 pt-2">
                          <button className="flex-1 bg-emerald-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-emerald-700">Aceitar</button>
                          <button className="flex-1 bg-white text-stone-600 border border-stone-200 py-2 rounded-lg text-sm font-bold hover:bg-stone-50">Recusar</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
