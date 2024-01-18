// const { exec } = require('child_process');

// module.exports = {
//   myJob: {
//     task: ({ strapi }) => {
//       const backupCommand = 'npm run strapi export -- --no-encrypt --file system-backup';
//       const currentDate = new Date().toLocaleString().replace(/:/g, '-');
//       const commitMessage = `System Backup commit - ${currentDate}`;
//       const commitCommand = `git add . && git commit -m "${commitMessage}" && git push origin main`;

//       exec(backupCommand, (error, stdout, stderr) => {
//         if (error) {
//           console.error(`Error executing backup command: ${error}`);
//           return;
//         }

//         console.log(`Backup command output: ${stdout}`);
//         console.error(`Backup command errors: ${stderr}`);

//         exec(commitCommand, (commitError, commitStdout, commitStderr) => {
//           if (commitError) {
//             console.error(`Error executing commit and push command: ${commitError}`);
//             return;
//           }

//           console.log(`Commit and push command output: ${commitStdout}`);
//           console.error(`Commit and push command errors: ${commitStderr}`);
//         });
//       });
//     },
//     options: {
//         // rule: '0 3 */2 * *',
//         rule: '*/5 * * * *'
//     },
//   },
// };

// const { exec } = require('child_process');
// const fs = require('fs');
// const path = require('path');

// // Load the GitHub personal access token from the environment variable
// const githubToken = process.env.GITHUB_TOKEN;

// if (!githubToken) {
//   console.error('GitHub personal access token not found in the environment variable GITHUB_TOKEN.');
//   process.exit(1);
// }

// module.exports = {
//   myJob: {
//     task: ({ strapi }) => {
//       const backupCommand = 'npm run strapi export -- --no-encrypt --file system-backup';
//       const currentDate = new Date().toLocaleString().replace(/:/g, '-');
//       const commitMessage = `System Backup commit - ${currentDate}`;
//       const commitCommand = `git add . && git commit -m "${commitMessage}" && git push origin main`;

//       exec(backupCommand, (error, stdout, stderr) => {
//         if (error) {
//           console.error(`Error executing backup command: ${error}`);
//           return;
//         }

//         console.log(`Backup command output: ${stdout}`);
//         console.error(`Backup command errors: ${stderr}`);

//         // Set the Git configuration for the repository to use the personal access token
//         const gitConfigCommand = `git config --global credential.helper 'store --file=${path.resolve(__dirname, '.git-credentials')}'`;
//         exec(gitConfigCommand, (gitConfigError) => {
//           if (gitConfigError) {
//             console.error(`Error configuring Git credentials: ${gitConfigError}`);
//             return;
//           }

//           // Save the personal access token to a temporary Git credentials file
//           const gitCredentialsFile = path.resolve(__dirname, '.git-credentials');
//           fs.writeFileSync(gitCredentialsFile, `https://username:${githubToken}@github.com`);

//           // Now execute the commit and push command
//           exec(commitCommand, (commitError, commitStdout, commitStderr) => {
//             // Remove the temporary Git credentials file
//             fs.unlinkSync(gitCredentialsFile);

//             if (commitError) {
//               console.error(`Error executing commit and push command: ${commitError}`);
//               return;
//             }

//             console.log(`Commit and push command output: ${commitStdout}`);
//             console.error(`Commit and push command errors: ${commitStderr}`);
//           });
//         });
//       });
//     },
//     options: {
//       // rule: '0 3 */2 * *',
//       rule: '*/2 * * * *'
//     },
//   },
// };
