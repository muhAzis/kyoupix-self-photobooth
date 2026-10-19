"use client";

import Icon, { T_IconList } from "@/components/core/Icon";
import { Button, T_Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import LayoutSelection from "./LayoutSelection.step";
import Payment from "./Payment.step";
import { usePhotoSessionStore } from "@/stores/photoSession.store";
import { cn } from "cn";
import Photoshoot from "./Photoshoot.step";
import Editing from "./Editing.step";

type T_Step = {
  title: string;
  desc: string;
  step: number;
  step_status_desc: string;
  backButton?: T_Button;
  nextButton?: T_Button;
}

const PhotoSessionView = () => {
  const { currentStepIndex } = usePhotoSessionStore();
  
  return (
    <div className="w-full h-full overflow-hidden">
      {currentStepIndex === 0 && <LayoutSelection />}
      {currentStepIndex === 1 && <Payment />}
      {currentStepIndex === 2 && <Photoshoot />}
      {currentStepIndex === 3 && <Editing />}
    </div>
  );
}

export default PhotoSessionView;