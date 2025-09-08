const env = process.env.NODE_ENV || "development";

const config = {
  development: {
    db: "dev.db",
    port: 3000,
  },
  production: {
    db: process.env.DB,
    port: process.env.PORT,
  },
};

export default config[env];
