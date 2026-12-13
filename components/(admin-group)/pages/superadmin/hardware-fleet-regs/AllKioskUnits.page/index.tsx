import DataTable from "./DataTable";
import Summary from "./Summary";

const AllKioskUnits = () => {
  return (
    <div className="w-full space-y-8">
      <Summary />
      <DataTable />
    </div>
  );
}

export default AllKioskUnits;