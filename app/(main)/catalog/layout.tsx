import { ReactNode } from "react";

interface CatalogLayoutProps {
  children: ReactNode;
  modal?: ReactNode;
}

export default function CatalogLayout({ children, modal }: CatalogLayoutProps) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}