import { Fragment } from "react";
import { cn } from "@/lib/utils";
import { cenarios, opcoesBdd, palavrasChave } from "@/lib/jogo/dados";
import type { Estado } from "@/lib/jogo/estado";
import { Acoes, CabecalhoEstacao, Codigo, Contagem, container, Destaque, Dica, Etapas, grade, Opcoes, Painel, Pergunta, Primario, Regra, RetornoEscolha } from "./pecas";

const passos = `Given('um passageiro que completa {int} anos hoje', (idade) => {
  passageiro = { idade };
});

When('ele consulta o valor da passagem', async () => {
  await tela.consultar(passageiro);
});

Then('o valor exibido é R$ {word}', async (valor) => {
  expect(await tela.valor()).toBe('R$ ' + valor);
});`;

function Kw({ children }: { children: string }) {
  return <span className="font-semibold text-accent-text">{children}</span>;
}

/** O arquivo .feature montado até aqui, com a linha da vez marcada. */
function Feature({ s }: { s: Estado }) {
  const b = s.bdd;
  const ate = Math.min(b.c, cenarios.length - 1);
  const prontos = Math.min(b.c + (b.c < 3 && b.s === 2 && b.picked != null ? 1 : 0), 3);
  return (
    <Painel arquivo="tarifa.feature" extra={<Contagem>{prontos} de 3 cenários</Contagem>}>
      <Codigo className="px-4 py-3.5 whitespace-pre-wrap [overflow-wrap:anywhere]">
        <Kw>Funcionalidade:</Kw> Tarifa da passagem{"\n"}
        {cenarios.slice(0, ate + 1).map((cen, c) => {
          const n = c < b.c ? 3 : b.s + (b.picked != null ? 1 : 0);
          return (
            <Fragment key={c}>
              {"\n  "}
              <Kw>Cenário:</Kw> <span className="text-ink-soft">{cen.t}</span>
              {"\n"}
              {palavrasChave.map((kw, linha) =>
                linha < n ? (
                  <Fragment key={kw}>
                    {"    "}
                    <Kw>{kw}</Kw> {cen.slots[linha][0]}
                    {"\n"}
                  </Fragment>
                ) : c === b.c && linha === b.s ? (
                  <span key={kw} className="bg-accent-soft">
                    {"    "}
                    <Kw>{kw}</Kw> ...{"\n"}
                  </span>
                ) : null,
              )}
            </Fragment>
          );
        })}
      </Codigo>
    </Painel>
  );
}

export function Bdd({
  s,
  sacode,
  escolher,
  avancar,
  concluir,
}: {
  s: Estado;
  sacode: number | null;
  escolher: (i: number) => void;
  avancar: () => void;
  concluir: () => void;
}) {
  const b = s.bdd;
  const total = cenarios.length * 3;
  const feitas = Math.min(b.c * 3 + b.s + (b.picked != null ? 1 : 0), total);
  const cabecalho = (
    <CabecalhoEstacao
      n={2}
      titulo={
        <>
          BDD: o negócio escreve o <Destaque>cenário</Destaque>
        </>
      }
      lead="Cada cenário descreve um comportamento em linguagem que todo mundo entende. Depois, cada linha vira um passo automatizado."
      progresso={(feitas / total) * 100}
    />
  );

  if (b.c >= cenarios.length) {
    return (
      <div className={cn(container, "py-[clamp(24px,4vw,48px)]")}>
        {cabecalho}
        <div className={grade}>
          <div className="grid gap-3.5">
            <Pergunta>Os três cenários estão prontos. E agora viram teste.</Pergunta>
            <p>
              Ferramentas como Cucumber ou playwright-bdd ligam cada linha do cenário a um passo de código. O negócio lê o arquivo .feature, o time de
              desenvolvimento mantém os passos.
            </p>
            <Painel arquivo="passos.js · ilustrativo">
              <Codigo className="px-4 py-3.5">{passos}</Codigo>
            </Painel>
            <Dica>Guarde o terceiro cenário: ele volta na próxima estação.</Dica>
            <Acoes>
              <Primario onClick={concluir}>Concluir a estação</Primario>
            </Acoes>
          </div>
          <Feature s={s} />
        </div>
      </div>
    );
  }

  const opcoes = opcoesBdd(b.c, b.s);
  const ultimaLinha = b.s === 2;
  return (
    <div className={cn(container, "py-[clamp(24px,4vw,48px)]")}>
      {cabecalho}
      <div className={grade}>
        <div className="grid gap-3.5">
          <Regra rotulo={`Cenário ${b.c + 1} de 3`}>{cenarios[b.c].t}</Regra>
          <Etapas itens={palavrasChave.map((k, i) => ({ nome: k, cor: i === b.s ? ("refactor" as const) : undefined }))} />
          <Pergunta>Qual é o melhor {palavrasChave[b.s]}?</Pergunta>
          <Opcoes opcoes={opcoes} escolha={b} sacode={sacode} onEscolher={escolher} />
          <RetornoEscolha opcoes={opcoes} escolha={b} />
          {b.picked != null && (
            <Acoes>
              <Primario onClick={avancar}>{ultimaLinha ? (b.c === cenarios.length - 1 ? "Ver como vira teste" : "Próximo cenário") : "Avançar"}</Primario>
            </Acoes>
          )}
        </div>
        <Feature s={s} />
      </div>
    </div>
  );
}
