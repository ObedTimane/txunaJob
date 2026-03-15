import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, User, LogOut, Shield } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-stone-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="bg-emerald-600 p-1.5 rounded-lg">
            <Briefcase className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-stone-900">Txuna Job</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link to="/" className="text-sm font-medium text-stone-600 hover:text-emerald-600 transition-colors">
            Explorar Técnicos
          </Link>
          
          {user ? (
            <div className="flex items-center gap-4">
              {user.role === 'admin' && (
                <Link to="/admin" className="p-2 text-stone-500 hover:text-emerald-600 transition-colors" title="Painel Admin">
                  <Shield className="w-5 h-5" />
                </Link>
              )}
              <Link to="/profile" className="p-2 text-stone-500 hover:text-emerald-600 transition-colors" title="Meu Perfil">
                <User className="w-5 h-5" />
              </Link>
              <button 
                onClick={handleLogout}
                className="p-2 text-stone-500 hover:text-red-600 transition-colors"
                title="Sair"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-sm font-medium text-stone-600 hover:text-emerald-600">
                Entrar
              </Link>
              <Link to="/register" className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors">
                Sou Técnico
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
