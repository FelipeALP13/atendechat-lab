import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import HighlightedText from "./index";

const render = (text, term) =>
  renderToStaticMarkup(<HighlightedText text={text} term={term} />);

describe("destaque da busca na conversa", () => {
  const attack = '<img src=x onerror="alert(1)">';

  it("não interpreta HTML vindo do cliente", () => {
    for (const term of ["", "img", "x", "alert(1)"]) {
      const html = render(attack, term);
      expect(html).not.toContain("<img");
      expect(html).toContain("&lt;");
    }
  });

  it("marca o termo sem diferenciar maiúsculas", () => {
    expect(render("Erro no Boleto", "boleto")).toBe(
      "Erro no <mark>Boleto</mark>"
    );
  });

  it("aceita caracteres especiais no termo", () => {
    expect(render("custa (R$ 5) mesmo?", "(R$ 5)")).toBe(
      "custa <mark>(R$ 5)</mark> mesmo?"
    );
    expect(() => render("abc", "[")).not.toThrow();
  });
});
