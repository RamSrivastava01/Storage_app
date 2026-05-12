import express from "express";
import { createWriteStream } from "fs";
import { mkdir, readdir, rename, rm, stat } from "fs/promises";
import cors from "cors";
import path, { dirname, join } from "path";


const app = express();

app.use(express.json());
app.use(cors());


app.get("/directory/{*dirname}", async (req, res) => {

   try {


      const dirname = req.params.dirname || "";

      const fullDirPath = path.join("./storage", ...dirname);

      const filesList = await readdir(fullDirPath);

      const resData = [];

      for (const item of filesList) {

         const itemPath = path.join(fullDirPath, item);

         const stats = await stat(itemPath);

         resData.push({
            name: item,
            isDirectory: stats.isDirectory(),
         });
      }

      res.json(resData);

   } catch (err) {

      console.error(err);

      res.status(500).json({
         message: "Error Reading Directory",
      });
   }
});

//  >======== Creating Directory======<
app.post("/directory/{*dirname}", async (req, res) => {
   try {
      const { dirname } = req.params
      console.log("from post method directory", dirname)
      await mkdir(path.join("./storage", ...dirname))
      res.send("Folder Created Successfully").status(200)
   } catch (error) {
      console.log(error.message)
      res.send(error.message)
   }
})



app.post("/files/{*dirname}", (req, res) => {

   try {

      const { dirname } = req.params



      const filePath = path.join(
         "./storage",
         ...dirname
      );

      const writeStream = createWriteStream(filePath);

      req.pipe(writeStream);

      req.on("end", () => {

         res.json({
            message: "File Uploaded",
         });
      });

   } catch (err) {

      console.error(err);

      res.status(500).json({
         message: "Upload Failed",
      });
   }
});

app.get("/files/*dirname", (req, res) => {

   try {

      const dirname = req.params.dirname;

      const filePath = path.join(
         import.meta.dirname,
         "storage",
         ...dirname
      );

      if (req.query.action === "download") {

         res.set(
            "Content-Disposition",
            "attachment"
         );
      }

      res.sendFile(filePath);


   } catch (err) {

      console.error(err);

      res.status(500).json({
         message: "File Read Failed",
      });
   }
});

///========RENAMING FILE===========<

app.patch("/files/*dirname", async (req, res) => {

   try {

      const { dirname } = req.params;
      const oldPath = path.join("./storage", path.join(...dirname))
      const parentFolder = dirname.slice(0, dirname.length - 1);
      const newPath = path.join("./storage", path.join(...parentFolder), req.body.newFilename)

      await rename(
         oldPath, newPath
      );

      res.json({
         message: "Renamed Successfully",
      });

   } catch (err) {

      console.error(err);

      res.status(500).json({
         message: "Rename Failed",
      });
   }
});

// ============= Deleting A file=============<

app.delete("/files/{*dirname}", async (req, res) => {

   try {

      const { dirname } = req.params;

      await rm(
         path.join("./storage", ...dirname), { recursive: true }
      );

      res.json({
         message: "File Deleted Successfully",
      });

   } catch (err) {

      console.error(err);

      res.status(404).json({
         message: "File Not Found",
      });
   }
});


app.listen(8080, () => {

   console.log("Server Started");
});