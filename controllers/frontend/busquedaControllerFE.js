import Meeti from "../../models/Meeti.js";
import Grupos from "../../models/Grupos.js";
import Usuario from "../../models/Usuario.js";

import { Sequelize, Op } from "sequelize";
import moment from "moment";

const resultadosBusqueda = async (req, res, next) => {
  // Leer datos de la URL
  const { categoria, titulo, ciudad, pais } = req.query;

  // Si la categoria esta vacia
  const includeGrupos = { model: Grupos };

  if (categoria) {
    includeGrupos.where = {
      categoriaId: categoria,
    };
  }

  // Filtrar los meetis por los terminos de busqueda
  const meetis = await Meeti.findAll({
    where: {
      titulo: { [Op.iLike]: `%${titulo}%` },
      ciudad: { [Op.iLike]: `%${ciudad}%` },
      pais: { [Op.iLike]: `%${pais}%` },
    },
    include: [
      includeGrupos,
      {
        model: Usuario,
        attributes: ["id", "nombre", "imagen"],
      },
    ],
  });

  // Pasar los resultados a la vista
  res.render("busqueda", {
    nombrePagina: "Resultado Busqueda",
    meetis,
    moment,
  });
};

export { resultadosBusqueda };
