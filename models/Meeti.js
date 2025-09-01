import { Sequelize } from "sequelize";
import db from "../config/db.js";
import slug from "slug";
import shortid from "shortid";

import Usuarios from "./Usuario.js";
import Grupos from "./Grupos.js";

const Meeti = db.define(
  "meeti",
  {
    id: {
      type: Sequelize.UUID,
      primaryKey: true,
      allowNull: false,
    },
    titulo: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "El titulo no puede ir vacio",
        },
      },
    },
    slug: {
      type: Sequelize.STRING,
    },
    invitado: Sequelize.STRING,
    cupo: {
      type: Sequelize.INTEGER,
      defaultValue: 0,
    },
    descripcion: {
      type: Sequelize.TEXT,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Agrega una descripcion al meeti",
        },
      },
    },
    fecha: {
      type: Sequelize.DATEONLY,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Agrega una fecha al meeti",
        },
      },
    },
    hora: {
      type: Sequelize.TIME,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Agrega una hora al meeti",
        },
      },
    },
    direccion: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Agrega una direccion al meeti",
        },
      },
    },
    ciudad: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Agrega una ciudad al meeti",
        },
      },
    },
    estado: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Agrega una region al meeti",
        },
      },
    },
    pais: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Agrega un pais al meeti",
        },
      },
    },
    ubicacion: {
      type: Sequelize.GEOMETRY("POINT"),
    },
    interesados: {
      type: Sequelize.ARRAY(Sequelize.INTEGER),
      defaultValue: [],
    },
  },
  {
    hooks: {
      async beforeCreate(meeti) {
        const url = slug(meeti.titulo).toLowerCase();
        meeti.slug = `${url}-${shortid.generate()}`;
      },
    },
  }
);
Meeti.belongsTo(Usuarios);
Meeti.belongsTo(Grupos);

export default Meeti;
