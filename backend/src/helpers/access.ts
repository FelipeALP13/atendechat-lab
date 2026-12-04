// Regras de quem pode mexer em quê. Sempre com o perfil lido do banco, não do token.
import path from "path";
import AppError from "../errors/AppError";

export interface Person {
  id: number | string;
  profile?: string;
  super?: boolean;
}

const denied = () => new AppError("ERR_NO_PERMISSION", 403);

export const isAdminPerson = (person?: Person | null): boolean =>
  Boolean(person && (person.super || person.profile === "admin"));

/** Cada um edita a si mesmo; admin edita a equipe; só super mexe em super. */
export const assertCanEditUser = (requester: Person | null, target: Person): void => {
  if (!requester) throw denied();
  if (Number(requester.id) === Number(target.id)) return;
  if (!isAdminPerson(requester)) throw denied();
  if (target.super && !requester.super) throw denied();
};

/** O que um atendente pode mudar no próprio cadastro: nada que dê permissão. */
const PERSONAL_FIELDS = [
  "companyId",
  "name",
  "email",
  "password",
  "farewellMessage",
  "defaultTheme",
  "defaultMenu",
  "defaultTicketsManagerWidth",
  "birthDate"
];

export const personalFieldsOnly = <T extends object>(data: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(data).filter(([key]) => PERSONAL_FIELDS.includes(key))
  ) as Partial<T>;

const SECRET_SETTING = /token|secret|private|chavepix|clientid|password|apikey|^asaas$|^_/i;

/** Chaves de cobrança e arquivos privados: só administrador enxerga. */
export const isSecretSetting = (key: string): boolean => SECRET_SETTING.test(key || "");

/** Pedaço de caminho vindo do cliente: sem barra, ponto ou "..". */
export const safeSegment = (value: unknown): string => {
  if (value === undefined || value === null || value === "") return "";
  const text = String(value);
  if (!/^[\w-]{1,64}$/.test(text)) throw new AppError("Destino de arquivo inválido", 400);
  return text;
};

/** Confere que a pasta final continua dentro da pasta pública. */
export const insideFolder = (root: string, folder: string): boolean => {
  const relative = path.relative(root, folder);
  return !relative.startsWith("..") && !path.isAbsolute(relative);
};
