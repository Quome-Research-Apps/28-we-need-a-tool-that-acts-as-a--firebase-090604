import type { SVGProps } from "react";

export function LegaliaVaultIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.37 2.63 14 7l-1.5-1.5" />
      <path d="m21.15 5.46-1.87-1.87" />
      <path d="M9 14h6" />
      <path d="M9 17h3" />
    </svg>
  );
}
