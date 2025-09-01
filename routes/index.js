import express from "express";
import { home } from "../controllers/homeController.js";
import {
  formCrearCuenta,
  crearNuevaCuenta,
  formIniciarSesion,
  confirmarCuenta,
  formEditarPerfil,
  editarPerfil,
  formCambiarPassword,
  cambiarPassword,
  formSubirImagenPerfil,
  subirImagenPerfil,
  subirImagenDePerfil,
} from "../controllers/usuariosController.js";
import {
  autenticarUsuario,
  usuarioAutenticado,
  cerrarSesion,
} from "../controllers/authController.js";
import { panelAdministracion } from "../controllers/adminController.js";
import {
  formNuevoGrupo,
  crearGrupo,
  subirImagen,
  formEditarGrupo,
  editarGrupo,
  formEditarImagen,
  editarImagen,
  formEliminarGrupo,
  eliminarGrupo,
} from "../controllers/gruposController.js";
import {
  formNuevoMeeti,
  sanitizarMeeti,
  crearMeeti,
  formEditarMeeti,
  editarMeeti,
  formEliminarMeeti,
  eliminarMeeti,
} from "../controllers/meetiController.js";
import {
  mostrarMeeti,
  confirmarAsistencia,
  mostrarAsistentes,
  mostrarCategoria,
} from "../controllers/frontend/meetiControllerFE.js";
import { mostrarUsuario } from "../controllers/frontend/usuariosControllerFE.js";
import { mostrarGrupos } from "../controllers/frontend/gruposControllerFE.js";
import {
  agregarComentario,
  eliminarComentario,
} from "../controllers/frontend/comentariosControllerFE.js";
import { resultadosBusqueda } from "../controllers/frontend/busquedaControllerFE.js";

const router = express.Router();

/* AREA PUBLICA */

router.get("/", home);

// Muestra un meeti
router.get("/meeti/:slug", mostrarMeeti);

// Confirma la asistencia a meeti
router.post("/confirmar-asistencia/:slug", confirmarAsistencia);

// Muestra asistentes al meeti
router.get("/asistentes/:slug", mostrarAsistentes);

// Agrega comentarios en el meeti
router.post("/meeti/:id", agregarComentario);

// Elimina comentarios en el meeti
router.post("/eliminar-comentario", eliminarComentario);

// Mostrar perfiles en el frontend
router.get("/usuarios/:id", mostrarUsuario);

// Muestra grupos en el frontend
router.get("/grupos/:id", mostrarGrupos);

// Muestra meetis por categoria
router.get("/categoria/:categoria", mostrarCategoria);

// Añade la busqueda
router.get("/busqueda", resultadosBusqueda);

// Crear y confirmar cuenta
router.get("/crear-cuenta", formCrearCuenta);
router.post("/crear-cuenta", crearNuevaCuenta);
router.get("/confirmar-cuenta/:correo", confirmarCuenta);

// Iniciar sesion
router.get("/iniciar-sesion", formIniciarSesion);
router.post("/iniciar-sesion", autenticarUsuario);

/* AREA PRIVADA */

// Panel de administracion
router.get("/administracion", usuarioAutenticado, panelAdministracion);

// Nuevos Grupos
router.get("/nuevo-grupo", usuarioAutenticado, formNuevoGrupo);
router.post("/nuevo-grupo", usuarioAutenticado, subirImagen, crearGrupo);

// Editar grupos
router.get("/editar-grupo/:grupoId", usuarioAutenticado, formEditarGrupo);
router.post("/editar-grupo/:grupoId", usuarioAutenticado, editarGrupo);

// Editar imagen del grupo
router.get("/imagen-grupo/:grupoId", usuarioAutenticado, formEditarImagen);
router.post(
  "/imagen-grupo/:grupoId",
  usuarioAutenticado,
  subirImagen,
  editarImagen
);

router.get("/eliminar-grupo/:grupoId", usuarioAutenticado, formEliminarGrupo);
router.post("/eliminar-grupo/:grupoId", usuarioAutenticado, eliminarGrupo);

// Nuevos Meeti
router.get("/nuevo-meeti", usuarioAutenticado, formNuevoMeeti);
router.post("/nuevo-meeti", usuarioAutenticado, sanitizarMeeti, crearMeeti);

// Editar Meeti
router.get("/editar-meeti/:id", usuarioAutenticado, formEditarMeeti);
router.post("/editar-meeti/:id", usuarioAutenticado, editarMeeti);

// Eliminar Meeti
router.get("/eliminar-meeti/:id", usuarioAutenticado, formEliminarMeeti);
router.post("/eliminar-meeti/:id", usuarioAutenticado, eliminarMeeti);

// Editar informacion de perfil
router.get("/editar-perfil", usuarioAutenticado, formEditarPerfil);
router.post("/editar-perfil", usuarioAutenticado, editarPerfil);

// Cambiar Pass
router.get("/cambiar-password", usuarioAutenticado, formCambiarPassword);
router.post("/cambiar-password", usuarioAutenticado, cambiarPassword);

// Imagenes de perfil
router.get("/imagen-perfil", usuarioAutenticado, formSubirImagenPerfil);
router.post(
  "/imagen-perfil",
  usuarioAutenticado,
  subirImagenDePerfil,
  subirImagenPerfil
);

// Cerrar sesion
router.get("/cerrar-sesion", usuarioAutenticado, cerrarSesion);

export default router;
