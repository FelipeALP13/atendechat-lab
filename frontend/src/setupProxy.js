// Usado só pelo servidor de desenvolvimento do CRA: impede que outro site
// coloque o AtendeChat numa moldura (o mesmo cabeçalho está em server.js).
module.exports = (app) => {
  app.use((req, res, next) => {
    res.setHeader("Content-Security-Policy", "frame-ancestors 'self'");
    next();
  });
};
