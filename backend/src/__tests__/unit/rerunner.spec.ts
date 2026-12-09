import { createRerunner } from "../../helpers/rerunner";

const tick = () => new Promise(resolve => setImmediate(resolve));

describe("resposta por conversa sem perder mensagem", () => {
  it("roda de novo, uma vez só, quando chegam pedidos durante a execução", async () => {
    const run = createRerunner<number>();
    const attempts: number[] = [];
    let release: () => void = () => {};

    const first = run(1, async attempt => {
      attempts.push(attempt);
      if (attempt === 0) await new Promise<void>(resolve => (release = resolve));
    });
    await tick();
    // Duas mensagens chegam enquanto a primeira volta ainda roda.
    await run(1, async () => {
      throw new Error("não deveria rodar em paralelo");
    });
    await run(1, async () => {
      throw new Error("não deveria rodar em paralelo");
    });
    release();
    await first;

    expect(attempts).toEqual([0, 1]);
  });

  it("a própria tarefa pode pedir outra volta", async () => {
    const run = createRerunner<number>();
    const attempts: number[] = [];
    await run(1, async attempt => {
      attempts.push(attempt);
      return attempt < 2;
    });
    expect(attempts).toEqual([0, 1, 2]);
  });

  it("conversas diferentes não esperam umas pelas outras", async () => {
    const run = createRerunner<number>();
    const done: number[] = [];
    await Promise.all([
      run(1, async () => void done.push(1)),
      run(2, async () => void done.push(2))
    ]);
    expect(done.sort()).toEqual([1, 2]);
  });

  it("libera a chave mesmo se a tarefa falhar", async () => {
    const run = createRerunner<number>();
    await expect(
      run(1, async () => {
        throw new Error("falhou");
      })
    ).rejects.toThrow("falhou");
    let ran = false;
    await run(1, async () => void (ran = true));
    expect(ran).toBe(true);
  });
});
