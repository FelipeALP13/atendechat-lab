import { createHmac } from "crypto";

import { LIMITS, loginLimiter } from "../../helpers/loginLimiter";
import { acceptsMetaWebhook } from "../../helpers/metaSignature";

const memory = () => {
  const data: Record<string, number> = {};
  return {
    get: async (key: string) => (key in data ? String(data[key]) : null),
    incr: async (key: string) => (data[key] = (data[key] || 0) + 1),
    expire: async () => 1,
    del: async (...keys: string[]) => keys.forEach(key => delete data[key])
  };
};

describe("limite de tentativas de login", () => {
  const fail = async (
    limiter: ReturnType<typeof loginLimiter>,
    times: number,
    email: string,
    ip: string
  ) => {
    for (let i = 0; i < times; i += 1) await limiter.failed(email, ip);
  };

  it("bloqueia a conta no endereço que errou demais", async () => {
    const limiter = loginLimiter(memory());
    await fail(limiter, LIMITS.pair - 1, "a@x.test", "1.1.1.1");
    await expect(limiter.check("a@x.test", "1.1.1.1")).resolves.toBeUndefined();
    await limiter.failed("A@X.test ", "1.1.1.1");
    await expect(limiter.check("a@x.test", "1.1.1.1")).rejects.toMatchObject({
      statusCode: 429
    });
    // De outro endereço, a pessoa de verdade continua entrando.
    await expect(limiter.check("a@x.test", "2.2.2.2")).resolves.toBeUndefined();
  });

  it("acerto zera a contagem da conta", async () => {
    const limiter = loginLimiter(memory());
    await fail(limiter, LIMITS.pair, "a@x.test", "1.1.1.1");
    await limiter.succeeded("a@x.test", "1.1.1.1");
    await expect(limiter.check("a@x.test", "1.1.1.1")).resolves.toBeUndefined();
  });

  it("não derruba o login se o Redis falhar", async () => {
    const broken = async () => {
      throw new Error("fora do ar");
    };
    const limiter = loginLimiter({
      get: broken,
      incr: broken,
      expire: broken,
      del: broken
    });
    await expect(limiter.check("a@x.test", "1.1.1.1")).resolves.toBeUndefined();
    await expect(limiter.failed("a@x.test", "1.1.1.1")).resolves.toBeUndefined();
  });
});

describe("assinatura dos webhooks da Meta", () => {
  const body = '{"object":"page"}';
  const sign = (secret: string) =>
    `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;

  it("aceita só a assinatura certa quando há segredo", () => {
    expect(acceptsMetaWebhook(body, sign("s"), "s", true)).toBe(true);
    expect(acceptsMetaWebhook(body, sign("outro"), "s", false)).toBe(false);
    expect(acceptsMetaWebhook(body, undefined, "s", false)).toBe(false);
    expect(acceptsMetaWebhook(undefined, sign("s"), "s", false)).toBe(false);
  });

  it("sem segredo, só passa fora de produção", () => {
    expect(acceptsMetaWebhook(body, undefined, undefined, false)).toBe(true);
    expect(acceptsMetaWebhook(body, undefined, "", true)).toBe(false);
  });
});
