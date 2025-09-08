import app from "./config/app.js";
import config from "./config/index.js";
import createDebug from "debug";

const debug = createDebug("server");

app.listen(config.port, debug(`Listening on ${config.port}...`));
