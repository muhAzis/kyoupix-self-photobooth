import { Card } from "@/components/ui/card";
import Icon, { T_IconList } from "@/components/core/Icon";
import IconBlock from "@/components/core/IconBlock";
import { Separator } from "@/components/ui/separator";
import Img1 from "@/public/images/promo-1.jpg";
import Img2 from "@/public/images/promo-2.jpg";
import Img3 from "@/public/images/promo-3.jpg";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import ThemeSwitcher from "@/components/core/ThemeSwitcher";

type T_Feature = {
  title: string;
  desc: string;
  icon: T_IconList;
  color: "twilight" | "scarlet" | "almond";
}

type T_PageTemplate = {
  children: React.ReactNode;
}

const PageTemplate = ({ children }: T_PageTemplate) => {
  const features: T_Feature[] = [
    { title: "Live camera sessions", desc: "Filters, retakes and layouts your guests play with themselves.", icon: "LuVideo", color: "twilight" },
    { title: "QRIS payments built in", desc: "Guests scan, pay and start posing in under a minute.", icon: "LuQrCode", color: "almond" },
    { title: "Print styles in one tap", desc: "Cartoonish, artistic, 3D character — straight from the booth.", icon: "LuSparkles", color: "scarlet" },
  ];
  
  return (
    <div className="flex w-full h-full overflow-hidden">
      <div className="hidden lg:block relative flex-1 overflow-hidden">
        <div className="animate-kiosk-float absolute left-0 top-0 translate-[-40%] w-[70%] aspect-square rounded-full transition-all duration-1000 bg-almond-500/50" />
        <div className="animate-kiosk-float absolute right-0 top-0 translate-x-[50%] w-[60%] aspect-square rounded-full transition-all duration-1000 bg-twilight-500/50" />
        <div className="animate-kiosk-float absolute right-0 bottom-0 translate-[10%] w-[50%] aspect-square rounded-full transition-all duration-1000 bg-teal-500/50" />
        <div className="animate-kiosk-float absolute left-0 bottom-0 translate-y-[10%] w-[40%] aspect-square rounded-full transition-all duration-1000 bg-scarlet-500/50" />

        <div className="relative flex flex-col w-full h-full p-4 md:p-10 lg:p-20 gap-4 bg-snow/70 dark:bg-twilight-800/80 backdrop-blur-3xl justify-between">
          <div className="space-y-4">
            {/* <p className="font-pixel text-xs text-muted-foreground">Booth owner console</p>
            <p className="max-w-100 font-bold text-5xl">Every party deserves <span className="text-almond-500">a</span> <span className="w-fit font-bold text-5xl bg-linear-to-r from-almond-500 via-twilight-500 to-scarlet-500 bg-clip-text text-transparent">Kyoupix Booth.</span></p>
            <p className="max-w-100 text-muted-foreground">One console for all your booths sessions, payments and printing, from any tablet.</p> */}

            <div className="flex gap-2 text-twilight-500 text-sm font-bold items-center">
              <Icon icon="LuSparkles" />
              <p>A little booth, a lot of memories.</p>
            </div>
            <p className="text-5xl font-bold">Kyou<span className="font-pixel text-twilight-500">pix</span></p>
            <p className="max-w-100 text-2xl font-bold">Every party deserves a Kyoupix  booth.</p>
          </div>

          <div className="relative w-full h-full">
            <img
              src={Img1.src}
              alt="img1"
              className="absolute top-[50%] left-[50%] translate-x-[-140%] translate-y-[-40%] h-[70%] max-h-88 aspect-3/4 object-cover rounded-2xl border-4 border-white -rotate-8 animate-kiosk-float"
              style={{animationDelay: "0s", animationTimingFunction: "ease-in-out"}}
            />
            <img
              src={Img2.src}
              alt="img2"
              className="absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] h-[80%] max-h-100 aspect-3/4 object-cover rounded-2xl border-4 border-white rotate-4 animate-kiosk-float"
              style={{animationDelay: "3s", animationTimingFunction: "ease-in-out"}}
            />
            <img
              src={Img3.src}
              alt="img3"
              className="absolute top-[50%] left-[50%] translate-x-[40%] translate-y-[-30%] h-[70%] max-h-88 aspect-3/4 object-cover rounded-2xl border-4 border-white rotate-8 animate-kiosk-float"
              style={{animationDelay: "6s", animationTimingFunction: "ease-in-out"}}
            />

            <Badge variant="admin_primary" className="absolute left-[60%] top-[50%] translate-y-[-700%] font-pixel text-white text-[10px] bg-twilight-500 rotate-4">qris ready</Badge>
            <Badge variant="admin_primary" className="absolute left-[25%] top-[50%] translate-y-[550%] font-pixel text-black text-[10px] bg-almond-500 -rotate-4">
              <Icon icon="LuSparkles" size={10} />
              AI powered
            </Badge>
          </div>

          <div className="flex flex-col gap-4">
            {features.map((ftr, idx) => (
              <div key={`feature-${idx}`} className="flex gap-4 items-center">
                <IconBlock icon={ftr.icon} variant={ftr.color} className="" isLight />
                <div>
                  <p className="font-bold">{ftr.title}</p>
                  <p className="text-xs text-muted-foreground">{ftr.desc}</p>
                </div>
              </div>
            ))}
            <Separator className="my-4"/>
            <p className="text-xs font-pixel text-muted-foreground">kyoupix • say cheese • pixel perfect</p>
          </div>
        </div>
      </div>
      
      <div className="relative flex flex-col flex-1 w-full h-full p-4 md:p-10 lg:p-20 gap-2 text-center items-center justify-center overflow-hidden">
        <ThemeSwitcher className="absolute top-8 right-8"/>
        {children}
      </div>
    </div>
  );
}

export default PageTemplate;