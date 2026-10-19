"use client";

import Icon from "@/components/core/Icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "cn";

const PhotoPrintView = () => {
  const router = useRouter();
  const { sessionId, boothId } = JSON.parse(localStorage.getItem('kyoupix-booth-storage') || '{}').state;
  const [countdown, setCountdown] = useState<number>(30);
  const [loading, setLoading] = useState<boolean>(true);
  
  useEffect(() => {
    if (!loading) {
      const timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
  
      if (countdown === 0) {
        clearInterval(timer);
        router.push(`/kiosk/${boothId}`);
      }
      return () => clearInterval(timer);
    }
  }, [countdown, loading]);

  useEffect(() => {
    const timer = setInterval(() => {
      setLoading(false)
    }, 5000);

    return () => clearInterval(timer);
  }, [])
  
  return (
    <div className="grid w-full h-full place-content-center">
      <div className="flex gap-8 items-center">
        <div className="flex flex-col p-2 gap-2 bg-white rounded-2xl">
          {[1,2,3,4].map((n, idx) => (
            <div key={`photo-layout-${idx}`} className="grid w-40 aspect-6/4 bg-muted-foreground rounded-xl place-content-center">
              <p className="font-pixel">{n}</p>
            </div>
          ))}
          <p className="py-1 text-xs text-center font-pixel text-muted-foreground uppercase">Kyoupix</p>
        </div>

        <div className="flex flex-col gap-4">
          <Badge variant="blur">
            <Icon icon={loading ? "LuLoaderCircle" : "LuCheck"} className={cn("text-twilight-500", loading ? "animate-spin" : "")} />
            {loading ? "mencetak fotomu" : "cetak berhasil"}
          </Badge>
          <p className="text-4xl font-bold">{loading ? "Tunggu sebentar..." : "Ambil fotomu!"}</p>
          <p className="max-w-80 text-lg text-muted-foreground">Scan kode QR dibawah untuk download salinan digital foto kamu.</p>
          <div className="flex p-6 my-4 gap-4 bg-card/70 border backdrop-blur rounded-2xl items-center">
            <div className="p-4 bg-white rounded-xl">
              <Icon icon="LuQrCode" className="text-background" size={100} />
            </div>
            <div>
              <p className="text-sm font-pixel text-muted-foreground uppercase">kode sesi</p>
              <p className="text-2xl font-pixel uppercase">KT-96H01v8</p>
              <p className="text-sm text-muted-foreground">Link valid hingga 7 hari.</p>
            </div>
          </div>
          <Button size="big" className="w-fit" onClick={() => router.push(`/kiosk/${boothId}/${boothId}`)} disabled={loading}>
            Mulai ulang {loading ? "" : `(${countdown})`}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default PhotoPrintView;