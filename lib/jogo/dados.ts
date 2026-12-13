// Conteúdo do jogo: as perguntas das três estações e as funções puras que simulam testes e mutantes.
// Valores de tarifa fictícios, os mesmos da demonstração do workshop.

export type Pessoa = { idade: number; estudante?: boolean };
export type Tarifa = (cheia: number, p: Pessoa) => number | undefined;

/** Uma opção de resposta: texto (t) ou código (c), se é a certa e a explicação que aparece ao escolher. */
export type Opcao = { t?: string; c?: string; ok?: boolean; fb: string };

export const brl = (v: number | undefined) => (v === undefined ? "undefined" : "R$ " + v.toFixed(2).replace(".", ","));

/* ---------- regra de negócio de referência ---------- */
export const original: Tarifa = (c, p) => {
  if (p.idade >= 65) return 0;
  if (p.estudante) return c / 2;
  return c;
};

/* ---------- estação 1: TDD ---------- */
export type Fonte = "c0" | "c1" | "c2" | "c3" | "c4";
export type TesteId = "t70" | "t20" | "t30";
export type Ciclo = "start" | "red" | "green" | "refactor";

export const fontes: Record<Fonte, { code: string; f: Tarifa | null }> = {
  c0: { code: "// tarifa.js ainda não existe", f: null },
  c1: { code: "export function calcularTarifa(cheia, p) {\n  return 0;\n}", f: () => 0 },
  c2: {
    code: "export function calcularTarifa(cheia, p) {\n  if (p.estudante) return cheia / 2;\n  return 0;\n}",
    f: (c, p) => (p.estudante ? c / 2 : 0),
  },
  c3: {
    code: "export function calcularTarifa(cheia, p) {\n  if (p.idade >= 65) return 0;\n  if (p.estudante) return cheia / 2;\n  return cheia;\n}",
    f: original,
  },
  c4: {
    code: "export function calcularTarifa(cheia, pessoa) {\n  if (pessoa.idade >= 65) return 0;\n  if (pessoa.estudante) return cheia / 2;\n  return cheia;\n}",
    f: original,
  },
};

type Teste = { n: string; a: [number, Pessoa]; e: number };

export const testesTdd: Record<TesteId, Teste & { code: string }> = {
  t70: {
    n: "70 anos não paga",
    code: "it('70 anos não paga', () => {\n  expect(calcularTarifa(4.5, { idade: 70 })).toBe(0);\n});",
    a: [4.5, { idade: 70 }],
    e: 0,
  },
  t20: {
    n: "estudante paga meia",
    code: "it('estudante paga meia', () => {\n  expect(calcularTarifa(4.5, { idade: 20, estudante: true }))\n    .toBe(2.25);\n});",
    a: [4.5, { idade: 20, estudante: true }],
    e: 2.25,
  },
  t30: {
    n: "demais pagam a tarifa cheia",
    code: "it('demais pagam a tarifa cheia', () => {\n  expect(calcularTarifa(4.5, { idade: 30, estudante: false }))\n    .toBe(4.5);\n});",
    a: [4.5, { idade: 30, estudante: false }],
    e: 4.5,
  },
};

type CenaTdd = { tests?: TesteId[]; src?: Fonte };
type PassoTdd = { cy: Ciclo; q: string; o: Opcao[]; after: CenaTdd };

