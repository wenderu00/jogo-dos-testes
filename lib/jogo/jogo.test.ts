import { describe, expect, it } from "vitest";
import { candidatos, cenasTdd, cenarios, mata, mutantes, opcoesBdd, opcoesCandidatos, passosTdd, rodarTestes, suite } from "./dados";
import { novo, pontuar, restaurar, titulo } from "./estado";

describe("TDD", () => {
  it("cada pergunta tem exatamente uma opção certa", () => {
    for (const p of passosTdd) expect(p.o.filter((o) => o.ok)).toHaveLength(1);
  });

  it("o editor fica vermelho depois de cada teste novo e verde depois de cada código", () => {
    passosTdd.forEach((p, i) => {
      const resultados = rodarTestes(cenasTdd[i]);
      if (p.cy === "red") expect(resultados.some((r) => !r.ok)).toBe(true);
      if (p.cy === "green" || p.cy === "refactor") expect(resultados.every((r) => r.ok)).toBe(true);
    });
  });
});

describe("BDD", () => {
  it("a opção certa fica na posição (cenário + linha) % 3", () => {
    cenarios.forEach((_, c) => {
      for (let s = 0; s < 3; s++) expect(opcoesBdd(c, s).findIndex((o) => o.ok)).toBe((c + s) % 3);
    });
  });
});

describe("mutação", () => {
  it("com os três testes só o M1 sobrevive, e o teste dos 65 anos mata todos", () => {
    expect(mutantes.map((m) => mata(m, suite))).toEqual([false, true, true, true, true, true, true, true]);
    expect(mutantes.every((m) => mata(m, suite.concat([candidatos[1]])))).toBe(true);
  });

  it("só o candidato dos 65 anos é a opção certa", () => {
    expect(opcoesCandidatos().map((o) => Boolean(o.ok))).toEqual([false, true, false]);
  });
});

describe("placar", () => {
  it("acertar tudo de primeira dá 2200 XP e o título mais alto", () => {
    const s = novo();
    for (let i = 0; i < 8; i++) pontuar(s, "tdd", true);
    for (let i = 0; i < 9; i++) pontuar(s, "bdd", true);
    pontuar(s, "mut", true); // palpite certo
    pontuar(s, "mut", true); // teste que mata o M1
    expect(s.xp).toBe(2200);
    expect(s.best).toBe(19);
    expect(titulo(s.xp)).toBe("Guardião da qualidade");
  });

  it("acerto depois de erro vale 40 e não conta sequência", () => {
    const s = novo();
    expect(pontuar(s, "tdd", false)).toBe("+40 XP");
    expect(s.streak).toBe(0);
  });

  it("restaura um jogo salvo e devolve a rodada de mutantes interrompida para o botão", () => {
    const s = restaurar({ view: "mut", xp: 300, mut: { stage: "running", guess: 1 } });
    expect(s.view).toBe("mut");
    expect(s.xp).toBe(300);
    expect(s.mut.stage).toBe("guessed");
    expect(s.tdd.i).toBe(0);
    expect(restaurar(null).view).toBe("mapa");
    expect(restaurar({ view: "outra" }).view).toBe("mapa");
  });
});
