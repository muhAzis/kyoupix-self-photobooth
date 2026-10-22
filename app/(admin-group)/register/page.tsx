import RegisterView from "@/components/(admin-group)/pages/Register";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register",
};

const Login = () => {
  return (
    <RegisterView />
  );
};

export default Login;