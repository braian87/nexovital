import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, signOut, updateProfile } from 'firebase/auth';
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { 
  Home, 
  Search, 
  Users, 
  User, 
  Heart, 
  MessageCircle, 
  Shield, 
  Stethoscope, 
  Plus,
  Menu,
  X,
  ChevronRight,
  LogOut
} from 'lucide-react';

// --- CONFIGURACIÓN FIREBASE ---
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'nexo-vital-app';

// --- COMPONENTES UI / ESTILOS ---
const colors = {
  brand: {
    50: '#f0fdf9',
    100: '#ccfbf1',
    500: '#14b8a6', // Teal principal
    600: '#0d9488',
    900: '#134e4a',
  },
  accent: {
    500: '#6366f1', // Indigo secundario
  },
  slate: {
    50: '#f8fafc',
    100: '#f1f5f9',
    800: '#1e293b',
    900: '#0f172a',
  }
};

// --- COMPONENTE PRINCIPAL APP ---
export default function NexoVitalApp() {
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState('home'); // home, match, community, profile
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Autenticación inicial
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Error en autenticación:", error);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // Función para cambiar vista
  const navigateTo = (view) => {
    setCurrentView(view);
    setIsMobileMenuOpen(false);
    window.scrollTo(0,0);
  };

  // Renderizador de Vistas
  const renderView = () => {
    switch (currentView) {
      case 'home': return <HomeView navigateTo={navigateTo} />;
      case 'match': return <MatchView />;
      case 'community': return <CommunityView user={user} />;
      case 'profile': return <ProfileView user={user} />;
      default: return <HomeView navigateTo={navigateTo} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-20 md:pb-0">
      {/* Navbar Superior (Desktop & Mobile Header) */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div 
              className="flex items-center gap-2 cursor-pointer" 
              onClick={() => navigateTo('home')}
            >
              <div className="bg-gradient-to-tr from-teal-500 to-teal-400 p-1.5 rounded-lg text-white">
                <BrainIcon size={24} />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 font-serif">
                Nexo<span className="text-teal-600">Vital</span>
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              <NavButton active={currentView === 'home'} onClick={() => navigateTo('home')}>Inicio</NavButton>
              <NavButton active={currentView === 'match'} onClick={() => navigateTo('match')}>Especialistas</NavButton>
              <NavButton active={currentView === 'community'} onClick={() => navigateTo('community')}>Comunidad</NavButton>
              <NavButton active={currentView === 'profile'} onClick={() => navigateTo('profile')}>Mi Perfil</NavButton>
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden">
              <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-slate-600 p-2">
                {isMobileMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu (Overlay) */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 absolute w-full px-4 py-4 space-y-3 shadow-xl">
             <button onClick={() => navigateTo('home')} className="block w-full text-left py-2 font-medium text-slate-600">Inicio</button>
             <button onClick={() => navigateTo('match')} className="block w-full text-left py-2 font-medium text-slate-600">Especialistas</button>
             <button onClick={() => navigateTo('community')} className="block w-full text-left py-2 font-medium text-slate-600">Comunidad</button>
             <button onClick={() => navigateTo('profile')} className="block w-full text-left py-2 font-medium text-slate-600">Mi Perfil</button>
          </div>
        )}
      </nav>

      {/* Contenido Principal */}
      <main className="pt-16 min-h-[calc(100vh-64px)]">
        {renderView()}
      </main>

      {/* Navbar Inferior (Solo Móvil - Estilo App) */}
      <div className="md:hidden fixed bottom-0 w-full bg-white border-t border-slate-200 px-6 py-3 flex justify-between items-center text-slate-400 z-50 pb-safe">
        <MobileNavIcon icon={<Home size={24} />} label="Inicio" active={currentView === 'home'} onClick={() => navigateTo('home')} />
        <MobileNavIcon icon={<Search size={24} />} label="Match" active={currentView === 'match'} onClick={() => navigateTo('match')} />
        <MobileNavIcon icon={<Users size={24} />} label="Comunidad" active={currentView === 'community'} onClick={() => navigateTo('community')} />
        <MobileNavIcon icon={<User size={24} />} label="Perfil" active={currentView === 'profile'} onClick={() => navigateTo('profile')} />
      </div>
    </div>
  );
}

// --- VISTAS ---

// 1. HOME VIEW
function HomeView({ navigateTo }) {
  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-teal-50/50 to-white pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full bg-white border border-teal-100 text-teal-700 font-semibold text-xs shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
            </span>
            La evolución de la terapia online
          </div>
          
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-slate-900 mb-6 leading-tight">
            Salud Mental <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-indigo-600">Democratizada y Humana</span>
          </h1>
          
          <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Reconstruimos la confianza. Conectamos pacientes con especialistas verificados y creamos comunidades seguras de apoyo mutuo.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => navigateTo('match')}
              className="bg-slate-900 text-white px-8 py-4 rounded-full font-semibold hover:bg-slate-800 transition shadow-xl hover:shadow-2xl hover:-translate-y-1 transform flex items-center justify-center gap-2"
            >
              <Stethoscope size={20} />
              Encontrar Especialista
            </button>
            <button 
              onClick={() => navigateTo('community')}
              className="bg-white text-slate-900 border border-slate-200 px-8 py-4 rounded-full font-semibold hover:bg-slate-50 transition shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              <Users size={20} />
              Ver Comunidad
            </button>
          </div>
        </div>
      </section>

      {/* Features Cards */}
      <section className="py-12 px-4 max-w-6xl mx-auto">
        <div className="grid md:grid-cols-3 gap-6">
          <FeatureCard 
            icon={<Stethoscope className="text-rose-600" size={32} />}
            bg="bg-rose-100"
            title="Match Clínico"
            desc="Olvídate del 'rebote' terapéutico. Encontramos al especialista ideal para tu síntoma específico."
          />
          <FeatureCard 
            icon={<Shield className="text-indigo-600" size={32} />}
            bg="bg-indigo-100"
            title="Espacio Seguro"
            desc="Validación rigurosa de profesionales y moderación por IA en la comunidad."
          />
          <FeatureCard 
            icon={<Users className="text-amber-600" size={32} />}
            bg="bg-amber-100"
            title="Casos Espejo"
            desc="Encuentra consuelo en historias anónimas similares a la tuya. No estás solo."
          />
        </div>
      </section>
    </div>
  );
}

