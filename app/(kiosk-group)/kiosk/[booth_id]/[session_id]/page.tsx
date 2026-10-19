import PhotoSessionView from "@/components/(kiosk-group)/PhotoSession.view";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `Photo Session | Kyoupix`,
};

const PhotoSessionPage = () => {
  return (
    <PhotoSessionView />
  );
}

export default PhotoSessionPage;