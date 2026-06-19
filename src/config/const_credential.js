const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

const ENVIRONMENT = process.env.NODE_ENV || "prod";
let appName = "";
switch (ENVIRONMENT) {
  case "staging": {
    console.log("environment : ", ENVIRONMENT);
    if (fs.existsSync(path.join(process.cwd(), "/.env.staging"))) {
      dotenv.config({ path: ".env.staging" });
    } else {
      process.exit(1);
    }
    break;
  }
  case "local": {
    console.log("environment : ", ENVIRONMENT);
    if (fs.existsSync(path.join(process.cwd(), "/.env.local"))) {
      dotenv.config({ path: ".env.local" });
    } else {
      process.exit(1);
    }
    break;
  }
  default: {
    console.log("environment : ", ENVIRONMENT);
    if (fs.existsSync(path.join(process.cwd(), "/.env"))) {
      dotenv.config({ path: ".env" });
      appName = "";
    } else {
      process.exit(1);
    }
  }
}

const credentials = {
  DB_URL: process.env.DB_URL || "mongodb://127.0.0.1:27017/",
  DB_NAME: process.env.DB_NAME || "start11Db",
  appName: appName,
  SECRET_TOKEN: process.env.SECRET_TOKEN,
  BASE_URL: process.env.BASE_URL,
  BASE_URL_LOCAL: process.env.BASE_URL_LOCAL,
  APP_SHORT_NAME: process.env.APP_SHORT_NAME,
  PORT: process.env.PORT || 7777,

  PORT_api: process.env.PORT_api || 3333,
  APP_NAME: process.env.APP_NAME || "Fantasy",
  APP_SHORT_NAME: process.env.APP_SHORT_NAME || "Fantasy",
  DEFAULT_IMAGE_FOR_PRODUCT: "default_product.png",
  DEFAULT_IMAGE_FOR_TICKET: "default_product.png",

  privateKey: process.env.privateKey,


  JWT_ExpireTime: "29 days",
  // g-recaptcha
  SECRETKEY: process.env.SECRETKEY,
  SITEKEY: process.env.SITEKEY,

};
// console.log(`credentials`, credentials);
module.exports = credentials;
