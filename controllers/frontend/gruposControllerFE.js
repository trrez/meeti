import Grupos from "../../models/Grupos.js";
import Meeti from "../../models/Meeti.js";
import moment from "moment";

const mostrarGrupos = async (req, res, next) => {
  const consultas = [];

  consultas.push(Grupos.findOne({ where: { id: req.params.id } }));
  consultas.push(
    Meeti.findAll({
      where: { grupoId: req.params.id },
      order: [["fecha", "ASC"]],
    })
  );

  const [grupo, meetis] = await Promise.all(consultas);

  console.log(grupo);

  // Si no hay grupo
  if (!grupo) {
    res.redirect("/");
    return next();
  }

  // Mostrar la vista
  res.render("mostrar-grupo", {
    nombrePagina: `Informacion grupo: ${grupo.nombre}`,
    grupo,
    meetis,
    moment,
  });
};

export { mostrarGrupos };
