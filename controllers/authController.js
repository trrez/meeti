import passport from "../config/passport.js";

const autenticarUsuario = passport.authenticate("local", {
  successRedirect: "/administracion",
  failureRedirect: "/iniciar-sesion",
  failureFlash: true,
  badRequestMessage: "Ambos campos son obligatorios",
});

// Revisa si el usuario esta autentificado
const usuarioAutenticado = (req, res, next) => {
  // Si el usuario esta autenticado
  if (req.isAuthenticated()) {
    return next();
  }

  // Si no esta autenticado
  return res.redirect("/iniciar-sesion");
};

const cerrarSesion = async (req, res, next) => {
  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    req.flash("exito", "Cerraste sesion correctamente");
    res.redirect("/iniciar-sesion");
    next();
  });
};

export { autenticarUsuario, usuarioAutenticado, cerrarSesion };
