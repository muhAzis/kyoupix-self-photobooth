import SetupScreenView from "@/components/(kiosk-group)/SetupScreen.view";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Self Photobooth | Kyoupix",
};

const Kiosk = () => {
  return <SetupScreenView />;
};

export default Kiosk;