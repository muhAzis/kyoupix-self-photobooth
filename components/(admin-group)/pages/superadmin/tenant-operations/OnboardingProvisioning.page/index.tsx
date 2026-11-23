"use client";

import { Badge } from "@/components/ui/badge";
import AddForm from "./AddForm";
import { Button } from "@/components/ui/button";
import Icon from "@/components/core/Icon";
import { useRouter } from "next/navigation";

const OnboardingProvisioning = () => {
  const router = useRouter();
  
  return (
    <div className="w-full space-y-8">
      <div className="flex gap-4 items-center justify-between">
        <p className="text-muted-foreground">
          <Badge variant="twilight_soft">Workspace</Badge> <span className="ml-2">New tenants appear in All Tenants</span>
        </p>
        <Button variant="outline" size="lg" className="ml-auto" onClick={() => router.push("/admin/tenants")}>
          <Icon icon="LuList" />
          Tenant list
        </Button>
      </div>

      <AddForm/>
    </div>
  );
}

export default OnboardingProvisioning;