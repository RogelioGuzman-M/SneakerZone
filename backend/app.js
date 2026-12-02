import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import rutas from "./routers/rutas.js";
import { crearError, manejadorErrores } from "./middleware/errores.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 3000;
const origenFrontend = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(
  cors({
    origin: origenFrontend,
    credentials: true,
  })
);
app.use(express.json());

app.get("/", (_request, response) => {
  response.json({ message: "SneakerZone API" });
});

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

// Montaje único bajo /api
app.use("/api", rutas);

// 404 uniforme para rutas inexistentes
app.use((_req, _res, next) => {
  next(crearError(404, "La ruta solicitada no existe.", "RUTA_NO_ENCONTRADA"));
});

// Manejo uniforme de errores (siempre antes de listen)
app.use(manejadorErrores);

app.listen(port, () => {
  console.log(`SneakerZone API running on http://localhost:${port}`);
});