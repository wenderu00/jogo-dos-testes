import type { ComponentProps, ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { Opcao } from "@/lib/jogo/dados";
import type { Escolha } from "@/lib/jogo/estado";

export const container = "mx-auto w-full max-w-content px-4 sm:px-6";

/** As duas colunas da estação (pergunta e editor), lado a lado acima de 920px, como na versão original. */
export const grade = "grid grid-cols-1 items-start gap-7 min-[921px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]";

/** Palavra de destaque num título: só a cor do texto em amarelo (oliva no tema claro), sem fundo. */
export function Destaque({ children }: { children: ReactNode }) {
  return <span className="text-accent-text">{children}</span>;
}

/** Rótulo pequeno em mono, como "Estação 1 de 3". */
export function Rotulo({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("font-mono text-mono-sm text-ink-muted", className)} {...props} />;
}

/** O botão que o Enter aciona. Só existe um por tela. */
export function Primario(props: ComponentProps<typeof Button>) {
  return <Button id="primary" {...props} />;
}

export function Acoes({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-wrap items-center gap-2.5", className)} {...props} />;
}

export function Dica({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-sm text-ink-muted", className)} {...props} />;
}

export function Codigo({ className, ...props }: ComponentProps<"pre">) {
  return <pre className={cn("m-0 overflow-x-auto font-mono text-mono-sm whitespace-pre", className)} {...props} />;
}

export function CabecalhoEstacao({ n, titulo, lead, progresso }: { n: number; titulo: ReactNode; lead: ReactNode; progresso: number }) {
  return (
    <div className="mb-7 grid gap-3">
      <Rotulo>Estação {n} de 3</Rotulo>
      <h2 className="font-display text-display-lg font-extrabold text-ink">{titulo}</h2>
      <p className="max-w-measure text-lg text-ink-soft">{lead}</p>
      <Progress value={Math.round(progresso)} aria-label="Progresso da estação" className="max-w-[520px]" />
    </div>
  );
}

/** Caixa com a regra ou o cenário da vez. */
export function Regra({ rotulo, children }: { rotulo: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-card border border-accent-line bg-accent-soft px-4.5 py-4">
      <Rotulo>{rotulo}</Rotulo>
      <b className="block font-display text-display-sm font-extrabold">{children}</b>
    </div>
  );
}

const corEtapa = {
  red: "border-danger bg-danger text-on-danger",
  green: "border-success bg-success text-on-success",
  refactor: "border-accent-edge bg-accent text-on-accent",
};

/** Sequência de etapas (Vermelho, Verde, Refatorar ou Dado, Quando, Então), com a atual acesa. */
export function Etapas({ itens, antes }: { itens: { nome: string; cor?: keyof typeof corEtapa }[]; antes?: string }) {
  const pilula = "rounded-full border px-3 py-1.5 font-mono text-mono-sm font-semibold";
  return (
    <div className="flex flex-wrap items-center gap-2">
      {antes && (
        <>
          <span className={cn(pilula, corEtapa.refactor)}>{antes}</span>
          <span aria-hidden="true" className="text-ink-muted">→</span>
        </>
      )}
      {itens.map((item, i) => (
        <span key={item.nome} className="contents">
          <span className={cn(pilula, item.cor ? corEtapa[item.cor] : "border-line-strong text-ink-muted")}>{item.nome}</span>
          {i < itens.length - 1 && <span aria-hidden="true" className="text-ink-muted">→</span>}
        </span>
      ))}
    </div>
  );
}

export function Pergunta({ children }: { children: ReactNode }) {
  return <h3 className="font-display text-display-sm font-extrabold text-ink">{children}</h3>;
}

const opcaoBase =
  "grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-card border px-4 py-3.5 text-left text-ink transition-colors duration-base ease-standard disabled:cursor-default";

export function BotaoOpcao({
  n,
  estado,
  sacode,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { n: number; estado?: "ok" | "bad"; sacode?: boolean }) {
  return (
    <button
      type="button"
      data-opcao={n}
      className={cn(
        opcaoBase,
        estado === "ok" && "border-success bg-success-soft",
        estado === "bad" && "border-danger bg-danger-soft opacity-75",
        !estado && "border-line bg-surface enabled:hover:border-accent-line",
        sacode && "jogo-sacode",
        className,
      )}
      {...props}
    >
      <Kbd
        aria-hidden="true"
        className={cn(
          "size-7 justify-center px-0 text-mono-sm font-semibold",
          estado === "ok" && "border-success text-success-text",
          estado === "bad" && "border-danger text-danger-text",
        )}
      >
        {n + 1}
      </Kbd>
      {children}
    </button>
  );
}

export function Opcoes({ opcoes, escolha, sacode, onEscolher }: { opcoes: Opcao[]; escolha: Escolha; sacode: number | null; onEscolher: (i: number) => void }) {
  return (
    <div className="grid gap-2.5">
      {opcoes.map((o, i) => {
        const errada = escolha.wrong.includes(i);
        return (
          <BotaoOpcao
            key={i}
            n={i}
            estado={escolha.picked === i ? "ok" : errada ? "bad" : undefined}
            sacode={sacode === i}
            disabled={escolha.picked != null || errada}
            onClick={() => onEscolher(i)}
          >
            {o.c ? <Codigo className="whitespace-pre-wrap [overflow-wrap:anywhere]">{o.c}</Codigo> : <span>{o.t}</span>}
          </BotaoOpcao>
        );
      })}
    </div>
  );
}

export function Retorno({ certo, titulo, children }: { certo: boolean; titulo: string; children: ReactNode }) {
  return (
    <Alert role="status" tone={certo ? "success" : "danger"} title={titulo} data-feedback={certo ? "ok" : "bad"} className="motion-safe:animate-mw-pop-in">
      {children}
    </Alert>
  );
}

/** A explicação da última escolha: certo ou ainda não. */
export function RetornoEscolha({ opcoes, escolha }: { opcoes: Opcao[]; escolha: Escolha }) {
  if (escolha.picked != null)
    return (
      <Retorno certo titulo="Certo">
        {opcoes[escolha.picked].fb}
      </Retorno>
    );
  if (escolha.last != null && escolha.wrong.includes(escolha.last))
    return (
      <Retorno certo={false} titulo="Ainda não">
        {opcoes[escolha.last].fb}
      </Retorno>
    );
  return null;
}

/** Painel com cara de editor: nome do arquivo no topo e o conteúdo embaixo. */
export function Painel({ arquivo, extra, className, children }: { arquivo: string; extra?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={cn("overflow-hidden rounded-card border border-line bg-surface", className)}>
      <header className="flex items-center justify-between gap-2.5 border-b border-line bg-band px-4 py-2.5">
        <span className="font-mono text-mono-sm text-ink-soft">{arquivo}</span>
        {extra}
      </header>
      {children}
    </div>
  );
}

export function Vazio({ children }: { children: ReactNode }) {
  return <div className="px-4 py-3.5 font-mono text-mono-sm text-ink-muted">{children}</div>;
}

export function Contagem({ children }: { children: ReactNode }) {
  return (
    <Badge appearance="outline" tone="neutral">
      {children}
    </Badge>
  );
}

/** Lista de testes com a bolinha verde ou vermelha e a mensagem de erro. */
export function Execucao({ itens }: { itens: { n: string; ok: boolean; d?: string }[] }) {
  return (
    <ul className="m-0 grid list-none p-0">
      {itens.map((r) => (
        <li key={r.n} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 border-t border-line px-4 py-2.5 text-[15px] first:border-t-0">
          <i aria-hidden="true" className={cn("mt-1.5 size-3 rounded-full", r.ok ? "bg-success" : "bg-danger")} />
          <span>
            {r.n}
            {!r.ok && <span className="sr-only"> (falhou)</span>}
            {r.d && <small className="block font-mono text-mono-xs text-danger-text">{r.d}</small>}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Onibus() {
  return (
    <svg viewBox="0 0 64 40" aria-hidden="true" className="h-10 w-16">
      <rect x="2" y="4" width="58" height="26" rx="6" fill="var(--color-accent)" stroke="var(--color-ink)" strokeWidth="2" />
      <rect x="8" y="9" width="12" height="9" rx="2" fill="var(--color-ground)" />
      <rect x="24" y="9" width="12" height="9" rx="2" fill="var(--color-ground)" />
      <rect x="40" y="9" width="14" height="9" rx="2" fill="var(--color-ground)" />
      <rect x="2" y="22" width="58" height="3" fill="var(--color-ink)" opacity=".25" />
      <circle cx="16" cy="31" r="5" fill="var(--color-ink)" />
      <circle cx="16" cy="31" r="2" fill="var(--color-accent)" />
      <circle cx="48" cy="31" r="5" fill="var(--color-ink)" />
      <circle cx="48" cy="31" r="2" fill="var(--color-accent)" />
    </svg>
  );
}

export const selos = {
  tdd: { l: "TDD", n: "Ciclo completo", cor: "var(--color-accent)", texto: "var(--color-on-accent)", contorno: "var(--color-accent-line)" },
  bdd: { l: "BDD", n: "Tradutor do negócio", cor: "var(--color-accent)", texto: "var(--color-on-accent)", contorno: "var(--color-accent-line)" },
  mut: { l: "MUT", n: "Caçador de mutantes", cor: "var(--color-mutant)", texto: "var(--color-ground)", contorno: "var(--color-mutant)" },
} as const;

export function Selo({ estacao, aceso, className }: { estacao: keyof typeof selos; aceso: boolean; className?: string }) {
  const s = selos[estacao];
  const traco = aceso ? s.cor : s.contorno;
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className}>
      <polygon points="60,6 107,33 107,87 60,114 13,87 13,33" fill={aceso ? s.cor : "transparent"} stroke={traco} strokeWidth="4" />
      <polygon points="60,20 95,40 95,80 60,100 25,80 25,40" fill="none" stroke={aceso ? s.texto : traco} strokeWidth="2" opacity=".5" />
      <text x="60" y="68" textAnchor="middle" fontFamily="var(--font-mono)" fontWeight="600" fontSize="20" fill={aceso ? s.texto : traco}>
        {s.l}
      </text>
    </svg>
  );
}
