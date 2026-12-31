import { PORTFOLIO_OWNER } from "@/data/portfolio";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-[rgba(244,243,247,0.12)] py-8">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 flex flex-wrap items-center justify-between gap-3 text-sm text-[#A9A5B8]">
        <span className="font-medium text-[#F4F3F7]">{PORTFOLIO_OWNER.name}</span>
        <span>{PORTFOLIO_OWNER.location}</span>
      </div>
    </footer>
  );
}
