const { exec } = require('child_process');

console.log('🛑 Stopping QA Bot Application...\n');

// Function to kill processes by pattern
function killProcesses(pattern, description) {
  return new Promise((resolve) => {
    exec(`pkill -f "${pattern}"`, (error, stdout, stderr) => {
      if (error && error.code !== 1) {
        console.log(`⚠️  ${description}: ${error.message}`);
      } else {
        console.log(`✅ ${description} stopped`);
      }
      resolve();
    });
  });
}

async function main() {
  try {
    // Stop both processes
    await killProcesses('tsx watch', 'Backend server');
    await killProcesses('react-scripts start', 'React UI');
    
    console.log('\n✅ All processes have been stopped!');
  } catch (error) {
    console.error('❌ Error stopping processes:', error.message);
  }
}

main();
