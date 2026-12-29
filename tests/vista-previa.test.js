import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const bash = process.platform === 'win32' ? ['C:/Program Files/Git/bin/bash.exe'] : ['/bin/sh'];
const hay = existsSync(bash[0]);
const carpetas = [];

// corre el guion de arranque con un nginx de mentira que acepta o rechaza la configuracion
const arrancar = ({ api = 'https://api.example/', dns = 'nameserver 127.0.0.11\n', acepta = true } = {}) => {
  const base = mkdtempSync(join(tmpdir(), 'viveaca-')).replaceAll('\\', '/');
  carpetas.push(base);
  writeFileSync(`${base}/resolv.conf`, dns);
  execFileSync(bash[0], ['vista-previa.sh'], {
    stdio: 'ignore', timeout: 10000,
    env: { ...process.env, VITE_API_URL: api, VISTA_PREVIA_DIR: `${base}/conf`, RESOLV_CONF: `${base}/resolv.conf`, NGINX: acepta ? 'true' : 'false' },
  });
  return Object.fromEntries(readdirSync(`${base}/conf`).map((f) => [f, readFileSync(`${base}/conf/${f}`, 'utf8')]));
};

afterEach(() => carpetas.splice(0).forEach((c) => rmSync(c, { recursive: true, force: true })));

describe.runIf(hay)('vista previa de los enlaces en nginx', () => {
  it('manda a los robots a la tarjeta de la API y conserva la aplicacion si esta falla', () => {
    const conf = arrancar();
    expect(Object.keys(conf).sort()).toEqual(['pagina.conf', 'robots.conf', 'tarjetas.conf']);
    expect(conf['tarjetas.conf']).toContain('set $viveaca_api "https://api.example";');
    expect(conf['tarjetas.conf']).toContain('proxy_pass $viveaca_api/compartir$request_uri;');
    expect(conf['tarjetas.conf']).toContain('resolver 127.0.0.11 valid=60s;');
    expect(conf['tarjetas.conf']).toMatch(/error_page [\d ]+= @aplicacion;/);
  });

  it('solo alcanza a los robots de vista previa, nunca a una persona ni a los archivos', () => {
    const conf = arrancar()['robots.conf'];
    const robots = new RegExp(/"~\*(\^1:.+)" 1;/.exec(conf)[1], 'i');
    const archivo = new RegExp(/"~(\S+)" 0;/.exec(conf)[1]);
    expect(robots.test('1:WhatsApp/2.23.20.0')).toBe(true);
    expect(robots.test('1:facebookexternalhit/1.1')).toBe(true);
    expect(robots.test('0:WhatsApp/2.23.20.0')).toBe(false);
    for (const persona of ['Mozilla/5.0 (Linux; Android 14) Chrome/140 Mobile Safari/537.36', 'Mozilla/5.0 [FBAN/FBIOS;FBAV/450.0]', 'Googlebot/2.1']) {
      expect(robots.test(`1:${persona}`)).toBe(false);
    }
    expect(archivo.test('/compartir/viveaca.jpg')).toBe(true);
    expect(archivo.test('/room/c1715607-0023-4005-8041-00000007a0f3')).toBe(false);
  });

  it('sin API, sin DNS o si nginx la rechaza, la web arranca sin vistas previas', () => {
    expect(arrancar({ api: '' })).toEqual({});
    expect(arrancar({ dns: '' })).toEqual({});
    expect(arrancar({ acepta: false })).toEqual({});
  });
});
