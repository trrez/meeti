import Comentarios from "../../models/Comentarios.js";
import Meeti from "../../models/Meeti.js";

const agregarComentario = async (req, res, next) => {
  const { comentario } = req.body;

  // Crear comentario en la bf
  await Comentarios.create({
    mensaje: comentario,
    usuarioId: req.user.id,
    meetiId: req.params.id,
  });

  // Redireccionar a la misma pagina
  res.redirect(req.get("Referrer"));
  next();
};

const eliminarComentario = async (req, res, next) => {
  // Tomar el id del comentario
  const { comentarioId } = req.body;

  // Consultar el comentario
  const comentario = await Comentarios.findOne({ where: { id: comentarioId } });

  // Verificar si existe el comentario
  if (!comentario) {
    res.status(404).send("Accion no valida.");
    return next();
  }

  // Consultar el meeti del comentario
  const meeti = await Meeti.findOne({ where: { id: comentario.meetiId } });

  // Verificar que quien lo borra sea el creador
  if (comentario.usuarioId === req.user.id || meeti.usuarioId === req.user.id) {
    await Comentarios.destroy({ where: { id: comentario.id } });
    res.status(200).send("Eliminado correctamente");
    return next();
  } else {
    res.status(403).send("Accion no valida.");
    return next();
  }
};

export { agregarComentario, eliminarComentario };
