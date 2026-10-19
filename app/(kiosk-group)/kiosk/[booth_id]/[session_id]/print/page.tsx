import PhotoPrintView from "@/components/(kiosk-group)/PhotoPrint.view";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `Photo Print | Kyoupix`,
};

const PhotoPrintPage = () => {
  return (
    <PhotoPrintView />
  );
}

export default PhotoPrintPage;