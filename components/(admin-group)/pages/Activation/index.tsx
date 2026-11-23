import ThemeSwitcher from "@/components/core/ThemeSwitcher";
import ActivationExpired from "./Expired.page";
import ActivationInvalid from "./Invalid.page";
import ActivationUsed from "./Used.page";
import ActivationValid from "./Valid.page";
import { T_ActivationStatus, T_TokenValidationResult } from "./actions/actions";

type T_ActivationViewProps = {
  token: string;
  validationResult: T_TokenValidationResult;
}

const ActivationView = ({ token, validationResult }: T_ActivationViewProps) => {
  const renderForm = () => {
    switch (validationResult.status) {
      case "VALID":
        return <ActivationValid token={token} invitationEmail={validationResult.user?.email}/>
      case "ALREADY_USED":
        return <ActivationUsed/>
      case "INVALID":
        return <ActivationInvalid/>
      case "EXPIRED":
        return <ActivationExpired/>
    }
  }

  return (
    <div className="admin-app admin-activate-page relative grid grid-cols-1 w-full h-full p-4 pt-22 place-items-center">
      <ThemeSwitcher className="absolute top-8 right-8"/>
      <Backdrop/>

      {renderForm()}
    </div>
  )
}

const Backdrop = () => {
  return (
    <div className="admin-activate-backdrop" aria-hidden="true">
      <span className="admin-activate-corner admin-activate-corner-tl" />
      <span className="admin-activate-corner admin-activate-corner-br" />
      <span className="admin-activate-mark">Kyou<span className="font-pixel">pix</span></span>
    </div>
  );
}

export default ActivationView;