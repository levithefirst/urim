"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { allTickets, type Ticket } from "@/lib/store";

export function MyDraws() {
  const [list, setList] = useState<Ticket[]>([]);
  useEffect(() => {
    allTickets().then(setList).catch(() => {});
  }, []);
  if (!list.length) return null;
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-text-2">Draws on this phone</h2>
      <ul className="flex flex-col gap-2">
        {list.map((t) => (
          <li key={t.draw}>
            <Link href={`/d/${t.draw}`} className="flex min-h-12 items-center justify-between rounded-xl border border-border-subtle bg-surface px-4 hover:bg-surface-2">
              <span>Draw #{t.draw}</span>
              <span className="text-sm text-text-2">as {t.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
