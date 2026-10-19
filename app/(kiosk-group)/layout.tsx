"use client";

import { useHeartbeat } from "@/hooks/useHeartbeat";

type KioskLayoutProps = {
  children: React.ReactNode;
};

const KioskLayout = ({ children }: KioskLayoutProps) => {
  // useHeartbeat();
  
  return (
    <div className="kiosk-grain h-dvh w-full overflow-hidden bg-background">
      <div className="relative h-full w-full z-10">
        {children}
      </div>
    </div>
  );
};

export default KioskLayout;