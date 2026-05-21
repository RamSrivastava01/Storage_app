import express from "express";
import { createWriteStream } from "fs";
import { mkdir, readdir, rename, rm, stat, writeFile } from "fs/promises";
import cors from "cors";
import path, { dirname, join } from "path";
import crypto from 'crypto'
import filesData from '../filesDb.json' with {type: 'json'}

const router = express.Router();

router.post("/:fileName", (req, res) => {

   try {
      const { fileName } = req.params
      const id = crypto.randomUUID();
      const extension = path.extname(fileName);
      const fullPath = `${id}${extension}`
      console.log("fileName--->", fileName)
      console.log({ id, extension, fullPath })

      // const filePath = path.join(

      //    "./storage",
      //    ...dirname
      // );
      const writeStream = createWriteStream(`./storage/${fullPath}`);
      req.pipe(writeStream);
      console.log("path : ", `${fileName}${extension}`)
      req.on("end", async () => {
         filesData.push({
            id, extension, name: fileName
         })
         await writeFile("./filesDB.json", JSON.stringify(filesData))
         console.log("filesDAta--->", filesData)
         res.json({ message: "fileuploaded" })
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
      console.log({ id, fileData })
      const filePath = path.join(
         // import.meta.dirname,
         process.cwd(),
         `./storage/${id}${fileData.extension}`,

      );

      console.log("meta ddir", import.meta.dirname)

      console.log("dirname ====>", dirname)
      console.log("file path====>", filePath)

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

router.patch("/:id", async (req, res) => {

   try {

      const { id } = req.params;
      const fileData = filesData.find((file) => file.id === id)
      fileData.name = req.body.newFileName;
      console.log({ fileData, body: req.body.newFileName })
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
      await writeFile("./filesDB.json", JSON.stringify(filesData))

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
