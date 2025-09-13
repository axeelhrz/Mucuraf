"use client";

import { DataTable } from "../ui/data-table";
import PageHeader from "../ui/header";
import { TipoCarillasColumn, tipoCarillasColumns } from "./tipo-carillas-columns";
import TipoCarillasForm from "./tipo-carillas-form";

export default function TipoCarillasClient({ tiposCarillas }: { tiposCarillas: TipoCarillasColumn[] }) {
  return (
    <div className="space-y-6">
      <PageHeader title="Cantidad de Carillas por Hoja" description="Gestiona la cantidad de carillas que van por hoja" />
      <TipoCarillasForm isLoading={false} />
      <DataTable columns={tipoCarillasColumns} data={tiposCarillas || []} />
    </div>
  );
}
