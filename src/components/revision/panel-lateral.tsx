"use client";

import { Tabs } from "@base-ui/react/tabs";
import type { ReactNode } from "react";

export type PestanaPanel = "documento" | "alertas";

const TAB =
  "presionable relative inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium text-texto-3 outline-none hover:text-texto data-[active]:bg-superficie data-[active]:text-texto data-[active]:shadow-[0_0_0_1px_var(--borde),0_1px_2px_rgba(10,15,28,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-enlace";

/** Panel derecho con las pestañas Documento y Alertas. */
export function PanelLateral({
  pestana,
  onPestana,
  nAlertas,
  hayAltas,
  documento,
  alertas,
}: {
  pestana: PestanaPanel;
  onPestana: (p: PestanaPanel) => void;
  nAlertas: number;
  hayAltas: boolean;
  documento: ReactNode;
  alertas: ReactNode;
}) {
  return (
    <Tabs.Root value={pestana} onValueChange={(v) => onPestana(v as PestanaPanel)} className="flex h-full min-h-0 flex-col">
      <Tabs.List aria-label="Panel de apoyo" className="flex gap-1 p-4 pb-3">
        <Tabs.Tab value="documento" className={TAB}>
          Documento
        </Tabs.Tab>
        <Tabs.Tab value="alertas" className={TAB}>
          Alertas
          <span
            className={`rounded-full px-1.5 text-xs tabular-nums ${
              hayAltas ? "bg-error-suave text-error" : "bg-hundido text-texto-2"
            }`}
          >
            {nAlertas}
          </span>
        </Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="documento" className="min-h-0 flex-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-enlace">
        {documento}
      </Tabs.Panel>
      <Tabs.Panel value="alertas" className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-enlace">
        {alertas}
      </Tabs.Panel>
    </Tabs.Root>
  );
}