const regras: { rule: string; steps: PassoTdd[] }[] = [
  {
    rule: "Quem tem 65 anos ou mais não paga.",
    steps: [
      {
        cy: "start",
        q: "Chegou a primeira regra. Qual é o primeiro passo no TDD?",
        o: [
          { t: "Escrever a função calcularTarifa", fb: "Ainda não. Sem um teste antes, nada diz quando o código está certo." },
          { t: "Testar na mão pelo navegador", fb: "Funciona uma vez, mas não fica de guarda. O teste automatizado roda sempre que o código muda." },
          { t: "Escrever um teste que falha", ok: true, fb: "Isso. No TDD o teste vem primeiro e descreve a regra antes de existir código." },
        ],
        after: {},
      },
      {
        cy: "red",
        q: "Qual teste descreve essa regra?",
        o: [
          { c: "expect(calcularTarifa).toBeDefined();", fb: "Só confirma que a função existe. Não diz nada sobre a regra." },
          {
            c: testesTdd.t70.code,
            ok: true,
            fb: "Diz a entrada e o resultado esperado, sem margem para dúvida. Ele começa vermelho porque a função nem existe.",
          },
          { c: "expect(calcularTarifa(4.5, { idade: 70 }))\n  .toBeLessThan(4.5);", fb: "Vago demais: aceitaria meia tarifa para quem tem 70 anos." },
        ],
        after: { tests: ["t70"] },
      },
      {
        cy: "green",
        q: "Vermelho, como esperado. Qual é o menor código que deixa o teste verde?",
        o: [
          { c: "return cheia;", fb: "Continua vermelho: devolve 4,50 e o teste espera 0." },
          { c: "return 0;", ok: true, fb: "Parece trapaça, mas é o mínimo que passa. Os próximos testes vão forçar a regra de verdade." },
          {
            c: "if (p.idade >= 65) return 0;\nif (p.estudante) return cheia / 2;\nreturn cheia;",
            fb: "Passa, mas criou regras de estudante e de tarifa cheia que nenhum teste pediu ainda.",
          },
        ],
        after: { src: "c1" },
      },
    ],
  },
  {
    rule: "Estudante paga meia.",
    steps: [
      {
        cy: "red",
        q: "Regra nova. Qual teste entra agora?",
        o: [
          { c: testesTdd.t20.code, ok: true, fb: "Começa vermelho e pede exatamente a regra nova." },
          { c: "it('estudante', () => {\n  expect(true).toBe(true);\n});", fb: "Sempre passa. Teste que nunca falha não protege nada." },
          {
            c: "it('70 anos com tarifa de 10', () => {\n  expect(calcularTarifa(10, { idade: 70 })).toBe(0);\n});",
            fb: "Já passa com o código atual. Não começa vermelho, então não puxa código novo.",
          },
        ],
        after: { tests: ["t70", "t20"] },
      },
      {
        cy: "green",
        q: "Um teste falhando. Qual código deixa tudo verde com o mínimo?",
        o: [
          { c: "return cheia / 2;", fb: "Quebra o teste dos 70 anos. Os testes antigos estão aí justamente para pegar essa regressão." },
          {
            c: "if (p.idade >= 65) return 0;\nif (p.estudante) return cheia / 2;\nreturn cheia;",
            fb: "Passa, mas a regra da tarifa cheia ainda não tem teste pedindo.",
          },
          { c: "if (p.estudante) return cheia / 2;\nreturn 0;", ok: true, fb: "Dois verdes com o mínimo de código." },
        ],
        after: { src: "c2" },
      },
    ],
  },
  {
    rule: "Os demais pagam a tarifa cheia.",
    steps: [
      {
        cy: "red",
        q: "Última regra. Qual teste entra agora?",
        o: [
          { c: "expect(calcularTarifa(4.5, { idade: 30 }))\n  .not.toBe(0);", fb: "Aceitaria qualquer valor diferente de zero, até R$ 9,00." },
          { t: "Nenhum, essa regra é óbvia", fb: "Regra sem teste é regra que alguém quebra sem perceber." },
          { c: testesTdd.t30.code, ok: true, fb: "Começa vermelho: hoje a função devolve 0 para todo mundo que não é estudante." },
        ],
        after: { tests: ["t70", "t20", "t30"] },
      },
      {
        cy: "green",
        q: "Qual código deixa os três testes verdes?",
        o: [
          {
            c: "if (p.idade >= 65) return 0;\nif (p.estudante) return cheia / 2;\nreturn cheia;",
            ok: true,
            fb: "Três verdes, e cada linha nasceu de um teste.",
          },
          { c: "if (p.estudante) return cheia / 2;\nreturn cheia;", fb: "Quebra o teste dos 70 anos: agora ele pagaria R$ 4,50." },
          {
            c: "if (p.idade === 30) return 4.5;\nif (p.estudante) return cheia / 2;\nreturn 0;",
            fb: "Passa, mas só para quem tem 30 anos. O código copiou o teste em vez de seguir a regra.",
          },
        ],
        after: { src: "c3" },
      },
      {
        cy: "refactor",
        q: "Tudo verde. Hora de refatorar: melhorar o código sem mudar o que ele faz.",
        o: [
          { t: "Aproveitar e mudar a gratuidade para 60 anos", fb: "Isso muda o comportamento. É regra nova, e regra nova começa por um teste vermelho." },
          { t: "Renomear o parâmetro p para pessoa e rodar os testes", ok: true, fb: "Código mais legível e os três testes continuam verdes. Ciclo completo." },
          { t: "Apagar o teste dos 70 anos, que já parece coberto", fb: "Sem ele, ninguém percebe se a gratuidade quebrar." },
        ],
        after: { src: "c4" },
      },
    ],
  },
];

