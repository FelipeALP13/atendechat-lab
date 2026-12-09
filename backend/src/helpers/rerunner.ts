/**
 * Uma execução por vez para cada chave. Pedido que chega enquanto a tarefa roda
 * não é descartado: a tarefa roda de novo ao terminar (uma vez só, por mais
 * pedidos que tenham chegado). A própria tarefa também pode pedir outra volta
 * devolvendo `true`.
 */
export const createRerunner = <K>() => {
  const active = new Map<K, { again: boolean }>();

  return async (
    key: K,
    task: (attempt: number) => Promise<boolean | void>
  ): Promise<void> => {
    const running = active.get(key);
    if (running) {
      running.again = true;
      return;
    }

    const entry = { again: false };
    active.set(key, entry);
    try {
      let attempt = 0;
      let wantsAgain: boolean | void = false;
      do {
        entry.again = false;
        wantsAgain = await task(attempt);
        attempt += 1;
      } while (wantsAgain || entry.again);
    } finally {
      active.delete(key);
    }
  };
};
