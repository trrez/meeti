import Grupos from "../models/Grupos.js";
import Meeti from "../models/Meeti.js";
import { check, validationResult } from "express-validator";
import { uuid } from "uuidv4";

const formNuevoMeeti = async (req, res) => {
  const grupos = await Grupos.findAll({ where: { usuarioId: req.user.id } });
  res.render("nuevo-meeti", {
    nombrePagina: "Crear Nuevo Meeti",
    grupos,
  });
};

const sanitizarMeeti = (req, res, next) => {
  // Sanitizar los campos
  check("titulo").notEmpty().trim().escape();
  check("invitado").trim().escape();
  check("cupo").trim().escape();
  check("fecha").notEmpty().trim().escape();
  check("hora").notEmpty().trim().escape();
  check("direccion").notEmpty().trim().escape();
  check("ciudad").notEmpty().trim().escape();
  check("estado").notEmpty().trim().escape();
  check("pais").notEmpty().trim().escape();
  check("lat").notEmpty().trim().escape();
  check("lng").notEmpty().trim().escape();
  check("grupoId").notEmpty().trim().escape();

  // Leer los errores de express
  let erroresExpress = validationResult(req).array();

  // Verificar  que el resultado este vacio
  if (erroresExpress.length > 0) {
    // Errores
    const errExp = erroresExpress.map((err) => err.msg);
    errExp.forEach((err) => req.flash("error", err));
  }
  next();
};

const crearMeeti = async (req, res) => {
  const meeti = req.body;

  // Asignar el usuario
  meeti.usuarioId = req.user.id;

  // Almacena la ubicacion con un point
  const point = {
    type: "Point",
    coordinates: [parseFloat(req.body.lng), parseFloat(req.body.lat)], // orden: lng, lat
  };

  meeti.ubicacion = point;
  // cupo opcional
  if (req.body.cupo === "") {
    meeti.cupo = 0;
  }

  meeti.id = uuid();

  // Almacenar en la bd
  try {
    await Meeti.create(meeti);
    req.flash("exito", "Meeti creado correctamente");
    res.redirect("/administracion");
  } catch (error) {
    let erroresSequelize = [];

    if (error.errors && Array.isArray(error.errors)) {
      erroresSequelize = error.errors.map((err) => err.message);
    } else {
      erroresSequelize = [
        error.message || "Error inesperado al crear el Meeti",
      ];
    }

    req.flash("error", erroresSequelize);
    res.redirect("/nuevo-meeti");
  }
};

const formEditarMeeti = async (req, res, next) => {
  const consultas = [];
  consultas.push(Grupos.findAll({ where: { usuarioId: req.user.id } }));
  consultas.push(Meeti.findByPk(req.params.id));
  // Retornar un promise
  const [grupos, meetis] = await Promise.all(consultas);

  if (!grupos || !meetis) {
    req.flash("error", "Operacion no valida");
    res.redirect("/administracion");
    return next();
  }

  res.render("editar-meeti", {
    nombrePagina: `Editar Meeti: ${meetis.titulo}`,
    grupos,
    meetis,
  });
};

const editarMeeti = async (req, res, next) => {
  const meeti = await Meeti.findOne({
    where: { id: req.params.id, usuarioId: req.user.id },
  });

  if (!meeti) {
    req.flash("error", "Operacion no valida");
    res.redirect("/administracion");
    return next();
  }

  // Asignar los valores
  const {
    grupoId,
    titulo,
    invitado,
    fecha,
    hora,
    cupo,
    descripcion,
    direccion,
    ciudad,
    estado,
    pais,
    lat,
    lng,
  } = req.body;

  meeti.grupoId = grupoId;
  meeti.titulo = titulo;
  meeti.invitado = invitado;
  meeti.fecha = fecha;
  meeti.hora = hora;
  meeti.cupo = cupo;
  meeti.descripcion = descripcion;
  meeti.direccion = direccion;
  meeti.ciudad = ciudad;
  meeti.estado = estado;
  meeti.pais = pais;

  // Asignar el point ( ubicacion )
  const point = {
    type: "Point",
    coordinates: [parseFloat(lng), parseFloat(lat)],
  };
  meeti.ubicacion = point;

  // Almacenar en la bd
  try {
    await meeti.save();
    req.flash("exito", "El meeti se edito correctamente");
    res.redirect("/administracion");
  } catch (error) {
    console.log(error);
  }
};

const formEliminarMeeti = async (req, res) => {
  const meeti = await Meeti.findOne({
    where: { id: req.params.id, usuarioId: req.user.id },
  });

  if (!meeti) {
    req.flash("error", "Operacion no valida");
    res.redirect("/administracion");
    return;
  }

  res.render("eliminar-meeti", {
    nombrePagina: `Eliminar Meeti: ${meeti.titulo}`,
  });
};

const eliminarMeeti = async (req, res) => {
  const meeti = await Meeti.findOne({
    where: { id: req.params.id, usuarioId: req.user.id },
  });

  if (!meeti) {
    req.flash("error", "Operacion no valida");
    res.redirect("/administracion");
    return;
  }

  // Eliminar el meeti
  await meeti.destroy({ where: { id: req.params.id } });
  req.flash("exito", "Grupo eliminado correctamente");
  res.redirect("/administracion");
};

export {
  formNuevoMeeti,
  sanitizarMeeti,
  crearMeeti,
  formEditarMeeti,
  editarMeeti,
  formEliminarMeeti,
  eliminarMeeti,
};
