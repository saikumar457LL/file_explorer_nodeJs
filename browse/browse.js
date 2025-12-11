const fs = require('fs');
const path = require('path');
const FileInformation = require('../models/FileInformation');

function browse(directory) {
    if (!fs.existsSync(directory)) {
        console.log("No directory/file exists");
        return [];
    }

    if (!isAccessible(directory)) {
        console.log(`${directory} is not accessible`);
        return [];
    }

    if (isFile(directory)) {
        console.log("Only directories are browsable...");
        return [];
    }

    let results = [];

    for (let file of fs.readdirSync(directory)) {
        let fullPath = path.join(directory, file);

        if (!isAccessible(fullPath)) {
            console.log(`${fullPath} is not accessible`);
            continue;
        }

        let status;
        try {
            status = fs.statSync(fullPath);
        } catch (error) {
            console.log(error.message);
            continue;
        }
        if (status.isFile()) {
            results.push(extractFileOrDirectoryInformation(fullPath));
            continue;
        }
        results.push(extractFileOrDirectoryInformation(fullPath))
    }

    return results

}

function extractFileOrDirectoryInformation(absPath) {
    if(!isFileOrDirectoryExists(absPath) || !isAccessible(absPath)) {
        return
    }
    let stats = fs.statSync(absPath);
    return new FileInformation(
        path.basename(absPath),
        absPath,
        path.dirname(absPath),
        stats.isFile(),
        stats.isDirectory(),
        stats.size,
        path.extname(absPath),
        stats.birthtime,
        stats.mtime,
    );
}

function isFileOrDirectoryExists(directory) {
    return fs.existsSync(directory);
}

function isDirectory(directory) {
    return fs.lstatSync(directory).isDirectory();
}

function isFile(directory) {
    return fs.lstatSync(directory).isFile()
}

function isAccessible(directory) {
    try {
        fs.accessSync(directory,fs.constants.R_OK);
        return true;
    } catch (err) {
        console.log(err.message);
        return false;
    }
}

function download(file) {
    if(!isFileOrDirectoryExists(file) || !isFile(file) || !isAccessible(file)) {
        console.log(`${file} is not exists/accessible/file`);
        return {message:"Specified file is not exists/accessible/file"}
    }
    return fs.createReadStream(file);
}


function copyFile(source,destination) {
    if(isAccessible(source.absPath) && isFileOrDirectoryExists(source.absPath) && isDirectory(destination)) {
        try {
            fs.copyFileSync(source.absPath, path.join(destination, source.fileName));
            console.log(`${source.absPath} copied to ${destination}`);
        }
        catch (error) {
            console.log(`${source} failed to copy into ${destination}`)
            console.log(error.message)
        }
    }else {
        console.log(`${source} is not exists/accessible/file`);
    }
}

function copyFiles(sourceFiles,destinationTo) {
    for (let sourceFile of sourceFiles) {
        if(sourceFile.isFile) {
            copyFile(sourceFile,destinationTo)
        }
    }
}

function renameFile(sourceFile,rename) {
    if(isAccessible(sourceFile.absPath) && isFileOrDirectoryExists(sourceFile.absPath) && isFile(sourceFile.absPath)) {
        const renamedFullPath = path.join(sourceFile.parentDirectory,rename);
        fs.renameSync(sourceFile.absPath, renamedFullPath);
    } else {
        return {message:"the file is not accessible/file/exists"}
    }
}

module.exports = {
    browse,download,copyFiles,renameFile
}