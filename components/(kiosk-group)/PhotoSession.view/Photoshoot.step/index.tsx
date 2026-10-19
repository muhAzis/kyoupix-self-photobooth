"use client";

import Icon from "@/components/core/Icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import CamImg from "@/public/images/promo-3.jpg";
import { useBoothStore } from "@/stores/booth.store";
import { usePhotoSessionStore } from "@/stores/photoSession.store";
import { cn } from "cn";
import { useEffect, useRef, useState } from "react";

const Photoshoot = () => {
  const { nextStep, capturedImages, setCapturedImages, imageCount } = usePhotoSessionStore();
  const { cameraId } = useBoothStore();
  const shutterSoundRef = useRef<HTMLAudioElement | null>(null);

  const countdown = 3;
  const [currentCountdown, setCurrentCountdown] = useState<number>(countdown);
  const [captureCount, setCaptureCount] = useState<number>(0);

  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [startSession, setStartSession] = useState<boolean>(false);
  // const [isFinished, setIsFinished] = useState<boolean>(false);

  const showPreview = capturedImages.length === imageCount && !startSession;
  
  useEffect(() => {
    start(cameraId);

    if (typeof window !== 'undefined') {
      shutterSoundRef.current = new Audio('/sfx/camera_shutter.mp3');
      // [Opsional] Mengatur volume: rentang 0.0 hingga 1.0
      shutterSoundRef.current.volume = 0.8; 
    }
  }, []);
  
  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const start = async (id?: string | null) => {
    setLoading(true);
    setError(null);
    try {
      stop();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: id 
        ? { 
            deviceId: { 
              exact: id 
            },
            width: { ideal: 1920, max: 1920 },
            height: { ideal: 1080, max: 1080 },
            frameRate: { ideal: 30 }
          }
        : { 
            width: { ideal: 1920, max: 1920 },
            height: { ideal: 1080, max: 1080 },
            frameRate: { ideal: 30 }
          },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      const devices = await navigator.mediaDevices.enumerateDevices();
      setCameras(devices.filter((d) => d.kind === "videoinput"));
    } catch {
      setError("Belum ada kamera yang terhubung.");
    } finally {
      setLoading(false);
    }
  };

  const playShutter = () => {
    if (shutterSoundRef.current) {
      // Mengembalikan audio ke detik 0 (jika pelanggan menjepret beruntun)
      shutterSoundRef.current.currentTime = 0;
      shutterSoundRef.current.play().catch((err) => {
        console.error("Gagal memutar audio, ini biasanya karena kebijakan Autoplay browser:", err);
      });
    }
  }

  const startPhotoshoot = async (idx?: number) => {
    const isRecapture = idx !== undefined;
    
    if (isRecapture) {
      setCaptureCount(idx);
    }
    setStartSession(true);
    const newPhotos: string[] = isRecapture ? [...capturedImages] : [];

    for(let i = 0; i < (isRecapture ? 1 : imageCount); i++){
      let count = countdown;
      setCurrentCountdown(count);
      while(count > 0){
        await new Promise((resolve) => setTimeout(resolve, 1000));
        count--;
        setCurrentCountdown(count);
      }
      
      playShutter();
      const photoUrl = await takePhoto();
      if (photoUrl) {
        if(isRecapture){
          newPhotos[idx] = photoUrl;
        } else {
          newPhotos.push(photoUrl);
          setCaptureCount(prev => prev + 1);
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    setCapturedImages(newPhotos);
    setStartSession(false);
    setCaptureCount(0);
  }

  const takePhoto = (): Promise<string | null> => {
    return new Promise((resolve) => {
      const video = videoRef.current;
      if (!video) return;
  
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) return;
      
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  
      // MENGGUNAKAN toBlob (LEBIH BAIK DARI toDataURL)
      
      // OPSI A: JPEG 100% (Kualitas Maksimal untuk JPEG, minim artefak)
      // canvas.toBlob((blob) => {
      //   if (!blob) return;
        
      //   // Blob ini bisa langsung Anda kirim via FormData ke API
      //   console.log("Ukuran file Blob JPEG 100% (Bytes):", blob.size); 
        
      //   // Untuk preview sementara di UI Kiosk:
      //   const objectUrl = URL.createObjectURL(blob);
      //   // setCapturedImages((prev) => [...prev, objectUrl]);
      //   downloadPhoto(objectUrl);
      // }, 'image/jpeg', 1.0); 
  
      // --- ATAU ---
  
      // OPSI B: PNG (Lossless, sama persis dengan apa yang dilihat kamera)
      
      canvas.toBlob((blob) => {
        if (!blob) return resolve(null);
        console.log("Ukuran file Blob PNG (Bytes):", blob.size, URL.createObjectURL(blob));
        const objectUrl = URL.createObjectURL(blob);
        resolve(objectUrl);
        // downloadPhoto(objectUrl);
      }, 'image/png');
    });
  };

  const downloadPhoto = (url: string) => {
    const link = document.createElement('a');
    link.download = 'photo';
    link.href = url;
    link.click();
  };
  
  return (
    <div className="flex w-full h-full p-4 lg:p-10 2xl:p-20 items-center justify-center">
      <div className="relative w-full aspect-video! rounded-4xl shadow-2xl shadow-twilight-500/50 object-cover overflow-hidden">
        {/* <img src={CamImg.src} alt="cam" className="w-full h-full object-cover" /> */}
        
        {videoRef
        ? <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]"
          />
        : <div className="flex w-full h-full p-4 justify-center bg-black">
            <div className="flex flex-col gap-2 text-white text-center items-center">
              <Icon icon="LuCameraOff" size={56} className="text-muted-foreground" />
              <p className="text-3xl font-bold">Kamera tidak terdeteksi</p>
              <p className="text-muted-foreground">Pastikan kamera sudah terhubung</p>
            </div>
          </div>}

        <div className="absolute grid w-full h-full top-0 left-0 p-8 place-content-center">
          {startSession
          ? Array.from({ length: countdown }).map((_, idx) => idx+1 === currentCountdown
            ? <p key={`countdown-${idx+1}`} className="text-9xl font-bold animate-kiosk-count">{currentCountdown}</p>
            : null)
          : null}
        </div>

        {currentCountdown === 0
        ? <div className="animate-kiosk-flash absolute w-full h-full top-0 left-0 bg-white"/>
        : null}

        <div className="absolute w-full h-full top-0 left-0 p-8">
          <div className="flex flex-col w-full h-full p-4 gap-4 rounded-2xl border-4 border-dashed border-muted-foreground/60 items-center justify-between">
            <div className="flex w-full gap-4 justify-between">
              <Badge variant="kiosk_primary">
                <div className="w-2 aspect-square bg-primary rounded-full animate-pulse"/>
                LIVE
              </Badge>
              <div className="flex gap-2">
                <Badge variant="blur">
                  <Icon icon="LuTimer" />
                  4:31
                </Badge>
                <Badge variant="blur_bright">
                  2x6 photo strip
                </Badge>
              </div>
            </div>

            <div className={cn(
              "flex flex-col p-8 gap-4 bg-card/50 text-center border rounded-2xl items-center",
              startSession || capturedImages.length > 0 ? "opacity-0" : ""
            )}>
              <p className="text-5xl font-bold">Check yourself out</p>
              <p className=" max-w-lg">
                Ini adalah cerminan langsungmu. Rapikan rambutmu, kumpulkan temanmu, lalu mulai saat kamu siap.<br/>Akan ada 4 foto dengan jeda 3 detik untuk setiap fotonya.
              </p>
              <Button size="big" onClick={() => startPhotoshoot()}>
                <Icon icon="LuCamera" />
                Mulai sesi foto
              </Button>
            </div>

            <div className="opacity-0">a</div>
          </div>
        </div>

        <div className={cn(
          "absolute flex flex-col w-full bottom-0 left-0",
          showPreview ? "h-full" : "h-fit"
        )}>
          {showPreview
          ? <div className="grid flex-1 px-4 py-8 lg:px-10 bg-card/80 place-content-center overflow-hidden">
              <div className="grid grid-cols-2 h-full gap-4 items-center justify-center overflow-hidden">
                {capturedImages?.map((img, idx) => (
                  <div key={`taken-pict-${idx}`} className="relative flex flex-col w-full h-full p-4 gap-2 bg-card/50 border border-muted backdrop-blur-md rounded-2xl overflow-hidden">
                    <img src={img} alt={`photo-${idx}`} className="aspect-video w-full h-full object-cover rounded-xl" />
                    <div className="absolute inset-6 grid aspect-square w-6 bg-card border rounded-full place-content-center">
                      <p className="font-pixel text-xs">{idx+1}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="big"
                      className="absolute bottom-6 right-6 backdrop-blur-md"
                      onClick={() => startPhotoshoot(idx)}
                    >
                      <Icon icon="LuRotateCcw" className="size-6"/>
                      {/* Ulangi */}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          : null}
          <div className="grid grid-cols-3 w-full bottom-0 left-0 px-4 py-8 lg:px-10 bg-card/80 backdrop-blur-md">
            <div className="flex gap-4 items-center ">
              <Icon icon="LuCamera" size={24} className="text-twilight-500" />
              <div>
                <p className="font-bold text-xl">Pose {capturedImages.length === imageCount ? imageCount : captureCount + 1 > imageCount ? imageCount : captureCount + 1} of {imageCount}</p>
                <p className="text-muted-foreground text-sm">Keep your face inside the frame</p>
              </div>
            </div>

            <div className="flex gap-2 items-center place-content-center">
              {Array.from({ length: imageCount }).map((_, idx) => (
                <div
                  key={`pict-dot-${idx}`}
                  className={cn(
                    "w-4 aspect-square rounded-full transition-colors duration-200 ease-in-out",
                    captureCount >= idx+1 || capturedImages.length === imageCount ? "bg-twilight-500" : "bg-muted-foreground/40",
                  )}/>
              ))}
            </div>

            <div className="flex gap-2 items-center place-content-end">
              <Button size="big" variant="destructive" onClick={() => setCapturedImages([])}>
                Reset
                <Icon icon="LuRefreshCw" />
              </Button>
              {capturedImages.length === imageCount
              ? <Button
                  size="big"
                  onClick={() => {
                    stop();
                    nextStep();
                  }}
                >
                  Lanjut ke editing
                  <Icon icon="LuArrowRight" />
                </Button>
              : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Photoshoot;