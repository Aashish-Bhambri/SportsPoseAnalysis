// @ts-ignore
import concurrently from 'concurrently';

concurrently([
   {
      name: 'server',
      command: 'npm run dev',
      cwd: 'packages/server',
      prefixColor: 'cyan',
   },
   {
      name: 'client',
      command: 'npm run dev',
      cwd: 'packages/client',
      prefixColor: 'green',
   },
   {
      name: 'cv-service',
      command: '..\\..\\.venv311\\Scripts\\python.exe main.py',
      cwd: 'packages/cv-service',
      prefixColor: 'magenta',
   },
]);
