import React from 'react';
import { PhoneCall, Mail, MapPin, ShieldCheck, ExternalLink } from 'lucide-react';
import { BangladeshGovBrand } from './Header';
import { SiteConfig } from '../types/marketplace';

interface FooterProps {
  siteConfig: SiteConfig;
  onSelectFilter: (type: 'verified' | 'dropshipping' | 'all') => void;
  onSelectSearchTerm: (term: string) => void;
  onOpenRFQ: () => void;
  onOpenMessenger: () => void;
  onOpenAuth: (mode: 'signin' | 'register') => void;
  onShowInfo: (msg: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  siteConfig,
  onSelectFilter,
  onSelectSearchTerm,
  onOpenRFQ,
  onOpenMessenger,
  onOpenAuth,
  onShowInfo,
}) => {
  const primaryColor = siteConfig.primaryColor || '#006A4E';
  const accentColor = siteConfig.accentColor || '#F42A41';

  return (
    <footer className="w-full bg-white border-t border-[#D8E3DE] mt-auto">
      {/* National Green & Crimson Top Accent Rule */}
      <div className="h-[3px] w-full flex" aria-hidden="true">
        <div className="flex-1" style={{ backgroundColor: primaryColor }} />
        <div className="w-32 sm:w-56" style={{ backgroundColor: accentColor }} />
        <div className="flex-1" style={{ backgroundColor: primaryColor }} />
      </div>

      {/* Main Directory Section */}
      <div className="max-w-[1320px] mx-auto px-4 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
        {/* Column 1: Official Institutional Mandate */}
        <div className="lg:col-span-4 space-y-4">
          <BangladeshGovBrand siteConfig={siteConfig} />
          <p className="text-[13px] text-[#3B4440] leading-relaxed max-w-sm">
            {siteConfig.footerDescription}
          </p>

          <div className="space-y-2 text-[12.5px] text-[#4B5752]">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5" style={{ color: primaryColor }} />
              <span>{siteConfig.footerAddress}</span>
            </div>
            <div className="flex items-center gap-2 tabular-nums">
              <PhoneCall className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
              <span>{siteConfig.footerHelpline}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
              <span>{siteConfig.footerEmail}</span>
            </div>
          </div>
        </div>

        {/* Column 2: Buyer & Procurement Services */}
        <div className="lg:col-span-3">
          <h3 className="text-[13.5px] font-bold text-[#1D2421] mb-3.5 pb-1.5 border-b border-[#EEF2F0]">
            Buyer &amp; Procurement
          </h3>
          <ul className="space-y-2 text-[13px] text-[#4B5752]">
            <li>
              <button
                type="button"
                onClick={() =>
                  onShowInfo(
                    'Central Escrow Protection: Payments are safeguarded by Bangladesh Bank regulated settlement until delivery confirmation.'
                  )
                }
                className="hover:text-[#006A4E] transition-colors cursor-pointer text-left"
              >
                Central Escrow Protection
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectFilter('verified')}
                className="hover:text-[#006A4E] transition-colors cursor-pointer text-left"
              >
                BSTI &amp; BSCIC Verified Suppliers
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenRFQ}
                className="hover:text-[#006A4E] transition-colors cursor-pointer text-left"
              >
                Government Bulk Tender / RFQ
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() =>
                  onShowInfo(
                    'Bangladesh Post (ডাক বিভাগ): Subsidized nationwide parcel delivery across all 64 districts and 495 upazilas.'
                  )
                }
                className="hover:text-[#006A4E] transition-colors cursor-pointer text-left"
              >
                Bangladesh Post (ডাক বিভাগ) Logistics
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenMessenger}
                className="hover:text-[#006A4E] transition-colors cursor-pointer text-left"
              >
                DNCRP Dispute &amp; Citizen Helpdesk
              </button>
            </li>
          </ul>
        </div>

        {/* Column 3: SME & GI Onboarding */}
        <div className="lg:col-span-2">
          <h3 className="text-[13.5px] font-bold text-[#1D2421] mb-3.5 pb-1.5 border-b border-[#EEF2F0]">
            SME &amp; Artisans
          </h3>
          <ul className="space-y-2 text-[13px] text-[#4B5752]">
            <li>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="hover:text-[#006A4E] transition-colors cursor-pointer text-left"
              >
                DBID Seller Registration
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectFilter('dropshipping')}
                className="hover:text-[#006A4E] transition-colors cursor-pointer text-left"
              >
                GI Heritage Catalog
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectSearchTerm('Jamdani')}
                className="hover:text-[#006A4E] transition-colors cursor-pointer text-left"
              >
                Dhakai Jamdani Artisans
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectSearchTerm('Nakshi')}
                className="hover:text-[#006A4E] transition-colors cursor-pointer text-left"
              >
                Joyeeta Women SMEs
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() =>
                  onShowInfo(
                    'Export Promotion Bureau (EPB): Cash export incentives & customs fast-track for registered SMEs.'
                  )
                }
                className="hover:text-[#006A4E] transition-colors cursor-pointer text-left"
              >
                EPB Export Incentives
              </button>
            </li>
          </ul>
        </div>

        {/* Column 4: Official Government Portals */}
        <div className="lg:col-span-3">
          <h3 className="text-[13.5px] font-bold text-[#1D2421] mb-3.5 pb-1.5 border-b border-[#EEF2F0]">
            Government Portals
          </h3>
          <ul className="space-y-2 text-[13px] text-[#4B5752]">
            {[
              {
                label: 'Bangladesh National Portal',
                info: 'Bangladesh National Portal (bangladesh.gov.bd) — Unified gateway to all ministries and directorates.',
              },
              {
                label: 'Ministry of Commerce',
                info: 'Ministry of Commerce (mincom.gov.bd) — Policy oversight for domestic & export digital trade.',
              },
              {
                label: 'a2i — Aspire to Innovate',
                info: 'a2i (a2i.gov.bd) — Digital public infrastructure & EkShop rural commerce network.',
              },
              {
                label: 'BSCIC Industrial Estates',
                info: 'Bangladesh Small and Cottage Industries Corporation (bscic.gov.bd) — Supporting 80+ industrial estates.',
              },
              {
                label: 'BSTI Quality Standards',
                info: 'Bangladesh Standards and Testing Institution (bsti.gov.bd) — Mandatory product certification.',
              },
            ].map((portal) => (
              <li key={portal.label}>
                <button
                  type="button"
                  onClick={() => onShowInfo(portal.info)}
                  className="inline-flex items-center gap-1.5 hover:text-[#006A4E] transition-colors cursor-pointer text-left"
                >
                  <span>{portal.label}</span>
                  <ExternalLink className="w-3 h-3 opacity-60 shrink-0" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Payment & Settlement Strip */}
      <div className="bg-[#F8FAF9] border-t border-[#E6ECE9]">
        <div className="max-w-[1320px] mx-auto px-4 lg:px-8 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[12.5px] text-[#3B4440]">
            <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
            <span className="font-semibold">Authorized Payment &amp; Delivery Gateways:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-semibold text-[#1D2421]">
            {siteConfig.footerGateways.map((gateway) => (
              <span
                key={gateway}
                className="px-2.5 py-1 rounded-md bg-white border border-[#DCE5E0] text-[#2D3834]"
              >
                {gateway}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Legal & Citizen Charter Strip */}
      <div className="text-white/95 text-[12px]" style={{ backgroundColor: primaryColor }}>
        <div className="max-w-[1320px] mx-auto px-4 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-center sm:text-left">{siteConfig.footerCopyright}</p>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            {[
              {
                label: 'Citizen Charter',
                msg: 'Citizen Charter: Guaranteed 48-hour grievance resolution via 333 & DNCRP.',
              },
              {
                label: 'Privacy Policy',
                msg: 'Privacy Policy: Protected under Bangladesh Cyber Security & Data Protection guidelines.',
              },
              {
                label: 'Terms of Trade',
                msg: 'Terms of Trade: Governed by Digital Commerce Operation Guidelines, Ministry of Commerce.',
              },
              {
                label: 'Accessibility',
                msg: 'Accessibility: WCAG AA compliant bilingual portal interface.',
              },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onShowInfo(item.msg)}
                className="hover:text-white underline-offset-2 hover:underline transition-colors cursor-pointer whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
