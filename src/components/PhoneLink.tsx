import type { ReactNode } from "react";
import { COUNTRY_CODE, formatPhone, intlPhone } from "../data/phone";

type Props = { phone: string; className?: string; icon?: ReactNode };

/** Tap-to-call number with the country code in front, e.g. +880 1730 376269. */
export default function PhoneLink({ phone, className, icon }: Props) {
  return (
    <a className={className} href={`tel:${intlPhone(phone)}`}>
      {icon}
      <span className="phone-number">{COUNTRY_CODE} {formatPhone(phone)}</span>
    </a>
  );
}
