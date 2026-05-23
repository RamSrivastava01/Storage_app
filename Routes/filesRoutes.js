import express from "express";
import { createWriteStream } from "fs";
import { mkdir, readdir, rename, rm, stat, writeFile } from "fs/promises";
import cors from "cors";
import path, { dirname, join } from "path";
import crypto from 'crypto'
import filesData from '../filesDb.json' with {type: 'json'}
import directoriesData from '../directoryDB.json' with {type: "json"}

const router = express.Router();

router.post("/:fileName", (req, res) => {

   const { fileName } = req.params
   const id = crypto.randomUUID();
   const parentDirId = req.headers.parentdirid || directoriesData[0].id

   try {
      const extension = path.extname(fileName);
      const fullPath = `${id}${extension}`



      // const filePath = path.join(

      //    "./storage",
      //    ...dirname
      // );
      const writeStream = createWriteStream(`./storage/${fullPath}`);
      req.pipe(writeStream);

      req.on("end", async () => {
         filesData.push({
            id, extension, name: fileName, parentDirId
         })
         const parentDirData = directoriesData.find((directoryData) => directoryData.id === parentDirId)
         parentDirData.files.push(id);
         await writeFile("./filesDB.json", JSON.stringify(filesData))
         await writeFile("./directoryDB.json", JSON.stringify(directoriesData))

         res.json({ message: "File Uploaded successfully!!" })
      })

   }
   // 
   catch (err) {

      console.error(err);

      res.status(500).json({
         message: "Upload Failed",
      });
   }
});

router.get("/:id", (req, res) => {

   try {

      const { id } = req.params;
      const fileData = filesData.find((file) => file.id === id)

      const filePath = path.join(
         // import.meta.dirname,
         process.cwd(),
         `./storage/${id}${fileData.extension}`,

      );




      if (req.query.action === "download") {

         res.set(
            "Content-Disposition",
            `attachment; filename = ${fileData.name}`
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

router.patch("/:id", async (req, res) => {

   try {

      const { id } = req.params;
      console.log({ body: req.body })
      const fileData = filesData.find((file) => file.id === id)
      fileData.name = req.body.newFilename;

      await writeFile("./filesDB.json", JSON.stringify(filesData))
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

// >>>>>>>============= Deleting A file=============<

router.delete("/:id", async (req, res) => {

   try {

      const { id } = req.params;
      const fileIndex = filesData.findIndex((file) => file.id === id)
      const fileData = filesData[fileIndex]

      await rm(`./storage/${id}${fileData.extension}`, { recursive: true });
      filesData.splice(fileIndex, 1)
      const parentDirData = directoriesData.find((directoryData) => directoryData.id === fileData.parentDirId)

      parentDirData.files = parentDirData.files.filter((fileId) => fileId != id)

      await writeFile("./filesDB.json", JSON.stringify(filesData))
      await writeFile("./directoryDB.json", JSON.stringify(directoriesData))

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

export default router
