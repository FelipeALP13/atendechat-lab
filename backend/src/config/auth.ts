// Em produção, nunca assinar sessões com os segredos de exemplo do código.
if (process.env.NODE_ENV === "production" && !(process.env.JWT_SECRET && process.env.JWT_REFRESH_SECRET)) {
  throw new Error("Defina JWT_SECRET e JWT_REFRESH_SECRET no ambiente.");
}

export default {
  secret: process.env.JWT_SECRET || "mysecret",
  expiresIn: "8h",
  refreshSecret: process.env.JWT_REFRESH_SECRET || "myanothersecret",
  refreshExpiresIn: "30d"
};
