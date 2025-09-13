import { PedidoImpresionesColumn, PedidoImpresionesColumns } from "./pedido-impresiones-columns";
import { DataTable } from "../ui/data-table";


export default function PedidoImpresiones({ data }: { data: PedidoImpresionesColumn[] }) {
    return (
        <div>
            <h1>Impresiones</h1>
            <DataTable columns={PedidoImpresionesColumns} data={data} search={false} />
        </div>
    )
}