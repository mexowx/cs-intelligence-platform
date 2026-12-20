import {spawn} from 'node:child_process';
const args=process.argv.slice(2);let host='0.0.0.0',port='3000';for(let i=0;i<args.length;i++){if(args[i]==='--host'||args[i]==='--hostname')host=args[++i];if(args[i]==='--port')port=args[++i];}
const p=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--hostname',host,'--port',port],{stdio:'inherit'});for(const s of ['SIGTERM','SIGINT'])process.on(s,()=>p.kill(s));p.on('exit',code=>process.exit(code||0));