export type Cena = { tests: TesteId[]; src: Fonte };

/** As oito perguntas do TDD em sequência, cada uma com a regra a que pertence. */
export const passosTdd = regras.flatMap((r, ri) => r.steps.map((s) => ({ ...s, ri, rule: r.rule })));

export const cenaInicial: Cena = { tests: [], src: "c0" };

/** O editor depois de cada pergunta respondida: testes escritos e versão do tarifa.js. */
export const cenasTdd: Cena[] = [];
passosTdd.reduce<Cena>((acc, s, i) => (cenasTdd[i] = { ...acc, ...s.after }), cenaInicial);

export type Resultado = { n: string; ok: boolean; d?: string };

export function rodarTestes(cena: Cena): Resultado[] {
  const f = fontes[cena.src].f;
  return cena.tests.map((k) => {
    const t = testesTdd[k];
    if (!f) return { n: t.n, ok: false, d: "ReferenceError: calcularTarifa is not defined" };
    const v = f(...t.a);
    return v === t.e ? { n: t.n, ok: true } : { n: t.n, ok: false, d: "esperado " + t.e + ", recebido " + v };
  });
}

/* ---------- estação 2: BDD ---------- */
export const cenarios: { t: string; slots: [string, string, string][] }[] = [
  {
    t: "Passageira de 70 anos não paga",
    slots: [
      ["uma passageira de 70 anos", "o registro 4471 na tabela passageiros", "um usuário qualquer"],
      ["ela consulta o valor da passagem", "a função calcularTarifa recebe idade 70", "o sistema processa"],
      ["o valor exibido é R$ 0,00", "a API responde com status 200", "tudo funciona"],
    ],
  },
  {
    t: "Estudante paga meia",
    slots: [
      ["um estudante de 20 anos com carteira válida", "o campo estudante igual a true no banco", "um passageiro com desconto"],
      ["ele consulta o valor da passagem", "ele clica no botão #btn-consultar", "ele usa o aplicativo"],
      ["o valor exibido é R$ 2,25", "o JSON de resposta traz valor 2.25", "ele paga menos"],
    ],
  },
  {
    t: "Quem completa 65 anos hoje já não paga",
    slots: [
      ["um passageiro que completa 65 anos hoje", "a variável idade com valor 65", "um passageiro mais velho"],
      ["ele consulta o valor da passagem", "o endpoint GET /tarifa?idade=65 é chamado", "algo acontece no sistema"],
      ["o valor exibido é R$ 0,00", "a condição idade >= 65 é verdadeira", "o valor está certo"],
    ],
  },
];

export const palavrasChave = ["Dado", "Quando", "Então"] as const;

const fbTecnico = "Detalhe técnico. O cenário é lido por quem é do negócio. Como isso vira código fica nos passos automatizados.";
const fbVago = "Vago demais. Ninguém consegue dizer se o cenário passou ou falhou.";

