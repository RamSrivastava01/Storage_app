import express from "express";
import { createWriteStream } from "fs";
import { mkdir, readdir, rename, rm, stat, writeFile } from "fs/promises";
import cors from "cors";
import path, { dirname, join } from "path";
import directoriesData from '../directoryDB.json' with {type: "json"}
import filesData from '../filesDb.json' with {type: 'json'}
import crypto from "crypto";


const router = express.Router();
// console.log(router)

// >=====Getting data from directory=====<
router.get("/{:id}", async (req, res) => {
   const { id } = req.params;
   try {
      if (!id) {
         const directoryData = directoriesData[0];
         const files = directoryData.files.map((fileId) => filesData.find((file) => file.id === fileId))

         const directories = directoryData.directories.map((dirId) =>
            directoriesData.find((dir) => dir.id === dirId)
         ).map((({ id, name }) => ({ id, name })))
         res.json({ ...directoryData, files, directories })
      }
      else {
         const folderData = directoriesData.find((folder) => folder.id == id)

         res.json(folderData)
      }
      // let dirname = req.params.dirname || "";
      // console.log(...dirname)
      // dirname = (path.join("/", ...dirname))

      // const fullDirPath = path.join("./storage", dirname);
      // console.log(fullDirPath)
      // const filesList = await readdir(fullDirPath);

      // const resData = [];

      // for (const item of filesList) {

      //    const itemPath = path.join(fullDirPath, item);

      //    const stats = await stat(itemPath);

      //    resData.push({
      //       name: item,
      //       isDirectory: stats.isDirectory(),
      //    });
      // }

      // res.json(resData);


   } catch (err) {

      console.error(err);

      res.status(500).json({
         message: "Error Reading Directory",
      });
   }
});
//  >======== Creating Directory======<
router.post("/{:parentDirId}", async (req, res) => {
   const { dirname } = req.headers;

   const id = crypto.randomUUID();
   const parentDirId = req.params.parentDirId || directoriesData[0].id
   const parentDir = directoriesData.find((dir) => dir.id === parentDirId)
   parentDir.directories.push(id)
   directoriesData.push({
      id,
      name: dirname,
      parentDir,
      files: [],
      directories: []
   })
   try {

      await writeFile("./directoryDB.json", JSON.stringify(directoriesData))
      res.send("Folder Created Successfully").status(200)
   } catch (error) {
      console.log(error.message)
      res.send(error.message)
   }
})

export default router
