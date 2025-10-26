const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting QA Bot Application...\n');

// Function to start a process with colored output
function startProcess(command, args, cwd, color, label) {
  const process = spawn(command, args, {
    cwd: cwd,
    stdio: 'pipe',
    shell: true
  });

  // Color codes
  const colors = {
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    reset: '\x1b[0m'
  };

  const colorCode = colors[color] || colors.reset;

  process.stdout.on('data', (data) => {
    const lines = data.toString().split('\n').filter(line => line.trim());
    lines.forEach(line => {
      console.log(`${colorCode}[${label}]${colors.reset} ${line}`);
    });
  });

  process.stderr.on('data', (data) => {
    const lines = data.toString().split('\n').filter(line => line.trim());
    lines.forEach(line => {
      console.log(`${colorCode}[${label}]${colors.reset} ${line}`);
    });
  });

  return process;
}

// Function to wait for a condition
function waitFor(conditionFn, timeout = 30000) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    const check = () => {
      if (conditionFn()) {
        resolve();
      } else if (Date.now() - startTime > timeout) {
        reject(new Error('Timeout waiting for condition'));
      } else {
        setTimeout(check, 1000);
      }
    };
    check();
  });
}

// Function to check if backend is ready
async function checkBackendHealth() {
  try {
    // Use dynamic import for fetch in Node.js
    const fetch = (await import('node-fetch')).default;
    const response = await fetch('http://localhost:8787/health');
    return response.ok;
  } catch {
    return false;
  }
}

async function main() {
  let backendProcess, frontendProcess;

  try {
    // Step 1: Start Backend
    console.log('📡 Starting Backend API on port 8787...');
    backendProcess = startProcess('npm', ['run', 'dev'], __dirname, 'blue', 'BACKEND');

    // Wait for backend to be ready
    console.log('⏳ Waiting for backend to be ready...');
    await waitFor(checkBackendHealth, 30000);
    console.log('✅ Backend is ready!\n');

    // Step 2: Start Frontend
    console.log('🎨 Starting React UI on port 8000...');
    frontendProcess = startProcess('npm', ['start'], path.join(__dirname, 'client'), 'green', 'FRONTEND');

    // Wait a bit for frontend to start
    await new Promise(resolve => setTimeout(resolve, 5000));
    console.log('✅ React UI is starting...\n');

    console.log('🎉 Application is running!');
    console.log('📡 Backend API: http://localhost:8787');
    console.log('🎨 React UI: http://localhost:8000');
    console.log('\n⚠️  Press Ctrl+C to stop both servers\n');

    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down...');
      
      if (frontendProcess) {
        console.log('🔴 Stopping React UI...');
        frontendProcess.kill('SIGINT');
      }
      
      if (backendProcess) {
        console.log('🔴 Stopping Backend API...');
        backendProcess.kill('SIGINT');
      }
      
      setTimeout(() => {
        console.log('✅ All processes stopped. Goodbye!');
        process.exit(0);
      }, 2000);
    });

    // Keep the process alive
    process.stdin.resume();

  } catch (error) {
    console.error('❌ Error starting application:', error.message);
    
    // Cleanup on error
    if (frontendProcess) frontendProcess.kill('SIGINT');
    if (backendProcess) backendProcess.kill('SIGINT');
    
    process.exit(1);
  }
}

main();
