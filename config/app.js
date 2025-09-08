import express from "express";
import path from "path";
import fs from "fs";
import createError from "http-errors";
import helmet from "helmet";
import logger from "morgan";
import cookieParser from "cookie-parser";
import compression from "compression";
import routes from "./routes.js";
import { bot, chatId } from "./telegram-bot.js";

const app = express();
const accessLogStream = fs.createWriteStream(
  path.join(process.cwd(), "log", "access.log"),
  { flags: "a" },
);

app.set("views", path.join(process.cwd(), "./app/views"));
app.set("view engine", "hbs");

app.use(helmet());
app.use(logger("tiny", { stream: accessLogStream }));
app.use(cookieParser());
app.use(compression());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use("/", routes);

app.use(function (_req, _res, next) {
  next(createError(404));
});

app.use(async function (err, req, res, _next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") !== "production" ? err : {};

  res.status(err.status || 500);
  res.render("error");

  if (process.env.NODE_ENV === "production") {
    await bot.telegram.sendMessage(chatId, err);
  }
});

export default app;
