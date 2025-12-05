
class FileInformation {
    fileName
    absPath
    parentDirectory
    isFile
    isDirectory
    fileSize
    extension
    createdAt
    modifiedAt
    constructor(fileName, absPath, parentDirectory,isFile, isDirectory,fileSize,extension,createdAt, modifiedAt) {
        this.fileName = fileName
        this.absPath = absPath
        this.parentDirectory = parentDirectory
        this.isFile = isFile
        this.isDirectory = isDirectory
        this.fileSize = fileSize
        this.extension = extension
        this.createdAt = createdAt
        this.modifiedAt = modifiedAt
    }
}

module.exports = FileInformation