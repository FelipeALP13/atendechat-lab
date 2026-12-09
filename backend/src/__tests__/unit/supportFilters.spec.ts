import { supportFilters } from "../../helpers/support";

describe("filtros de suporte da lista", () => {
  it("sem filtro não restringe nada", () => {
    expect(supportFilters({})).toEqual({});
    expect(supportFilters({ priorities: "[]", categoryIds: "[]" })).toEqual({});
  });

  it("aceita os valores conhecidos", () => {
    expect(
      supportFilters({
        priorities: '["high","critical"]',
        supportStatuses: '["waiting_team"]',
        categoryIds: "[3,4]"
      })
    ).toEqual({
      priority: ["high", "critical"],
      supportStatus: ["waiting_team"],
      categoryId: [3, 4]
    });
  });

  it("ignora o que não reconhece, sem quebrar", () => {
    expect(
      supportFilters({
        priorities: '["x"]',
        supportStatuses: "isso não é json",
        categoryIds: '["a",null]'
      })
    ).toEqual({});
  });
});
