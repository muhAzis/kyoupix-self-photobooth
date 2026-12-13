"use client";

import { Card } from "@/components/ui/card";
import { useKioskSummary } from "../../actions/hooks/useAllKioskUnits";
import { cn } from "cn";
import IconBlock, { T_IconBlock } from "@/components/core/IconBlock";

type T_Summary = {
  label: React.ReactNode;
  desc: React.ReactNode;
  value: number | string;
  icon: T_IconBlock;
}

const Summary = () => {
  const { data: summaryData, isLoading: isLoadingSummary } = useKioskSummary();
  
  const summary: T_Summary[] = [
    {
      label: "Total Kiosks",
      value: summaryData?.totalKiosks ?? "0",
      icon: { icon: "Speaker", variant: "twilight" },
      desc: `${summaryData?.proCount ?? '0'} PRO • ${summaryData?.liteCount ?? '0'} LITE`
    },
    {
      label: <div className="flex gap-1 items-center"><div className="w-2 aspect-square bg-teal-500 rounded-full"/> Online</div>,
      value: summaryData?.onlineCount ?? "0",
      icon: { icon: "Wifi", variant: "teal" },
      desc: "Resporting in the last 5 min"
    },
    {
      label: <div className="flex gap-1 items-center"><div className="w-2 aspect-square bg-almond-500 rounded-full"/> Offline / Maintenance</div>,
      value: (summaryData?.offlineCount || 0) + (summaryData?.maintenanceCount || 0),
      icon: { icon: "WifiOff", variant: "almond" },
      desc: `${summaryData?.offlineCount ?? "0"} offline • ${summaryData?.maintenanceCount ?? "0"} maintenance`
    },
    {
      label: <div className="flex gap-1 items-center"><div className="w-2 aspect-square bg-twilight-500 rounded-full"/> Unpaired</div>,
      value: summaryData?.unpairedCount ?? "0",
      icon: { icon: "Unplug", variant: "gray" },
      desc: "Waiting for device pairing"
    }
  ];

  return (
    <div className="grid lg:grid-cols-4 gap-4">
      {summary.map((s, idx) => (
        <Card key={`summary-card-${idx}`} className={cn("flex-row px-6 py-4", idx === 0 && "admin-soft-gradient")}>
          <div className="flex-1 h-full">
            <div className="text-muted-foreground">{s.label}</div>
            {isLoadingSummary
            ? <div className="skeleton h-10! w-10! mt-2" />
            : <p className="mt-2 text-4xl font-bold">{s.value}</p>}
            <p className="text-xs text-muted-foreground">{s.desc}</p>
          </div>
          <IconBlock {...s.icon} isLight className="my-auto" />
        </Card>
      ))}
    </div>
  );
}

export default Summary;