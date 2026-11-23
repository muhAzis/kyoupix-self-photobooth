import { Resend, CreateEmailOptions, CreateEmailRequestOptions } from "resend";

type DistributiveOmit<T, K extends keyof any> = T extends any ? Omit<T, K> : never;

export type T_SendEmailParams = DistributiveOmit<CreateEmailOptions, "from"> & {
  from?: string;
};

export const resend = new Resend(process.env.RESEND_API_KEY);

export const sendEmail = async (
  { from = "Kyoupix <no-reply@kyoume.my.id>", ...props }: T_SendEmailParams,
  requestOptions?: CreateEmailRequestOptions
) =>
  await resend.emails.send(
    {
      from,
      ...props,
    } as CreateEmailOptions,
    requestOptions
  );