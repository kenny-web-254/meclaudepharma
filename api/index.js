let cachedApp;
let databaseReady = false;

module.exports = async function handler(req, res) {
  try {
    if (!cachedApp) {
      const { app } = await import("../server/dist/app.js");
      cachedApp = app;
    }

    if (!databaseReady && !req.url.startsWith("/api/health")) {
      const { connectDatabase } = await import("../server/dist/config/database.js");
      await connectDatabase();
      databaseReady = true;
    }

    return cachedApp(req, res);
  } catch (error) {
    console.error("PharmaOS API bootstrap failed", error);
    res.statusCode = 500;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ status: "error", message: "API bootstrap failed" }));
  }
};
