// Estado do jogo, guardado no localStorage do navegador. A chave e o formato são os mesmos da versão
// em HTML puro: quem já jogava continua de onde parou.

export const chave = "jogo-testes-v1";

export type Estacao = "tdd" | "bdd" | "mut";
export type Tela = "mapa" | Estacao | "fim" | `end-${Estacao}`;

export type Escolha = { picked: number | null; wrong: number[]; last: number | null };

export type EtapaMut = "guess" | "guessed" | "running" | "ran" | "fixing" | "fixed" | "rerunning" | "clean";

export type Estado = {
  view: Tela;
  xp: number;
  streak: number;
  best: number;
  px: Record<Estacao, number>;
  done: Record<Estacao, boolean>;
  tdd: Escolha & { i: number };
  bdd: Escolha & { c: number; s: number };
  mut: Escolha & { stage: EtapaMut; guess: number | null; shown: number; run: number };
};

const escolhaVazia = (): Escolha => ({ picked: null, wrong: [], last: null });
export const tddNovo = () => ({ i: 0, ...escolhaVazia() });
export const bddNovo = () => ({ c: 0, s: 0, ...escolhaVazia() });
export const mutNovo = () => ({ stage: "guess" as EtapaMut, guess: null, shown: 0, run: 0, ...escolhaVazia() });

export const novo = (): Estado => ({
  view: "mapa",
  xp: 0,
  streak: 0,
  best: 0,
  px: { tdd: 0, bdd: 0, mut: 0 },
  done: { tdd: false, bdd: false, mut: false },
  tdd: tddNovo(),
  bdd: bddNovo(),
  mut: mutNovo(),
});

const telas = new Set(["mapa", "tdd", "bdd", "mut", "fim", "end-tdd", "end-bdd", "end-mut"]);

/** Junta o que veio do localStorage com um estado novo. Uma rodada de mutantes interrompida volta para o botão de soltar. */
export function restaurar(dado: unknown): Estado {
  const f = novo();
  if (!dado || typeof dado !== "object" || !("view" in dado)) return f;
  const o = dado as Partial<Estado>;
  const s: Estado = {
    ...f,
    ...o,
    view: telas.has(o.view as string) ? (o.view as Tela) : "mapa",
    px: { ...f.px, ...o.px },
    done: { ...f.done, ...o.done },
    tdd: { ...f.tdd, ...o.tdd },
    bdd: { ...f.bdd, ...o.bdd },
    mut: { ...f.mut, ...o.mut },
  };
  if (s.mut.stage === "running") s.mut.stage = "guessed";
  if (s.mut.stage === "rerunning") s.mut.stage = "fixed";
  return s;
}

export function ler(): Estado {
  try {
    return restaurar(JSON.parse(localStorage.getItem(chave) || "null"));
  } catch {
    return novo();
  }
}

export function gravar(s: Estado) {
  try {
    localStorage.setItem(chave, JSON.stringify(s));
  } catch {}
}

/**
 * Soma os pontos de um acerto. De primeira vale `base` (100) e mantém a sequência; a cada três seguidos,
 * mais 50. Acerto depois de errar vale 40. Muda `s` e devolve o texto do aviso.
 */
export function pontuar(s: Estado, estacao: Estacao, primeira: boolean, base = 100) {
  let p = primeira ? base : 40;
  let extra = "";
  if (primeira) {
    s.streak++;
    if (s.streak % 3 === 0) {
      p += 50;
      extra = " · sequência de " + s.streak;
    }
  }
  s.best = Math.max(s.best, s.streak);
  s.xp += p;
  s.px[estacao] += p;
  return "+" + p + " XP" + extra;
}

/** Título do placar final pelo total de XP. */
export const titulo = (xp: number) => (xp >= 1900 ? "Guardião da qualidade" : xp >= 1300 ? "Caçador de bugs" : "Aprendiz de testes");
