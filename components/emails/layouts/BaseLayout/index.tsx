import {
  Html,
  Head,
  Body,
  Container,
  Heading,
  Hr,
  Text,
  Tailwind,
  Preview,
} from "@react-email/components";

interface T_BaseEmailLayoutProps {
  previewText?: string;
  children: React.ReactNode;
}

const BaseLayout = ({
  previewText,
  children
}: T_BaseEmailLayoutProps) => {
  return (
    <Html>
      {previewText && <Preview>{previewText}</Preview>}
      <Tailwind
        config={{
          theme: {
            extend: {
              fontFamily: {
                pixel: ["'Silkscreen'", "cursive", "sans-serif"],
                sans: ["'Space Grotesk'", "sans-serif"],
              },
            },
          },
        }}
      >
        <Head>
          <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&family=Space+Grotesk:wght@300..700&display=swap');
          `}</style>
        </Head>

        <Body className="bg-[#f6f9fc] font-sans py-10 px-4 text-neutral-800">
          <Container className="bg-white rounded-2xl max-w-135 mx-auto p-8 border border-solid border-[#eaeaea] shadow-sm">
            {/* Header Brand */}
            <Heading className="text-2xl font-black tracking-tight text-neutral-900 m-0 mb-6">
              Kyou<span className="font-pixel! text-[#5254d2]">pix</span>
            </Heading>

            {/* Isi Konten Spesifik Email */}
            {children}

            {/* Footer Konsisten */}
            <Hr className="border-[#eaeaea] my-6" />
            <Text className="text-[11px] text-neutral-400 text-center m-0">
              © {new Date().getFullYear()} Kyoupix Photobooth System. Hak Cipta Dilindungi.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

export default BaseLayout