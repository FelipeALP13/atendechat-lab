import AppError from "../errors/AppError";
import logger from "../utils/logger";

/** Só o que o limitador usa do Redis (facilita o teste). */
export interface CounterStore {
  get(key: string): Promise<string | null>;
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<unknown>;
  del(...keys: string[]): Promise<unknown>;
}

const WINDOW_SECONDS = 15 * 60;

/** Erros permitidos por janela de 15 minutos. */
export const LIMITS = {
  /** Mesma conta a partir do mesmo endereço. */
  pair: 8,
  /** Mesma conta, de qualquer endereço. */
  account: 40,
  /** Mesmo endereço, qualquer conta (uma equipe inteira pode dividir um). */
  address: 100
};

const keysOf = (email: unknown, ip: string) => {
  const account = String(email || "").trim().toLowerCase().slice(0, 200);
  return {
    pair: `login:fail:pair:${account}:${ip}`,
    account: `login:fail:account:${account}`,
    address: `login:fail:ip:${ip}`
  };
};

type Kind = keyof typeof LIMITS;
const KINDS: Kind[] = ["pair", "account", "address"];

/**
 * Limite de tentativas de senha. Se o Redis falhar, o login continua
 * funcionando (e o erro fica registrado).
 */
export const loginLimiter = (store: CounterStore) => ({
  async check(email: unknown, ip: string): Promise<void> {
    const keys = keysOf(email, ip);
    let blocked = false;
    try {
      const counts = await Promise.all(KINDS.map(kind => store.get(keys[kind])));
      blocked = KINDS.some(
        (kind, index) => Number(counts[index] || 0) >= LIMITS[kind]
      );
    } catch (error) {
      logger.error(`[login] limite indisponível: ${error}`);
    }
    if (blocked) {
      throw new AppError(
        "Muitas tentativas de login. Aguarde alguns minutos.",
        429
      );
    }
  },

  async failed(email: unknown, ip: string): Promise<void> {
    const keys = keysOf(email, ip);
    try {
      await Promise.all(
        KINDS.map(async kind => {
          const count = await store.incr(keys[kind]);
          if (count === 1) await store.expire(keys[kind], WINDOW_SECONDS);
        })
      );
    } catch (error) {
      logger.error(`[login] limite indisponível: ${error}`);
    }
  },

  async succeeded(email: unknown, ip: string): Promise<void> {
    const keys = keysOf(email, ip);
    try {
      await store.del(keys.pair, keys.account);
    } catch (error) {
      logger.error(`[login] limite indisponível: ${error}`);
    }
  }
});
