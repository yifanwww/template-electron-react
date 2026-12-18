import child from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import packageJson from '../package.json' with { type: 'json' };

const root = path.resolve(import.meta.dirname, '..');

if (os.platform() === 'win32') {
  const binary = path.resolve(root, `release/${packageJson.version}/win-unpacked/Template Electron React.exe`);
  child.spawn(binary, [], { cwd: root, stdio: 'inherit' });
} else if (os.platform() === 'darwin') {
  const binary = path.resolve(
    root,
    `release/${packageJson.version}/mac-${os.arch()}/Template Electron React.app/Contents/MacOS/Template Electron React`,
  );
  child.spawn(binary, [], { cwd: root, stdio: 'inherit' });
} else {
  console.error('Unsupported platform:', os.platform());
}
