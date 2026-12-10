import React, { useState } from "react";
import { Button, CircularProgress } from "@material-ui/core";
import { toast } from "react-toastify";
import api from "../../services/api";
import toastError from "../../errors/toastError";

/** Coloca um rascunho do Claude no campo de mensagem. O atendente revisa e envia. */
const SuggestReply = ({ ticketId }) => {
  const [loading, setLoading] = useState(false);

  const suggest = async () => {
    setLoading(true);
    try {
      const { data } = await api.post(`/attendance/tickets/${ticketId}/suggestion`);
      if (data.reply) {
        window.dispatchEvent(new CustomEvent("insertQuickMessage", { detail: { quickMessage: { message: data.reply } } }));
      } else {
        toast.info(data.handoffReason || "A IA não sugeriu resposta para esta mensagem.");
      }
    } catch (err) {
      toastError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button size="small" color="primary" onClick={suggest} disabled={loading} style={{ marginLeft: "auto" }}>
      {loading ? <CircularProgress size={14} style={{ marginRight: 6 }} /> : "✦ "}
      Sugerir resposta
    </Button>
  );
};

export default SuggestReply;
