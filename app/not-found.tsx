import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NaoEncontrada() {
  return (
    <main className="mx-auto flex w-full max-w-content flex-1 flex-col items-start gap-6 px-4 py-20 sm:px-6">
      <p className="font-mono text-mono-sm text-ink-muted">{"// 404"}</p>
      <h1 className="font-display text-display-lg font-extrabold text-ink">
        Esta página <span className="text-accent-text">não existe</span>
      </h1>
      <p className="max-w-measure text-lead text-ink-soft">O jogo inteiro fica na página inicial.</p>
      <Button asChild>
        <Link href="/">Ir para o jogo</Link>
      </Button>
    </main>
  );
}
