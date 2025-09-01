import Categorias from "../models/Categorias.js";
import Grupos from "../models/Grupos.js";
import { body } from "express-validator";
import { uuid } from "uuidv4";

/* Implementacion Multer y direccion de archivo */
import multer from "multer";
import shortid from "shortid";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Verifica y crea el directorio 'uploads' si no existe
const uploadDir = path.join(__dirname, "../public/uploads/grupos");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const configuracionMulter = {
  limit: { fileSize: 1000000 },
  storage: multer.diskStorage({
    destination: (req, file, next) => {
      next(null, path.join(__dirname + "/../public/uploads/grupos"));
    },
    filename: (req, file, next) => {
      const extension = file.mimetype.split("/")[1];
      next(null, `${shortid.generate()}.${extension}`);
    },
  }),
  fileFilter(req, file, next) {
    if (
      file.mimetype === "image/jpeg" ||
      file.mimetype === "image/png" ||
      file.mimetype === "image/jpg"
    ) {
      // El formato es valido
      next(null, true);
    } else {
      // El formato no es valido
      next(new Error("Formato no valido"), false);
    }
  },
};

const upload = multer(configuracionMulter).single("imagen");

const subirImagen = (req, res, next) => {
  upload(req, res, function (error) {
    if (error) {
      if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
          req.flash("error", "El Archivo es muy grande");
        } else {
          req.flash("error", error.message);
        }
      } else if (error.hasOwnProperty("message")) {
        req.flash("error", error.message);
      }
      res.redirect(req.get("Referer"));
      return;
    } else {
      next();
    }
  });
};

const formNuevoGrupo = async (req, res) => {
  const categorias = await Categorias.findAll();
  res.render("nuevo-grupo", {
    nombrePagina: "Crear Nuevo Grupo",
    categorias,
  });
};

const crearGrupo = async (req, res) => {
  // Sanatizar
  body("nombre").trim().escape();
  body("url").trim().escape().isURL().withMessage("URL inválida");
  const grupo = req.body;

  // Almacena el usuario autenticado como el creador del grupo
  grupo.usuarioId = req.user.id;

  // Leer la imagen
  if (req.file) {
    grupo.imagen = req.file.filename;
  }

  grupo.id = uuid();

  try {
    await Grupos.create(grupo);
    req.flash("exito", "Grupo creado correctamente");
    res.redirect("/administracion");
  } catch (error) {
    const erroresSequelize = error.errors.map((err) => err.message);
    req.flash("error", erroresSequelize);
    res.redirect("/nuevo-grupo");
  }
};

const formEditarGrupo = async (req, res) => {
  const consultas = [];
  consultas.push(Grupos.findByPk(req.params.grupoId));
  consultas.push(Categorias.findAll());

  // Promise con await
  const [grupo, categorias] = await Promise.all(consultas);

  res.render("editar-grupo", {
    nombrePagina: `Editar Grupo: ${grupo.nombre}`,
    grupo,
    categorias,
  });
};

const editarGrupo = async (req, res, next) => {
  const grupo = await Grupos.findOne({
    where: { id: req.params.grupoId, usuarioId: req.user.id },
  });

  // Si no existe el grupo o no es del usuario autenticado
  if (!grupo) {
    req.flash("error", "Operacion no valida");
    res.redirect("/administracion");
    return next();
  }

  // leer y guardar cambios
  const { nombre, categoriaId, url, descripcion } = req.body;
  grupo.nombre = nombre;
  grupo.categoriaId = categoriaId;
  grupo.url = url;
  grupo.descripcion = descripcion;
  await grupo.save();
  req.flash("exito", "Cambios guardados correctamente");
  res.redirect("/administracion");
};

const formEditarImagen = async (req, res) => {
  const grupo = await Grupos.findOne({
    where: { id: req.params.grupoId, usuarioId: req.user.id },
  });
  res.render("imagen-grupo", {
    nombrePagina: `Editar Imagen grupo: ${grupo.nombre}`,
    grupo,
  });
};

// Modifica la imagen en la bd y elimina la anterior
const editarImagen = async (req, res) => {
  const grupo = await Grupos.findOne({
    where: { id: req.params.grupoId, usuarioId: req.user.id },
  });

  if (!grupo) {
    req.flash("error", "Operacion no valida");
    res.redirect("/administracion");
    return next();
  }

  // Veribicar que el archivo sea nuevo
  if (req.file) {
    console.log(req.file.filename);
  }

  // revisar que exista un archivo anterior
  if (grupo.imagen) {
    console.log(grupo.imagen);
  }

  // Si hay imagen anterior, eliminarla
  if (req.file && grupo.imagen) {
    const imagenAnteriorPath =
      __dirname + `/../public/uploads/grupos/${grupo.imagen}`;
    console.log("Ruta de imagen a borrar:", imagenAnteriorPath);
    // Eliminar con filesystem
    try {
      fs.unlinkSync(imagenAnteriorPath);
    } catch (error) {
      console.log(error);
    }
  }

  // si hay imagen nueva, la guardamos
  if (req.file) {
    grupo.imagen = req.file.filename;
  }

  // Guardar en BD
  await grupo.save();
  req.flash("exito", "Imagen actualizada correctamente");
  res.redirect("/administracion");
};

const formEliminarGrupo = async (req, res) => {
  const grupo = await Grupos.findOne({
    where: { id: req.params.grupoId, usuarioId: req.user.id },
  });

  if (!grupo) {
    req.flash("error", "Operacion no valida");
    res.redirect("/administracion");
    return;
  }

  res.render("eliminar-grupo", {
    nombrePagina: `Eliminar Grupo: ${grupo.nombre}`,
  });
};

const eliminarGrupo = async (req, res) => {
  const grupo = await Grupos.findOne({
    where: { id: req.params.grupoId, usuarioId: req.user.id },
  });

  if (!grupo) {
    req.flash("error", "Operacion no valida");
    res.redirect("/administracion");
    return;
  }

  // Si hay imagen, eliminarla
  if (grupo.imagen) {
    const imagenAnteriorPath =
      __dirname + `/../public/uploads/grupos/${grupo.imagen}`;
    console.log("Ruta de imagen a borrar:", imagenAnteriorPath);
    // Eliminar con filesystem
    try {
      fs.unlinkSync(imagenAnteriorPath);
    } catch (error) {
      console.log(error);
    }
  }

  // Eliminar el grupo
  await grupo.destroy({ where: { id: req.params.grupoId } });
  req.flash("exito", "Grupo eliminado correctamente");
  res.redirect("/administracion");
};

export {
  formNuevoGrupo,
  crearGrupo,
  subirImagen,
  formEditarGrupo,
  editarGrupo,
  formEditarImagen,
  editarImagen,
  formEliminarGrupo,
  eliminarGrupo,
};
