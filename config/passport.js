import passport from "passport";
import { Strategy } from "passport-local";
import Usuarios from "../models/Usuario.js";

passport.use(
  new Strategy(
    {
      usernameField: "email",
      passwordField: "password",
    },
    async (email, password, done) => {
      const usuario = await Usuarios.findOne({ where: { email, activo: 1 } });

      // Si el usuario no existe
      if (!usuario)
        return done(null, false, {
          message: "Usuario no encontrado o no verificado",
        });

      // Si existe comprobar su password
      const verificarPass = await usuario.validarPassword(password);

      // Si el password no es correcto
      if (!verificarPass)
        return done(null, false, {
          message: "Contraseña Incorrecta",
        });

      // Si todo es correcto
      return done(null, usuario);
    }
  )
);

passport.serializeUser(function (usuario, cb) {
  cb(null, usuario);
});
passport.deserializeUser(function (usuario, cb) {
  cb(null, usuario);
});

export default passport;
