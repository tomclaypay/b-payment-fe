"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useLocale } from "./Locale";

const ToastContext = createContext(null);

// notify(message, duration) shows a notice in the top right corner.
export const useToast = () => useContext(ToastContext);

export default function Toast({ children }) {
  const [notices, setNotices] = useState([]);
  const lastId = useRef(0);

  const notify = (message, duration = 4500) =>
    setNotices((all) => [...all, { id: ++lastId.current, message, duration }]);
  const close = (id) => setNotices((all) => all.filter((notice) => notice.id !== id));

  return (
    <ToastContext value={notify}>
      {children}
      <div className="notices">
        {notices.map(({ id, message, duration }) => (
          <Notice key={id} message={message} duration={duration} onClose={() => close(id)} />
        ))}
      </div>
    </ToastContext>
  );
}

function Notice({ message, duration, onClose }) {
  const { t } = useLocale();
  const [reading, setReading] = useState(false);

  useEffect(() => {
    if (reading) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [reading]);

  return (
    <div
      role="alert"
      className="notice"
      onMouseEnter={() => setReading(true)}
      onMouseLeave={() => setReading(false)}
    >
      <svg viewBox="0 0 1024 1024" fill="currentColor" className="h-6 w-6 flex-none text-failed" aria-hidden="true">
        <path d="M512 64Q702 69 828 196Q955 322 960 512Q955 702 828 828Q702 955 512 960Q322 955 196 828Q69 702 64 512Q69 322 196 196Q322 69 512 64ZM512 458 408 354Q396 342 380 342Q365 342 354 354Q342 365 342 380Q342 396 354 408L458 512L354 616Q342 628 342 644Q342 659 354 670Q365 682 380 682Q396 682 408 670L512 566L616 670Q632 685 653 680Q674 674 680 653Q685 632 670 616L566 512L670 408Q682 396 682 380Q682 365 670 354Q659 342 644 342Q628 342 616 354Z" />
      </svg>
      <div className="ml-[13px] mr-2 min-w-0 break-words">
        <p className="font-bold text-[#303133]">{t("alertTitle")}</p>
        <p className="mt-1.5 leading-[21px]">{String(message)}</p>
      </div>
      <svg
        viewBox="0 0 1024 1024"
        fill="currentColor"
        className="absolute right-[15px] top-[18px] h-4 w-4 cursor-pointer text-[#909399] hover:text-[#606266]"
        aria-hidden="true"
        onClick={onClose}
      >
        <path d="M764 215 512 467 260 215Q250 206 238 206Q225 206 216 216Q206 225 206 238Q206 250 215 260L467 512L215 764Q202 777 206 795Q211 813 228 818Q246 822 260 809L512 557L764 809Q774 818 786 818Q799 818 808 808Q818 799 818 786Q818 774 809 764L557 512L809 260Q822 247 818 229Q813 211 795 206Q777 202 764 215Z" />
      </svg>
    </div>
  );
}
