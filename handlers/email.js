import dotenv from "dotenv";
dotenv.config({ path: ".env" });
import nodemailer from "nodemailer";

const enviarEmail = async (datos) => {
  let transport = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const { url, subject, archivo, usuario } = datos;
  const { email } = usuario;

  // Enviar el email
  await transport.sendMail({
    from: "Meeti <noreply@meeti.com>",
    to: email,
    subject: subject,
    text: archivo,
    html: `
        <h1 style="
                text-align: center;
                font-family: Arial, Helvetica;
                ">Confirma tu cuenta <h1>
        <p style="font-family: Arial, Helvertica;"> Hola, estas a un paso de comenzar a crear una comunidad en Meeti, solo debes confirmar tu cuenta en el siguiente enlace:  </p>
        <a style="
            display: block;
            font-family: Arial, Helvetica;
            padding: 1rem;
            background-color: #00C897;
            color: white;
            text-transform: uppercase;
            text-align: center;
            text-decoration: none;
        " href="${url}"> Confirma tu cuenta </a>
        <p style="font-family: Arial, Helvertica;">Sino puedes acceder a este enlace, visita: "${url}" </p>
        <p style="font-family: Arial, Helvertica;">Si no solicitaste este email puedes ignorarlo </p>
    `,
  });
};

export default enviarEmail;
