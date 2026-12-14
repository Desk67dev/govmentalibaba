import React, { useState } from 'react';
import { Product } from '../types/marketplace';

interface ProductArtworkProps {
  product: Product;
}

export const ProductArtwork: React.FC<ProductArtworkProps> = ({ product }) => {
  const [imgError, setImgError] = useState(false);

  if (product.imageUrl && !imgError) {
    return (
      <img
        src={product.imageUrl}
        alt={product.title}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
      />
    );
  }

  switch (product.visualType) {
    case 'jamdani-saree':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full bg-[#FBF8F3]" aria-label={product.title}>
          {/* Folded ivory & crimson-gold Jamdani handloom textile */}
          <rect x="34" y="42" width="152" height="136" rx="12" fill="#F3E7D3" stroke="#E2D1B3" strokeWidth="1.5" />
          <path d="M34 68 H186 V152 H34 Z" fill="#FFFDF9" />
          {/* Crimson & Bottle Green traditional Jamdani border */}
          <rect x="34" y="54" width="152" height="14" fill="#006A4E" />
          <rect x="34" y="152" width="152" height="14" fill="#9E1B32" />
          <rect x="34" y="68" width="152" height="4" fill="#D4AF37" />
          <rect x="34" y="148" width="152" height="4" fill="#D4AF37" />
          {/* Diamond Jamdani floral motifs */}
          {[62, 110, 158].map((cx) => (
            <g key={cx} transform={`translate(${cx}, 110)`}>
              <polygon points="0,-16 14,0 0,16 -14,0" fill="#D4AF37" opacity="0.75" />
              <polygon points="0,-9 8,0 0,9 -8,0" fill="#9E1B32" opacity="0.85" />
              <circle cx="0" cy="0" r="2.5" fill="#FFFDF9" />
            </g>
          ))}
          <text x="110" y="196" textAnchor="middle" fill="#006A4E" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
            GI-01 · DHAKAI JAMDANI
          </text>
        </svg>
      );

    case 'jute-basket':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full bg-[#FAF9F5]" aria-label={product.title}>
          {/* Back tall golden jute basket */}
          <path d="M52 54 L64 166 C64 174, 156 174, 156 166 L168 54 Z" fill="#C99E5A" stroke="#A67B38" strokeWidth="2" />
          <ellipse cx="110" cy="54" rx="58" ry="14" fill="#8C6229" stroke="#A67B38" strokeWidth="2" />
          {/* Braided texture bands */}
          {[78, 96, 114, 132, 150].map((y, idx) => (
            <path
              key={y}
              d={`M${56 + idx * 1.5} ${y} Q110 ${y + 12} ${164 - idx * 1.5} ${y}`}
              stroke={idx % 2 === 0 ? '#E5C487' : '#8C6229'}
              strokeWidth="4"
              fill="none"
            />
          ))}
          {/* Green eco leaf tag */}
          <g transform="translate(132, 118)">
            <rect x="0" y="0" width="48" height="22" rx="11" fill="#006A4E" />
            <text x="24" y="14.5" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700" fontFamily="sans-serif">
              100% JUTE
            </text>
          </g>
        </svg>
      );

    case 'nakshi-kantha':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full bg-[#F8FAF9]" aria-label={product.title}>
          <rect x="30" y="34" width="160" height="152" rx="10" fill="#B91C1C" />
          <rect x="40" y="44" width="140" height="132" rx="6" fill="none" stroke="#FDE68A" strokeWidth="2" strokeDasharray="5 3" />
          <rect x="52" y="56" width="116" height="108" rx="4" fill="#006A4E" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="3 3" />
          {/* Central lotus mandala embroidery */}
          <circle cx="110" cy="110" r="32" fill="none" stroke="#FDE68A" strokeWidth="2.2" strokeDasharray="4 2" />
          <circle cx="110" cy="110" r="18" fill="#F42A41" stroke="#FFFFFF" strokeWidth="1.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="110"
              cy="84"
              rx="4"
              ry="10"
              fill="#FDE68A"
              transform={`rotate(${deg} 110 110)`}
            />
          ))}
        </svg>
      );

    case 'biometric-padlock':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full bg-[#FAFAFA]" aria-label={product.title}>
          <rect x="26" y="22" width="110" height="84" rx="14" fill="#1F2329" />
          <path d="M56 22 C56 8, 106 8, 106 22" stroke="#2D333B" strokeWidth="6" fill="none" />
          <rect x="34" y="54" width="94" height="6" rx="3" fill="#2E353F" />
          <rect x="74" y="48" width="14" height="16" rx="3" fill="#4B5563" />
          <g transform="translate(88, 66)">
            <path d="M18 32 V18 C18 8, 42 8, 42 18 V32" stroke="#D1D5DB" strokeWidth="7" fill="none" />
            <rect x="8" y="30" width="44" height="58" rx="8" fill="#E5E7EB" stroke="#9CA3AF" strokeWidth="1.5" />
            <rect x="17" y="42" width="26" height="28" rx="6" fill="#4B5563" />
            <circle cx="30" cy="56" r="8" fill="#9CA3AF" opacity="0.35" />
            <circle cx="30" cy="79" r="3" fill="#006A4E" />
          </g>
          <g transform="translate(138, 80) scale(0.88)">
            <path d="M18 32 V18 C18 8, 42 8, 42 18 V32" stroke="#9CA3AF" strokeWidth="7" fill="none" />
            <rect x="8" y="30" width="44" height="58" rx="8" fill="#4B5563" stroke="#1F2937" strokeWidth="1.5" />
            <rect x="17" y="42" width="26" height="28" rx="6" fill="#1F2937" />
            <circle cx="30" cy="56" r="8" fill="#34D399" opacity="0.45" />
            <circle cx="30" cy="79" r="3" fill="#10B981" />
          </g>
        </svg>
      );

    case 'rfid-blocking-card':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full bg-white" aria-label={product.title}>
          <g transform="translate(36, 36) rotate(-14)">
            <rect x="0" y="0" width="128" height="80" rx="8" fill="#004D38" />
            <text x="16" y="34" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="sans-serif">
              RFID &amp; NID
            </text>
            <text x="16" y="49" fill="#A7F3D0" fontSize="8" fontWeight="600" fontFamily="sans-serif">
              SHIELD CARD
            </text>
            <path d="M98 22 C104 28, 104 38, 98 44" stroke="#FBBF24" strokeWidth="2.2" fill="none" />
            <path d="M104 18 C112 27, 112 39, 104 48" stroke="#FBBF24" strokeWidth="2.2" fill="none" />
          </g>
          <g transform="translate(64, 96) rotate(-8)">
            <rect x="0" y="0" width="128" height="80" rx="8" fill="#D4AF37" />
            <text x="18" y="38" fill="#1F2937" fontSize="11" fontWeight="800" fontFamily="sans-serif">
              RFID &amp; NFC
            </text>
            <text x="18" y="53" fill="#374151" fontSize="8" fontWeight="700" fontFamily="sans-serif">
              PROTECTOR
            </text>
          </g>
        </svg>
      );

    case 'jewelry-price-tags':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full bg-white" aria-label={product.title}>
          <ellipse cx="110" cy="82" rx="68" ry="44" fill="#F3F4F6" stroke="#D1D5DB" strokeWidth="2" />
          <ellipse cx="110" cy="82" rx="28" ry="18" fill="#E5E7EB" />
          <rect x="40" y="114" width="110" height="58" rx="6" fill="#FFFFFF" stroke="#D1D5DB" strokeWidth="1.5" />
          <text x="95" y="138" textAnchor="middle" fill="#1F2937" fontSize="11" fontWeight="700" fontFamily="sans-serif">
            Gold Jewelry
          </text>
          <text x="95" y="156" textAnchor="middle" fill="#006A4E" fontSize="12" fontWeight="800" fontFamily="monospace">
            ৳ 19,999
          </text>
        </svg>
      );

    case 'customized-qr-cards':
      return (
        <svg viewBox="0 0 220 220" className="w-full h-full bg-[#FAFAFA]" aria-label={product.title}>
          <text x="16" y="30" fill="#006A4E" fontSize="13" fontWeight="900" fontFamily="sans-serif">
            BSCIC-PRT
          </text>
          {[
            { x: 34, y: 66, rot: -16, color: '#006A4E' },
            { x: 60, y: 58, rot: -8, color: '#F42A41' },
            { x: 88, y: 52, rot: 0, color: '#0D9488' },
            { x: 116, y: 54, rot: 8, color: '#D97706' },
            { x: 142, y: 60, rot: 16, color: '#1D4ED8' },
          ].map((card, i) => (
            <g key={i} transform={`translate(${card.x}, ${card.y}) rotate(${card.rot})`}>
              <rect x="0" y="0" width="46" height="104" rx="6" fill={card.color} />
              <circle cx="23" cy="12" r="4" fill="#FFFFFF" />
              <rect x="11" y="28" width="24" height="24" rx="2" fill="#FFFFFF" opacity="0.9" />
              <rect x="15" y="32" width="16" height="16" fill="#111827" opacity="0.7" />
              <text x="23" y="82" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="800" fontFamily="sans-serif">
                QR TAG
              </text>
            </g>
          ))}
        </svg>
      );

    default:
      return (
        <div className="w-full h-full bg-[#F5F8F6] flex items-center justify-center text-[#5C6662] text-xs font-medium">
          {product.category}
        </div>
      );
  }
};
