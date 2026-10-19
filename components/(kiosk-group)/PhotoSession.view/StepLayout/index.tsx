import { usePhotoSessionStore } from "@/stores/photoSession.store";

type T_StepLayout = {
  addt_content?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const StepLayout = ({ addt_content, children, footer }: T_StepLayout) => {
  const { steps, currentStepIndex } = usePhotoSessionStore();
  const currentStep = steps[currentStepIndex];

  return (
    <div className="flex flex-col w-full h-full overflow-hidden">
      <div className="flex p-4 lg:p-10 2xl:px-20 pb-4! gap-4 items-end justify-between">
        <div>
          <p className="uppercase font-pixel text-twilight-500">step {currentStep?.step} of {steps.length}</p>
          <h1 className="text-4xl font-bold">{currentStep?.title}</h1>
          <p className="text-muted-foreground">{currentStep?.desc}</p>
        </div>

        <div className="flex gap-2 items-center">
          {addt_content}
        </div>
      </div>
      <div className="flex-1 p-4 lg:px-10 2xl:px-20 overflow-y-auto scrollbar-none">
        {children}
      </div>
      <div className="flex gap-4 p-10 px-20 bg-card border items-center justify-between">
        {footer}
      </div>
    </div>
  );
}

export default StepLayout;