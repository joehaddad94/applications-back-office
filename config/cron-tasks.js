const { exec } = require("child_process");
const AWS = require("aws-sdk");
const fs = require("fs");
const path = require("path");

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

const s3 = new AWS.S3();
const rootDir = path.join(__dirname, "..");
const backupFilePath = path.join(rootDir, "system-backup.tar.gz");

const backupCommand =
  "npm run strapi export -- --no-encrypt --file system-backup";

module.exports = {
  // "0 3 * * *": () => {
  "*/10 * * * * * ": () => {
    console.log("🚀 ~ process.env.CRON_ENV:", process.env.CRON_ENV);
    if (process.env.CRON_ENV !== "production") {
      console.log("Skipping backup task: NODE_ENV is not 'production'.");
      return;
    }

    // console.log("Starting backup task...");
    // exec(backupCommand, (error, stdout, stderr) => {
    //   if (error) {
    //     console.error(`Error executing backup command: ${error}`);
    //     return;
    //   }

    //   console.log(`Backup command output: ${stdout}`);
    //   console.error(`Backup command errors: ${stderr}`);

    //   if (fs.existsSync(backupFilePath)) {
    //     const fileContent = fs.readFileSync(backupFilePath);

    //     const uploadParams = {
    //       Bucket: process.env.AWS_BUCKET_NAME,
    //       Key: "backups/system-backup.tar.gz",
    //       Body: fileContent,
    //     };

    //     s3.upload(uploadParams, function (uploadError, data) {
    //       if (uploadError) {
    //         console.error(`Error uploading file to S3: ${uploadError}`);
    //         return;
    //       }
    //       console.log(`File uploaded successfully at ${data.Location}`);
    // });
    //   } else {
    //     console.error(`Backup file not found at path: ${backupFilePath}`);
    //   }
    // });
  },
};
