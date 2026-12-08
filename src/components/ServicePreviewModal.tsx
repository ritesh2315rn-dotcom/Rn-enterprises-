import React, { useState } from 'react';
import { X, Zap, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { MaterialDomain, ServiceModalType } from '../types/invoice';

interface ServicePreviewModalProps {
  type: ServiceModalType;
  onClose: () => void;
  onOpenMaterials: (domain: MaterialDomain) => void;
}

const SERVICE_CONFIG = {
  electrical: {
    title: 'Electrical Solutions & Distribution Design',
    subtitle: 'Residential, Commercial & Industrial Wiring Architecture',
    image: '/src/assets/images/electrical_design_preview_1796745044043.jpg',
    imageAlt: 'Modern electrical distribution board with neat MCB breakers, copper busbars, and wiring layout',
    domain: 'Electrical' as MaterialDomain,
    highlights: [
      'Load-balanced SPN / TPN distribution boards with RCCB & surge protection',
      'IS-certified FR-LSH copper cabling (Polycab, Finolex, Havells)',
      'Concealed & surface PVC/GI conduiting with clean ferrule tagging',
      'Chemical earthing, LED architectural lighting & backup inverter integration',
    ],
    specs: [
      { label: 'Protection', value: 'MCB + 30mA RCCB' },
      { label: 'Wire Grade', value: 'FR-LSH 1100V Copper' },
      { label: 'Testing', value: 'Megger & Earth Pit' },
    ],
  },
  cctv: {
    title: 'CCTV Security & Surveillance Architecture',
    subtitle: 'HD Analog, IP PoE Cameras, NVR Storage & Remote Mobile Viewing',
    image: '/src/assets/images/cctv_design_preview_1796745044088.jpg',
    imageAlt: 'Commercial and residential CCTV turret and bullet camera layout with NVR monitoring view',
    domain: 'CCTV' as MaterialDomain,
    highlights: [
      '2MP / 4MP / 5MP ColorVu & Night-Vision IP/HD camera placement planning',
      '4CH, 8CH, and 16CH NVR/DVR racks with 24x7 surveillance HDD sizing',
      'Pure copper Cat6 PoE & 3+1 coaxial cabling inside weatherproof conduits',
      'Encrypted mobile app live-view setup, playback alerts & AMC support',
    ],
    specs: [
      { label: 'Resolution', value: 'Up to 4K / 4MP ColorVu' },
      { label: 'Storage', value: 'WD Purple / SkyHawk' },
      { label: 'Power', value: 'PoE Switch / Regulated SMPS' },
    ],
  },
};

export const ServicePreviewModal: React.FC<ServicePreviewModalProps> = ({
  type,
  onClose,
  onOpenMaterials,
}) => {
  const [imgError, setImgError] = useState(false);

  if (!type) return null;
  const cfg = SERVICE_CONFIG[type];
  const Icon = type === 'electrical' ? Zap : ShieldCheck;

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#0a1828]/70 backdrop-blur-xs p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-preview-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rn-scroll rounded-2xl bg-white border border-[#dce4ee] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 bg-[#10243a] text-white border-b border-[#c7a45b]/30">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#183b5c] border border-[#c7a45b]/50 flex items-center justify-center text-[#f4ead2] shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="service-preview-title" className="text-base sm:text-lg font-bold text-white truncate">
                {cfg.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#f4ead2]/85 truncate">{cfg.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview modal"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Visual Showcase */}
        <div className="p-5 sm:p-6 space-y-5">
          <div className="relative overflow-hidden rounded-xl border border-[#dce4ee] bg-[#10243a] aspect-video">
            {!imgError ? (
              <img
                src={cfg.image}
                alt={cfg.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#10243a] to-[#183b5c] text-[#f4ead2] p-6 text-center">
                <Icon className="w-12 h-12 text-[#c7a45b]" />
                <p className="font-display font-semibold text-base">{cfg.title}</p>
                <p className="text-xs text-white/70 max-w-md">{cfg.subtitle}</p>
              </div>
            )}
          </div>

          {/* Spec Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {cfg.specs.map((spec) => (
              <div
                key={spec.label}
                className="rounded-xl bg-[#f3f6f9] border border-[#dce4ee] px-4 py-3"
              >
                <div className="text-xs font-medium text-[#52657a]">{spec.label}</div>
                <div className="text-sm font-semibold text-[#10243a] mt-0.5">{spec.value}</div>
              </div>
            ))}
          </div>

          {/* Highlights */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[#10243a]">
              RN Enterprises Execution Standards
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {cfg.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-[#33475b] bg-[#fbfcfe] border border-[#e5ecf3] rounded-lg p-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#b28c40] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2 border-t border-[#e5ecf3]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#cfd9e4] text-sm font-medium text-[#183b5c] hover:bg-[#f3f6f9] transition-colors"
            >
              Close Preview
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenMaterials(cfg.domain);
              }}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#10243a] hover:bg-[#183b5c] text-[#f4ead2] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Browse {cfg.domain} Rate Card</span>
              <ArrowRight className="w-4 h-4 text-[#c7a45b]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
