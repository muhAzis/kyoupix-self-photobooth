"use client";

import Icon from "@/components/core/Icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import apiClient from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";
import { cn } from "cn";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useBoothStore } from "@/stores/booth.store";
import { UAParser } from "ua-parser-js";
import { useKioskSystemStore } from "@/stores/session.store";

type Status = "idle" | "checking" | "ok" | "invalid";

const SetupScreenView = () => {
  const router = useRouter();
  const {
    setPairedBooth,
    boothId,
    pairCode,
    name,
    location,
    licenseType,
    isPaired,
    sequence,
  } = useBoothStore();
  const [code, setCode] = useState<string>("");
  const [status, setStatus] = useState<Status>("idle");

  console.log({boothId,
    pairCode,
    name,
    location,
    licenseType,
    isPaired,
    sequence});

  const checkCode = useMutation({
    mutationKey: ["setup-code", code],
    mutationFn: async () => {
      setStatus("checking");
      const res = await apiClient.post(`/kiosk/auth/pair`, {
        pairCode: code,
        deviceInfo: await getDeviceModel()
      });
      const data = res.data;
      return data;

      // const isCodeValid = true;
      // setStatus("checking");
      // await new Promise((resolve) => setTimeout(resolve, 5000));
      // setStatus(isCodeValid ? "ok" : "invalid");
      // if (isCodeValid) {
      //   localStorage.setItem("kyoupix-booth-code", code);
      // }
      // await new Promise((resolve) => setTimeout(resolve, 2000));
      // router.replace(`/kiosk/${code}`);
      // return { success: true };
    },
    onSuccess: async (res) => {
      const data = res.data;
      setStatus("ok");
      setPairedBooth({
        boothId: data.boothId,
        pairCode: data.pairCode,
        name: data.name,
        location: data.location,
        licenseType: data.licenseType,
        status: data.status,
        sequence: data.sequence,
      });
      await new Promise((resolve) => setTimeout(resolve, 2000));
      router.replace(`/kiosk/${code}`);
    },
    onError: () => {
      setStatus("invalid");
    },
  });

  const handleCheckCode = async () => {
    await checkCode.mutateAsync();
  }

  async function getDeviceModel() {
    // Cek apakah browser mendukung Client Hints API
    if (navigator.userAgent) {
      const parser = new UAParser(navigator.userAgent);
      return `${parser.getOS().name} • ${parser.getBrowser().name} v${parser.getBrowser().version}`
    }
    return null;
  }
  
  return (
    <div className="relative grid w-full h-full p-4 md:p-20 place-content-center">
      <div className={cn(
        "animate-kiosk-float absolute -left-32 -top-40 h-152 w-152 rounded-full blur-[130px] transition-all duration-1000",
        status !== "ok" ? "bg-twilight-500/25" : "bg-twilight-500/75"
      )} />
      <div className={cn(
        "animate-kiosk-float absolute left-[50%] top-[50%] h-110 w-110 rounded-full blur-[130px] translate-x-[-50%] translate-y-[-50%] transition-all duration-1000",
        status !== "ok" ? "bg-almond-500/25" : "bg-almond-500/75"
      )} />
      <div className={cn(
        "animate-kiosk-float absolute -right-32 -bottom-40 h-152 w-152 rounded-full blur-[130px] transition-all duration-1000",
        status !== "ok" ? "bg-twilight-500/25" : "bg-twilight-500/75"
      )} />
      
      <div className="relative flex flex-col gap-4 items-center">
        <Badge variant="blur">
          <Icon icon="LuMonitorSmartphone" className="text-twilight-500" />
          booth setup
        </Badge>

        <p className="mt-4 text-center font-extrabold text-6xl">
          Hubungkan <span className="bg-linear-to-r from-almond-500 via-twilight-500 to-scarlet-500 bg-clip-text text-transparent">booth</span> ini
        </p>
        <p className="max-w-175 text-center text-xl text-muted-foreground">
          Ketikkan 8 karakter kode aktifasi yang muncul di dashboard Kyoupix untuk menghubungkan perangkat ini dengan akun Anda.
        </p>

        <div className="card-blur mt-4 p-8">
          <InputOTP
            maxLength={8}
            value={code}
            onChange={(v) => {
              setCode(v.toUpperCase());
              setStatus("idle");
            }}
            containerClassName="flex-col md:flex-row justify-center gap-4"
            disabled={status === "checking" || status === "ok"}
          >
            <InputOTPGroup>
              {[0, 1, 2, 3].map((i) => (
                <InputOTPSlot
                  key={i}
                  index={i}
                  className="size-16 rounded-2xl border-border text-2xl font-bold md:size-20 md:text-3xl"
                />
              ))}
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              {[4, 5, 6, 7].map((i) => (
                <InputOTPSlot
                  key={i}
                  index={i}
                  className="size-16 rounded-2xl border-border text-2xl font-bold md:size-20 md:text-3xl"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>

          {["idle", "checking"].includes(status)
          ? <p className="mt-8 text-center text-muted-foreground">
              Kode tidak <i>case-sensitive</i>, hanya huruf dan angka.
            </p>
          : status === "ok"
            ? <div className="flex flex-col mt-8 gap-2">
                <div className="flex w-fit mx-auto p-4 gap-2 text-twilight-500 bg-twilight-500/10 border border-twilight-500 rounded-full items-center">
                  <Icon icon="LuCircleCheck" size={24}/>
                  <p className="text-2xl font-bold uppercase">Kode terverifikasi!</p>
                </div>
                <p className="text-xs text-center font-pixel tracking-widest">booth sudah siap - membuka sekarang...</p>
              </div>
            : status === "invalid"
              ? <p className="mt-8 text-scarlet-500 text-center">Kode tidak valid, silahkan cek kode di dashboard admin Anda dan coba kembali.</p>
              : null}
        </div>

        <div className="flex flex-col mt-4 gap-4 items-center">
          {status !== "ok"
          ? <Button
              className="px-10 py-8 rounded-2xl text-xl font-bold"
              onClick={handleCheckCode}
              disabled={code.length !== 8 || ["checking", "ok"].includes(status)}
            >
              <Icon
                icon={status === "checking" ? "LuLoaderCircle" : "LuKeyRound"}
                className={status === "checking" ? "animate-spin" : ""}
              />
              {status === "checking" ? "Memeriksa kode..." : "Cek kode"}
            </Button>
          : null}
          {status === "ok"
          ? <Button variant="ghost" className="px-10 py-8 rounded-2xl text-xl font-bold">
              Buka booth sekarang
              <Icon icon="LuArrowUpRight" />
            </Button>
          : null}
        </div>
      </div>
    </div>
  );
};

export default SetupScreenView;