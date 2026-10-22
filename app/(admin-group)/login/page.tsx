import LoginView from "@/components/(admin-group)/pages/Login";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign in",
};

const Login = () => {
  return (
    <LoginView />
  );
};

export default Login;