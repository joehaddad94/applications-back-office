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
//         rule: '0 3 */2 * *',
//     },
//   },
// };