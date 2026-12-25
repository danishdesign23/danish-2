import React from 'react';
import { 
  X, 
  Printer, 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  CreditCard,
  MapPin,
  Phone
} from 'lucide-react';
import { BusinessInfo, OrderItem } from '../types';
import { formatRupiah, formatNumber } from '../services/storage';

interface ReceiptModalProps {
  order: OrderItem | null;
  businessInfo: BusinessInfo;
  isOpen: boolean;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  order,
  businessInfo,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleSendWhatsApp = () => {
    const cleanPhone = order.customerPhone.replace(/\D/g, '').replace(/^0/, '62');
    const message = `*NOTA TRANSAKSI — DANISH PRINTCOPY*
No. Nota: ${order.invoiceNumber}
Tanggal: ${order.date}
Pelanggan: ${order.customerName}

*Rincian Pesanan:*
- Produk: ${order.jobType}
- Ukuran: ${order.length}m x ${order.width}m (${order.area.toFixed(2)} m²)
- Qty: ${order.quantity} | Harga: ${formatRupiah(order.unitPrice)}
- Total Harga: *${formatRupiah(order.totalPrice)}*
- Pembayaran (DP/Bayar): ${formatRupiah(order.downPayment)}
- Sisa Tagihan: *${formatRupiah(order.remainingBalance)}*
- Status: ${order.paymentStatus} (${order.paymentMethod})
- Catatan: ${order.notes || '-'}

*Pembayaran Transfer:*
Bank ${businessInfo.bankName}: *${businessInfo.bankAccount}*
a.n. ${businessInfo.bankHolder}

Alamat: ${businessInfo.address}
Terima kasih atas kepercayaan Anda di Danish Printcopy!`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${cleanPhone}?text=${encoded}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[95vh]">
        {/* Modal Controls (Not printed) */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50 no-print">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-indigo-600" />
            <span className="font-bold text-xs sm:text-sm text-slate-800">
              Pratinjau Nota #{order.invoiceNumber}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSendWhatsApp}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-2xs"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Kirim WA</span>
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs print-include"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak / Print</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Nota Sheet */}
        <div className="p-6 sm:p-8 overflow-y-auto custom-scrollbar flex-1 bg-white text-slate-800 font-sans print-container">
          {/* Header Toko */}
          <div className="text-center pb-4 border-b-2 border-dashed border-slate-300">
            <div className="flex items-center justify-center gap-3 mb-1">
              <img 
                src="/assets/aistudio/logo_danish_printcopy_3e230949.png" 
                alt="Logo Danish Printcopy" 
                className="w-11 h-11 object-contain shrink-0 print-include"
              />
              <div className="text-left">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 uppercase leading-tight">
                  {businessInfo.name}
                </h2>
                <p className="text-[10px] font-bold text-slate-600 tracking-wider">
                  DIGITAL PRINTING &amp; FOTOCOPY
                </p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-1 text-[11px] text-slate-500 mt-1">
              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
              <span>{businessInfo.address}</span>
            </div>
            <div className="flex items-center justify-center gap-3 text-[11px] text-slate-600 mt-0.5">
              <span>WA: {businessInfo.phone1}</span>
              <span>•</span>
              <span>IG: {businessInfo.instagram}</span>
            </div>
          </div>

          {/* Nota Info */}
          <div className="grid grid-cols-2 gap-2 text-xs py-3 border-b border-slate-200">
            <div>
              <p className="text-slate-500 text-[10px] uppercase font-semibold">No. Nota:</p>
              <p className="font-bold text-slate-800 font-mono">{order.invoiceNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-slate-500 text-[10px] uppercase font-semibold">Tanggal:</p>
              <p className="font-medium text-slate-800">{order.date}</p>
            </div>
            <div>
              <p className="text-slate-500 text-[10px] uppercase font-semibold">Nama Pemesan:</p>
              <p className="font-bold text-slate-900">{order.customerName}</p>
            </div>
            <div className="text-right">
              <p className="text-slate-500 text-[10px] uppercase font-semibold">No. WhatsApp:</p>
              <p className="font-medium text-slate-700">{order.customerPhone || '-'}</p>
            </div>
          </div>

          {/* Item Details Table */}
          <div className="py-3">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-300 text-slate-500 text-[10px] uppercase">
                  <th className="py-1 text-left">Produk / Pekerjaan</th>
                  <th className="py-1 text-center">Ukuran</th>
                  <th className="py-1 text-center">Qty</th>
                  <th className="py-1 text-right">Harga</th>
                  <th className="py-1 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2.5 pr-2">
                    <p className="font-bold text-slate-800">{order.jobType}</p>
                    {order.notes && (
                      <p className="text-[10px] text-slate-500 mt-0.5 italic">
                        Ket: {order.notes}
                      </p>
                    )}
                  </td>
                  <td className="py-2.5 text-center text-slate-600 whitespace-nowrap">
                    {order.length}m x {order.width}m
                    <br />
                    <span className="text-[10px] text-slate-400">({order.area.toFixed(2)} m²)</span>
                  </td>
                  <td className="py-2.5 text-center font-medium text-slate-700">
                    {order.quantity}
                  </td>
                  <td className="py-2.5 text-right text-slate-600 whitespace-nowrap">
                    {formatRupiah(order.unitPrice)}
                  </td>
                  <td className="py-2.5 text-right font-bold text-slate-900 whitespace-nowrap">
                    {formatRupiah(order.totalPrice)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Payment Summary */}
          <div className="pt-2 border-t-2 border-slate-200 space-y-1.5 text-xs">
            <div className="flex justify-between items-center text-slate-600">
              <span>Total Biaya Pesanan:</span>
              <span className="font-bold text-slate-900 text-sm">{formatRupiah(order.totalPrice)}</span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Uang Muka / Pembayaran (DP):</span>
              <span className="font-medium text-emerald-700">{formatRupiah(order.downPayment)}</span>
            </div>
            <div className="flex justify-between items-center pt-1 border-t border-slate-200">
              <span className="font-bold text-slate-800">Sisa Tagihan:</span>
              <span className={`font-black text-sm ${order.remainingBalance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {order.remainingBalance > 0 ? formatRupiah(order.remainingBalance) : 'LUNAS (Rp 0)'}
              </span>
            </div>

            <div className="flex items-center justify-between pt-2 text-[11px] text-slate-500">
              <span>Metode Bayar: <strong className="text-slate-700">{order.paymentMethod}</strong></span>
              <span>Status: <strong className={order.paymentStatus === 'Lunas' ? 'text-emerald-600' : 'text-amber-600'}>{order.paymentStatus}</strong></span>
            </div>
          </div>

          {/* Bank Info for Transfer */}
          <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-center text-xs">
            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              Rekening Resmi Pembayaran Transfer:
            </p>
            <div className="flex items-center justify-center gap-1.5 font-bold text-indigo-900 mt-1">
              <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
              <span>{businessInfo.bankName} - {businessInfo.bankAccount}</span>
            </div>
            <p className="text-[11px] text-slate-600 font-medium">a.n. {businessInfo.bankHolder}</p>
          </div>

          {/* Signatures & Terms */}
          <div className="mt-6 pt-3 border-t border-slate-200 grid grid-cols-2 text-center text-[11px] text-slate-600">
            <div>
              <p>Tanda Terima Konsumen,</p>
              <div className="h-12"></div>
              <p className="font-medium text-slate-800">({order.customerName})</p>
            </div>
            <div>
              <p>Hormat Kami,</p>
              <div className="h-12"></div>
              <p className="font-medium text-slate-800">(Danish Printcopy)</p>
            </div>
          </div>

          <div className="mt-4 text-center text-[9px] text-slate-400 border-t border-dashed border-slate-200 pt-2">
            Terima kasih atas pesanan Anda. File cetak disimpan maksimal 30 hari kerja.
          </div>
        </div>
      </div>
    </div>
  );
};
