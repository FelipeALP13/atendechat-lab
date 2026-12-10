import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../../services/api";
import { AuthContext } from "../../context/Auth/AuthContext";
import { logError } from "../../utils/logger";

/** Atendimentos aguardando resposta. Atualiza com mensagens novas e a cada minuto. */
const useAwaiting = () => {
  const { user, socket } = useContext(AuthContext);
  const [items, setItems] = useState([]);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/attendance/awaiting");
      setItems(data);
    } catch (err) {
      logError("Falha ao buscar conversas sem resposta", err);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 60000);
    let pending;
    const onChange = () => {
      clearTimeout(pending);
      pending = setTimeout(load, 1500);
    };
    const events = [`company-${user.companyId}-appMessage`, `company-${user.companyId}-ticket`];
    events.forEach((e) => socket?.on && socket.on(e, onChange));
    return () => {
      clearInterval(interval);
      clearTimeout(pending);
      events.forEach((e) => socket?.off && socket.off(e, onChange));
    };
  }, [load, socket, user.companyId]);

  return items;
};

/** Uma busca só para a tela toda: a lista e o aviso leem daqui. */
export const AwaitingContext = createContext([]);

export const waitingFor = (since) => {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(since).getTime()) / 60000));
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h`;
  const days = Math.floor(minutes / 1440);
  return `${days} ${days === 1 ? "dia" : "dias"}`;
};

export default useAwaiting;
