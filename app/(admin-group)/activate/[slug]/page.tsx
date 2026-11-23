import ActivationView from "@/components/(admin-group)/pages/Activation";
import { validateActivationTokenAction } from "@/components/(admin-group)/pages/Activation/actions/actions";
import { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

export const metadata: Metadata = {
  title: "Account Activation",
  description: "Activate your Kyoupix account.",
};

const ActivationPage = async ({ params }: Props) => {
  const { slug } = await params;
  const validationResult = await validateActivationTokenAction(slug);

  return (
    <ActivationView token={slug} validationResult={validationResult} />
  )
}

export default ActivationPage;