// 2. MATCH VIEW (Encontrar Doctores)
function MatchView() {
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  const doctors = [
    { id: 1, name: "Dr. Ana García", role: "Psicóloga Clínica", tags: ["Ansiedad", "TCC"], online: true, image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ana&backgroundColor=b6e3f4" },
    { id: 2, name: "Lic. Carlos Ruiz", role: "Psiquiatra", tags: ["Depresión", "Farmacología"], online: false, image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos&backgroundColor=c0aede" },
    { id: 3, name: "Dra. Sofia Mendez", role: "Psicoanalista", tags: ["Duelo", "Adultos"], online: true, image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sofia&backgroundColor=ffdfbf" },
  ];

  const handleFilter = (f) => {
    setLoading(true);
    setFilter(f);
    setTimeout(() => setLoading(false), 800); // Simular carga
  };

  const filteredDoctors = filter === 'all' 
    ? doctors 
    : doctors.filter(d => d.tags.some(t => t.toLowerCase() === filter.toLowerCase()));

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-fade-in">
      <div className="mb-8">
        <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">Encuentra tu Especialista</h2>
        <p className="text-slate-500 text-sm">Selecciona cómo te sientes para filtrar los mejores profesionales para ti.</p>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar mb-6">
        <FilterChip label="Todos" active={filter === 'all'} onClick={() => handleFilter('all')} />
        <FilterChip label="Ansiedad" active={filter === 'ansiedad'} onClick={() => handleFilter('ansiedad')} />
        <FilterChip label="Depresión" active={filter === 'depresión'} onClick={() => handleFilter('depresión')} />
        <FilterChip label="Duelo" active={filter === 'duelo'} onClick={() => handleFilter('duelo')} />
      </div>

      {/* Lista */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-400 font-medium">Buscando compatibilidad...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredDoctors.map(doc => (
            <div key={doc.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:border-teal-300 transition group cursor-pointer">
              <div className="relative">
                <img src={doc.image} alt={doc.name} className="w-16 h-16 rounded-full bg-slate-100 object-cover" />
                {doc.online && <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg flex items-center gap-1">
                      {doc.name}
                      <Shield size={14} className="text-teal-500" />
                    </h3>
                    <p className="text-slate-500 text-sm">{doc.role}</p>
                  </div>
                  <button className="text-xs bg-slate-900 text-white px-3 py-1.5 rounded-full font-medium opacity-0 group-hover:opacity-100 transition">
                    Ver Perfil
                  </button>
                </div>
                <div className="flex gap-2 mt-2">
                  {doc.tags.map(tag => (
                    <span key={tag} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {filteredDoctors.length === 0 && (
             <div className="text-center py-10 text-slate-400">
               No encontramos especialistas con este filtro.
             </div>
          )}
        </div>
      )}
    </div>
  );
}

// 3. COMMUNITY VIEW (Red Social Anonima)
function CommunityView({ user }) {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [loading, setLoading] = useState(true);

  // Cargar Posts de Firestore
  useEffect(() => {
    if (!user) return;
    
    // Ruta en Firestore: artifacts/{appId}/public/data/posts
    // Usamos el path público para que todos puedan leer
    const q = query(
      collection(db, 'artifacts', appId, 'public', 'data', 'posts'), 
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPosts(postsData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching posts:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!newPost.trim() || !user) return;

    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'posts'), {
        text: newPost,
        userId: user.uid,
        userName: `Anonimo_${user.uid.slice(0, 4)}`, // Nombre anónimo
        createdAt: serverTimestamp(),
        likes: 0,
        tag: "General" 
      });
      setNewPost('');
    } catch (error) {
      console.error("Error posting:", error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-fade-in">
      <div className="bg-indigo-600 rounded-3xl p-6 text-white mb-8 shadow-lg shadow-indigo-500/30">
        <h2 className="text-2xl font-serif font-bold mb-2">Comunidad de Casos Espejo</h2>
        <p className="text-indigo-100 text-sm mb-4">Un espacio seguro y anónimo para compartir tu proceso.</p>
        
        <form onSubmit={handlePost} className="relative">
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="Comparte tu historia de forma anónima..."
            className="w-full bg-white/10 backdrop-blur-sm border border-indigo-400/30 rounded-xl p-4 text-white placeholder-indigo-200 focus:outline-none focus:bg-white/20 resize-none h-24 text-sm"
          />
          <button 
            type="submit" 
            disabled={!newPost.trim()}
            className="absolute bottom-3 right-3 bg-white text-indigo-600 p-2 rounded-full shadow-md disabled:opacity-50 hover:bg-indigo-50 transition"
          >
            <Plus size={20} />
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {loading && <p className="text-center text-slate-400">Cargando historias...</p>}
        
        {posts.map(post => (
          <div key={post.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-400 to-purple-400 flex items-center justify-center text-white text-xs font-bold">
                {post.userName ? post.userName.slice(-2) : 'AN'}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-700">{post.userName}</p>
                <p className="text-[10px] text-slate-400">Hace un momento</p>
              </div>
              <span className="ml-auto text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-medium">
                {post.tag || 'Historia'}
              </span>
            </div>
            
            <p className="text-slate-600 text-sm leading-relaxed mb-4">
              {post.text}
            </p>

            <div className="flex items-center justify-between border-t border-slate-50 pt-3">
              <button className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-500 transition group">
                <Heart size={16} className="group-hover:fill-current" />
                <span>{post.likes || 0} Apoyos</span>
              </button>
              <button className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-500 transition">
                <MessageCircle size={16} />
                <span>Comentar</span>
              </button>
            </div>
          </div>
        ))}

        {!loading && posts.length === 0 && (
          <div className="text-center py-10">
            <p className="text-slate-400 mb-2">Aún no hay historias.</p>
            <p className="text-sm text-slate-500">Sé el primero en compartir.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// 4. PROFILE VIEW
function ProfileView({ user }) {
  if (!user) return <div className="p-10 text-center">Cargando perfil...</div>;

  return (
    <div className="max-w-md mx-auto px-4 py-8 animate-fade-in">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-20 bg-teal-500/10"></div>
        <div className="relative w-24 h-24 mx-auto bg-white rounded-full p-1 shadow-md mb-4 mt-8">
           <img 
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
            alt="Avatar" 
            className="w-full h-full rounded-full bg-slate-100"
          />
        </div>
        
        <h2 className="text-xl font-bold text-slate-800 mb-1">Usuario Anónimo</h2>
        <p className="text-xs text-slate-400 font-mono mb-6">ID: {user.uid.slice(0,8)}...</p>

        <div className="flex justify-center gap-8 mb-8">
          <div className="text-center">
            <span className="block text-xl font-bold text-slate-900">0</span>
            <span className="text-xs text-slate-500">Posts</span>
          </div>
          <div className="text-center">
            <span className="block text-xl font-bold text-slate-900">0</span>
            <span className="text-xs text-slate-500">Seguidos</span>
          </div>
          <div className="text-center">
            <span className="block text-xl font-bold text-slate-900">0</span>
            <span className="text-xs text-slate-500">Apoyos</span>
          </div>
        </div>

        <div className="space-y-2 text-left">
           <ProfileOption icon={<Heart size={18} />} label="Mis Favoritos" />
           <ProfileOption icon={<Shield size={18} />} label="Seguridad y Privacidad" />
           <ProfileOption icon={<Stethoscope size={18} />} label="Mis Citas" />
           <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-rose-50 text-rose-600 transition">
             <LogOut size={18} />
             <span className="text-sm font-medium">Cerrar Sesión</span>
             <ChevronRight size={16} className="ml-auto opacity-50" />
           </button>
        </div>
      </div>
    </div>
  );
}

// --- SUB-COMPONENTES UI ---

function NavButton({ children, active, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`text-sm font-medium transition-colors ${
        active ? 'text-teal-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
      }`}
    >
      {children}
    </button>
  );
}

function MobileNavIcon({ icon, label, active, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 ${
        active ? 'text-teal-600' : 'text-slate-400 hover:text-slate-600'
      }`}
    >
      {React.cloneElement(icon, { 
        className: `transition-transform duration-200 ${active ? 'scale-110' : ''}`,
        strokeWidth: active ? 2.5 : 2 
      })}
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}

function FeatureCard({ icon, bg, title, desc }) {
  return (
    <div className="p-8 rounded-3xl bg-white border border-slate-100 hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
      <div className={`w-14 h-14 ${bg} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-600 leading-relaxed text-sm">
        {desc}
      </p>
    </div>
  );
}

function FilterChip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold border transition active:scale-95 ${
        active 
          ? 'bg-teal-50 border-teal-200 text-teal-700' 
          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
      }`}
    >
      {label}
    </button>
  );
}

function ProfileOption({ icon, label }) {
  return (
    <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 text-slate-600 transition">
      <div className="text-slate-400">{icon}</div>
      <span className="text-sm font-medium">{label}</span>
      <ChevronRight size={16} className="ml-auto opacity-30" />
    </button>
  );
}

// Icono personalizado de cerebro
function BrainIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z" />
      <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z" />
    </svg>
  );
}
