const money = (v) => (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const CSS = `
  @page { size: A4; margin: 20mm; }
  body { font-family: Arial, Helvetica, sans-serif; color: #1c1c28; line-height: 1.55; margin: 0 auto; max-width: 170mm; }
  header { border-bottom: 2px solid #1c1c28; padding-bottom: 10px; margin-bottom: 18px; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  small { color: #5b5b6b; }
  .content { white-space: pre-wrap; font-size: 13px; overflow-wrap: anywhere; }
  .total { margin-top: 24px; padding-top: 10px; border-top: 1px solid #c9c9d4; font-size: 15px; font-weight: bold; }
`;

/**
 * Abre a proposta numa janela A4 para imprimir ou salvar em PDF.
 * O texto entra por textContent: nada digitado vira HTML.
 * Devolve false se o navegador bloquear a janela.
 */
const printProposal = (proposal, companyName) => {
  const win = window.open("", "_blank", "width=820,height=900");
  if (!win) return false;
  const doc = win.document;
  doc.title = proposal.title;

  const add = (parent, tag, text, className) => {
    const el = doc.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    parent.appendChild(el);
    return el;
  };

  add(doc.head, "style", CSS);
  const header = add(doc.body, "header");
  add(header, "h1", proposal.title);
  add(
    header,
    "small",
    [companyName, proposal.contact?.name && `Para: ${proposal.contact.name}`, new Date(proposal.createdAt).toLocaleDateString("pt-BR")]
      .filter(Boolean)
      .join(" · ")
  );
  add(doc.body, "div", proposal.content, "content");
  if (proposal.amount > 0) add(doc.body, "div", `Valor: ${money(proposal.amount)}`, "total");

  win.focus();
  setTimeout(() => win.print(), 200);
  return true;
};

export default printProposal;
