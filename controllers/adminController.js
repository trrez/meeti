import Grupos from "../models/Grupos.js";
import Meeti from "../models/Meeti.js";
import moment from "moment";
import { Sequelize, Op } from "sequelize";

const panelAdministracion = async (req, res) => {
  const consultas = [];
  consultas.push(Grupos.findAll({ where: { usuarioId: req.user.id } }));
  consultas.push(
    Meeti.findAll({
      where: {
        usuarioId: req.user.id,
        fecha: { [Op.gte]: moment(new Date()).format("YYYY-MM-DD") },
      },
      order: [["fecha", "DESC"]],
    })
  ),
    consultas.push(
      Meeti.findAll({
        where: {
          usuarioId: req.user.id,
          fecha: { [Op.lt]: moment(new Date()).format("YYYY-MM-DD") },
        },
      })
    );
  const [grupos, meetis, anteriores] = await Promise.all(consultas);
  res.render("administracion", {
    nombrePagina: "Panel de Administración",
    grupos,
    meetis,
    anteriores,
    moment,
  });
};

export { panelAdministracion };
