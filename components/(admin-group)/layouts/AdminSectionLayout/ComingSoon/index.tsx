import Icon from "@/components/core/Icon";
import { Card } from "@/components/ui/card";

const ComingSoon = () => {
  return (
    <Card className="admin-soft-gradient grid w-full p-4 py-30 place-items-center">
      <div className="flex flex-col gap-4 items-center">
        <Icon icon="LuConstruction" size={50} className="text-primary" />
        <div className="flex flex-col text-center">
          <p className="font-bold text-xl">Coming Soon</p>
          <p className="text-muted-foreground">We're working on it! This page will be available soon.</p>
        </div>
      </div>
    </Card>
  );
}

export default ComingSoon;