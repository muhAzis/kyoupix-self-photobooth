import AttractScreenView from "@/components/(kiosk-group)/AttractScreen.view";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `Booth | Kyoupix`,
};

const AttractScreen = async ({ params }: { params: { booth_id: string } }) => {
  // const { booth_id } = await params;

  // return <div>AttractScreen {booth_id}</div>;
  return <AttractScreenView />
};

export default AttractScreen;