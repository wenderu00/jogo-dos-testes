import { Badge } from "@/components/ui/badge";
import { CodeComment } from "@/components/ui/code-comment";
import { DotGrid } from "@/components/ui/dot-grid";
import { cn } from "@/lib/utils";
import type { Estacao, Estado, Tela } from "@/lib/jogo/estado";
import { Acoes, container, Destaque, Dica, Onibus, Primario } from "./pecas";

const paradas: { v: Estacao | "fim"; n: string; d: string }[] = [
  { v: "tdd", n: "TDD", d: "Teste antes do código, no ciclo vermelho, verde e refatorar." },
  { v: "bdd", n: "BDD", d: "O negócio descreve o comportamento em Dado, Quando e Então." },
  { v: "mut", n: "Mutação", d: "Solte mutantes no código e veja se os testes seguram." },
  { v: "fim", n: "Fim da linha", d: "Placar, selos e o que levar para o dia a dia." },
];

const comoJogar = [
  { t: "A regra do jogo", d: "65 anos ou mais não paga, estudante paga meia, os demais pagam a tarifa cheia de R$ 4,50." },
  { t: "Como jogar", d: "Leia a pergunta em voz alta, deixe a plateia escolher e clique. Errar não elimina: a explicação aparece e você tenta de novo." },
  { t: "As ferramentas", d: "Vitest no TDD, Cucumber ou playwright-bdd no BDD e Stryker na mutação, as mesmas da demonstração." },
];

export function Mapa({ s, ir }: { s: Estado; ir: (v: Tela) => void }) {
  const proxima: Estacao | "fim" = !s.done.tdd ? "tdd" : !s.done.bdd ? "bdd" : !s.done.mut ? "mut" : "fim";
  const comecou = s.xp > 0 || s.done.tdd;

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line">
        <DotGrid />
        <div className={cn(container, "grid gap-7 py-[clamp(32px,6vw,72px)]")}>
          <CodeComment className="text-mono-sm">workshop de testes automatizados</CodeComment>
          <h1 className="font-display text-display-xl font-extrabold text-ink">
            Testes que <Destaque>pegam bug</Destaque>
          </h1>
          <p className="max-w-measure text-lead text-ink-soft">
            Três estações e uma regra de tarifa de ônibus. Escreva o teste antes do código, traduza o negócio em cenários e solte mutantes para ver se os testes
            seguram.
          </p>

          <ol
            aria-label="Estações"
            className={cn(
              "relative m-0 mt-3 grid list-none grid-cols-1 gap-2.5 p-0 md:grid-cols-4 md:gap-4",
              // A linha do ônibus: vertical no celular, horizontal a partir do md.
              "before:absolute before:top-5 before:bottom-10 before:left-[31px] before:w-1.5 before:rounded-full before:bg-line-strong before:content-['']",
              "md:before:top-[66px] md:before:right-[12%] md:before:bottom-auto md:before:left-[12%] md:before:h-1.5 md:before:w-auto",
            )}
          >
            {paradas.map((p) => {
              const feita = p.v === "fim" ? s.done.mut : s.done[p.v];
              const aqui = p.v === proxima;
              return (
                <li key={p.v} className="contents">
                  <button
                    type="button"
                    onClick={() => ir(p.v)}
                    aria-current={aqui ? "step" : undefined}
                    className="group relative grid cursor-pointer grid-cols-[64px_minmax(0,1fr)] content-start items-start gap-2 border-0 bg-transparent p-0 text-left focus-visible:outline-none md:grid-cols-1 md:justify-items-center md:pb-4.5"
                  >
                    <span className="hidden h-11 items-end md:flex">{aqui && <Onibus />}</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "relative z-base mt-5 ml-3.5 size-[34px] rounded-full border-4 bg-ground md:m-0",
                        feita ? "border-accent-edge bg-accent" : aqui ? "border-accent-line" : "border-line-strong",
                      )}
                    />
                    <span className="grid w-full gap-1.5 rounded-card border border-line bg-surface p-4.5 transition-colors duration-base group-hover:border-accent-line group-focus-visible:border-accent-line group-focus-visible:outline-3 group-focus-visible:outline-offset-3 group-focus-visible:outline-focus">
                      <span className="block font-display text-display-sm font-extrabold text-ink md:text-[clamp(22px,2.6vw,30px)] md:leading-tight">{p.n}</span>
                      <span className="block text-[15px] text-ink-soft">{p.d}</span>
                      {p.v !== "fim" &&
                        (feita ? (
                          <Badge tone="success">concluída · {s.px[p.v]} XP</Badge>
                        ) : aqui ? (
                          <Badge tone="accent">próxima</Badge>
                        ) : (
                          <Badge appearance="outline">a seguir</Badge>
                        ))}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <Acoes>
            <Primario onClick={() => ir(proxima)}>{comecou ? "Continuar" : "Começar pela estação 1"}</Primario>
            <Dica>Cada acerto de primeira vale 100 XP. Três seguidos valem mais 50.</Dica>
          </Acoes>
        </div>
      </section>

      <section className="py-[clamp(28px,4vw,56px)]">
        <div className={cn(container, "grid grid-cols-1 gap-6 md:grid-cols-3")}>
          {comoJogar.map((c) => (
            <div key={c.t}>
              <h2 className="mb-1.5 font-display text-display-sm font-extrabold text-ink">{c.t}</h2>
              <p className="text-ink-soft">{c.d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
