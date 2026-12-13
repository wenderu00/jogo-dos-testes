"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { clearToasts, toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { cenarios, mutantes, opcoesBdd, opcoesCandidatos, passosTdd, type Opcao } from "@/lib/jogo/dados";
import { bddNovo, gravar, ler, mutNovo, novo, pontuar, tddNovo, type Estado, type Tela } from "@/lib/jogo/estado";
import { Bdd } from "./bdd";
import { FimEstacao, Placar } from "./final";
import { Mapa } from "./mapa";
import { Mutacao } from "./mutacao";
import { container } from "./pecas";
import { Tdd } from "./tdd";

// Um aviso por vez: o novo troca o anterior, como no placar de um jogo.
function avisar(texto: string) {
  clearToasts();
  toast({ title: texto, tone: "success", duration: 1600 });
}
const reduzido = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** As opções da pergunta na tela, para os atalhos 1, 2 e 3. */
function opcoesDaVez(s: Estado): Opcao[] | null {
  if (s.view === "tdd") return passosTdd[s.tdd.i].o;
  if (s.view === "bdd" && s.bdd.c < cenarios.length) return opcoesBdd(s.bdd.c, s.bdd.s);
  if (s.view === "mut" && s.mut.stage === "fixing") return opcoesCandidatos();
  return null;
}

