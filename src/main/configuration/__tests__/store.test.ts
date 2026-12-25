import fs from 'node:fs';
import path from 'node:path';
import { vol } from 'memfs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appInfo } from '../../appInfo';
import { Store } from '../store';
import type { IWindowState } from '../window';

vi.mock('node:fs', () => import('memfs'));
vi.mock('../../appInfo', () => ({
  appInfo: { userDataPath: path.resolve('test-user-data') },
}));

const settingsPath = path.join(appInfo.userDataPath, 'settings.json');
const appStatePath = path.join(appInfo.userDataPath, 'app-state.json');

beforeEach(() => {
  vol.reset();
});

function seedJson(filePath: string, data: Record<string, unknown>) {
  vol.fromJSON({ [filePath]: JSON.stringify(data) });
}

function readJson(filePath: string): Record<string, unknown> {
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as Record<string, unknown>;
}

describe('reading and writing settings.json', () => {
  it('loads and writes values from a valid settings file', () => {
    seedJson(settingsPath, { restoreLastWindowState: false });
    const store = new Store();

    expect(store.getRestoreLastWindowState()).toBe(false);

    store.setRestoreLastWindowState(true);
    expect(readJson(settingsPath).restoreLastWindowState).toBe(true);

    store.setRestoreLastWindowState(false);
    expect(readJson(settingsPath).restoreLastWindowState).toBe(false);
  });

  it('rejects an invalid settings file', () => {
    seedJson(settingsPath, { restoreLastWindowState: 1 });

    expect(() => new Store().getRestoreLastWindowState()).toThrow(/Config schema violation/);
  });

  it('applies defaults when no settings file exists', () => {
    expect(new Store().getRestoreLastWindowState()).toBe(true);
  });
});

describe('reading and writing app-state.json', () => {
  function windowState(overrides: Partial<IWindowState> = {}): IWindowState {
    return {
      x: 0,
      y: 0,
      width: 1280,
      height: 720,
      maximized: false,
      fullScreen: false,
      ...overrides,
    };
  }

  it('loads and writes window state from a valid app-state file', () => {
    const initialMain = windowState({ x: 10, y: 20 });
    seedJson(appStatePath, { window: { main: initialMain } });
    const store = new Store();

    expect(store.getWindowState('main')).toStrictEqual(initialMain);

    const main = windowState({ x: 1, y: 2, width: 800, height: 600 });
    const another = windowState({ x: 1 });
    store.setWindowState('main', main);
    store.setWindowState('another', another);
    expect(readJson(appStatePath).window).toStrictEqual({ main, another });

    store.setWindowState('main', initialMain);
    store.setWindowState('another', undefined);
    expect(readJson(appStatePath).window).toStrictEqual({ main: initialMain });
  });

  it('rejects an invalid app-state file', () => {
    seedJson(appStatePath, { window: { main: windowState({ x: 10, y: 20, width: 0 }) } });

    expect(() => new Store().getWindowState('main')).toThrow(/Config schema violation/);
  });

  it('returns undefined when no app-state file exists', () => {
    expect(new Store().getWindowState('main')).toBeUndefined();
  });
});
