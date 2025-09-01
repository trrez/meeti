import Usuarios from "../models/Usuario.js";
import { check, validationResult } from "express-validator";
import enviarEmail from "../handlers/email.js";

import multer from "multer";
import shortid from "shortid";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Verifica y crea el directorio 'uploads' si no existe
const uploadDir = path.join(__dirname, "../public/uploads/usuarios");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const formCrearCuenta = (req, res) => {
  res.render("crear-cuenta", {
    nombrePagina: "Crear Cuenta",
  });
};

const crearNuevaCuenta = async (req, res) => {
  const usuario = req.body;

  await check("confirmar")
    .notEmpty()
    .withMessage("El password confirmado no puede ir vacio")
    .run(req);
  await check("confirmar")
    .equals(req.body.password)
    .withMessage("Las passwords no coinciden.")
    .run(req);

  // Leer los errores de express
  let erroresExpress = validationResult(req).array();

  // Verificar  que el resultado este vacio
  if (erroresExpress.length > 0) {
    // Errores
    const errExp = erroresExpress.map((err) => err.msg);
    errExp.forEach((err) => req.flash("error", err));
    return res.redirect("/crear-cuenta");
  }

  try {
    await Usuarios.create(usuario);

    // Url de consfirmacion
    const url = `http://${req.headers.host}/confirmar-cuenta/${usuario.email}`;

    // Enviar email de confirmacion
    enviarEmail({
      usuario,
      url,
      subject: "Confirma tu cuenta en Meeti",
      archivo: "confirmar-cuenta",
    });

    req.flash("exito", "Confirma tu cuenta en tu email");
    res.redirect("/iniciar-sesion");
  } catch (error) {
    let erroresSequelize = [];

    // extraer unicamente los errores de express-validator
    const errExp = erroresExpress.map((err) => err.msg);

    if (Array.isArray(error.errors) && error.errors.length) {
      erroresSequelize = error.errors.map((err) => {
        if (
          err.type === "unique violation" ||
          err.validatorKey === "not_unique"
        ) {
          return "El email ya está registrado";
        }
        return err.message;
      });
    } else if (error.name === "SequelizeUniqueConstraintError") {
      erroresSequelize.push("El email ya está registrado");
    } else {
      erroresSequelize.push("Error inesperado al crear el usuario");
    }

    const listaErrores = [...errExp, ...erroresSequelize];

    listaErrores.forEach((err) => req.flash("error", err));
    res.redirect("/crear-cuenta");
  }
};

// Confirmar la suscripcion del usuario
const confirmarCuenta = async (req, res, next) => {
  // Verificar si el usuario existe
  const usuario = await Usuarios.findOne({
    where: { email: req.params.correo },
  });

  // Si no existe redireccionar
  if (!usuario) {
    req.flash("error", "No existe esa cuenta");
    res.redirect("/crear-cuenta");
    return next();
  }

  // Si existe, confirmar suscripcion y guardar en la BD
  usuario.activo = 1;
  await usuario.save();

  req.flash("exito", "La cuenta se ha confirmado, ya puedes iniciar sesión");
  res.redirect("/iniciar-sesion");
};

const formIniciarSesion = (req, res) => {
  res.render("iniciar-sesion", {
    nombrePagina: "Iniciar Sesión",
  });
};

const formEditarPerfil = async (req, res) => {
  const usuario = await Usuarios.findByPk(req.user.id);
  res.render("editar-perfil", {
    nombrePagina: `Editar perfil`,
    usuario,
  });
};

const editarPerfil = async (req, res) => {
  await check("nombre")
    .notEmpty()
    .withMessage("El nombre no puede ir vacio")
    .run(req);
  await check("email")
    .notEmpty()
    .withMessage("El email no puede ir vacio")
    .run(req);
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    errores.array().forEach((err) => req.flash("error", err.msg));
    return res.redirect("/administracion");
  }

  const usuario = await Usuarios.findByPk(req.user.id);
  // Leer datos del form
  const { nombre, descripcion, email } = req.body;
  usuario.nombre = nombre;
  usuario.descripcion = descripcion;
  usuario.email = email;

  try {
    await usuario.save();
    req.flash("exito", "Usuario editado correctamente");
    res.redirect("/administracion");
  } catch (error) {}
};

const formCambiarPassword = (req, res) => {
  res.render("cambiar-password", {
    nombrePagina: "Cambiar Password",
  });
};

// Revisa si el password anterior es correcto y lo modifica por uno nuevo
const cambiarPassword = async (req, res, next) => {
  const usuario = await Usuarios.findByPk(req.user.id);

  // Verificar que el password anterior sea correcto
  if (!usuario.validarPassword(req.body.anterior)) {
    req.flash("error", "El password es incorrecto");
    res.redirect("/cambiar-password");
    return next();
  }

  // Si el password es correcto, hashear el nuevo
  const hash = usuario.hashPassword(req.body.nuevo);

  // Asignar el password al usuario
  usuario.password = hash;

  // Guardar en la base de datos
  // Redireccionar
  try {
    await usuario.save();
    req.flash("exito", "Password modificado correctamente.");
    res.redirect("/administracion");
  } catch (error) {
    console.log(error);
    req.flash("error", error);
    res.redirect("/administracion");
  }
};

const formSubirImagenPerfil = async (req, res) => {
  const usuario = await Usuarios.findByPk(req.user.id);
  res.render("imagen-perfil", {
    nombrePagina: `Cambiar imagen de perfil`,
    usuario,
  });
};

const configuracionMulter = {
  limit: { fileSize: 1000000 },
  storage: multer.diskStorage({
    destination: (req, file, next) => {
      next(null, path.join(__dirname + "/../public/uploads/usuarios"));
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

const subirImagenDePerfil = (req, res, next) => {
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

// Modifica la imagen en la bd y elimina la anterior
const subirImagenPerfil = async (req, res) => {
  const usuario = await Usuarios.findByPk(req.user.id);

  if (!usuario) {
    req.flash("error", "Operacion no valida");
    res.redirect("/administracion");
    return next();
  }

  // Veribicar que el archivo sea nuevo
  if (req.file) {
    console.log(req.file.filename);
  }

  // revisar que exista un archivo anterior
  if (usuario.imagen) {
    console.log(usuario.imagen);
  }

  // Si hay imagen anterior, eliminarla
  if (req.file && usuario.imagen) {
    const imagenAnteriorPath =
      __dirname + `/../public/uploads/usuarios/${usuario.imagen}`;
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
    usuario.imagen = req.file.filename;
  }

  // Guardar en BD
  await usuario.save();
  req.flash("exito", "Imagen actualizada correctamente");
  res.redirect("/administracion");
};

export {
  formCrearCuenta,
  crearNuevaCuenta,
  formIniciarSesion,
  confirmarCuenta,
  formEditarPerfil,
  editarPerfil,
  formCambiarPassword,
  cambiarPassword,
  formSubirImagenPerfil,
  subirImagenDePerfil,
  subirImagenPerfil,
};
