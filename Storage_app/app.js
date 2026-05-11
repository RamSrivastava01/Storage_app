import express from "express";
import { createWriteStream } from "fs";
import { readdir, rename, rm, stat } from "fs/promises";
import cors from "cors";
import { dir } from "console";
import path from "path";

const app = express();

app.use(express.json());
app.use(cors());

// Read
app.get("/directory/{*dirname}", async (req, res) => {
   let { dirname } = req.params;
   dirname = path.join(...dirname);
   console.log(dirname)
   const fullDirPath = `./storage/${dirname ? dirname : ""}`;
   const filesList = await readdir(fullDirPath);
   const resData = [];
   for (const item of filesList) {
      const stats = await stat(`${fullDirPath}/${item}`);
      resData.push({ name: item, isDirectory: stats.isDirectory() });
   }
   res.json(resData);
});

// Create
app.post("/files/:filename", (req, res) => {
   const writeStream = createWriteStream(`./storage/${req.params.filename}`);
   req.pipe(writeStream);
   req.on("end", () => {
      res.json({ message: "File Uploaded" });
   });
});

app.get("/files/*dirname", (req, res) => {
   let { dirname } = req.params;
   console.log(dirname)
   dirname = path.join(...dirname)
   console.log("dirname===>>", dirname)


   if (req.query.action === "download") {
      res.set("Content-Disposition", "attachment");
      console.log("query", req.query)
   }
   res.sendFile(`${import.meta.dirname}/storage/${dirname}`);
});

// Update
app.patch("/files/:filename", async (req, res) => {
   const { filename } = req.params;
   await rename(`./storage/${filename}`, `./storage/${req.body.newFilename}`);
   res.json({ message: "Renamed" });
});

// Delete
app.delete("/files/:filename", async (req, res) => {
   const { filename } = req.params;
   const filePath = `./storage/${filename}`;
   try {
      await rm(filePath);
      res.json({ message: "File Deleted Successfully" });
   } catch (err) {
      res.status(404).json({ message: "File Not Found!" });
   }
});

app.listen(8080, () => {
   console.log(`Server Started`);
});
