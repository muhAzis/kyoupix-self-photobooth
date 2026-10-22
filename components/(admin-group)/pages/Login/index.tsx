import { Card } from "@/components/ui/card";
import LoginForm from "./Form";
import Link from "next/link";
import PageTemplate from "./PageTemplate";

const LoginView = () => {
  return (
    <PageTemplate>
      {/* <p className="font-pixel text-4xl">KYOU<span className="text-twilight-500">PIX</span></p>
      <p className="text-muted-foreground">Booth owner console</p> */}
      <Card className="w-full max-w-md my-6 p-8 gap-0 text-left">
        <p className="text-2xl font-bold">Welcome back</p>
        <p className="mb-4 text-muted-foreground">Sign in to manage your booths.</p>
        <LoginForm/>
      </Card>
      <p className="text-muted-foreground">Don't have an account? <Link href="/register" className="text-twilight-500 ">Register now!</Link></p>
    </PageTemplate>
  );
}

export default LoginView;