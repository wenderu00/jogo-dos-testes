import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { titulo, type Estacao, type Estado, type Tela } from "@/lib/jogo/estado";
import { Acoes, container, Rotulo, Primario, Selo, selos } from "./pecas";

const fim = cn(container, "grid justify-items-center gap-4.5 py-[clamp(32px,6vw,72px)] text-center");

const seguinte: Record<Estacao, { v: Tela; rotulo: string }> = {
  tdd: { v: "bdd", rotulo: "Próxima estação: BDD" },
  bdd: { v: "mut", rotulo: "Próxima estação: Mutação" },
  mut: { v: "fim", rotulo: "Ver o placar final" },
};

/** Fim de uma estação: o selo conquistado e o caminho para a próxima. */
export function FimEstacao({ s, estacao, ir }: { s: Estado; estacao: Estacao; ir: (v: Tela) => void }) {
  const nx = seguinte[estacao];
  return (
    <div className={fim}>
      <Selo estacao={estacao} aceso className="size-42 motion-safe:animate-mw-pop-in" />
      <Rotulo>Selo conquistado</Rotulo>
      <h2 className="font-display text-display-lg font-extrabold text-ink">{selos[estacao].n}</h2>
      <p className="mx-auto max-w-measure text-lead text-ink-soft">
        {s.px[estacao]} XP nesta estação. Total: {s.xp} XP.
      </p>
      <Acoes className="justify-center">
        <Primario onClick={() => ir(nx.v)}>{nx.rotulo}</Primario>
        <Button variant="secondary" onClick={() => ir("mapa")}>
          Voltar ao mapa
        </Button>
      </Acoes>
    </div>
  );
}

const resumo = [
  { t: "TDD", d: "O teste nasce antes do código e cada linha de código existe porque um teste pediu." },
  { t: "BDD", d: "O negócio descreve o comportamento em Dado, Quando e Então, e o cenário vira teste automatizado." },
  { t: "Mutação", d: "Testa os testes. Cobertura de 100% não garante que os testes conferem a regra." },
];

/** Placar final: XP, título, selos e o resumo das três estações. */
export function Placar({ s, ir, jogarDeNovo }: { s: Estado; ir: (v: Tela) => void; jogarDeNovo: () => void }) {
  return (
    <div className={fim}>
      <Rotulo>Fim da linha</Rotulo>
      <div className="font-display text-[clamp(56px,10vw,112px)] leading-none font-extrabold tracking-[-0.04em] text-accent-text">{s.xp} XP</div>
      <h2 className="font-display text-display-lg font-extrabold text-ink">{titulo(s.xp)}</h2>
      <p className="mx-auto max-w-measure text-lead text-ink-soft">Maior sequência de acertos de primeira: {s.best}.</p>
      <ul className="m-0 flex list-none flex-wrap justify-center gap-4 p-0">
        {(Object.keys(selos) as Estacao[]).map((k) => (
          <li key={k} className={cn("grid w-[150px] justify-items-center gap-1.5", !s.done[k] && "opacity-35")}>
            <Selo estacao={k} aceso={s.done[k]} className="size-24" />
            <span className="text-[15px] font-semibold">{selos[k].n}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2 grid w-full grid-cols-1 gap-4 text-left md:grid-cols-3">
        {resumo.map((r) => (
          <Card key={r.t} className="gap-1.5 p-4.5">
            <CardTitle>{r.t}</CardTitle>
            <p className="text-[15px] text-ink-soft">{r.d}</p>
          </Card>
        ))}
      </div>
      <Acoes className="justify-center">
        <Button variant="secondary" onClick={() => ir("mapa")}>
          Voltar ao mapa
        </Button>
        <Primario onClick={jogarDeNovo}>Jogar de novo</Primario>
      </Acoes>
    </div>
  );
}
