import React from 'react';
import { MessageSquareText, ArrowUpToLine, ScanLine } from 'lucide-react';

interface FloatingDockProps {
  isScrolled: boolean;
  onOpenMessenger: () => void;
  onOpenRFQ: () => void;
  onOpenLens: () => void;
  onBackToTop: () => void;
}

export const FloatingDock: React.FC<FloatingDockProps> = ({
  isScrolled,
  onOpenMessenger,
  onOpenRFQ,
  onOpenLens,
  onBackToTop,
}) => {
  return (
    <aside
      aria-label="Quick citizen & buyer actions"
      className="fixed right-3 sm:right-5 bottom-6 z-30 bg-white rounded-[12px] shadow-[0_6px_22px_rgba(0,0,0,0.12)] border border-[#E3EAE6] w-[74px] sm:w-[80px] overflow-hidden hidden sm:flex flex-col divide-y divide-[#EEF2F0]"
    >
      {/* National Helpdesk 333 */}
      <button
        type="button"
        onClick={onOpenMessenger}
        className="py-3 px-1.5 flex flex-col items-center gap-1 hover:bg-[#ECF7F3] text-[#1D2421] hover:text-[#006A4E] transition-colors cursor-pointer"
      >
        <MessageSquareText className="w-5 h-5 stroke-[1.7]" />
        <span className="text-[10.5px] leading-tight font-medium text-center">
          Helpdesk 333
        </span>
      </button>

      {/* Request for Quotation / Bulk Tender */}
      <button
        type="button"
        onClick={onOpenRFQ}
        className="py-3 px-1.5 flex flex-col items-center gap-1 hover:bg-[#ECF7F3] text-[#1D2421] hover:text-[#006A4E] transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center justify-center w-7 h-5 rounded-[4px] bg-[#006A4E] text-white text-[9px] font-extrabold tracking-tight">
          RFQ
        </span>
        <span className="text-[10.5px] leading-[1.2] font-medium text-center">
          Bulk Tender / RFQ
        </span>
      </button>

      {/* Scrolled additions */}
      {isScrolled && (
        <>
          <button
            type="button"
            onClick={onOpenLens}
            className="py-3 px-1.5 flex flex-col items-center gap-1 hover:bg-[#ECF7F3] text-[#1D2421] hover:text-[#006A4E] transition-colors cursor-pointer"
          >
            <ScanLine className="w-5 h-5 stroke-[1.8] text-[#F42A41]" />
            <span className="text-[10.5px] leading-[1.2] font-medium text-center">
              Visual Search
            </span>
          </button>

          <button
            type="button"
            onClick={onBackToTop}
            className="py-3 px-1.5 flex flex-col items-center gap-1 hover:bg-[#ECF7F3] text-[#1D2421] hover:text-[#006A4E] transition-colors cursor-pointer"
          >
            <ArrowUpToLine className="w-5 h-5 stroke-[1.8]" />
            <span className="text-[10.5px] leading-tight font-medium text-center">
              Back to top
            </span>
          </button>
        </>
      )}
    </aside>
  );
};
