// const { exec } = require('child_process');

// module.exports = {
//   myJob: {
//     task: ({ strapi }) => {
//       const command = 'npm run strapi export -- --no-encrypt --file backup';

//       exec(command, (error, stdout, stderr) => {
//         if (error) {
//           console.error(`Error executing command: ${error}`);
//           return;
//         }

//         console.log(`Command output: ${stdout}`);
//         console.error(`Command errors: ${stderr}`);
//       });
//     },
//     options: {
//       rule: '*/5 * * * *',
//     },
//   },
// };