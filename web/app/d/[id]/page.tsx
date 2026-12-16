import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Draw } from "@/components/Draw";
import { Header } from "@/components/ui";
import { drawState } from "@/lib/chain";
import { publicConfig } from "@/lib/config";

type Props = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

// Link previews (WhatsApp, iMessage, Slack) read these tags.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = Number((await params).id);
  const st = await drawState(id).catch(() => null);
  if (!st) return { title: "Urim draw" };
  const title = `Urim: Gift exchange for ${st.title}`;
  const description = `${st.people.length} joined. The organiser can't peek.${st.budget ? ` Budget ${st.budget}.` : ""}${st.date ? ` Exchange ${st.date}.` : ""}`;
  return {
    title,
    description,
    openGraph: { title, description, type: "website", url: `/d/${id}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function DrawPage({ params }: Props) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) notFound();
  return (
    <>
      <Header />
      <Draw id={id} config={publicConfig()} />
    </>
  );
}
