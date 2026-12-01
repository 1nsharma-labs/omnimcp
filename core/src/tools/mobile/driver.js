import { execFileSync } from 'node:child_process';

/**
 * OmniMCP Mobile Android / Emulator Automation Toolpack
 */
export class MobileDriver {
  constructor() {
    this.hasAdb = this.checkAdbInstalled();
  }

  checkAdbInstalled() {
    try {
      execFileSync('adb', ['version'], { stdio: 'ignore' });
      return true;
    } catch {
      return false;
    }
  }

  buildDeviceArgs(serial = null) {
    return serial ? ['-s', String(serial)] : [];
  }

  getDevices() {
    if (!this.hasAdb) {
      return [];
    }

    const output = execFileSync('adb', ['devices', '-l'], { encoding: 'utf-8' });
    const lines = output.split(/\r?\n/).slice(1);
    const devices = [];

    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 2 && parts[1] === 'device') {
        devices.push({
          serial: parts[0],
          state: parts[1],
          model: parts.find((p) => p.startsWith('model:'))?.replace('model:', '') || 'Android_Device',
          type: parts[0].startsWith('emulator-') ? 'emulator' : 'physical',
        });
      }
    }

    return devices;
  }

  ensureDeviceAvailable(serial = null) {
    if (!this.hasAdb) {
      throw new Error('ADB executable not found in PATH. Install Android platform-tools to control devices.');
    }
    const devices = this.getDevices();
    if (devices.length === 0) {
      throw new Error('No authorized Android device or emulator connected.');
    }
    if (serial && !devices.some((d) => d.serial === serial)) {
      throw new Error(`Android device "${serial}" is not connected or not ready.`);
    }
    return serial || devices[0].serial;
  }

  tap(x, y, serial = null) {
    const targetSerial = this.ensureDeviceAvailable(serial);
    const nx = Number(x);
    const ny = Number(y);
    if (!Number.isFinite(nx) || !Number.isFinite(ny)) {
      throw new Error('Tap coordinates x and y must be finite numbers.');
    }
    execFileSync('adb', [...this.buildDeviceArgs(targetSerial), 'shell', 'input', 'tap', String(Math.round(nx)), String(Math.round(ny))], {
      stdio: 'ignore',
    });
    return { success: true, action: 'tap', coordinates: { x: Math.round(nx), y: Math.round(ny) }, device: targetSerial };
  }

  type(text, serial = null) {
    const targetSerial = this.ensureDeviceAvailable(serial);
    const escaped = String(text).replace(/ /g, '%s');
    execFileSync('adb', [...this.buildDeviceArgs(targetSerial), 'shell', 'input', 'text', escaped], {
      stdio: 'ignore',
    });
    return { success: true, action: 'type', text: String(text), device: targetSerial };
  }

  keyevent(keycode, serial = null) {
    const targetSerial = this.ensureDeviceAvailable(serial);
    execFileSync('adb', [...this.buildDeviceArgs(targetSerial), 'shell', 'input', 'keyevent', String(keycode)], {
      stdio: 'ignore',
    });
    return { success: true, action: 'keyevent', keycode: String(keycode), device: targetSerial };
  }

  screenshot(serial = null) {
    const targetSerial = this.ensureDeviceAvailable(serial);
    const pngBuffer = execFileSync('adb', [...this.buildDeviceArgs(targetSerial), 'exec-out', 'screencap', '-p'], {
      maxBuffer: 25 * 1024 * 1024,
    });
    return {
      success: true,
      format: 'png_base64',
      device: targetSerial,
      bytes: pngBuffer.length,
      data: pngBuffer.toString('base64'),
      timestamp: new Date().toISOString(),
    };
  }
}

export const globalMobileDriver = new MobileDriver();
