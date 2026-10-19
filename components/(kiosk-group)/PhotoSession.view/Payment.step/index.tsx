import Icon from "@/components/core/Icon";
import { Badge } from "@/components/ui/badge";
import rupiahGenerator from "@/lib/rupiah-generator";
import QRISLogo from "@/public/images/qris-logo.svg";
import GPNLogo from "@/public/images/gpn-logo.svg";
import QRDummy from "@/public/images/qr-code-dummy.png";
import Image from "next/image";
import StepLayout from "../StepLayout";
import { Button } from "@/components/ui/button";
import { usePhotoSessionStore } from "@/stores/photoSession.store";

const Payment = () => {
  const { prevStep, nextStep } = usePhotoSessionStore();
  const paymentSteps = [
    "Buka aplikasi bank atau e-wallet kepercayaanmu dan pilih QRIS / Scan QRIS.",
    "Arahkan kamera ke kode QR pada layar ini.",
    "Verifikasi nominalnya, lalu tekan bayar.",
    'Tap "Sudah bayar" di bawah.' 
  ]
  
  return (
    <StepLayout
      addt_content={
        <Button variant="ghost" size="big" onClick={prevStep}>
          <Icon icon="LuChevronLeft" />
          Kembali
        </Button>
      }
      footer={
        <>
          <p className="text-muted-foreground">Scan kode dengan aplikasimu untuk membayar</p>
          <Button size="big" onClick={nextStep}>
            <Icon icon="LuSmartphone" />
            Sudah bayar - cek status
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 h-full max-h-full gap-4 2xl:overflow-hidden">
        <div className="flex flex-col p-4 2xl:p-8 gap-4 bg-card border rounded-2xl items-center justify-center 2xl:overflow-hidden">
          <div className="flex gap-2 items-center">
            <Badge variant="blur" className="bg-foreground text-background font-bold">QRIS</Badge>
            <Icon icon="LuShieldCheck" className="text-muted-foreground" size={20} />
            <p className="text-muted-foreground">Pembayaran aman melalui Midtrans</p>
          </div>

          <div className="relative flex flex-col flex-1 w-full max-w-lg p-4 gap-2 bg-white text-background rounded-xl items-center overflow-hidden">
            <div className="absolute w-1/2 aspect-square top-2/5 -left-1/4 -translate-y-1/2 rotate-45 bg-scarlet-500"/>
            <div className="absolute w-1/2 aspect-square -bottom-2/5 -right-1/4 -translate-y-1/2 rotate-45 bg-scarlet-500"/>
            
            <div className="relative flex w-full gap-4 items-center justify-between">
              <img src={QRISLogo.src} alt="QRIS" className="h-full max-h-6 2xl:max-h-10" />
              <img src={GPNLogo.src} alt="GPN" className="h-full max-h-8 2xl:max-h-12" />
            </div>
            
            <div className="relative text-center">
              <p className="text-xl 2xl:text-2xl font-bold">Kyoupix ID</p>
              <p className="text-xs 2xl:text-sm">NMID: ID1230JQWE9</p>
            </div>
            
            {/* <div className="relative p-2 bg-white">
              <img src={QRDummy.src} alt="QR Code" className="w-full object-contain" />
            </div> */}
            <img src={QRDummy.src} alt="QR Code" className="relative p-2 h-full max-h-50 2xl:max-h-full bg-white object-contain" />

            <p className="relative w-full pl-2 text-start text-xs">Dicetak oleh: (Kode NNS)</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-4 p-4 bg-card border rounded-2xl">
            <p className="text-xs font-pixel text-muted-foreground tracking-widest">layout kamu</p>
            <div>
              <div className="flex gap-4 items-end justify-between">
                <p className="text-2xl font-bold">Classic Strip</p>
                <p className="text-muted-foreground">2x6" Photo Strip</p>
              </div>
              <p className="text-2xl font-bold text-twilight-500">{rupiahGenerator(35000)}</p>
            </div>
            <div className="flex gap-2 items-center">
              <Badge variant="kiosk">1 print</Badge>
              <Badge variant="kiosk">4 foto</Badge>
            </div>
          </div>
          
          <div className="space-y-4 p-4 bg-card border rounded-2xl">
            <p className="text-xs font-pixel text-muted-foreground tracking-widest">cara bayar</p>
            <ul className="space-y-2">
              {paymentSteps.map((step, idx) => (
                <li key={`payment-step-${idx}`} className="flex gap-2 items-center">
                  <div className="flex min-w-6! min-h-6! text-sm font-bold text-twilight-500 bg-twilight-500/10 rounded-full items-center justify-center">{idx+1}</div>
                  <p className="text-sm">{step}</p>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">
              Dapat menggunakan GoPay, OVO, DANA, ShopeePay, BCA, Mandiri, BNI, dan aplikasi bank lain yang mendukung QRIS.
            </p>
          </div>
        </div>
      </div>
    </StepLayout>
  );
}

export default Payment