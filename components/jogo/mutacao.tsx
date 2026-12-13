import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { candidatos, fontes, mata, mutantes, opcoesCandidatos, suite } from "@/lib/jogo/dados";
import type { EtapaMut, Estado } from "@/lib/jogo/estado";
import {
  Acoes,
  BotaoOpcao,
  CabecalhoEstacao,
  Codigo,
  Contagem,
  container,
  Destaque,
  Dica,
  Execucao,
  grade,
  Opcoes,
  Painel,
  Pergunta,
  Primario,
  Retorno,
  RetornoEscolha,
} from "./pecas";

const progressoPorEtapa: Record<EtapaMut, number> = { guess: 0, guessed: 15, running: 30, ran: 45, fixing: 55, fixed: 75, rerunning: 85, clean: 100 };
const palpites = ["Nenhum. A cobertura é 100%", "Um", "Quatro"];

export type AcoesMut = {
  palpite: (i: number) => void;
  soltar: () => void;
  cacar: () => void;
  escolher: (i: number) => void;
  adicionar: () => void;
  rodarDeNovo: () => void;
  concluir: () => void;
};

export function Mutacao({ s, sacode, glitch, acoes }: { s: Estado; sacode: number | null; glitch: boolean; acoes: AcoesMut }) {
  const m = s.mut;
  const comNovo = m.stage === "fixed" || m.stage === "rerunning" || m.stage === "clean";
  const testes = comNovo ? suite.concat([candidatos[1]]) : suite;
  const rodou = m.stage !== "guess" && m.stage !== "guessed";
  const resultados = mutantes.map((x, i) => (i < m.shown ? (mata(x, testes) ? "dead" : "alive") : "wait"));
  const mortos = resultados.filter((r) => r === "dead").length;
  const conferidos = resultados.filter((r) => r !== "wait").length;
  const pontuacao = conferidos ? (mortos / mutantes.length) * 100 : 0;

  let esquerda: ReactNode = null;
  if (m.stage === "guess" || m.stage === "guessed") {
    esquerda = (
      <>
        <Pergunta>O Stryker vai criar 8 mutantes do tarifa.js. Quantos sobrevivem aos 3 testes?</Pergunta>
        <div className="grid gap-2.5">
          {palpites.map((t, i) => (
            <BotaoOpcao key={t} n={i} data-palpite={i} estado={m.guess === i ? "ok" : undefined} disabled={m.guess != null} onClick={() => acoes.palpite(i)}>
              <span>{t}</span>
            </BotaoOpcao>
          ))}
        </div>
        {m.guess != null ? (
          <>
            <Dica>Palpite registrado. A resposta aparece quando os mutantes rodarem.</Dica>
            <Acoes>
              <Primario onClick={acoes.soltar}>Soltar os mutantes</Primario>
            </Acoes>
          </>
        ) : (
          <Dica>Deixe a plateia votar antes de clicar.</Dica>
        )}
      </>
    );
  } else if (m.stage === "running" || m.stage === "rerunning") {
    esquerda = (
      <>
        <Pergunta>Rodando os testes contra cada mutante...</Pergunta>
        <Dica>Se algum teste falha, o mutante morre. Se todos passam, ele sobrevive.</Dica>
      </>
    );
  } else if (m.stage === "ran") {
    const acertou = m.guess === 1;
    esquerda = (
      <>
        <Retorno certo={acertou} titulo={acertou ? "Palpite certo" : "Sobreviveu um"}>
          {acertou ? "Um mutante escapou mesmo com 100% de cobertura." : "Cobertura diz que a linha rodou, não que o teste conferiu o resultado."}
        </Retorno>
        <p>
          O mutante M1 troca <code className="font-mono">&gt;=</code> por <code className="font-mono">&gt;</code>. Lembra do teste da estação 1? Ele usou 70 anos.
          Ninguém testou 65 exatos.
        </p>
        <Acoes>
          <Primario onClick={acoes.cacar}>Caçar o sobrevivente</Primario>
        </Acoes>
      </>
    );
  } else if (m.stage === "fixing") {
    const opcoes = opcoesCandidatos();
    esquerda = (
      <>
        <Pergunta>Qual teste novo mata o mutante M1?</Pergunta>
        <Opcoes opcoes={opcoes} escolha={m} sacode={sacode} onEscolher={acoes.escolher} />
        <RetornoEscolha opcoes={opcoes} escolha={m} />
        {m.picked != null && (
          <>
            <Dica>O negócio já tinha pedido esse caso no cenário &quot;Quem completa 65 anos hoje já não paga&quot;.</Dica>
            <Acoes>
              <Primario onClick={acoes.adicionar}>Adicionar o teste</Primario>
            </Acoes>
          </>
        )}
      </>
    );
  } else if (m.stage === "fixed") {
    esquerda = (
      <>
        <Pergunta>Teste novo na suíte. Rode o Stryker de novo.</Pergunta>
        <Acoes>
          <Primario onClick={acoes.rodarDeNovo}>Rodar o Stryker de novo</Primario>
        </Acoes>
      </>
    );
  } else if (m.stage === "clean") {
    esquerda = (
      <>
        <Retorno certo titulo="8 de 8 mortos">
          Agora os testes conferem a regra inteira, inclusive o limite dos 65 anos.
        </Retorno>
        <p>Teste de mutação testa os testes. Use nos trechos com regra de negócio importante: ele é mais lento que a suíte normal.</p>
        <Acoes>
          <Primario onClick={acoes.concluir}>Concluir a estação</Primario>
        </Acoes>
      </>
    );
  }

  return (
    <div className={cn(container, "py-[clamp(24px,4vw,48px)]")}>
      <CabecalhoEstacao
        n={3}
        titulo={
          <>
            Mutação: quem testa os <Destaque>testes</Destaque>?
          </>
        }
        lead="O Stryker faz pequenas mudanças no código, os mutantes, e roda os testes contra cada uma. Mutante que sobrevive mostra um buraco nos testes."
        progresso={progressoPorEtapa[m.stage]}
      />
      <div className={grade}>
        <div className="grid gap-3.5">
          {esquerda}
          <Painel arquivo="tarifa.js">
            <Codigo className="px-4 py-3.5">{fontes.c4.code}</Codigo>
          </Painel>
          <Painel arquivo="tarifa.test.js" extra={<Contagem>{testes.length} testes</Contagem>}>
            <Execucao itens={testes.map((t) => ({ n: t.n, ok: true }))} />
            <div className="flex flex-wrap gap-2 border-t border-line px-4 py-2.5">
              <Badge tone="success">cobertura de linhas: 100%</Badge>
            </div>
          </Painel>
        </div>
        <div>
          <div className="mb-3.5 flex flex-wrap items-baseline gap-x-3.5 gap-y-1.5">
            <b className="font-display text-[clamp(44px,7vw,80px)] leading-none font-extrabold tracking-[-0.04em]">
              {rodou && conferidos ? (Math.round(pontuacao * 10) / 10).toString().replace(".", ",") + "%" : "?"}
            </b>
            <span className="font-mono text-mono-sm text-ink-muted">
              pontuação de mutação · {mortos} de {mutantes.length} mortos
            </span>
          </div>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2.5 p-0">
            {mutantes.map((x, i) => {
              const r = resultados[i];
              return (
                <li
                  key={i}
                  className={cn(
                    "grid gap-1.5 rounded-card border px-3.5 py-3",
                    r === "alive" ? "border-mutant bg-category-6-soft" : "border-line bg-surface",
                    r === "dead" && "opacity-60",
                    r === "alive" && i === m.shown - 1 && glitch && "jogo-glitch",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-ink-muted">M{i + 1}</span>
                    {r === "dead" ? (
                      <Badge tone="success">morto</Badge>
                    ) : r === "alive" ? (
                      <Badge appearance="outline" className="border-mutant text-category-6-text">
                        sobreviveu
                      </Badge>
                    ) : (
                      <Badge appearance="outline">aguardando</Badge>
                    )}
                  </div>
                  <Codigo className="text-mono-xs whitespace-pre-wrap text-category-6-text [overflow-wrap:anywhere]">{x.d}</Codigo>
                  <span className="font-mono text-mono-sm text-ink-muted">{x.k}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
