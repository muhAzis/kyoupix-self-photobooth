type KioskLayoutProps = {
  children: React.ReactNode;
};

const KioskLayout = ({ children }: KioskLayoutProps) => {
  return (
    <div className="kiosk-grain h-dvh w-full overflow-hidden bg-background">
      <div className="relative h-full w-full z-10">
        {children}
      </div>
    </div>
  );
};

export default KioskLayout;