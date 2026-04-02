const { spawn } = require('child_process');
const net = require('net');

console.log('🚀 Starting Master Dinanath Mangeshkar College, Aurad Shahajani...\n');

const servers = [
  { name: 'Student Server', file: './servers/student-server.js', port: 5000 },
  { name: 'Teacher Server', file: './servers/teacher-server.js', port: 6500 },
  { name: 'Admin Server',   file: './servers/admin-server.js',   port: 7000 },
];

function isPortInUse(port) {
  return new Promise((resolve) => {
    const tester = net.createServer()
      .once('error', () => resolve(true))
      .once('listening', () => { tester.close(); resolve(false); })
      .listen(port, '127.0.0.1');
  });
}

async function startServers() {
  for (const { name, file, port } of servers) {
    const inUse = await isPortInUse(port);
    if (inUse) {
      console.error(`⚠️  Port ${port} is already in use. Stopping existing process...`);
      // Try to kill whatever is on that port
      const killer = spawn('cmd', ['/c', `for /f "tokens=5" %a in ('netstat -aon ^| find ":${port} "') do taskkill /F /PID %a`], { shell: true });
      await new Promise(r => killer.on('exit', r));
      await new Promise(r => setTimeout(r, 800));
    }
    const proc = spawn('node', [file], { stdio: 'inherit', shell: true });
    proc.on('error', (err) => {
      if (err.code === 'EADDRINUSE') console.error(`❌ ${name}: Port ${port} is in use. Run: npx kill-port ${port}`);
      else console.error(`❌ ${name} error:`, err.message);
    });
    proc.on('exit', (code) => { if (code && code !== 0) console.error(`❌ ${name} exited with code ${code}`); });
  }

  console.log('\n📊 Dashboard URLs:');
  console.log('   🎓 Student  → http://localhost:5000');
  console.log('   👨‍🏫 Teacher  → http://localhost:6500');
  console.log('   👨‍💼 Admin    → http://localhost:7000\n');
  console.log('Press Ctrl+C to stop all servers.\n');
}

startServers();

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down all servers...');
  process.exit(0);
});
