import Categorias from "../models/Categorias.js";
import Grupos from "../models/Grupos.js";
import Meeti from "../models/Meeti.js";
import Usuarios from "../models/Usuario.js";
import moment from "moment";
import { Sequelize, Op } from "sequelize";

const home = async (req, res) => {
  // Promise para consultas en el home
  const consultas = [];
  consultas.push(Categorias.findAll());
  consultas.push(
    Meeti.findAll({
      attributes: ["slug", "titulo", "fecha", "hora"],
      where: {
        fecha: { [Op.gte]: moment(new Date()).format("YYYY-MM-DD") },
      },
      limit: 3,
      order: [[["fecha", "ASC"]]],
      include: [
        {
          model: Grupos,
          attributes: ["imagen"],
        },
        {
          model: Usuarios,
          attributes: ["nombre", "imagen"],
        },
      ],
    })
  );

  // Extraer y pasar a la vista
  const [categorias, meetis, usuario] = await Promise.all(consultas);

  res.render("home", {
    nombrePagina: "Inicio",
    categorias,
    meetis,
    moment,
  });
};

export { home };
