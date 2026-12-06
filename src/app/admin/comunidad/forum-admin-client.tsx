"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { dismissForumReport } from "@/lib/actions/forum";

/** Descartar un reporte sin bajar nada. */
export function DismissReportButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await dismissForumReport(id);
          if (!res.ok) return alert(res.error);
          router.refresh();
        })
      }
      className="text-muted-foreground hover:text-foreground text-xs font-medium"
    >
      Está bien, descartar
    </button>
  );
}
