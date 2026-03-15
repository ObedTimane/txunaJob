import { Link } from 'react-router-dom';
import { MapPin, Star, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface Technician {
  id: number;
  full_name: string;
  category_name: string;
  photo_url: string;
  description: string;
}

export default function TechnicianCard({ tech }: { tech: any }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-stone-200 overflow-hidden hover:shadow-xl transition-all group"
    >
      <div className="aspect-[4/3] relative overflow-hidden">
        <img 
          src={tech.photo_url ? tech.photo_url : `https://picsum.photos/seed/${tech.id}/400/300`} 
          alt={tech.full_name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold text-emerald-700 flex items-center gap-1">
          <Star className="w-3 h-3 fill-emerald-700" />
          4.9
        </div>
      </div>
      
      <div className="p-5">
        <div className="mb-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
            {tech.category_name}
          </span>
        </div>
        <h3 className="text-lg font-bold text-stone-900 mb-2">{tech.full_name}</h3>
        <p className="text-sm text-stone-500 line-clamp-2 mb-4">
          {tech.description || "Nenhuma descrição fornecida."}
        </p>
        
        <div className="flex items-center justify-between pt-4 border-t border-stone-100">
          <div className="flex items-center gap-1 text-stone-400">
            <MapPin className="w-4 h-4" />
            <span className="text-xs">Maputo, MZ</span>
          </div>
          <Link 
            to={`/technician/${tech.id}`}
            className="flex items-center gap-1 text-sm font-bold text-emerald-600 hover:gap-2 transition-all"
          >
            Ver Perfil <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