/** As três opções de uma linha do cenário. A certa gira de posição: (c + s) % 3 vira o índice dela. */
export function opcoesBdd(c: number, s: number): Opcao[] {
  const [a, b, d] = cenarios[c].slots[s];
  const base: Opcao[] = [
    { t: a, ok: true, fb: "Linguagem do negócio, concreta e verificável." },
    { t: b, fb: fbTecnico },
    { t: d, fb: fbVago },
  ];
  const r = (c + s) % 3;
  return base.slice(3 - r).concat(base.slice(0, 3 - r));
}

/* ---------- estação 3: mutação ---------- */
export const suite: Teste[] = [
  { n: "dá gratuidade para quem tem 70 anos", a: [4.5, { idade: 70, estudante: false }], e: 0 },
  { n: "cobra meia de estudante", a: [4.5, { idade: 20, estudante: true }], e: 2.25 },
  { n: "cobra tarifa cheia dos demais", a: [4.5, { idade: 30, estudante: false }], e: 4.5 },
];

export const mutantes: { k: string; d: string; f: Tarifa }[] = [
  { k: "EqualityOperator", d: "if (pessoa.idade > 65) return 0;", f: (c, p) => (p.idade > 65 ? 0 : p.estudante ? c / 2 : c) },
  { k: "EqualityOperator", d: "if (pessoa.idade < 65) return 0;", f: (c, p) => (p.idade < 65 ? 0 : p.estudante ? c / 2 : c) },
  { k: "ConditionalExpression", d: "if (true) return 0;", f: () => 0 },
  { k: "ConditionalExpression", d: "if (false) return 0;", f: (c, p) => (p.estudante ? c / 2 : c) },
  { k: "ConditionalExpression", d: "if (true) return cheia / 2;", f: (c, p) => (p.idade >= 65 ? 0 : c / 2) },
  { k: "ConditionalExpression", d: "if (false) return cheia / 2;", f: (c, p) => (p.idade >= 65 ? 0 : c) },
  { k: "ArithmeticOperator", d: "return cheia * 2;", f: (c, p) => (p.idade >= 65 ? 0 : p.estudante ? c * 2 : c) },
  { k: "BlockStatement", d: "function calcularTarifa() { }", f: () => undefined },
];

export const candidatos: (Teste & { c: string })[] = [
  { c: "expect(calcularTarifa(4.5, { idade: 80 }))\n  .toBe(0);", n: "dá gratuidade para quem tem 80 anos", a: [4.5, { idade: 80, estudante: false }], e: 0 },
  { c: "expect(calcularTarifa(4.5, { idade: 65 }))\n  .toBe(0);", n: "dá gratuidade a partir de 65 anos exatos", a: [4.5, { idade: 65, estudante: false }], e: 0 },
  {
    c: "expect(calcularTarifa(4.5, { idade: 64, estudante: true }))\n  .toBe(2.25);",
    n: "cobra meia de estudante com 64 anos",
    a: [4.5, { idade: 64, estudante: true }],
    e: 2.25,
  },
];

/** O mutante morre se algum teste falha contra ele. */
export const mata = (m: { f: Tarifa }, testes: Teste[]) => testes.some((t) => m.f(...t.a) !== t.e);

/** Os testes candidatos para matar o mutante M1: o certo é o que passa no original e falha no mutante. */
export function opcoesCandidatos(): Opcao[] {
  return candidatos.map((t) => {
    const o = original(...t.a);
    const m = mutantes[0].f(...t.a);
    const ok = o === t.e && m !== t.e;
    return {
      c: t.c,
      ok,
      fb: ok
        ? "Com 65 anos, o código original devolve " + brl(o) + " e o mutante devolve " + brl(m) + ". O teste percebe a diferença e o mutante morre."
        : "O original devolve " + brl(o) + " e o mutante também devolve " + brl(m) + ". O teste passa nos dois, então o mutante continua vivo.",
    };
  });
}
