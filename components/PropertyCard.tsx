
import React from 'react';
import { Property, OperationType } from '../types';
import TrustScoreBadge from './TrustScoreBadge';
import { Phone, MessageCircle, MapPin, Maximize, Building2, Briefcase, AlertTriangle, ShieldCheck, Lock, Bath, Bed } from 'lucide-react';

interface Props {
  property: Property;
  onLeadCreate?: (pId: string) => void;
}

const PropertyCard: React.FC<Props> = ({ property, onLeadCreate }) => {
  const isUnreliable = property.trustScore < 60;

  const formatPrice = (price: number) => new Intl.NumberFormat('ar-SA', {
    maximumFractionDigits: 0
  }).format(price);

  const getOperationStyles = (op: OperationType) => {
    switch (op) {
      case OperationType.SALE: return { bg: 'bg-emerald-600', text: 'للبيع' };
      case OperationType.PURCHASE: return { bg: 'bg-indigo-600', text: 'طلب' };
      case OperationType.RENT: return { bg: 'bg-amber-600', text: 'للإيجار' };
      case OperationType.INVESTMENT: return { bg: 'bg-purple-600', text: 'استثمار' };
      default: return { bg: 'bg-slate-600', text: op };
    }
  };

  const opStyle = getOperationStyles(property.operation);

  return (
    <div className={`bg-white rounded-[3rem] border-2 ${isUnreliable ? 'border-rose-100 shadow-rose-50 shadow-2xl' : 'border-slate-50'} overflow-hidden hover:shadow-[0_20px_50px_-10px_rgba(0,0,0,0.1)] transition-all duration-700 flex flex-col h-full group relative`}>
      
      {property.isVerified && (
        <div className="absolute top-6 left-6 z-20 bg-emerald-500 text-white p-2 rounded-2xl shadow-2xl border-4 border-white">
          <ShieldCheck size={20} />
        </div>
      )}

      {isUnreliable && (
        <div className="absolute top-0 left-0 right-0 bg-rose-600 text-white text-[10px] font-black py-2 px-4 z-20 flex items-center justify-center space-x-reverse space-x-2 shadow-lg">
          <AlertTriangle size={14} className="ml-2" />
          <span>بيانات تحتاج تدقيق من الإدارة</span>
        </div>
      )}

      <div className="relative h-64 overflow-hidden">
        <img 
          src={property.images[0] || `https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800`} 
          alt={property.type}
          className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1.5s] ${isUnreliable ? 'grayscale-[0.4]' : ''}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60"></div>
        
        <div className={`absolute top-10 right-6 ${opStyle.bg} text-white px-5 py-2 rounded-2xl text-[11px] font-black shadow-2xl flex items-center z-10`}>
          {opStyle.text}
        </div>

        <div className="absolute bottom-6 right-6 z-10">
          <TrustScoreBadge score={property.trustScore} />
        </div>
      </div>

      <div className={`p-10 flex flex-col flex-1 ${isUnreliable ? 'bg-rose-50/10' : ''}`}>
        <div className="mb-6">
          <div className={`text-[10px] font-black ${isUnreliable ? 'text-rose-600' : 'text-emerald-600'} uppercase tracking-[0.3em] mb-2`}>
            {property.category}
          </div>
          <h3 className="text-2xl font-black text-slate-900 leading-tight">{property.type} - {property.district}</h3>
          <div className="flex items-center text-slate-400 text-xs font-bold mt-2">
            <MapPin size={16} className={`ml-2 ${isUnreliable ? 'text-rose-400' : 'text-emerald-500'}`} />
            {property.city}
          </div>
        </div>

        <div className="flex bg-slate-50 p-4 rounded-[2rem] justify-between mb-8 border border-slate-100">
          <div className="flex flex-col items-center flex-1 border-l border-slate-200 px-2">
            <Maximize size={18} className="text-emerald-500 mb-2" />
            <span className="text-[11px] font-black text-slate-700">{property.area} م²</span>
          </div>
          <div className="flex flex-col items-center flex-1 px-2">
            <Building2 size={18} className="text-emerald-500 mb-2" />
            <span className="text-[11px] font-black text-slate-700">{property.facade}</span>
          </div>
        </div>

        <div className="bg-[#F8FAFC] border border-slate-100 p-6 rounded-[2.5rem] mb-8 space-y-4">
           <div className="flex items-center justify-between">
              <div className="flex items-center text-slate-400 text-xs font-bold">
                <Briefcase size={16} className="ml-2 text-emerald-600" /> المصدر:
              </div>
              <span className="text-xs font-black text-slate-900">{property.ownerName}</span>
           </div>
           <div className="flex items-center justify-between">
              <div className="flex items-center text-slate-400 text-xs font-bold">
                <Phone size={16} className="ml-2 text-emerald-600" /> الجوال:
              </div>
              <span className="text-xs font-black text-slate-900 tracking-widest" dir="ltr">
                {property.ownerPhone}
              </span>
           </div>
        </div>

        <div className="mt-auto pt-8 border-t border-slate-50 flex items-end justify-between">
          <div className="flex flex-col">
            <div className="text-[10px] text-slate-400 font-black uppercase mb-1">القيمة الإجمالية</div>
            <div className="flex items-baseline">
              <span className="text-3xl font-black text-slate-900">{formatPrice(property.price)}</span>
              <span className="text-xs font-black text-emerald-600 mr-2">ريال</span>
            </div>
          </div>
          
          <div className="flex space-x-reverse space-x-3">
            <a href={`https://wa.me/${property.ownerPhone.replace(/\D/g, '')}`} target="_blank" className="p-4 bg-emerald-500 text-white rounded-[1.5rem] hover:bg-emerald-600 transition-all shadow-xl active:scale-90">
              <MessageCircle size={22} />
            </a>
            <a href={`tel:${property.ownerPhone}`} className="p-4 bg-[#0F172A] text-white rounded-[1.5rem] hover:bg-black transition-all shadow-xl active:scale-90">
              <Phone size={22} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
