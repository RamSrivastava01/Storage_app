import express from "express";
import { createWriteStream } from "fs";
import { mkdir, readdir, rename, rm, stat } from "fs/promises";
import cors from "cors";
import path, { dirname, join } from "path";
import foldersData from '../folderDB.json' with {type: "json"}

console.log("foldersData --->", foldersData)


const router = express.Router();
// console.log(router)

// >=====Getting data from directory=====<
router.get("/{:id}", async (req, res) => {
   const { id } = req.params;
   try {
      if (!id) {
         res.json(foldersData[0])

      }
      else {
         const folderData = foldersData.find((folder) => folder.id == id)
         console.log("folderData===>", folderData)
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
router.post("/{*dirname}", async (req, res) => {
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

export default router
