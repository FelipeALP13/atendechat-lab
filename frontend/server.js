//simple express server to run frontend production build;
const express = require("express");
const path = require("path");
const app = express();
// Impede que outro site coloque o AtendeChat numa moldura.
app.use((req, res, next) => {
	res.setHeader("Content-Security-Policy", "frame-ancestors 'self'");
	next();
});
app.use(express.static(path.join(__dirname, "build")));
app.get("/*", function (req, res) {
	res.sendFile(path.join(__dirname, "build", "index.html"));
});
app.listen(3005);