export function Jogo() {
  // O export estático sai com o mapa de um jogo novo; o progresso salvo entra depois de montar.
  const [s, setS] = useState<Estado>(novo);
  const atual = useRef(s);
  const [sacode, setSacode] = useState<number | null>(null);
  const [glitch, setGlitch] = useState(false);
  const [brilho, setBrilho] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  // O que fazer depois da próxima renderização: focar o botão principal ou voltar ao topo.
  const depois = useRef<{ foco?: boolean; topo?: boolean }>({});
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  function agendar(fn: () => void, ms: number) {
    const t = setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
  }

  function gravarEstado(n: Estado) {
    atual.current = n;
    setS(n);
    setSacode(null);
    gravar(n);
  }

  /** Copia o estado, aplica a mudança, grava e devolve a cópia. */
  function editar(fn: (d: Estado) => void) {
    const d = structuredClone(atual.current);
    fn(d);
    gravarEstado(d);
    return d;
  }

  function pontos(texto: string) {
    avisar(texto);
    setBrilho(true);
    agendar(() => setBrilho(false), 700);
  }

  useEffect(() => {
    const salvo = ler();
    atual.current = salvo;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- o localStorage só existe no navegador, depois da hidratação
    setS(salvo);
    const pendentes = timers.current;
    return () => pendentes.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const { foco, topo } = depois.current;
    depois.current = {};
    if (topo) window.scrollTo({ top: 0, behavior: "instant" });
    if (foco) {
      const alvo = raiz.current?.querySelector<HTMLElement>("#primary") ?? raiz.current?.querySelector<HTMLElement>("[data-opcao]:not(:disabled)");
      alvo?.focus({ preventScroll: true });
    }
  }, [s]);

  function ir(v: Tela) {
    depois.current.topo = true;
    editar((d) => {
      d.view = v;
      if (v === "tdd" && d.done.tdd) d.tdd = tddNovo();
      if (v === "bdd" && d.done.bdd) d.bdd = bddNovo();
      if (v === "mut" && d.done.mut) d.mut = mutNovo();
    });
  }

  function escolher(i: number) {
    const opcoes = opcoesDaVez(atual.current);
    if (!opcoes || !opcoes[i]) return;
    const view = atual.current.view as "tdd" | "bdd" | "mut";
    const st = atual.current[view];
    if (st.picked != null || st.wrong.includes(i)) return;
    let texto = "";
    editar((d) => {
      const e = d[view];
      e.last = i;
      if (opcoes[i].ok) {
        e.picked = i;
        texto = pontuar(d, view, e.wrong.length === 0);
      } else {
        e.wrong.push(i);
        d.streak = 0;
      }
    });
    if (texto) pontos(texto);
    else setSacode(i);
    depois.current.foco = true;
  }

  function palpite(i: number) {
    if (atual.current.mut.guess != null) return;
    depois.current.foco = true;
    editar((d) => {
      d.mut.guess = i;
      d.mut.stage = "guessed";
    });
  }

  /** Roda os testes contra os mutantes um a um, como o relatório do Stryker aparecendo. */
  function soltar(fim: "ran" | "clean") {
    editar((d) => {
      d.mut.stage = fim === "ran" ? "running" : "rerunning";
      d.mut.shown = 0;
    });
    setGlitch(true);
    const passo = () => {
      const d = editar((d) => {
        d.mut.shown++;
      });
      if (d.mut.shown < mutantes.length) return agendar(passo, reduzido() ? 0 : 420);
      setGlitch(false);
      let texto = "";
      depois.current.foco = true;
      editar((d) => {
        d.mut.stage = fim;
        if (fim === "ran" && d.mut.guess === 1) texto = pontuar(d, "mut", true);
      });
      if (texto) pontos(texto);
    };
    agendar(passo, reduzido() ? 0 : 300);
  }

  const acoes = {
    tddAvancar() {
      const st = atual.current.tdd;
      if (st.i < passosTdd.length - 1) editar((d) => void (d.tdd = { ...tddNovo(), i: st.i + 1 }));
      else {
        editar((d) => void (d.done.tdd = true));
        ir("end-tdd");
      }
    },
    bddAvancar() {
      const b = atual.current.bdd;
      editar((d) => void (d.bdd = b.s < 2 ? { ...bddNovo(), c: b.c, s: b.s + 1 } : { ...bddNovo(), c: b.c + 1 }));
    },
    bddConcluir() {
      editar((d) => void (d.done.bdd = true));
      ir("end-bdd");
    },
    mut: {
      palpite,
      escolher,
      soltar: () => soltar("ran"),
      cacar: () =>
        editar((d) => {
          d.mut.stage = "fixing";
          d.mut.picked = null;
          d.mut.wrong = [];
          d.mut.last = null;
        }),
      adicionar: () =>
        editar((d) => {
          d.mut.stage = "fixed";
          d.mut.shown = 0;
        }),
      rodarDeNovo: () => soltar("clean"),
      concluir: () => {
        editar((d) => void (d.done.mut = true));
        ir("end-mut");
      },
    },
    jogarDeNovo() {
      depois.current.topo = true;
      gravarEstado(novo());
    },
  };

  // Atalhos: 1, 2 e 3 escolhem uma opção; Enter aciona o botão principal (num botão focado, o Enter já o clica).
  const teclado = useRef<(e: KeyboardEvent) => void>(null);
  useEffect(() => {
    teclado.current = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const st = atual.current;
      if (["1", "2", "3"].includes(e.key)) {
        const i = Number(e.key) - 1;
        if (st.view === "mut" && st.mut.stage === "guess") {
          palpite(i);
          e.preventDefault();
          return;
        }
        if (opcoesDaVez(st)) {
          escolher(i);
          e.preventDefault();
        }
        return;
      }
      if (e.key === "Enter" && document.activeElement?.tagName !== "BUTTON") {
        const p = raiz.current?.querySelector<HTMLButtonElement>("#primary");
        if (p) {
          p.click();
          e.preventDefault();
        }
      }
    };
  });
  useEffect(() => {
    const ouvir = (e: KeyboardEvent) => teclado.current?.(e);
    document.addEventListener("keydown", ouvir);
    return () => document.removeEventListener("keydown", ouvir);
  }, []);

  const confirmarTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  function recomecar() {
    clearTimeout(confirmarTimer.current);
    if (confirmar) {
      setConfirmar(false);
      depois.current.topo = true;
      gravarEstado(novo());
      avisar("Jogo zerado");
      return;
    }
    setConfirmar(true);
    confirmarTimer.current = setTimeout(() => setConfirmar(false), 3000);
  }

  async function telaCheia() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      avisar("Tela cheia indisponível aqui");
    }
  }

  const v = s.view;
  return (
    <>
      <header className="sticky top-0 z-sticky border-b border-line bg-band">
        <div className={cn(container, "flex min-h-15 flex-wrap items-center gap-x-4.5 gap-y-2 py-2")}>
          <button type="button" onClick={() => ir("mapa")} className="cursor-pointer border-0 bg-transparent py-1.5 font-display text-xl leading-none font-extrabold tracking-[-0.02em] text-ink">
            Jogo dos testes
          </button>
          <span className="flex-1" />
          <span className="flex items-baseline gap-1.5">
            <b className={cn("font-mono text-xl leading-none font-semibold transition-colors duration-base", brilho && "text-accent-text")} data-testid="xp">
              {s.xp}
            </b>
            <span className="font-mono text-mono-sm text-ink-muted">XP</span>
          </span>
          <span className="flex items-baseline gap-1.5">
            <b className="font-mono text-xl leading-none font-semibold">{s.streak}</b>
            <span className="font-mono text-mono-sm text-ink-muted">em sequência</span>
          </span>
          <Button variant="secondary" size="sm" onClick={telaCheia}>
            Tela cheia
          </Button>
          <Button variant="secondary" size="sm" onClick={recomecar}>
            {confirmar ? "Confirmar?" : "Recomeçar"}
          </Button>
        </div>
      </header>

      <main id="conteudo" ref={raiz} className="flex-1">
        {v === "tdd" ? (
          <Tdd s={s} sacode={sacode} escolher={escolher} avancar={acoes.tddAvancar} />
        ) : v === "bdd" ? (
          <Bdd s={s} sacode={sacode} escolher={escolher} avancar={acoes.bddAvancar} concluir={acoes.bddConcluir} />
        ) : v === "mut" ? (
          <Mutacao s={s} sacode={sacode} glitch={glitch} acoes={acoes.mut} />
        ) : v === "fim" ? (
          <Placar s={s} ir={ir} jogarDeNovo={acoes.jogarDeNovo} />
        ) : v.startsWith("end-") ? (
          <FimEstacao s={s} estacao={v.slice(4) as "tdd" | "bdd" | "mut"} ir={ir} />
        ) : (
          <Mapa s={s} ir={ir} />
        )}
      </main>

      <footer className="border-t border-line py-5 text-sm text-ink-muted">
        <div className={container}>
          Atalhos: teclas <Kbd>1</Kbd>, <Kbd>2</Kbd> e <Kbd>3</Kbd> escolhem uma opção, <Kbd>Enter</Kbd> avança. Valores de tarifa fictícios, os mesmos da
          demonstração do workshop.
        </div>
      </footer>
    </>
  );
}
