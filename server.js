const {browse,download,copyFiles,renameFile} = require("./browse/browse");
const path = require("path");
const fs = require("fs");
const express = require("express");
const {ReadStream} = require("fs");
const app = express();
app.use(express.json())

app.use((req, res, next) => {
    console.log(`${req.method} ${req.originalUrl}`);
    next();
})

app.get(("/browse"), (req, res) => {
    let absPath = req.query.absPath;
    if (!absPath) {
        return res.status(404).json({message:"Please Specify the absPath"});
    }
    if (fs.lstatSync(absPath).isFile()) {
        return res.status(404).json({message:"It's not a directory to browse"});
    }

    let files = browse(absPath);
    res.setHeader("Content-Type", "application/json");
    res.status(200)
        .json(files)
})


app.get(("/download"), (req, res) => {
    let absPath = req.query.absPath;
    let fileName = path.basename(absPath);
    let readStream = download(absPath);
    if(!readStream instanceof ReadStream) {
        res.setHeader("Content-Type", "application/json");
        return res.status(404)
            .json(readStream)
    }
    res.setHeader("Content-Length", fs.lstatSync(absPath).size);
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("Content-Disposition", `attachment; filename=${fileName}`);
    readStream.pipe(res);
})

app.post("/copyFiles", (req, res) => {
    const { filesToCopy, destinationTo } = req.body;
    console.log(filesToCopy);
    console.log("==========")
    console.log(destinationTo);
    copyFiles(filesToCopy, destinationTo);
    res.status(200)
        .json({message:"Successfully copied"});
})

app.post("/rename",(req, res) => {
    const {originalFile,rename} = req.body;
    const status = rename(originalFile, rename);
    if(status && status instanceof Object) {
        res.setHeader("Content-Type", "application/json");
        return res.status(404).json(status)
    }
    res.setHeader("Content-Type", "application/json");
    res.status(200).json({message:"Successfully renamed"});
})



const PORT = process.env.PORT || 7000;

app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
})