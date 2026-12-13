import IconBlock from "@/components/core/IconBlock";
import { T_Section } from "@/lib/navigation";
import ComingSoon from "./ComingSoon";

type T_AdminSectionLayout = {
  section: T_Section;
}

const AdminSectionLayout = ({ section }: T_AdminSectionLayout) => {
  const { role, group, description, component, title } = section?? {};
  
  return (
    <div className="flex flex-col w-full md:px-10 gap-4">
      <div>
        <p className="text-sm text-muted-foreground font-bold uppercase">
          {role?.replaceAll("_", " ")} / {group?.label}
        </p>
        <h1 className="text-4xl font-bold text-foreground">{title}</h1>
        <h3 className="text-muted-foreground">{description}</h3>
      </div>
      {/* <div className="flex gap-4 items-center">
        <IconBlock icon={group?.icon?? "LuWallet"} className="admin-gradient" size={28} />
        <div>
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          <h3 className="text-muted-foreground">
            {group?.label} · <span className="capitalize">{role?.toLowerCase()}</span> · {description}
          </h3>
        </div>
      </div> */}

      {component
      ? component
      : <ComingSoon />}
    </div>
  );
}

export default AdminSectionLayout;