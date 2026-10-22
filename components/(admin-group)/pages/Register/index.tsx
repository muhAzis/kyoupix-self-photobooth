import { Card } from "@/components/ui/card";
import PageTemplate from "../Login/PageTemplate";
import RegisterForm from "./Form";
import Link from "next/link";
import Icon from "@/components/core/Icon";
import { Button } from "@/components/ui/button";

const RegisterView = () => {
  return (
    <PageTemplate>
      {/* <p className="font-pixel text-4xl">KYOU<span className="text-twilight-500">PIX</span></p>
      <p className="text-muted-foreground">Booth owner console</p> */}
      <Card className="w-full max-w-md my-6 p-8 gap-0 text-left">
        <RegisterForm/>
      </Card>
      <p className="text-muted-foreground">Already have an account? <Link href="/login" className="text-twilight-500 ">Sign in</Link></p>
    </PageTemplate>
  );
}

export default RegisterView;