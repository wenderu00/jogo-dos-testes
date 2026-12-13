import { cn } from "@/lib/utils";
import { cenaInicial, cenasTdd, fontes, passosTdd, rodarTestes, testesTdd, type Ciclo } from "@/lib/jogo/dados";
import type { Estado } from "@/lib/jogo/estado";
import {
  Acoes,
  CabecalhoEstacao,
  Codigo,
  Contagem,
  container,
  Destaque,
  Etapas,
  Execucao,
  grade,
  Opcoes,
  Painel,
  Pergunta,
  Primario,
  Regra,
  RetornoEscolha,
  Vazio,
} from "./pecas";

const nomes: Record<Exclude<Ciclo, "start">, string> = { red: "Vermelho", green: "Verde", refactor: "Refatorar" };

export function Tdd({ s, sacode, escolher, avancar }: { s: Estado; sacode: number | null; escolher: (i: number) => void; avancar: () => void }) {
  const st = s.tdd;
  const passo = passosTdd[st.i];
  const respondida = st.picked != null;
  const cena = respondida ? cenasTdd[st.i] : st.i ? cenasTdd[st.i - 1] : cenaInicial;
  const resultados = rodarTestes(cena);
  const falhas = resultados.filter((r) => !r.ok).length;
  const feitas = st.i + (respondida ? 1 : 0);
  const ultima = st.i === passosTdd.length - 1;

  return (
    <div className={cn(container, "py-[clamp(24px,4vw,48px)]")}>
      <CabecalhoEstacao
        n={1}
        titulo={
          <>
            TDD: o teste vem <Destaque>primeiro</Destaque>
          </>
        }
        lead="Escreva um teste que falha, faça passar com o mínimo de código e só então melhore o código."
        progresso={(feitas / passosTdd.length) * 100}
      />
      <div className={grade}>
        <div className="grid gap-3.5">
          <Regra rotulo={`Regra ${passo.ri + 1} de 3`}>{passo.rule}</Regra>
          <Etapas
            antes={passo.cy === "start" ? "Antes de tudo" : undefined}
            itens={(["red", "green", "refactor"] as const).map((c) => ({ nome: nomes[c], cor: passo.cy === c ? c : undefined }))}
          />
          <Pergunta>{passo.q}</Pergunta>
          <Opcoes opcoes={passo.o} escolha={st} sacode={sacode} onEscolher={escolher} />
          <RetornoEscolha opcoes={passo.o} escolha={st} />
          {respondida && (
            <Acoes>
              <Primario onClick={avancar}>{ultima ? "Concluir a estação" : "Avançar"}</Primario>
            </Acoes>
          )}
        </div>
        <div className="grid gap-3.5">
          <Painel arquivo="tarifa.test.js" extra={<Contagem>{cena.tests.length + " " + (cena.tests.length === 1 ? "teste" : "testes")}</Contagem>}>
            {cena.tests.length ? (
              <Codigo className="px-4 py-3.5">{cena.tests.map((k) => testesTdd[k].code).join("\n\n")}</Codigo>
            ) : (
              <Vazio>{"// nenhum teste escrito"}</Vazio>
            )}
          </Painel>
          <Painel arquivo="tarifa.js">
            <Codigo className="px-4 py-3.5">{fontes[cena.src].code}</Codigo>
          </Painel>
          <Painel arquivo="vitest run">
            {resultados.length ? (
              <>
                <Execucao itens={resultados} />
                <div
                  className={cn(
                    "border-t border-line px-4 py-3 font-mono text-[15px] font-semibold",
                    falhas ? "bg-danger-soft text-danger-text" : "bg-success-soft text-success-text",
                  )}
                >
                  {falhas ? `Vermelho: ${falhas} falhando` : `Verde: ${resultados.length} passando`}
                </div>
              </>
            ) : (
              <Vazio>{"// nada para rodar ainda"}</Vazio>
            )}
          </Painel>
        </div>
      </div>
    </div>
  );
}
