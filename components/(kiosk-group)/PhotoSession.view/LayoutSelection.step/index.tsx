import Icon, { T_IconList } from "@/components/core/Icon";
import { Badge } from "@/components/ui/badge";
import rupiahGenerator from "@/lib/rupiah-generator";
import { cn } from "cn";
import { useState } from "react";
import StepLayout from "../StepLayout";
import { Button } from "@/components/ui/button";
import { usePhotoSessionStore } from "@/stores/photoSession.store";
import { useRouter } from "next/navigation";
import PopoverCore from "@/components/core/Popover";
import BaseLayout from "@/components/core/layouts/BaseLayout";

type T_Tutor = {
  title: string;
  description: string;
  icon: T_IconList;
}

type T_Layout = {
  id: string;
  title: string;
  description: string;
  layout_type: string;
  layout_ratio: string;
  layout_thumbnail: string;
  photo_count: number;
  photo_selection_count: number;
  printable_count: number;
  price: number;
  is_best_value: boolean;
}

const LayoutSelection = () => {
  const router = useRouter();
  const { nextStep, setImageCount } = usePhotoSessionStore();
  const [selectedLayout, setSelectedLayout] = useState<T_Layout | null>(null);
  const [helpPopoverOpen, setHelpPopoverOpen] = useState<boolean>(true);

  const stepsTutorial: T_Tutor[] = [
    {
      title: "Pilih Layout",
      description: "Tap salah satu layout. Jumlah foto sama dengan jumlah frame pada layout.",
      icon: "LuLayoutGrid"
    },
    {
      title: "Bayar dengan QRIS",
      description: 'Scan dengan aplikasi bank atau e-wallet, lalu tap "Sudah bayar!" untuk konfirmasi.',
      icon: "LuCreditCard"
    },
    {
      title: "Sesi 5 menit anda dimulai",
      description: "Gunakan layar untuk bersiap, ambil foto, review hasil, dan foto ulang sepuasnya. Timer 5 menit akan mulai berjalan setelah pembayaran berhasil (ada di pojok kanan atas).",
      icon: "LuCamera"
    },
    {
      title: "Edit foto pilihanmu",
      description: "Setelah sesi selesai, kamu dapat mengedit foto pilihanmu. Kamu bisa kembali ke sesi foto untuk mengambil ulang foto yang kurang bagus.",
      icon: "LuSparkles"
    },
    {
      title: "Review hasil foto",
      description: "Cek kembali foto pilihanmu untuk terakhir kalinya. Setelah ini, foto tidak bisa diubah lagi.",
      icon: "LuScanSearch"
    },
    {
      title: "Cetak & scan foto",
      description: "Ambil hasil fotomu dan scan QR code untuk download foto digital.",
      icon: "LuPrinter"
    }
  ]
  
  const layouts: T_Layout[] = [
    {
      id: "1",
      title: "Classic Strip",
      description: "The timeless booth look",
      layout_type: 'photo_strip',
      layout_ratio: '2/6',
      layout_thumbnail: "",
      photo_count: 4,
      photo_selection_count: 4,
      printable_count: 1,
      price: 35000,
      is_best_value: false,
    },
    {
      id: "2",
      title: "Big Postcard",
      description: "Two hero shots. framed large",
      layout_type: 'photocard',
      layout_ratio: '6/4',
      layout_thumbnail: "",
      photo_count: 2,
      photo_selection_count: 2,
      printable_count: 1,
      price: 45000,
      is_best_value: false,
    },
    {
      id: "3",
      title: "Premium Duo",
      description: "Two strips, one for each of you",
      layout_type: 'photo_strip',
      layout_ratio: '2/6',
      layout_thumbnail: "",
      photo_count: 4,
      photo_selection_count: 4,
      printable_count: 2,
      price: 60000,
      is_best_value: true,
    },
  ]
  
  return (
    <StepLayout
      addt_content={
        <>
          <PopoverCore
            open={helpPopoverOpen}
            onOpenChange={setHelpPopoverOpen}
            trigger={{
              variant: "ghost",
              size: "big",
              children: (
                <Icon icon="LuCircleHelp" />
              )
            }}
            className="w-xl! mt-4 p-4 bg-card/90 border backdrop-blur-lg rounded-2xl"
            contentAlign="end"
          >
            <p className="text-xs font-pixel tracking-widest uppercase text-twilight-500">Cara menggunakan booth ini</p>
            <p className="font-black text-2xl">Enam langkah cepat</p>
            <ul className="my-4 space-y-4">
              {stepsTutorial.map((step, idx) => (
                <div key={`step-tutor-${idx}`} className="flex gap-4">
                  <div className="h-fit p-2 bg-muted-foreground/40 rounded-lg">
                    <Icon icon={step.icon} />
                  </div>
                  <div>
                    <p className="font-bold">{idx+1}. {step.title}</p>
                    <p className="text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              ))}
            </ul>
            <Button size="big" className="w-full" onClick={() => setHelpPopoverOpen(false)}>
              <Icon icon="LuCheck" />
              Oke, saya mengerti
            </Button>
          </PopoverCore>
          <Button variant="ghost" size="big" onClick={() => router.replace("/kiosk/ajlksdni2312enioqdn2easdqwe")}>
            <Icon icon="LuChevronLeft" />
            Kembali
          </Button>
        </>
      }
      footer={
        <>
          <p className="text-muted-foreground">Pilih layout untuk melanjutkan</p>
          <Button size="big" onClick={nextStep} disabled={!selectedLayout}>
            Lanjut ke pembayaran
            <Icon icon="LuArrowRight" />
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-3 w-full h-full gap-4">
        {layouts.map((layout, idx) => (
          <div
            key={`photo-layout-${layout.id}`}
            className={cn(
              "relative flex flex-col p-4 gap-4 bg-card border hover:border-twilight-500 rounded-2xl hover:-translate-y-2 transition-all",
              selectedLayout?.id === layout.id && "border-twilight-500 -translate-y-2"
            )}
            onClick={() => {
              setSelectedLayout(layout);
              setImageCount(layout.photo_count);
            }}
          >
            <div className={cn("flex flex-1 gap-4 items-center justify-center", layout.layout_type === "photocard" ? "flex-col" : "flex-row")}>
              {Array.from({ length: layout.printable_count }).map((_, i) => (
                <div
                  key={`layout-sheet-${i}`}
                  className={cn(
                    "flex flex-col p-2 gap-2 bg-white rounded-xl items-center",
                    layout.layout_type === "photocard"
                    ? "w-5/6"
                    : "w-2/6"
                  )}
                  // style={{ aspectRatio: layout.layout_ratio }}
                >
                  <div className={cn(
                    "flex flex-nowrap w-full gap-2",
                    layout.layout_type === "photocard"
                    ? "flex-row h-full w-full"
                    : "flex-col"
                  )}>
                    {Array.from({ length: layout.photo_count }).map((_, j) => (
                      <div
                        key={`photo-count-${i}-${j}`}
                        className={cn(
                          "grid bg-muted-foreground aspect-6/4 rounded-lg place-items-center",
                          layout.layout_type === "photocard"
                          ? "flex-1"
                          : ""
                        )}
                      >
                        <p className="font-pixel">{j+1}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-sm font-pixel text-muted-foreground">Kyoupix</p>
                </div>
              ))}
            </div>

            <div className="">
              <p className="text-xs font-pixel text-muted-foreground">{layout.layout_ratio.replace("/", "x")}" <span className="uppercase">{layout.layout_type.replace("_", " ")}</span></p>
              <p className="text-2xl font-bold">{layout.title}</p>
              <p className="text-muted-foreground">{layout.description}</p>
              
              <div className="flex flex-wrap my-4 gap-2">
                <Badge variant="secondary">
                  <Icon icon="LuCamera" />
                  {layout.photo_count} foto
                </Badge>
                <Badge variant="secondary">
                  <Icon icon="LuCheck" />
                  {layout.photo_selection_count} dipilih
                </Badge>
                <Badge variant="secondary">
                  <Icon icon="LuPrinter" />
                  {layout.printable_count} dicetak
                </Badge>
              </div>

              <p className="w-fit text-2xl font-bold bg-linear-to-r from-twilight-500 to-almond-500 bg-clip-text text-transparent">
                {rupiahGenerator(layout.price)}
              </p>
            </div>
            <div className={cn(
              "absolute grid w-10 top-4 right-4 aspect-square bg-card rounded-full border transition-all place-content-center",
              selectedLayout?.id === layout.id && "bg-twilight-500"
            )}>
              <Icon icon="LuCheck" className={cn("text-white opacity-0 transition-all", selectedLayout?.id === layout.id && "opacity-100")} />
            </div>
          </div>
        ))}
        <BaseLayout/>
      </div>
    </StepLayout>
  );
}

export default LayoutSelection;