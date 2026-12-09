import { getIO } from "../../libs/socket";
import ShowTicketService from "./ShowTicketService";

/** Recarrega a conversa e avisa as telas abertas da empresa. */
const EmitTicketUpdate = async (ticketId: number, companyId: number) => {
  const ticket = await ShowTicketService(ticketId, companyId);
  getIO()
    .of(String(companyId))
    .emit(`company-${companyId}-ticket`, { action: "update", ticket });
  return ticket;
};

export default EmitTicketUpdate;
