import salesFeature from "../../middleware/salesFeature";

const run = () => {
  const next = jest.fn();
  salesFeature({} as any, {} as any, next);
  return next;
};

describe("recursos comerciais", () => {
  const original = process.env.SALES_FEATURES;
  afterEach(() => {
    if (original === undefined) delete process.env.SALES_FEATURES;
    else process.env.SALES_FEATURES = original;
  });

  it("ficam desligados por padrão", () => {
    delete process.env.SALES_FEATURES;
    expect(run).toThrow(
      expect.objectContaining({ statusCode: 404 }) as unknown as Error
    );
  });

  it("voltam com SALES_FEATURES=true", () => {
    process.env.SALES_FEATURES = "true";
    expect(run()).toHaveBeenCalled();
  });
});
