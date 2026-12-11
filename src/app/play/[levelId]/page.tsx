import { notFound } from "next/navigation";
import { LEVELS, getLevel } from "@/data/levels";
import { GameRunner } from "@/components/game/GameRunner";

// Every level is pre-rendered at build time (static export).
export const dynamicParams = false;
export const generateStaticParams = () => LEVELS.map((l) => ({ levelId: l.id }));

export default async function PlayPage({ params }: { params: Promise<{ levelId: string }> }) {
  const { levelId } = await params;
  if (!getLevel(levelId)) notFound();
  return <GameRunner levelId={levelId} />;
}
