"use client";

import TableData, { T_FetcherParams } from "@/components/core/TableData";
import { getAllKiosksAction } from "../../actions/all-kiosk-units";
import { _lazy } from "zod/v4/core";
import Icon from "@/components/core/Icon";
import { Badge } from "@/components/ui/badge";
import Copyable from "@/components/core/Copyable";
import dayjs from "@/lib/dayjs";
import { cn } from "cn";
import { useRouter } from "next/navigation";
import { useTenantsDropdown } from "../../actions/hooks/useAllKioskUnits";

const DataTable = () => {
  const router = useRouter();
  const { data: tenants } = useTenantsDropdown();

  const handleGetKiosks = async (params: T_FetcherParams) => {
    const res = await getAllKiosksAction(params);
    
    console.log({res});
    
    if (!res.success || !res.data) {
      return { data: [], totalData: 0, totalPages: 1 };
    }

    const data = res.data.kiosks;
    const dataRender = data.map((d) => ({
      // ...d,
      "Kiosk & Location": (
        <div>
          <p>{d.name}</p>
          <div className="flex gap-1 text-muted-foreground items-center">
            <Icon icon="MapPin" />
            <p>{d.location}</p>
          </div>
        </div>
      ),
      tenant: (
        <div>
          <p>{d.tenant.businessName}</p>
          <p className="text-xs text-muted-foreground">{d.tenant.email}</p>
        </div>
      ),
      license: d.licenseType === "PRO"
        ? <Badge
            variant="admin_primary"
            className="admin-gradient font-bold capitalize text-xs"
          >
            PRO
          </Badge>
        : <Badge
            variant="admin_primary"
            className="admin-soft-gradient font-bold capitalize text-xs"
          >
            LITE
          </Badge>,
      "Pairing & Hardware": d.isPaired
        ? <div>
            <Badge variant="admin_primary">
              <Icon icon="Check" />
              Paired
            </Badge>
            <p className="text-xs">{d.pairedDeviceInfo}</p>
            <p className="text-xs text-muted-foreground">Since {dayjs(d.pairedAt).format("dd MMM YYYY, hh:mm")}</p>
          </div>
        : <div>
            <div className="flex gap-1 items-center">
              <Badge variant="admin_primary">
                {d.pairCode}
              </Badge>
              <Copyable data={d.pairCode ?? ""} asButton />
            </div>
            <p className="text-xs text-muted-foreground">Expires in {dayjs(d.pairCodeExpiry).toNow(true)}</p>
          </div>,
      "Status & Last Ping": (
        <div>
          <Badge
            variant="admin_primary"
            color={
              d.status === "ONLINE"
              ? "teal"
              : d.status === "OFFLINE"
                ? "scarlet"
                : d.status === "MAINTENANCE"
                  ? "almond"
                  : "twilight"
            }
          >
            {d.status}
          </Badge>
          <p className="text-xs text-muted-foreground">
            {d.status !== "UNPAIRED"
              ? `Last ping ${dayjs(d.lastPingAt).fromNow()}`
              : "No ping yet"
            }
          </p>
        </div>
      ),
      session: d.sessionSequence,
      action: (
        <></>
      )
    }));

    return {
      data: dataRender,
      totalData: res.data.pagination.totalItems,
      totalPages: res.data.pagination.totalPages,
    };
  }
  
  return (
    <TableData
      name="all-kiosks"
      // title="Registered booths"
      defaultLabels={[
        "Kiosk & Location",
        "tenant",
        "license",
        "Pairing & Hardware",
        "Status & Last Ping",
        "sessions",
        "action"
      ]}
      fetcher={handleGetKiosks}
      filters={[
        {
          type: "search",
          name: "search",
          placeholder: "Search booth name, location, pair code, or tenant...",
          // defaultValue: "rtes"
          className: "flex-1"
        },
        {
          type: "select",
          name: "status",
          placeholder: "Select status",
          options: [
            { label: "All status", value: null },
            { label: "Online", value: "ONLINE" },
            { label: "Offline", value: "OFLINE" },
            { label: "Maintenance", value: "MAINTENANCE" },
            { label: "Unpaired", value: "UNPAIRED" },
          ],
          // defaultValue: "active"
        },
        {
          type: "select",
          name: "license",
          placeholder: "Select license",
          options: [
            { label: "All license", value: null },
            { label: "Lite", value: "LITE" },
            { label: "Pro", value: "PRO" },
          ],
          // defaultValue: "active"
        },
        {
          type: "select",
          name: "tenant",
          placeholder: "Select tenant",
          options: [
            { label: "All tenants", value: null },
            ...(tenants?.map((t) => ({
              label: t.businessName ?? t.name,
              value: t.id
            })) ?? [])
          ],
          // defaultValue: "active"
        },
      ]}
      actionButtons={[
        {
          variant: "admin_special",
          children: (
            <>
              <Icon icon="LuPlus" />
              Add Kiosk
            </>
          ),
          onClick: () => router.push('/admin/onboarding')
        }
      ]}
      // numbering={false}
    />
  );
}

export default DataTable;