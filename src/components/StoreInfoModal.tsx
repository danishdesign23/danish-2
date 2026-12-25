import React from 'react';
import { 
  X, 
  MapPin, 
  Phone, 
  CreditCard, 
  Instagram, 
  Share2, 
  ExternalLink,
  Building,
  Check
} from 'lucide-react';
import { BusinessInfo } from '../types';

interface StoreInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessInfo: BusinessInfo;
  onOpenEdit: () => void;
}

export const StoreInfoModal: React.FC<StoreInfoModalProps> = ({
  isOpen,
  onClose,
  businessInfo,
  onOpenEdit,
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const handleCopyBank = () => {
    navigator.clipboard.writeText(`${businessInfo.bankName} ${businessInfo.bankAccount} a.n. ${businessInfo.bankHolder}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs no-print">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-indigo-900 via-indigo-800 to-blue-900 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="keep-light w-14 h-14 rounded-2xl bg-white p-1.5 shadow-md flex items-center justify-center shrink-0">
              <img 
                src="/assets/aistudio/logo_danish_printcopy_3e230949.png" 
                alt="Logo Danish Printcopy" 
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h2 className="text-xl font-bold">{businessInfo.name}</h2>
              <p className="text-xs text-indigo-200">{businessInfo.subtitle}</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs sm:text-sm">
          {/* Address */}
          <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
            <MapPin className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase">Alamat Workshop &amp; Toko</p>
              <p className="font-semibold text-slate-800 mt-0.5">{businessInfo.address}</p>
            </div>
          </div>

          {/* Contact Numbers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <Phone className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">WhatsApp / Telp 1</p>
                <a
                  href={`https://wa.me/62${businessInfo.phone1.replace(/^0/, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-emerald-700 hover:underline inline-flex items-center gap-1 mt-0.5"
                >
                  {businessInfo.phone1}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <Phone className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">WhatsApp / Telp 2</p>
                <a
                  href={`https://wa.me/62${businessInfo.phone2.replace(/^0/, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-emerald-700 hover:underline inline-flex items-center gap-1 mt-0.5"
                >
                  {businessInfo.phone2}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Bank Account */}
          <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-xl flex items-center justify-between">
            <div className="flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-bold text-indigo-500 uppercase">Rekening Resmi Pembayaran</p>
                <p className="font-mono font-black text-indigo-950 text-base mt-0.5">
                  {businessInfo.bankName}: {businessInfo.bankAccount}
                </p>
                <p className="text-xs text-indigo-800 font-medium">a.n. {businessInfo.bankHolder}</p>
              </div>
            </div>

            <button
              onClick={handleCopyBank}
              className="px-3 py-1.5 bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 rounded-lg text-xs font-semibold shadow-2xs flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : null}
              <span>{copied ? 'Tersalin' : 'Salin Rek'}</span>
            </button>
          </div>

          {/* Social Media */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2.5">
              <Instagram className="w-4 h-4 text-pink-600" />
              <div>
                <span className="text-[10px] text-slate-400 block">Instagram</span>
                <span className="font-semibold text-slate-800 text-xs">{businessInfo.instagram}</span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2.5">
              <Share2 className="w-4 h-4 text-slate-800" />
              <div>
                <span className="text-[10px] text-slate-400 block">TikTok</span>
                <span className="font-semibold text-slate-800 text-xs">{businessInfo.tiktok}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            onClick={() => {
              onClose();
              onOpenEdit();
            }}
            className="text-xs text-indigo-600 hover:underline font-semibold"
          >
            Edit Informasi Usaha
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg shadow-2xs"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
