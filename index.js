import express from "express";
import expressLayouts from "express-ejs-layouts";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });
import router from "./routes/index.js";
import path from "path";
import db from "./config/db.js";
import flash from "connect-flash";
import session from "express-session";
import cookieParser from "cookie-parser";
import passport from "./config/passport.js";

// Importar modelos
import Categorias from "./models/Categorias.js";
import Usuarios from "./models/Usuario.js";
import Grupos from "./models/Grupos.js";
import Meeti from "./models/Meeti.js";
import Comentarios from "./models/Comentarios.js";

// Conectar a la base de datos
(async () => {
  try {
    await db.sync();
    console.log("Conectado a la base de datos");
  } catch (error) {
    console.error("Error al conectar a la base de datos:", error);
  }
})();

// Crear __dirname manualmente
const __dirname = import.meta.dirname;

// Aplicacion Principal
const app = express();

// Body parser, leer formularios
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Habilitar EJS como template engine
app.use(expressLayouts);
app.set("view engine", "ejs");

// Ubicacion vistas
app.set("views", path.join(__dirname, "./views"));

// Habilitar archivos estaticos
app.use(express.static(path.join(__dirname, "./public")));

// Habilitar cookie parser
app.use(cookieParser());

// Crear la sesion
app.use(
  session({
    secret: process.env.SECRET,
    key: process.env.KEY,
    resave: false,
    saveUninitialized: false,
  })
);

// Iniciar passport
app.use(passport.initialize());
app.use(passport.session());

// Agrega flash messages
app.use(flash());

// Middleware (usuario logueado, flash messages, fecha actual)
app.use((req, res, next) => {
  res.locals.usuario = { ...req.user } || null;
  res.locals.mensajes = {
    error: req.flash("error"),
    exito: req.flash("exito"),
  };
  const fecha = new Date();
  res.locals.year = fecha.getFullYear();
  next();
});

// Routes
app.use("/", router);

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log("Escuchando en puerto:", port);
});
