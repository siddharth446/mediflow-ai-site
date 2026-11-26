import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

app.use((req, res, next) => {
  if (/^\/(server\.js|package(-lock)?\.json|\.env.*)/i.test(req.path)) {
    return res.status(404).send("Not found");
  }
  next();
});

app.use(express.static(path.join(__dirname, "public"), { dotfiles: "ignore" }));
app.use(express.static(__dirname, { index: "index.html", dotfiles: "ignore" }));

app.use((req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`MediFlow AI listening on http://${HOST}:${PORT}`);
});
