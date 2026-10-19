"use client";

import Icon from "@/components/core/Icon"
import { Badge } from "@/components/ui/badge"
import { cn } from "cn"
import promo1 from "@/public/images/promo-1.jpg"
import promo2 from "@/public/images/promo-2.jpg"
import promo3 from "@/public/images/promo-3.jpg"
import promo4 from "@/public/images/promo-4.jpg"
import { useEffect, useState } from "react"
import { toast } from "@/components/ui/toast";
import BoothSettingDialog from "./BoothSettingDialog";
import { useRouter } from "next/navigation";

interface T_AttractScreenView {
  // name: string;
}

const SLIDES = [
  {
    src: promo1,
    title: "Berpose dengan teman-temanmu",
    copy: "Hingga 4 foto dalam satu sesi — tanpa operator, tanpa menunggu.",
  },
  {
    src: promo2,
    title: "Cetak kurang dari semenit",
    copy: "Hasil cetak kualitas studio langsung dari booth.",
  },
  {
    src: promo3,
    title: "Bisa dijalankan di tablet Android manapun",
    copy: "Software booth plug-and-play untuk kafe, acara, dan pop-up.",
  },
  {
    src: promo4,
    title: "Dapatkan salinan digital via QR",
    copy: "Scan sekali dan foto akan terkirim ke setiap HP dalam grup.",
  },
];

const AttractScreenView = ({ }: T_AttractScreenView) => {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index]!;

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    // toast.add({
    //   title: "Tap detected",
    //   description: "Tap detected",
    //   type: "success",
    // })

    // const code = JSON.parse(localStorage.getItem('kyoupix-booth-storage') ?? "")?.state?.paircode ?? "ADAWEFFF";
    const session = "ajlksdni2312enioqdn2easdqwe";
    // console.log("clicked", code, session)
    router.push(`/kiosk/${session}/${session}`);
  }
  
  return (
    <div className="relative grid w-full h-full text-center place-content-center">
      <div aria-hidden className="absolute pointer-events-none inset-0 z-0 overflow-hidden">
        {SLIDES.map((s, i) => (
          <img
            key={s.src.src}
            src={s.src.src}
            alt=""
            width={1600}
            height={1000}
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-all duration-1600 ease-out",
              i === index ? "scale-105 opacity-100" : "scale-100 opacity-0",
            )}
          />
        ))}
        <div className="absolute inset-0 bg-linear-to-t from-background/90 via-background/45 to-background/25" />
      </div>
      
      <div className="relative flex flex-col p-4 md:p-10 gap-4 md:gap-8 text-center items-center">
        <Badge variant="blur">
          <Icon icon="LuCamera" className="text-twilight-500" />
          self photo studio
        </Badge>
        <p className="text-6xl font-bold font-pixel">KyouPix</p>

        <div key={index} className="animate-fade-in flex max-w-xl flex-col gap-2">
          <p className="text-2xl font-bold md:text-3xl">{slide.title}</p>
          <p className="text-balance text-base text-muted-foreground md:text-lg">{slide.copy}</p>
        </div>

        <div className="relative flex items-center justify-center">
          <span className="animate-kiosk-pulse absolute size-40 rounded-full bg-brand/25 blur-2xl md:size-52" />
          <div className="animate-kiosk-pulse relative flex size-32 flex-col items-center justify-center gap-1 rounded-full border-2 border-brand/70 bg-brand/15 hover:bg-brand/30 backdrop-blur md:size-40 cursor-pointer transition-all" onClick={handleClick}>
            <Icon icon="LuHand" className="text-brand-glow" size={40} />
            <span className="font-pixel text-[10px] uppercase tracking-[0.2em] text-foreground/80">
              tap
            </span>
          </div>
        </div>

        <p className="text-xl font-bold md:text-2xl">Tap dimana saja untuk memulai</p>

        <div className="flex items-center gap-2">
          {SLIDES.map((s, i) => (
            <span
              key={s.src.src}
              className={cn(
                "h-1.5 rounded-full transition-all duration-500",
                i === index ? "w-10 bg-brand-glow" : "w-4 bg-foreground/25",
              )}
            />
          ))}
        </div>

        <p className="font-pixel text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          tanpa antrian · tanpa operator · hasil instan
        </p>
      </div>

      <BoothSettingDialog />
    </div>
  )
}

export default AttractScreenView