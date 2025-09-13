"use client";

import { DataTable } from "../ui/data-table";
import PageHeader from "../ui/header";
import { TipoColorColumn, tipoColorColumns } from "./tipo-color-columns";
import TipoColorForm from "./tipo-color-form";

export default function TipoColorClient({ tiposColor }: { tiposColor: TipoColorColumn[] }) {
  return (
    <div className="space-y-6">
      <PageHeader title="Tipos de Impresión" description="Gestiona los tipos de impresión (Color/B&N) y configura si son doble faz" />
      <TipoColorForm isLoading={false} />
      <DataTable columns={tipoColorColumns} data={tiposColor || []} />
    </div>
  );
}
