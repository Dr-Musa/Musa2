
import React, { useState, useMemo } from 'react';
import { 
  Property, 
  PropertyType, 
  CategoryType,
  OperationType, 
  PropertyStatus, 
  UserRole, 
  User,
  ExternalListing
} from './types';
import { SAUDI_CITIES, SAUDI_DISTRICTS } from './constants';
import { searchExternalPlatforms } from './services/geminiService';
import MapView from './components/MapView';
import { 
  Search, Building2, Menu, Map as MapIcon, ExternalLink, 
  Loader2, Zap, MapPin, Maximize, Phone, MessageCircle,
  Coins, Home, Bed, Bath, User as UserIcon, Copy, ListFilter, ShieldCheck, 
  CheckCircle2, AlertTriangle, Image as ImageIcon, RotateCcw
} from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'search' | 'map'>('search');
  const [resultsFilter, setResultsFilter] = useState<'all' | 'trusted' | 'review'>('all');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCity, setFilterCity] = useState('');
  const [filterDistrict, setFilterDistrict] = useState('');
  const [filterOp, setFilterOp] = useState<OperationType | ''>('');
  const [filterCategory, setFilterCategory] = useState<CategoryType | ''>('');
  const [priceMin, setPriceMin] = useState<string>('');
  const [priceMax, setPriceMax] = useState<string>('');
  
  const [isSearching, setIsSearching] = useState(false);
  const [externalResults, setExternalResults] = useState<ExternalListing[]>([]);
  const [showResults, setShowResults] = useState(false);

  const availableDistricts = useMemo(() => {
    return filterCity ? (SAUDI_DISTRICTS[filterCity] || []) : [];
  }, [filterCity]);

  const handleGlobalSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSearching(true);
    setShowResults(false);
    
    try {
      const query = [filterOp, filterCategory, searchTerm, filterDistrict, filterCity].filter(Boolean).join(' ');
      const results = await searchExternalPlatforms(query);
      setExternalResults(results);
      setShowResults(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const filteredResults = useMemo(() => {
    if (resultsFilter === 'all') return externalResults;
    if (resultsFilter === 'trusted') return externalResults.filter(r => r.trustScore >= 80);
    return externalResults.filter(r => r.trustScore < 80);
  }, [externalResults, resultsFilter]);

  const resetFilters = () => {
    setSearchTerm('');
    setFilterCity('');
    setFilterDistrict('');
    setFilterOp('');
    setFilterCategory('');
    setPriceMin('');
    setPriceMax('');
    setShowResults(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-slate-800 font-['Tajawal'] overflow-hidden">
      
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 right-0 z-50 w-72 bg-[#0F172A] text-white transition-transform md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full p-8">
          <div className="flex items-center space-x-reverse space-x-4 mb-12">
            <div className="bg-emerald-500 p-3 rounded-2xl shadow-xl shadow-emerald-500/20"><Building2 size={28} /></div>
            <div className="text-right">
              <span className="font-black text-2xl tracking-tight text-white block">وسطاء النجاح</span>
              <div className="text-[10px] text-slate-400 font-black mt-1 uppercase">AI Property Guard</div>
            </div>
          </div>
          <nav className="flex-1 space-y-3">
            <button onClick={() => setActiveTab('search')} className={`w-full flex items-center p-4 rounded-2xl transition-all ${activeTab === 'search' ? 'bg-emerald-600 shadow-xl' : 'text-slate-400 hover:bg-slate-800'}`}>
              <Search size={20} className="ml-4" /><span className="font-bold text-sm">البحث والرصد</span>
            </button>
            <button onClick={() => setActiveTab('map')} className={`w-full flex items-center p-4 rounded-2xl transition-all ${activeTab === 'map' ? 'bg-emerald-600 shadow-xl' : 'text-slate-400 hover:bg-slate-800'}`}>
              <MapIcon size={20} className="ml-4" /><span className="font-bold text-sm">الخريطة الذكية</span>
            </button>
          </nav>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 h-full relative">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b flex items-center justify-between px-10 sticky top-0 z-40">
          <div className="flex items-center">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden ml-4 p-2 hover:bg-slate-100 rounded-lg"><Menu size={24}/></button>
            <h2 className="font-black text-slate-700 text-lg">منصة الرصد العقاري الموحد</h2>
          </div>
          <div className="hidden md:flex items-center bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100">
             <ShieldCheck size={18} className="text-emerald-600 ml-2" />
             <span className="text-xs font-black text-emerald-800">النظام نشط وجاهز للرصد</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-12">
          {activeTab === 'search' && (
            <div className="max-w-[1400px] mx-auto space-y-12">
              
              {/* Main Search Component */}
              <div className="bg-white rounded-[3.5rem] shadow-2xl shadow-slate-200/50 p-10 md:p-16 border border-slate-100">
                <div className="text-center mb-16">
                  <h1 className="text-4xl md:text-6xl font-black text-[#0F172A] mb-4 tracking-tight">رصد عقارات المملكة الموحد</h1>
                  <p className="text-slate-400 font-bold text-lg md:text-xl">حدد خياراتك للبحث في أكثر من 20 منصة عقارية بلحظة واحدة</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                  <div className="space-y-4">
                    <label className="flex items-center text-[11px] font-black text-emerald-600 mr-2 uppercase tracking-[0.2em]">
                      <Home size={16} className="ml-2"/> نوع العملية والعقار
                    </label>
                    <div className="flex bg-[#F1F5F9] rounded-[1.5rem] p-1.5 shadow-inner">
                      <select value={filterOp} onChange={(e) => setFilterOp(e.target.value as any)} className="w-1/2 bg-transparent border-none rounded-xl px-4 py-3 font-black text-sm text-slate-700 focus:bg-white focus:shadow-sm outline-none transition-all">
                        <option value="">نوع العملية</option>
                        {Object.values(OperationType).map(op => <option key={op} value={op}>{op}</option>)}
                      </select>
                      <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value as any)} className="w-1/2 bg-transparent border-none rounded-xl px-4 py-3 font-black text-sm text-slate-700 focus:bg-white focus:shadow-sm outline-none transition-all border-r border-slate-200">
                        <option value="">تصنيف العقار</option>
                        {Object.values(CategoryType).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="flex items-center text-[11px] font-black text-emerald-600 mr-2 uppercase tracking-[0.2em]">
                      <MapPin size={16} className="ml-2"/> الموقع الجغرافي
                    </label>
                    <div className="flex bg-[#F1F5F9] rounded-[1.5rem] p-1.5 shadow-inner">
                      <select value={filterCity} onChange={(e) => { setFilterCity(e.target.value); setFilterDistrict(''); }} className="w-1/2 bg-transparent border-none rounded-xl px-4 py-3 font-black text-sm text-slate-700 focus:bg-white focus:shadow-sm outline-none transition-all">
                        <option value="">كل المدن</option>
                        {SAUDI_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <select value={filterDistrict} onChange={(e) => setFilterDistrict(e.target.value)} disabled={!filterCity} className="w-1/2 bg-transparent border-none rounded-xl px-4 py-3 font-black text-sm text-slate-700 focus:bg-white focus:shadow-sm outline-none transition-all disabled:opacity-30 border-r border-slate-200">
                        <option value="">كل الأحياء</option>
                        {availableDistricts.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="flex items-center text-[11px] font-black text-emerald-600 mr-2 uppercase tracking-[0.2em]">
                      <Coins size={16} className="ml-2"/> ميزانية الشراء (ريال)
                    </label>
                    <div className="flex bg-[#F1F5F9] rounded-[1.5rem] p-1.5 shadow-inner">
                      <input type="number" placeholder="من" value={priceMin} onChange={(e) => setPriceMin(e.target.value)} className="w-1/2 bg-transparent border-none rounded-xl px-4 py-3 font-black text-sm text-slate-700 focus:bg-white focus:shadow-sm outline-none transition-all" />
                      <input type="number" placeholder="إلى" value={priceMax} onChange={(e) => setPriceMax(e.target.value)} className="w-1/2 bg-transparent border-none rounded-xl px-4 py-3 font-black text-sm text-slate-700 focus:bg-white focus:shadow-sm outline-none transition-all border-r border-slate-200" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="flex items-center text-[11px] font-black text-emerald-600 mr-2 uppercase tracking-[0.2em]">
                      <Search size={16} className="ml-2"/> بحث حر
                    </label>
                    <div className="bg-[#F1F5F9] rounded-[1.5rem] p-1.5 shadow-inner">
                      <input type="text" placeholder="كلمة دلالية..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-transparent border-none rounded-xl px-6 py-3 font-black text-sm text-slate-700 focus:bg-white focus:shadow-sm outline-none transition-all" />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                  <button onClick={handleGlobalSearch} disabled={isSearching} className="min-w-[280px] bg-[#0F172A] hover:bg-emerald-600 text-white px-12 py-5 rounded-[2rem] font-black text-xl transition-all flex items-center justify-center shadow-2xl shadow-slate-300 active:scale-95 group">
                    {isSearching ? <Loader2 className="animate-spin ml-3" /> : <Zap size={22} className="ml-3 group-hover:animate-pulse" />} 
                    ابحث الآن
                  </button>
                  <button onClick={resetFilters} className="bg-[#F1F5F9] hover:bg-slate-200 text-slate-600 px-10 py-5 rounded-[2rem] font-black text-xl transition-all flex items-center justify-center active:scale-95">
                    <RotateCcw size={20} className="ml-3" /> مسح الكل
                  </button>
                </div>
              </div>

              {isSearching && (
                <div className="text-center py-24 animate-pulse">
                  <div className="w-24 h-24 border-8 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-8 shadow-xl"></div>
                  <h3 className="text-3xl font-black text-[#0F172A]">جاري مسح المنصات العقارية...</h3>
                </div>
              )}

              {showResults && (
                <div className="space-y-10 animate-in fade-in slide-in-from-bottom-12 duration-1000">
                  <div className="flex flex-col lg:flex-row items-center justify-between gap-6 border-b border-slate-200 pb-8">
                    <div className="flex bg-[#F1F5F9] p-1.5 rounded-[2rem] border border-slate-200 shadow-sm w-full lg:w-auto">
                      <button onClick={() => setResultsFilter('all')} className={`flex-1 lg:px-10 py-4 rounded-[1.5rem] text-sm font-black transition-all ${resultsFilter === 'all' ? 'bg-[#0F172A] text-white shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}>الكل ({externalResults.length})</button>
                      <button onClick={() => setResultsFilter('trusted')} className={`flex-1 lg:px-10 py-4 rounded-[1.5rem] text-sm font-black transition-all ${resultsFilter === 'trusted' ? 'bg-emerald-600 text-white shadow-xl' : 'text-emerald-600/60 hover:text-emerald-600'}`}>موثوقة ✨</button>
                      <button onClick={() => setResultsFilter('review')} className={`flex-1 lg:px-10 py-4 rounded-[1.5rem] text-sm font-black transition-all ${resultsFilter === 'review' ? 'bg-amber-500 text-white shadow-xl' : 'text-amber-600/60 hover:text-amber-600'}`}>تحت المراجعة ⚠️</button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 pb-32">
                    {filteredResults.map((res, i) => {
                      const isTrusted = res.trustScore >= 80;
                      return (
                        <div key={i} className={`bg-white rounded-[3rem] overflow-hidden transition-all duration-700 hover:-translate-y-4 border-2 ${isTrusted ? 'border-emerald-100 shadow-2xl shadow-emerald-50' : 'border-amber-100 shadow-xl shadow-amber-50'} flex flex-col h-full group`}>
                          <div className="relative h-64 overflow-hidden">
                            <img src={res.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-[1.5s]" alt={res.title}/>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"></div>
                            <div className="absolute top-6 right-6 flex gap-3 z-10">
                               <div className="bg-slate-900/90 backdrop-blur-md text-white px-4 py-2 rounded-2xl text-[10px] font-black flex items-center shadow-2xl">
                                 <ImageIcon size={14} className="ml-2" /> {res.images?.length || 1} صور
                               </div>
                               <div className={`${isTrusted ? 'bg-emerald-600' : 'bg-amber-500'} text-white px-4 py-2 rounded-2xl text-[10px] font-black shadow-2xl`}>
                                 {res.source}
                               </div>
                            </div>
                            <div className="absolute bottom-6 left-6 bg-emerald-500 text-white px-6 py-3 rounded-2xl text-lg font-black shadow-2xl transform transition-transform group-hover:scale-105">
                              {res.price}
                            </div>
                          </div>
                          
                          <div className="p-10 flex-1 flex flex-col">
                            <div className="flex items-start justify-between mb-6">
                               <h3 className="text-xl font-black text-slate-900 line-clamp-2 leading-snug flex-1">{res.title}</h3>
                               <div className={`shrink-0 mr-4 p-2 rounded-full ${isTrusted ? 'bg-emerald-50 text-emerald-500' : 'bg-amber-50 text-amber-500'}`}>
                                 {isTrusted ? <CheckCircle2 size={24} /> : <AlertTriangle size={24} />}
                               </div>
                            </div>
                            
                            <div className="flex bg-[#F8FAFC] p-4 rounded-[2rem] justify-between mb-8 border border-slate-100">
                              <div className="flex flex-col items-center flex-1 border-l border-slate-200 px-2">
                                <Maximize size={16} className="text-emerald-500 mb-2" />
                                <span className="text-xs font-black text-slate-800">{res.area || '—'} م²</span>
                              </div>
                              <div className="flex flex-col items-center flex-1 border-l border-slate-200 px-2">
                                <Bed size={16} className="text-emerald-500 mb-2" />
                                <span className="text-xs font-black text-slate-800">{res.rooms || '—'} غرف</span>
                              </div>
                              <div className="flex flex-col items-center flex-1 px-2">
                                <Bath size={16} className="text-emerald-500 mb-2" />
                                <span className="text-xs font-black text-slate-800">{res.bathrooms || '—'} حمام</span>
                              </div>
                            </div>

                            <div className={`${isTrusted ? 'bg-emerald-50/40 border-emerald-100' : 'bg-amber-50/40 border-amber-100'} rounded-[2.5rem] p-6 border mb-8 space-y-4`}>
                               <div className="flex items-center justify-between">
                                  <div className="flex items-center text-slate-400 text-xs font-bold">
                                    <UserIcon size={16} className="ml-2 text-emerald-600" /> المعلن:
                                  </div>
                                  <span className="text-sm font-black text-slate-900">{res.ownerName}</span>
                               </div>
                               <div className="flex items-center justify-between">
                                  <div className="flex items-center text-slate-400 text-xs font-bold">
                                    <Phone size={16} className="ml-2 text-emerald-600" /> الاتصال:
                                  </div>
                                  <span className="text-sm font-black text-slate-900 tracking-widest" dir="ltr">
                                    {res.phone || 'غير متوفر'}
                                  </span>
                               </div>
                            </div>

                            <div className="mt-auto pt-8 border-t border-slate-50 flex flex-col gap-4">
                              {res.phone ? (
                                <div className="flex gap-3">
                                  <a href={`tel:${res.phone}`} className={`flex-1 ${isTrusted ? 'bg-emerald-600' : 'bg-[#0F172A]'} text-white py-5 rounded-[1.5rem] text-xs font-black flex items-center justify-center shadow-xl hover:scale-[1.02] transition-all active:scale-95`}>
                                    <Phone size={18} className="ml-3" /> اتصال مباشر
                                  </a>
                                  <a href={`https://wa.me/${res.phone.replace(/^0/, '966')}`} target="_blank" className="bg-emerald-500 text-white p-5 rounded-[1.5rem] hover:bg-emerald-600 shadow-xl transition-all active:scale-95">
                                    <MessageCircle size={22} />
                                  </a>
                                </div>
                              ) : (
                                <div className="bg-slate-50 text-slate-400 py-5 rounded-[1.5rem] text-xs font-black text-center border border-dashed border-slate-300">
                                  بيانات الاتصال غير متوفرة لهذا الإعلان
                                </div>
                              )}
                              <a href={res.uri} target="_blank" className="bg-white text-slate-600 py-4 rounded-[1.5rem] text-[11px] font-black flex items-center justify-center border-2 border-slate-100 hover:bg-slate-50 transition-all">
                                <ExternalLink size={16} className="ml-3" /> معاينة المصدر ({res.source})
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'map' && (
            <div className="h-full rounded-[4rem] overflow-hidden shadow-2xl border-8 border-white">
              <MapView properties={[]} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
