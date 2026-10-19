import DialogCore from "@/components/core/Dialog";
import Icon from "@/components/core/Icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import apiClient from "@/lib/axios";
import { useBoothStore } from "@/stores/booth.store";
import { useMutation } from "@tanstack/react-query";
import { cn } from "cn";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const BoothSettingDialog = () => {
  const [open, setOpen] = useState(false);
  // const videoDeviceId = null;
  // const setVideoDevice = (id) => set({ videoDeviceId: id });
  // const [videoDeviceId, setVideoDeviceId] = useState<string | null>(null);
  const { setCamera, cameraId } = useBoothStore();

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  console.log({cameras})
  
  const router = useRouter();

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
        video: id ? { deviceId: { exact: id } } : true,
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

  useEffect(() => {
    if (open) void start(cameraId);
    else stop();
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const pick = (id: string) => {
    // setVideoDeviceId(id);
    setCamera({
      cameraId: id
    })
    void start(id);
  };
  
  const deviceInfo = [
    { label: "Nama booth", value: "Kyoupix booth id #1" },
    { label: "Lokasi", value: "Kopi Kenangan · Senayan, Jakarta" },
    { label: "Kode aktivasi", value: "AAAAAAAA" },
    { label: "Lisensi", value: "Lite — tablet + thermal printer" },
    { label: "Status", value: <p className="text-twilight-500">Online · ready for guests</p> },
  ]

  const endBooth = useMutation({
    mutationKey: ["end-booth"],
    mutationFn: async () => {
      const res = await apiClient.post("/kiosk/auth/logout");
      const data = res.data;

      return data;
    },
    onSuccess: () => {
      toast.add({
        type: "success",
        description: "Berhasil mengakhiri sesi booth."
      });
      router.replace("/kiosk");
    },
  });

  const handleEndBooth = async () => {
    endBooth.mutateAsync();
  }
  
  return (
    <DialogCore
      open={open}
      onOpenChange={setOpen}
      size="3xl"
      title="Pengaturan Booth"
      description="Pilih kamera yang ingin digunakan dan review detail booth ini."
      opener={{
        variant: "blur",
        className: "absolute right-4 top-4",
        label: (
          <>
            <Icon icon="LuSettings" />
            Booth Settings
          </>
        ),
      }}
      content={
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          <div className="flex flex-col col-span-1 md:col-span-4 gap-4">
            <div className="flex gap-2 items-center">
              <Icon icon="LuVideo" className="text-twilight-500" />
              <p className="font-bold">Live preview</p>
            </div>
            <div className="relative w-full aspect-6/4 border rounded-2xl place-content-center overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />
              {error
              ? <div className="absolute flex flex-col inset-0 h-full p-4 gap-2 text-center text-muted-foreground items-center justify-center">
                  <Icon icon="LuVideoOff" size={32} />
                  <p>{error}</p>
                </div>
              : null}
            </div>
            <div className="flex gap-4 items-center justify-between">
              <div className="flex gap-2 items-center">
                <Icon icon="LuCamera" className="text-twilight-500" />
                <p className="font-bold">Video feed source</p>
              </div>
              <Button variant="ghost" className="">
                <Icon icon="LuRefreshCw" />
                Refresh
              </Button>
            </div>
            {cameras?.length > 0
            ? <div className="space-y-2">
                {cameras.map((cam, idx) => {
                  const active = (cameraId ?? cameras[0]?.deviceId) === cam.deviceId;
                  return (
                    <div
                      key={cam.deviceId || idx}
                      className={cn(
                        "flex p-4 gap-4 border rounded-2xl items-center justify-between",
                        active
                          ? "border-brand bg-brand/15 text-foreground"
                          : "border-border bg-surface hover:bg-surface-raised cursor-pointer",
                      )}
                      onClick={() => !active && pick(cam.deviceId)}
                    >
                      <p>{cam.label || `Camera ${idx + 1}`}</p>
                      {active
                      ? <Badge className="text-white bg-twilight-500">In use</Badge>
                      : null}
                    </div>
                  )
                })}
              </div>
            : <p className="text-muted-foreground">Tidak ada kamera terdeteksi.</p>}
          </div>

          <div className="flex flex-col col-span-1 md:col-span-3 gap-4">
            <div className="flex gap-2 items-center">
              <Icon icon="LuInfo" className="text-twilight-500" />
              <p className="font-bold">Detail booth</p>
            </div>
            <div className="flex flex-col p-4 gap-2 border rounded-2xl">
              {deviceInfo.map((info, idx) => (
                <div key={`device-info-${idx}`}>
                  <p className="text-muted-foreground">{info.label}</p>
                  <p className="font-bold">{info.value}</p>
                </div>
              ))}
            </div>
            <Button variant="destructive" onClick={handleEndBooth}>
              <Icon icon={endBooth.isPending ? "LuLoaderCircle" : "LuLogOut"} className={endBooth.isPending ? "animate-spin" : ""} />
              Tutup Booth
            </Button>
          </div>
        </div>
      }
    />
  );
}

export default BoothSettingDialog;