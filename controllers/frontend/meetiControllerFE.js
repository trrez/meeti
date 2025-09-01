import Meeti from "../../models/Meeti.js";
import Grupos from "../../models/Grupos.js";
import Usuario from "../../models/Usuario.js";
import Categorias from "../../models/Categorias.js";
import Comentarios from "../../models/Comentarios.js";
import moment from "moment";
import { Sequelize, Op } from "sequelize";

const mostrarMeeti = async (req, res) => {
  const meeti = await Meeti.findOne({
    where: { slug: req.params.slug },
    include: [
      {
        model: Grupos,
      },
      {
        model: Usuario,
        attributes: ["id", "nombre", "imagen"],
      },
    ],
  });

  // Si no existe
  if (!meeti) {
    res.redirect("/");
  }

  // Consultar por meetis cercanos
  const ubicacion = Sequelize.literal(
    `ST_GeomFromText( ' POINT( ${meeti.ubicacion.coordinates[0]} ${meeti.ubicacion.coordinates[1]} )' )`
  );

  // _ST_DISTANCE_Sphere = Retorna una linea en metros
  const distancia = Sequelize.fn(
    "ST_DistanceSphere",
    Sequelize.col("ubicacion"),
    ubicacion
  );

  // Encontrar meetis cercanos
  const cercanos = await Meeti.findAll({
    order: [[distancia, "ASC"]], // Los ordena del mas cercano al lejano
    where: Sequelize.where(distancia, { [Op.lte]: 2000 }), // 2 mil metros o 2km
    limit: 3,
    offset: 1,
    include: [
      {
        model: Grupos,
      },
      {
        model: Usuario,
        attributes: ["id", "nombre", "imagen"],
      },
    ],
  });

  // Consultar despues de verificar que existe el meeti
  const comentarios = await Comentarios.findAll({
    where: { meetiId: meeti.id },
    include: [
      {
        model: Usuario,
        attributes: ["id", "nombre", "imagen"],
      },
    ],
  });

  res.render("mostrar-meeti", {
    nombrePagina: `Meeti: ${meeti.titulo}`,
    meeti,
    comentarios,
    cercanos,
    moment,
  });
};

// Confirma o cancela si el usuario asistira o no
const confirmarAsistencia = async (req, res) => {
  const { accion } = req.body;

  if (accion === "confirmar") {
    // Agrega el usuario
    Meeti.update(
      {
        interesados: Sequelize.fn(
          "array_append",
          Sequelize.col("interesados"),
          req.user.id
        ),
      },
      { where: { slug: req.params.slug } }
    );

    // Mensaje
    res.send("Has confirmado tu asistencia.");
  } else {
    // Cancela la asistencia
    Meeti.update(
      {
        interesados: Sequelize.fn(
          "array_remove",
          Sequelize.col("interesados"),
          req.user.id
        ),
      },
      { where: { slug: req.params.slug } }
    );

    // Mensaje
    res.send("Has cancelado tu asistencia.");
  }
};

const mostrarAsistentes = async (req, res) => {
  const meeti = await Meeti.findOne({
    where: { slug: req.params.slug },
    attributes: ["interesados"],
  });

  // Extraer interesados
  const { interesados } = meeti;

  const asistentes = await Usuario.findAll({
    attributes: ["nombre", "imagen"],
    where: { id: interesados },
  });

  res.render("asistentes-meeti", {
    nombrePagina: "Listado Asistentes Meeti",
    asistentes,
  });
};

// Muestra los meetis agrupados por categorias
const mostrarCategoria = async (req, res, next) => {
  const categoria = await Categorias.findOne({
    attributes: ["id", "nombre"],
    where: { slug: req.params.categoria },
  });
  const meetis = await Meeti.findAll({
    order: [
      ["fecha", "ASC"],
      ["hora", "ASC"],
    ],
    include: [
      {
        model: Grupos,
        where: { categoriaId: categoria.id },
      },
      {
        model: Usuario,
      },
    ],
  });

  res.render("categoria", {
    nombrePagina: `Categoria; ${categoria.nombre}`,
    categoria,
    meetis,
    moment,
  });
};

export {
  mostrarMeeti,
  confirmarAsistencia,
  mostrarAsistentes,
  mostrarCategoria,
};
