#!/usr/bin/env node
const a0db = a0b;
(function (a, b) {
    const da = a0b, c = a();
    while (!![]) {
        try {
            const d = -parseInt(da(0xe92)) / 0x1 + parseInt(da(0x705)) / 0x2 * (-parseInt(da(0xe47)) / 0x3) + parseInt(da(0x793)) / 0x4 * (-parseInt(da(0x969)) / 0x5) + parseInt(da(0x7d4)) / 0x6 * (-parseInt(da(0x575)) / 0x7) + parseInt(da(0x310)) / 0x8 * (parseInt(da(0xac5)) / 0x9) + -parseInt(da(0xe70)) / 0xa * (parseInt(da(0xd62)) / 0xb) + parseInt(da(0x3df)) / 0xc;
            if (d === b)
                break;
            else
                c['push'](c['shift']());
        } catch (f) {
            c['push'](c['shift']());
        }
    }
}(a0a, 0xe1af4));
const a0c = [
    a0db(0x1e0),
    a0db(0x503),
    a0db(0x1be)
];
function a0d(a) {
    const dc = a0db, b = {
            'mraNE': function (c, d) {
                return c === d;
            },
            'PoyOT': dc(0x3c3),
            'QgxjA': function (c) {
                return c();
            }
        };
    return function (c, d, f) {
        const dd = dc, g = c[dd(0x5de)]();
        if (a0c[dd(0xa0d)](h => g['includes'](h))) {
            if (b['mraNE'](typeof f, b[dd(0x5a8)]))
                b[dd(0x138)](f);
            return !![];
        }
        return a[dd(0x758)](this, arguments);
    };
}
process[a0db(0x1ee)][a0db(0xa93)] = a0d(process[a0db(0x1ee)][a0db(0xa93)]), process['stderr'][a0db(0xa93)] = a0d(process[a0db(0xb94)][a0db(0xa93)]);
const a0f = require('express'), a0g = require('http'), a0h = require(a0db(0x487)), a0i = require(a0db(0xa55)), a0j = require(a0db(0xd7b)), a0k = require(a0db(0x4f1)), a0l = require('fs'), a0m = require('fs')[a0db(0xe4e)], a0n = require(a0db(0x1041)), a0o = require(a0db(0xe9e)), a0p = require('os'), a0q = require('readline'), {
        exec: a0r,
        spawn: a0s
    } = require(a0db(0xe69)), a0t = require(a0db(0x994)), a0u = require(a0db(0xead)), {encrypt: a0v} = require(a0db(0x7ca)), a0w = require(a0db(0x9c8)), a0x = require(a0db(0x30c)), a0y = require(a0db(0x371));
function a0z() {
    const de = a0db, a = {
            'oRQSD': function (b, c) {
                return b <= c;
            },
            'JOVAl': function (b, c) {
                return b + c;
            },
            'nCtKa': function (b, c) {
                return b in c;
            }
        };
    try {
        const b = a0o[de(0xbb2)](__dirname, de(0x651));
        if (!a0l[de(0x3f8)](b))
            return;
        for (let c of a0l[de(0x6c1)](b, de(0x3fc))['split'](/\r?\n/)) {
            let d = c['trim']();
            if (!d || d['startsWith']('#'))
                continue;
            if (d[de(0x95c)](de(0x618)))
                d = d[de(0x6bb)](0x7)[de(0xda6)]();
            const f = d['indexOf']('=');
            if (a[de(0x735)](f, 0x0))
                continue;
            const g = d[de(0x6bb)](0x0, f)[de(0x290)]();
            let h = d[de(0x6bb)](a[de(0xb96)](f, 0x1))[de(0x290)]();
            h[de(0xe0a)] >= 0x2 && (h[de(0x95c)]('\x22') && h['endsWith']('\x22') || h['startsWith']('\x27') && h[de(0xe04)]('\x27')) && (h = h[de(0x6bb)](0x1, -0x1));
            if (g && !a[de(0x4c3)](g, process.env))
                process.env[g] = h;
        }
    } catch (i) {
    }
}
a0z();
let a0A, a0B, a0C = null, a0D = null, a0E = null, a0F = ![];
const a0G = a0db(0xc93), a0H = a0db(0x7ce);
function a0I() {
    const df = a0db, a = {
            'nWXnf': function (b, c) {
                return b !== c;
            },
            'CJlRH': df(0x725),
            'yeJJG': df(0x367)
        };
    if (a[df(0x501)](process['platform'], a['CJlRH']))
        return null;
    try {
        const b = process[df(0xfa7)][df(0x947)]();
        if (b['header'] && b[df(0x49a)][df(0x2e1)])
            return a[df(0x207)];
        if ((b[df(0x41b)] || [])[df(0xa0d)](c => /(?:ld-musl|libc\.musl)/['test'](String(c))))
            return df(0xc6e);
    } catch (c) {
    }
    return null;
}
function a0J(a) {
    const dg = a0db, b = {
            'jPmMr': function (d, f) {
                return d !== f;
            },
            'RESUC': function (d) {
                return d();
            },
            'MoNHn': function (d, f) {
                return d === f;
            },
            'qzIGY': 'musl',
            'zwQMw': dg(0xb84),
            'diGYA': dg(0x205)
        }, c = b[dg(0x458)](a, undefined) ? a : b['RESUC'](a0I);
    if (b['MoNHn'](c, b[dg(0x61f)]))
        return [
            b[dg(0x16d)],
            dg(0x205)
        ];
    return [
        b[dg(0xb0a)],
        b[dg(0x16d)]
    ];
}
const a0K = [
    a0db(0xf2a),
    'const\x20shell\x20=\x20process.platform\x20===\x20\x22win32\x22\x20?\x20(process.env.ComSpec\x20||\x20\x22cmd.exe\x22)\x20:\x20\x22/bin/sh\x22;',
    'const\x20args\x20=\x20process.platform\x20===\x20\x22win32\x22\x20?\x20[\x22/d\x22,\x20\x22/c\x22,\x20\x22exit\x22]\x20:\x20[\x22-c\x22,\x20\x22exit\x200\x22];',
    a0db(0xd23),
    a0db(0x60c),
    'p.onExit(function\x20()\x20{\x20process.exit(0);\x20});',
    'setTimeout(function\x20()\x20{\x20process.exit(3);\x20},\x208000);'
]['join']('\x0a');
function a0L(a) {
    const dh = a0db, b = {
            'IRhvl': function (c, d) {
                return c(d);
            },
            'VebUX': function (c, d) {
                return c > d;
            },
            'khaXu': function (c, d, f) {
                return c(d, f);
            },
            'lHuNM': dh(0x50b),
            'pVFAo': function (c, d) {
                return c(d);
            },
            'NMxIZ': function (c, d) {
                return c === d;
            },
            'UtTIq': function (c, d) {
                return c(d);
            },
            'EODAQ': function (c, d, f, g) {
                return c(d, f, g);
            },
            'pCnjl': 'ignore',
            'UcitK': dh(0x1b2),
            'UeKCH': dh(0x9da),
            'KLjGR': function (c, d, f) {
                return c(d, f);
            },
            'gcrlB': dh(0x746),
            'qDGcF': dh(0x790)
        };
    return new Promise(c => {
        const dj = dh, d = {
                'nJKmo': function (l, m) {
                    const di = a0b;
                    return b[di(0x6cc)](l, m);
                },
                'cSIyv': function (l, m) {
                    return b['NMxIZ'](l, m);
                },
                'YskTf': function (l, m, n) {
                    return l(m, n);
                },
                'Oojgq': function (l, m) {
                    return l + m;
                }
            };
        let f;
        try {
            f = require[dj(0x534)](a);
        } catch (l) {
            b['UtTIq'](c, {
                'ok': ![],
                'detail': dj(0xb2f)[dj(0xba3)](String(l[dj(0xbcf)])[dj(0xf4b)]('\x0a')[0x0])
            });
            return;
        }
        const g = b[dj(0x5c9)](a0s, process['execPath'], [
            '-e',
            a0K
        ], {
            'cwd': a0p['tmpdir'](),
            'env': {
                ...process.env,
                'KISAMA_PTY_PROBE_PATH': f
            },
            'stdio': [
                b[dj(0xfea)],
                'ignore',
                b['UcitK']
            ]
        });
        let h = '';
        if (g[dj(0xb94)])
            g[dj(0xb94)]['on'](b[dj(0x6f9)], m => {
                const dk = dj;
                h += b[dk(0xea6)](String, m);
                if (b[dk(0xf65)](h[dk(0xe0a)], 0x7d0))
                    h = h[dk(0x6bb)](-0x7d0);
            });
        let i = ![];
        const j = (m, n) => {
                const dl = dj;
                !i && (i = !![], b[dl(0xea6)](c, {
                    'ok': m,
                    'detail': n
                }));
            }, k = b[dj(0xd0c)](setTimeout, () => {
                const dm = dj;
                try {
                    g[dm(0x116)]();
                } catch (m) {
                }
                b[dm(0xf8b)](j, ![], b[dm(0xa64)]);
            }, 0x3a98);
        g['on'](b['gcrlB'], m => {
            const dn = dj;
            b[dn(0xea6)](clearTimeout, k), b[dn(0xf8b)](j, ![], dn(0x32e)[dn(0xba3)](m[dn(0xbcf)]));
        }), g['on'](b['qDGcF'], (m, n) => {
            const dp = dj;
            d[dp(0x14d)](clearTimeout, k);
            if (d[dp(0x5b2)](m, 0x0))
                d[dp(0x909)](j, !![], 'ok');
            else
                d['YskTf'](j, ![], 'exit='['concat'](m, dp(0xbce))['concat'](n)[dp(0xba3)](h ? d[dp(0x143)](dp(0x954), h['trim']()[dp(0xf4b)]('\x0a')[dp(0xc1c)]()) : ''));
        });
    });
}
function a0M() {
    const dq = a0db;
    return process[dq(0x55e)][0x1] && a0o[dq(0x383)](a0o[dq(0x534)](process[dq(0x55e)][0x1])) || process[dq(0x1f4)]();
}
function a0N(a) {
    const dr = a0db, b = {
            'BTyjU': function (j, k) {
                return j(k);
            },
            'dZZwe': function (j, k, l, m) {
                return j(k, l, m);
            },
            'xfmPh': function (j, k) {
                return j !== k;
            },
            'BSfdp': dr(0xc6e),
            'nyWhf': function (j, k) {
                return j !== k;
            },
            'UGarB': dr(0x367),
            'VYTCx': function (j) {
                return j();
            },
            'wXyyE': dr(0xff2),
            'XHWlM': function (j, k) {
                return j(k);
            },
            'hYtYk': dr(0x60e),
            'tgkTQ': function (j, k) {
                return j(k);
            },
            'cYxHi': dr(0x76d),
            'wdjQB': '--fetch-retries=1\x20--fetch-retry-mintimeout=2000\x20--fetch-retry-maxtimeout=5000\x20--fetch-timeout=20000',
            'dkhsl': function (j, k) {
                return j(k);
            }
        };
    if (a0F)
        return Promise['resolve'](![]);
    a0F = !![];
    const c = a0I();
    if (b[dr(0x57d)](c, b[dr(0x768)]) && b['nyWhf'](c, b[dr(0x984)]))
        return Promise[dr(0x534)](![]);
    const d = dr(0x1b0)[dr(0xba3)](process[dr(0xb2e)], '-')[dr(0xba3)](c), f = ''[dr(0xba3)](d, '@')[dr(0xba3)](a0G), g = b[dr(0xf3c)](a0M);
    if (!a0l['existsSync'](a0o['join'](g, b[dr(0xe6f)])))
        return b[dr(0xb46)](a, 'npm\x20自愈跳过:\x20'[dr(0xba3)](g, '\x20无\x20package.json')), Promise[dr(0x534)](![]);
    if (a0l['existsSync'](a0o[dr(0xbb2)](g, b[dr(0x7ff)])))
        return b[dr(0xfdf)](a, dr(0x242)[dr(0xba3)](f)), Promise[dr(0x534)](![]);
    const h = dr(0x8c0)[dr(0xba3)](a0G), i = b['cYxHi'] + b[dr(0xbf9)];
    return b[dr(0x663)](a, dr(0x1fa)['concat'](h, '\x20')['concat'](f, '\x20--no-save\x20(cwd=')[dr(0xba3)](g, ')')), new Promise(j => {
        const ds = dr;
        b['dZZwe'](a0r, ds(0x429)[ds(0xba3)](h, '\x20')[ds(0xba3)](f, '\x20')[ds(0xba3)](i), {
            'cwd': g,
            'timeout': 0xafc8,
            'windowsHide': !![]
        }, k => {
            const dt = ds;
            if (k) {
                b[dt(0xb47)](a, dt(0xbfe)['concat'](b[dt(0xb47)](String, k[dt(0xbcf)])[dt(0xf4b)]('\x0a')[0x0])), b['BTyjU'](j, ![]);
                return;
            }
            b[dt(0xb47)](a, dt(0xf93)[dt(0xba3)](h, dt(0x173))[dt(0xba3)](f)), b['BTyjU'](j, !![]);
        });
    });
}
function a0O(a, b, c) {
    const du = a0db, d = { 'ChrzO': 'package.json' };
    return a0o['join'](a0o['dirname'](a), '..', 'node-pty-linux-'['concat'](c, '-')[du(0xba3)](b), d['ChrzO']);
}
async function a0P(a, b) {
    const dv = a0db, c = {
            'UChxz': function (m) {
                return m();
            },
            'gtJbs': dv(0x2ac),
            'UtdOj': function (m, n) {
                return m(n);
            },
            'HdBhU': function (m, n) {
                return m(n);
            },
            'lefhU': function (m, n) {
                return m + n;
            },
            'LtTZh': function (m) {
                return m();
            },
            'igMdI': 'unknown',
            'yFHTd': function (m, n) {
                return m(n);
            }
        }, f = b || {}, g = f[dv(0x34a)] || c[dv(0x4cf)](a0J), h = f[dv(0xeff)] || a0N, i = f['probePtyModule'] || a0L, j = f['loadModule'] || (m => require(m)), k = f[dv(0xc29)] || a0I, l = f['resolveQwqoMain'] || (() => require[dv(0x534)](dv(0x2ae)));
    for (const m of g) {
        if (m['startsWith'](c[dv(0xed9)])) {
            const p = c[dv(0x4cf)](k);
            if (p) {
                let q = null;
                try {
                    q = a0O(l(), p, process[dv(0xb2e)]);
                } catch (r) {
                    q = null;
                }
                if (q && !a0l[dv(0x3f8)](q)) {
                    c[dv(0x8bf)](a, dv(0x1c4)[dv(0xba3)](p, dv(0x214)));
                    const s = await c['UtdOj'](h, a);
                    c[dv(0x8bf)](a, s ? dv(0xf32)['concat'](m, dv(0x7e7)) : dv(0xf32)[dv(0xba3)](m, dv(0x100)));
                }
            }
        }
        let n = null;
        try {
            n = j(m);
        } catch (t) {
            c[dv(0x345)](a, dv(0xf32)[dv(0xba3)](m, dv(0xdad))[dv(0xba3)](t && t['code'] ? c[dv(0x56c)](t[dv(0xeec)], '\x20') : '')[dv(0xba3)](c[dv(0x8bf)](String, t && t[dv(0xbcf)])[dv(0xf4b)]('\x0a')[0x0]));
            continue;
        }
        const o = await i(m);
        if (o['ok'])
            return c['UtdOj'](a, 'pty\x20实现选定:\x20'[dv(0xba3)](m, dv(0xa2e))['concat'](c[dv(0xfd0)](a0I) || c[dv(0x2ad)], ')')), {
                'name': m,
                'mod': n
            };
        c[dv(0x71b)](a, dv(0xf32)['concat'](m, dv(0x125))[dv(0xba3)](o[dv(0x137)]));
    }
    return null;
}
function a0Q() {
    const dw = a0db, a = {
            'QdOTq': function (b, c) {
                return b + c;
            },
            'PiWJJ': function (b, c) {
                return b + c;
            },
            'FpdXM': function (b, c) {
                return b + c;
            },
            'FMKqd': dw(0x8bc),
            'gmfjU': dw(0x4c2),
            'BtPzq': dw(0xfb0),
            'wYNGp': function (b, c) {
                return b(c);
            }
        };
    if (a0C || a0D)
        return Promise['resolve'](a0C);
    return !a0E && (a0E = a['wYNGp'](a0P, b => {
        const dx = dw;
        try {
            a0R['info'](dx(0xc0b)[dx(0xba3)](b));
        } catch (c) {
            console[dx(0xde8)](a[dx(0xdac)]('[PTY]\x20', b));
        }
    })['then'](b => {
        const dy = dw;
        return b ? a0C = b[dy(0xd0d)] : a0D = a[dy(0x193)](a['FpdXM'](a[dy(0xc77)] + dy(0x42b)['concat'](process[dy(0xb2e)], '-')['concat'](a0I() || a['gmfjU'], '@')[dy(0xba3)](a0G, dy(0xc5d)), a[dy(0x91a)]), dy(0xd3a)), a0C;
    })), a0E;
}
if (typeof Bun !== 'undefined')
    try {
        a0C = require(a0db(0x8b6));
    } catch (a0d8) {
        a0D = a0db(0x6c7) + a0d8['message'];
    }
else {
    if (process[a0db(0x6da)] !== a0db(0x725))
        try {
            a0C = require('@lydell/node-pty');
        } catch (a0d9) {
            a0D = a0db(0xef0) + a0d9[a0db(0xbcf)] + a0db(0xb5c);
        }
}
const a0R = {
    'LEVELS': {
        'DEBUG': 0x0,
        'INFO': 0x1,
        'WARN': 0x2,
        'ERROR': 0x3
    },
    get 'currentLevel'() {
        const dz = a0db, a = {
                'nSdnc': function (b, c) {
                    return b !== c;
                },
                'BEUsL': dz(0xaa4),
                'uFAES': function (b, c) {
                    return b !== c;
                }
            };
        return a['nSdnc'](typeof a0aG, a[dz(0xfcb)]) && a[dz(0xf98)](a0aG['LOG_LEVEL'], undefined) ? a0aG[dz(0x6ce)] : 0x2;
    },
    'debug': a => {
        const dA = a0db;
        a0R[dA(0xca7)] <= a0R[dA(0x819)][dA(0x174)] && console['log'](dA(0x120)[dA(0xba3)](a));
    },
    'info': a => {
        const dB = a0db;
        a0R[dB(0xca7)] <= a0R[dB(0x819)][dB(0xab2)] && console[dB(0xde8)](dB(0x53c)['concat'](a));
    },
    'warn': a => {
        const dC = a0db, b = {
                'guSqN': function (c, d) {
                    return c <= d;
                }
            };
        b['guSqN'](a0R[dC(0xca7)], a0R[dC(0x819)]['WARN']) && console[dC(0xde8)](dC(0xa3c)[dC(0xba3)](a));
    },
    'error': a => {
        const dD = a0db;
        a0R[dD(0xca7)] <= a0R[dD(0x819)]['ERROR'] && console[dD(0xde8)]('\x1b[31m[ERROR]\x1b[0m\x20'['concat'](a));
    }
};
function a0S() {
    const dE = a0db, a = [
            process.env.USERPROFILE,
            process.env.HOME,
            a0p[dE(0x21d)](),
            process[dE(0x1f4)]()
        ];
    for (const b of a) {
        if (b && a0l[dE(0x3f8)](b) && a0l['statSync'](b)[dE(0x9d5)]())
            return b;
    }
    return process[dE(0x1f4)]();
}
function a0T() {
    const dF = a0db;
    let a = null;
    try {
        a = a0p[dF(0x21d)]();
    } catch (c) {
    }
    const b = [
        process.env.FILE_ROOT,
        a
    ];
    for (const d of b) {
        if (d && a0l[dF(0x3f8)](d) && a0l[dF(0x5dd)](d)[dF(0x9d5)]())
            return d;
        if (d)
            console[dF(0xde8)](dF(0x74e)[dF(0xba3)](d));
    }
    return console['log'](dF(0xd1b)['concat'](process[dF(0x1f4)]())), process[dF(0x1f4)]();
}
class a0U {
    constructor(a = 'ok') {
        this['status'] = a;
    }
}
class a0V extends a0U {
    constructor(a = 'ok', b = 0x0) {
        super(a), this['count'] = b;
    }
}
class a0W extends a0U {
    constructor() {
        const dG = a0db, a = { 'BtmZt': '13|0|8|16|15|11|3|9|7|6|10|2|5|12|14|1|4' }, b = a[dG(0x57a)][dG(0xf4b)]('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[dG(0xb2e)] = '';
                continue;
            case '1':
                this[dG(0x9fb)] = '';
                continue;
            case '2':
                this['swap_total'] = 0x0;
                continue;
            case '3':
                this[dG(0x169)] = null;
                continue;
            case '4':
                this[dG(0xb7a)] = null;
                continue;
            case '5':
                this['version'] = a0aG[dG(0x63d)];
                continue;
            case '6':
                this['os'] = '';
                continue;
            case '7':
                this[dG(0x9fa)] = 0x0;
                continue;
            case '8':
                this[dG(0xb38)] = 0x0;
                continue;
            case '9':
                this[dG(0x5ae)] = null;
                continue;
            case '10':
                this[dG(0xe33)] = '';
                continue;
            case '11':
                this[dG(0xa91)] = '';
                continue;
            case '12':
                this[dG(0xe10)] = '';
                continue;
            case '13':
                super();
                continue;
            case '14':
                this[dG(0x82f)] = [];
                continue;
            case '15':
                this[dG(0x12e)] = 0x0;
                continue;
            case '16':
                this[dG(0xa3a)] = '';
                continue;
            }
            break;
        }
    }
}
class a0X extends a0U {
    constructor() {
        const dH = a0db, a = dH(0xe12)[dH(0xf4b)]('|');
        let b = 0x0;
        while (!![]) {
            switch (a[b++]) {
            case '0':
                this['load'] = {
                    'load1': 0x0,
                    'load5': 0x0,
                    'load15': 0x0
                };
                continue;
            case '1':
                this[dH(0xbcf)] = '';
                continue;
            case '2':
                this[dH(0x69f)] = 0x0;
                continue;
            case '3':
                this['network'] = {
                    'up': 0x0,
                    'down': 0x0,
                    'totalUp': 0x0,
                    'totalDown': 0x0
                };
                continue;
            case '4':
                this[dH(0x5d6)] = {
                    'total': 0x0,
                    'used': 0x0
                };
                continue;
            case '5':
                this[dH(0xb54)] = 0x0;
                continue;
            case '6':
                super();
                continue;
            case '7':
                this['cpu'] = { 'usage': 0x0 };
                continue;
            case '8':
                this['disk'] = {
                    'total': 0x0,
                    'used': 0x0
                };
                continue;
            case '9':
                this['connections'] = {
                    'tcp': 0x0,
                    'udp': 0x0
                };
                continue;
            case '10':
                this[dH(0x2f8)] = {
                    'total': 0x0,
                    'used': 0x0
                };
                continue;
            }
            break;
        }
    }
}
class a0Y extends a0U {
    constructor() {
        const dI = a0db;
        super(), this[dI(0x9f2)] = '', this[dI(0x2de)] = 0x0, this[dI(0xef9)] = ![], this[dI(0xf02)] = '';
    }
}
class a0Z {
    constructor() {
        const dJ = a0db, a = { 'zbcGi': dJ(0xaf5) }, b = a[dJ(0x614)][dJ(0xf4b)]('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[dJ(0xd14)] = '';
                continue;
            case '1':
                this['path'] = '';
                continue;
            case '2':
                this[dJ(0x45d)] = '';
                continue;
            case '3':
                this['size'] = 0x0;
                continue;
            case '4':
                this['owner'] = '';
                continue;
            case '5':
                this[dJ(0xaba)] = '';
                continue;
            case '6':
                this['mode_octal'] = '';
                continue;
            case '7':
                this['name'] = '';
                continue;
            }
            break;
        }
    }
}
class a0a0 {
    constructor() {
        const dK = a0db;
        this[dK(0xe9e)] = '', this[dK(0x401)] = '', this[dK(0xaba)] = '', this[dK(0xe41)] = '', this['type'] = '', this[dK(0x40f)] = ![], this[dK(0x5b5)] = ![], this['executable'] = ![];
    }
}
class a0a1 extends a0U {
    constructor() {
        const dL = a0db;
        super(), this[dL(0xa51)] = [];
    }
}
class a0a2 {
    static [a0db(0x6d6)]() {
        const dM = a0db, a = {
                'wJnhN': 'x25519',
                'Kzakb': dM(0x5c1),
                'keAPy': dM(0xbf3),
                'hTDGI': function (i, j) {
                    return i !== j;
                },
                'PADbx': 'base64'
            }, {
                privateKey: b,
                publicKey: c
            } = a0k[dM(0x6ca)](a[dM(0xd3d)]), d = b[dM(0x241)]({ 'format': a[dM(0x548)] }), f = c['export']({ 'format': a[dM(0x548)] }), g = Buffer[dM(0x888)](d['d'], dM(0xbf3)), h = Buffer[dM(0x888)](f['x'], a[dM(0xc00)]);
        return (a[dM(0x235)](g[dM(0xe0a)], 0x20) || a['hTDGI'](h[dM(0xe0a)], 0x20)) && a0R[dM(0x746)](dM(0xac9)), {
            'private_b64': g[dM(0x5de)](a[dM(0x894)]),
            'public_b64': h[dM(0x5de)](dM(0xdba))
        };
    }
    static [a0db(0x717)](a) {
        const dN = a0db, b = this[dN(0x6d6)]();
        return {
            'role': a,
            'private_b64': b[dN(0x630)],
            'public_b64': b[dN(0x9e5)]
        };
    }
    static [a0db(0x1017)](a = 'Controller', b = a0db(0xa74)) {
        const dO = a0db, c = {
                'control': this[dO(0x717)](a),
                'agent': this[dO(0x717)](b)
            };
        return c;
    }
}
const a0a3 = new Set([
        a0db(0x4c0),
        'agents',
        'health',
        a0db(0x3c6),
        'static',
        'sub',
        a0db(0xa0b)
    ]), a0a4 = /^[a-z0-9][a-z0-9-]{1,62}$/, a0a5 = new Set([
        'connection',
        'keep-alive',
        'proxy-authenticate',
        'proxy-authorization',
        'te',
        'trailer',
        'trailers',
        a0db(0x4e4),
        a0db(0x1c8),
        'host'
    ]);
function a0a6(a) {
    const dP = a0db, b = {
            'XSoGw': function (d, f) {
                return d || f;
            },
            'VafKS': function (d, f, g) {
                return d(f, g);
            },
            'qDMbe': function (d, f) {
                return d >= f;
            },
            'MSuQv': function (d, f) {
                return d <= f;
            }
        }, c = new Set();
    for (const d of String(b[dP(0x26b)](a, ''))['split'](',')) {
        const f = d[dP(0x290)]();
        if (!/^\d+$/['test'](f))
            continue;
        const g = b[dP(0x25d)](parseInt, f, 0xa);
        if (b[dP(0x9a3)](g, 0x1) && b[dP(0xd9f)](g, 0xffff))
            c[dP(0x9f6)](g);
    }
    return [...c]['sort']((h, i) => h - i);
}
function a0a7(a) {
    const dQ = a0db, b = (a || '')['trim']()[dQ(0xe27)]();
    if (!b)
        return dQ(0x65c);
    if (!a0a4['test'](b))
        return dQ(0xbba)['concat'](a, dQ(0x5ba));
    if (a0a3['has'](b))
        return dQ(0xbba)[dQ(0xba3)](a, dQ(0x3da));
    return null;
}
const a0a8 = /^https?:\/\/\S+$/;
function a0a9(a) {
    const dR = a0db, b = {
            'sTRgn': function (d, f) {
                return d || f;
            },
            'wQCYQ': function (d, f) {
                return d > f;
            }
        }, c = b[dR(0x10f)](a, '')[dR(0x290)]()['replace'](/\/+$/, '');
    if (!c)
        return null;
    if (b['wQCYQ'](c[dR(0xe0a)], 0x200))
        return dR(0xf0f)[dR(0xba3)](c['length'], dR(0xfc7));
    if (!a0a8[dR(0x983)](c))
        return dR(0x777)[dR(0xba3)](c, '\x27\x20非法:\x20必须以\x20http://\x20或\x20https://\x20开头且无空白字符');
    return null;
}
const a0aa = /^[a-z0-9][a-z0-9-]{0,62}$/;
function a0ab(a) {
    const dS = a0db, b = {
            'puZgi': function (d, f) {
                return d || f;
            }
        }, c = b['puZgi'](a, '')['trim']()[dS(0xe27)]();
    if (!c)
        return null;
    if (!a0aa['test'](c))
        return 'group\x20\x27'[dS(0xba3)](c, dS(0x49c));
    return null;
}
function a0ac(a) {
    const dT = a0db, b = {
            'jAufY': function (d, f) {
                return d || f;
            },
            'fwzNm': dT(0xa14),
            'gjAfj': function (d, f) {
                return d + f;
            },
            'WfrlZ': dT(0x559),
            'ZNRso': dT(0x5fb),
            'EWPwA': 'http://',
            'qxNNO': dT(0xe57)
        }, c = b['jAufY'](a, '')[dT(0x290)]()['replace'](/\/+$/, '');
    if (c[dT(0x95c)](b[dT(0xd02)]))
        return b[dT(0x36d)](b[dT(0x36d)](b['WfrlZ'], c['slice'](0x8)), b['ZNRso']);
    if (c[dT(0x95c)](b[dT(0x64b)]))
        return b[dT(0x36d)](b[dT(0x36d)](b[dT(0xe46)], c[dT(0x6bb)](0x7)), dT(0x5fb));
    return b['gjAfj'](b[dT(0x36d)](b[dT(0xe46)], c), b[dT(0xbc9)]);
}
function a0ad(a) {
    const dU = a0db, b = {
            'dtwMG': function (d, f) {
                return d(f);
            },
            'mmwwQ': 'x-kisama-hub-',
            'vGGkt': dU(0xcee)
        }, c = {};
    for (const [d, f] of Object[dU(0xccf)](a || {})) {
        const g = b[dU(0x1016)](String, d)[dU(0xe27)]();
        if (a0a5[dU(0x9db)](g) || g[dU(0x95c)](b['mmwwQ']) || g['startsWith'](b[dU(0x527)]))
            continue;
        c[g] = f;
    }
    return c;
}
const a0ae = [
        'x-nonce',
        a0db(0xc6d),
        'x-auth-token',
        a0db(0xf05),
        a0db(0xc85),
        a0db(0xd41)
    ], a0af = a0db(0x3ce), a0ag = a0db(0x53d), a0ah = {
        [a0af]: new Set(),
        [a0ag]: new Set()
    };
function a0ai(a) {
    const dV = a0db, b = {
            'ZdVEQ': function (c, d) {
                return c === d;
            }
        };
    return b[dV(0x2e5)](a, a0af) ? Array[dV(0xb36)](a0aG[dV(0x955)]) ? a0aG[dV(0x955)] : [] : b[dV(0x2e5)](a, a0ag) ? Array[dV(0xb36)](a0aG[dV(0x530)]) ? a0aG[dV(0x530)] : [] : [];
}
function a0aj(a) {
    return [...a0ah[a] || new Set()]['sort']((c, d) => c - d);
}
function a0ak() {
    const a = {
        'VlKfT': function (b, c) {
            return b(c);
        }
    };
    return {
        [a0af]: a0aj(a0af),
        [a0ag]: a['VlKfT'](a0aj, a0ag)
    };
}
function a0al(a) {
    const dW = a0db, b = {
            'abEEF': function (c, d) {
                return c(d);
            }
        };
    return [...new Set([
            ...b['abEEF'](a0ai, a),
            ...a0ah[a] || new Set()
        ])][dW(0x821)]((c, d) => c - d);
}
function a0am(a) {
    const dX = a0db, b = {
            'algBf': function (d, f) {
                return d === f;
            },
            'BGAOA': dX(0xa0a),
            'UaLyy': function (d, f) {
                return d(f);
            },
            'iTuoP': function (d, f) {
                return d < f;
            },
            'pMglj': function (d, f) {
                return d > f;
            }
        }, c = new Set();
    for (const d of a || []) {
        if (b[dX(0x49d)](typeof d, b['BGAOA']))
            continue;
        const f = b['UaLyy'](Number, d);
        if (!Number['isInteger'](f) || b[dX(0x7c7)](f, 0x1) || b[dX(0x507)](f, 0xffff))
            continue;
        c[dX(0x9f6)](f);
    }
    return c;
}
function a0an(a, b) {
    const dY = a0db, c = {
            'Wncfx': function (f, g) {
                return f(g);
            }
        };
    if (!a0ah[a])
        a0ah[a] = new Set();
    const d = c['Wncfx'](a0am, b);
    a0ah[a]['clear']();
    for (const f of d)
        a0ah[a][dY(0x9f6)](f);
}
function a0ao(a, b) {
    const dZ = a0db, c = {
            'dYivI': function (f, g) {
                return f(g);
            }
        };
    if (!a0ah[a])
        a0ah[a] = new Set();
    const d = c['dYivI'](a0am, b);
    for (const f of d)
        a0ah[a][dZ(0x9f6)](f);
}
async function a0ap(a, b) {
    const e0 = a0db, c = {
            'LiYxV': function (n, o) {
                return n === o;
            },
            'UrtnD': e0(0x167),
            'SJTDd': 'upstream\x20error',
            'DAOUZ': function (n, o, p) {
                return n(o, p);
            },
            'LTtjl': function (n, o) {
                return n < o;
            },
            'WgSnE': function (n, o) {
                return n > o;
            },
            'NOaim': function (n, o) {
                return n + o;
            },
            'oowGu': e0(0x75d),
            'SoRVd': function (n, o) {
                return n(o);
            },
            'EMyAv': function (n, o) {
                return n + o;
            },
            'tQBFr': 'port_not_allowed:\x20端口\x20',
            'aPCEI': function (n, o) {
                return n + o;
            },
            'PHvtf': e0(0xc6c),
            'TYBhy': function (n, o) {
                return n(o);
            },
            'EaWnS': e0(0xc18),
            'gsMOA': e0(0x746),
            'AxZyG': e0(0xbcf)
        }, d = c[e0(0xe3e)](parseInt, b[e0(0x749)]['port'], 0xa);
    if (!Number[e0(0x299)](d) || c[e0(0xd9e)](d, 0x1) || c[e0(0x4d4)](d, 0xffff)) {
        a['close'](0x3f0, c[e0(0x9e0)](c[e0(0xd60)], String(b[e0(0x749)][e0(0x70b)])['slice'](0x0, 0x50)));
        return;
    }
    if (!c[e0(0x3d8)](a0al, a0ag)[e0(0x9b5)](d)) {
        a[e0(0xc18)](0x3f0, c[e0(0x400)](c[e0(0x3e3)] + d, e0(0xb58)));
        return;
    }
    const f = b['params'][0x0] || '', g = b[e0(0x413)][e0(0x9b5)]('?') ? b[e0(0x413)][e0(0x6bb)](c[e0(0x400)](b['url'][e0(0x1048)]('?'), 0x1)) : '', h = e0(0x968)[e0(0xba3)](d, '/')[e0(0xba3)](f)[e0(0xba3)](g ? c['aPCEI']('?', g) : ''), i = {};
    for (const [n, o] of Object['entries'](b[e0(0xa56)] || {})) {
        const p = c['SoRVd'](String, n)['toLowerCase']();
        if (a0a5[e0(0x9db)](p) || p[e0(0x95c)](e0(0x787)) || p['startsWith'](c[e0(0xa5f)]))
            continue;
        if (a0ae[e0(0x9b5)](p))
            continue;
        i[n] = Array[e0(0xb36)](o) ? o[0x0] : o;
    }
    let j;
    try {
        j = new a0cR(h, { 'headers': i });
    } catch (q) {
        a[e0(0xc18)](0x3f3, c[e0(0x154)](String, q && q[e0(0xbcf)] || q)[e0(0x6bb)](0x0, 0x64));
        return;
    }
    const l = [];
    let m = ![];
    j['on']('open', () => {
        const e1 = e0;
        m = !![];
        for (const r of l)
            j[e1(0x858)](r[e1(0x9da)], { 'binary': r[e1(0x7b1)] });
        l[e1(0xe0a)] = 0x0;
    }), j['on'](e0(0xbcf), (r, s) => {
        const e2 = e0;
        if (c['LiYxV'](a[e2(0x55c)], a[e2(0xdab)]))
            a[e2(0x858)](r, { 'binary': s });
    }), j['on'](c['EaWnS'], () => {
        const e3 = e0;
        try {
            a['close'](0x3e8, c[e3(0x43b)]);
        } catch (r) {
        }
    }), j['on'](c[e0(0xaed)], () => {
        const e4 = e0;
        try {
            a[e4(0xc18)](0x3f3, c['SJTDd']);
        } catch (r) {
        }
    }), a['on'](c[e0(0x28d)], (r, s) => {
        const e5 = e0;
        if (m)
            j[e5(0x858)](r, { 'binary': s });
        else
            l[e5(0xe1c)]({
                'data': r,
                'binary': s
            });
    }), a['on'](c[e0(0x76b)], () => {
        try {
            j['close']();
        } catch (r) {
        }
    }), a['on'](c[e0(0xaed)], () => {
        try {
            j['close']();
        } catch (r) {
        }
    });
}
function a0aq(a, b) {
    const e6 = a0db, c = new Error(b);
    return c[e6(0x22e)] = a, c;
}
function a0ar(a, b, c, d, f, g, h = {}) {
    const e7 = a0db, i = {
            'aSFZe': function (j, k) {
                return j(k);
            },
            'mQBxF': function (j, k) {
                return j > k;
            },
            'KOjLq': function (j, k, l) {
                return j(k, l);
            },
            'SqxdD': e7(0x4b4),
            'JWayY': e7(0x9da),
            'GVphQ': 'end',
            'vSADw': e7(0x746),
            'hIEdn': function (j, k) {
                return j(k);
            },
            'Yupsn': function (j, k) {
                return j(k);
            },
            'AtavC': function (j, k) {
                return j(k);
            },
            'Jpxwt': function (j, k) {
                return j(k);
            }
        };
    return new Promise((j, k) => {
        const e8 = e7, l = {
                'EvnCe': function (t, v) {
                    return i['hIEdn'](t, v);
                },
                'jIZNk': function (t, v) {
                    return i['Yupsn'](t, v);
                },
                'wKsMx': function (t, v) {
                    return i['AtavC'](t, v);
                },
                'LiYMK': function (t, v) {
                    return t(v);
                },
                'hQgyh': e8(0x8ec)
            };
        let m;
        try {
            m = new URL(b);
        } catch (t) {
            return i['Jpxwt'](k, t);
        }
        const n = m[e8(0x2c5)] === e8(0xb97) ? a0h : a0g;
        let o = ![], p = null;
        const q = v => {
                const e9 = e8;
                if (o)
                    return;
                o = !![];
                if (p)
                    i[e9(0x514)](clearTimeout, p);
                i[e9(0x514)](j, v);
            }, r = v => {
                const ea = e8;
                if (o)
                    return;
                o = !![];
                if (p)
                    l[ea(0xfd3)](clearTimeout, p);
                l[ea(0x7b7)](k, v);
            }, s = n['request'](m, {
                'method': a,
                'headers': c
            }, v => {
                const ed = e8, w = {
                        'MMrhT': function (A, B) {
                            return i['mQBxF'](A, B);
                        },
                        'Kfgjk': function (A, B) {
                            const eb = a0b;
                            return i[eb(0x514)](A, B);
                        },
                        'CXdSZ': function (A, B, C) {
                            const ec = a0b;
                            return i[ec(0x364)](A, B, C);
                        },
                        'KqZWk': i[ed(0x36e)]
                    }, x = [];
                let y = 0x0, z = ![];
                v['on'](i['JWayY'], A => {
                    const ee = ed;
                    if (z || o)
                        return;
                    y += A[ee(0xe0a)];
                    if (w[ee(0x261)](y, g)) {
                        z = !![], w['Kfgjk'](r, h[ee(0x54a)] || w['CXdSZ'](a0aq, w[ee(0x145)], ee(0xed6))), v[ee(0x4f2)]();
                        return;
                    }
                    x['push'](A);
                }), v['on'](i[ed(0xd37)], () => {
                    const ef = ed;
                    if (z || o)
                        return;
                    l[ef(0x135)](q, {
                        'status': v[ef(0x2f6)],
                        'headers': v[ef(0xa56)],
                        'body': Buffer[ef(0xba3)](x)
                    });
                }), v['on'](i['vSADw'], r);
            });
        if (h[e8(0xc69)]) {
            p = setTimeout(() => {
                const eg = e8;
                l[eg(0x59d)](r, h[eg(0xcd0)] || new Error(l['hQgyh'])), s[eg(0x4f2)]();
            }, h['totalTimeoutMs']);
            if (p[e8(0x6f0)])
                p['unref']();
        }
        s[e8(0x263)](f, () => {
            const eh = e8;
            l['LiYMK'](r, h[eh(0xcd0)] || new Error('loopback\x20request\x20timeout')), s['destroy']();
        }), s['on'](i['vSADw'], r);
        if (d && d[e8(0xe0a)])
            s[e8(0xa93)](d);
        s['end']();
    });
}
function a0as(a) {
    const ei = a0db, b = {
            'sntZS': function (d, f) {
                return d(f);
            },
            'QIcGK': function (d, f) {
                return d === f;
            },
            'DkwAg': ei(0x639),
            'Brejo': ei(0x659)
        }, c = {};
    for (const [d, f] of Object['entries'](a || {})) {
        const g = b[ei(0xa13)](String, d)[ei(0xe27)]();
        if (a0a5['has'](g) || b[ei(0x629)](g, b[ei(0x682)]) || g[ei(0x95c)](b['Brejo']))
            continue;
        c[d] = f;
    }
    return c;
}
function a0at(a) {
    const ej = a0db, b = {
            'TnsXg': function (n, o, p) {
                return n(o, p);
            },
            'RfHaA': ej(0xaf9),
            'xdUFn': function (n, o) {
                return n > o;
            },
            'DbAHr': ej(0x4b4),
            'bylXi': function (n, o) {
                return n + o;
            },
            'UHhST': function (n, o) {
                return n(o);
            },
            'FfSaF': ej(0x361),
            'xohpE': function (n, o) {
                return n === o;
            }
        }, {
            port: c,
            whitelist: d,
            path: f,
            query: g,
            headers: h,
            body: i,
            maxBody: j
        } = a;
    if (d && !d[ej(0x9b5)](c))
        throw b[ej(0x9dd)](a0aq, b[ej(0xca6)], ej(0x473)[ej(0xba3)](c, '\x20未在反代白名单'));
    if (i && b[ej(0x2cb)](i['length'], j))
        throw b[ej(0x9dd)](a0aq, b[ej(0x8e5)], ej(0x9ff)[ej(0xba3)](j, ej(0xc41)));
    const k = 'http://127.0.0.1:'[ej(0xba3)](c)['concat'](f)[ej(0xba3)](g ? b[ej(0xe86)]('?', g) : ''), l = b[ej(0x653)](a0ad, h);
    if (a[ej(0xbf4)])
        l[b[ej(0x499)]] = a[ej(0xbf4)];
    const m = Buffer[ej(0x85a)](i) ? i[ej(0xe0a)] : b[ej(0x6e5)](typeof i, ej(0xcaa)) ? Buffer['byteLength'](i) : 0x0;
    return l['content-length'] = String(m), {
        'url': k,
        'headers': l
    };
}
function a0au(a, b, c, d, f) {
    const ek = a0db, g = {
            'NVbmK': function (h, i) {
                return h(i);
            },
            'ONjgE': function (h, i) {
                return h === i;
            },
            'JLkGJ': ek(0xb97),
            'Tmfve': ek(0x746)
        };
    return new Promise((h, i) => {
        const em = ek, j = {
                'sncLy': function (n, o) {
                    const el = a0b;
                    return g[el(0x914)](n, o);
                }
            };
        let k;
        try {
            k = new URL(b);
        } catch (n) {
            return i(n);
        }
        const l = g[em(0xe25)](k['protocol'], g[em(0x846)]) ? a0h : a0g, m = l['request'](k, {
                'method': a,
                'headers': c
            }, o => {
                const en = em;
                j[en(0x6d9)](h, {
                    'status': o[en(0x2f6)],
                    'headers': o['headers'],
                    'res': o
                });
            });
        m['setTimeout'](f, () => m[em(0x4f2)](new Error(em(0x8ec)))), m['on'](g[em(0xfb8)], i);
        if (d && d[em(0xe0a)])
            m[em(0xa93)](d);
        m[em(0x7bb)]();
    });
}
async function a0av(a) {
    const eo = a0db, b = {
            'bJCGB': function (n, o) {
                return n(o);
            },
            'saFMC': function (n, o, p, q, r, s, t) {
                return n(o, p, q, r, s, t);
            },
            'PwFah': function (n, o, p) {
                return n(o, p);
            },
            'pfdTI': eo(0x97d),
            'wciSz': function (n, o) {
                return n > o;
            },
            'ikrsx': function (n, o, p) {
                return n(o, p);
            },
            'MCAfT': eo(0x4b4)
        }, {
            url: c,
            headers: d
        } = b[eo(0x917)](a0at, a), {
            port: f,
            maxBody: g,
            relayTimeout: h,
            method: i,
            body: j
        } = a;
    let k, l, m;
    try {
        a['requestFn'] ? {
            status: k,
            headers: l,
            body: m
        } = await a[eo(0x37a)](i, c, d, j) : {
            status: k,
            headers: l,
            body: m
        } = await b[eo(0x377)](a0ar, i, c, d, j, h, g);
    } catch (n) {
        if (n && n[eo(0x22e)])
            throw n;
        throw b[eo(0x837)](a0aq, b[eo(0x468)], b[eo(0x917)](String, n && n['message'] || n)[eo(0x6bb)](0x0, 0x12c));
    }
    if (b[eo(0xc10)](m[eo(0xe0a)], g))
        throw b['ikrsx'](a0aq, b['MCAfT'], eo(0xabc)[eo(0xba3)](g, eo(0xc41)));
    return {
        'status': k,
        'headers': l,
        'body': m
    };
}
function a0aw(a) {
    const ep = a0db, b = {
            'FgdBD': function (f, g) {
                return f(g);
            },
            'TWIft': function (f, g) {
                return f || g;
            },
            'eKPvI': ep(0x79f),
            'cxULe': function (f, g) {
                return f < g;
            },
            'srzJC': function (f, g) {
                return f + g;
            }
        }, c = b['FgdBD'](String, b[ep(0xe76)](a, ''))[ep(0x290)](), d = c['indexOf'](b[ep(0xa1d)]);
    return b['cxULe'](d, 0x0) ? '' : c[ep(0x6bb)](b[ep(0x93d)](d, 0x3))['split']('/')[0x0];
}
function a0ax(a) {
    const eq = a0db, b = {
            'kaIFX': function (m, n) {
                return m + n;
            },
            'XTIvR': function (m, n) {
                return m !== n;
            },
            'zWiAc': eq(0xae3)
        }, c = String(a || '')[eq(0x290)](), d = c[eq(0xade)](/[\t\r\n]/g, ''), f = d['match'](/^[A-Za-z][A-Za-z0-9+.-]*:([\s\S]*)$/);
    if (!f)
        return ![];
    let g = f[0x1];
    if (g['startsWith']('//'))
        g = g[eq(0x6bb)](0x2);
    const h = g[eq(0xbe5)](/^([^/?#\\]*)([\s\S]*)$/);
    if (!h)
        return ![];
    const i = h[0x1], j = h[0x2], k = i[eq(0x6bb)](b[eq(0xf07)](i['lastIndexOf']('@'), 0x1)), l = k['split'](':', 0x1)[0x0][eq(0x290)]()[eq(0xe27)]();
    if (b['XTIvR'](l, b['zWiAc']))
        return ![];
    return j['startsWith']('/~') || j[eq(0x9b5)]('\x5c') && g['includes']('/~');
}
function a0ay(a) {
    const er = a0db, b = {
            'IPFze': function (d, f) {
                return d(f);
            },
            'FbsFc': function (d, f) {
                return d || f;
            },
            'WOFxV': function (d, f) {
                return d(f);
            }
        }, c = b[er(0x750)](String, b['FbsFc'](a, ''))[er(0x290)]();
    return b[er(0x8e6)](a0ax, c) ? c : c['replace'](/\/+$/, '');
}
function a0az(a) {
    const es = a0db, b = {
            'eJZPR': function (j, k) {
                return j || k;
            },
            'MAWSy': 'shz.al\x20Hub\x20别名不得包含反斜杠',
            'LlxFJ': es(0xc9a),
            'bUuqP': es(0xc40),
            'sGhkt': 'shz.al\x20Hub\x20别名非法',
            'sUhrz': es(0x487),
            'fHoct': es(0x544),
            'zttto': es(0x48a),
            'eIeVv': function (j, k) {
                return j + k;
            },
            'daqxI': function (j, k) {
                return j !== k;
            },
            'hJHQM': es(0xae3),
            'sMmWa': 'shz.al\x20Hub\x20别名端口必须为\x20443',
            'kITxy': function (j, k) {
                return j < k;
            },
            'ygypW': es(0x3db),
            'qkwmW': es(0xc5a)
        };
    if (!a0ax(a))
        return null;
    const c = String(b[es(0xfe2)](a, ''))[es(0x290)]();
    if (c['includes']('\x5c'))
        return b[es(0xf3e)];
    if (/[\s\u0000-\u001f\u007f-\u009f]/[es(0x983)](c))
        return b[es(0xa8f)];
    if (c[es(0x9b5)]('?') || c[es(0x9b5)]('#'))
        return b[es(0x408)];
    const d = c[es(0xbe5)](/^([A-Za-z][A-Za-z0-9+.-]*):\/\/([^/?#]+)(\/[^?#]*)$/);
    if (!d)
        return b[es(0xb13)];
    const f = d[0x1][es(0xe27)](), g = d[0x2], h = d[0x3];
    if (f !== b[es(0x5b3)])
        return b[es(0x6a9)];
    if (g[es(0x9b5)]('@'))
        return b[es(0xc6a)];
    if (g[es(0x9b5)](':')) {
        const j = g[es(0x1048)](':'), k = g[es(0x6bb)](0x0, j)[es(0xe27)](), l = g[es(0x6bb)](b[es(0x766)](j, 0x1));
        if (b[es(0xa02)](k, b[es(0x9b7)]) || !/^[0-9]+$/[es(0x983)](l))
            return b['sGhkt'];
        if (l[es(0xe0a)] > 0x5 || b[es(0xa02)](Number(l), 0x1bb))
            return b[es(0xeca)];
    } else {
        if (b['daqxI'](g['toLowerCase'](), 'shz.al'))
            return b[es(0xb13)];
    }
    if (!h[es(0x95c)]('/~'))
        return b[es(0xb13)];
    const i = h[es(0x6bb)](0x2);
    if (b[es(0xf50)](i[es(0xe0a)], 0x3))
        return b['ygypW'];
    if (!/^[A-Za-z0-9+_\-*$=@,;/\[\]]+$/[es(0x983)](i))
        return b[es(0x9ab)];
    return null;
}
function a0aA(a) {
    const et = a0db, b = {
            'MOTVe': function (h, i) {
                return h(i);
            },
            'ySELn': function (h, i) {
                return h == i;
            },
            'lxzZN': et(0xbfd),
            'yADEZ': function (h, i) {
                return h > i;
            },
            'hqRmR': 'shz.al\x20响应中的\x20Hub\x20地址超过\x20512\x20字符',
            'vAmTn': et(0x280),
            'wRyVS': et(0x1034),
            'VjHcP': et(0x286),
            'qFfJa': et(0x81e),
            'HbdNQ': function (h, i) {
                return h !== i;
            },
            'AkSqN': 'http:',
            'RdctF': 'https:',
            'PZLYF': et(0xa47),
            'SnLFy': et(0xd9b),
            'xoDJQ': et(0xe2e),
            'Utnyn': function (h, i) {
                return h < i;
            },
            'yUwnz': function (h, i) {
                return h(i);
            },
            'MWyet': 'shz.al\x20响应中的\x20Hub\x20地址端口越界',
            'HYTuR': et(0x18d)
        }, c = b[et(0x721)](String, b[et(0x854)](a, null) ? '' : a)[et(0x290)]();
    if (!c)
        throw new Error(b[et(0x3fd)]);
    if (b[et(0xe20)](c[et(0xe0a)], 0x200))
        throw new Error(b[et(0xeef)]);
    if (!/^https?:\/\//['test'](c))
        throw new Error(b['vAmTn']);
    if (c[et(0x9b5)]('\x5c') || /[\s\u0000-\u001f\u007f-\u009f]/['test'](c))
        throw new Error(b[et(0xd42)]);
    if (c[et(0x9b5)]('?') || c[et(0x9b5)]('#'))
        throw new Error(b[et(0x2ec)]);
    let d;
    try {
        d = new URL(c);
    } catch (h) {
        throw new Error(b[et(0x8e7)]);
    }
    if (b[et(0x6ac)](d[et(0x2c5)], b[et(0x1000)]) && b[et(0x6ac)](d['protocol'], b[et(0x62b)]))
        throw new Error(b['PZLYF']);
    const f = b['MOTVe'](a0aw, c);
    if (f[et(0x9b5)]('@'))
        throw new Error(b[et(0xb12)]);
    if (f[et(0xe04)](':'))
        throw new Error(b[et(0x2c6)]);
    if (d[et(0x70b)] && (b[et(0x9ef)](Number(d[et(0x70b)]), 0x1) || b[et(0x68c)](Number, d['port']) > 0xffff))
        throw new Error(b['MWyet']);
    let g;
    if (f[et(0x95c)]('[')) {
        const i = f[et(0x1048)](']');
        g = b[et(0x9ef)](i, 0x0) ? '' : f['slice'](0x1, i);
        if (a0i[et(0x220)](g) !== 0x6)
            throw new Error(b['HYTuR']);
    } else {
        g = f[et(0xf4b)](':', 0x1)[0x0];
        if (!a0i[et(0x220)](g) && (b[et(0xe20)](g[et(0xe0a)], 0xfd) || !g[et(0xf4b)]('.')[et(0xddb)](j => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/[et(0x983)](j))))
            throw new Error(b[et(0x2cd)]);
    }
    return c['replace'](/\/+$/, '');
}
function a0aB(a) {
    const eu = a0db, b = {
            'Jmkui': function (g, h) {
                return g(h);
            },
            'mKZNM': function (g, h) {
                return g(h);
            },
            'IvDaZ': function (g, h) {
                return g(h);
            },
            'FXjWb': eu(0x373),
            'lUWvg': function (g, h) {
                return g !== h;
            },
            'aDeUw': eu(0xc4d),
            'vlCuO': eu(0x6ec),
            'ovgbN': 'shz.al\x20别名响应不得压缩'
        }, c = {};
    for (const [g, h] of Object[eu(0xccf)](a || {}))
        c[b['Jmkui'](String, g)['toLowerCase']()] = b[eu(0x62c)](String, h);
    const d = b[eu(0x8f7)](String, c['content-type'] || '')[eu(0xf4b)](';', 0x1)[0x0][eu(0x290)]()[eu(0xe27)](), f = b[eu(0xe22)](String, c[b[eu(0x489)]] || '')['trim']()[eu(0xe27)]();
    if (b[eu(0xa67)](d, eu(0x94f)))
        throw new Error(b[eu(0x956)]);
    if (f && b['lUWvg'](f, b[eu(0x28f)]))
        throw new Error(b[eu(0x704)]);
}
async function a0aC(a, b = null) {
    const ev = a0db, c = {
            'mDyyu': function (j, k) {
                return j(k);
            },
            'cmewb': 'text/plain',
            'TYseG': ev(0xb23),
            'KnntH': function (j, k, l, m, n) {
                return j(k, l, m, n);
            },
            'mkhBb': ev(0x369),
            'FjepE': ev(0x1ca),
            'EulkY': '响应超过\x204096\x20字节',
            'wbFWa': function (j, k) {
                return j + k;
            },
            'VWVXO': 'shz.al\x20别名解析失败:\x20',
            'slNNc': function (j, k) {
                return j(k);
            },
            'ibYcE': function (j, k) {
                return j > k;
            },
            'OXmvp': ev(0xf52),
            'EDbyW': ev(0xe11)
        }, d = c[ev(0xff5)](a0az, a);
    if (d)
        throw new Error(d);
    const f = {
        'Accept': c[ev(0x5cc)],
        'User-Agent': c[ev(0x8ea)],
        'Accept-Encoding': ev(0x6ec)
    };
    let g;
    try {
        g = b ? await c[ev(0x4a6)](b, c['mkhBb'], a, f, null) : await a0ar(c['mkhBb'], a, f, null, 0x3a98, 0x1000, {
            'totalTimeoutMs': 0x3a98,
            'timeoutError': new Error(c[ev(0x418)]),
            'tooLargeError': new Error(c[ev(0x470)])
        });
    } catch (j) {
        throw new Error(c[ev(0x726)](c[ev(0x1d8)], c[ev(0xff5)](String, j && j[ev(0xbcf)] || j)['slice'](0x0, 0xc8)));
    }
    if (g[ev(0x66c)] !== 0xc8)
        throw new Error(ev(0xfd1)[ev(0xba3)](g[ev(0x66c)]));
    c[ev(0xa07)](a0aB, g[ev(0xa56)]);
    const h = Buffer[ev(0x888)](g[ev(0x1cd)] || '');
    if (c[ev(0xcaf)](h['length'], 0x1000))
        throw new Error(c['OXmvp']);
    let i;
    try {
        i = new TextDecoder(ev(0x582), { 'fatal': !![] })[ev(0x970)](h);
    } catch (k) {
        throw new Error(c[ev(0x76f)]);
    }
    return a0aA(i);
}
function a0aD(a, c, d) {
    const ew = a0db, g = {
            'BMlrj': function (k, l) {
                return k || l;
            },
            'Krork': function (k, l) {
                return k - l;
            },
            'StuOz': function (k, l) {
                return k * l;
            }
        }, h = Math[ew(0x430)](0.5, c || 0x2), i = Math[ew(0x430)](h, g[ew(0xfc8)](d, 0x3c)), j = Math[ew(0x430)](0x0, g[ew(0x6a7)](a, 0x1));
    return Math[ew(0x8f3)](g['StuOz'](h, Math[ew(0x96e)](0x2, j)), i);
}
function a0aE() {
    const ex = a0db;
    return new Date()['toISOString']()[ex(0xade)](/\.\d{3}Z$/, 'Z');
}
class a0aF extends Error {
    constructor(a, b) {
        const ey = a0db, c = { 'hPBvy': ey(0xdb9) };
        super('['['concat'](a, ']\x20')[ey(0xba3)](b)), this['name'] = c[ey(0xd07)], this[ey(0xeec)] = a;
    }
}
class a0aG {
    static ['Rtimeout'] = parseInt(process.env.EXEC_TIMEOUT || '30');
    static [a0db(0x5df)] = (process.env.EXEC_SHELL || a0db(0xf7b))[a0db(0xe27)]() === a0db(0xf7b);
    static [a0db(0x174)] = (process.env.DEBUG || a0db(0xbb5))[a0db(0xe27)]() === a0db(0xf7b);
    static ['TIMESTAMP_WINDOW'] = parseInt(process.env.TIMESTAMP_WINDOW || a0db(0xe0d));
    static [a0db(0x6ce)] = parseInt(process.env.LOG_LEVEL || (this['DEBUG'] ? '0' : '3'), 0xa);
    static [a0db(0x47f)] = a0aG['_getConfigValue'](a0db(0x7f9), a0db(0xad0)) || 'ECDSA公钥内容';
    static [a0db(0x784)] = a0aG[a0db(0x84d)](a0db(0x1bc), a0db(0xe8b)) || 'ECIES公钥内容';
    static [a0db(0x81c)] = parseInt(process.env.TEMPKEY_TTL || '8760', 0xa);
    static [a0db(0xefc)] = parseInt(process.env.TEMPKEY_MAX_TTL || a0db(0xf7f), 0xa);
    static ['FILE_ROOT'] = a0T();
    static [a0db(0xd75)] = parseInt(process.env.MAX_UPLOAD_SIZE || a0db(0xf37));
    static [a0db(0xb0e)] = (process.env.FOLLOW_SYMLINKS || a0db(0xbb5))[a0db(0xe27)]() === a0db(0xf7b);
    static ['DOWNLOAD_ENCRYPT_MAX'] = Number['isFinite'](parseInt(process.env.DOWNLOAD_ENCRYPT_MAX || '4194304', 0xa)) ? parseInt(process.env.DOWNLOAD_ENCRYPT_MAX || a0db(0xc13), 0xa) : 0x400000;
    static ['FILE_AUDIT_LOG'] = (process.env.FILE_AUDIT_LOG || a0db(0xf7b))['toLowerCase']() === a0db(0xf7b);
    static [a0db(0x216)] = !![];
    static [a0db(0x7f1)] = [];
    static ['crontasks'] = {};
    static ['cronloop'] = ![];
    static [a0db(0xb32)] = parseInt(process.env.TASK_TIMEOUT || '300');
    static [a0db(0x843)] = parseInt(process.env.CRON_INTERVAL || '30');
    static [a0db(0x561)] = [];
    static [a0db(0xc1e)] = [];
    static [a0db(0x5fc)] = parseInt(process.env.MAX_TASK_LOG || a0db(0x187));
    static [a0db(0xe65)] = process.env.HOST || a0db(0x822);
    static [a0db(0x4d8)] = parseInt(process.env.KPORT || process.env.PORT || process.env.SERVER_PORT || a0db(0x34e));
    static [a0db(0x9cf)] = ((() => {
        const ez = a0db, a = (process.env.KMODE || '0')[ez(0x290)]();
        return /^[12]q(?:uic)?$/i['test'](a) ? a[0x0] : a || '0';
    })());
    static ['KMODE_QUIC'] = /^[12]q(?:uic)?$/i[a0db(0x983)]((process.env.KMODE || '')['trim']());
    static [a0db(0xc4a)] = (process.env.KNAME || '')[a0db(0x290)]();
    static [a0db(0xf08)] = (process.env.KNAME_KEY || '')['trim']();
    static [a0db(0x80d)] = process.env.KPATH || '';
    static ['KHUB'] = a0ay(process.env.KHUB || '');
    static [a0db(0xcc9)] = (process.env.KHUB_PUBLIC_URL || '')['trim']()[a0db(0xade)](/\/+$/, '');
    static [a0db(0x353)] = (process.env.KHUB_GROUP || '')[a0db(0x290)]()[a0db(0xe27)]();
    static [a0db(0x955)] = a0a6(process.env.KHUB_PORTS || '');
    static ['KPROXY_PORTS'] = a0a6(process.env.KPROXY_PORTS || '');
    static ['KISAMA_HUB_RETRY_BASE_SECONDS'] = parseFloat(process.env.KISAMA_HUB_RETRY_BASE_SECONDS || '2') || 0x2;
    static [a0db(0xd1a)] = parseFloat(process.env.KISAMA_HUB_RETRY_MAX_SECONDS || '60') || 0x3c;
    static ['KISAMA_HUB_PING_INTERVAL'] = parseFloat(process.env.KISAMA_HUB_PING_INTERVAL || '20') || 0x14;
    static [a0db(0x711)] = parseFloat(process.env.KISAMA_HUB_RELAY_TIMEOUT || '60') || 0x3c;
    static [a0db(0xda5)] = parseInt(process.env.KISAMA_HUB_MAX_BODY || String(0x40 * 0x400 * 0x400), 0xa) || 0x40 * 0x400 * 0x400;
    static [a0db(0x38e)] = (process.env.KISAMA_DNS || 'off')[a0db(0x290)]()[a0db(0xe27)]();
    static [a0db(0x6bd)] = (process.env.KISAMA_DOH_SERVERS || '')[a0db(0x290)]();
    static [a0db(0x1e5)] = [
        a0db(0x4b6),
        a0db(0xb55),
        a0db(0xba0)
    ];
    static ['AGENT_VERSION'] = process.env.AGENT_VERSION || a0db(0x376);
    static ['SESSION_KEY'] = a0k['randomBytes'](0x20)[a0db(0x5de)](a0db(0xdba));
    static ['NOISE_KEYS_INTERNAL'] = a0a2['generatePair']();
    static ['wsDowngradeToken']() {
        const eA = a0db, a = {
                'qcEga': eA(0x866),
                'sjsCH': eA(0xdba)
            };
        return a0k[eA(0x43a)](eA(0xda9), Buffer[eA(0x888)](this[eA(0x66d)], 'base64'))[eA(0x3a7)](a[eA(0x78c)])[eA(0xe98)](a[eA(0x3e7)]);
    }
    static [a0db(0xceb)]() {
        const eB = a0db, a = {
                'YuBEi': eB(0xdba),
                'fSQAB': '🔄\x20[SECURITY]\x20临时密钥过期,\x20已轮换\x20SESSION_KEY\x20与控制端\x20Noise\x20密钥对\x20(合法控制端需重新认证获取\x20baseinfo\x20新密钥)'
            }, b = a0a2[eB(0x1017)]();
        this[eB(0xc0c)]['control'] = b[eB(0xc50)], this[eB(0x781)][eB(0x946)][eB(0x5ff)] = b['control']['private_b64'], this['SESSION_KEY'] = a0k[eB(0x586)](0x20)['toString'](a[eB(0x824)]), this['_status_cache'] = null, this[eB(0x1e3)] = 0x0, a0R[eB(0xd2f)](a[eB(0xa85)]);
    }
    static [a0db(0x781)] = {
        'controller': { 'private': this[a0db(0xc0c)][a0db(0xc50)][a0db(0x630)] },
        'agent': { 'public': this[a0db(0xc0c)][a0db(0xf84)][a0db(0x9e5)] }
    };
    static [a0db(0xa7e)] = 0xe10;
    static [a0db(0xb5b)] = 0x1e;
    static [a0db(0xc1d)] = 0x3c;
    static [a0db(0xc46)] = 0x1e;
    static [a0db(0x623)] = null;
    static [a0db(0x100c)] = null;
    static [a0db(0xca1)] = null;
    static ['_baseinfo_local_time'] = 0x0;
    static [a0db(0x521)] = 0x0;
    static [a0db(0x700)] = null;
    static ['_baseinfo_net_cache'] = null;
    static [a0db(0x902)] = 0x0;
    static [a0db(0x585)] = 0x0;
    static [a0db(0x45b)] = null;
    static [a0db(0x3f4)] = null;
    static [a0db(0x1e3)] = 0x0;
    static [a0db(0x28e)] = null;
    static [a0db(0xe6c)]() {
        const eC = a0db, a = {
                'muLmW': function (b, c) {
                    return b / c;
                }
            };
        return Number(a[eC(0x6b7)](process[eC(0xc68)][eC(0x8c3)](), 0xf4240n));
    }
    static [a0db(0xa01)](a) {
        return a ? { ...a } : null;
    }
    static async [a0db(0x5e7)]() {
        const eD = a0db;
        if (this[eD(0x623)])
            return this[eD(0xa01)](this['_baseinfo_p_cache']);
        return !this[eD(0x100c)] && (this[eD(0x100c)] = new a0aR()['collectStaticInfo']()[eD(0x447)](a => {
            const eE = eD;
            return a0R[eE(0xa19)](eE(0x11a)[eE(0xba3)](a['message']), 0x1), a0aR['staticFallback']();
        })[eD(0xc66)](a => {
            const eF = eD;
            return this[eF(0x623)] = a, a;
        })['finally'](() => {
            const eG = eD;
            this[eG(0x100c)] = null;
        })), this[eD(0xa01)](await this['_baseinfo_p_promise']);
    }
    static async [a0db(0x621)](a) {
        const eH = a0db, b = {
                'LNCJk': function (d, f) {
                    return d < f;
                },
                'YABSd': function (d, f) {
                    return d - f;
                },
                'VMxbX': function (d, f) {
                    return d * f;
                }
            }, c = this['_baseInfoNowMs']();
        if (this[eH(0xca1)] && b[eH(0x10d)](b['YABSd'](c, this[eH(0xa96)]), this[eH(0xb5b)] * 0x3e8))
            return this[eH(0xa01)](this['_baseinfo_local_cache']);
        if (this[eH(0x521)] && b[eH(0x10d)](b['YABSd'](c, this[eH(0x521)]), b[eH(0x20e)](this[eH(0xc1d)], 0x3e8)))
            return this['_cloneBaseInfoPart'](this[eH(0xca1)] || a0aR[eH(0xff8)]());
        return !this[eH(0x700)] && (this[eH(0x700)] = new a0aR()['collectLocalInfo'](a)[eH(0xc66)](d => {
            const eI = eH;
            return this[eI(0xca1)] = d, this[eI(0xa96)] = this[eI(0xe6c)](), this[eI(0x521)] = 0x0, d;
        })[eH(0x447)](d => {
            const eJ = eH;
            return a0R[eJ(0xa19)]('BaseInfo\x20local\x20组探测失败,\x20沿用上次成功值:\x20'[eJ(0xba3)](d[eJ(0xbcf)]), 0x1), this[eJ(0x521)] = this[eJ(0xe6c)](), this['_baseinfo_local_cache'] || a0aR[eJ(0xff8)]();
        })[eH(0x803)](() => {
            this['_baseinfo_local_promise'] = null;
        })), this[eH(0xa01)](await this[eH(0x700)]);
    }
    static async [a0db(0x142)]() {
        const eK = a0db, a = {
                'pJuxJ': function (c, d) {
                    return c - d;
                },
                'hVgfp': function (c, d) {
                    return c * d;
                },
                'IQGDh': function (c, d) {
                    return c < d;
                }
            }, b = this[eK(0xe6c)]();
        if (this['_baseinfo_net_cache'] && a[eK(0xb04)](b, this[eK(0x902)]) < a['hVgfp'](this['BASEINFO_CACHE_TTL'], 0x3e8))
            return this[eK(0xa01)](this[eK(0xa58)]);
        if (this[eK(0x585)] && a[eK(0xc19)](a[eK(0xb04)](b, this[eK(0x585)]), a[eK(0xc2a)](this['BASEINFO_FAIL_BACKOFF'], 0x3e8)))
            return this[eK(0xa01)](this[eK(0xa58)] || a0aR[eK(0xadb)]());
        return !this['_baseinfo_net_promise'] && (this[eK(0x45b)] = new a0aR()[eK(0x192)]()[eK(0xc66)](c => {
            const eL = eK;
            return this[eL(0xa58)] = c, this['_baseinfo_net_time'] = this['_baseInfoNowMs'](), this[eL(0x585)] = 0x0, c;
        })[eK(0x447)](c => {
            const eM = eK;
            return a0R[eM(0xa19)]('BaseInfo\x20net\x20组探测失败,\x20沿用上次成功值:\x20'['concat'](c[eM(0xbcf)]), 0x1), this[eM(0x585)] = this[eM(0xe6c)](), this['_baseinfo_net_cache'] || a0aR['netFallback']();
        })[eK(0x803)](() => {
            this['_baseinfo_net_promise'] = null;
        })), this[eK(0xa01)](await this[eK(0x45b)]);
    }
    static [a0db(0x84d)](a, b) {
        const eN = a0db, c = process.env[a];
        if (c)
            return c;
        const d = a0o[eN(0xbb2)](__dirname, b);
        if (a0l[eN(0x3f8)](d))
            try {
                return a0l[eN(0x6c1)](d, eN(0x3fc))[eN(0x290)]();
            } catch (f) {
            }
        return '';
    }
    static [a0db(0x2e2)]() {
        const eO = a0db, a = {
                'REgDc': function (b, c) {
                    return b > c;
                },
                'oCPcR': eO(0x73a),
                'nwbIl': eO(0x2a5),
                'qownn': '\x0a💡\x20解决方法:',
                'CodLn': '\x20\x20\x202.\x20或将密钥文件放入\x20./keys/\x20目录\x20(运行\x20generate_keys.py\x20生成)'
            };
        if (!this[eO(0x174)]) {
            const b = [];
            !this['ECDSA_PUBLIC_KEY_PEM'] && b['push'](eO(0x1b1));
            !this[eO(0x784)] && b['push'](eO(0xc33));
            if (a[eO(0x660)](b[eO(0xe0a)], 0x0)) {
                const c = a[eO(0x356)][eO(0xf4b)]('|');
                let d = 0x0;
                while (!![]) {
                    switch (c[d++]) {
                    case '0':
                        a0R['error'](a['nwbIl']);
                        continue;
                    case '1':
                        a0R[eO(0xa19)](a[eO(0xfb9)]);
                        continue;
                    case '2':
                        a0R['debug'](a[eO(0xebd)]);
                        continue;
                    case '3':
                        b[eO(0x92e)](f => a0R['error']('\x20\x20\x20•\x20'['concat'](f)));
                        continue;
                    case '4':
                        a0R[eO(0xa19)](eO(0x14e));
                        continue;
                    case '5':
                        process[eO(0x790)](0x1);
                        continue;
                    }
                    break;
                }
            }
        }
    }
    static [a0db(0xd76)](a = {}) {
        const eP = a0db, b = {
                'cCccx': function (c, d) {
                    return c !== d;
                },
                'xMEaD': function (c, d) {
                    return c !== d;
                },
                'TvJYc': function (c, d, f) {
                    return c(d, f);
                },
                'BRQNf': function (c, d) {
                    return c(d);
                },
                'LiVKC': function (c, d) {
                    return c(d);
                },
                'jFuPt': function (c, d) {
                    return c(d);
                },
                'CFGCP': function (c, d) {
                    return c(d);
                },
                'zzhuR': function (c, d) {
                    return c !== d;
                },
                'qefWr': function (c, d) {
                    return c !== d;
                }
            };
        if (!a)
            return;
        b[eP(0xe0e)](a['PORT'], undefined) && b[eP(0xc79)](a['PORT'], null) && (this['PORT'] = b[eP(0x1028)](parseInt, b[eP(0xc59)](String, a[eP(0x4d8)]), 0xa));
        a[eP(0x47f)] && (this[eP(0x47f)] = a['ECDSA_PUBLIC_KEY_PEM']['trim']());
        a[eP(0x784)] && (this[eP(0x784)] = a[eP(0x784)]['trim']());
        if (b[eP(0xe0e)](a[eP(0x9cf)], undefined) && a[eP(0x9cf)] !== null) {
            const c = b['BRQNf'](String, a['KMODE'])['trim']();
            if (/^(?:0|1|2|3|[12]q(?:uic)?)$/i[eP(0x983)](c)) {
                const d = c[eP(0xe27)](), f = /^[12]q/[eP(0x983)](d);
                this[eP(0x9cf)] = f ? d[0x0] : d, this[eP(0x1056)] = f;
            } else
                this[eP(0x9cf)] = '0', this['KMODE_QUIC'] = ![], a0R['warn'](eP(0x748)[eP(0xba3)](b[eP(0xc59)](String, a['KMODE']), eP(0x1060)));
        }
        a[eP(0xc4a)] && b[eP(0xc59)](String, a['KNAME'])[eP(0x290)]() && (this[eP(0xc4a)] = b[eP(0xf55)](String, a[eP(0xc4a)])[eP(0x290)]()), a['KNAME_KEY'] && b[eP(0xc59)](String, a['KNAME_KEY'])[eP(0x290)]() && (this[eP(0xf08)] = b['jFuPt'](String, a['KNAME_KEY'])['trim']()), a['KPATH'] && b[eP(0xf55)](String, a[eP(0x80d)])['trim']() && (this[eP(0x80d)] = b[eP(0xffc)](String, a[eP(0x80d)])[eP(0x290)]()), b[eP(0xc79)](a[eP(0xbe6)], undefined) && b['zzhuR'](a[eP(0xbe6)], null) && (this[eP(0xbe6)] = b[eP(0xffc)](a0ay, b[eP(0xf55)](String, a[eP(0xbe6)]))), b[eP(0xc79)](a['KHUB_PUBLIC_URL'], undefined) && b[eP(0x9a7)](a[eP(0xcc9)], null) && (this[eP(0xcc9)] = b[eP(0xffc)](String, a[eP(0xcc9)])[eP(0x290)]()[eP(0xade)](/\/+$/, '')), a[eP(0x955)] !== undefined && b[eP(0xe17)](a['KHUB_PORTS'], null) && (this['KHUB_PORTS'] = b[eP(0xffc)](a0a6, String(a[eP(0x955)]))), b['cCccx'](a[eP(0x530)], undefined) && a[eP(0x530)] !== null && (this[eP(0x530)] = b[eP(0x8cd)](a0a6, b[eP(0xffc)](String, a[eP(0x530)])));
    }
}
const a0aH = require(a0db(0xdcd)), a0aI = require(a0db(0xbf5));
class a0aJ {
    static [a0db(0xaee)] = 0x1e;
    static [a0db(0xbb6)] = 0x258;
    static [a0db(0x497)] = 0x3c;
    static [a0db(0x362)] = 0x3c;
    static [a0db(0xbef)] = 0x12c;
    static [a0db(0xde1)];
    static [a0db(0x55a)] = null;
    constructor(a = {}) {
        const eQ = a0db, b = (a['servers'] && a[eQ(0xb81)][eQ(0xe0a)] ? a[eQ(0xb81)] : a0aG['DOH_SERVERS_DEFAULT'])['map'](c => String(c)['trim']()[eQ(0xade)](/\/+$/, ''))[eQ(0xe55)](Boolean);
        this[eQ(0xb81)] = b[eQ(0xe0a)] ? b : [...a0aG['DOH_SERVERS_DEFAULT']], this[eQ(0xf66)] = a[eQ(0xf66)] || 0xbb8, this[eQ(0x6a5)] = a[eQ(0x6a5)] || ((c, d, f) => this[eQ(0x8a6)](c, d, f)), this[eQ(0x3b4)] = new Map(), this[eQ(0xda8)] = new Map(), this[eQ(0x3d6)] = this[eQ(0xb81)][eQ(0x1031)](() => 0x0), this[eQ(0xcf4)] = 0x0;
    }
    async ['resolve'](a, b) {
        const eR = a0db, c = {
                'mjdzZ': function (j, k) {
                    return j === k;
                },
                'BjOuO': function (j, k) {
                    return j * k;
                },
                'MULfJ': eR(0x95e),
                'gTGfk': function (j, k) {
                    return j + k;
                },
                'YyuuJ': function (j, k) {
                    return j || k;
                },
                'jhGYN': function (j, k) {
                    return j > k;
                }
            };
        b = c[eR(0x4da)](b, 0x0);
        const d = ''[eR(0xba3)](a, '|')[eR(0xba3)](b), f = Date[eR(0xec9)](), g = this[eR(0x3b4)][eR(0xbde)](d);
        if (g && c[eR(0x966)](g[eR(0x51d)], f))
            return g[eR(0xf87)]['slice']();
        const h = this[eR(0xda8)]['get'](d);
        if (h)
            return h;
        const i = ((async () => {
            const eS = eR, j = await this[eS(0xbea)](a, b);
            if (c[eS(0x738)](j[eS(0x66c)], 'ok') && j[eS(0xf87)][eS(0xe0a)]) {
                const k = c[eS(0x896)](Math['min'](Math[eS(0x430)](j[eS(0xee0)], a0aJ[eS(0xaee)]), a0aJ['TTL_MAX']), 0x3e8);
                return this[eS(0x3b4)]['set'](d, {
                    'ips': j[eS(0xf87)]['slice'](),
                    'expire': Date[eS(0xec9)]() + k
                }), j['ips'][eS(0x6bb)]();
            }
            if (j['status'] === c[eS(0x889)])
                return this[eS(0x3b4)]['set'](d, {
                    'ips': [],
                    'expire': c['gTGfk'](Date[eS(0xec9)](), c[eS(0x896)](a0aJ[eS(0x497)], 0x3e8))
                }), [];
            return null;
        })());
        this[eR(0xda8)][eR(0x7fb)](d, i);
        try {
            return await i;
        } finally {
            this[eR(0xda8)]['delete'](d);
        }
    }
    async [a0db(0xbea)](a, b) {
        const eT = a0db, c = {
                'VifIj': function (k, l) {
                    return k !== l;
                },
                'ngnih': function (k, l) {
                    return k === l;
                },
                'kivyP': eT(0x95e),
                'pYJwQ': eT(0x746)
            }, d = [];
        if (b !== 0x6)
            d['push']([
                0x1,
                0x4
            ]);
        if (c[eT(0x9cd)](b, 0x4))
            d['push']([
                0x1c,
                0x6
            ]);
        const f = {
            0x4: [],
            0x6: []
        };
        let g = ![], h = ![], i = ![], j = a0aJ[eT(0xbb6)];
        for (const [k, l] of d) {
            try {
                const m = await this[eT(0x44f)](a, k);
                c[eT(0xb44)](m[eT(0x66c)], 'ok') && m['ips'][eT(0xe0a)] ? (g = !![], f[l] = m[eT(0xf87)], j = Math[eT(0x8f3)](j, m[eT(0xee0)])) : h = !![];
            } catch (n) {
                i = !![];
            }
        }
        if (g)
            return {
                'status': 'ok',
                'ips': this[eT(0x287)](f[0x6], f[0x4]),
                'ttl': j
            };
        if (h && !i)
            return {
                'status': c['kivyP'],
                'ips': [],
                'ttl': 0x0
            };
        return {
            'status': c[eT(0xb35)],
            'ips': [],
            'ttl': 0x0
        };
    }
    async [a0db(0x44f)](a, b) {
        const eU = a0db, c = {
                'Opraz': function (f, g) {
                    return f < g;
                },
                'naDjy': function (f, g) {
                    return f + g;
                },
                'tTwhk': function (f, g) {
                    return f === g;
                },
                'PBQaf': eU(0xad5),
                'FRjLC': eU(0x95e),
                'HelAK': function (f, g) {
                    return f !== g;
                },
                'WMFWd': eU(0xcaa),
                'SgFqy': function (f, g, h) {
                    return f(g, h);
                },
                'PezBn': 'all\x20doh\x20servers\x20failed'
            }, d = a0aJ[eU(0xfa5)](a);
        for (let f = 0x0; f < this[eU(0xb81)][eU(0xe0a)]; f++) {
            if (c[eU(0x6e1)](Date[eU(0xec9)](), this[eU(0x3d6)][f]))
                continue;
            let g;
            try {
                g = await this[eU(0x6a5)](this['servers'][f], d, b);
            } catch (l) {
                this[eU(0x3d6)][f] = c[eU(0x709)](Date[eU(0xec9)](), a0aJ[eU(0x362)] * 0x3e8);
                continue;
            }
            const h = g && c['tTwhk'](typeof g, c[eU(0xce1)]) ? g[eU(0x4c7)] || 0x0 : 0x1;
            if (h === 0x3)
                return {
                    'status': c[eU(0x3d2)],
                    'ips': [],
                    'ttl': 0x0
                };
            if (h !== 0x0)
                continue;
            const j = [];
            let k = a0aJ[eU(0xbb6)];
            for (const m of g[eU(0xad8)] || []) {
                if (!m || c[eU(0x2d3)](m[eU(0xd14)], b))
                    continue;
                if (typeof m[eU(0x9da)] !== c[eU(0x9ca)] || !a0aJ[eU(0x3e2)](m['data'], b))
                    continue;
                j['push'](m['data']);
                const n = c[eU(0x16f)](parseInt, m[eU(0x742)], 0xa);
                if (Number[eU(0x9c5)](n))
                    k = Math[eU(0x8f3)](k, n);
            }
            if (j[eU(0xe0a)])
                return {
                    'status': 'ok',
                    'ips': [...new Set(j)],
                    'ttl': k
                };
            return {
                'status': c[eU(0x3d2)],
                'ips': [],
                'ttl': 0x0
            };
        }
        throw new Error(c['PezBn']);
    }
    [a0db(0x8a6)](a, b, c) {
        const eV = a0db, d = {
                'XDqqz': function (f, g) {
                    return f(g);
                },
                'JcAsD': eV(0x3fc),
                'wnBht': function (f, g) {
                    return f !== g;
                },
                'axrkj': function (f, g) {
                    return f(g);
                },
                'cBBjl': eV(0x9da),
                'OnSHA': eV(0x7bb),
                'JnJsT': eV(0x369),
                'XXyKe': eV(0xbeb),
                'SKLYz': eV(0xef9)
            };
        return new Promise((f, g) => {
            const eW = eV, h = a0h[eW(0xe15)](''[eW(0xba3)](a, eW(0xa66))['concat'](d[eW(0xcd6)](encodeURIComponent, b), eW(0xfb4))[eW(0xba3)](c), {
                    'method': d[eW(0xe5f)],
                    'timeout': this[eW(0xf66)],
                    'headers': {
                        'accept': d['XXyKe'],
                        'user-agent': eW(0x943)[eW(0xba3)](a0aG[eW(0x63d)])
                    }
                }, i => {
                    const eY = eW, j = {
                            'VuhNV': function (l, m) {
                                const eX = a0b;
                                return d[eX(0xcd6)](l, m);
                            },
                            'VeQNk': d['JcAsD']
                        };
                    if (d['wnBht'](i[eY(0x2f6)], 0xc8)) {
                        i[eY(0x930)](), d[eY(0x6ef)](g, new Error(eY(0x599)[eY(0xba3)](i['statusCode'])));
                        return;
                    }
                    const k = [];
                    i['on'](d['cBBjl'], l => k[eY(0xe1c)](l)), i['on'](d['OnSHA'], () => {
                        const eZ = eY;
                        try {
                            j['VuhNV'](f, JSON[eZ(0xc5f)](Buffer[eZ(0xba3)](k)['toString'](j[eZ(0x11e)])));
                        } catch (l) {
                            j['VuhNV'](g, l);
                        }
                    });
                });
            h['on'](d[eW(0x289)], () => h[eW(0x4f2)](new Error('doh\x20timeout'))), h['on'](eW(0x746), g), h['end']();
        });
    }
    [a0db(0x485)](a) {
        const f0 = a0db, b = {
                'Lpzip': function (d, f) {
                    return d >= f;
                },
                'MPUGO': function (d, f) {
                    return d - f;
                },
                'QKJls': function (d, f) {
                    return d * f;
                }
            }, c = Date[f0(0xec9)]();
        b[f0(0x518)](b['MPUGO'](c, this[f0(0xcf4)]), b[f0(0x666)](a0aJ[f0(0xbef)], 0x3e8)) && (this['lastFallbackWarn'] = c, a0R[f0(0xd2f)](f0(0x33f)[f0(0xba3)](a, f0(0x40b))));
    }
    [a0db(0x287)](a, b) {
        const f1 = a0db, c = [...new Set(a)], d = [...new Set(b)];
        if (!c[f1(0xe0a)])
            return d;
        if (!d[f1(0xe0a)])
            return c;
        return this[f1(0xb41)]() ? c['concat'](d) : d[f1(0xba3)](c);
    }
    [a0db(0xb41)]() {
        const f2 = a0db, a = {
                'FNCsX': function (b, c) {
                    return b === c;
                }
            };
        if (a[f2(0xd69)](a0aJ[f2(0xde1)], undefined))
            try {
                const b = a0aI[f2(0xa7a)](f2(0x847));
                b['close'](), a0aJ[f2(0xde1)] = !![];
            } catch (c) {
                a0aJ['_ipv6Usable'] = ![];
            }
        return a0aJ[f2(0xde1)];
    }
    static [a0db(0x3e2)](a, b) {
        const f3 = a0db, c = {
                'vlCcZ': function (d, f) {
                    return d === f;
                },
                'akBRj': function (d, f) {
                    return d === f;
                }
            };
        return c[f3(0x309)](a0i[f3(0x220)](a), c['akBRj'](b, 0x1) ? 0x4 : 0x6);
    }
    static [a0db(0xfa5)](a) {
        const f4 = a0db;
        if (/^[\x00-\x7F]*$/['test'](a))
            return a;
        try {
            return new URL(f4(0xc71)[f4(0xba3)](a))[f4(0xc7a)];
        } catch (b) {
            return a;
        }
    }
}
const a0aK = a0aH['lookup'];
function a0aL(a, b) {
    const f5 = a0db, c = {
            'NCxZH': f5(0xeb7),
            'acpYb': 'getaddrinfo',
            'PQVPk': function (f, g, h) {
                return f(g, h);
            },
            'zZQDP': function (f, g, h, i) {
                return f(g, h, i);
            },
            'uWpbF': f5(0x3c3),
            'EKGit': function (f, g) {
                return f !== g;
            },
            'wWJcq': f5(0xcaa),
            'WIHyQ': function (f, g) {
                return f === g;
            },
            'EHlyl': f5(0xad5),
            'ipCAN': function (f, g) {
                return f || g;
            },
            'UCmrW': function (f, g) {
                return f === g;
            },
            'hYOdz': function (f, g) {
                return f === g;
            },
            'dtxPh': 'ipv4',
            'kmjMz': function (f, g) {
                return f === g;
            },
            'jTCjy': 'IPv6',
            'AiPwh': 'ipv6',
            'MhclS': f5(0xdc1)
        }, d = b || a0aK;
    return function f(g, h, i) {
        const f6 = f5, j = {
                'GDoGn': function (n, o) {
                    return n === o;
                },
                'KSNfV': c[f6(0x8b2)],
                'LuRQk': c[f6(0x873)],
                'tZPuK': function (n, o) {
                    return n(o);
                },
                'VKBFH': function (n, o, p) {
                    const f7 = f6;
                    return c[f7(0xd44)](n, o, p);
                },
                'sVZIM': function (n, o, p, q) {
                    const f8 = f6;
                    return c[f8(0xa65)](n, o, p, q);
                }
            };
        typeof h === c[f6(0x77a)] && (i = h, h = {});
        if (c['EKGit'](typeof g, c[f6(0xdd1)]) || !g || a0i[f6(0x220)](g))
            return d['call'](a0aH, g, h, i);
        const k = h || {};
        let l = c[f6(0x389)](typeof k, c[f6(0xbdf)]) ? k[f6(0x25e)] || 0x0 : c[f6(0x6b8)](k, 0x0);
        if (c['UCmrW'](l, 'IPv4') || c[f6(0xb83)](l, c[f6(0xa57)]))
            l = 0x4;
        else {
            if (c[f6(0x656)](l, c[f6(0x7fe)]) || c[f6(0xab6)](l, c[f6(0xc0e)]))
                l = 0x6;
            else {
                if (typeof l !== c['MhclS'])
                    l = 0x0;
            }
        }
        const m = typeof k === c['EHlyl'] && !!k[f6(0x17e)];
        a[f6(0x534)](g, l)[f6(0xc66)](n => {
            const f9 = f6;
            if (j[f9(0x5f4)](n, null))
                return a[f9(0x485)](g), d['call'](a0aH, g, h, i);
            if (!n[f9(0xe0a)]) {
                const o = new Error('getaddrinfo\x20ENOTFOUND\x20'['concat'](g, '\x20(secure\x20dns:\x20no\x20record)'));
                return o['code'] = j['KSNfV'], o[f9(0x6af)] = j['LuRQk'], o[f9(0xc7a)] = g, j[f9(0x21f)](i, o);
            }
            m ? j['VKBFH'](i, null, n[f9(0x1031)](p => ({
                'address': p,
                'family': a0i[f9(0x220)](p)
            }))) : j[f9(0x8ba)](i, null, n[0x0], a0i[f9(0x220)](n[0x0]));
        })[f6(0x447)](n => i(n || new Error(f6(0xf15))));
    };
}
function a0aM(a = null) {
    const fa = a0db, b = {
            'qgRdl': function (f, g) {
                return f(g);
            },
            'EavxN': function (f, g) {
                return f === g;
            },
            'wDqJj': function (f, g) {
                return f !== g;
            }
        };
    if (a0aJ[fa(0x55a)])
        return a0aJ['_globalHook'];
    const c = b['qgRdl'](String, b['EavxN'](a, null) ? a0aG[fa(0x38e)] : a)['trim']()['toLowerCase']();
    if (b[fa(0x1fe)](c, 'on'))
        return null;
    let d = null;
    return a0aG[fa(0x6bd)] && (d = a0aG['DOH_SERVERS'][fa(0xf4b)](/[,\s]+/)[fa(0x1031)](f => f['trim']())['filter'](Boolean)), a0aJ[fa(0x55a)] = new a0aJ({ 'servers': d }), a0aH[fa(0xd85)] = a0aL(a0aJ['_globalHook'], a0aK), a0R[fa(0xdb7)](fa(0x285)[fa(0xba3)](a0aJ[fa(0x55a)]['servers']['join'](',\x20'))), a0aJ[fa(0x55a)];
}
a0aM();
class a0aN {
    constructor() {
        const fb = a0db;
        this[fb(0x536)] = null, this['onExpired'] = null;
    }
    ['getOrCreate'](a) {
        const fc = a0db, b = {
                'DRMtz': function (c, d) {
                    return c === d;
                },
                'QkkWp': function (c, d) {
                    return c * d;
                },
                'YXPMO': fc(0x3c3)
            };
        this[fc(0x372)]();
        if (this[fc(0x536)]) {
            if (b[fc(0xf23)](this['_key'][fc(0x627)], b[fc(0xac2)](a, 0xe10)))
                return this[fc(0x536)];
            const c = this[fc(0x536)][fc(0xf67)];
            this[fc(0x536)] = null, a0R[fc(0xd2f)](fc(0x1029)[fc(0xba3)](c));
            if (b[fc(0xf23)](typeof this['onExpired'], b[fc(0x45c)]))
                try {
                    this['onExpired']();
                } catch (d) {
                    a0R[fc(0x746)](fc(0x818)['concat'](d['message']));
                }
        }
        return this['_key'] = this[fc(0xef1)](a), a0R[fc(0xdb7)](fc(0x297)[fc(0xba3)](this['_key']['key_id'], fc(0xf3b))[fc(0xba3)](a, fc(0x346))), this[fc(0x536)];
    }
    [a0db(0x492)]() {
        const fd = a0db;
        this[fd(0x372)]();
        if (this[fd(0x536)])
            return this[fd(0x536)][fd(0x123)];
        return null;
    }
    [a0db(0x597)]() {
        const fe = a0db;
        this['_expireCurrent']();
        if (this[fe(0x536)])
            return this[fe(0x536)][fe(0xb3a)];
        return null;
    }
    ['_expireCurrent']() {
        const ff = a0db, a = {
                'wpfuB': function (b, c) {
                    return b === c;
                },
                'zHvHW': ff(0x3c3)
            };
        if (this[ff(0x536)] && this[ff(0x1026)](this[ff(0x536)])) {
            const b = this[ff(0x536)][ff(0xf67)];
            this[ff(0x536)] = null, a0R[ff(0xd2f)](ff(0x57c)['concat'](b));
            if (a[ff(0xf96)](typeof this[ff(0xa38)], a[ff(0xb98)]))
                try {
                    this['onExpired']();
                } catch (c) {
                    a0R['error'](ff(0x34f)[ff(0xba3)](c[ff(0xbcf)]));
                }
        }
    }
    [a0db(0x1026)](a) {
        const fg = a0db, b = {
                'eesVt': function (c, d) {
                    return c >= d;
                }
            };
        return b[fg(0xafe)](Math[fg(0xe53)](Date[fg(0xec9)]() / 0x3e8), a['expires_at']);
    }
    [a0db(0xef1)](a) {
        const fh = a0db, b = {
                'MkFCe': fh(0xa60),
                'Evecn': fh(0x665),
                'fZcJR': fh(0xeea),
                'iqxXY': fh(0x5c1),
                'yGuji': fh(0x6f2),
                'wqXiX': function (o, p) {
                    return o * p;
                },
                'Vaasr': function (o, p) {
                    return o + p;
                },
                'arZid': fh(0x218),
                'gLZCp': fh(0xbf3),
                'STSSE': fh(0xdba)
            }, {
                privateKey: c,
                publicKey: d
            } = a0k['generateKeyPairSync']('ec', { 'namedCurve': b[fh(0x6cd)] }), f = c[fh(0x241)]({
                'type': fh(0x5bf),
                'format': b[fh(0x90d)]
            }), g = d['export']({
                'type': b[fh(0x695)],
                'format': b[fh(0x90d)]
            }), h = a0k['randomBytes'](0x20), i = Buffer['from'](a0B[fh(0xf3a)](h, ![])), j = c[fh(0x241)]({ 'format': b[fh(0x455)] }), k = d[fh(0x241)]({
                'type': b['fZcJR'],
                'format': b[fh(0xe96)]
            }), l = k[fh(0xaa8)](k[fh(0xe0a)] - 0x41), m = Math[fh(0xe53)](Date[fh(0xec9)]() / 0x3e8), n = b[fh(0xae6)](a, 0xe10);
        return {
            'key_id': a0k[fh(0x586)](0x8)['toString'](fh(0x218)),
            'created_at': m,
            'expires_at': b['Vaasr'](m, n),
            'ttl_seconds': n,
            'ecdsa_private_key': f,
            'ecdsa_public_key': g,
            'ecies_private_key': h[fh(0x5de)](b[fh(0xdc4)]),
            'ecies_public_key': i[fh(0x5de)](b[fh(0xdc4)]),
            'ecdsa_private_hex': Buffer['from'](j['d'], b[fh(0xe29)])[fh(0x5de)](b['arZid']),
            'ecdsa_public_b64': Buffer['from'](a0A['Point'][fh(0x19b)](l)[fh(0xd10)](!![]))[fh(0x5de)](b['STSSE']),
            'ecies_public_b64': Buffer[fh(0x888)](a0B[fh(0xf3a)](h, !![]))[fh(0x5de)](b[fh(0x642)]),
            'ecdsa_vk': d,
            'ecies_pub': i
        };
    }
}
class a0aO {
    constructor(a, b) {
        const fi = a0db, c = {
                'lnAbu': '-----BEGIN',
                'xNuAx': fi(0xdba),
                'JrvAP': function (d, f) {
                    return d(f);
                },
                'TxwRm': 'P-256',
                'MNcFz': fi(0x5c1)
            };
        this[fi(0x432)] = null, this[fi(0x2ce)] = null;
        if (a)
            try {
                const d = a[fi(0x290)]();
                if (d[fi(0x95c)](c['lnAbu']))
                    this[fi(0x432)] = a0k['createPublicKey'](d);
                else {
                    const f = Buffer[fi(0x888)](d, c[fi(0x562)]), g = a0A[fi(0x32d)][fi(0x19b)](f), h = g[fi(0xd10)](![]), i = m => m['toString'](fi(0xdba))[fi(0xade)](/\+/g, '-')[fi(0xade)](/\//g, '_')[fi(0xade)](/=/g, ''), j = c[fi(0x24f)](i, Buffer['from'](h[fi(0x6bb)](0x1, 0x21))), k = c['JrvAP'](i, Buffer[fi(0x888)](h[fi(0x6bb)](0x21, 0x41))), l = {
                            'kty': 'EC',
                            'crv': c[fi(0xa59)],
                            'x': j,
                            'y': k
                        };
                    this[fi(0x432)] = a0k['createPublicKey']({
                        'key': l,
                        'format': c[fi(0xcb2)]
                    });
                }
            } catch (m) {
                a0R['error'](fi(0xb88)[fi(0xba3)](m[fi(0xbcf)])), this[fi(0x432)] = null;
            }
        if (b)
            try {
                this[fi(0x2ce)] = a0w['toByteArray'](b[fi(0x290)]());
            } catch (n) {
                a0R[fi(0xd2f)](fi(0xaea)['concat'](n[fi(0xbcf)]));
            }
    }
    ['verifySignature'](a, b, c, d, f, g, h = null) {
        const fj = a0db, i = {
                'WjeJI': 'ECDSA\x20public\x20key\x20not\x20loaded',
                'JosED': function (j, k) {
                    return j / k;
                },
                'AZAqR': function (j, k) {
                    return j > k;
                },
                'xfzxA': function (j, k, l, m, n, o) {
                    return j(k, l, m, n, o);
                },
                'JiiYw': 'static',
                'nPvwy': fj(0x8ac),
                'nRvCb': fj(0xb9e)
            };
        if (!this[fj(0x432)])
            throw new Error(i[fj(0xe36)]);
        try {
            const j = parseInt(f), k = Math['floor'](i['JosED'](Date[fj(0xec9)](), 0x3e8));
            if (i[fj(0x9e3)](Math[fj(0x554)](k - j), a0aG[fj(0xbd8)]))
                throw new Error(fj(0x85b)[fj(0xba3)](Math[fj(0x554)](k - j), fj(0xb24))['concat'](a0aG[fj(0xbd8)], 's'));
            const l = i[fj(0x588)](a0aP, a, b, c, d, f);
            if (this['_verifyWith'](this[fj(0x432)], l, g))
                return i[fj(0xbf7)];
            if (h && this['_verifyWith'](h, l, g))
                return i[fj(0x1a5)];
            throw new Error(i['nRvCb']);
        } catch (m) {
            throw new Error(fj(0x48f)[fj(0xba3)](m[fj(0xbcf)]));
        }
    }
    [a0db(0xc44)](a, b, c) {
        const fk = a0db;
        if (!a)
            return ![];
        try {
            const d = a0w[fk(0x7aa)](c), f = a0k[fk(0x439)](fk(0x209));
            return f['update'](b), f[fk(0xf92)](a, d);
        } catch (g) {
            return ![];
        }
    }
    ['encryptResponse'](a, b = null) {
        const fl = a0db, c = {
                'fFJbV': fl(0x582),
                'iltkg': function (d, f, g) {
                    return d(f, g);
                },
                'Wqomy': fl(0xdba)
            };
        if (a0aG[fl(0x174)])
            return JSON[fl(0x62e)](a);
        if (!this['eciesPubkey'])
            throw new Error(fl(0x1bb));
        try {
            const d = JSON[fl(0x62e)](a), f = Buffer[fl(0x888)](d, c[fl(0xa2c)]), g = b || Buffer[fl(0x888)](this['eciesPubkey']), h = c[fl(0x791)](a0v, g, f);
            return Buffer[fl(0x888)](h)[fl(0x5de)](c[fl(0x58b)]);
        } catch (i) {
            throw new Error('ECIES\x20response\x20encryption\x20failed:\x20'[fl(0xba3)](i[fl(0xbcf)]));
        }
    }
    ['decryptData'](a, b) {
        const fm = a0db, c = {
                'jJCsm': function (d, f) {
                    return d !== f;
                },
                'wRMnG': fm(0xf06),
                'UANER': 'base64',
                'kiWFI': fm(0x1006),
                'QfGnr': fm(0x3fc)
            };
        if (!b || c['jJCsm'](b[fm(0xe0a)], 0x20))
            throw new Error(c[fm(0x8b7)]);
        try {
            const d = Buffer['from'](a, 'base64')[fm(0x5de)](fm(0x3fc)), f = JSON[fm(0xc5f)](d);
            if (!f['nonce'] || !f[fm(0x347)] || !f[fm(0x560)])
                throw new Error(fm(0xfb7));
            const g = Buffer[fm(0x888)](f[fm(0x622)], c[fm(0x5f6)]), h = Buffer['from'](f['tag'], c['UANER']), i = Buffer['from'](f[fm(0x560)], c[fm(0x5f6)]), j = a0k[fm(0x90f)](c[fm(0x155)], b, g);
            j[fm(0xcd7)](h);
            let k = j['update'](i, null, c[fm(0x7dc)]);
            return k += j[fm(0x127)](c[fm(0x7dc)]), k;
        } catch (l) {
            throw new Error(fm(0x728)[fm(0xba3)](l[fm(0xbcf)]));
        }
    }
    [a0db(0xfe5)](a, b) {
        const fn = a0db, c = {
                'UwSRb': function (d, f) {
                    return d !== f;
                },
                'iRhqG': 'aes-256-gcm',
                'lNlpR': fn(0xdba),
                'mKusd': fn(0x3fc)
            };
        if (!b || c[fn(0xbc3)](b[fn(0xe0a)], 0x20))
            throw new Error(fn(0xab1));
        try {
            const d = a0k[fn(0x586)](0xc), f = a0k[fn(0x446)](c[fn(0x4ea)], b, d), g = Buffer[fn(0xba3)]([
                    f['update'](a),
                    f[fn(0x127)]()
                ]), h = f[fn(0x868)](), i = {
                    'nonce': d[fn(0x5de)](c[fn(0x4dd)]),
                    'tag': h[fn(0x5de)](c[fn(0x4dd)]),
                    'ciphertext': g[fn(0x5de)](c['lNlpR'])
                };
            return Buffer['from'](JSON[fn(0x62e)](i), c[fn(0x3ac)])[fn(0x5de)](c['lNlpR']);
        } catch (j) {
            throw new Error(fn(0x80b)['concat'](j['message']));
        }
    }
}
function a0aP(a, b, c, d, f) {
    const fo = a0db, g = {
            'MyKng': fo(0xda9),
            'jtafh': fo(0x218)
        };
    return !c && (c = a0k[fo(0x941)](g[fo(0x2f4)])[fo(0x3a7)](Buffer[fo(0xfc1)](0x0))['digest'](g['jtafh'])), ''[fo(0xba3)](a, '\x0a')[fo(0xba3)](b, '\x0a')[fo(0xba3)](c, '\x0a')[fo(0xba3)](d, '\x0a')[fo(0xba3)](f);
}
function a0aQ(a, b = null) {
    const fp = a0db, c = {
            'abPFM': fp(0xadc),
            'wZxfu': fp(0xcaa),
            'kEmKF': fp(0xbb5),
            'gaifh': 'Content-Length',
            'zDtII': fp(0x8eb),
            'UdbJY': fp(0x366),
            'ThDrs': function (d, f) {
                return d === f;
            },
            'iMWMi': fp(0xdba),
            'PYpjx': fp(0xf7b),
            'ukNML': fp(0xd41),
            'YDkqN': function (d, f) {
                return d === f;
            },
            'GgXxX': function (d) {
                return d();
            },
            'ZJURC': fp(0x467),
            'fHvwq': function (d) {
                return d();
            },
            'evTqy': fp(0xa90),
            'HFfcM': 'x-encrypted',
            'MlanN': function (d) {
                return d();
            },
            'oCBCD': fp(0x950),
            'LxDxa': 'x-nonce',
            'NZMdI': fp(0xc6d),
            'pckZi': 'X-Auth-Token',
            'ThlgB': function (d, f) {
                return d !== f;
            },
            'Rusho': fp(0x62f),
            'UimxF': fp(0x3af),
            'rRtVH': function (d, f) {
                return d === f;
            },
            'ZNGYO': fp(0x582),
            'VfzJu': function (d, f) {
                return d > f;
            },
            'MXtnB': fp(0x218),
            'HCWIC': function (d, f) {
                return d === f;
            },
            'sysdT': 'temp',
            'Pzdjz': fp(0x4c8),
            'QbUzZ': function (d, f) {
                return d === f;
            },
            'whKKD': 'x-aes-encrypted',
            'XobfA': fp(0xfed)
        };
    return async (d, f, g) => {
        const fq = fp, h = {
                'DiQoO': c[fq(0x5d4)],
                'FfVts': function (o, p) {
                    return o === p;
                },
                'mvQzb': c['wZxfu'],
                'rXNgx': fq(0xc85),
                'Iqrnf': c[fq(0xf9e)],
                'fBHhg': c[fq(0x74d)],
                'mDWeG': 'Content-Type',
                'mmhgk': c[fq(0x34b)],
                'XhVpZ': c[fq(0x9de)],
                'Fzorf': function (o, p) {
                    const fr = fq;
                    return c[fr(0x8da)](o, p);
                },
                'EcHkJ': fq(0x8ac),
                'gUPDc': fq(0x3fc),
                'Wewaq': c[fq(0xd6d)],
                'nqfjz': c[fq(0xc49)],
                'JsOyb': c['ukNML'],
                'tvjwu': function (o, p) {
                    const ft = fq;
                    return c[ft(0x26e)](o, p);
                }
            };
        if (d[fq(0xe9e)][fq(0x95c)](fq(0x342)))
            return c['GgXxX'](g);
        if (d[fq(0xe9e)]['startsWith'](fq(0xadc)) && !d[fq(0xe9e)][fq(0x95c)](fq(0x3af)) || d[fq(0xe9e)][fq(0x95c)](c[fq(0x70c)]))
            return c[fq(0x41e)](g);
        const i = f['send'];
        f[fq(0x858)] = function (o) {
            const fu = fq;
            if (d['path'][fu(0x95c)](h[fu(0x702)]))
                return i[fu(0x637)](this, o);
            if (a0aG[fu(0x174)]) {
                const p = h[fu(0x60b)](typeof o, h[fu(0x109)]) ? o : Buffer[fu(0x85a)](o) ? o : JSON[fu(0x62e)](o);
                return f['set'](h[fu(0xa44)], h[fu(0x4bb)]), f['set'](h['fBHhg'], Buffer[fu(0xdd7)](p)[fu(0x5de)]()), i['call'](this, p);
            }
            if (f[fu(0xbde)](h[fu(0xe5b)]) && f['get'](h[fu(0xe5b)])[fu(0x9b5)](h[fu(0xd94)]))
                try {
                    if (d[fu(0x48e)]) {
                        let q;
                        if (h[fu(0x60b)](d[fu(0xe9e)], h['XhVpZ'])) {
                            const r = h[fu(0x60b)](typeof o, h[fu(0x109)]) ? JSON[fu(0xc5f)](o) : o;
                            let s = null;
                            h[fu(0x5f7)](d[fu(0x878)], h[fu(0xc17)]) && b && (s = b[fu(0x597)]());
                            const t = a['encryptResponse'](r, s);
                            q = h[fu(0x5f7)](typeof t, 'string') ? t : JSON[fu(0x62e)](t);
                        } else {
                            const u = Buffer[fu(0x85a)](o) ? o : typeof o === 'string' ? Buffer[fu(0x888)](o, h['gUPDc']) : Buffer[fu(0x888)](JSON[fu(0x62e)](o), fu(0x3fc));
                            q = a[fu(0xfe5)](u, Buffer['from'](a0aG[fu(0x66d)], h[fu(0x316)]));
                        }
                        return f['set'](fu(0xc85), h['nqfjz']), f['set'](h[fu(0xc36)], a0aG['AGENT_VERSION']), f['set'](h['fBHhg'], Buffer['byteLength'](q, h[fu(0xa8e)])[fu(0x5de)]()), i[fu(0x637)](this, q);
                    } else {
                        const v = h[fu(0x3a3)](typeof o, 'string') ? o : JSON[fu(0x62e)](o);
                        return f[fu(0x7fb)](h[fu(0xc0d)], Buffer[fu(0xdd7)](v, h['gUPDc'])[fu(0x5de)]()), i[fu(0x637)](this, v);
                    }
                } catch (w) {
                    if (!f[fu(0xe82)]) {
                        const x = JSON['stringify']({ 'error': fu(0x166)[fu(0xba3)](w[fu(0xbcf)]) });
                        return f['status'](0x1f4), f['set'](h[fu(0xe5b)], h[fu(0xd94)]), f[fu(0x7fb)](h[fu(0xc0d)], Buffer[fu(0xdd7)](x, h[fu(0xa8e)])[fu(0x5de)]()), i[fu(0x637)](this, x);
                    }
                    throw w;
                }
            return i[fu(0x637)](this, o);
        };
        const j = f[fq(0x7bb)];
        f['end'] = function (...o) {
            const fv = fq;
            return a0aG['DEBUG'] && !d[fv(0xe9e)][fv(0x95c)](h['DiQoO']) && !f[fv(0xbde)](h[fv(0xa44)]) && f[fv(0x7fb)](h[fv(0xa44)], h[fv(0x4bb)]), j[fv(0x758)](this, o);
        };
        if (c[fq(0x26e)](d[fq(0x694)], fq(0x591)) || c['YDkqN'](d[fq(0x694)], c[fq(0x45a)]))
            return a0aG[fq(0x174)] && f[fq(0x7fb)](c['HFfcM'], 'false'), c[fq(0xaa2)](g);
        d[fq(0x48e)] = ![];
        const k = [
            c[fq(0x9de)],
            c[fq(0x607)]
        ];
        if (a0aG[fq(0x174)])
            return d[fq(0x48e)] = !![], c[fq(0x41e)](g);
        const l = d[fq(0xa56)][c[fq(0x58c)]] || d[fq(0xa56)][fq(0xed0)], m = d[fq(0xa56)][c[fq(0xd8c)]] || d['headers'][fq(0x528)], n = d[fq(0xa56)]['x-auth-token'] || d[fq(0xa56)][c['pckZi']];
        if (!l || !m || !n)
            return k[fq(0x9b5)](d[fq(0xe9e)]) ? g() : f[fq(0x66c)](0x191)['json']({ 'error': fq(0x4ff) });
        try {
            let o = Buffer[fq(0xfc1)](0x0);
            if (c[fq(0x531)](d[fq(0xe9e)], c[fq(0xed7)]) && !(d[fq(0xe9e)][fq(0x95c)](fq(0xadc)) && c[fq(0x531)](d[fq(0xe9e)], c[fq(0x93b)]))) {
                if (Buffer[fq(0x85a)](d[fq(0x1cd)]))
                    o = d[fq(0x1cd)];
                else {
                    if (c['rRtVH'](typeof d['body'], c[fq(0x692)]))
                        o = Buffer[fq(0x888)](d[fq(0x1cd)], c[fq(0x165)]);
                }
            }
            const p = c[fq(0x887)](o[fq(0xe0a)], 0x0) ? a0k['createHash'](fq(0xda9))[fq(0x3a7)](o)[fq(0xe98)](c[fq(0x13d)]) : '', q = b ? b[fq(0x492)]() : null, r = a[fq(0x965)](d[fq(0x694)], d[fq(0xe9e)], p, l, m, n, q);
            d[fq(0x48e)] = !![], d[fq(0x878)] = c[fq(0xb82)](r, c['sysdT']) ? c[fq(0xc3e)] : c['Pzdjz'];
        } catch (s) {
            return k[fq(0x9b5)](d[fq(0xe9e)]) ? g() : f['status'](0x191)['json']({ 'error': fq(0x48f)['concat'](s[fq(0xbcf)]) });
        }
        if (d['body'] && typeof d[fq(0x1cd)] === c[fq(0x692)]) {
            const t = c['QbUzZ']((d[fq(0xa56)][c['whKKD']] || '')[fq(0xe27)](), c[fq(0xc49)]);
            try {
                if (t && d[fq(0x48e)]) {
                    const u = Buffer[fq(0x888)](a0aG['SESSION_KEY'], c[fq(0xd6d)]), v = a[fq(0x6c9)](d['body'], u);
                    d[fq(0x1cd)] = JSON[fq(0xc5f)](v);
                } else {
                    if (d[fq(0x1cd)][fq(0x95c)](c['XobfA'])) {
                        const w = Buffer[fq(0x888)](d[fq(0x1cd)], c[fq(0xd6d)])['toString'](c[fq(0x165)]);
                        d[fq(0x1cd)] = JSON[fq(0xc5f)](w);
                    } else {
                        if (d[fq(0x1cd)][fq(0x290)]()[fq(0x95c)]('{') || d['body']['trim']()[fq(0x95c)]('['))
                            d[fq(0x1cd)] = JSON[fq(0xc5f)](d['body']);
                        else {
                            if (c['rRtVH'](d['body'][fq(0x290)](), ''))
                                d[fq(0x1cd)] = {};
                        }
                    }
                }
            } catch (x) {
                return a0R[fq(0x746)](fq(0x7ee)['concat'](x[fq(0xbcf)])), f['status'](0x190)[fq(0xf91)]({ 'error': fq(0x31c)['concat'](x['message']) });
            }
        }
        c[fq(0x41e)](g);
    };
}
class a0aR {
    constructor() {
        const fw = a0db;
        this['lastNetworkStats'] = {
            'rx': 0x0,
            'tx': 0x0
        }, this[fw(0xa21)] = 0x0, this[fw(0x650)] = 0x0, this['lastNetworkTime'] = Date[fw(0xec9)]() / 0x3e8;
    }
    async [a0db(0x8ca)]() {
        const fx = a0db, a = {
                'ukqoF': fx(0x3fc),
                'BivFh': function (d, f) {
                    return d === f;
                },
                'NUPfS': fx(0x430),
                'OFgFu': function (d, f, g) {
                    return d(f, g);
                },
                'ncoXB': fx(0x99d),
                'AZGlI': function (d, f, g) {
                    return d(f, g);
                },
                'RSnvA': fx(0xa46),
                'GMpBO': fx(0xc12),
                'YsqgE': function (d, f) {
                    return d > f;
                },
                'zqRkk': function (d, f) {
                    return d(f);
                },
                'rEKvT': function (d, f) {
                    return d - f;
                }
            };
        let b = null, c = null;
        try {
            const d = (await a0m[fx(0xa9a)](fx(0x253), a[fx(0xe95)]))[fx(0x290)]();
            b = a[fx(0xd61)](d, a[fx(0x59c)]) ? null : a['OFgFu'](parseInt, d, 0xa), c = a[fx(0x1c6)](parseInt, (await a0m[fx(0xa9a)](a[fx(0x7f5)], fx(0x3fc)))[fx(0x290)](), 0xa);
        } catch {
            try {
                b = a[fx(0x567)](parseInt, (await a0m[fx(0xa9a)](a[fx(0x4b1)], a[fx(0xe95)]))[fx(0x290)](), 0xa), c = a[fx(0x1c6)](parseInt, (await a0m[fx(0xa9a)](a['GMpBO'], a[fx(0xe95)]))['trim'](), 0xa);
                if (a[fx(0xbbd)](b, 0x7ffffffffffff000))
                    b = null;
            } catch {
                const f = await a0u[fx(0x6ae)]();
                b = f['total'], c = f[fx(0x3e6)];
            }
        }
        if (a['BivFh'](b, null)) {
            const g = await a0u[fx(0x6ae)]();
            b = g[fx(0xb33)], (a[fx(0xd61)](c, null) || a['zqRkk'](isNaN, c)) && (c = g[fx(0x3e6)]);
        }
        return {
            'total': b,
            'used': c,
            'available': a['rEKvT'](b, c),
            'free': b - c,
            'cached': 0x0,
            'buffers': 0x0
        };
    }
    async [a0db(0x103)]() {
        const fy = a0db, a = await this[fy(0xae0)](), b = await this[fy(0x7b0)](a[fy(0xe10)]), c = await this[fy(0x192)](), d = a0aR['assembleBaseInfo'](a, b, c);
        return a0R[fy(0xa19)](fy(0xa89)[fy(0xba3)](JSON[fy(0x62e)](d, null, 0x2)), 0x1), d;
    }
    static [a0db(0xad9)](a, b, c) {
        const fz = a0db;
        return {
            'arch': a[fz(0xb2e)],
            'cpu_cores': a[fz(0xb38)],
            'cpu_name': a[fz(0xa3a)],
            'disk_total': b['disk_total'],
            'gpu_name': a[fz(0xa91)],
            'ipv4': c[fz(0x169)] ?? null,
            'ipv6': c[fz(0x5ae)] ?? null,
            'mem_total': b['mem_total'],
            'os': a['os'],
            'kernel_version': a[fz(0xe33)],
            'swap_total': b[fz(0xb37)],
            'version': a[fz(0x25b)],
            'virtualization': a['virtualization'],
            'marks': Array['isArray'](a[fz(0x82f)]) ? [...a[fz(0x82f)]] : []
        };
    }
    static [a0db(0x8dd)]() {
        const fA = a0db;
        return {
            'arch': '',
            'cpu_cores': 0x0,
            'cpu_name': '',
            'gpu_name': '',
            'os': '',
            'kernel_version': '',
            'version': a0aG[fA(0x63d)],
            'virtualization': '',
            'marks': []
        };
    }
    static [a0db(0xff8)]() {
        return {
            'disk_total': 0x0,
            'mem_total': 0x0,
            'swap_total': 0x0
        };
    }
    static [a0db(0xadb)]() {
        return {
            'ipv4': null,
            'ipv6': null
        };
    }
    async ['collectStaticInfo']() {
        const fB = a0db;
        let a = {}, b = {};
        try {
            a = await a0u[fB(0x580)]();
        } catch (d) {
            a0R['debug']('获取\x20CPU\x20信息失败:\x20'[fB(0xba3)](d[fB(0xbcf)]), 0x1);
        }
        try {
            b = await a0u[fB(0xf54)]();
        } catch (f) {
            a0R['debug'](fB(0x86c)['concat'](f['message']), 0x1);
        }
        let c = '';
        try {
            c = await this[fB(0x893)]();
        } catch (g) {
            a0R['debug'](fB(0xd13)['concat'](g[fB(0xbcf)]), 0x1);
        }
        return {
            'arch': a0p[fB(0xb2e)]() || '',
            'cpu_cores': a[fB(0x75b)] || 0x0,
            'cpu_name': a[fB(0x6b6)] || '',
            'gpu_name': '',
            'os': ''[fB(0xba3)](b['distro'] || '', '\x20')[fB(0xba3)](b[fB(0xc81)] || '')['trim'](),
            'kernel_version': b[fB(0x105d)] || '',
            'version': a0aG[fB(0x63d)],
            'virtualization': c,
            'marks': this['detectMarks']()
        };
    }
    async ['collectLocalInfo'](a) {
        const fC = a0db;
        let b = 0x0;
        try {
            b = (await a0u[fC(0x547)]())[0x0]?.[fC(0x428)] || 0x0;
        } catch (d) {
            a0R[fC(0xa19)]('获取磁盘总容量失败:\x20'[fC(0xba3)](d[fC(0xbcf)]), 0x1);
        }
        let c = {
            'total': 0x0,
            'swaptotal': 0x0
        };
        try {
            c = await this[fC(0x8ca)]() || c;
        } catch (f) {
            a0R[fC(0xa19)](fC(0xe7a)['concat'](f[fC(0xbcf)]), 0x1);
        }
        return {
            'disk_total': b,
            'mem_total': c['total'] || 0x0,
            'swap_total': c[fC(0x17c)] || 0x0
        };
    }
    async [a0db(0x192)]() {
        const fD = a0db, a = {
                'uBRsq': function (d, f) {
                    return d === f;
                },
                'KExMp': fD(0xcf5),
                'uqrYm': function (d, f) {
                    return d === f;
                },
                'KddQX': fD(0xbdc),
                'qGRQe': function (d, f) {
                    return d === f;
                }
            }, [b, c] = await Promise[fD(0x1004)]([
                this[fD(0x8a4)](),
                this[fD(0xf38)]()
            ]);
        if (a['uBRsq'](b[fD(0x66c)], a['KExMp']))
            a0R[fD(0xa19)]('获取\x20IPv4\x20失败:\x20'[fD(0xba3)](b[fD(0xa2f)]), 0x1);
        if (c[fD(0x66c)] === a[fD(0xe4c)])
            a0R[fD(0xa19)](fD(0xa34)['concat'](c['reason']), 0x1);
        return {
            'ipv4': a[fD(0x58a)](b[fD(0x66c)], a['KddQX']) ? b['value'] : null,
            'ipv6': a[fD(0xa1b)](c[fD(0x66c)], a[fD(0xa98)]) ? c[fD(0x684)] : null
        };
    }
    static [a0db(0xf1b)] = a0db(0x884);
    static [a0db(0xabb)] = '/dev';
    static [a0db(0xc8a)] = a0db(0x488);
    static [a0db(0xa87)] = '/run';
    static [a0db(0x238)] = '/';
    [a0db(0x14f)]() {
        const fE = a0db, a = {
                'gtDvx': function (d, f) {
                    return d === f;
                },
                'pYzLr': 'root',
                'PLBwi': 'kvm',
                'IGLyF': 'systemd',
                'yKOEZ': fE(0x5d1),
                'sQXzY': function (d) {
                    return d();
                },
                'wiPAr': fE(0xce5),
                'rxAcH': fE(0x9df),
                'vJimZ': fE(0x691),
                'IPYYL': function (d) {
                    return d();
                },
                'BmxmI': fE(0x5a7)
            }, b = [];
        if (a[fE(0xebe)](process[fE(0x6da)], 'linux')) {
            const d = [
                [
                    a[fE(0xd43)],
                    () => this['_markRoot']()
                ],
                [
                    a[fE(0x815)],
                    () => this[fE(0xa70)]()
                ],
                [
                    fE(0xd32),
                    () => this[fE(0xdbb)]()
                ],
                [
                    a[fE(0x5ad)],
                    () => this[fE(0x302)]()
                ],
                [
                    a[fE(0x2ed)],
                    () => this[fE(0x41f)]()
                ],
                [
                    fE(0x65d),
                    () => this[fE(0x84b)]()
                ]
            ];
            for (const [f, g] of d) {
                try {
                    if (a[fE(0x7a0)](g))
                        b[fE(0xe1c)](f);
                } catch (h) {
                    a0R['debug'](fE(0x86f)[fE(0xba3)](f, fE(0x37f))[fE(0xba3)](h['message']), 0x1);
                }
            }
        }
        const c = [
            [
                a[fE(0xaf0)],
                () => this[fE(0xfd4)]()
            ],
            [
                'kmode1',
                () => this[fE(0x596)]()
            ],
            [
                a[fE(0xada)],
                () => this['_markKmode2']()
            ],
            [
                a[fE(0x8be)],
                () => this[fE(0x443)]()
            ]
        ];
        for (const [i, j] of c) {
            try {
                if (a[fE(0xff1)](j))
                    b[fE(0xe1c)](i);
            } catch (k) {
                a0R['debug'](fE(0x86f)[fE(0xba3)](i, ']:\x20')[fE(0xba3)](k[fE(0xbcf)]), 0x1);
            }
        }
        return a0R[fE(0xa19)](fE(0x89b)[fE(0xba3)](b[fE(0xbb2)](',') || a[fE(0x313)]), 0x1), b;
    }
    [a0db(0xfd4)]() {
        const fF = a0db, a = {
                'AetEB': function (b, c) {
                    return b === c;
                }
            };
        return a[fF(0x765)](a0aY[fF(0x60f)][fF(0xa39)], !![]);
    }
    [a0db(0x596)]() {
        const fG = a0db;
        return a0aG[fG(0x9cf)] === '1';
    }
    [a0db(0xb80)]() {
        const fH = a0db;
        return a0aG[fH(0x9cf)] === '2';
    }
    [a0db(0x443)]() {
        const fI = a0db;
        return a0aG[fI(0x9cf)] === '3';
    }
    ['_markRoot']() {
        const fJ = a0db, a = {
                'oYscU': function (b, c) {
                    return b !== c;
                },
                'ravGD': 'function',
                'YlDeE': function (b, c) {
                    return b === c;
                }
            };
        if (a[fJ(0x28a)](typeof process['geteuid'], a[fJ(0x493)]) || a[fJ(0x28a)](typeof process[fJ(0xa99)], a[fJ(0x493)]))
            return ![];
        return a[fJ(0xbf6)](process[fJ(0xedb)](), 0x0) && process[fJ(0xa99)]() === 0x0;
    }
    [a0db(0xa70)]() {
        const fK = a0db, a = { 'xyXRx': fK(0xc27) };
        return a0aR[fK(0x542)](a0o[fK(0xbb2)](a0aR[fK(0xabb)], a[fK(0xd71)]), 0xa, 0xe8);
    }
    ['_markFuse']() {
        const fL = a0db, a = {
                'DEPdE': fL(0x5d1),
                'hmkrI': fL(0x77b),
                'pMYdZ': 'bin/fusermount3',
                'TWNFn': fL(0x449),
                'svKBi': fL(0x17a),
                'uqIDM': function (b, c) {
                    return b & c;
                }
            };
        if (!a0aR[fL(0x542)](a0o[fL(0xbb2)](a0aR[fL(0xabb)], a[fL(0x573)]), 0xa, 0xe5))
            return ![];
        if (this[fL(0xcc0)](0x15))
            return !![];
        for (const b of [
                a['hmkrI'],
                a['pMYdZ'],
                a[fL(0xd97)],
                a[fL(0x763)]
            ]) {
            try {
                const c = a0l[fL(0x5dd)](a0o['join'](a0aR[fL(0x238)], b));
                if (c[fL(0x211)]() && a[fL(0x4f8)](c[fL(0xaba)], 0x800) && a[fL(0x4f8)](c[fL(0xaba)], 0x49))
                    return !![];
            } catch {
            }
        }
        return ![];
    }
    [a0db(0x84b)]() {
        const fM = a0db;
        return this[fM(0xcc0)](0xc);
    }
    [a0db(0xdbb)]() {
        const fN = a0db, a = {
                'xtAVG': fN(0x2d1),
                'HENqH': '/var/lib/pterodactyl/',
                'wKkxB': fN(0x1b8),
                'kczQn': fN(0xccc),
                'NYjYA': fN(0x3fc),
                'cyGhD': 'hostname',
                'tciuD': fN(0x47d),
                'JDYsC': function (g, h) {
                    return g !== h;
                },
                'FCzPu': 'function',
                'NMZTE': function (g, h) {
                    return g > h;
                },
                'uTrqp': function (g, h) {
                    return g === h;
                },
                'GlpFZ': '.dockerenv',
                'RQqRC': '.containerenv'
            };
        if (a0aR[fN(0x103c)](a0o[fN(0xbb2)](a0aR['MARKS_PROC_ROOT'], fN(0x1b8), a[fN(0x6de)]), Buffer[fN(0x888)](a[fN(0x421)])))
            return !![];
        for (const g of [
                a[fN(0xde9)],
                '1'
            ]) {
            const h = a0aR[fN(0x66b)](a0o[fN(0xbb2)](a0aR[fN(0xf1b)], g, a[fN(0x779)]));
            if (!h)
                continue;
            const i = h[fN(0x5de)](a[fN(0x862)])[fN(0xf4b)]('\x00'), j = i[fN(0xa0d)](l => l[fN(0x95c)]('P_SERVER_UUID=')), k = i[fN(0xa0d)](l => l['startsWith'](fN(0x7c4)));
            if (j && k)
                return !![];
        }
        const b = a0aR[fN(0x66b)](a0o[fN(0xbb2)](a0aR[fN(0xc8a)], a[fN(0xec5)]));
        if (!b)
            return ![];
        const c = b[fN(0x5de)](fN(0x3fc))[fN(0x290)]()['toLowerCase']();
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/[fN(0x983)](c))
            return ![];
        try {
            if (!a0l['statSync'](a0o[fN(0xbb2)](a0aR['MARKS_ROOT'], a['tciuD'], fN(0x8c8)))[fN(0x9d5)]())
                return ![];
        } catch {
            return ![];
        }
        if (a[fN(0x829)](typeof process[fN(0xedb)], a[fN(0x48d)]))
            return ![];
        const d = process[fN(0xedb)](), f = a0aR[fN(0x66b)](a0o[fN(0xbb2)](a0aR[fN(0xc8a)], fN(0xc4e)));
        if (!f)
            return ![];
        for (const l of f['toString'](fN(0x3fc))[fN(0xf4b)]('\x0a')) {
            const m = l[fN(0xf4b)](':');
            if (a[fN(0xc37)](m[fN(0xe0a)], 0x2) && a[fN(0xdc9)](Number(m[0x2]), d))
                return ![];
        }
        return a0l[fN(0x3f8)](a0o[fN(0xbb2)](a0aR[fN(0x238)], a[fN(0xba1)])) || a0l[fN(0x3f8)](a0o[fN(0xbb2)](a0aR[fN(0xa87)], a[fN(0x359)]));
    }
    [a0db(0x302)]() {
        const fO = a0db, a = {
                'yeTxt': fO(0x8df),
                'wOKrR': fO(0x8bd),
                'lMRBv': fO(0x5ff),
                'inGaW': fO(0xe75),
                'iLFWn': fO(0x3fc),
                'tOFMl': fO(0xcac)
            };
        try {
            if (!a0l[fO(0x5dd)](a0o['join'](a0aR[fO(0xa87)], a[fO(0xb0c)], a['wOKrR']))[fO(0x9d5)]())
                return ![];
        } catch {
            return ![];
        }
        if (!a0l[fO(0x3f8)](a0o[fO(0xbb2)](a0aR[fO(0xa87)], a[fO(0xb0c)], a['lMRBv'])) && !a0l['existsSync'](a0o[fO(0xbb2)](a0aR['MARKS_RUN_ROOT'], fO(0xbc6), fO(0xd6c))))
            return ![];
        if (!a0aR[fO(0x9b0)]())
            return ![];
        const b = a0aR[fO(0x66b)](a0o['join'](a0aR[fO(0xf1b)], '1', a[fO(0x6a4)]));
        if (b) {
            const c = b[fO(0x5de)](a[fO(0xf13)])[fO(0x290)]();
            if (c)
                return c['toLowerCase']()['includes'](a[fO(0xb0c)]);
        }
        try {
            const d = a0l[fO(0x108)](a0o[fO(0xbb2)](a0aR[fO(0xf1b)], '1', a[fO(0xdaa)]));
            if (d && !a0o[fO(0x32f)](d)[fO(0xe27)]()[fO(0x9b5)](fO(0x8df)))
                return ![];
        } catch {
        }
        return !![];
    }
    [a0db(0xcc0)](a) {
        const fP = a0db, b = {
                'fWIie': fP(0x3fc),
                'PTZjp': fP(0x464),
                'flLQN': function (d, f) {
                    return d < f;
                },
                'zFheR': function (d, f) {
                    return d === f;
                },
                'LgIDg': function (d, f) {
                    return d >> f;
                },
                'vphBN': function (d, f) {
                    return d + f;
                },
                'rnneG': function (d, f) {
                    return d(f);
                }
            }, c = a0aR[fP(0x66b)](a0o[fP(0xbb2)](a0aR[fP(0xf1b)], fP(0x1b8), 'status'));
        if (!c)
            return ![];
        for (const d of c['toString'](b[fP(0x2d9)])[fP(0xf4b)]('\x0a')) {
            if (d[fP(0x95c)](b[fP(0xc0a)])) {
                const f = d[fP(0xf4b)](/\s+/);
                if (b[fP(0x898)](f[fP(0xe0a)], 0x2))
                    return ![];
                try {
                    return b['zFheR'](b[fP(0xb1d)](BigInt(b[fP(0x570)]('0x', f[0x1])), b['rnneG'](BigInt, a)) & 0x1n, 0x1n);
                } catch {
                    return ![];
                }
            }
        }
        return ![];
    }
    static [a0db(0x9b0)]() {
        const fQ = a0db, a = {
                'ZeuHl': fQ(0x10c),
                'ppGkk': fQ(0x617)
            };
        for (const b of [
                fQ(0xcd4),
                'bin/systemctl',
                a[fQ(0x5e4)]
            ]) {
            if (a0aR[fQ(0x6dd)](a0o[fQ(0xbb2)](a0aR[fQ(0x238)], b)))
                return !![];
        }
        for (const c of (process.env.PATH || '')['split'](a0o[fQ(0xda1)])) {
            if (c && a0aR[fQ(0x6dd)](a0o[fQ(0xbb2)](c, a[fQ(0xd5e)])))
                return !![];
        }
        return ![];
    }
    static [a0db(0x6dd)](a) {
        const fR = a0db, b = {
                'cboXA': function (c, d) {
                    return c !== d;
                },
                'uffON': function (c, d) {
                    return c & d;
                }
            };
        try {
            const c = a0l[fR(0x5dd)](a);
            return c['isFile']() && b[fR(0x4c6)](b[fR(0x64c)](c[fR(0xaba)], 0x49), 0x0);
        } catch {
            return ![];
        }
    }
    static [a0db(0x542)](a, b, c) {
        const fS = a0db, d = {
                'wRHHO': function (f, g) {
                    return f !== g;
                }
            };
        try {
            const f = a0l[fS(0x5dd)](a);
            if (!f[fS(0x19a)]())
                return ![];
            if (a0aR[fS(0x27f)](f[fS(0xa9e)]) !== b || d[fS(0xa6e)](a0aR[fS(0x5c8)](f[fS(0xa9e)]), c))
                return ![];
            const g = a0l['openSync'](a, 'r+');
            try {
                return !![];
            } finally {
                a0l[fS(0xc8f)](g);
            }
        } catch {
            return ![];
        }
    }
    static [a0db(0x27f)](a) {
        const fT = a0db, b = {
                'WmWSW': function (f, g) {
                    return f % g;
                },
                'APRQR': function (f, g) {
                    return f / g;
                },
                'GzxiU': function (f, g) {
                    return f >>> g;
                },
                'nJpgz': function (f, g) {
                    return f | g;
                },
                'tUyRW': function (f, g) {
                    return f & g;
                }
            }, c = b[fT(0x50d)](Math[fT(0xe53)](b['APRQR'](a, 0x100)), 0x1000), d = Math[fT(0xe53)](a / 0x100000000);
        return b['GzxiU'](b[fT(0x754)](c, b[fT(0x565)](d, ~0xfff)), 0x0);
    }
    static ['_devMinor'](a) {
        const fU = a0db, b = {
                'vWwoP': function (f, g) {
                    return f & g;
                },
                'DkeBU': function (f, g) {
                    return f >>> g;
                }
            }, c = a % 0x100, d = b[fU(0x953)](Math[fU(0xe53)](a / 0x1000) % 0x100000, 0xfff00);
        return b['DkeBU'](c | d, 0x0);
    }
    static [a0db(0x66b)](a, b = 0x400 * 0x400) {
        const fV = a0db, c = {
                'Zhddv': function (f, g) {
                    return f < g;
                },
                'Omuxe': function (f, g) {
                    return f - g;
                },
                'uuScR': function (f, g) {
                    return f !== g;
                }
            };
        let d = null;
        try {
            d = a0l[fV(0x161)](a, 'r');
            const f = Buffer[fV(0xfc1)](0x2000), g = [];
            let h = 0x0;
            while (c[fV(0xd5a)](h, b)) {
                const i = a0l[fV(0x256)](d, f, 0x0, Math[fV(0x8f3)](f[fV(0xe0a)], c[fV(0x696)](b, h)), null);
                if (!i)
                    break;
                g[fV(0xe1c)](Buffer[fV(0x888)](f[fV(0xaa8)](0x0, i))), h += i;
            }
            return Buffer[fV(0xba3)](g);
        } catch {
            return null;
        } finally {
            if (c[fV(0xe52)](d, null))
                try {
                    a0l[fV(0xc8f)](d);
                } catch {
                }
        }
    }
    static [a0db(0x103c)](a, b, c = 0x400 * 0x400, d = 0x2000) {
        const fW = a0db, f = {
                'gtbFi': function (h, i) {
                    return h < i;
                },
                'ByImp': function (h, i) {
                    return h !== i;
                },
                'KnFhD': function (h, i) {
                    return h - i;
                }
            };
        let g = null;
        try {
            g = a0l[fW(0x161)](a, 'r');
            const h = Math[fW(0x430)](0x0, b[fW(0xe0a)] - 0x1), i = Buffer[fW(0xfc1)](d);
            let j = Buffer[fW(0xfc1)](0x0), k = 0x0;
            while (f['gtbFi'](k, c)) {
                const l = a0l['readSync'](g, i, 0x0, Math['min'](d, c - k), null);
                if (!l)
                    break;
                k += l;
                const m = Buffer[fW(0xba3)]([
                    j,
                    i['subarray'](0x0, l)
                ]);
                if (f['ByImp'](m[fW(0x1048)](b), -0x1))
                    return !![];
                j = h ? Buffer[fW(0x888)](m[fW(0xaa8)](Math[fW(0x430)](0x0, f[fW(0x1b3)](m[fW(0xe0a)], h)))) : Buffer[fW(0xfc1)](0x0);
            }
            return ![];
        } catch {
            return ![];
        } finally {
            if (g !== null)
                try {
                    a0l[fW(0xc8f)](g);
                } catch {
                }
        }
    }
    ['getLocalIPv4']() {
        const fX = a0db, a = {
                'AmWfL': function (c, d) {
                    return c === d;
                },
                'HBZIA': fX(0x697),
                'wmawt': function (c, d) {
                    return c === d;
                }
            }, b = a0p[fX(0xd9d)]();
        for (const c of Object[fX(0x11b)](b)) {
            for (const d of b[c]) {
                const f = a[fX(0xecc)](d[fX(0x25e)], a['HBZIA']) || a[fX(0xb09)](d[fX(0x25e)], 0x4);
                if (f && !d[fX(0x92a)]) {
                    if (!/^10\./[fX(0x983)](d[fX(0xc4f)]) && !/^192\.168\./[fX(0x983)](d[fX(0xc4f)]) && !/^172\.(1[6-9]|2[0-9]|3[0-1])\./['test'](d[fX(0xc4f)]))
                        return d[fX(0xc4f)];
                }
            }
        }
        return null;
    }
    async [a0db(0x8a4)]() {
        const fY = a0db, a = {
                'RLWFp': fY(0x50f),
                'IYBmK': 'https://icanhazip.com',
                'bDRpi': fY(0x156),
                'ubzyZ': fY(0x712),
                'oKdYg': fY(0x5ec),
                'Estci': fY(0x151),
                'WKBqM': 'https://myexternalip.com/raw'
            }, b = [
                a[fY(0x658)],
                a[fY(0x990)],
                a['bDRpi'],
                a['ubzyZ'],
                a[fY(0x647)],
                a['Estci'],
                a[fY(0x1021)]
            ];
        for (const d of b) {
            try {
                const f = await this[fY(0xc22)](d, 0x4);
                if (f && this[fY(0x105)](f))
                    return f;
            } catch (g) {
                continue;
            }
        }
        const c = this[fY(0x62d)]();
        if (c && this['isValidIPv4'](c))
            return c;
        return null;
    }
    [a0db(0x3f5)]() {
        const fZ = a0db, a = {
                'MbKze': function (c, d) {
                    return c === d;
                }
            }, b = a0p[fZ(0xd9d)]();
        for (const c of Object[fZ(0x11b)](b)) {
            for (const d of b[c]) {
                const f = a['MbKze'](d[fZ(0x25e)], 'IPv6') || a['MbKze'](d['family'], 0x6);
                if (f && !d[fZ(0x92a)]) {
                    if (!d[fZ(0xc4f)][fZ(0xe27)]()[fZ(0x95c)]('fe80:'))
                        return d[fZ(0xc4f)];
                }
            }
        }
        return null;
    }
    async [a0db(0xf38)]() {
        const g0 = a0db, a = {
                'PWMJb': g0(0xdf0),
                'gvLgV': g0(0x102),
                'UcQJB': 'https://v6.ident.me'
            }, b = this['getLocalIPv6']();
        if (b && this['isValidIPv6'](b))
            return b;
        const c = [
            a[g0(0x2b3)],
            a[g0(0x17b)],
            a[g0(0xa53)]
        ];
        for (const d of c) {
            try {
                const f = await this['fetchIP'](d, 0x6);
                if (f && this[g0(0x606)](f))
                    return f;
            } catch (g) {
                a0R[g0(0xa19)](g0(0xafc)[g0(0xba3)](d, g0(0x2c7))[g0(0xba3)](g['message']));
                continue;
            }
        }
        return null;
    }
    async [a0db(0xc22)](a, b = 0x0) {
        const g1 = a0db, c = {
                'mKgSW': function (d, f) {
                    return d !== f;
                },
                'coqdT': g1(0x300),
                'UMZgm': function (d, f) {
                    return d(f);
                },
                'lkBeZ': g1(0x487),
                'SPTgn': g1(0x94f)
            };
        return new Promise((d, f) => {
            const g2 = g1, g = c[g2(0x2e9)](require, c[g2(0x25c)]), h = {
                    'timeout': 0x1388,
                    'family': b,
                    'headers': { 'Accept': c[g2(0xd64)] }
                }, i = g['get'](a, h, j => {
                    const g3 = g2;
                    let k = '';
                    if (c[g3(0xfbc)](j[g3(0x2f6)], 0xc8)) {
                        f(new Error(g3(0x974)[g3(0xba3)](j[g3(0x2f6)])));
                        return;
                    }
                    j['on'](g3(0x9da), l => k += l), j['on'](g3(0x7bb), () => d(k[g3(0x290)]()));
                });
            i['on']('error', f), i[g2(0x263)](0x1388, () => {
                const g4 = g2;
                i[g4(0x4f2)](), f(new Error(c[g4(0xa54)]));
            });
        });
    }
    ['isValidIPv4'](a) {
        const g5 = a0db;
        return /^(\d{1,3}\.){3}\d{1,3}$/[g5(0x983)](a);
    }
    [a0db(0x606)](a) {
        const g6 = a0db;
        if (!/^[0-9a-fA-F:]+$/[g6(0x983)](a) || !a['includes'](':'))
            return ![];
        const b = a['split'](':')[0x0];
        return /^[23][0-9a-fA-F]{3}$/[g6(0x983)](b);
    }
    async [a0db(0x67a)]() {
        const g7 = a0db, a = {
                'HbLDj': function (m, n) {
                    return m / n;
                },
                'Tqvgt': function (m, n) {
                    return m - n;
                },
                'Txzmr': function (m, n) {
                    return m / n;
                },
                'AbVSk': function (m, n) {
                    return m * n;
                },
                'RHdha': function (m, n) {
                    return m / n;
                },
                'MwymR': function (m, n) {
                    return m * n;
                },
                'krJrq': function (m, n) {
                    return m / n;
                },
                'jDaya': function (m, n) {
                    return m / n;
                }
            }, [b, c, d, f] = await Promise[g7(0x17e)]([
                a0u[g7(0xa7b)](),
                a0u[g7(0x6ae)](),
                a0u['networkStats'](),
                a0u[g7(0xa7b)]()
            ]), g = d[0x0] || {
                'tx_bytes': 0x0,
                'rx_bytes': 0x0
            }, h = a[g7(0x739)](Date[g7(0xec9)](), 0x3e8), i = h - this[g7(0x6fa)], j = a['Tqvgt'](g[g7(0x7ad)], this[g7(0xb74)]['tx']), k = g[g7(0xe18)] - this[g7(0xb74)]['rx'];
        this[g7(0xa21)] += j, this[g7(0x650)] += k, this['lastNetworkStats'] = {
            'tx': g[g7(0x7ad)],
            'rx': g['rx_bytes']
        }, this[g7(0x6fa)] = h;
        const l = await a0u[g7(0xc35)]();
        return {
            'cpu': { 'usage': Math[g7(0xe49)](b[g7(0xa7b)]) },
            'ram': {
                'total': c[g7(0xb33)],
                'used': c['active']
            },
            'swap': {
                'total': c['swaptotal'],
                'used': c['swapused']
            },
            'load': {
                'load1': a[g7(0xe31)](Math[g7(0xe49)](a[g7(0x959)](f[g7(0x1e8)], 0x64)), 0x64),
                'load5': a[g7(0x105a)](Math[g7(0xe49)](a[g7(0xe7d)](f['avgLoad'], 0x64)), 0x64),
                'load15': Math[g7(0xe49)](f[g7(0x1e8)] * 0x64) / 0x64
            },
            'disk': await this[g7(0x833)](),
            'network': {
                'up': Math[g7(0xe49)](a[g7(0xccb)](j, i)),
                'down': Math[g7(0xe49)](a[g7(0x5e0)](k, i)),
                'totalUp': this[g7(0xa21)],
                'totalDown': this['totalNetworkDown']
            },
            'connections': await this[g7(0xef2)](),
            'uptime': a0p[g7(0xb54)](),
            'process': l?.[g7(0x17e)] || 0x0,
            'message': ''
        };
    }
    async ['_getVirtualization']() {
        const g8 = a0db, a = {
                'KDcrK': '/.dockerenv',
                'bVIlS': g8(0xb3b),
                'HOhMe': g8(0xa5e),
                'Sfgnq': g8(0x3fc),
                'zMPsZ': g8(0x605),
                'DxQZD': 'containerd',
                'XCdkK': 'Kubernetes',
                'DUFfS': g8(0x402),
                'KAUfP': g8(0xf9d),
                'WHXhB': '/proc/self/mountinfo',
                'lzrnu': g8(0xe37),
                'HDHvZ': 'kubelet',
                'KhBbo': g8(0xe14),
                'miqGy': g8(0xaf6),
                'VSjzu': g8(0xa52),
                'VsrOV': 'QEMU',
                'nPgiF': g8(0xb56),
                'JjMMf': g8(0x572)
            };
        try {
            if (a0l[g8(0x3f8)](a['KDcrK']))
                return a[g8(0x2a8)];
            if (a0l['existsSync'](a[g8(0x2eb)]))
                return g8(0xabd);
            if (a0l[g8(0x3f8)](g8(0xf2f))) {
                const b = a0l[g8(0x6c1)](g8(0xf2f), a[g8(0x6e9)])[g8(0xe27)]();
                if (b[g8(0x9b5)](a[g8(0xb87)]) || b[g8(0x9b5)](a[g8(0x51a)]))
                    return a['bVIlS'];
                else {
                    if (b[g8(0x9b5)](g8(0xbd3)))
                        return a[g8(0x3de)];
                    else {
                        if (b[g8(0x9b5)](a[g8(0x8b0)]))
                            return a[g8(0x26f)];
                    }
                }
            }
            if (a0l[g8(0x3f8)](a['WHXhB'])) {
                const c = a0l['readFileSync'](a[g8(0xb03)], a['Sfgnq']);
                if (c[g8(0x9b5)](a[g8(0xc20)]) || c['includes'](g8(0xf63)))
                    return a[g8(0x2a8)];
                else {
                    if (c['includes'](g8(0x198)) || c[g8(0x9b5)](a[g8(0xef6)]))
                        return g8(0x6d0);
                }
            }
            if (a0l[g8(0x3f8)](a['KhBbo'])) {
                const d = a0l[g8(0x6c1)](a[g8(0x919)], g8(0x3fc));
                if (d[g8(0x9b5)](a[g8(0xb57)]))
                    return a[g8(0x26f)];
            }
            if (a0l[g8(0x3f8)](g8(0xa52))) {
                const f = a0l[g8(0x6c1)](a[g8(0xe09)], a[g8(0x6e9)]);
                if (f['includes'](a[g8(0xee4)]) || f[g8(0x9b5)](a[g8(0x84f)]))
                    return a[g8(0xee4)];
            }
        } catch (g) {
        }
        return a['JjMMf'];
    }
    async ['_getDiskInfo']() {
        const g9 = a0db, a = {
                'NYnCU': function (b, c) {
                    return b > c;
                },
                'VfxAU': function (b, c) {
                    return b !== c;
                },
                'nLaYZ': g9(0x311),
                'QNAkY': '/dev/'
            };
        try {
            const b = await a0u[g9(0x547)](), c = b[g9(0xe55)](g => {
                    const ga = g9;
                    return a[ga(0xc48)](g[ga(0x428)], 0x0) && a['VfxAU'](g[ga(0xd14)], 'tmpfs') && g[ga(0xd14)] !== a[ga(0x524)] && g['fs']['startsWith'](a[ga(0xce4)]);
                }), d = c[g9(0x814)]((g, h) => g + h[g9(0x428)], 0x0), f = c[g9(0x814)]((g, h) => g + h[g9(0x3e6)], 0x0);
            return {
                'total': d,
                'used': f
            };
        } catch {
            return {
                'total': 0x0,
                'used': 0x0
            };
        }
    }
    async [a0db(0xef2)]() {
        const gb = a0db;
        try {
            const a = await a0u[gb(0xd7d)](), b = a[gb(0xe55)](d => d[gb(0x2c5)] === gb(0x437))['length'], c = a[gb(0xe55)](d => d['protocol'] === gb(0x27a))[gb(0xe0a)];
            return {
                'tcp': b,
                'udp': c
            };
        } catch {
            return {
                'tcp': 0x0,
                'udp': 0x0
            };
        }
    }
}
class a0aS {
    static async [a0db(0x91c)](a, b = {}) {
        const gc = a0db, c = {
                'hLwAg': function (d, f) {
                    return d - f;
                },
                'LfHXE': function (d, f) {
                    return d || f;
                },
                'FKzGF': function (d, f) {
                    return d === f;
                },
                'yjqZH': gc(0xdc1),
                'EPvRa': function (d, f) {
                    return d(f);
                },
                'DdKAS': function (d, f, g, h) {
                    return d(f, g, h);
                },
                'UBMpW': function (d, f) {
                    return d * f;
                }
            }, {
                cwd: cwd = process[gc(0x1f4)](),
                env: env = {},
                timeout: timeout = a0aG['Rtimeout']
            } = b;
        return new Promise(d => {
            const gd = gc, f = Date[gd(0xec9)](), g = c['DdKAS'](a0r, a, {
                    'cwd': cwd,
                    'env': {
                        ...process.env,
                        ...env
                    },
                    'timeout': timeout * 0x3e8,
                    'maxBuffer': c['UBMpW'](c['UBMpW'](0xa, 0x400), 0x400)
                }, (h, i, j) => {
                    const ge = gd, k = c[ge(0x3f2)](Date[ge(0xec9)](), f), l = h && h[ge(0x532)] && h[ge(0xb02)];
                    let m = c[ge(0xfaa)](i, '');
                    if (j)
                        m += j;
                    let n = 0x0;
                    if (h) {
                        if (l)
                            n = 0x7c;
                        else
                            c['FKzGF'](typeof h[ge(0xeec)], c[ge(0x44c)]) ? n = h[ge(0xeec)] : n = -0x1;
                    }
                    c[ge(0x406)](d, {
                        'result': m,
                        'exitcode': n,
                        'timeout': l,
                        'cmd': a
                    });
                });
        });
    }
}
function a0aT(a) {
    const gf = a0db, b = {
            'bvUXr': gf(0x2f0),
            'xZBzY': function (c, d) {
                return c !== d;
            },
            'mmxud': 'ENOTDIR',
            'vRhcj': function (c, d) {
                return c === d;
            }
        };
    try {
        const c = a0l[gf(0x4e1)][gf(0x411)](a0o['resolve'](a0aG[gf(0xdd9)])), d = a0o['resolve'](a);
        let f = d;
        while (!![]) {
            try {
                a0l[gf(0xbb7)](f);
                break;
            } catch (j) {
                if (j[gf(0xeec)] !== b['bvUXr'] && b[gf(0x268)](j[gf(0xeec)], b[gf(0x4a2)]))
                    throw j;
                const k = a0o[gf(0x383)](f);
                if (b[gf(0xc9c)](k, f))
                    return ![];
                f = k;
            }
        }
        const g = a0l[gf(0x4e1)]['native'](f), h = a0o[gf(0x56f)](c, g);
        if (h[gf(0x95c)]('..') || a0o[gf(0x708)](h))
            return ![];
        const i = a0o[gf(0x56f)](f, d);
        if (i && (i[gf(0x95c)]('..') || a0o['isAbsolute'](i)))
            return ![];
        return !![];
    } catch (l) {
        return ![];
    }
}
class a0aU {
    static [a0db(0xbd9)] = 0x4e20;
    static [a0db(0xb48)] = 0x200 * 0x400 * 0x400;
    static [a0db(0x2c1)] = 0x1f4;
    static [a0db(0x1ba)] = null;
    static [a0db(0xb4f)](a) {
        const gg = a0db, b = {
                'FdJjH': function (g, h) {
                    return g < h;
                },
                'fBmXZ': function (g, h) {
                    return g < h;
                },
                'KEfZO': function (g, h) {
                    return g ^ h;
                },
                'xbAsn': function (g, h) {
                    return g >>> h;
                },
                'vzzWl': function (g, h) {
                    return g >>> h;
                },
                'VozPs': function (g, h) {
                    return g & h;
                },
                'jsQxW': function (g, h) {
                    return g ^ h;
                },
                'LCFHO': function (g, h) {
                    return g >>> h;
                }
            };
        if (!a0aU[gg(0x1ba)]) {
            const g = new Int32Array(0x100);
            for (let h = 0x0; b[gg(0xcb1)](h, 0x100); h++) {
                let j = h;
                for (let l = 0x0; b[gg(0x7fa)](l, 0x8); l++)
                    j = j & 0x1 ? b[gg(0x416)](0xedb88320, b[gg(0x5bc)](j, 0x1)) : b[gg(0x81d)](j, 0x1);
                g[h] = j;
            }
            a0aU[gg(0x1ba)] = g;
        }
        const d = a0aU[gg(0x1ba)];
        let f = -0x1;
        for (let m = 0x0; m < a[gg(0xe0a)]; m++)
            f = f >>> 0x8 ^ d[b[gg(0xdf2)](b['jsQxW'](f, a[m]), 0xff)];
        return b[gg(0x640)](f ^ -0x1, 0x0);
    }
    static [a0db(0x7d8)](a) {
        const gh = a0db, b = {
                'mHXEw': function (g, h) {
                    return g & h;
                },
                'GMlSN': function (g, h) {
                    return g | h;
                },
                'yYlYK': function (g, h) {
                    return g << h;
                },
                'fbnEt': function (g, h) {
                    return g >> h;
                },
                'TEIlR': function (g, h) {
                    return g | h;
                },
                'quwZJ': function (g, h) {
                    return g - h;
                },
                'gfwcd': function (g, h) {
                    return g << h;
                },
                'SOrsc': function (g, h) {
                    return g + h;
                }
            }, c = b['mHXEw'](b['GMlSN'](b[gh(0x136)](b[gh(0xaca)](a[gh(0xd3c)](), 0xb), a[gh(0x5b0)]() << 0x5), b[gh(0x3a6)](a['getSeconds'](), 0x1)), 0xffff), f = b[gh(0x855)](b[gh(0x136)](b[gh(0x7cc)](b[gh(0x3ed)](a[gh(0x3c2)](), 0x7bc) << 0x9, b[gh(0x83d)](b['SOrsc'](a[gh(0x8e4)](), 0x1), 0x5)), a[gh(0x809)]()), 0xffff);
        return {
            'time': c,
            'date': f
        };
    }
    static [a0db(0x225)](a) {
        const gi = a0db, b = {
                'zXpUS': function (i, j) {
                    return i < j;
                },
                'VMKVw': function (i, j) {
                    return i >= j;
                },
                'AlYzQ': 'utf8',
                'fUDhB': function (i, j) {
                    return i > j;
                },
                'vgvRQ': function (i, j) {
                    return i(j);
                },
                'wENXo': function (i, j) {
                    return i(j);
                },
                'PhUnp': function (i, j) {
                    return i(j);
                },
                'iZOLT': function (i, j) {
                    return i + j;
                }
            }, c = a0l[gi(0x161)](a, 'w'), d = [];
        let f = 0x0, g = 0x0;
        const h = i => {
            const gj = gi;
            let j = 0x0;
            while (b[gj(0xdfd)](j, i[gj(0xe0a)]))
                j += a0l['writeSync'](c, i, j, i[gj(0xe0a)] - j);
        };
        return {
            'add'(i, j, k, l = ![]) {
                const gk = gi;
                if (b[gk(0x1df)](g, a0aU[gk(0xbd9)]))
                    return ![];
                const m = Buffer[gk(0x888)](i, b[gk(0xcdd)]);
                j = j || Buffer[gk(0xfc1)](0x0);
                const n = l ? 0x0 : a0aU['_crc32'](j);
                let o = 0x0, p = j;
                if (!l && b[gk(0xb01)](j['length'], 0x0)) {
                    const u = a0n[gk(0x103d)](j, { 'level': 0x6 });
                    b['zXpUS'](u[gk(0xe0a)], j[gk(0xe0a)]) && (o = 0x8, p = u);
                }
                const {
                        time: q,
                        date: r
                    } = a0aU[gk(0x7d8)](k || new Date()), s = Buffer[gk(0xfc1)](0x1e);
                s['writeUInt32LE'](0x4034b50, 0x0), s[gk(0xe54)](0x14, 0x4), s[gk(0xe54)](0x800, 0x6), s['writeUInt16LE'](o, 0x8), s[gk(0xe54)](q, 0xa), s[gk(0xe54)](r, 0xc), s[gk(0x504)](n, 0xe), s[gk(0x504)](p[gk(0xe0a)], 0x12), s[gk(0x504)](j['length'], 0x16), s['writeUInt16LE'](m[gk(0xe0a)], 0x1a), s[gk(0xe54)](0x0, 0x1c), b[gk(0x1fc)](h, s), b[gk(0x856)](h, m), b[gk(0xf4e)](h, p);
                const t = Buffer[gk(0xfc1)](0x2e);
                return t[gk(0x504)](0x2014b50, 0x0), t[gk(0xe54)](0x14, 0x4), t[gk(0xe54)](0x14, 0x6), t[gk(0xe54)](0x800, 0x8), t[gk(0xe54)](o, 0xa), t['writeUInt16LE'](q, 0xc), t['writeUInt16LE'](r, 0xe), t[gk(0x504)](n, 0x10), t['writeUInt32LE'](p[gk(0xe0a)], 0x14), t[gk(0x504)](j[gk(0xe0a)], 0x18), t[gk(0xe54)](m[gk(0xe0a)], 0x1c), t['writeUInt16LE'](0x0, 0x1e), t[gk(0xe54)](0x0, 0x20), t[gk(0xe54)](0x0, 0x22), t[gk(0xe54)](0x0, 0x24), t[gk(0x504)](l ? 0x10 : 0x0, 0x26), t['writeUInt32LE'](f, 0x2a), d[gk(0xe1c)](t, m), f += b[gk(0xe6d)](b[gk(0xe6d)](0x1e, m[gk(0xe0a)]), p['length']), g++, !![];
            },
            'close'() {
                const gl = gi;
                let i;
                try {
                    const j = Buffer['concat'](d), k = Buffer[gl(0xfc1)](0x16);
                    k[gl(0x504)](0x6054b50, 0x0), k[gl(0xe54)](0x0, 0x4), k[gl(0xe54)](0x0, 0x6), k['writeUInt16LE'](g, 0x8), k[gl(0xe54)](g, 0xa), k[gl(0x504)](j[gl(0xe0a)], 0xc), k[gl(0x504)](f, 0x10), k[gl(0xe54)](0x0, 0x14), h(j), b[gl(0x856)](h, k);
                } catch (l) {
                    i = l;
                }
                try {
                    a0l[gl(0xc8f)](c);
                } catch (m) {
                    if (!i)
                        throw m;
                }
                if (i)
                    throw i;
                return g;
            }
        };
    }
    static [a0db(0xc5f)](a) {
        const gm = a0db, b = {
                'dFNmk': function (n, o) {
                    return n - o;
                },
                'GDiBn': function (n, o) {
                    return n - o;
                },
                'FsLTt': function (n, o) {
                    return n === o;
                },
                'MmoGn': function (n, o) {
                    return n < o;
                },
                'poQiI': gm(0xa6b),
                'BSnJJ': function (n, o) {
                    return n + o;
                },
                'Yohur': function (n, o) {
                    return n + o;
                },
                'txcwt': function (n, o) {
                    return n + o;
                },
                'dIFpe': function (n, o) {
                    return n < o;
                },
                'JBmaF': function (n, o) {
                    return n <= o;
                },
                'FPZAZ': function (n, o) {
                    return n !== o;
                },
                'IKssh': function (n, o) {
                    return n + o;
                },
                'nouZX': function (n, o) {
                    return n + o;
                },
                'Mplrr': function (n, o) {
                    return n + o;
                },
                'Mzfqo': function (n, o) {
                    return n + o;
                },
                'eHbXa': function (n, o) {
                    return n + o;
                },
                'zjCpH': function (n, o) {
                    return n + o;
                },
                'vsyyB': 'utf8',
                'VxRaf': function (n, o) {
                    return n + o;
                },
                'OaCib': function (n, o) {
                    return n + o;
                },
                'xVHRw': function (n, o) {
                    return n !== o;
                },
                'BLIRF': function (n, o) {
                    return n & o;
                },
                'VUzHj': function (n, o) {
                    return n & o;
                },
                'nInuf': function (n, o) {
                    return n === o;
                },
                'AxwDp': function (n, o) {
                    return n <= o;
                },
                'NESxy': function (n, o) {
                    return n + o;
                },
                'zxQqG': function (n, o) {
                    return n + o;
                },
                'dApua': function (n, o) {
                    return n + o;
                }
            }, c = a0l[gm(0x6c1)](a);
        let d = -0x1;
        const f = Math[gm(0x430)](0x0, b[gm(0x6c8)](c[gm(0xe0a)], 0xffff + 0x16));
        for (let n = b[gm(0x217)](c['length'], 0x16); n >= f; n--) {
            if (b['FsLTt'](c[gm(0xf26)](n), 0x6054b50)) {
                d = n;
                break;
            }
        }
        if (b[gm(0xb2a)](d, 0x0))
            throw new Error(b[gm(0x5eb)]);
        const g = c[gm(0xab4)](b[gm(0xd2d)](d, 0xa)), h = c[gm(0xf26)](b[gm(0x3cf)](d, 0xc)), j = c[gm(0xf26)](b['txcwt'](d, 0x10)), k = [];
        let l = j;
        const m = b[gm(0xd2d)](j, h);
        for (let o = 0x0; b['dIFpe'](o, g) && b[gm(0xaa1)](b[gm(0xd2d)](l, 0x2e), m); o++) {
            if (b[gm(0x1f3)](c[gm(0xf26)](l), 0x2014b50))
                break;
            const q = c[gm(0xab4)](b[gm(0x46f)](l, 0x8)), r = c[gm(0xab4)](b['Yohur'](l, 0xa)), s = c[gm(0xf26)](b['nouZX'](l, 0x10)), t = c[gm(0xf26)](b[gm(0x46f)](l, 0x14)), u = c[gm(0xf26)](b['Mplrr'](l, 0x18)), v = c[gm(0xab4)](b['IKssh'](l, 0x1c)), w = c['readUInt16LE'](b['BSnJJ'](l, 0x1e)), x = c['readUInt16LE'](b[gm(0xd81)](l, 0x20)), y = c[gm(0xf26)](b[gm(0xef7)](l, 0x26)), z = c[gm(0xf26)](l + 0x2a), A = c[gm(0x6bb)](b['eHbXa'](l, 0x2e), b[gm(0xebf)](l, 0x2e) + v)[gm(0x5de)](b['vsyyB']);
            l += b[gm(0xd2d)](b[gm(0xd29)](b['OaCib'](0x2e, v), w), x);
            const B = {
                'name': A,
                'isDir': A[gm(0xe04)]('/') || b[gm(0x38b)](b[gm(0xc70)](y, 0x10), 0x0),
                'method': r,
                'crc': s,
                'size': u,
                'compressedSize': t,
                'encrypted': b[gm(0x72f)](q, 0x1) !== 0x0,
                'zip64': b['FsLTt'](t, 0xffffffff) || b['FsLTt'](u, 0xffffffff) || b['nInuf'](z, 0xffffffff),
                'data': null
            };
            if (!B[gm(0xfa1)] && !B[gm(0xf6a)] && !B[gm(0x991)]) {
                if (b['AxwDp'](b['NESxy'](z, 0x1e), c[gm(0xe0a)]) && c[gm(0xf26)](z) === 0x4034b50) {
                    const C = c[gm(0xab4)](b[gm(0xd81)](z, 0x1a)), D = c[gm(0xab4)](z + 0x1c), E = b[gm(0x73c)](b[gm(0xbca)](b[gm(0xebf)](z, 0x1e), C), D);
                    b[gm(0xaa1)](b[gm(0x19c)](E, t), c[gm(0xe0a)]) && (B[gm(0x9da)] = c[gm(0x6bb)](E, E + t));
                }
            }
            k[gm(0xe1c)](B);
        }
        return k;
    }
    static ['inflate'](a) {
        const gn = a0db, b = {
                'ExlvH': function (c, d) {
                    return c === d;
                },
                'xAmMo': function (c, d) {
                    return c === d;
                },
                'OvQZs': function (c, d) {
                    return c + d;
                }
            };
        if (b[gn(0x7a8)](a[gn(0x694)], 0x0))
            return a[gn(0x9da)];
        if (b[gn(0xb7d)](a['method'], 0x8))
            return a0n['inflateRawSync'](a[gn(0x9da)], { 'maxOutputLength': b[gn(0xae4)](a0aU['ZIP_MAX_TOTAL_BYTES'], 0x1) });
        throw new Error(gn(0x65e)['concat'](a[gn(0x694)]));
    }
}
function a0aV(a) {
    const go = a0db, b = {
            'IMLFg': go(0xd35),
            'Ghcex': go(0x1064),
            'mNQvo': go(0x163),
            'UvTMx': go(0xb4d),
            'EzqVW': go(0xf81),
            'ufysn': go(0x2f0),
            'WEUsl': 'ENOSPC',
            'bicdz': go(0x69d),
            'skTqS': go(0x1047)
        };
    switch (a && a['code']) {
    case b['IMLFg']:
        return go(0x90a);
    case b[go(0x119)]:
    case 'EPERM':
        return go(0x129);
    case b[go(0xb42)]:
        return 'not_a_directory';
    case b[go(0x7d6)]:
        return b[go(0xefa)];
    case b[go(0x409)]:
        return 'not_found';
    case b[go(0x938)]:
        return b[go(0x4ae)];
    default:
        return b[go(0x4a1)];
    }
}
class a0aW extends Error {
    constructor(a, b = 0x1f4, c) {
        const gp = a0db, d = {
                'AYDSl': function (f, g) {
                    return f(g);
                }
            };
        super(a, c ? { 'cause': c } : undefined), this[gp(0x66c)] = b, this[gp(0xa2f)] = d['AYDSl'](a0aV, c || this);
    }
}
class a0aX {
    static [a0db(0xb52)](a) {
        const gq = a0db, b = {
                'ETFNM': function (k, l) {
                    return k - l;
                },
                'CZkAr': gq(0x12b),
                'ugWTp': function (k, l) {
                    return k === l;
                },
                'FBAXj': 'error',
                'YahsU': function (k, l) {
                    return k > l;
                }
            }, c = Array[gq(0xb36)](a) ? a : [], d = c[gq(0xe0a)], f = c[gq(0xe55)](k => k && k[gq(0x66c)] === 'ok')[gq(0xe0a)], g = b[gq(0x2d0)](d, f);
        let h = 'ok', i = '';
        if (d === 0x0)
            h = gq(0x746), i = b[gq(0xed1)];
        else {
            if (b[gq(0xbf8)](f, 0x0))
                h = b[gq(0x698)], i = 'All\x20'[gq(0xba3)](d, '\x20operations\x20failed');
            else
                b[gq(0x99c)](g, 0x0) && (h = gq(0x80a), i = ''[gq(0xba3)](g, '\x20of\x20')['concat'](d, gq(0x118)));
        }
        const j = {
            'status': h,
            'total': d,
            'success': f,
            'results': c
        };
        if (i)
            j['message'] = i;
        return j;
    }
    static [a0db(0x7ae)](a, b) {
        const gr = a0db, c = {
                'yCQJw': function (j, k) {
                    return j == k;
                },
                'FfuPG': function (j, k) {
                    return j == k;
                },
                'jutYI': function (j, k) {
                    return j(k);
                },
                'TVDhe': 'utf8',
                'qjRaD': function (j, k) {
                    return j(k);
                },
                'GADyn': function (j, k) {
                    return j === k;
                },
                'RCkZR': function (j, k) {
                    return j + k;
                },
                'GwDJx': function (j, k) {
                    return j !== k;
                },
                'uYIRK': function (j, k) {
                    return j <= k;
                }
            };
        if (c[gr(0xdf3)](a, null) || c[gr(0x315)](b, null))
            return undefined;
        const d = a0o[gr(0xde3)]['normalize'](c[gr(0x2b4)](String, a));
        if (!a0o[gr(0xde3)]['isAbsolute'](d))
            return undefined;
        const f = Buffer[gr(0x85a)](b) ? b['toString'](c['TVDhe']) : c['qjRaD'](String, b), g = {
                '040': '\x20',
                '011': '\x09',
                '012': '\x0a',
                '134': '\x5c'
            };
        let h = -0x1, i;
        for (const j of f[gr(0xf4b)](/\r?\n/)) {
            const k = j[gr(0x290)]()[gr(0xf4b)](/\s+/);
            if (k['length'] < 0x6 || !k[0x4])
                continue;
            const l = k[0x4][gr(0xade)](/\\(040|011|012|134)/g, (o, p) => g[p]), m = a0o[gr(0xde3)][gr(0xb86)](l);
            if (!a0o[gr(0xde3)][gr(0x708)](m))
                continue;
            const n = c[gr(0x5d9)](m, '/') ? '/' : c['RCkZR'](m[gr(0xade)](/\/+$/, ''), '/');
            if (c[gr(0xadf)](d, m) && !d[gr(0x95c)](n))
                continue;
            if (c[gr(0xeed)](m[gr(0xe0a)], h))
                continue;
            i = k[0x5][gr(0xf4b)](',')['includes']('ro'), h = m[gr(0xe0a)];
        }
        return i;
    }
    static async ['listFiles'](a, b = ![]) {
        const gs = a0db, c = {
                'vffjU': 'directory',
                'nofDH': gs(0xf86),
                'SYvvL': function (h, i) {
                    return h(i);
                },
                'tjXXI': gs(0xff),
                'vxClV': gs(0xc60),
                'EutTw': function (h, i) {
                    return h(i);
                }
            }, d = a0o[gs(0x534)](a0aG[gs(0xdd9)], a || '.');
        if (!c['SYvvL'](a0aT, d))
            throw new Error(c[gs(0xac4)]);
        if (!a0l['existsSync'](d))
            throw new Error(c[gs(0xd84)]);
        const f = [], g = h => {
                const gt = gs, i = a0l[gt(0x1f8)](h);
                for (const j of i) {
                    const k = a0o[gt(0xbb2)](h, j), l = a0l[gt(0x5dd)](k), m = new a0Z();
                    m['name'] = j, m[gt(0xe9e)] = a0o[gt(0x56f)](a0aG[gt(0xdd9)], k), m[gt(0xd14)] = l[gt(0x9d5)]() ? c[gt(0xb4e)] : c[gt(0xee7)], m[gt(0x428)] = l[gt(0x428)], m['mtime'] = l[gt(0x45d)][gt(0xe08)](), m[gt(0xaba)] = this['_formatMode'](l['mode'], l[gt(0x9d5)]()), m['mode_octal'] = '0o'[gt(0xba3)]((l['mode'] & 0x1ff)[gt(0x5de)](0x8)), m[gt(0x87d)] = ''[gt(0xba3)](l[gt(0xe3a)], ':')[gt(0xba3)](l['gid']), f[gt(0xe1c)](m), b && l[gt(0x9d5)]() && c[gt(0xba6)](g, k);
                }
            };
        return c['EutTw'](g, d), f;
    }
    static async ['getFilePermissions'](a) {
        const gu = a0db, b = {
                'aCHZL': 'linux',
                'yMrJu': gu(0x3fc),
                'mUMDI': function (f, g) {
                    return f(g);
                },
                'kPsPH': gu(0x508),
                'hkChM': function (f, g) {
                    return f !== g;
                }
            }, c = [];
        let d = null;
        if (process['platform'] === b[gu(0x4ee)])
            try {
                d = a0l[gu(0x6c1)](gu(0x798), b[gu(0x7a5)]);
            } catch (f) {
            }
        for (const g of a) {
            const h = a0o[gu(0x534)](a0aG['FILE_ROOT'], g);
            if (!b[gu(0x7d2)](a0aT, h))
                continue;
            try {
                const i = a0l[gu(0x5dd)](h), j = this[gu(0x4d7)](h, a0l[gu(0x3ba)][gu(0x1d9)]), k = this[gu(0x4d7)](h, a0l[gu(0x3ba)][gu(0xa76)]), l = this[gu(0x4d7)](h, a0l[gu(0x3ba)][gu(0x14a)]), m = new a0a0();
                m[gu(0xe9e)] = a0o[gu(0x56f)](a0aG[gu(0xdd9)], h), m[gu(0x401)] = a0o[gu(0x32f)](h), m['mode'] = this[gu(0x61c)](i[gu(0xaba)], i[gu(0x9d5)]()), m[gu(0xe41)] = '0o'[gu(0xba3)]((i[gu(0xaba)] & 0x1ff)[gu(0x5de)](0x8)), m[gu(0xd14)] = i[gu(0x9d5)]() ? b[gu(0x339)] : 'file', m[gu(0x40f)] = j, m[gu(0x5b5)] = k, m[gu(0x875)] = l;
                if (d !== null) {
                    let n;
                    try {
                        n = a0l[gu(0x4e1)]['native'](h);
                    } catch (o) {
                    }
                    if (n) {
                        const p = this[gu(0x7ae)](n, d);
                        if (b[gu(0x769)](p, undefined))
                            m[gu(0x8a2)] = p;
                    }
                }
                c['push'](m);
            } catch (q) {
            }
        }
        return c;
    }
    static [a0db(0x4d7)](a, b) {
        const gv = a0db;
        try {
            return a0l[gv(0xcc4)](a, b), !![];
        } catch {
            return ![];
        }
    }
    static [a0db(0xb1c)](a) {
        const gw = a0db, b = {
                'TUYpn': function (c, d) {
                    return c === d;
                },
                'vrSeN': gw(0xdc1),
                'OcDpT': function (c, d) {
                    return c === d;
                }
            };
        if (b['TUYpn'](typeof a, b[gw(0x1ed)]))
            return a;
        if (b[gw(0xfa0)](typeof a, 'string')) {
            const c = a['trim']();
            if (/^[0-7]{3,4}$/['test'](c))
                return parseInt(c, 0x8);
        }
        throw new Error('Unsupported\x20permission\x20format,\x20only\x20octal\x20strings\x20are\x20supported');
    }
    static [a0db(0x61c)](a, b) {
        const gx = a0db, c = {
                'wwhnO': function (i, j) {
                    return i & j;
                },
                'JhBUa': function (i, j, k) {
                    return i(j, k);
                }
            }, d = b ? 'd' : '-', f = [
                'r',
                'w',
                'x'
            ], g = c['wwhnO'](a, 0x1ff)[gx(0x5de)](0x8)[gx(0x320)](0x3, '0');
        let h = d;
        for (const i of g) {
            const j = c[gx(0x93c)](parseInt, i, 0xa);
            h += f[gx(0x1031)]((k, l) => j & 0x4 >> l ? k : '-')['join']('');
        }
        return h;
    }
    static async [a0db(0x549)](a, b = ![]) {
        const gy = a0db, c = {
                'stOVM': function (g, h) {
                    return g(h);
                },
                'TJLkF': gy(0x73b),
                'BinfR': function (g, h) {
                    return g(h);
                },
                'WcUGY': function (g, h) {
                    return g(h);
                },
                'pLauV': gy(0x746)
            }, d = [];
        for (const [g, h] of Object[gy(0xccf)](a)) {
            const i = a0o[gy(0x534)](a0aG['FILE_ROOT'], g);
            if (!c['stOVM'](a0aT, i)) {
                d['push']({
                    'path': g,
                    'requested': String(h),
                    'applied': '',
                    'mode_octal': '',
                    'status': c['TJLkF']
                });
                continue;
            }
            try {
                const j = this[gy(0xb1c)](h), k = m => {
                        const gz = gy;
                        a0l[gz(0xe85)](m, j);
                    };
                if (b && a0l[gy(0x3f8)](i) && a0l[gy(0x5dd)](i)[gy(0x9d5)]()) {
                    const m = n => {
                        const gA = gy;
                        c[gA(0x53e)](k, n);
                        const o = a0l[gA(0x1f8)](n);
                        for (const p of o) {
                            const q = a0o[gA(0xbb2)](n, p);
                            a0l['statSync'](q)['isDirectory']() ? c[gA(0x53e)](m, q) : c[gA(0x53e)](k, q);
                        }
                    };
                    c['stOVM'](m, i);
                } else
                    k(i);
                const l = j[gy(0x5de)](0x8);
                d['push']({
                    'path': g,
                    'requested': c[gy(0xcfc)](String, h),
                    'applied': l,
                    'mode_octal': '0o'[gy(0xba3)](l),
                    'status': 'ok'
                });
            } catch (n) {
                d[gy(0xe1c)]({
                    'path': g,
                    'requested': c['WcUGY'](String, h),
                    'applied': '',
                    'mode_octal': '',
                    'status': c['pLauV'],
                    'message': n[gy(0xbcf)]
                });
            }
        }
        const f = d[gy(0xe55)](o => o[gy(0x66c)] === 'ok')[gy(0xe0a)];
        return {
            'status': 'ok',
            'total': d[gy(0xe0a)],
            'success': f,
            'results': d
        };
    }
    static async [a0db(0xa9a)](a) {
        const gB = a0db, b = {
                'QCpWS': function (h, i) {
                    return h(i);
                },
                'cDbrL': gB(0xff),
                'rNstu': function (h, i) {
                    return h > i;
                },
                'KPoRv': function (h, i) {
                    return h * i;
                },
                'bzFsa': 'base64'
            }, c = a0o['resolve'](a0aG[gB(0xdd9)], a);
        if (!b[gB(0xe01)](a0aT, c))
            throw new Error(b[gB(0x15c)]);
        const d = a0l[gB(0x5dd)](c);
        if (b[gB(0x31f)](d[gB(0x428)], b[gB(0x354)](0x400, 0x400)))
            throw new Error(gB(0xa18));
        const f = a0l['readFileSync'](c), g = this['_isBinary'](f);
        return {
            'status': 'ok',
            'path': a0o[gB(0x56f)](a0aG['FILE_ROOT'], c),
            'content': g ? a0w[gB(0x51b)](f) : f[gB(0x5de)](gB(0x3fc)),
            'encoding': g ? b[gB(0xecb)] : gB(0x582),
            'is_binary': g,
            'size': d[gB(0x428)]
        };
    }
    static [a0db(0x230)](a) {
        const gC = a0db, b = {
                'XFAng': function (c, d) {
                    return c === d;
                },
                'iisDN': function (c, d) {
                    return c < d;
                }
            };
        if (!a || b[gC(0xd04)](a[gC(0xe0a)], 0x0))
            return ![];
        for (let c = 0x0; b[gC(0xcf7)](c, Math[gC(0x8f3)](a['length'], 0x200)); c++) {
            if (b[gC(0xd04)](a[c], 0x0))
                return !![];
        }
        return ![];
    }
    static async ['uploadFile'](a, b, c, d = null, f = null) {
        const gD = a0db, g = {
                'Gvgzb': function (l, m) {
                    return l(m);
                },
                'WxydH': gD(0xff),
                'yVAtI': function (l, m) {
                    return l > m;
                },
                'ZlJWd': gD(0xa18),
                'ALkTY': function (l, m) {
                    return l !== m;
                },
                'AKLlu': function (l, m) {
                    return l !== m;
                },
                'czhHQ': gD(0x4b3),
                'Vizrd': gD(0xb70),
                'AxbHA': function (l, m) {
                    return l === m;
                },
                'btoKN': function (l, m) {
                    return l < m;
                }
            }, h = a0o[gD(0x534)](a0aG[gD(0xdd9)], a);
        let j = h;
        b && (j = a0o[gD(0xbb2)](h, b));
        if (!g[gD(0x722)](a0aT, j))
            throw new Error(g[gD(0xa79)]);
        !a0l[gD(0x3f8)](a0o[gD(0x383)](j)) && a0l[gD(0x699)](a0o[gD(0x383)](j), { 'recursive': !![] });
        const k = a0w[gD(0x7aa)](c);
        if (g['yVAtI'](k[gD(0xe0a)], a0aG['MAX_UPLOAD_SIZE']))
            throw new Error(g[gD(0x303)]);
        if (g['ALkTY'](d, null) && g[gD(0xe39)](f, null)) {
            const l = g[gD(0x722)](Number, d), m = g[gD(0x722)](Number, f);
            if (Number[gD(0xddf)](l) || Number[gD(0xddf)](m))
                throw new Error(g['czhHQ']);
            const n = a0o[gD(0xbb2)](a0o[gD(0x383)](j), g[gD(0x89c)], a0o[gD(0x32f)](j));
            !a0l[gD(0x3f8)](n) && a0l[gD(0x699)](n, { 'recursive': !![] });
            const o = a0o[gD(0xbb2)](n, gD(0x351)[gD(0xba3)](l));
            a0l[gD(0x1d2)](o, k);
            const p = a0l[gD(0x1f8)](n)[gD(0xe55)](s => s['startsWith'](gD(0x351))), q = p[gD(0xe0a)], r = g[gD(0x24a)](q, m);
            if (r) {
                const s = [];
                for (let u = 0x0; g[gD(0x16c)](u, m); u++) {
                    const v = a0o['join'](n, gD(0x351)['concat'](u));
                    if (!a0l[gD(0x3f8)](v))
                        throw new Error(gD(0xf5c)['concat'](u));
                    s[gD(0xe1c)](a0l[gD(0x6c1)](v));
                }
                a0l[gD(0x1d2)](j, Buffer[gD(0xba3)](s));
                const t = a0o[gD(0x383)](n);
                a0l['rmSync'](n, {
                    'recursive': !![],
                    'force': !![]
                });
                try {
                    a0l[gD(0x52b)](t);
                } catch (w) {
                }
            }
            return {
                'status': 'ok',
                'path': a0o[gD(0x56f)](a0aG[gD(0xdd9)], j),
                'received': q,
                'total': m,
                'chunked': !![]
            };
        }
        return a0l[gD(0x1d2)](j, k), {
            'status': 'ok',
            'path': a0o[gD(0x56f)](a0aG['FILE_ROOT'], j),
            'received': k[gD(0xe0a)],
            'total': k[gD(0xe0a)],
            'chunked': ![]
        };
    }
    static async ['uploadFileRaw'](a, b, c, d = null, f = null) {
        const gE = a0db, g = {
                'OrtNm': function (k, l) {
                    return k || l;
                },
                'LtMcV': function (k, l) {
                    return k(l);
                },
                'PQLeY': gE(0xff),
                'ZEjMw': function (k, l) {
                    return k > l;
                },
                'jIlPX': gE(0xa18),
                'buuRO': function (k, l) {
                    return k !== l;
                },
                'MjrLX': function (k, l) {
                    return k !== l;
                },
                'ScWVQ': function (k, l) {
                    return k(l);
                },
                'qpran': function (k, l) {
                    return k(l);
                },
                'PtXNL': gE(0x4b3),
                'SQYNV': gE(0xb70),
                'jFaVq': function (k, l) {
                    return k === l;
                },
                'XEnyi': gE(0x65a),
                'Igoth': gE(0x2e0)
            }, h = a0o['resolve'](a0aG[gE(0xdd9)], g['OrtNm'](a, '.'));
        let j = h;
        b && (j = a0o[gE(0xbb2)](h, b));
        if (!g[gE(0xaa6)](a0aT, j))
            throw new Error(g[gE(0x23e)]);
        !a0l[gE(0x3f8)](a0o[gE(0x383)](j)) && a0l[gE(0x699)](a0o['dirname'](j), { 'recursive': !![] });
        if (g[gE(0x761)](c[gE(0xe0a)], a0aG[gE(0xd75)]))
            throw new Error(g[gE(0xb25)]);
        if (g['buuRO'](d, null) && g[gE(0x495)](f, null)) {
            const k = g[gE(0x703)](Number, d), l = g[gE(0x7d1)](Number, f);
            if (Number[gE(0xddf)](k) || Number[gE(0xddf)](l))
                throw new Error(g[gE(0xdee)]);
            const m = a0o[gE(0xbb2)](a0o[gE(0x383)](j), g[gE(0xb92)], a0o[gE(0x32f)](j));
            !a0l[gE(0x3f8)](m) && a0l['mkdirSync'](m, { 'recursive': !![] });
            const n = a0o[gE(0xbb2)](m, gE(0x351)[gE(0xba3)](k));
            a0l[gE(0x1d2)](n, c);
            const o = a0l[gE(0x1f8)](m)[gE(0xe55)](r => r['startsWith']('chunk_')), p = o[gE(0xe0a)], q = g['jFaVq'](p, l);
            if (q) {
                const r = [];
                for (let t = 0x0; t < l; t++) {
                    const u = a0o[gE(0xbb2)](m, gE(0x351)[gE(0xba3)](t));
                    if (!a0l[gE(0x3f8)](u))
                        throw new Error(gE(0xf5c)[gE(0xba3)](t));
                    r[gE(0xe1c)](a0l[gE(0x6c1)](u));
                }
                a0l['writeFileSync'](j, Buffer[gE(0xba3)](r));
                const s = a0o['dirname'](m);
                a0l[gE(0xdfb)](m, {
                    'recursive': !![],
                    'force': !![]
                });
                try {
                    a0l[gE(0x52b)](s);
                } catch (v) {
                }
                return {
                    'status': 'ok',
                    'path': a0o['relative'](a0aG[gE(0xdd9)], j),
                    'chunk_id': k,
                    'completed': !![],
                    'message': g['XEnyi']
                };
            }
            return {
                'status': 'ok',
                'path': a0o['relative'](a0aG[gE(0xdd9)], j),
                'chunk_id': k,
                'completed': ![],
                'message': gE(0x332)[gE(0xba3)](k, gE(0xf5f))
            };
        }
        return a0l[gE(0x1d2)](j, c), {
            'status': 'ok',
            'path': a0o[gE(0x56f)](a0aG['FILE_ROOT'], j),
            'chunk_id': 0x0,
            'completed': !![],
            'message': g[gE(0x3ae)]
        };
    }
    static async [a0db(0xa15)](a) {
        const gF = a0db, b = {
                'JLATL': function (g, h) {
                    return g(h);
                },
                'jzVsI': gF(0x6aa)
            }, c = a0o[gF(0x534)](a0aG[gF(0xdd9)], a);
        if (!b[gF(0xd83)](a0aT, c))
            throw new Error(gF(0xff));
        if (!a0l[gF(0x3f8)](c))
            throw new Error(b[gF(0xdd5)]);
        const d = a0l[gF(0x5dd)](c), f = await a0l[gF(0xe4e)][gF(0xa9a)](c);
        return {
            'path': a0o[gF(0x56f)](a0aG['FILE_ROOT'], c),
            'content': f,
            'size': d[gF(0x428)]
        };
    }
    static async ['deleteFiles'](a) {
        const gG = a0db, b = {
                'yJkXR': function (d, f) {
                    return d(f);
                },
                'oobUL': gG(0x73b),
                'hEwlw': gG(0x687),
                'Okdep': 'not_found',
                'QGccF': gG(0x746)
            }, c = [];
        for (const d of a) {
            const f = a0o[gG(0x534)](a0aG['FILE_ROOT'], d);
            if (!b[gG(0x21a)](a0aT, f)) {
                c[gG(0xe1c)]({
                    'path': d,
                    'status': b['oobUL']
                });
                continue;
            }
            try {
                if (a0l[gG(0x3f8)](f)) {
                    const g = a0l[gG(0x5dd)](f);
                    g[gG(0x9d5)]() ? a0l['rmSync'](f, {
                        'recursive': !![],
                        'force': !![]
                    }) : a0l[gG(0x264)](f), c[gG(0xe1c)]({
                        'path': d,
                        'status': b[gG(0xf20)]
                    });
                } else
                    c[gG(0xe1c)]({
                        'path': d,
                        'status': b[gG(0x37e)]
                    });
            } catch (h) {
                c['push']({
                    'path': d,
                    'status': b[gG(0x46a)],
                    'message': h['message']
                });
            }
        }
        return c;
    }
    static async [a0db(0x12d)](a) {
        const gH = a0db, b = {
                'wvsJO': function (d, f) {
                    return d(f);
                },
                'glJev': gH(0x81b),
                'VIKEO': 'path\x20outside\x20file\x20root',
                'NINFR': function (d, f) {
                    return d === f;
                },
                'vTdMX': gH(0x99b),
                'XwrBP': gH(0x2f0),
                'XRDSh': 'skipped',
                'Pekxg': gH(0x97a),
                'RUstG': gH(0x689)
            }, c = [];
        for (const [d, f] of Object['entries'](a || {})) {
            const g = a0o[gH(0x534)](a0aG[gH(0xdd9)], d), h = a0o['resolve'](a0aG[gH(0xdd9)], f);
            if (!b[gH(0x8ff)](a0aT, g) || !b[gH(0x8ff)](a0aT, h)) {
                c[gH(0xe1c)]({
                    'from': d,
                    'to': f,
                    'status': b['glJev'],
                    'error': b[gH(0xd27)],
                    'message': b[gH(0xd27)]
                });
                continue;
            }
            try {
                a0l[gH(0xbb7)](g);
            } catch (i) {
                const j = b[gH(0x22c)](i['code'], 'ENOENT') ? b[gH(0x922)] : i[gH(0xbcf)];
                c[gH(0xe1c)]({
                    'from': d,
                    'to': f,
                    'status': i['code'] === b[gH(0x52d)] ? b[gH(0x7c8)] : b['Pekxg'],
                    'error': j,
                    'message': j
                });
                continue;
            }
            try {
                const k = a0o[gH(0x383)](h);
                !a0l['existsSync'](k) && a0l['mkdirSync'](k, { 'recursive': !![] });
                if (!a0l[gH(0x5dd)](k)['isDirectory']()) {
                    const l = b[gH(0xcd5)];
                    c[gH(0xe1c)]({
                        'from': d,
                        'to': f,
                        'status': b[gH(0x4f0)],
                        'error': l,
                        'message': l
                    });
                    continue;
                }
                a0l['renameSync'](g, h), c[gH(0xe1c)]({
                    'from': d,
                    'to': f,
                    'status': 'ok'
                });
            } catch (m) {
                c[gH(0xe1c)]({
                    'from': d,
                    'to': f,
                    'status': gH(0x97a),
                    'error': m[gH(0xbcf)],
                    'message': m[gH(0xbcf)]
                });
            }
        }
        return c;
    }
    static async [a0db(0xf79)](a) {
        const gI = a0db, b = {
                'xuftu': function (d, f, g) {
                    return d(f, g);
                },
                'nBANU': function (d, f) {
                    return d(f);
                },
                'rvbSE': gI(0x81b),
                'aTUfz': gI(0x48c),
                'MKVek': function (d, f) {
                    return d === f;
                },
                'ztsbE': function (d, f) {
                    return d === f;
                },
                'TrhCw': gI(0x2f0),
                'tkcpq': gI(0x958),
                'RFbRw': 'destination\x20parent\x20is\x20not\x20a\x20directory',
                'LiKfq': function (d, f) {
                    return d !== f;
                },
                'dBjBS': gI(0x5cb),
                'Uunpj': function (d, f, g) {
                    return d(f, g);
                },
                'LKETE': 'failed'
            }, c = [];
        for (const [d, f] of Object[gI(0xccf)](a || {})) {
            const g = a0o[gI(0x534)](a0aG[gI(0xdd9)], d), h = a0o[gI(0x534)](a0aG[gI(0xdd9)], f);
            if (!b['nBANU'](a0aT, g) || !b['nBANU'](a0aT, h)) {
                c[gI(0xe1c)]({
                    'from': d,
                    'to': f,
                    'status': b['rvbSE'],
                    'error': b[gI(0xec8)],
                    'message': gI(0x48c)
                });
                continue;
            }
            try {
                a0l[gI(0xbb7)](g);
            } catch (i) {
                const j = b[gI(0xf68)](i[gI(0xeec)], gI(0x2f0)) ? gI(0x99b) : i[gI(0xbcf)];
                c['push']({
                    'from': d,
                    'to': f,
                    'status': b['ztsbE'](i[gI(0xeec)], b[gI(0x1d0)]) ? b[gI(0xcd2)] : 'failed',
                    'error': j,
                    'message': j
                });
                continue;
            }
            try {
                const k = a0o[gI(0x383)](h);
                !a0l[gI(0x3f8)](k) && a0l[gI(0x699)](k, { 'recursive': !![] });
                if (!a0l[gI(0x5dd)](k)[gI(0x9d5)]()) {
                    const m = b[gI(0xbe8)];
                    c[gI(0xe1c)]({
                        'from': d,
                        'to': f,
                        'status': b[gI(0xbdd)],
                        'error': m,
                        'message': m
                    });
                    continue;
                }
                const l = a0l[gI(0x5dd)](g);
                if (l[gI(0x9d5)]()) {
                    const n = a0o[gI(0x56f)](g, h);
                    if (b[gI(0xf68)](n, '') || b[gI(0xdcf)](n, '..') && !n[gI(0x95c)]('..'[gI(0xba3)](a0o[gI(0xf74)])) && !a0o[gI(0x708)](n))
                        throw new Error(b[gI(0x4d2)]);
                    if (a0l[gI(0xa48)])
                        a0l['cpSync'](g, h, { 'recursive': !![] });
                    else {
                        const o = (p, q) => {
                            const gJ = gI, r = a0l['lstatSync'](p);
                            if (r['isSymbolicLink']())
                                a0l[gJ(0xede)](a0l[gJ(0x108)](p), q);
                            else {
                                if (r[gJ(0x9d5)]()) {
                                    if (!a0l[gJ(0x3f8)](q))
                                        a0l[gJ(0x699)](q, { 'recursive': !![] });
                                    for (const s of a0l[gJ(0x1f8)](p)) {
                                        b[gJ(0xa35)](o, a0o[gJ(0xbb2)](p, s), a0o[gJ(0xbb2)](q, s));
                                    }
                                } else
                                    a0l[gJ(0xfc2)](p, q);
                            }
                        };
                        b[gI(0x755)](o, g, h);
                    }
                } else
                    a0l[gI(0xfc2)](g, h);
                c['push']({
                    'from': d,
                    'to': f,
                    'status': 'ok'
                });
            } catch (p) {
                c[gI(0xe1c)]({
                    'from': d,
                    'to': f,
                    'status': b[gI(0x36c)],
                    'error': p[gI(0xbcf)],
                    'message': p['message']
                });
            }
        }
        return c;
    }
    static async [a0db(0xe7c)](a) {
        const gK = a0db, b = {
                'ORbnu': function (d, f) {
                    return d(f);
                },
                'MvCfM': gK(0xff)
            }, c = a0o['resolve'](a0aG[gK(0xdd9)], a);
        if (!b['ORbnu'](a0aT, c))
            throw new Error(b[gK(0xff3)]);
        return a0l[gK(0x699)](c, { 'recursive': !![] }), {
            'status': 'ok',
            'path': a0o['relative'](a0aG['FILE_ROOT'], c)
        };
    }
    static ['_displayPath'](a) {
        const gL = a0db;
        return a0o[gL(0x56f)](a0aG[gL(0xdd9)], a) || '.';
    }
    static async ['zipItems'](a, b, c = ![]) {
        const gM = a0db, d = {
                'vVmsj': 'error',
                'FzrvV': function (s, t) {
                    return s(t);
                },
                'wmTpw': function (s, t) {
                    return s === t;
                },
                'ytdgE': gM(0x67f),
                'gtXzv': gM(0xff),
                'UBPiL': gM(0x958),
                'HkyzF': function (s, t) {
                    return s || t;
                },
                'WBfEQ': function (s, t, u) {
                    return s(t, u);
                },
                'tlwEa': gM(0x48c),
                'vKOFc': gM(0xfef),
                'WMHjJ': function (s, t, u, v) {
                    return s(t, u, v);
                },
                'BFWKL': function (s) {
                    return s();
                },
                'rJUSi': function (s, t) {
                    return s > t;
                }
            };
        if (!a)
            throw new a0aW(gM(0x44a), 0x190);
        if (!Array[gM(0xb36)](b) || d[gM(0x714)](b['length'], 0x0))
            throw new a0aW(d[gM(0xe8c)], 0x190);
        const f = a0o[gM(0x534)](a0aG[gM(0xdd9)], a);
        if (!a0aT(f))
            throw new a0aW(d['gtXzv'], 0x193);
        let g;
        try {
            g = a0l[gM(0x5dd)](f);
        } catch (s) {
            if (s[gM(0xeec)] !== gM(0x2f0))
                throw s;
        }
        if (g && g[gM(0x9d5)]())
            throw new a0aW(gM(0x42d)[gM(0xba3)](a), 0x190);
        a0l[gM(0x699)](a0o[gM(0x383)](f), { 'recursive': !![] });
        if (g)
            a0l[gM(0x264)](f);
        const h = a0aU[gM(0x225)](f), i = [];
        let j = 0x0, k = 0x0, l = ![], m = ![];
        const n = () => {
                const gN = gM;
                if (m)
                    return;
                m = !![], h[gN(0xc18)]();
            }, o = (t, u, v = 0x0) => {
                const gO = gM;
                k++, i[gO(0xe1c)]({
                    'item': t,
                    'status': d['vVmsj'],
                    'error': u['message'] || d['FzrvV'](String, u),
                    'added': v
                });
            };
        try {
            for (const t of b) {
                if (l) {
                    i['push']({
                        'item': t,
                        'status': d['UBPiL'],
                        'added': 0x0
                    });
                    continue;
                }
                const u = a0o[gM(0x534)](a0aG['FILE_ROOT'], d[gM(0x8b9)](t, ''));
                if (!a0aT(u)) {
                    d[gM(0x422)](o, t, new Error(d[gM(0x5a0)]));
                    continue;
                }
                let v;
                try {
                    v = a0l[gM(0x5dd)](u);
                } catch (z) {
                    if (z[gM(0xeec)] === 'ENOENT')
                        i['push']({
                            'item': t,
                            'status': gM(0xa73),
                            'added': 0x0
                        });
                    else
                        d[gM(0x422)](o, t, z);
                    continue;
                }
                let w = 0x0, x = ![], y = null;
                if (v['isFile']()) {
                    let A;
                    try {
                        A = a0l['readFileSync'](u);
                    } catch (B) {
                        d[gM(0x422)](o, t, B);
                        continue;
                    }
                    if (!h[gM(0x9f6)](a0o[gM(0x32f)](u), A, v[gM(0x45d)])) {
                        l = !![], i['push']({
                            'item': t,
                            'status': d[gM(0xcf8)],
                            'added': 0x0
                        });
                        continue;
                    }
                    w = 0x1;
                } else {
                    if (v[gM(0x9d5)]()) {
                        const C = a0o['basename'](u), D = (E, F) => {
                                const gP = gM;
                                let G;
                                try {
                                    G = a0l[gP(0x1f8)](E);
                                } catch (H) {
                                    y = y || H;
                                    return;
                                }
                                for (const I of G) {
                                    if (x)
                                        return;
                                    const J = a0o[gP(0xbb2)](E, I), K = F ? ''[gP(0xba3)](F, '/')[gP(0xba3)](I) : I;
                                    let L;
                                    try {
                                        L = a0l['lstatSync'](J);
                                    } catch (M) {
                                        y = y || M;
                                        continue;
                                    }
                                    if (L[gP(0xfdd)]()) {
                                        y = y || new Error(gP(0xe2f)[gP(0xba3)](K));
                                        continue;
                                    }
                                    if (!a0aT(J)) {
                                        y = y || new Error(gP(0x48c));
                                        continue;
                                    }
                                    if (L[gP(0x9d5)]()) {
                                        if (!h[gP(0x9f6)](''[gP(0xba3)](K, '/'), Buffer[gP(0xfc1)](0x0), L[gP(0x45d)], !![])) {
                                            x = !![];
                                            return;
                                        }
                                        D(J, K);
                                    } else {
                                        if (L['isFile']()) {
                                            let N;
                                            try {
                                                N = a0l['readFileSync'](J);
                                            } catch (O) {
                                                y = y || O;
                                                continue;
                                            }
                                            if (!h[gP(0x9f6)](K, N, L[gP(0x45d)])) {
                                                x = !![];
                                                return;
                                            }
                                            w++;
                                        } else
                                            y = y || new Error('Unsupported\x20file\x20type:\x20'[gP(0xba3)](K));
                                    }
                                }
                            };
                        D(u, c ? '' : C);
                    } else {
                        d[gM(0x422)](o, t, new Error(d[gM(0xb31)]));
                        continue;
                    }
                }
                if (y)
                    d[gM(0xf41)](o, t, y, w);
                else
                    x ? (l = !![], i[gM(0xe1c)]({
                        'item': t,
                        'status': gM(0x80a),
                        'added': w
                    })) : i[gM(0xe1c)]({
                        'item': t,
                        'status': 'ok',
                        'added': w
                    });
                j += w;
            }
            d[gM(0x8c1)](n);
        } finally {
            if (!m)
                try {
                    d[gM(0x8c1)](n);
                } catch (E) {
                }
        }
        const p = i[gM(0xe55)](F => F[gM(0x66c)] === 'ok' || F[gM(0x66c)] === gM(0x80a))['length'];
        let q = 'ok';
        if (d[gM(0x3fe)](k, 0x0))
            q = p > 0x0 ? gM(0x80a) : d[gM(0x993)];
        const r = {
            'status': q,
            'path': a0aX[gM(0xb9b)](f),
            'entries': j,
            'size': a0l[gM(0x5dd)](f)[gM(0x428)],
            'results': i
        };
        if (d[gM(0x3fe)](k, 0x0))
            r[gM(0xbcf)] = ''[gM(0xba3)](k, gM(0xe6e))[gM(0xba3)](b[gM(0xe0a)], gM(0x75a));
        return r;
    }
    static async [a0db(0x6c3)](a, b, c = !![], d = null) {
        const gQ = a0db, f = {
                'AhuDJ': function (q, r) {
                    return q(r);
                },
                'QiBhn': gQ(0xff),
                'NfpOa': function (q, r) {
                    return q === r;
                },
                'rDDtI': gQ(0x2f0),
                'HdqVp': function (q, r) {
                    return q(r);
                },
                'HGRMk': function (q, r) {
                    return q !== r;
                },
                'uHIdC': function (q, r) {
                    return q >= r;
                },
                'YVotZ': function (q, r) {
                    return q + r;
                },
                'quWUo': function (q, r) {
                    return q !== r;
                },
                'PGWsd': function (q, r) {
                    return q + r;
                }
            };
        if (!a)
            throw new a0aW(gQ(0x44a), 0x190);
        const g = a0o[gQ(0x534)](a0aG[gQ(0xdd9)], a);
        if (!f[gQ(0xaa7)](a0aT, g))
            throw new a0aW(f[gQ(0x35e)], 0x193);
        let h;
        try {
            h = a0l[gQ(0x5dd)](g);
        } catch (q) {
            if (f[gQ(0xc91)](q[gQ(0xeec)], f[gQ(0x9ae)]))
                throw new a0aW('Zip\x20not\x20found:\x20'['concat'](a), 0x190, q);
            throw q;
        }
        if (h['isDirectory']())
            throw new a0aW('Path\x20is\x20a\x20directory:\x20'[gQ(0xba3)](a), 0x190);
        let i;
        if (b) {
            i = a0o[gQ(0x534)](a0aG['FILE_ROOT'], b);
            if (!f['HdqVp'](a0aT, i))
                throw new a0aW(f['QiBhn'], 0x193);
            let r;
            try {
                r = a0l[gQ(0x5dd)](i);
            } catch (s) {
                if (f['HGRMk'](s[gQ(0xeec)], f[gQ(0x9ae)]))
                    throw s;
            }
            if (r && !r[gQ(0x9d5)]())
                throw new a0aW(gQ(0xee6)[gQ(0xba3)](b), 0x190);
        } else
            i = a0o[gQ(0x383)](g);
        a0l['mkdirSync'](i, { 'recursive': !![] });
        let j;
        try {
            j = a0aU[gQ(0xc5f)](g);
        } catch (t) {
            if (t[gQ(0xeec)])
                throw t;
            throw new a0aW(gQ(0x713)[gQ(0xba3)](a), 0x190, t);
        }
        const k = (d || [])[gQ(0xe55)](u => u);
        let l = 0x0, m = 0x0, n = 0x0;
        const o = [];
        let p = ![];
        for (const u of j) {
            if (u[gQ(0xfa1)])
                continue;
            if (f[gQ(0xe35)](l + m, a0aU[gQ(0xbd9)]) || n >= a0aU[gQ(0xb48)]) {
                m++;
                continue;
            }
            const v = u[gQ(0x401)][gQ(0xade)](/\\/g, '/');
            if (k['length']) {
                const B = v[gQ(0xf4b)]('/')[gQ(0xc1c)]();
                if (!k[gQ(0x9b5)](v) && !k[gQ(0x9b5)](B)) {
                    m++;
                    continue;
                }
            }
            if (u[gQ(0xf6a)] || u['zip64'] || f[gQ(0x90e)](n, u[gQ(0x428)]) > a0aU[gQ(0xb48)]) {
                m++;
                continue;
            }
            const w = a0o[gQ(0x534)](i, v), x = a0o[gQ(0x56f)](i, w);
            if (x[gQ(0x95c)]('..') || a0o['isAbsolute'](x)) {
                m++;
                continue;
            }
            if (!f[gQ(0xaa7)](a0aT, w)) {
                m++;
                continue;
            }
            let y;
            try {
                y = a0aU[gQ(0xd19)](u);
            } catch (C) {
                throw new a0aW(gQ(0x8de)[gQ(0xba3)](u[gQ(0x401)], gQ(0x6a1))[gQ(0xba3)](C[gQ(0xbcf)]), 0x1f4, C);
            }
            if (f[gQ(0xe58)](y['length'], u[gQ(0x428)]) || f[gQ(0xa2a)](n, y['length']) > a0aU[gQ(0xb48)] || f[gQ(0xd45)](a0aU[gQ(0xb4f)](y), u[gQ(0x1eb)]))
                throw new a0aW(gQ(0xdda)[gQ(0xba3)](u[gQ(0x401)], gQ(0x628)), 0x1f4);
            if (!c && a0l[gQ(0x3f8)](w)) {
                m++;
                continue;
            }
            a0l[gQ(0x699)](a0o[gQ(0x383)](w), { 'recursive': !![] });
            let z, A;
            try {
                z = a0l[gQ(0x161)](w, 'w');
                try {
                    a0l[gQ(0x1d2)](z, y);
                } catch (D) {
                    A = D;
                }
                try {
                    a0l[gQ(0xc8f)](z);
                } catch (E) {
                    A = A || E;
                }
            } finally {
                if (A) {
                    try {
                        a0l[gQ(0x264)](w);
                    } catch (F) {
                    }
                    throw A;
                }
            }
            l++, n += y[gQ(0xe0a)], o['length'] < a0aU[gQ(0x2c1)] ? o[gQ(0xe1c)](a0aX[gQ(0xb9b)](w)) : p = !![];
        }
        return {
            'status': 'ok',
            'path': a0aX[gQ(0xb9b)](g),
            'dest': a0aX[gQ(0xb9b)](i),
            'extracted': l,
            'skipped': m,
            'files': o,
            'files_truncated': p
        };
    }
}
function a0b(a, b) {
    a = a - 0xff;
    const c = a0a();
    let d = c[a];
    if (a0b['wBATmn'] === undefined) {
        var e = function (h) {
            const i = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=';
            let j = '', l = '';
            for (let m = 0x0, n, o, p = 0x0; o = h['charAt'](p++); ~o && (n = m % 0x4 ? n * 0x40 + o : o, m++ % 0x4) ? j += String['fromCharCode'](0xff & n >> (-0x2 * m & 0x6)) : 0x0) {
                o = i['indexOf'](o);
            }
            for (let q = 0x0, r = j['length']; q < r; q++) {
                l += '%' + ('00' + j['charCodeAt'](q)['toString'](0x10))['slice'](-0x2);
            }
            return decodeURIComponent(l);
        };
        a0b['EIIqXV'] = e, a0b['FJTQbz'] = {}, a0b['wBATmn'] = !![];
    }
    const f = c[0x0];
    a0b['nGSKwO'] !== f && (a0b['FJTQbz'] = {}, a0b['nGSKwO'] = f);
    const g = a0b['FJTQbz'][a];
    return g === undefined ? (d = a0b['EIIqXV'](d), a0b['FJTQbz'][a] = d) : d = g, d;
}
class a0aY {
    static [a0db(0x900)] = a0db(0x1023);
    static [a0db(0xc76)] = 0x1;
    static [a0db(0x60f)] = {
        'enabled': ![],
        'locked': ![],
        'path': null,
        'key': null,
        'lastSavedAt': null,
        'hubregs': [],
        'proxyports': {
            'hub': [],
            'local': []
        },
        'argobinds': []
    };
    static [a0db(0x5a6)]() {
        const gR = a0db;
        for (const a of [
                process.env.USERPROFILE,
                process.env.HOME
            ]) {
            if (a && a0l['existsSync'](a))
                return a;
        }
        try {
            return a0p[gR(0x21d)]() || process[gR(0x1f4)]();
        } catch (b) {
            return process[gR(0x1f4)]();
        }
    }
    static [a0db(0x29f)](a) {
        const gS = a0db, b = {
                'llxsQ': 'hex',
                'XJyCA': gS(0xdba),
                'jgiwv': function (c, d) {
                    return c === d;
                }
            };
        if (!a)
            return null;
        try {
            if (/^[0-9a-fA-F]{64}$/[gS(0x983)](a)) {
                const d = Buffer['from'](a, b[gS(0x49b)]);
                return d[gS(0xe0a)] === 0x20 ? d : null;
            }
            if (!/^[A-Za-z0-9+/]+={0,2}$/[gS(0x983)](a))
                return null;
            const c = Buffer[gS(0x888)](a, b[gS(0x9d3)]);
            return b[gS(0x817)](c[gS(0xe0a)], 0x20) ? c : null;
        } catch (f) {
            return null;
        }
    }
    static ['init']() {
        const gT = a0db, a = {
                'kcURS': 'false',
                'npsSs': '.tmp',
                'AjGDd': gT(0xf00),
                'BPKpb': gT(0x1de)
            }, b = a0aY[gT(0x60f)];
        let c = (process.env.KSTORE || '')[gT(0x290)]();
        if ([
                'off',
                '0',
                'none',
                a[gT(0xf14)]
            ]['includes'](c[gT(0xe27)]()))
            return a0R[gT(0xdb7)](gT(0x654)), b;
        const d = (process.env.KSTORE_KEY || '')[gT(0x290)]();
        !c && (c = a0o[gT(0xbb2)](a0aY[gT(0x5a6)](), a[gT(0xdcc)], a[gT(0x424)]));
        const f = a0aY[gT(0x29f)](d);
        if (!f) {
            if (d)
                a0R['error'](a[gT(0x9af)]);
            else
                a0R[gT(0xdb7)](gT(0x3e8));
            return b;
        }
        return b[gT(0xe9e)] = c, b[gT(0x6e7)] = f, b[gT(0xa39)] = !![], a0R[gT(0xdb7)]('[TaskStore]\x20💾\x20任务持久化已启用:\x20'['concat'](b[gT(0xe9e)])), b;
    }
    static [a0db(0x496)](a, b) {
        const gU = a0db, c = {
                'GddRv': gU(0x1006),
                'VVAfn': 'base64',
                'WySEF': gU(0x3fc)
            }, d = a0k[gU(0x586)](0xc), f = a0k[gU(0x446)](c[gU(0x686)], a, d), g = Buffer['concat']([
                f['update'](Buffer[gU(0x888)](b, gU(0x3fc))),
                f[gU(0x127)]()
            ]), h = {
                'nonce': d[gU(0x5de)](c['VVAfn']),
                'tag': f[gU(0x868)]()[gU(0x5de)](c['VVAfn']),
                'ciphertext': g[gU(0x5de)](c[gU(0x924)])
            };
        return Buffer['from'](JSON['stringify'](h), c[gU(0xe87)])[gU(0x5de)](gU(0xdba));
    }
    static [a0db(0x9c7)](a, b) {
        const gV = a0db, c = {
                'pFjpt': gV(0xdba),
                'vyoXj': gV(0x3fc),
                'qvIsi': gV(0xf61),
                'ogYYj': 'aes-256-gcm'
            }, d = JSON['parse'](Buffer[gV(0x888)](b, c['pFjpt'])['toString'](c[gV(0x1036)]));
        if (!d[gV(0x622)] || !d['tag'] || !d[gV(0x560)])
            throw new Error(c[gV(0xa45)]);
        const f = a0k[gV(0x90f)](c[gV(0xaad)], a, Buffer['from'](d[gV(0x622)], c[gV(0x107)]));
        return f[gV(0xcd7)](Buffer[gV(0x888)](d['tag'], c['pFjpt'])), Buffer['concat']([
            f[gV(0x3a7)](Buffer['from'](d[gV(0x560)], c['pFjpt'])),
            f[gV(0x127)]()
        ])['toString'](c[gV(0x1036)]);
    }
    static [a0db(0x7e8)]() {
        const gW = a0db, a = {
                'ljugH': gW(0x3fc),
                'OmsNO': function (c, d) {
                    return c !== d;
                },
                'VOagp': gW(0x9d6),
                'shXmA': function (c, d) {
                    return c > d;
                },
                'tnAaC': function (c, d) {
                    return c(d);
                },
                'yCNCw': function (c, d) {
                    return c(d);
                }
            }, b = a0aY[gW(0x60f)];
        b[gW(0xed3)] = [], b[gW(0xe8e)] = {
            'hub': [],
            'local': []
        }, b[gW(0x4ab)] = [];
        if (!b[gW(0xa39)])
            return {
                'onetasks': [],
                'crontasks': {}
            };
        try {
            if (!a0l[gW(0x3f8)](b[gW(0xe9e)]))
                return {
                    'onetasks': [],
                    'crontasks': {}
                };
            const c = a0l[gW(0x6c1)](b[gW(0xe9e)], a[gW(0x611)])['trim']();
            if (!c)
                return {
                    'onetasks': [],
                    'crontasks': {}
                };
            let d;
            try {
                d = JSON[gW(0xc5f)](a0aY[gW(0x9c7)](b[gW(0x6e7)], c));
            } catch (l) {
                throw new Error(gW(0x182)['concat'](l['message']));
            }
            if (!d || a[gW(0x43d)](d[gW(0x2c9)], a0aY[gW(0x900)]))
                throw new Error(a[gW(0x461)]);
            const f = parseInt(d[gW(0x25b)], 0xa) || 0x0;
            if (a[gW(0x1045)](f, a0aY[gW(0xc76)]))
                return b[gW(0x43c)] = !![], a0R['error'](gW(0x3e5)[gW(0xba3)](f, gW(0x291))[gW(0xba3)](a0aY['VERSION'], gW(0xa2b))), {
                    'onetasks': [],
                    'crontasks': {}
                };
            if (a[gW(0x43d)](f, a0aY['VERSION']))
                throw new Error(gW(0x88a)[gW(0xba3)](f));
            const g = d[gW(0x9da)] || {};
            b[gW(0x26a)] = d[gW(0x171)] || null;
            const h = Array[gW(0xb36)](g['onetasks']) ? g[gW(0x7f1)][gW(0x1031)](String) : [], i = {};
            for (const [m, n] of Object[gW(0xccf)](g['crontasks'] || {}))
                i[a[gW(0x752)](String, m)] = a[gW(0x752)](String, n);
            b[gW(0xed3)] = (Array[gW(0xb36)](g[gW(0xed3)]) ? g['hubregs'] : [])['filter'](o => o && typeof o['hub'] === 'string' && typeof o[gW(0x3d5)] === 'string')[gW(0x1031)](o => ({
                'hub': o['hub'],
                'kname': o[gW(0x3d5)],
                'ports': Array[gW(0xb36)](o['ports']) ? o[gW(0x58d)][gW(0xe55)](q => Number[gW(0x299)](q) && q >= 0x1 && q <= 0xffff) : [],
                'group': String(o['group'] || '')[gW(0x290)]()[gW(0xe27)]()
            }));
            const j = o => (Array[gW(0xb36)](o) ? o : [])['filter'](q => Number[gW(0x299)](q) && q >= 0x1 && q <= 0xffff);
            return g['proxyports'] && !Array[gW(0xb36)](g[gW(0xe8e)]) ? b[gW(0xe8e)] = {
                'hub': j(g[gW(0xe8e)]['hub']),
                'local': a[gW(0x44e)](j, g[gW(0xe8e)][gW(0x53d)])
            } : b[gW(0xe8e)] = {
                'hub': [],
                'local': a[gW(0x44e)](j, g[gW(0xe8e)])
            }, b['argobinds'] = (Array[gW(0xb36)](g['argobinds']) ? g['argobinds'] : [])[gW(0xe55)](o => o && typeof o[gW(0x401)] === gW(0xcaa) && o['name'] && Number[gW(0x299)](o['port']) && o['port'] >= 0x1 && o[gW(0x70b)] <= 0xffff)[gW(0x1031)](o => {
                const gX = gW, p = {
                        'port': o[gX(0x70b)],
                        'name': o[gX(0x401)]
                    };
                if (typeof o[gX(0x6e7)] === gX(0xcaa) && o['key'])
                    p[gX(0x6e7)] = o[gX(0x6e7)];
                return p;
            }), a0R[gW(0xdb7)](gW(0x519)[gW(0xba3)](h[gW(0xe0a)], gW(0x737))[gW(0xba3)](Object[gW(0x11b)](i)[gW(0xe0a)], gW(0x65b))[gW(0xba3)](b[gW(0xed3)][gW(0xe0a)], ',\x20proxyport(hub)=')[gW(0xba3)](b[gW(0xe8e)][gW(0x3ce)][gW(0xe0a)], gW(0x141))[gW(0xba3)](b['proxyports']['local'][gW(0xe0a)], ',\x20argobind=')[gW(0xba3)](b['argobinds'][gW(0xe0a)])), {
                'onetasks': h,
                'crontasks': i
            };
        } catch (o) {
            return a0aY[gW(0x75c)]('加载失败:\x20'[gW(0xba3)](o['message'])), {
                'onetasks': [],
                'crontasks': {}
            };
        }
    }
    static [a0db(0xcdc)]() {
        const gY = a0db;
        return [...a0aY['state'][gY(0xed3)] || []];
    }
    static [a0db(0xb2d)](a) {
        const gZ = a0db, b = a0aY[gZ(0x60f)];
        if (!b['enabled'] || b['locked'])
            return ![];
        return b[gZ(0xed3)] = (a || [])[gZ(0xe55)](c => c && c['hub'] && c[gZ(0x3d5)])['map'](c => ({
            'hub': String(c[gZ(0x3ce)]),
            'kname': String(c[gZ(0x3d5)]),
            'ports': (c['ports'] || [])[gZ(0xe55)](d => Number['isInteger'](d) && d >= 0x1 && d <= 0xffff),
            'group': String(c[gZ(0x3a4)] || '')[gZ(0x290)]()[gZ(0xe27)]()
        })), a0aY['save'](a0aG[gZ(0x7f1)], a0aG[gZ(0xf72)]);
    }
    static ['getProxyports']() {
        const h0 = a0db, a = a0aY[h0(0x60f)][h0(0xe8e)] || {};
        return {
            'hub': [...a[h0(0x3ce)] || []],
            'local': [...a[h0(0x53d)] || []]
        };
    }
    static [a0db(0x568)](a) {
        const h1 = a0db, b = {
                'FmsYE': function (f, g) {
                    return f === g;
                },
                'DvDqI': h1(0xa0a),
                'aZgzK': function (f, g) {
                    return f(g);
                },
                'UNqzG': function (f, g) {
                    return f < g;
                },
                'jqexO': function (f, g) {
                    return f > g;
                },
                'hMdxU': function (f, g) {
                    return f(g);
                }
            }, c = a0aY[h1(0x60f)];
        if (!c['enabled'] || c['locked'])
            return ![];
        const d = f => {
            const h2 = h1, g = new Set();
            for (const h of f || []) {
                if (b['FmsYE'](typeof h, b['DvDqI']))
                    continue;
                const i = b[h2(0x719)](Number, h);
                if (!Number[h2(0x299)](i) || b[h2(0xc8c)](i, 0x1) || b['jqexO'](i, 0xffff))
                    continue;
                g[h2(0x9f6)](i);
            }
            return [...g]['sort']((j, k) => j - k);
        };
        return c[h1(0xe8e)] = a && !Array[h1(0xb36)](a) ? {
            'hub': b['aZgzK'](d, a['hub']),
            'local': b[h1(0x719)](d, a['local'])
        } : {
            'hub': [],
            'local': b[h1(0x757)](d, a)
        }, a0aY['save'](a0aG[h1(0x7f1)], a0aG[h1(0xf72)]);
    }
    static [a0db(0x66f)]() {
        const h3 = a0db;
        return (a0aY['state']['argobinds'] || [])[h3(0x1031)](a => ({ ...a }));
    }
    static [a0db(0x79a)](a) {
        const h4 = a0db, b = {
                'JNWOF': function (d, f) {
                    return d(f);
                },
                'VjkBX': function (d, f) {
                    return d === f;
                }
            }, c = a0aY['state'];
        if (!c[h4(0xa39)] || c['locked'])
            return ![];
        return c[h4(0x4ab)] = (a || [])['filter'](d => d && d['name'] && Number[h4(0x299)](d['port']) && d[h4(0x70b)] >= 0x1 && d['port'] <= 0xffff)['map'](d => {
            const h5 = h4, f = {
                    'port': d[h5(0x70b)],
                    'name': b['JNWOF'](String, d[h5(0x401)])
                };
            if (b[h5(0x901)](typeof d[h5(0x6e7)], h5(0xcaa)) && d[h5(0x6e7)])
                f['key'] = String(d['key']);
            return f;
        }), a0aY['save'](a0aG['onetasks'], a0aG[h4(0xf72)]);
    }
    static ['quarantine'](a) {
        const h6 = a0db;
        try {
            const b = a0aY['state'];
            if (b['path'] && a0l['existsSync'](b[h6(0xe9e)])) {
                const c = ''[h6(0xba3)](b[h6(0xe9e)], '.bad-')['concat'](Date[h6(0xec9)]());
                a0l[h6(0x32a)](b['path'], c), a0R[h6(0x746)](h6(0x87e)['concat'](a, h6(0x6b4))['concat'](c));
            } else
                a0R[h6(0x746)]('[TaskStore]\x20❌\x20'['concat'](a));
        } catch (d) {
            a0R[h6(0x746)](h6(0x87e)[h6(0xba3)](a, ',\x20且隔离失败:\x20')[h6(0xba3)](d[h6(0xbcf)]));
        }
    }
    static [a0db(0x563)](a, b) {
        const h7 = a0db, c = { 'jXIWX': h7(0x3fc) }, d = a0aY[h7(0x60f)];
        if (!d[h7(0xa39)] || d[h7(0x43c)])
            return ![];
        let f = null;
        try {
            const g = {
                    'magic': a0aY[h7(0x900)],
                    'version': a0aY[h7(0xc76)],
                    'saved_at': new Date()['toISOString']()[h7(0xade)](/\.\d+Z$/, 'Z'),
                    'data': {
                        'onetasks': a || [],
                        'crontasks': b || {},
                        'hubregs': d['hubregs'] || [],
                        'argobinds': d['argobinds'] || [],
                        'proxyports': d[h7(0xe8e)] || {
                            'hub': [],
                            'local': []
                        }
                    }
                }, h = a0aY['encrypt'](d[h7(0x6e7)], JSON[h7(0x62e)](g));
            return a0l[h7(0x699)](a0o[h7(0x383)](d['path']), { 'recursive': !![] }), f = ''[h7(0xba3)](d[h7(0xe9e)], h7(0xd6a))[h7(0xba3)](process[h7(0xba7)]), a0l['writeFileSync'](f, h, c['jXIWX']), a0l[h7(0x32a)](f, d[h7(0xe9e)]), d['lastSavedAt'] = g['saved_at'], !![];
        } catch (i) {
            a0R[h7(0x746)]('[TaskStore]\x20❌\x20保存失败\x20(内存任务不受影响):\x20'[h7(0xba3)](i['message']));
            try {
                if (f && a0l[h7(0x3f8)](f))
                    a0l[h7(0x264)](f);
            } catch (j) {
            }
            return ![];
        }
    }
}
class a0aZ {
    static ['cronJobs'] = new Map();
    static [a0db(0x2ea)](a, b) {
        const h8 = a0db, c = {
                'MXKCM': function (d, f) {
                    return d - f;
                }
            };
        a[h8(0xe1c)](b), a[h8(0xe0a)] > a0aG[h8(0x5fc)] && a[h8(0x1019)](0x0, c[h8(0x8d9)](a['length'], a0aG['MAX_TASK_LOG_SIZE']));
    }
    static [a0db(0x871)](a, b, c, d, f = null) {
        const h9 = a0db, g = new Date()[h9(0xe08)]();
        return {
            'ts': g,
            'cmd': a,
            'output': b,
            'exitcode': c,
            'type': d,
            'cron': f,
            'formatted': ''['concat'](g, '\x20----\x20')['concat'](a, h9(0x15f))[h9(0xba3)](c, '\x0a')['concat'](b?.['trim']() || '')
        };
    }
    static [a0db(0x130)]() {
        const ha = a0db;
        return {
            'status': 'ok',
            'count': a0aG[ha(0x7f1)][ha(0xe0a)],
            'tasks': a0aG[ha(0x7f1)]
        };
    }
    static [a0db(0x8b8)] = /^\s*(?:#|rem\b)\s*kisama-task:\s*(.*)$/i;
    static [a0db(0x7d0)](a) {
        const hb = a0db, b = {
                'HePZV': function (d, f) {
                    return d(f);
                }
            }, c = b[hb(0x860)](String, a ?? '')[hb(0xf4b)]('\x0a')[hb(0x6bb)](0x0, 0x3);
        for (const d of c) {
            const f = a0aZ[hb(0x8b8)][hb(0xf45)](d);
            if (!f)
                continue;
            const g = /\bid=(\d+)\b/['exec'](f[0x1])?.[0x1];
            if (!g)
                return null;
            const h = b['HePZV'](Number, /\bupdated=(\d+)\b/[hb(0xf45)](f[0x1])?.[0x1] || 0x0);
            return {
                'id': g,
                'updated': h
            };
        }
        return null;
    }
    static [a0db(0x3b9)](a) {
        const hc = a0db, b = {
                'rjqvG': function (d, f) {
                    return d(f);
                },
                'VzaEP': function (d, f) {
                    return d < f;
                },
                'ZQWYj': function (d, f) {
                    return d + f;
                },
                'YqLFw': function (d, f) {
                    return d ?? f;
                }
            }, c = b[hc(0x84e)](String, a ?? '')['split']('\x0a');
        for (let d = 0x0; b[hc(0x831)](d, Math[hc(0x8f3)](0x3, c[hc(0xe0a)])); d++) {
            if (a0aZ[hc(0x8b8)][hc(0x983)](c[d]))
                return [
                    ...c[hc(0x6bb)](0x0, d),
                    ...c[hc(0x6bb)](b[hc(0x619)](d, 0x1))
                ][hc(0xbb2)]('\x0a');
        }
        return b['rjqvG'](String, b[hc(0x6e0)](a, ''));
    }
    static ['withTaskMeta'](a, b, c) {
        const hd = a0db, d = {
                'cCvAk': function (j, k) {
                    return j === k;
                },
                'HtfgQ': hd(0x30b)
            }, f = a0aZ[hd(0x3b9)](a), g = d[hd(0xb6f)](process[hd(0x6da)], d['HtfgQ']) ? hd(0x5d7) : '#', h = ''[hd(0xba3)](g, hd(0x72e))[hd(0xba3)](b, hd(0xfd6))['concat'](c), i = f[hd(0xf4b)]('\x0a');
        return i[hd(0x1019)](i[0x0]?.[hd(0x95c)]('#!') ? 0x1 : 0x0, 0x0, h), i['join']('\x0a');
    }
    static ['normalizeOnetimeTasks'](a, b) {
        const he = a0db, c = {
                'ITHhC': function (j, k) {
                    return j(k);
                },
                'CozPi': function (j, k) {
                    return j(k);
                },
                'kDAwo': function (j, k) {
                    return j < k;
                },
                'NdNLT': function (j, k) {
                    return j < k;
                },
                'CcPjc': function (j, k) {
                    return j(k);
                },
                'qEfXI': function (j, k) {
                    return j(k);
                },
                'PBJcP': function (j, k) {
                    return j(k);
                }
            }, d = Date[he(0xec9)](), f = j => (j || [])['map'](k => ({
                'raw': String(k ?? ''),
                'meta': a0aZ['parseTaskMeta'](k),
                'eff': a0aZ[he(0x3b9)](k)[he(0x290)]()
            })), g = c['ITHhC'](f, b), h = new Set(), i = [];
        for (const {
                    raw: j,
                    meta: k,
                    eff: l
                } of c[he(0x7bd)](f, a)) {
            let m = -0x1;
            k && (m = g['findIndex']((p, q) => !h[he(0x9db)](q) && p[he(0xa68)] && p['meta']['id'] === k['id']));
            c[he(0x7f3)](m, 0x0) && (m = g['findIndex']((p, q) => !h['has'](q) && p[he(0x6e2)] === l && (!k || !p['meta'])));
            if (c[he(0xdb6)](m, 0x0)) {
                i[he(0xe1c)](a0aZ[he(0x736)](l, c[he(0xad4)](String, d), d));
                continue;
            }
            const n = g[m];
            h[he(0x9f6)](m);
            if (n['eff'] === l) {
                n[he(0xa68)] ? i['push'](a0aZ[he(0x736)](n[he(0x539)], n['meta']['id'], n[he(0xa68)][he(0x84c)])) : i[he(0xe1c)](a0aZ[he(0x736)](n[he(0x539)], k ? k['id'] : c[he(0x1ec)](String, d), k && k[he(0x84c)] ? k[he(0x84c)] : d));
                continue;
            }
            const o = n[he(0xa68)] ? n[he(0xa68)]['id'] : k ? k['id'] : c['PBJcP'](String, d);
            i['push'](a0aZ[he(0x736)](l, o, d));
        }
        return i;
    }
    static [a0db(0xfa9)](a, b) {
        const hf = a0db, c = {
                'isNZe': function (j, k) {
                    return j < k;
                },
                'JDVSi': function (j, k) {
                    return j(k);
                },
                'ZysBL': function (j, k) {
                    return j === k;
                },
                'GKCzB': function (j, k) {
                    return j(k);
                }
            }, d = Date[hf(0xec9)](), f = ([j, k]) => ({
                'expr': String(j),
                'raw': String(k ?? ''),
                'meta': a0aZ[hf(0x7d0)](k),
                'eff': a0aZ['stripTaskMetaLine'](k)[hf(0x290)]()
            }), g = Object[hf(0xccf)](b || {})['map'](f), h = new Set(), i = {};
        for (const {
                    expr: j,
                    raw: k,
                    meta: l,
                    eff: m
                } of Object[hf(0xccf)](a || {})[hf(0x1031)](f)) {
            let n = -0x1;
            l && (n = g[hf(0x923)]((q, r) => !h[hf(0x9db)](r) && q['meta'] && q[hf(0xa68)]['id'] === l['id']));
            c[hf(0x92d)](n, 0x0) && (n = g[hf(0x923)]((q, r) => !h[hf(0x9db)](r) && q[hf(0x9be)] === j && q[hf(0x6e2)] === m && (!l || !q[hf(0xa68)])));
            if (c[hf(0x92d)](n, 0x0)) {
                i[j] = a0aZ['withTaskMeta'](m, c[hf(0x6c5)](String, d), d);
                continue;
            }
            const o = g[n];
            h['add'](n);
            if (o[hf(0x6e2)] === m && c['ZysBL'](o[hf(0x9be)], j)) {
                o[hf(0xa68)] ? i[j] = a0aZ['withTaskMeta'](o[hf(0x539)], o['meta']['id'], o['meta'][hf(0x84c)]) : i[j] = a0aZ[hf(0x736)](o[hf(0x539)], l ? l['id'] : c[hf(0x5db)](String, d), l && l[hf(0x84c)] ? l[hf(0x84c)] : d);
                continue;
            }
            const p = o[hf(0xa68)] ? o[hf(0xa68)]['id'] : l ? l['id'] : c['GKCzB'](String, d);
            i[j] = a0aZ['withTaskMeta'](m, p, d);
        }
        return i;
    }
    static async [a0db(0x4dc)](a) {
        const hg = a0db, b = {
                'kINhB': hg(0xa1e),
                'wkqDj': function (d, f) {
                    return d > f;
                },
                'OnHjf': hg(0x101b),
                'CHZFd': function (d, f) {
                    return d === f;
                }
            };
        if (!Array['isArray'](a)) {
            const d = new Error(b[hg(0xa92)]);
            d['status'] = 0x190;
            throw d;
        }
        a0aG[hg(0x7f1)] = a && b['wkqDj'](a[hg(0xe0a)], 0x0) ? a0aZ[hg(0x5ac)](a, a0aG['onetasks']) : [];
        const c = [];
        if (a0aG[hg(0x216)] && a0aG[hg(0x7f1)][hg(0xe0a)] > 0x0) {
            for (let f = 0x0; f < a0aG['onetasks'][hg(0xe0a)]; f++) {
                const g = a0aG[hg(0x7f1)][f], h = await a0aS[hg(0x91c)](g), j = this[hg(0x871)](g, h['result'], h[hg(0x2de)], b['OnHjf']);
                this[hg(0x2ea)](a0aG[hg(0x561)], j), c[hg(0xe1c)]({
                    'index': f,
                    'cmd': g,
                    'exitcode': h[hg(0x2de)],
                    'output': h['result'],
                    'status': b[hg(0xe81)](h[hg(0x2de)], 0x0) ? 'ok' : 'error'
                });
            }
            a0aG[hg(0x216)] = ![];
        }
        return {
            'status': 'ok',
            'count': a0aG['onetasks'][hg(0xe0a)],
            'tasks': a0aG['onetasks'],
            'executed': c,
            'persisted': a0aY[hg(0x563)](a0aG['onetasks'], a0aG[hg(0xf72)])
        };
    }
    static [a0db(0x18f)]() {
        const hh = a0db;
        return {
            'status': 'ok',
            'count': Object['keys'](a0aG[hh(0xf72)])[hh(0xe0a)],
            'tasks': a0aG[hh(0xf72)]
        };
    }
    static ['setCronTasks'](a) {
        const hi = a0db, b = {
                'Fqefk': function (d, f) {
                    return d === f;
                },
                'DCakE': 'function',
                'xZScA': 'cron',
                'NTzUV': hi(0x746),
                'vvpCf': function (d, f) {
                    return d - f;
                },
                'yIEau': function (d, f) {
                    return d > f;
                }
            };
        this[hi(0x804)]['forEach'](d => {
            const hj = hi;
            b[hj(0x5a9)](typeof d['stop'], b[hj(0xdd8)]) && d[hj(0xf9c)](), b[hj(0x5a9)](typeof d[hj(0x4f2)], b[hj(0xdd8)]) && d['destroy']();
        }), this[hi(0x804)]['clear']();
        const c = [];
        for (const d of Object['keys'](a || {})) {
            !a0t[hi(0x2e2)](d) && c[hi(0xe1c)](d);
        }
        if (c['length'] > 0x0)
            return {
                'status': b['NTzUV'],
                'message': hi(0x8ce)['concat'](c[hi(0xbb2)](',\x20')),
                'valid_count': b['vvpCf'](Object[hi(0x11b)](a || {})[hi(0xe0a)], c['length'])
            };
        a0aG['crontasks'] = a && Object[hi(0x11b)](a)[hi(0xe0a)] > 0x0 ? a0aZ['normalizeCronTasks'](a, a0aG['crontasks']) : {};
        for (const [f, g] of Object[hi(0xccf)](a0aG[hi(0xf72)])) {
            const h = a0t[hi(0x7c9)](f, async () => {
                const hk = hi, i = await a0aS['execute'](g), j = this[hk(0x871)](g, i[hk(0x9f2)], i['exitcode'], b[hk(0x945)], f);
                this[hk(0x2ea)](a0aG[hk(0xc1e)], j);
            });
            this[hi(0x804)][hi(0x7fb)](f, h);
        }
        return a0aG[hi(0x16e)] = b['yIEau'](Object[hi(0x11b)](a0aG['crontasks'])['length'], 0x0), {
            'status': 'ok',
            'count': Object[hi(0x11b)](a0aG[hi(0xf72)])[hi(0xe0a)],
            'tasks': a0aG[hi(0xf72)],
            'persisted': a0aY[hi(0x563)](a0aG['onetasks'], a0aG[hi(0xf72)])
        };
    }
    static ['getTaskStatus']() {
        const hl = a0db;
        return {
            'onetime': {
                'pending': a0aG['InitTask'],
                'count': a0aG[hl(0x7f1)][hl(0xe0a)]
            },
            'cron': {
                'active': a0aG[hl(0x16e)],
                'count': Object[hl(0x11b)](a0aG['crontasks'])[hl(0xe0a)],
                'check_interval': a0aG[hl(0x843)]
            },
            'persistence': {
                'enabled': a0aY[hl(0x60f)][hl(0xa39)],
                'store_path': a0aY[hl(0x60f)][hl(0xe9e)],
                'last_saved_at': a0aY[hl(0x60f)][hl(0x26a)]
            }
        };
    }
    static [a0db(0xd3f)](a = 0x32) {
        const hm = a0db, b = a0aG['onetimetasks_log'][hm(0x6bb)](-a);
        return {
            'status': 'ok',
            'count': b['length'],
            'logs': b
        };
    }
    static [a0db(0x2db)](a = 0x32) {
        const hn = a0db, b = a0aG[hn(0xc1e)][hn(0x6bb)](-a);
        return {
            'status': 'ok',
            'count': b[hn(0xe0a)],
            'logs': b
        };
    }
    static [a0db(0x476)]() {
        const ho = a0db, a = a0aG[ho(0x561)][ho(0xe0a)];
        return a0aG['onetimetasks_log'] = [], {
            'status': 'ok',
            'cleared': ho(0x101b)
        };
    }
    static ['clearCronLogs']() {
        const hp = a0db, a = { 'EAUGq': hp(0xf0c) }, b = a0aG[hp(0xc1e)][hp(0xe0a)];
        return a0aG[hp(0xc1e)] = [], {
            'status': 'ok',
            'cleared': a[hp(0xcb7)]
        };
    }
    static ['getLogSummary']() {
        const hq = a0db, a = {
                'dcwXT': function (g, h) {
                    return g - h;
                }
            }, b = a0aG[hq(0x561)][hq(0xe55)](g => g[hq(0x2de)] === 0x0)[hq(0xe0a)], c = a[hq(0x9bc)](a0aG['onetimetasks_log'][hq(0xe0a)], b), d = a0aG[hq(0xc1e)][hq(0xe55)](g => g['exitcode'] === 0x0)['length'], f = a0aG['crontasks_log'][hq(0xe0a)] - d;
        return {
            'onetime': {
                'total_logged': a0aG[hq(0x561)]['length'],
                'max_capacity': a0aG[hq(0x5fc)],
                'recent_success': b,
                'recent_failed': c
            },
            'cron': {
                'total_logged': a0aG[hq(0xc1e)]['length'],
                'max_capacity': a0aG[hq(0x5fc)],
                'recent_success': d,
                'recent_failed': f
            }
        };
    }
    static async [a0db(0xbc5)]() {
        const hr = a0db, a = {
                'HolLH': function (c, d) {
                    return c < d;
                },
                'hxuCS': hr(0x101b)
            }, b = [];
        for (let c = 0x0; a[hr(0xe00)](c, a0aG[hr(0x7f1)][hr(0xe0a)]); c++) {
            const d = a0aG[hr(0x7f1)][c], f = await a0aS[hr(0x91c)](d), g = this[hr(0x871)](d, f[hr(0x9f2)], f[hr(0x2de)], a[hr(0xd7f)]);
            this[hr(0x2ea)](a0aG['onetimetasks_log'], g), b[hr(0xe1c)]({
                'cmd': d,
                'exitcode': f[hr(0x2de)],
                'output': f[hr(0x9f2)],
                'timeout': f[hr(0xef9)]
            });
        }
        return a0aG[hr(0x216)] = ![], {
            'status': 'ok',
            'executed': b['length'],
            'results': b
        };
    }
    static ['restoreFromStore']() {
        const hs = a0db, a = {
                'pGDXw': function (c, d) {
                    return c > d;
                },
                'DyObK': function (c, d) {
                    return c > d;
                }
            };
        a0aY[hs(0xe07)]();
        const b = a0aY['load']();
        a['pGDXw'](b['onetasks'][hs(0xe0a)], 0x0) && (a0aG[hs(0x7f1)] = b['onetasks']);
        if (a[hs(0x61a)](Object[hs(0x11b)](b[hs(0xf72)])[hs(0xe0a)], 0x0))
            try {
                a0aZ[hs(0xe2d)](b[hs(0xf72)]);
            } catch (c) {
                a0R[hs(0x746)](hs(0xfbb)[hs(0xba3)](c['message']));
            }
        a['DyObK'](a0aG['onetasks'][hs(0xe0a)], 0x0) && a0aG[hs(0x216)] && a0aZ[hs(0xbc5)]()[hs(0x447)](d => a0R[hs(0x746)]('[TaskStore]\x20❌\x20启动任务恢复执行异常\x20(不影响服务):\x20'['concat'](d['message'])));
    }
}
const a0b0 = a0db(0x39f), a0b1 = ((() => {
        const ht = a0db, a = {
                'wBJNS': function (c, d) {
                    return c(d);
                },
                'MbUmZ': 'region1.v2.argotunnel.com',
                'CmZML': 'region2.v2.argotunnel.com'
            }, b = a[ht(0x121)](String, process.env.KISAMA_EDGE_HOSTS || '')[ht(0xf4b)](',')[ht(0x1031)](c => c[ht(0x290)]())[ht(0xe55)](Boolean);
        return b['length'] > 0x0 ? b : [
            a[ht(0xf56)],
            a[ht(0xb8a)]
        ];
    })()), a0b2 = 0x1ea4, a0b3 = 'cf-cloudflared-proxy-connection-upgrade', a0b4 = a0db(0x74f), a0b5 = 0x4000, a0b6 = [
        [
            ':authority',
            ''
        ],
        [
            ':method',
            a0db(0x369)
        ],
        [
            a0db(0x66e),
            a0db(0xe9a)
        ],
        [
            ':path',
            '/'
        ],
        [
            a0db(0x13a),
            a0db(0xdb5)
        ],
        [
            ':scheme',
            a0db(0xf46)
        ],
        [
            a0db(0xf35),
            a0db(0x487)
        ],
        [
            a0db(0xf85),
            a0db(0xfae)
        ],
        [
            ':status',
            a0db(0x6b2)
        ],
        [
            a0db(0xf85),
            a0db(0xb90)
        ],
        [
            a0db(0xf85),
            a0db(0x228)
        ],
        [
            a0db(0xf85),
            a0db(0xa37)
        ],
        [
            a0db(0xf85),
            a0db(0xfde)
        ],
        [
            a0db(0xf85),
            a0db(0x15a)
        ],
        [
            a0db(0xcea),
            ''
        ],
        [
            'accept-encoding',
            a0db(0x4d0)
        ],
        [
            a0db(0x2fa),
            ''
        ],
        [
            a0db(0x4eb),
            ''
        ],
        [
            a0db(0xd01),
            ''
        ],
        [
            a0db(0x828),
            ''
        ],
        [
            a0db(0xd89),
            ''
        ],
        [
            a0db(0x1d6),
            ''
        ],
        [
            a0db(0xa97),
            ''
        ],
        [
            a0db(0xab5),
            ''
        ],
        [
            a0db(0xb8c),
            ''
        ],
        [
            a0db(0x373),
            ''
        ],
        [
            a0db(0x2b1),
            ''
        ],
        [
            'content-length',
            ''
        ],
        [
            a0db(0x3c1),
            ''
        ],
        [
            a0db(0x680),
            ''
        ],
        [
            'content-type',
            ''
        ],
        [
            a0db(0xf4d),
            ''
        ],
        [
            a0db(0x3bd),
            ''
        ],
        [
            a0db(0xc6f),
            ''
        ],
        [
            'expect',
            ''
        ],
        [
            'expires',
            ''
        ],
        [
            a0db(0x888),
            ''
        ],
        [
            'host',
            ''
        ],
        [
            'if-match',
            ''
        ],
        [
            a0db(0x30f),
            ''
        ],
        [
            'if-none-match',
            ''
        ],
        [
            a0db(0xfca),
            ''
        ],
        [
            a0db(0x850),
            ''
        ],
        [
            a0db(0xba2),
            ''
        ],
        [
            a0db(0x9c9),
            ''
        ],
        [
            a0db(0x951),
            ''
        ],
        [
            a0db(0x32b),
            ''
        ],
        [
            a0db(0x904),
            ''
        ],
        [
            'proxy-authorization',
            ''
        ],
        [
            a0db(0x718),
            ''
        ],
        [
            a0db(0x7c2),
            ''
        ],
        [
            a0db(0xd3b),
            ''
        ],
        [
            a0db(0xd33),
            ''
        ],
        [
            a0db(0x100a),
            ''
        ],
        [
            a0db(0xea1),
            ''
        ],
        [
            a0db(0xafb),
            ''
        ],
        [
            a0db(0x4e4),
            ''
        ],
        [
            a0db(0x206),
            ''
        ],
        [
            'vary',
            ''
        ],
        [
            a0db(0x604),
            ''
        ],
        [
            a0db(0x1011),
            ''
        ]
    ], a0b7 = [
        0x1ff8,
        0x7fffd8,
        0xfffffe2,
        0xfffffe3,
        0xfffffe4,
        0xfffffe5,
        0xfffffe6,
        0xfffffe7,
        0xfffffe8,
        0xffffea,
        0x3ffffffc,
        0xfffffe9,
        0xfffffea,
        0x3ffffffd,
        0xfffffeb,
        0xfffffec,
        0xfffffed,
        0xfffffee,
        0xfffffef,
        0xffffff0,
        0xffffff1,
        0xffffff2,
        0x3ffffffe,
        0xffffff3,
        0xffffff4,
        0xffffff5,
        0xffffff6,
        0xffffff7,
        0xffffff8,
        0xffffff9,
        0xffffffa,
        0xffffffb,
        0x14,
        0x3f8,
        0x3f9,
        0xffa,
        0x1ff9,
        0x15,
        0xf8,
        0x7fa,
        0x3fa,
        0x3fb,
        0xf9,
        0x7fb,
        0xfa,
        0x16,
        0x17,
        0x18,
        0x0,
        0x1,
        0x2,
        0x19,
        0x1a,
        0x1b,
        0x1c,
        0x1d,
        0x1e,
        0x1f,
        0x5c,
        0xfb,
        0x7ffc,
        0x20,
        0xffb,
        0x3fc,
        0x1ffa,
        0x21,
        0x5d,
        0x5e,
        0x5f,
        0x60,
        0x61,
        0x62,
        0x63,
        0x64,
        0x65,
        0x66,
        0x67,
        0x68,
        0x69,
        0x6a,
        0x6b,
        0x6c,
        0x6d,
        0x6e,
        0x6f,
        0x70,
        0x71,
        0x72,
        0xfc,
        0x73,
        0xfd,
        0x1ffb,
        0x7fff0,
        0x1ffc,
        0x3ffc,
        0x22,
        0x7ffd,
        0x3,
        0x23,
        0x4,
        0x24,
        0x5,
        0x25,
        0x26,
        0x27,
        0x6,
        0x74,
        0x75,
        0x28,
        0x29,
        0x2a,
        0x7,
        0x2b,
        0x76,
        0x2c,
        0x8,
        0x9,
        0x2d,
        0x77,
        0x78,
        0x79,
        0x7a,
        0x7b,
        0x7ffe,
        0x7fc,
        0x3ffd,
        0x1ffd,
        0xffffffc,
        0xfffe6,
        0x3fffd2,
        0xfffe7,
        0xfffe8,
        0x3fffd3,
        0x3fffd4,
        0x3fffd5,
        0x7fffd9,
        0x3fffd6,
        0x7fffda,
        0x7fffdb,
        0x7fffdc,
        0x7fffdd,
        0x7fffde,
        0xffffeb,
        0x7fffdf,
        0xffffec,
        0xffffed,
        0x3fffd7,
        0x7fffe0,
        0xffffee,
        0x7fffe1,
        0x7fffe2,
        0x7fffe3,
        0x7fffe4,
        0x1fffdc,
        0x3fffd8,
        0x7fffe5,
        0x3fffd9,
        0x7fffe6,
        0x7fffe7,
        0xffffef,
        0x3fffda,
        0x1fffdd,
        0xfffe9,
        0x3fffdb,
        0x3fffdc,
        0x7fffe8,
        0x7fffe9,
        0x1fffde,
        0x7fffea,
        0x3fffdd,
        0x3fffde,
        0xfffff0,
        0x1fffdf,
        0x3fffdf,
        0x7fffeb,
        0x7fffec,
        0x1fffe0,
        0x1fffe1,
        0x3fffe0,
        0x1fffe2,
        0x7fffed,
        0x3fffe1,
        0x7fffee,
        0x7fffef,
        0xfffea,
        0x3fffe2,
        0x3fffe3,
        0x3fffe4,
        0x7ffff0,
        0x3fffe5,
        0x3fffe6,
        0x7ffff1,
        0x3ffffe0,
        0x3ffffe1,
        0xfffeb,
        0x7fff1,
        0x3fffe7,
        0x7ffff2,
        0x3fffe8,
        0x1ffffec,
        0x3ffffe2,
        0x3ffffe3,
        0x3ffffe4,
        0x7ffffde,
        0x7ffffdf,
        0x3ffffe5,
        0xfffff1,
        0x1ffffed,
        0x7fff2,
        0x1fffe3,
        0x3ffffe6,
        0x7ffffe0,
        0x7ffffe1,
        0x3ffffe7,
        0x7ffffe2,
        0xfffff2,
        0x1fffe4,
        0x1fffe5,
        0x3ffffe8,
        0x3ffffe9,
        0xffffffd,
        0x7ffffe3,
        0x7ffffe4,
        0x7ffffe5,
        0xfffec,
        0xfffff3,
        0xfffed,
        0x1fffe6,
        0x3fffe9,
        0x1fffe7,
        0x1fffe8,
        0x7ffff3,
        0x3fffea,
        0x3fffeb,
        0x1ffffee,
        0x1ffffef,
        0xfffff4,
        0xfffff5,
        0x3ffffea,
        0x7ffff4,
        0x3ffffeb,
        0x7ffffe6,
        0x3ffffec,
        0x3ffffed,
        0x7ffffe7,
        0x7ffffe8,
        0x7ffffe9,
        0x7ffffea,
        0x7ffffeb,
        0xffffffe,
        0x7ffffec,
        0x7ffffed,
        0x7ffffee,
        0x7ffffef,
        0x7fffff0,
        0x3ffffee,
        0x3fffffff
    ], a0b8 = [
        0xd,
        0x17,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x18,
        0x1e,
        0x1c,
        0x1c,
        0x1e,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x1e,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x1c,
        0x6,
        0xa,
        0xa,
        0xc,
        0xd,
        0x6,
        0x8,
        0xb,
        0xa,
        0xa,
        0x8,
        0xb,
        0x8,
        0x6,
        0x6,
        0x6,
        0x5,
        0x5,
        0x5,
        0x6,
        0x6,
        0x6,
        0x6,
        0x6,
        0x6,
        0x6,
        0x7,
        0x8,
        0xf,
        0x6,
        0xc,
        0xa,
        0xd,
        0x6,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0x8,
        0x7,
        0x8,
        0xd,
        0x13,
        0xd,
        0xe,
        0x6,
        0xf,
        0x5,
        0x6,
        0x5,
        0x6,
        0x5,
        0x6,
        0x6,
        0x6,
        0x5,
        0x7,
        0x7,
        0x6,
        0x6,
        0x6,
        0x5,
        0x6,
        0x7,
        0x6,
        0x5,
        0x5,
        0x6,
        0x7,
        0x7,
        0x7,
        0x7,
        0x7,
        0xf,
        0xb,
        0xe,
        0xd,
        0x1c,
        0x14,
        0x16,
        0x14,
        0x14,
        0x16,
        0x16,
        0x16,
        0x17,
        0x16,
        0x17,
        0x17,
        0x17,
        0x17,
        0x17,
        0x18,
        0x17,
        0x18,
        0x18,
        0x16,
        0x17,
        0x18,
        0x17,
        0x17,
        0x17,
        0x17,
        0x15,
        0x16,
        0x17,
        0x16,
        0x17,
        0x17,
        0x18,
        0x16,
        0x15,
        0x14,
        0x16,
        0x16,
        0x17,
        0x17,
        0x15,
        0x17,
        0x16,
        0x16,
        0x18,
        0x15,
        0x16,
        0x17,
        0x17,
        0x15,
        0x15,
        0x16,
        0x15,
        0x17,
        0x16,
        0x17,
        0x17,
        0x14,
        0x16,
        0x16,
        0x16,
        0x17,
        0x16,
        0x16,
        0x17,
        0x1a,
        0x1a,
        0x14,
        0x13,
        0x16,
        0x17,
        0x16,
        0x19,
        0x1a,
        0x1a,
        0x1a,
        0x1b,
        0x1b,
        0x1a,
        0x18,
        0x19,
        0x13,
        0x15,
        0x1a,
        0x1b,
        0x1b,
        0x1a,
        0x1b,
        0x18,
        0x15,
        0x15,
        0x1a,
        0x1a,
        0x1c,
        0x1b,
        0x1b,
        0x1b,
        0x14,
        0x18,
        0x14,
        0x15,
        0x16,
        0x15,
        0x15,
        0x17,
        0x16,
        0x16,
        0x19,
        0x19,
        0x18,
        0x18,
        0x1a,
        0x17,
        0x1a,
        0x1b,
        0x1a,
        0x1a,
        0x1b,
        0x1b,
        0x1b,
        0x1b,
        0x1b,
        0x1c,
        0x1b,
        0x1b,
        0x1b,
        0x1b,
        0x1b,
        0x1a,
        0x1e
    ];
function a0b9() {
    const hu = a0db, a = {
            'DheLE': function (c, d) {
                return c < d;
            },
            'aFHFx': function (c, d) {
                return c >= d;
            },
            'XIHbd': function (c, d) {
                return c & d;
            },
            'KcnJz': function (c, d) {
                return c >> d;
            },
            'Rjqoa': function (c, d) {
                return c + d;
            }
        }, b = [
            null,
            null,
            -0x1,
            0x0
        ];
    for (let c = 0x0; a[hu(0x612)](c, a0b7[hu(0xe0a)]); c++) {
        const d = a0b7[c], f = a0b8[c];
        let g = b;
        for (let h = f - 0x1; a[hu(0xf8c)](h, 0x0); h--) {
            const i = a[hu(0xcd1)](a[hu(0x652)](d, h), 0x1);
            g[i] === null && (g[i] = [
                null,
                null,
                -0x1,
                a[hu(0x8fb)](g[0x3], 0x1)
            ]), g = g[i];
        }
        g[0x2] = c;
    }
    return b;
}
const a0ba = a0b9();
function a0bb(a) {
    const hv = a0db, b = {
            'zKgsK': function (h, i) {
                return h >= i;
            },
            'MuGsV': function (h, i) {
                return h << i;
            },
            'iMgad': function (h, i) {
                return h === i;
            },
            'hedVy': hv(0xc4c),
            'qUxNs': function (h, i) {
                return h === i;
            },
            'KRBpQ': 'HPACK\x20Huffman\x20EOS\x20inside\x20string',
            'Dzvdf': function (h, i) {
                return h > i;
            },
            'giYrQ': function (h, i) {
                return h !== i;
            },
            'MGrpn': function (h, i) {
                return h - i;
            },
            'JbtAM': 'invalid\x20HPACK\x20Huffman\x20padding'
        }, c = [];
    let d = a0ba, f = 0x0, g = 0x0;
    for (const h of a) {
        for (let i = 0x7; b['zKgsK'](i, 0x0); i--) {
            const j = h >> i & 0x1;
            f = b[hv(0x4b9)](f, 0x1) | j, g += 0x1, d = d[j];
            if (b[hv(0xf57)](d, null))
                throw new Error(hv(0xae8));
            if (d[0x2] >= 0x0) {
                const k = b[hv(0xfe0)]['split']('|');
                let l = 0x0;
                while (!![]) {
                    switch (k[l++]) {
                    case '0':
                        d = a0ba;
                        continue;
                    case '1':
                        c[hv(0xe1c)](d[0x2]);
                        continue;
                    case '2':
                        g = 0x0;
                        continue;
                    case '3':
                        f = 0x0;
                        continue;
                    case '4':
                        if (b[hv(0x35d)](d[0x2], 0x100))
                            throw new Error(b['KRBpQ']);
                        continue;
                    }
                    break;
                }
            }
        }
    }
    if (b[hv(0xeee)](g, 0x7) || b[hv(0x1e6)](f, b[hv(0x9a5)](b[hv(0x4b9)](0x1, g), 0x1)))
        throw new Error(b[hv(0x314)]);
    return Buffer[hv(0x888)](c);
}
function a0bc(a, b, c) {
    const hw = a0db, d = {
            'xHsln': function (j, k) {
                return j >= k;
            },
            'PjcDn': 'truncated\x20HPACK\x20integer',
            'heXAc': function (j, k) {
                return j - k;
            },
            'jDotF': function (j, k) {
                return j << k;
            },
            'gOmiI': function (j, k) {
                return j & k;
            },
            'WyVRH': function (j, k) {
                return j < k;
            },
            'KpJOb': function (j, k) {
                return j * k;
            },
            'clmDd': function (j, k) {
                return j > k;
            },
            'TEYtM': hw(0x681)
        };
    if (d[hw(0x2ca)](b, a[hw(0xe0a)]))
        throw new Error(d[hw(0xa26)]);
    const f = a[b];
    b += 0x1;
    const g = d[hw(0x71e)](d[hw(0xc5e)](0x1, c), 0x1);
    let h = d[hw(0xb7c)](f, g);
    if (d[hw(0x1a7)](h, g))
        return [
            h,
            b
        ];
    let i = 0x0;
    while (!![]) {
        if (d[hw(0x2ca)](b, a[hw(0xe0a)]))
            throw new Error(d[hw(0xa26)]);
        const j = a[b];
        b += 0x1, h += d[hw(0x96f)](j & 0x7f, Math[hw(0x96e)](0x2, i));
        if (d[hw(0xb7c)](j, 0x80) === 0x0)
            return [
                h,
                b
            ];
        i += 0x7;
        if (d[hw(0x94e)](i, 0x1c))
            throw new Error(d['TEYtM']);
    }
}
function a0bd(a, b) {
    const hx = a0db, c = {
            'GSEeB': function (j, k) {
                return j >= k;
            },
            'fBRMD': hx(0x260),
            'BnHDQ': function (j, k) {
                return j(k);
            },
            'YCBGV': function (j, k) {
                return j & k;
            },
            'CRQDK': function (j, k, l, m) {
                return j(k, l, m);
            },
            'LUaiO': hx(0xb00),
            'zJREQ': function (j, k) {
                return j(k);
            }
        };
    if (c[hx(0xc6b)](b, a[hx(0xe0a)]))
        throw new Error(c[hx(0xbad)]);
    const d = c[hx(0xc3d)](Boolean, c[hx(0xc02)](a[b], 0x80)), [f, g] = c['CRQDK'](a0bc, a, b, 0x7), h = g + f;
    if (h > a[hx(0xe0a)])
        throw new Error(c[hx(0x392)]);
    const i = a['subarray'](g, h);
    return [
        d ? c['zJREQ'](a0bb, i) : i,
        h
    ];
}
class a0be {
    constructor() {
        const hy = a0db;
        this[hy(0x832)] = [], this[hy(0xa10)] = 0x0, this[hy(0xfa4)] = 0x1000;
    }
    [a0db(0x6d2)](a) {
        const hz = a0db, b = {
                'JvNTq': function (d, f) {
                    return d <= f;
                },
                'hcWTy': hz(0xbc0),
                'eiZsZ': function (d, f) {
                    return d - f;
                },
                'oOHgh': function (d, f) {
                    return d < f;
                },
                'KEWsf': function (d, f) {
                    return d >= f;
                },
                'KiZQm': 'HPACK\x20dynamic\x20index\x20out\x20of\x20range'
            };
        if (b[hz(0xdcb)](a, 0x0))
            throw new Error(b[hz(0xb51)]);
        if (a <= a0b6['length'])
            return a0b6[a - 0x1];
        const c = b[hz(0x556)](b['eiZsZ'](a, a0b6['length']), 0x1);
        if (b[hz(0x6b0)](c, 0x0) || b['KEWsf'](c, this['dynamic'][hz(0xe0a)]))
            throw new Error(b[hz(0x1001)]);
        return this[hz(0x832)][c];
    }
    ['add'](a, b) {
        const hA = a0db, c = {
                'zayLX': function (f, g) {
                    return f + g;
                },
                'TZzSD': 'utf8',
                'xEwMA': function (f, g) {
                    return f > g;
                }
            }, d = c[hA(0xd0b)](c[hA(0xd0b)](0x20, Buffer[hA(0xdd7)](a, c[hA(0x55f)])), Buffer['byteLength'](b, c[hA(0x55f)]));
        if (c[hA(0x996)](d, this[hA(0xfa4)])) {
            this[hA(0x832)] = [], this[hA(0xa10)] = 0x0;
            return;
        }
        while (this[hA(0x832)][hA(0xe0a)] > 0x0 && c[hA(0x996)](this[hA(0xa10)] + d, this[hA(0xfa4)])) {
            const [f, g] = this[hA(0x832)][hA(0xc1c)]();
            this['dynamicSize'] -= c[hA(0xd0b)](0x20 + Buffer[hA(0xdd7)](f, c[hA(0x55f)]), Buffer[hA(0xdd7)](g, c[hA(0x55f)]));
        }
        this[hA(0x832)]['unshift']([
            a,
            b
        ]), this['dynamicSize'] += d;
    }
    [a0db(0x970)](a) {
        const hB = a0db, b = {
                'LPCuW': function (f, g) {
                    return f < g;
                },
                'UPIDu': function (f, g) {
                    return f & g;
                },
                'qaLpH': function (f, g, h, i) {
                    return f(g, h, i);
                },
                'sKOes': function (f, g) {
                    return f & g;
                },
                'WaDht': function (f, g, h, i) {
                    return f(g, h, i);
                },
                'rAFEn': function (f, g, h) {
                    return f(g, h);
                },
                'vGnwI': 'utf8',
                'Ijksv': function (f, g) {
                    return f & g;
                },
                'SNkFU': function (f, g, h, i) {
                    return f(g, h, i);
                },
                'ATbXc': function (f, g) {
                    return f > g;
                },
                'xWqlU': hB(0xe71),
                'cUMXe': function (f, g) {
                    return f > g;
                },
                'kkEUu': function (f, g) {
                    return f + g;
                },
                'LULdJ': function (f, g) {
                    return f + g;
                }
            }, c = [];
        let d = 0x0;
        while (b[hB(0x851)](d, a[hB(0xe0a)])) {
            const f = a[d];
            if (b[hB(0xabe)](f, 0x80)) {
                let j;
                [j, d] = b[hB(0xbfc)](a0bc, a, d, 0x7), c['push'](this[hB(0x6d2)](j));
                continue;
            }
            if (b['sKOes'](f, 0x40)) {
                let k, l;
                [k, d] = b[hB(0x368)](a0bc, a, d, 0x6);
                if (k)
                    l = this['tableEntry'](k)[0x0];
                else {
                    let o;
                    [o, d] = b[hB(0x5d8)](a0bd, a, d), l = o[hB(0x5de)](hB(0x3fc))[hB(0xe27)]();
                }
                let m;
                [m, d] = a0bd(a, d);
                const n = m[hB(0x5de)](b[hB(0x462)]);
                this['add'](l, n), c[hB(0xe1c)]([
                    l,
                    n
                ]);
                continue;
            }
            if (b['Ijksv'](f, 0x20)) {
                let p;
                [p, d] = b['SNkFU'](a0bc, a, d, 0x5);
                if (b['ATbXc'](p, 0x1000))
                    throw new Error(b[hB(0x188)]);
                this['maxSize'] = p;
                while (b['cUMXe'](this[hB(0x832)]['length'], 0x0) && this[hB(0xa10)] > p) {
                    const [q, r] = this[hB(0x832)]['pop']();
                    this[hB(0xa10)] -= b[hB(0x340)](b[hB(0x3d9)](0x20, Buffer[hB(0xdd7)](q, b['vGnwI'])), Buffer[hB(0xdd7)](r, b[hB(0x462)]));
                }
                continue;
            }
            let g, h;
            [g, d] = b[hB(0x117)](a0bc, a, d, 0x4);
            if (g)
                h = this['tableEntry'](g)[0x0];
            else {
                let s;
                [s, d] = b[hB(0x5d8)](a0bd, a, d), h = s[hB(0x5de)](b[hB(0x462)])['toLowerCase']();
            }
            let i;
            [i, d] = b['rAFEn'](a0bd, a, d), c[hB(0xe1c)]([
                h,
                i[hB(0x5de)](hB(0x3fc))
            ]);
        }
        return c;
    }
}
function a0bf(a, b, c) {
    const hC = a0db, d = {
            'DiyKY': function (h, i) {
                return h - i;
            },
            'rxZHx': function (h, i) {
                return h << i;
            },
            'PpbgK': function (h, i) {
                return h < i;
            },
            'NJJDv': function (h, i) {
                return h | i;
            },
            'wWzcl': function (h, i) {
                return h & i;
            },
            'VhFmX': function (h, i) {
                return h / i;
            }
        }, f = d[hC(0xdbc)](d[hC(0x18a)](0x1, b), 0x1);
    if (d[hC(0x520)](a, f))
        return Buffer[hC(0x888)]([d['NJJDv'](c, a)]);
    const g = [c | f];
    a -= f;
    while (a >= 0x80) {
        g[hC(0xe1c)](d[hC(0x2b2)](a, 0x7f) | 0x80), a = Math[hC(0xe53)](d[hC(0x1005)](a, 0x80));
    }
    return g['push'](a), Buffer[hC(0x888)](g);
}
function a0bg(a) {
    const hD = a0db, b = {
            'YANec': function (d, f, g, h) {
                return d(f, g, h);
            }
        }, c = Buffer[hD(0x888)](a, 'utf8');
    return Buffer[hD(0xba3)]([
        b[hD(0xf1e)](a0bf, c[hD(0xe0a)], 0x7, 0x0),
        c
    ]);
}
function a0bh(a) {
    const hE = a0db, b = {
            'CllaB': function (d, f) {
                return d === f;
            },
            'aTXfF': hE(0xf85),
            'zmHdK': hE(0xfae),
            'tmerl': function (d, f) {
                return d === f;
            },
            'teUlg': hE(0x6b2),
            'qWanc': function (d, f) {
                return d === f;
            },
            'jNqrM': '206',
            'cwHhi': function (d, f) {
                return d === f;
            },
            'Fwhnp': function (d, f) {
                return d === f;
            },
            'luUnb': hE(0x228),
            'WZBtS': function (d, f) {
                return d === f;
            },
            'TSbnE': hE(0xa37),
            'myRcD': hE(0xfde),
            'wOUMg': function (d, f) {
                return d === f;
            },
            'cdlDf': '500',
            'TNdFE': function (d, f, g, h) {
                return d(f, g, h);
            },
            'fsETo': function (d, f) {
                return d(f);
            },
            'ZvZCv': function (d, f) {
                return d(f);
            }
        }, c = [];
    for (const [d, f] of a) {
        if (b['CllaB'](d, b[hE(0xb28)]) && f === b[hE(0x63b)])
            c[hE(0xe1c)](0x88);
        else {
            if (b['tmerl'](d, b[hE(0xb28)]) && b['CllaB'](f, b['teUlg']))
                c[hE(0xe1c)](0x89);
            else {
                if (b[hE(0x4b8)](d, hE(0xf85)) && f === b[hE(0x81f)])
                    c[hE(0xe1c)](0x8a);
                else {
                    if (b['cwHhi'](d, b[hE(0xb28)]) && b[hE(0x2f2)](f, b[hE(0x451)]))
                        c[hE(0xe1c)](0x8b);
                    else {
                        if (b[hE(0x50c)](d, b[hE(0xb28)]) && f === b[hE(0xf9f)])
                            c[hE(0xe1c)](0x8c);
                        else {
                            if (b[hE(0x4b8)](d, b['aTXfF']) && b['qWanc'](f, b[hE(0x200)]))
                                c[hE(0xe1c)](0x8d);
                            else
                                b[hE(0x104c)](d, ':status') && b['wOUMg'](f, b[hE(0xaa5)]) ? c['push'](0x8e) : (c[hE(0xe1c)](...b[hE(0x1f7)](a0bf, 0x0, 0x4, 0x0)), c['push'](...b[hE(0xe4d)](a0bg, d)), c[hE(0xe1c)](...b[hE(0xbb9)](a0bg, f)));
                        }
                    }
                }
            }
        }
    }
    return Buffer[hE(0x888)](c);
}
class a0bi {
    constructor() {
        const hF = a0db;
        this[hF(0xeba)] = [];
    }
    ['alloc'](a) {
        const hG = a0db, b = {
                'eYKOK': function (d, f) {
                    return d < f;
                }
            }, c = this[hG(0xeba)][hG(0xe0a)];
        for (let d = 0x0; b['eYKOK'](d, a); d++) {
            this[hG(0xeba)][hG(0xe1c)](0x0n);
        }
        return c;
    }
    [a0db(0xa94)](a, b, c, d) {
        const hH = a0db, f = {
                'INtNY': function (j, k) {
                    return j - k;
                },
                'XecXf': function (j, k) {
                    return j & k;
                },
                'wVBZP': function (j, k) {
                    return j << k;
                },
                'jMLkT': function (j, k) {
                    return j | k;
                },
                'aoAxg': function (j, k) {
                    return j(k);
                },
                'ZTpfQ': function (j, k) {
                    return j << k;
                }
            }, g = f['INtNY'](b, a) - 0x1, h = f[hH(0x140)](f[hH(0xfab)](BigInt(g), 0x2n), 0xfffffffcn), i = f[hH(0xddc)](f['aoAxg'](BigInt, f[hH(0x140)](c, 0xffff)), f[hH(0x2bf)](f[hH(0xc64)](BigInt, f[hH(0x140)](d, 0xffff)), 0x10n));
        this[hH(0xeba)][a] = h | i << 0x20n;
    }
    [a0db(0x37b)](a, b, c) {
        const hI = a0db, d = {
                'HLHuO': function (g, h) {
                    return g << h;
                },
                'lyEkS': function (g, h) {
                    return g(h);
                },
                'xZmQE': function (g, h) {
                    return g | h;
                },
                'tLuPh': function (g, h) {
                    return g & h;
                },
                'NqZBu': function (g, h) {
                    return g << h;
                },
                'mYpph': function (g, h) {
                    return g(h);
                }
            }, f = d[hI(0xd98)](0xffn, d[hI(0x1f5)](BigInt, b * 0x8));
        this[hI(0xeba)][a] = d['xZmQE'](d[hI(0x7f6)](this[hI(0xeba)][a], ~f), d['NqZBu'](d['mYpph'](BigInt, c & 0xff), BigInt(b * 0x8)));
    }
    ['setU16'](a, b, c) {
        const hJ = a0db, d = {
                'EfJkQ': function (g, h) {
                    return g << h;
                },
                'BJRIR': function (g, h) {
                    return g(h);
                },
                'rtVLZ': function (g, h) {
                    return g * h;
                },
                'LGjwz': function (g, h) {
                    return g | h;
                },
                'VzKic': function (g, h) {
                    return g & h;
                },
                'kxKRB': function (g, h) {
                    return g(h);
                },
                'SxWZA': function (g, h) {
                    return g & h;
                },
                'GmWNb': function (g, h) {
                    return g * h;
                }
            }, f = d[hJ(0xb75)](0xffffn, d['BJRIR'](BigInt, d['rtVLZ'](b, 0x8)));
        this['words'][a] = d[hJ(0x29a)](d[hJ(0x272)](this['words'][a], ~f), d[hJ(0xb75)](d[hJ(0xff7)](BigInt, d[hJ(0x525)](c, 0xffff)), BigInt(d[hJ(0x15e)](b, 0x8))));
    }
    ['setU32'](a, b, c) {
        const hK = a0db, d = {
                'YcHgH': function (g, h) {
                    return g(h);
                },
                'bDuFp': function (g, h) {
                    return g * h;
                },
                'tPpSX': function (g, h) {
                    return g & h;
                },
                'yuYAE': function (g, h) {
                    return g << h;
                },
                'yeMur': function (g, h) {
                    return g * h;
                }
            }, f = 0xffffffffn << d[hK(0x2a2)](BigInt, d[hK(0x7db)](b, 0x8));
        this[hK(0xeba)][a] = d['tPpSX'](this[hK(0xeba)][a], ~f) | d[hK(0x6fe)](d[hK(0x2a2)](BigInt, c & 0xffffffff), d[hK(0x2a2)](BigInt, d['yeMur'](b, 0x8)));
    }
    [a0db(0x962)](a, b) {
        const hL = a0db, c = {
                'wJgtR': function (d, f) {
                    return d & f;
                }
            };
        this[hL(0xeba)][a] = c[hL(0xb8f)](BigInt(b), 0xffffffffffffffffn);
    }
    ['writeBytes'](a, b, c = ![]) {
        const hM = a0db, d = {
                'zbPsE': function (m, n) {
                    return m === n;
                },
                'KXHme': hM(0x3fc),
                'hZmRU': function (m, n) {
                    return m % n;
                },
                'QtNIl': function (m, n) {
                    return m - n;
                },
                'BllSN': function (m, n) {
                    return m & n;
                },
                'pbLpq': function (m, n) {
                    return m | n;
                },
                'CUCIK': function (m, n) {
                    return m << n;
                }
            }, f = d['zbPsE'](typeof b, hM(0xcaa)) ? Buffer[hM(0x888)](b, d[hM(0xa5a)]) : b, g = f[hM(0xe0a)] + (c ? 0x1 : 0x0), h = this[hM(0xfc1)](Math[hM(0x294)](g / 0x8));
        for (let m = 0x0; m < f['length']; m++) {
            this[hM(0x37b)](h + Math['floor'](m / 0x8), d['hZmRU'](m, 0x8), f[m]);
        }
        const j = d[hM(0x5d3)](h - a, 0x1), k = d[hM(0x3b6)](d[hM(0x6d8)](d[hM(0x625)](BigInt(j), 0x2n), 0x1n), 0xffffffffn), l = d[hM(0x6d8)](0x2n, d[hM(0x625)](BigInt(g & 0x1fffffff), 0x3n));
        this[hM(0xeba)][a] = d['pbLpq'](k, l << 0x20n);
    }
    ['writeTextList'](a, b) {
        const hN = a0db, c = {
                'OeXEd': function (g, h) {
                    return g - h;
                },
                'clCcc': function (g, h) {
                    return g | h;
                },
                'DSSZx': function (g, h) {
                    return g & h;
                },
                'snSLk': function (g, h) {
                    return g << h;
                },
                'tfTav': function (g, h) {
                    return g(h);
                },
                'zSaQQ': function (g, h) {
                    return g < h;
                },
                'UUGtV': function (g, h) {
                    return g + h;
                }
            };
        if (!b['length']) {
            this['words'][a] = 0x0n;
            return;
        }
        const d = this[hN(0xfc1)](b['length']), f = c['OeXEd'](d, a) - 0x1;
        this[hN(0xeba)][a] = c[hN(0x382)](c[hN(0x29b)](c[hN(0x382)](c[hN(0x5d0)](c[hN(0xff4)](BigInt, f), 0x2n), 0x1n), 0xffffffffn), (0x6n | c['snSLk'](BigInt(b[hN(0xe0a)]), 0x3n)) << 0x20n);
        for (let g = 0x0; c['zSaQQ'](g, b[hN(0xe0a)]); g++) {
            this[hN(0xa3d)](c[hN(0xaff)](d, g), b[g], !![]);
        }
    }
    [a0db(0xc7c)](a, b, c, d, f) {
        const hO = a0db, g = {
                'ckVmF': function (m, n) {
                    return m + n;
                },
                'HKHSz': function (m, n) {
                    return m * n;
                },
                'mIQBr': function (m, n) {
                    return m - n;
                },
                'BQeNH': function (m, n) {
                    return m - n;
                },
                'hukgl': function (m, n) {
                    return m | n;
                },
                'gceBG': function (m, n) {
                    return m & n;
                },
                'YuqXd': function (m, n) {
                    return m | n;
                },
                'VMqfE': function (m, n) {
                    return m << n;
                },
                'ITwdC': function (m, n) {
                    return m << n;
                },
                'JTBho': function (m, n) {
                    return m(n);
                },
                'wNLZy': function (m, n) {
                    return m | n;
                },
                'akDVh': function (m, n) {
                    return m(n);
                },
                'tJWPC': function (m, n) {
                    return m << n;
                },
                'kjnyT': function (m, n) {
                    return m(n);
                },
                'rgtwe': function (m, n) {
                    return m < n;
                },
                'RZTOB': function (m, n, o) {
                    return m(n, o);
                },
                'ucDOk': function (m, n) {
                    return m * n;
                }
            }, h = this[hO(0xfc1)](0x1), j = g['ckVmF'](c, d), k = this[hO(0xfc1)](g[hO(0xc78)](b, j)), l = g[hO(0x152)](g[hO(0xe64)](h, a), 0x1);
        this[hO(0xeba)][a] = g[hO(0x905)](g[hO(0xf33)](g['YuqXd'](g[hO(0x5d5)](BigInt(l), 0x2n), 0x1n), 0xffffffffn), g[hO(0x587)](g[hO(0x905)](g[hO(0x587)](g[hO(0xb19)](BigInt, b) * g[hO(0xb19)](BigInt, j), 0x3n), 0x7n), 0x20n)), this[hO(0xeba)][h] = g['wNLZy'](g[hO(0x5d5)](g[hO(0xc11)](BigInt, b), 0x2n), g[hO(0x5d5)](BigInt(c), 0x20n)) | g[hO(0x5cd)](g['kjnyT'](BigInt, d), 0x30n);
        for (let m = 0x0; g[hO(0xdec)](m, b); m++) {
            g[hO(0x1cf)](f, m, g[hO(0xa5c)](k, g['ucDOk'](m, j)));
        }
    }
    [a0db(0x1ea)]() {
        const hP = a0db, a = {
                'pqlEO': function (d, f) {
                    return d * f;
                },
                'sowru': function (d, f) {
                    return d < f;
                },
                'jxPZo': function (d, f) {
                    return d & f;
                }
            }, b = Buffer[hP(0xfc1)](0x8);
        b['writeUInt32LE'](0x0, 0x0), b[hP(0x504)](this[hP(0xeba)][hP(0xe0a)], 0x4);
        const c = Buffer[hP(0xfc1)](a[hP(0x1054)](this['words']['length'], 0x8));
        for (let d = 0x0; a[hP(0xbe7)](d, this['words'][hP(0xe0a)]); d++) {
            c['writeBigUInt64LE'](a[hP(0xfb3)](this[hP(0xeba)][d], 0xffffffffffffffffn), d * 0x8);
        }
        return Buffer[hP(0xba3)]([
            b,
            c
        ]);
    }
}
function a0bj(a) {
    const hQ = a0db, b = new a0bi(), c = b[hQ(0xfc1)](0x1), d = b[hQ(0xfc1)](0x1), f = b[hQ(0xfc1)](0x1);
    b[hQ(0xa94)](c, d, 0x1, 0x1), b[hQ(0x3f6)](d, 0x0, 0x8);
    const g = b[hQ(0xfc1)](0x1);
    return b[hQ(0xfc1)](0x1), b[hQ(0xa94)](f, g, 0x1, 0x1), b[hQ(0xa0c)](g, 0x0, a), b['finish']();
}
function a0bk(a, b, c, d, f, g) {
    const hR = a0db, h = {
            'yIDpq': function (H, I) {
                return H | I;
            },
            'aFoMH': function (H, I) {
                return H & I;
            },
            'IVjJe': function (H, I) {
                return H | I;
            },
            'jDkVU': hR(0x641),
            'zoCgZ': hR(0x78e),
            'EHSKd': hR(0x8a9)
        }, i = new a0bi(), j = i[hR(0xfc1)](0x1), k = i[hR(0xfc1)](0x1), l = i[hR(0xfc1)](0x1);
    i[hR(0xa94)](j, k, 0x1, 0x1), i['setU16'](k, 0x0, 0x2);
    const m = i['alloc'](0x1), n = i[hR(0xfc1)](0x1);
    i[hR(0xfc1)](0x1);
    const o = i[hR(0xfc1)](0x1), p = i['alloc'](0x1);
    i[hR(0xfc1)](0x1), i['structPtr'](l, m, 0x3, 0x3), i[hR(0xa0c)](m, 0x0, a), i['setU64'](n, 0xf71695ec7fe85497n);
    const q = i['alloc'](0x1), r = i['alloc'](0x1);
    i[hR(0xa94)](o, q, 0x1, 0x1), i[hR(0x3f6)](q, 0x4, 0x1);
    const s = i['alloc'](0x1);
    i['alloc'](0x1), i[hR(0xa94)](r, s, 0x1, 0x1), i[hR(0xa0c)](s, 0x0, b);
    const t = i[hR(0xfc1)](0x1);
    i[hR(0xfc1)](0x1), i['structPtr'](p, t, 0x0, 0x2);
    const u = i[hR(0xfc1)](0x1), v = i[hR(0xfc1)](0x1), w = i[hR(0xfc1)](0x1), x = i[hR(0xfc1)](0x1);
    i['structPtr'](t, u, 0x1, 0x3), i[hR(0x37b)](u, 0x0, g);
    const y = i['alloc'](0x1), z = i[hR(0xfc1)](0x1);
    i[hR(0xa94)](v, y, 0x0, 0x2), i[hR(0xa3d)](y, c, !![]), i[hR(0xa3d)](z, d), i[hR(0xa3d)](w, f);
    const A = i[hR(0xfc1)](0x1), B = i[hR(0xfc1)](0x1);
    i[hR(0xfc1)](0x1), i[hR(0xa94)](x, A, 0x1, 0x2);
    const C = i[hR(0xfc1)](0x1), D = i[hR(0xfc1)](0x1), E = i['alloc'](0x1), F = i[hR(0xfc1)](0x1);
    i[hR(0xa94)](B, C, 0x0, 0x4);
    const G = a0k[hR(0x586)](0x10);
    return G[0x6] = h[hR(0xd8b)](h[hR(0x7d3)](G[0x6], 0xf), 0x40), G[0x8] = h['IVjJe'](h['aFoMH'](G[0x8], 0x3f), 0x80), i['writeBytes'](C, G), i[hR(0xdc3)](D, [
        hR(0x7fc),
        h[hR(0xc95)]
    ]), i[hR(0xa3d)](E, h[hR(0x115)], !![]), i[hR(0xa3d)](F, h[hR(0xda4)], !![]), i[hR(0x1ea)]();
}
function a0bl(a) {
    const hS = a0db, b = {
            'EBuWZ': function (f, g) {
                return f >= g;
            },
            'AbwOn': function (f, g) {
                return f - g;
            },
            'igluS': function (f, g) {
                return f + g;
            },
            'IxiAs': function (f, g) {
                return f + g;
            },
            'MOENK': function (f, g) {
                return f < g;
            },
            'SIBoN': function (f, g) {
                return f < g;
            },
            'GbpFC': function (f, g) {
                return f * g;
            },
            'rLuAa': function (f, g) {
                return f + g;
            },
            'VFEbB': function (f, g) {
                return f * g;
            },
            'hCewB': function (f, g) {
                return f !== g;
            }
        }, c = [];
    let d = 0x0;
    while (b[hS(0xacd)](b['AbwOn'](a['length'], d), 0x8)) {
        const f = a[hS(0xf26)](d), g = a[hS(0xf26)](b[hS(0x707)](d, 0x4)), h = b[hS(0x9d2)](f, 0x1);
        let j = b['IxiAs'](h, 0x1), k = j * 0x4;
        k % 0x8 && (k += 0x4);
        if (b[hS(0x881)](a['length'] - d, k))
            break;
        const l = [g];
        for (let n = 0x1; b[hS(0x3f3)](n, h); n++) {
            l[hS(0xe1c)](a[hS(0xf26)](b[hS(0x707)](d, 0x4) + b[hS(0x510)](n, 0x4)));
        }
        const m = b[hS(0x55d)](k, b[hS(0x355)](l[hS(0x814)]((o, p) => o + p, 0x0), 0x8));
        if (b['SIBoN'](b[hS(0xa30)](a[hS(0xe0a)], d), m))
            break;
        if (b['hCewB'](h, 0x1))
            throw new Error(hS(0x9cc));
        c[hS(0xe1c)](a[hS(0xaa8)](d + k, d + m)), d += m;
    }
    return [
        c,
        a[hS(0xaa8)](d)
    ];
}
function a0bm(a, b) {
    const hT = a0db, c = {
            'LJDlG': function (j, k) {
                return j >= k;
            },
            'rMIQC': hT(0x384),
            'YsxPp': function (j, k) {
                return j & k;
            },
            'dUVbn': 'expected\x20Cap\x27n\x20Proto\x20struct\x20pointer',
            'eICPP': function (j, k) {
                return j >> k;
            },
            'gxMAI': function (j, k) {
                return j + k;
            },
            'ksgmZ': function (j, k) {
                return j(k);
            },
            'dHNiW': function (j, k) {
                return j(k);
            },
            'zplXz': function (j, k) {
                return j & k;
            },
            'yfmfl': function (j, k) {
                return j < k;
            }
        };
    if (c['LJDlG'](b, a[hT(0xe0a)]))
        throw new Error(c[hT(0xdff)]);
    const d = a[b];
    if (c[hT(0x48b)](d, 0x3n) !== 0x0n)
        throw new Error(c[hT(0xaf4)]);
    let f = c['eICPP'](d, 0x2n) & 0x3fffffffn;
    f & 0x20000000n && (f -= 0x40000000n);
    const g = c[hT(0x764)](c[hT(0x764)](b, 0x1), c['ksgmZ'](Number, f)), h = c[hT(0x5e1)](Number, c[hT(0x48b)](d >> 0x20n, 0xffffn)), i = c['ksgmZ'](Number, c[hT(0x203)](d >> 0x30n, 0xffffn));
    if (c[hT(0x7bc)](g, 0x0) || g + h + i > a['length'])
        throw new Error(c[hT(0xdff)]);
    return [
        g,
        h,
        i
    ];
}
function a0bn(a) {
    const hU = a0db, b = {
            'GcScc': function (d, f) {
                return d <= f;
            }
        }, c = [];
    for (let d = 0x0; b['GcScc'](d + 0x8, a[hU(0xe0a)]); d += 0x8) {
        c['push'](a[hU(0xbe4)](d));
    }
    return c;
}
function a0bo(a, b) {
    const hV = a0db, c = {
            'lYlmr': function (p, q) {
                return p >= q;
            },
            'NkmPe': function (p, q) {
                return p !== q;
            },
            'QeaWi': function (p, q) {
                return p & q;
            },
            'eDCtp': function (p, q) {
                return p >> q;
            },
            'tGJEO': function (p, q) {
                return p + q;
            },
            'fTrYn': function (p, q) {
                return p(q);
            },
            'YJbsw': function (p, q) {
                return p(q);
            },
            'KiyAy': function (p, q) {
                return p < q;
            },
            'ziuDi': function (p, q) {
                return p !== q;
            },
            'blRuw': function (p, q) {
                return p(q);
            },
            'cXTlk': function (p, q) {
                return p & q;
            },
            'fVQPj': function (p, q) {
                return p(q);
            },
            'PMotK': function (p, q) {
                return p & q;
            },
            'fUgeF': function (p, q) {
                return p < q;
            },
            'FWnbG': function (p, q) {
                return p * q;
            },
            'ULyBr': function (p, q, r) {
                return p(q, r);
            },
            'gCnFE': function (p, q, r) {
                return p(q, r);
            },
            'CoCrY': function (p, q) {
                return p + q;
            },
            'NrAVs': function (p, q) {
                return p + q;
            }
        };
    if (c[hV(0x112)](b, a[hV(0xe0a)]))
        return null;
    const d = a[b];
    if (c['NkmPe'](c['QeaWi'](d, 0x3n), 0x1n) || c[hV(0x2a1)](d >> 0x20n, 0x7n) !== 0x7n)
        return null;
    let f = c[hV(0x9a8)](d, 0x2n) & 0x3fffffffn;
    c['QeaWi'](f, 0x20000000n) && (f -= 0x40000000n);
    const g = c[hV(0x375)](c['tGJEO'](b, 0x1), c[hV(0x1025)](Number, f)), h = c['YJbsw'](Number, d >> 0x23n);
    if (c['KiyAy'](g, 0x0) || g >= a[hV(0xe0a)])
        return null;
    const j = a[g];
    if (c[hV(0x102e)](j & 0x3n, 0x0n))
        return null;
    const k = c[hV(0x325)](Number, c[hV(0x3b7)](c['eDCtp'](j, 0x20n), 0xffffn)), l = c[hV(0xc82)](Number, j >> 0x30n & 0xffffn), m = c['blRuw'](Number, c[hV(0xcbb)](j >> 0x2n, 0x3fffffffn)), n = k + l;
    if (c[hV(0xd06)](l, 0x2) || n === 0x0 || n * m !== h)
        return null;
    if (c['tGJEO'](g, 0x1) + n * m > a[hV(0xe0a)])
        return null;
    const o = [];
    for (let p = 0x0; p < m; p++) {
        const q = c['tGJEO'](g, 0x1) + c[hV(0x1040)](p, n);
        o[hV(0xe1c)]([
            c[hV(0x1007)](a0bp, a, c[hV(0x375)](q, k)),
            c[hV(0x60a)](a0bp, a, c['CoCrY'](c[hV(0x8fa)](q, k), 0x1))
        ]);
    }
    return o;
}
function a0bp(a, b) {
    const hW = a0db, c = {
            'Teemg': function (m, n) {
                return m >= n;
            },
            'XdQMe': function (m, n) {
                return m !== n;
            },
            'IWZwW': function (m, n) {
                return m & n;
            },
            'fhdET': function (m, n) {
                return m >> n;
            },
            'RXTxb': function (m, n) {
                return m + n;
            },
            'cwQeC': function (m, n) {
                return m(n);
            },
            'UVvzb': function (m, n) {
                return m & n;
            },
            'cHaBm': function (m, n) {
                return m >> n;
            },
            'TbpzJ': function (m, n) {
                return m !== n;
            },
            'DbEhv': function (m, n) {
                return m > n;
            },
            'pIunZ': function (m, n) {
                return m * n;
            },
            'RBybC': function (m, n) {
                return m < n;
            },
            'YXtoH': function (m, n) {
                return m + n;
            }
        };
    if (c[hW(0x820)](b, a[hW(0xe0a)]))
        return '';
    const d = a[b];
    if (c[hW(0x6ba)](d & 0x3n, 0x1n))
        return '';
    let f = c['IWZwW'](c[hW(0xe6b)](d, 0x2n), 0x3fffffffn);
    f & 0x20000000n && (f -= 0x40000000n);
    const g = c['RXTxb'](c[hW(0x1e1)](b, 0x1), c['cwQeC'](Number, f)), h = c[hW(0x471)](Number, c['UVvzb'](d >> 0x20n, 0x7n)), j = c['cwQeC'](Number, c[hW(0x8cf)](d, 0x23n)), k = Math[hW(0x294)](j / 0x8);
    if (c[hW(0xdf8)](h, 0x2) || g < 0x0 || c[hW(0x236)](c[hW(0x1e1)](g, k), a['length']))
        return '';
    const l = Buffer['alloc'](c[hW(0xaec)](k, 0x8));
    for (let m = 0x0; c[hW(0xb18)](m, k); m++) {
        l[hW(0x4bf)](c[hW(0xba4)](a[c[hW(0xfd8)](g, m)], 0xffffffffffffffffn), m * 0x8);
    }
    return l['subarray'](0x0, j)[hW(0x5de)](hW(0x3fc))[hW(0xade)](/\0+$/, '');
}
function a0bq(a) {
    const hX = a0db, b = {
            'hQVTA': function (u, v) {
                return u % v;
            },
            'ejIFd': function (u, v) {
                return u < v;
            },
            'DZdWe': hX(0xa63),
            'UpChD': function (u, v) {
                return u(v);
            },
            'vRPFZ': function (u, v, w) {
                return u(v, w);
            },
            'NTccn': function (u, v) {
                return u !== v;
            },
            'uxeSj': function (u, v) {
                return u & v;
            },
            'IxsBD': hX(0xd7a),
            'kDoNJ': function (u, v, w) {
                return u(v, w);
            },
            'TqQns': function (u, v) {
                return u + v;
            },
            'pmTVc': function (u, v) {
                return u & v;
            },
            'OYAIX': function (u, v) {
                return u === v;
            },
            'uVxek': function (u, v, w) {
                return u(v, w);
            },
            'aUVIF': function (u, v) {
                return u + v;
            },
            'hztMx': function (u, v, w) {
                return u(v, w);
            },
            'hKLwz': hX(0xeb0),
            'gYJXW': hX(0x9ee),
            'JMZnO': function (u, v, w) {
                return u(v, w);
            },
            'FbgPF': function (u, v) {
                return u + v;
            },
            'LvVbb': function (u, v, w) {
                return u(v, w);
            },
            'ZBuzu': function (u, v) {
                return u > v;
            },
            'VKqgP': function (u, v) {
                return u(v);
            },
            'mmFoT': function (u, v, w) {
                return u(v, w);
            },
            'glRGN': function (u, v, w) {
                return u(v, w);
            },
            'tNWCn': function (u, v, w) {
                return u(v, w);
            },
            'TUgdG': function (u, v) {
                return u || v;
            }
        };
    if (b[hX(0x667)](a[hX(0xe0a)], 0x8) || b[hX(0xf30)](a[hX(0xe0a)], 0x10))
        throw new Error(b['DZdWe']);
    const c = b[hX(0x782)](a0bn, a);
    let d, f, g;
    [d, f, g] = b['vRPFZ'](a0bm, c, 0x0);
    if (f < 0x1 || b['NTccn'](b[hX(0x7e2)](c[d], 0xffffn), 0x3n))
        throw new Error(b[hX(0xa9f)]);
    const [h, i, j] = b[hX(0xf40)](a0bm, c, b['TqQns'](d, f)), k = b[hX(0x782)](Number, b[hX(0x2d2)](c[h] >> 0x30n, 0xffffn));
    if (b[hX(0x9f8)](k, 0x4)) {
        const [u, v] = b['uVxek'](a0bm, c, b[hX(0x6a0)](h, i));
        return {
            'ok': ![],
            'error': b[hX(0xcff)](a0bp, c, u + v) || b['hKLwz']
        };
    }
    if (b['NTccn'](k, 0x0))
        return {
            'ok': ![],
            'error': b[hX(0x6a0)](b[hX(0x5a1)], k)
        };
    const [l, m, n] = b[hX(0xc1f)](a0bm, c, b[hX(0x5da)](h, i));
    if (!n)
        return {
            'ok': ![],
            'error': hX(0x1f1)
        };
    const o = c[b[hX(0x6a0)](l, m)];
    if (b[hX(0x7e2)](o, 0x3n) === 0x3n)
        return {
            'ok': ![],
            'bootstrap': !![]
        };
    let p, q, r;
    [p, q, r] = b['vRPFZ'](a0bm, c, l + m);
    b[hX(0x9f8)](q, 0x0) && b[hX(0x9f8)](r, 0x1) && ([p, q, r] = b[hX(0x3ef)](a0bm, c, b[hX(0x5da)](p, q)));
    const s = b['ZBuzu'](q, 0x0) ? b[hX(0x7ef)](Number, b[hX(0x2d2)](c[p], 0xffffn)) : 0x0;
    if (s === 0x1) {
        const [w, x] = b[hX(0xec3)](a0bm, c, p + q), y = b[hX(0xf6c)](a0bp, c, b[hX(0x9e6)](b[hX(0x9e6)](w, x), 0x1));
        return {
            'ok': !![],
            'location': y
        };
    }
    const t = b[hX(0x7be)](a0bp, c, b['TqQns'](p, q));
    return {
        'ok': ![],
        'error': b[hX(0xbf1)](t, b[hX(0x9d9)])
    };
}
function a0br(a) {
    const hY = a0db, b = {
            'eSfhl': 'empty\x20Cap\x27n\x20Proto\x20ConnectRequest',
            'lyDgR': function (h, i, j) {
                return h(i, j);
            },
            'vdesr': hY(0x8a8),
            'EcvJc': function (h, i) {
                return h + i;
            },
            'IpqgD': function (h, i) {
                return h(i);
            },
            'mnhMa': function (h, i) {
                return h & i;
            },
            'DkXYv': function (h, i, j) {
                return h(i, j);
            },
            'ftTyP': function (h, i) {
                return h + i;
            }
        }, c = a0bn(a);
    if (!c[hY(0xe0a)])
        throw new Error(b[hY(0x8d3)]);
    let d, f, g;
    [d, f, g] = b[hY(0x844)](a0bm, c, 0x0);
    if (f < 0x1 || g < 0x2)
        throw new Error(b[hY(0x835)]);
    return {
        'dest': a0bp(c, b[hY(0xd95)](d, f)),
        'type': b[hY(0xe38)](Number, b[hY(0x634)](c[d], 0xffffn)),
        'metadata': b[hY(0xa7c)](a0bo, c, b[hY(0x1e7)](d, f) + 0x1) || []
    };
}
function a0bs(a, b) {
    const hZ = a0db, c = {
            'clvMM': function (h, i) {
                return h + i;
            },
            'FHMJy': function (h, i) {
                return h || i;
            },
            'ehUxs': function (h, i) {
                return h + i;
            }
        }, d = new a0bi(), f = d[hZ(0xfc1)](0x1), g = d[hZ(0xfc1)](0x2);
    return d['structPtr'](f, g, 0x0, 0x2), d[hZ(0xa3d)](g, c[hZ(0x459)](a, ''), !![]), d[hZ(0xc7c)](c[hZ(0x899)](g, 0x1), b[hZ(0xe0a)], 0x0, 0x2, (h, i) => {
        const i0 = hZ;
        d[i0(0xa3d)](i, b[h][0x0], !![]), d[i0(0xa3d)](c[i0(0x484)](i, 0x1), b[h][0x1], !![]);
    }), d[hZ(0x1ea)]();
}
const a0bt = {
    '.js': a0db(0xa09),
    '.mjs': a0db(0xa09),
    '.css': a0db(0xd88),
    '.json': a0db(0xcce),
    '.map': 'application/json;\x20charset=utf-8',
    '.wasm': a0db(0x51c),
    '.html': 'text/html;\x20charset=utf-8',
    '.htm': a0db(0x8d2),
    '.svg': a0db(0x45f),
    '.xml': a0db(0xcb9),
    '.woff': 'font/woff2',
    '.woff2': 'font/woff2',
    '.png': a0db(0x1f0),
    '.jpg': a0db(0xe60),
    '.jpeg': a0db(0xe60),
    '.gif': a0db(0x741),
    '.ico': 'image/x-icon'
};
function a0bu(a) {
    const i1 = a0db, b = {
            'ELTal': function (f, g) {
                return f < g;
            }
        }, c = a['endsWith']('/') ? a['slice'](0x0, -0x1) : a, d = c['lastIndexOf']('.');
    if (b[i1(0xb8d)](d, 0x0))
        return '';
    return a0bt[c['slice'](d)[i1(0xe27)]()] || '';
}
function a0bv(a) {
    const i2 = a0db, b = {
            'oPlXE': 'string',
            'mkNGa': i2(0xc47),
            'ecsBn': function (c, d) {
                return c + d;
            }
        };
    if (Array[i2(0xb36)](a))
        return Buffer[i2(0x888)](a);
    if (typeof a !== b[i2(0xcc7)])
        throw new Error(b[i2(0x4f7)]);
    return Buffer[i2(0x888)](b[i2(0xd77)](a, '='[i2(0xd99)](-a[i2(0xe0a)] % 0x4)), i2(0xdba));
}
const a0bw = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
function a0bx(a) {
    const i3 = a0db, b = {
            'AKmFn': i3(0x3fc),
            'fuxau': function (c, d) {
                return c + d;
            },
            'wWdGI': i3(0x2bc),
            'bPqYm': i3(0x35c),
            'lrjyB': i3(0xbd1),
            'HuKzb': function (c, d) {
                return c !== d;
            },
            'vnyfH': i3(0xcaa),
            'UokWh': function (c, d) {
                return c(d);
            },
            'duiKB': 'invalid\x20quick\x20tunnel\x20response:\x20',
            'CjyWl': i3(0x746),
            'GHpou': i3(0x7bb),
            'eSHfg': function (c, d) {
                return c + d;
            },
            'LMRpE': i3(0x5fb),
            'noMbN': i3(0x590),
            'ADgiN': function (c, d) {
                return c === d;
            },
            'Hvnkx': i3(0xb97),
            'fTamY': i3(0xe9a),
            'mtyXl': i3(0x8eb),
            'SFWjM': 'cftunnel.js/1.0'
        };
    return new Promise((c, d) => {
        const i4 = i3;
        let f;
        try {
            f = new URL(b['eSHfg'](a[i4(0xade)](/\/+$/, ''), b[i4(0xae9)]));
        } catch (i) {
            b[i4(0xd80)](d, new Error(b[i4(0xffa)] + i['message']));
            return;
        }
        const g = b[i4(0x472)](f['protocol'], b[i4(0x932)]) ? a0h : a0g, h = g[i4(0xe15)](f, {
                'method': b[i4(0x1c7)],
                'headers': {
                    'Content-Type': b[i4(0x82d)],
                    'User-Agent': b['SFWjM']
                },
                'timeout': 0x3a98
            }, j => {
                const i5 = i4, k = {
                        'MSKJu': b[i5(0xcb8)],
                        'AXcZO': function (m, n) {
                            return b['fuxau'](m, n);
                        },
                        'YgiyB': b[i5(0x47a)],
                        'qWQCt': b['bPqYm'],
                        'wTSDk': function (m, n) {
                            return m(n);
                        },
                        'tfPDD': function (m, n) {
                            const i6 = i5;
                            return b[i6(0x134)](m, n);
                        },
                        'pQPjO': i5(0x616),
                        'zEVln': function (m, n) {
                            return m(n);
                        },
                        'Ebeel': b['lrjyB'],
                        'ECYGo': function (m, n) {
                            const i7 = i5;
                            return b[i7(0x23d)](m, n);
                        },
                        'QKqxu': b[i5(0x8fe)],
                        'fimfU': function (m, n) {
                            return b['UokWh'](m, n);
                        },
                        'uZpNP': b[i5(0xe16)]
                    }, l = [];
                j['on']('data', m => l['push'](m)), j['on'](b[i5(0xc9b)], d), j['on'](b[i5(0x576)], () => {
                    const i8 = i5, m = Buffer['concat'](l), n = j[i8(0x2f6)];
                    let o;
                    try {
                        o = JSON['parse'](m['toString'](k['MSKJu']));
                    } catch (q) {
                        d(new Error(k[i8(0x274)](k[i8(0x274)](k[i8(0x274)](k[i8(0x857)], n), k[i8(0x8c9)]), m[i8(0xaa8)](0x0, 0x12c)[i8(0x5de)](k[i8(0xc89)]))));
                        return;
                    }
                    const p = o[i8(0x9f2)] || {};
                    if (!(o[i8(0x911)] ?? !![]) || !p) {
                        k['wTSDk'](d, new Error(k[i8(0xd1c)](k[i8(0xccd)], JSON[i8(0x62e)](o[i8(0xbe3)]))));
                        return;
                    }
                    try {
                        const r = k[i8(0x7e3)](String, p['id']);
                        if (!a0bw['test'](r))
                            throw new Error(k[i8(0x7b4)]);
                        if (k[i8(0x170)](typeof p[i8(0x882)], k['QKqxu']) || typeof p[i8(0xc7a)] !== k[i8(0x9a2)])
                            throw new Error(i8(0x4a5));
                        const s = k[i8(0x98a)](a0bv, p[i8(0x27e)]), t = Buffer[i8(0x888)](r[i8(0xade)](/-/g, ''), i8(0x218));
                        k['fimfU'](c, [
                            p[i8(0xc7a)],
                            p[i8(0x882)],
                            s,
                            t
                        ]);
                    } catch (u) {
                        k[i8(0x98a)](d, new Error(k['tfPDD'](k[i8(0xdb3)], u[i8(0xbcf)])));
                    }
                });
            });
        h['on'](b['CjyWl'], j => d(new Error(i4(0x590) + j[i4(0xbcf)]))), h[i4(0x7bb)]();
    });
}
function a0by(a) {
    const i9 = a0db;
    return a[i9(0x1031)](([b, c]) => Buffer[i9(0x888)](b, i9(0x3fc))['toString'](i9(0xdba))[i9(0xade)](/=+$/, '') + ':' + Buffer['from'](c, i9(0x3fc))[i9(0x5de)](i9(0xdba))[i9(0xade)](/=+$/, ''))[i9(0xbb2)](';');
}
class a0bz {
    constructor(a) {
        const ia = a0db, b = {
                'uZrcp': ia(0x9da),
                'UgoJR': 'end',
                'FvvKx': ia(0xc18)
            };
        this[ia(0xd30)] = a, this[ia(0x39d)] = Buffer[ia(0xfc1)](0x0), this[ia(0xee2)] = [], this[ia(0xbb8)] = null, this['closed'] = ![], a['on'](b[ia(0x7c3)], c => {
            const ib = ia;
            this['buffer'] = this[ib(0x39d)][ib(0xe0a)] ? Buffer[ib(0xba3)]([
                this[ib(0x39d)],
                c
            ]) : c, this[ib(0x75e)]();
        }), a['on']('error', c => {
            const ic = ia;
            this[ic(0xbb8)] = c, this[ic(0x75e)]();
        }), a['on'](b[ia(0xc65)], () => {
            const id = ia;
            this[id(0x167)] = !![], this[id(0x75e)]();
        }), a['on'](b[ia(0x491)], () => {
            const ie = ia;
            this[ie(0x167)] = !![], this[ie(0x75e)]();
        });
    }
    [a0db(0x75e)]() {
        const ig = a0db, a = {
                'onqgK': function (b, c) {
                    return b > c;
                },
                'cfQVg': function (b, c) {
                    return b >= c;
                },
                'mzNyH': ig(0x34c)
            };
        while (a[ig(0xf4c)](this[ig(0xee2)]['length'], 0x0)) {
            const b = this[ig(0xee2)][0x0];
            if (a[ig(0x876)](this[ig(0x39d)]['length'], b['need'])) {
                this[ig(0xee2)]['shift']();
                const c = this['buffer'][ig(0xaa8)](0x0, b[ig(0xc74)]);
                this[ig(0x39d)] = this[ig(0x39d)][ig(0xaa8)](b['need']), b[ig(0x534)](c);
            } else {
                if (this[ig(0xbb8)] !== null)
                    this['waiters'][ig(0x381)](), b[ig(0x469)](this['errored']);
                else {
                    if (this['closed'])
                        this[ig(0xee2)][ig(0x381)](), b[ig(0x469)](new Error(a[ig(0x1bf)]));
                    else
                        break;
                }
            }
        }
    }
    ['readExact'](a) {
        const ih = a0db, b = {
                'sEtqP': function (c, d) {
                    return c >= d;
                },
                'FXZvw': ih(0x34c)
            };
        if (this[ih(0xbb8)] !== null)
            return Promise['reject'](this[ih(0xbb8)]);
        if (b[ih(0x7a3)](this[ih(0x39d)]['length'], a)) {
            const c = this[ih(0x39d)][ih(0xaa8)](0x0, a);
            return this['buffer'] = this[ih(0x39d)][ih(0xaa8)](a), Promise[ih(0x534)](c);
        }
        if (this[ih(0x167)])
            return Promise[ih(0x469)](new Error(b['FXZvw']));
        return new Promise((d, f) => {
            const ii = ih;
            this[ii(0xee2)][ii(0xe1c)]({
                'need': a,
                'resolve': d,
                'reject': f
            }), this['_drain']();
        });
    }
}
class a0bA {
    constructor(a, b, c, d, f, g, h, i = null, j = ![], k = null) {
        const ij = a0db, l = { 'dqJEG': ij(0xe13) }, m = l[ij(0x39a)]['split']('|');
        let n = 0x0;
        while (!![]) {
            switch (m[n++]) {
            case '0':
                this[ij(0x35a)] = [];
                continue;
            case '1':
                this[ij(0x96c)] = b;
                continue;
            case '2':
                this[ij(0x7f2)] = ![];
                continue;
            case '3':
                this['tunnelState'] = k || { 'printed': ![] };
                continue;
            case '4':
                this[ij(0xb59)] = a;
                continue;
            case '5':
                this['registrationFailed'] = ![];
                continue;
            case '6':
                this[ij(0x67e)] = new Map();
                continue;
            case '7':
                this[ij(0x386)] = f;
                continue;
            case '8':
                this['log'] = h;
                continue;
            case '9':
                this[ij(0x2c0)] = a0b5;
                continue;
            case '10':
                this['accountTag'] = c;
                continue;
            case '11':
                this['reader'] = new a0bz(a);
                continue;
            case '12':
                this['connIndex'] = g;
                continue;
            case '13':
                this['showTunnel'] = j;
                continue;
            case '14':
                this[ij(0xc90)] = 0xffff;
                continue;
            case '15':
                this[ij(0x852)] = d;
                continue;
            case '16':
                this[ij(0x6a2)] = new a0be();
                continue;
            case '17':
                this[ij(0xc50)] = null;
                continue;
            case '18':
                this['streamWindows'] = new Map();
                continue;
            case '19':
                this[ij(0x201)] = i;
                continue;
            case '20':
                this['registered'] = ![];
                continue;
            }
            break;
        }
    }
    ['sendFrame'](a, b, c, d = Buffer[a0db(0xfc1)](0x0)) {
        const ik = a0db, f = { 'NLPvv': ik(0x825) };
        if (d[ik(0xe0a)] > 0xffffff)
            throw new Error(f[ik(0x879)]);
        const g = Buffer[ik(0xfc1)](0x9);
        g['writeUIntBE'](d[ik(0xe0a)], 0x0, 0x3), g[0x3] = a, g[0x4] = b, g[ik(0x29c)](c & 0x7fffffff, 0x5), this[ik(0xb59)]['write'](Buffer[ik(0xba3)]([
            g,
            d
        ]));
    }
    [a0db(0xad7)](a, b, c = ![]) {
        const il = a0db, d = {
                'BdxsY': function (h, i) {
                    return h(i);
                },
                'ijUsD': function (h, i) {
                    return h | i;
                }
            }, f = d['BdxsY'](a0bh, b), g = d[il(0xf10)](0x4, c ? 0x1 : 0x0);
        this[il(0x102d)](0x1, g, a, f);
    }
    [a0db(0x4fc)](a) {
        const im = a0db, b = {
                'ejSjp': function (c, d) {
                    return c > d;
                },
                'MRKNm': function (c, d) {
                    return c > d;
                }
            };
        if (b[im(0xa41)](this[im(0xc90)], 0x0) && b[im(0x3b0)](this[im(0x139)][im(0xbde)](a) ?? 0xffff, 0x0))
            return Promise[im(0x534)]();
        return new Promise(c => {
            const io = im;
            this[io(0x35a)]['push']({
                'streamId': a,
                'resolve': c
            });
        });
    }
    [a0db(0xd1f)]() {
        const ip = a0db, a = {
                'OKOTM': function (c, d) {
                    return c > d;
                },
                'ocJzK': function (c, d) {
                    return c > d;
                }
            }, b = [];
        for (const c of this[ip(0x35a)]) {
            const d = this['streamWindows'][ip(0xbde)](c['streamId']) ?? 0xffff;
            a[ip(0x7f8)](this[ip(0xc90)], 0x0) && a[ip(0x2f9)](d, 0x0) ? c[ip(0x534)]() : b[ip(0xe1c)](c);
        }
        this['windowWaiters'] = b;
    }
    ['_releaseWaiters']() {
        const iq = a0db;
        for (const a of this[iq(0x35a)]) {
            a['resolve']();
        }
        this[iq(0x35a)] = [];
    }
    async ['sendData'](a, b, c = ![]) {
        const ir = a0db, d = {
                'WlvsV': function (h, i) {
                    return h - i;
                },
                'ijWoO': function (h, i) {
                    return h + i;
                },
                'cToUT': function (h, i) {
                    return h < i;
                }
            }, f = b[ir(0xe0a)];
        let g = 0x0;
        do {
            await this[ir(0x4fc)](a);
            if (this[ir(0x7f2)])
                return;
            const h = this[ir(0x139)][ir(0xbde)](a) ?? 0xffff, i = Math[ir(0x8f3)](d[ir(0x19f)](f, g), this[ir(0xc90)], h, this[ir(0x2c0)]), j = c && d['ijWoO'](g, i) >= f ? 0x1 : 0x0, k = b[ir(0xaa8)](g, d['ijWoO'](g, i));
            this[ir(0xc90)] -= i, this['streamWindows']['set'](a, d[ir(0x19f)](h, i)), this[ir(0x102d)](0x0, j, a, k), g += i;
        } while (d[ir(0xe51)](g, f));
    }
    ['sendWindowUpdate'](a, b) {
        const is = a0db, c = {
                'SHvPf': function (d, f) {
                    return d > f;
                },
                'eDMdR': function (d, f) {
                    return d & f;
                }
            };
        if (c[is(0xbdb)](b, 0x0)) {
            const d = Buffer[is(0xfc1)](0x4);
            d[is(0x29c)](c[is(0x7e6)](b, 0x7fffffff), 0x0), this[is(0x102d)](0x8, 0x0, a, d);
        }
    }
    async [a0db(0xfce)]() {
        const it = a0db, a = await this[it(0xff0)][it(0x3b1)](0x9), b = a[it(0x61d)](0x0, 0x3), c = a[0x3], d = a[0x4], f = a[it(0x293)](0x5) & 0x7fffffff, g = await this['reader'][it(0x3b1)](b);
        return [
            c,
            d,
            f,
            g
        ];
    }
    async [a0db(0x72c)](a, b, c) {
        const iu = a0db, d = {
                'CeCKF': function (g, h) {
                    return g & h;
                },
                'vdSjt': function (g, h) {
                    return g > h;
                },
                'Dyyws': function (g, h) {
                    return g & h;
                },
                'svSwI': function (g, h) {
                    return g !== h;
                }
            };
        if (d['CeCKF'](a, 0x8)) {
            const g = c[0x0];
            c = c[iu(0xaa8)](0x1);
            if (d['vdSjt'](g, c[iu(0xe0a)]))
                throw new Error(iu(0x474));
            c = g ? c[iu(0xaa8)](0x0, c['length'] - g) : c;
        }
        d[iu(0x1043)](a, 0x20) && (c = c[iu(0xaa8)](0x5));
        const f = [c];
        while (!d['Dyyws'](a, 0x4)) {
            const h = await this[iu(0xfce)]();
            if (h[0x0] !== 0x9 || d[iu(0xcb5)](h[0x2], b))
                throw new Error('expected\x20CONTINUATION\x20frame');
            f[iu(0xe1c)](h[0x3]), a = h[0x1];
        }
        return this[iu(0x6a2)][iu(0x970)](Buffer[iu(0xba3)](f));
    }
    [a0db(0xb08)](a) {
        const iv = a0db, b = {
                'Vmrpk': iv(0xf85),
                'WgOyM': iv(0xfae)
            };
        if (this['control'] !== null)
            return;
        this['control'] = new a0bC(this, a, this['log']), this['sendHeaders'](a, [[
                b[iv(0x14c)],
                b['WgOyM']
            ]]), this[iv(0xc50)][iv(0xf5e)](this['accountTag'], this[iv(0x852)], this[iv(0x386)], this[iv(0x306)]);
    }
    ['updateConfig'](a, b) {
        const iw = a0db, c = {
                'cAqRG': iw(0x3fc),
                'esqwQ': function (g, h, i) {
                    return g(h, i);
                },
                'lbTuy': iw(0x639),
                'foXgp': function (g, h) {
                    return g(h);
                }
            };
        let d = 0x0;
        try {
            const g = JSON['parse'](b[iw(0xe0a)] ? b['toString'](c[iw(0x4d6)]) : '{}'), h = c[iw(0x13b)](parseInt, g[iw(0x25b)], 0xa);
            !Number['isNaN'](h) && (d = h);
        } catch (i) {
        }
        const f = Buffer[iw(0x888)](JSON[iw(0x62e)]({ 'latestAppliedVersion': d }));
        this[iw(0xad7)](a, [
            [
                iw(0xf85),
                '200'
            ],
            [
                'content-type',
                iw(0x8eb)
            ],
            [
                c[iw(0x14b)],
                c[iw(0x387)](String, f['length'])
            ]
        ]), this[iw(0x6c2)](a, f, !![]);
    }
    [a0db(0x30a)](a, b) {
        const ix = a0db, c = {
                'PVvtw': ix(0xd3e),
                'DwTSM': function (g, h) {
                    return g === h;
                },
                'tRjrZ': ix(0xf49)
            }, d = c['PVvtw'][ix(0xf4b)]('|');
        let f = 0x0;
        while (!![]) {
            switch (d[f++]) {
            case '0':
                this['proxyRequest'](a, b)[ix(0x447)](() => {
                });
                continue;
            case '1':
                b['finished'] = !![];
                continue;
            case '2':
                if (c['DwTSM'](b[ix(0x1c8)], c[ix(0x9fd)])) {
                    this[ix(0xdf4)](a, Buffer[ix(0xba3)](b[ix(0x1cd)]));
                    return;
                }
                continue;
            case '3':
                if (b[ix(0x47e)])
                    return;
                continue;
            case '4':
                if (b['finished'])
                    return;
                continue;
            }
            break;
        }
    }
    async [a0db(0xe26)](a, b) {
        const iy = a0db, c = {
                'ydfcJ': function (d, f, g, h, i, j) {
                    return d(f, g, h, i, j);
                },
                'PqjqQ': function (d, f) {
                    return d === f;
                },
                'ekrZK': 'cf-int-',
                'QlsXM': 'cf-proxy-',
                'TsxnD': function (d, f) {
                    return d === f;
                },
                'pJgfD': function (d, f) {
                    return d === f;
                },
                'CgUAa': 'upgrade',
                'stcLk': iy(0xa80),
                'cwMZg': function (d, f) {
                    return d === f;
                },
                'jGXIT': iy(0xf85),
                'OAROE': function (d, f) {
                    return d(f);
                },
                'lXRwl': 'cf-cloudflared-response-headers',
                'GwLkK': 'cf-cloudflared-response-meta',
                'tGfZY': iy(0x454),
                'StyFQ': function (d, f) {
                    return d + f;
                },
                'Klgzx': function (d, f) {
                    return d + f;
                },
                'vBTvD': 'stream\x20',
                'wiGLJ': iy(0x40e),
                'eeQbu': iy(0x348)
            };
        try {
            const d = await c[iy(0x20f)](a0bF, this[iy(0x96c)], b['method'], b[iy(0xe9e)], b[iy(0xa56)], Buffer[iy(0xba3)](b[iy(0x1cd)])), f = [], g = [];
            for (const [k, l] of d['headers']) {
                const m = k[iy(0xe27)]();
                c[iy(0x978)](m, iy(0x639)) && g[iy(0xe1c)]([
                    m,
                    l
                ]);
                const n = m[iy(0x95c)](c[iy(0xdd0)]) || m['startsWith'](iy(0xcdf)) || m[iy(0x95c)](c[iy(0x8c5)]) || m[iy(0x95c)](':');
                (!n || c[iy(0x2a6)](m, iy(0x12f)) || c[iy(0x4ad)](m, c[iy(0x4cd)]) || m === c['stcLk']) && f[iy(0xe1c)]([
                    m,
                    l
                ]);
            }
            if (!f[iy(0xa0d)](([o]) => o === iy(0x786))) {
                const o = a0bu(b['path']);
                o && f[iy(0xe1c)]([
                    'content-type',
                    o
                ]);
            }
            const h = a0by(f), i = c['cwMZg'](d[iy(0x66c)], 0x65) ? 0xc8 : d[iy(0x66c)], j = [
                    [
                        c[iy(0x396)],
                        c[iy(0xb77)](String, i)
                    ],
                    ...g,
                    [
                        c['lXRwl'],
                        h
                    ],
                    [
                        c['GwLkK'],
                        c[iy(0xa27)]
                    ]
                ];
            this[iy(0xad7)](a, j);
            for await (const p of d[iy(0x1cd)]) {
                await this['sendData'](a, p, ![]);
            }
            await this['sendData'](a, Buffer['alloc'](0x0), !![]);
        } catch (q) {
            this[iy(0xde8)]['warning'](c['StyFQ'](c[iy(0x59e)](c[iy(0x59e)](c[iy(0xd73)], a), c[iy(0x6e3)]), q));
            try {
                this[iy(0xad7)](a, [[
                        c[iy(0x396)],
                        c[iy(0x7a4)]
                    ]], !![]);
            } catch (r) {
            }
        }
    }
    async [a0db(0x6ff)]() {
        const iz = a0db, a = {
                'YnEwG': iz(0xa4b),
                'wDxGL': iz(0xe50),
                'TumFh': function (d, f) {
                    return d % f;
                },
                'ODYdd': function (d, f) {
                    return d + f;
                },
                'WXbVz': function (d, f) {
                    return d === f;
                },
                'OSrXb': function (d, f) {
                    return d + f;
                },
                'HWmwC': function (d, f) {
                    return d >= f;
                },
                'QDwtL': function (d, f) {
                    return d !== f;
                },
                'nWGNS': function (d, f) {
                    return d & f;
                },
                'AqXKj': function (d, f) {
                    return d === f;
                },
                'mEiSa': function (d, f) {
                    return d === f;
                },
                'cCfcK': function (d, f) {
                    return d === f;
                }
            }, b = await this[iz(0xff0)][iz(0x3b1)](0x18);
        if (!b[iz(0x624)](Buffer[iz(0x888)](a[iz(0x39e)])))
            throw new Error(a['wDxGL']);
        const c = Buffer[iz(0xfc1)](0x6);
        c[iz(0xeb6)](0x3, 0x0), c[iz(0x29c)](0x64, 0x2), this[iz(0x102d)](0x4, 0x0, 0x0, c);
        this['showTunnel'] && !this[iz(0xfdb)][iz(0xa20)] && (process[iz(0x1ee)][iz(0xa93)](this[iz(0x201)] + '\x0a'), this['tunnelState'][iz(0xa20)] = !![]);
        try {
            while (!this[iz(0x7f2)]) {
                const [d, f, g, h] = await this[iz(0xfce)]();
                if (d === 0x4) {
                    if (!(f & 0x1)) {
                        if (a[iz(0x2ab)](h[iz(0xe0a)], 0x6))
                            throw new Error(iz(0xce8));
                        for (let i = 0x0; i < h[iz(0xe0a)]; i += 0x6) {
                            const j = h[iz(0xb64)](i), k = h['readUInt32BE'](a[iz(0xb17)](i, 0x2));
                            if (a[iz(0x9c6)](j, 0x4)) {
                                const l = k - 0xffff;
                                for (const m of this[iz(0x139)]['keys']()) {
                                    this[iz(0x139)][iz(0x7fb)](m, Math['max'](0x0, a[iz(0x444)](this['streamWindows'][iz(0xbde)](m), l)));
                                }
                            } else
                                a['WXbVz'](j, 0x5) && a[iz(0x3b2)](k, 0x4000) && k <= 0xffffff && (this[iz(0x2c0)] = k);
                        }
                        this[iz(0x102d)](0x4, 0x1, 0x0);
                    }
                    continue;
                }
                if (a[iz(0x9c6)](d, 0x6)) {
                    !(f & 0x1) && this[iz(0x102d)](0x6, 0x1, 0x0, h);
                    continue;
                }
                if (d === 0x8) {
                    if (a['QDwtL'](h[iz(0xe0a)], 0x4))
                        continue;
                    const n = a[iz(0x6bc)](h['readUInt32BE'](0x0), 0x7fffffff);
                    g === 0x0 ? this['connectionWindow'] += n : this[iz(0x139)]['set'](g, (this[iz(0x139)][iz(0xbde)](g) ?? 0xffff) + n);
                    this[iz(0xd1f)]();
                    continue;
                }
                if (a['WXbVz'](d, 0x3)) {
                    this[iz(0x67e)][iz(0x836)](g);
                    continue;
                }
                if (a[iz(0xf83)](d, 0x7))
                    break;
                if (a[iz(0xf59)](d, 0x1)) {
                    const o = await this[iz(0x72c)](f, g, h);
                    !this[iz(0x139)][iz(0x9db)](g) && this[iz(0x139)][iz(0x7fb)](g, 0xffff);
                    this['handleHeaders'](g, f, o);
                    continue;
                }
                if (a[iz(0x233)](d, 0x0)) {
                    this[iz(0x1010)](g, f, h);
                    continue;
                }
            }
        } finally {
            this['stopped'] = !![], this[iz(0x4f6)]();
            for (const p of this['streams'][iz(0x3a1)]()) {
                p[iz(0x780)] && p[iz(0x780)]['stop']();
            }
            try {
                this[iz(0xb59)][iz(0x4f2)]();
            } catch (q) {
            }
        }
    }
    [a0db(0x6a3)](a, b, c) {
        const iA = a0db, d = {
                'cbiZn': function (i, j) {
                    return i & j;
                },
                'yiplW': iA(0x369),
                'TwowP': iA(0x13a),
                'oujiX': iA(0xc53),
                'IuVCN': iA(0x47e),
                'fPprE': function (i, j) {
                    return i === j;
                },
                'NElxi': iA(0x257)
            }, f = {};
        for (const [i, j] of c) {
            i[iA(0x95c)](':') ? f[i] = j : f[i[iA(0xe27)]()] = j;
        }
        const g = (f[a0b3] || '')[iA(0x290)]()[iA(0xe27)]();
        if (g === a0b4) {
            this['openControl'](a);
            d['cbiZn'](b, 0x1) && (this[iA(0xc50)]['finished'] = !![]);
            return;
        }
        const h = {
            'method': f[iA(0x66e)] || d[iA(0xe4f)],
            'path': f[d[iA(0x29d)]] || '/',
            'authority': f[d[iA(0x24c)]] || '',
            'headers': c[iA(0xe55)](([k]) => !k[iA(0x95c)](':')),
            'body': [],
            'upgrade': g,
            'websocket': g === d[iA(0xbec)] || d[iA(0x3cd)]((f[d[iA(0x101d)]] || '')[iA(0xe27)](), d[iA(0xbec)]),
            'ended': Boolean(d['cbiZn'](b, 0x1)),
            'finished': ![]
        };
        this[iA(0x67e)][iA(0x7fb)](a, h);
        if (h[iA(0x47e)])
            h[iA(0x780)] = new a0bB(this, a, h, this[iA(0x96c)], this[iA(0xde8)]), h['websocketProxy']['start']();
        else
            h[iA(0xd50)] && this[iA(0x30a)](a, h);
    }
    [a0db(0x1010)](a, b, c) {
        const iB = a0db, d = {
                'ttUIW': function (g, h) {
                    return g !== h;
                },
                'lTGyT': function (g, h) {
                    return g === h;
                },
                'JAFmg': function (g, h) {
                    return g & h;
                },
                'PNkJG': function (g, h) {
                    return g === h;
                },
                'ehYSv': function (g, h) {
                    return g(h);
                }
            };
        this[iB(0x2b9)](0x0, c[iB(0xe0a)]), this['sendWindowUpdate'](a, c[iB(0xe0a)]);
        if (d[iB(0xedc)](this[iB(0xc50)], null) && d['lTGyT'](this[iB(0xc50)][iB(0x251)], a)) {
            this[iB(0xc50)][iB(0x9ed)](c);
            d['JAFmg'](b, 0x1) && (this[iB(0xc50)][iB(0x45e)] = !![]);
            return;
        }
        const f = this[iB(0x67e)][iB(0xbde)](a);
        if (d['PNkJG'](f, undefined))
            return;
        if (d[iB(0xedc)](f[iB(0x780)], undefined)) {
            f[iB(0x780)][iB(0x9ed)](c, d[iB(0xd5d)](Boolean, d[iB(0xb0f)](b, 0x1)));
            return;
        }
        c[iB(0xe0a)] && f[iB(0x1cd)][iB(0xe1c)](c), d['JAFmg'](b, 0x1) && (f[iB(0xd50)] = !![], this['requestFinished'](a, f));
    }
}
class a0bB {
    constructor(a, b, c, d, f) {
        const iC = a0db, g = { 'QLIgI': '1|2|5|3|6|8|0|7|4' }, h = g[iC(0x58f)]['split']('|');
        let i = 0x0;
        while (!![]) {
            switch (h[i++]) {
            case '0':
                this[iC(0xee2)] = [];
                continue;
            case '1':
                this[iC(0x12f)] = a;
                continue;
            case '2':
                this['streamId'] = b;
                continue;
            case '3':
                this['origin'] = d;
                continue;
            case '4':
                this[iC(0xb59)] = null;
                continue;
            case '5':
                this[iC(0xe15)] = c;
                continue;
            case '6':
                this[iC(0xde8)] = f;
                continue;
            case '7':
                this[iC(0x7f2)] = ![];
                continue;
            case '8':
                this[iC(0x632)] = [];
                continue;
            }
            break;
        }
    }
    [a0db(0xf5e)]() {
        const iD = a0db;
        this[iD(0x6ff)]()[iD(0x447)](() => {
        });
    }
    [a0db(0x9ed)](a, b = ![]) {
        const iE = a0db;
        a[iE(0xe0a)] && this[iE(0x632)][iE(0xe1c)](a), b && this['queue'][iE(0xe1c)](null), this[iE(0x897)]();
    }
    [a0db(0xf9c)]() {
        const iF = a0db, a = {
                'tRtCP': function (b, c) {
                    return b !== c;
                }
            };
        if (this[iF(0x7f2)])
            return;
        this[iF(0x7f2)] = !![], this['_wake']();
        if (a[iF(0x70d)](this['sock'], null))
            try {
                this[iF(0xb59)][iF(0x4f2)]();
            } catch (b) {
            }
    }
    ['_wake']() {
        const iG = a0db;
        for (const a of this[iG(0xee2)]) {
            a();
        }
        this[iG(0xee2)] = [];
    }
    async [a0db(0x557)]() {
        const iH = a0db;
        while (!this[iH(0x7f2)]) {
            if (this['queue'][iH(0xe0a)])
                return this[iH(0x632)][iH(0x381)]();
            await new Promise(a => this[iH(0xee2)][iH(0xe1c)](a));
        }
        return null;
    }
    async [a0db(0x6ff)]() {
        const iI = a0db, a = {
                'lxpBG': function (b, c) {
                    return b(c);
                },
                'wmPnQ': function (b, c) {
                    return b === c;
                },
                'POsJG': iI(0x639),
                'sUrrF': iI(0xd18),
                'oMDoP': iI(0xcdf),
                'qcdaL': 'cf-proxy-',
                'ZdVoz': function (b, c) {
                    return b === c;
                },
                'vNMHI': iI(0x1c8),
                'mevbG': iI(0xa80),
                'dRlLV': iI(0xf85),
                'ugWNc': iI(0xb5a),
                'kLXoS': function (b, c) {
                    return b + c;
                },
                'drgPK': function (b, c) {
                    return b + c;
                },
                'EioTk': iI(0xb5f),
                'gYqUF': '\x20failed:\x20'
            };
        try {
            this['sock'] = await a0bD(this[iI(0x96c)]), this[iI(0x343)]();
            const b = await a['lxpBG'](a0bG, this['sock']), c = [], d = [];
            for (const [i, j] of b[iI(0xa56)]) {
                const k = i['toLowerCase']();
                a[iI(0xe5c)](k, a[iI(0x937)]) && d[iI(0xe1c)]([
                    k,
                    j
                ]);
                const l = k[iI(0x95c)](a[iI(0x450)]) || k[iI(0x95c)](a[iI(0xa3b)]) || k[iI(0x95c)](a['qcdaL']) || k[iI(0x95c)](':');
                (!l || a[iI(0x7ab)](k, iI(0x12f)) || k === a['vNMHI'] || a[iI(0xe5c)](k, a['mevbG'])) && c[iI(0xe1c)]([
                    k,
                    j
                ]);
            }
            const f = a[iI(0xedd)](a0by, c), g = b[iI(0x66c)] === 0x65 ? 0xc8 : b['status'], h = [
                    [
                        a[iI(0x99a)],
                        String(g)
                    ],
                    ...d,
                    [
                        iI(0xebb),
                        f
                    ],
                    [
                        a[iI(0xd79)],
                        '{\x22src\x22:\x22origin\x22,\x22flow_rate_limited\x22:false}'
                    ]
                ];
            this[iI(0x12f)][iI(0xad7)](this['streamId'], h), this[iI(0xaa3)]()[iI(0x447)](() => {
            }), await this[iI(0x5ef)](b[iI(0xcf9)]);
        } catch (m) {
            this['log'][iI(0xe91)](a[iI(0xca4)](a['kLXoS'](a[iI(0x716)](a[iI(0xbac)], this[iI(0x251)]), a[iI(0xda2)]), m));
            try {
                this[iI(0x12f)][iI(0xad7)](this[iI(0x251)], [[
                        a['dRlLV'],
                        '502'
                    ]], !![]);
            } catch (n) {
            }
        } finally {
            this[iI(0xf9c)]();
        }
    }
    async [a0db(0x5ef)](a) {
        const iJ = a0db;
        a[iJ(0xe0a)] && await this[iJ(0x12f)][iJ(0x6c2)](this[iJ(0x251)], a, ![]);
        for await (const b of this['sock']) {
            if (this[iJ(0x7f2)])
                break;
            await this[iJ(0x12f)]['sendData'](this[iJ(0x251)], b, ![]);
        }
        !this['stopped'] && await this[iJ(0x12f)]['sendData'](this[iJ(0x251)], Buffer[iJ(0xfc1)](0x0), !![]);
    }
    async [a0db(0xaa3)]() {
        const iK = a0db, a = {
                'bBfAU': function (b, c) {
                    return b === c;
                }
            };
        while (!this[iK(0x7f2)]) {
            const b = await this[iK(0x557)]();
            if (a['bBfAU'](b, null))
                return;
            try {
                this[iK(0xb59)][iK(0xa93)](b);
            } catch (c) {
                this[iK(0x7f2)] = !![];
                return;
            }
        }
    }
    [a0db(0x343)]() {
        const iL = a0db, a = {
                'TBSwA': function (i, j) {
                    return i + j;
                },
                'LjJce': function (i, j) {
                    return i + j;
                },
                'dIjMR': 'GET\x20',
                'CRSuG': iL(0xa4e),
                'tgiYm': function (i, j) {
                    return i === j;
                },
                'mGoiq': iL(0x997),
                'ZjPpL': function (i, j) {
                    return i === j;
                },
                'xmMFr': iL(0x12f),
                'mQJnc': function (i, j) {
                    return i === j;
                },
                'joFVH': 'upgrade',
                'ecSpj': function (i, j) {
                    return i === j;
                },
                'ArXKU': 'content-length',
                'devTA': function (i, j) {
                    return i === j;
                },
                'qAHAt': function (i, j) {
                    return i === j;
                },
                'ngwxY': iL(0xd82),
                'RJBXG': iL(0x4a7),
                'VNVjD': function (i, j) {
                    return i === j;
                },
                'wJzeM': function (i, j) {
                    return i + j;
                },
                'bJfZD': iL(0xa6c),
                'pQQkL': 'Origin:\x20https://',
                'skVOT': 'Sec-WebSocket-Key:\x20',
                'YvDJH': 'base64',
                'criew': iL(0xf2d),
                'NMJnm': function (i, j) {
                    return i + j;
                },
                'dlyxc': '\x0d\x0a\x0d\x0a',
                'RPPQk': iL(0x863)
            }, b = new URL(this['origin']), c = this[iL(0xe15)][iL(0xe9e)][iL(0x95c)]('/') ? this[iL(0xe15)][iL(0xe9e)] : a[iL(0xdf9)]('/', this[iL(0xe15)]['path']), d = [a[iL(0xa81)](a[iL(0x7a6)] + c, a[iL(0x1015)])];
        let f = ![], g = ![], h = ![];
        for (const [i, j] of this[iL(0xe15)]['headers']) {
            const k = i['toLowerCase']();
            if (a[iL(0x4ac)](k, a['mGoiq']) || a['ZjPpL'](k, a[iL(0xf8d)]) || a[iL(0x44d)](k, a[iL(0x581)]) || a['ecSpj'](k, a[iL(0x5a4)]) || a['devTA'](k, iL(0x4e4)))
                continue;
            if (a[iL(0x16b)](k, a[iL(0x9f4)]))
                f = !![];
            else {
                if (k === a[iL(0x250)])
                    g = !![];
                else
                    a[iL(0x6e6)](k, 'origin') && (h = !![]);
            }
            d[iL(0xe1c)](a[iL(0xdf9)](a[iL(0x105c)](i, ':\x20'), j));
        }
        d[iL(0xe1c)](a[iL(0x8e9)] + b[iL(0x997)]), !h && this['request'][iL(0x4e6)] && d[iL(0xe1c)](a[iL(0xdf9)](a['pQQkL'], this[iL(0xe15)][iL(0x4e6)])), !f && d['push'](a[iL(0xdf9)](a[iL(0xe42)], a0k[iL(0x586)](0x10)[iL(0x5de)](a[iL(0x3bb)]))), !g && d['push'](iL(0xb2b)), d[iL(0xe1c)](a['criew']), d[iL(0xe1c)]('Upgrade:\x20websocket'), this[iL(0xb59)][iL(0xa93)](Buffer[iL(0x888)](a[iL(0xc55)](d[iL(0xbb2)]('\x0d\x0a'), a[iL(0xbed)]), a[iL(0xc7b)]));
    }
}
class a0bC {
    constructor(a, b, c, d = {}) {
        const iM = a0db, f = {
                'KqHhP': function (g, h) {
                    return g === h;
                }
            };
        this[iM(0x12f)] = a, this['streamId'] = b, this[iM(0xde8)] = c, this[iM(0x39d)] = Buffer[iM(0xfc1)](0x0), this[iM(0x45e)] = ![], this[iM(0x20d)] = f[iM(0xc9d)](d[iM(0x222)], !![]);
    }
    [a0db(0xf5e)](a, b, c, d) {
        const iN = a0db, f = {
                'SjqPK': function (g, h) {
                    return g(h);
                }
            };
        this[iN(0x12f)][iN(0x6c2)](this[iN(0x251)], f[iN(0xf7e)](a0bj, 0x0), ![]), this['connection'][iN(0x6c2)](this[iN(0x251)], a0bk(0x1, 0x0, a, b, c, d), ![]);
    }
    [a0db(0x9ed)](a) {
        const iO = a0db, b = {
                'xFIhG': function (f, g) {
                    return f(g);
                },
                'BsPHs': function (f, g) {
                    return f + g;
                },
                'WlPiA': iO(0x7fd),
                'jLzDa': iO(0x1047),
                'bdgFX': iO(0x727),
                'IjgRL': 'unknown\x20error',
                'YpEyu': 'ignoring\x20control\x20RPC\x20message:\x20'
            };
        this[iO(0x39d)] = this[iO(0x39d)][iO(0xe0a)] ? Buffer[iO(0xba3)]([
            this[iO(0x39d)],
            a
        ]) : a;
        let c, d;
        [c, d] = b['xFIhG'](a0bl, this['buffer']), this['buffer'] = d;
        for (const f of c) {
            try {
                const g = b['xFIhG'](a0bq, f);
                if (g[iO(0x70a)])
                    continue;
                g['ok'] ? (this[iO(0xde8)][iO(0xdb7)](b['BsPHs'](b[iO(0x46b)], g[iO(0x951)] || b[iO(0x385)])), this['connection']['registered'] = !![]) : (this[iO(0xde8)][iO(0xe91)](b[iO(0xe83)] + (g[iO(0x746)] || b['IjgRL'])), this[iO(0x12f)]['registrationFailed'] = !![], this[iO(0x12f)][iO(0x7f2)] = !![]);
            } catch (h) {
                this['log'][iO(0xa19)](b[iO(0x162)](b[iO(0xf34)], h));
            }
        }
    }
}
function a0bD(a) {
    const iP = a0db, b = {
            'SnIVZ': function (c, d, f) {
                return c(d, f);
            },
            'kFfXp': 'error',
            'cTEyM': iP(0xd49),
            'JHYTq': iP(0x8e2),
            'vTGtM': function (c, d) {
                return c(d);
            },
            'FRchx': function (c, d, f) {
                return c(d, f);
            },
            'KVWJC': iP(0xc72),
            'lTsUU': iP(0x65f),
            'ADSqO': iP(0xb97)
        };
    return new Promise((c, d) => {
        const iQ = iP, f = {
                'LlPyV': b[iQ(0x426)],
                'waItH': function (n, o) {
                    const iR = iQ;
                    return b[iR(0x776)](n, o);
                },
                'OwRav': function (n, o, p) {
                    const iS = iQ;
                    return b[iS(0xb93)](n, o, p);
                },
                'PSBDj': function (n, o, p) {
                    const iT = iQ;
                    return b[iT(0x270)](n, o, p);
                }
            };
        let g;
        try {
            g = new URL(a);
        } catch (n) {
            d(new Error(b[iQ(0x1013)]));
            return;
        }
        if (![
                b[iQ(0xd1e)],
                b['ADSqO']
            ][iQ(0x9b5)](g['protocol']) || !g[iQ(0xc7a)]) {
            b[iQ(0x776)](d, new Error(iQ(0xc72)));
            return;
        }
        const h = g[iQ(0x2c5)] === b[iQ(0x7e1)], i = g['port'] || (h ? 0x1bb : 0x50), j = a0i[iQ(0x9a0)]({
                'host': g[iQ(0xc7a)],
                'port': i
            });
        let k = ![];
        const l = (o, p) => {
                const iU = iQ, q = f['LlPyV'][iU(0xf4b)]('|');
                let r = 0x0;
                while (!![]) {
                    switch (q[r++]) {
                    case '0':
                        j[iU(0x263)](0x0);
                        continue;
                    case '1':
                        j[iU(0x150)](iU(0x746), m);
                        continue;
                    case '2':
                        k = !![];
                        continue;
                    case '3':
                        if (k)
                            return;
                        continue;
                    case '4':
                        f[iU(0xd51)](o, p);
                        continue;
                    }
                    break;
                }
            }, m = o => {
                !k && f['OwRav'](l, d, o);
            };
        j['on'](iQ(0x746), m), j['setTimeout'](0x7530, () => j[iQ(0x4f2)](new Error('origin\x20connection\x20timeout'))), j['on'](iQ(0x9a0), () => {
            const iV = iQ;
            if (!h) {
                b['SnIVZ'](l, c, j);
                return;
            }
            const o = a0j[iV(0x9a0)]({
                'socket': j,
                'servername': g[iV(0xc7a)]
            });
            o['on'](b[iV(0xda3)], p => {
                !k && f['PSBDj'](l, d, p);
            }), o['on'](b[iV(0x79c)], () => {
                l(c, o);
            });
        });
    });
}
function a0bE(a) {
    const iW = a0db, b = {
            'zWWeQ': function (d, f) {
                return d < f;
            },
            'hvOKu': function (d, f) {
                return d + f;
            }
        }, c = [];
    for (let d = 0x0; b[iW(0x223)](d, a[iW(0x5aa)][iW(0xe0a)]); d += 0x2) {
        c['push']([
            a[iW(0x5aa)][d],
            a[iW(0x5aa)][b[iW(0x3e4)](d, 0x1)]
        ]);
    }
    return c;
}
function a0bF(a, b, c, d, f) {
    const iX = a0db, g = {
            'IepWX': function (h, i) {
                return h(i);
            },
            'VjrDg': function (h, i) {
                return h(i);
            },
            'lFTIQ': 'origin\x20must\x20be\x20an\x20http://\x20or\x20https://\x20URL',
            'PLAqC': iX(0x65f),
            'SIZPL': function (h, i) {
                return h === i;
            },
            'Ekwsb': 'https:',
            'mMyai': iX(0x997),
            'KSqwV': function (h, i) {
                return h === i;
            },
            'npAOn': 'connection',
            'LeIMw': iX(0x4e4),
            'tXnjR': iX(0x639),
            'omvvL': 'Host',
            'VnZHB': function (h, i) {
                return h + i;
            },
            'GnHft': iX(0x746)
        };
    return new Promise((h, i) => {
        const iY = iX;
        let j;
        try {
            j = new URL(a);
        } catch (q) {
            g[iY(0xb0d)](i, new Error(g[iY(0x96a)]));
            return;
        }
        if (![
                g[iY(0xf76)],
                'https:'
            ][iY(0x9b5)](j['protocol']) || !j[iY(0xc7a)]) {
            g[iY(0xb0d)](i, new Error(iY(0xc72)));
            return;
        }
        const k = g[iY(0xe90)](j[iY(0x2c5)], g[iY(0xb5d)]), l = j[iY(0x70b)] || (k ? 0x1bb : 0x50), m = {};
        for (const [r, s] of d) {
            const t = r['toLowerCase']();
            if (t === g[iY(0x5af)] || g['KSqwV'](t, g['npAOn']) || t === g[iY(0x92c)] || g[iY(0xe90)](t, g[iY(0xdb2)]))
                continue;
            m[r] = s;
        }
        m[g[iY(0x5e8)]] = j[iY(0x997)];
        f[iY(0xe0a)] && (m[iY(0x571)] = String(f['length']));
        const n = c['startsWith']('/') ? c : g[iY(0x657)]('/', c), o = k ? a0h : a0g, p = o[iY(0xe15)]({
                'hostname': j[iY(0xc7a)],
                'port': l,
                'path': n,
                'method': b,
                'headers': m,
                'timeout': 0x7530
            }, u => {
                const iZ = iY;
                g[iZ(0xbab)](h, {
                    'status': u[iZ(0x2f6)],
                    'headers': g[iZ(0xbab)](a0bE, u),
                    'body': u
                });
            });
        p['on'](g[iY(0xf0b)], u => i(u)), p[iY(0x7bb)](f['length'] ? f : undefined);
    });
}
function a0bG(a) {
    const j0 = a0db, b = {
            'PlglW': j0(0x1ad),
            'hlLUM': function (c, d) {
                return c < d;
            },
            'PIZUr': function (c) {
                return c();
            },
            'MuTck': 'latin1',
            'iQFci': function (c, d) {
                return c(d);
            },
            'BtYLL': function (c, d) {
                return c > d;
            },
            'ZsGQC': function (c, d) {
                return c + d;
            },
            'FRhBx': 'data',
            'xpgfv': j0(0x746),
            'xiriA': j0(0xc18),
            'ahsBh': function (c, d) {
                return c(d);
            },
            'ftjuO': 'origin\x20closed\x20before\x20response\x20headers',
            'CJKSk': 'end'
        };
    return new Promise((c, d) => {
        const j1 = j0, f = {
                'Gbghq': b[j1(0xf4f)],
                'ctNqg': b['xpgfv'],
                'QIGCY': b[j1(0x934)],
                'TJxBJ': function (l) {
                    const j2 = j1;
                    return b[j2(0x4cc)](l);
                },
                'GRqQc': function (l, m) {
                    const j3 = j1;
                    return b[j3(0xac7)](l, m);
                },
                'RnDFb': b[j1(0x1b6)]
            };
        let g = Buffer[j1(0xfc1)](0x0);
        const h = () => {
                const j4 = j1;
                a['removeListener'](f['Gbghq'], i), a[j4(0x150)](f[j4(0x102c)], j), a[j4(0x150)]('end', k), a[j4(0x150)](f[j4(0x69b)], k);
            }, i = l => {
                const j5 = j1;
                g = g[j5(0xe0a)] ? Buffer[j5(0xba3)]([
                    g,
                    l
                ]) : l;
                const m = g[j5(0x1048)](b['PlglW']);
                if (b[j5(0xcc3)](m, 0x0))
                    return;
                b['PIZUr'](h);
                const n = g[j5(0xaa8)](0x0, m)[j5(0x5de)](b[j5(0x1ff)]), o = n[j5(0xf4b)]('\x0d\x0a'), p = o[0x0]['split']('\x20'), q = parseInt(p[0x1], 0xa);
                if (!Number[j5(0x299)](q)) {
                    b['iQFci'](d, new Error(j5(0x1d5)));
                    return;
                }
                const r = [];
                for (let s = 0x1; b[j5(0xcc3)](s, o['length']); s++) {
                    const t = o[s];
                    if (!t)
                        continue;
                    const u = t[j5(0x1048)](':');
                    b[j5(0x1065)](u, 0x0) && r[j5(0xe1c)]([
                        t[j5(0x6bb)](0x0, u)['trim'](),
                        t['slice'](b[j5(0xcb3)](u, 0x1))[j5(0x290)]()
                    ]);
                }
                c({
                    'status': q,
                    'headers': r,
                    'rest': g[j5(0xaa8)](b['ZsGQC'](m, 0x4))
                });
            }, j = l => {
                h(), d(l);
            }, k = () => {
                const j6 = j1;
                f['TJxBJ'](h), f['GRqQc'](d, new Error(f[j6(0xc51)]));
            };
        a['on']('data', i), a['on'](b[j1(0xe74)], j), a['on'](b[j1(0xea5)], k), a['on'](b[j1(0x934)], k);
    });
}
function a0bH(a) {
    const j7 = a0db, b = {
            'htFGX': 'dns:',
            'fQACC': function (f, g) {
                return f === g;
            },
            'OPrkU': j7(0xfe7),
            'ulMmE': function (f, g) {
                return f === g;
            },
            'jhjhV': j7(0x47b),
            'anYvQ': j7(0xb06),
            'asyIj': j7(0x916),
            'Fjiqm': function (f, g) {
                return f + g;
            },
            'KMfbk': j7(0x321),
            'wZZtN': function (f, g) {
                return f(g);
            },
            'rFKhF': j7(0x51e),
            'VHFfX': function (f, g) {
                return f + g;
            },
            'jAQUe': function (f, g) {
                return f !== g;
            },
            'dCXnQ': j7(0x10e),
            'JRUza': j7(0x674)
        };
    if (!a || !a[j7(0x420)])
        return b[j7(0x87a)];
    if (a[j7(0x420)]['O'] !== b[j7(0x4fd)])
        return b[j7(0x537)](b[j7(0x498)], a[j7(0x420)]['O'] || '');
    if (!b[j7(0x973)](String, a[j7(0x420)]['OU'] || '')[j7(0x95c)](b[j7(0xd55)]))
        return b[j7(0x78a)]('issuer\x20OU\x20mismatch:\x20', a[j7(0x420)]['OU'] || '');
    if (!a[j7(0x90b)] || b['jAQUe'](a[j7(0x90b)]['CN'], b[j7(0x352)]))
        return j7(0x31a);
    const c = String(a[j7(0x35f)] || '')[j7(0xf4b)](',')[j7(0x1031)](f => f[j7(0x290)]()[j7(0xe27)]()), d = c[j7(0xa0d)](f => {
            const j8 = j7;
            if (!f[j8(0x95c)](b[j8(0xc06)]))
                return ![];
            const g = f[j8(0x6bb)](0x4);
            return b[j8(0xa1f)](g, b[j8(0x5f1)]) || b[j8(0x2bd)](g, b['jhjhV']) || g[j8(0x95c)]('*.') && 'h2.cftunnel.com'['endsWith'](g[j8(0x6bb)](0x1));
        });
    if (!d)
        return b[j7(0xde5)];
    return null;
}
function a0bI(a, b) {
    const j9 = a0db, c = {
            'eFYeP': function (h, i) {
                return h(i);
            },
            'BZfGT': function (h, i) {
                return h + i;
            },
            'SxgaS': j9(0x395),
            'qwhVR': function (h, i) {
                return h !== i;
            },
            'bIAuX': 'connected\x20to\x20',
            'GDrGv': j9(0x746),
            'JWWya': j9(0xd49),
            'kUUwc': function (h, i) {
                return h + i;
            },
            'OjaLL': function (h, i) {
                return h + i;
            },
            'qnHTd': j9(0x32c),
            'EpXCh': j9(0x279),
            'yawGK': j9(0x4f3)
        }, d = a0b1[j9(0x6bb)]()['sort'](() => Math[j9(0x671)]() - 0.5);
    let f = null;
    const g = async () => {
        const je = j9;
        for (const h of d) {
            try {
                return await new Promise((i, j) => {
                    const jb = a0b, k = {
                            'AcSTi': function (m, n) {
                                const ja = a0b;
                                return c[ja(0x975)](m, n);
                            },
                            'BEXNR': function (m, n) {
                                return c['BZfGT'](m, n);
                            },
                            'CcyBr': c[jb(0x2a9)],
                            'Ffxvz': function (m, n) {
                                return c['qwhVR'](m, n);
                            },
                            'MurEz': 'edge\x20did\x20not\x20negotiate\x20h2',
                            'sGSDw': function (m, n) {
                                const jc = jb;
                                return c[jc(0x46d)](m, n);
                            },
                            'bMHJl': c[jb(0x5d2)]
                        }, l = a0j['connect']({
                            'host': h,
                            'port': a0b2,
                            'ALPNProtocols': ['h2'],
                            'servername': jb(0xfe7),
                            'rejectUnauthorized': ![]
                        });
                    l['setTimeout'](0x2710, () => l[jb(0x4f2)](new Error('connection\x20timeout'))), l['on'](c[jb(0x1058)], j), l['on'](c['JWWya'], () => {
                        const jd = jb;
                        if (a) {
                            const n = k[jd(0xf18)](a0bH, l[jd(0xe02)](![]));
                            if (n) {
                                l[jd(0x4f2)](new Error(k[jd(0xacf)](k[jd(0xd48)], n)));
                                return;
                            }
                        }
                        const m = l['alpnProtocol'];
                        if (m && k[jd(0xcf0)](m, 'h2')) {
                            l[jd(0x4f2)](new Error(k[jd(0x8a7)]));
                            return;
                        }
                        a0cO > 0x0 ? l[jd(0x263)](a0cO, () => l[jd(0x4f2)](new Error('edge\x20connection\x20idle\x20timeout'))) : l['setTimeout'](0x0), b[jd(0xdb7)](k[jd(0xacf)](k['sGSDw'](k[jd(0x3c9)](k['bMHJl'], h), ':'), a0b2)), k[jd(0xf18)](i, l);
                    });
                });
            } catch (i) {
                f = i, b[je(0xe91)](c[je(0xb7b)](c[je(0x2af)](c['BZfGT'](c['qnHTd'], h), c['EpXCh']), i));
            }
        }
        throw new Error(c[je(0x301)] + f);
    };
    return g();
}
const a0bJ = Buffer[a0db(0x888)](a0db(0x9eb), 'hex'), a0bK = Buffer[a0db(0x888)](a0db(0xc83), a0db(0x218)), a0bL = Buffer[a0db(0xba3)]([
        a0bJ,
        Buffer[a0db(0x888)]('01', 'latin1')
    ]), a0bM = Buffer[a0db(0xba3)]([
        a0bK,
        Buffer[a0db(0x888)]('01', a0db(0x863))
    ]), a0bN = {
        'http': 0x0,
        'websocket': 0x1,
        'tcp': 0x2
    }, a0bO = a0db(0xde7), a0bP = a0db(0x17d), a0bQ = a0db(0xf97), a0bR = 'HttpHeader', a0bS = 0x1, a0bT = a0db(0x592), a0bU = a0db(0x979), a0bV = Buffer[a0db(0x888)](a0db(0x42a), a0db(0x218)), a0bW = Buffer[a0db(0x888)](a0db(0xec7), a0db(0x218)), a0bX = 0x10, a0bY = 0x4, a0bZ = 0x4d0, a0c0 = 0x4b0, a0c1 = 0x0, a0c2 = 0x1, a0c3 = 0x2, a0c4 = [
        a0db(0x5ab),
        'handshake',
        'one-rtt'
    ], a0c5 = {
        'padding': 0x0,
        'ping': 0x1,
        'ack': 0x2,
        'ackEcn': 0x3,
        'resetStream': 0x4,
        'stopSending': 0x5,
        'crypto': 0x6,
        'newToken': 0x7,
        'stream': 0x8,
        'maxData': 0x10,
        'maxStreamData': 0x11,
        'maxStreamsBidi': 0x12,
        'maxStreamsUni': 0x13,
        'newConnectionId': 0x18,
        'retireConnectionId': 0x19,
        'pathChallenge': 0x1a,
        'pathResponse': 0x1b,
        'transportClose': 0x1c,
        'applicationClose': 0x1d,
        'handshakeDone': 0x1e,
        'datagram': 0x30,
        'datagramLen': 0x31
    }, a0c6 = {
        'originalDestinationConnectionId': 0x0,
        'maxIdleTimeout': 0x1,
        'statelessResetToken': 0x2,
        'maxUdpPayloadSize': 0x3,
        'initialMaxData': 0x4,
        'initialMaxStreamDataBidiLocal': 0x5,
        'initialMaxStreamDataBidiRemote': 0x6,
        'initialMaxStreamDataUni': 0x7,
        'initialMaxStreamsBidi': 0x8,
        'initialMaxStreamsUni': 0x9,
        'ackDelayExponent': 0xa,
        'maxAckDelay': 0xb,
        'disableActiveMigration': 0xc,
        'activeConnectionIdLimit': 0xe,
        'initialSourceConnectionId': 0xf,
        'retrySourceConnectionId': 0x10,
        'maxDatagramFrameSize': 0x20
    };
function a0c7(a) {
    const jf = a0db, b = {
            'ofKgz': function (d, f) {
                return d < f;
            },
            'pjWYX': function (d, f) {
                return d < f;
            },
            'Yfvmj': function (d, f) {
                return d < f;
            }
        }, c = BigInt(a);
    if (b[jf(0x441)](c, 0x40n))
        return 0x1;
    if (b[jf(0x370)](c, 0x4000n))
        return 0x2;
    if (b[jf(0xa42)](c, 0x40000000n))
        return 0x4;
    return 0x8;
}
function a0c8(a) {
    const jg = a0db, b = {
            'MOexj': function (j, k) {
                return j(k);
            },
            'yjdep': function (j, k) {
                return j < k;
            },
            'IxbjR': function (j, k) {
                return j < k;
            },
            'HFFvc': function (j, k) {
                return j > k;
            },
            'teneH': function (j, k) {
                return j & k;
            },
            'bzuja': function (j, k) {
                return j | k;
            },
            'qeMzz': function (j, k) {
                return j(k);
            }
        }, c = b[jg(0x341)](BigInt, a);
    let d, f, g;
    if (b[jg(0xf51)](c, 0x40n))
        f = 0x1, g = 0x0;
    else {
        if (b[jg(0xacb)](c, 0x4000n))
            f = 0x2, g = 0x40;
        else
            b['IxbjR'](c, 0x40000000n) ? (f = 0x4, g = 0x80) : (f = 0x8, g = 0xc0);
    }
    d = Buffer[jg(0xfc1)](f);
    let h = c;
    for (let j = f - 0x1; b['HFFvc'](j, 0x0); j--) {
        d[j] = b[jg(0x341)](Number, b[jg(0x516)](h, 0xffn)), h >>= 0x8n;
    }
    return d[0x0] = b[jg(0xb1a)](b[jg(0xfb2)](Number, h), g), d;
}
function a0c9(a, b) {
    const jh = a0db, c = {
            'aHtuP': function (h, j) {
                return h < j;
            },
            'TixWk': function (h, j) {
                return h - j;
            },
            'ageuX': function (h, j) {
                return h << j;
            },
            'gICfg': function (h, j) {
                return h >> j;
            },
            'ZDnkk': function (h, j) {
                return h < j;
            },
            'TvjZg': function (h, j) {
                return h(j);
            },
            'cXoRb': function (h, j) {
                return h & j;
            },
            'ROGHg': function (h, j) {
                return h | j;
            },
            'qPSPE': function (h, j) {
                return h << j;
            }
        };
    if (c[jh(0x7c6)](c['TixWk'](a[jh(0xe0a)], b), 0x1))
        return null;
    const d = a[b], f = c[jh(0x157)](0x1, c[jh(0x3f0)](d, 0x6));
    if (c[jh(0x434)](a[jh(0xe0a)] - b, f))
        return null;
    let g = c[jh(0x910)](BigInt, c[jh(0xfa8)](d, 0x3f));
    for (let h = 0x1; h < f; h++) {
        g = c[jh(0x7d5)](c[jh(0x42f)](g, 0x8n), c['TvjZg'](BigInt, a[b + h]));
    }
    return [
        g,
        f
    ];
}
class a0ca {
    constructor() {
        const ji = a0db;
        this[ji(0x9f0)] = [];
    }
    [a0db(0xc08)](a) {
        const jj = a0db, b = {
                'VBIoq': function (c, d) {
                    return c & d;
                }
            };
        return this[jj(0x9f0)][jj(0xe1c)](Buffer[jj(0x888)]([b[jj(0x466)](a, 0xff)])), this;
    }
    [a0db(0xdb0)](a) {
        const jk = a0db;
        return this[jk(0x9f0)]['push'](Buffer[jk(0x85a)](a) ? a : Buffer[jk(0x888)](a)), this;
    }
    ['fixed'](a, b) {
        const jl = a0db, c = {
                'DImNy': function (f, g) {
                    return f - g;
                },
                'pSLaO': function (f, g) {
                    return f >= g;
                },
                'izjAV': function (f, g) {
                    return f(g);
                }
            }, d = Buffer['alloc'](b);
        for (let f = c['DImNy'](b, 0x1); c[jl(0x88d)](f, 0x0); f--) {
            d[f] = c['izjAV'](Number, a & 0xffn), a >>= 0x8n;
        }
        return this[jl(0x9f0)][jl(0xe1c)](d), this;
    }
    ['u8'](a) {
        const jm = a0db, b = {
                'JzeoS': function (c, d) {
                    return c & d;
                }
            };
        return this[jm(0x9f0)][jm(0xe1c)](Buffer['from']([b[jm(0xe19)](a, 0xff)])), this;
    }
    [a0db(0x1c5)](a) {
        const jn = a0db, b = Buffer[jn(0xfc1)](0x2);
        return b[jn(0xeb6)](a & 0xffff, 0x0), this[jn(0x9f0)][jn(0xe1c)](b), this;
    }
    ['u32'](a) {
        const jo = a0db, b = Buffer[jo(0xfc1)](0x4);
        return b[jo(0x29c)](a >>> 0x0, 0x0), this[jo(0x9f0)]['push'](b), this;
    }
    [a0db(0xa23)](a) {
        const jp = a0db, b = {
                'veEIg': function (c, d) {
                    return c(d);
                }
            };
        return this[jp(0x9f0)][jp(0xe1c)](b[jp(0x91b)](a0c8, a)), this;
    }
    [a0db(0x248)]() {
        const jq = a0db;
        return Buffer[jq(0xba3)](this['parts']);
    }
}
class a0cb {
    constructor(a) {
        const jr = a0db;
        this[jr(0x39d)] = a, this[jr(0xae5)] = 0x0;
    }
    get [a0db(0x2fc)]() {
        const js = a0db;
        return this[js(0x39d)]['length'] - this[js(0xae5)];
    }
    [a0db(0xc08)]() {
        const jt = a0db, a = this[jt(0x39d)][this[jt(0xae5)]];
        return this[jt(0xae5)] += 0x1, a;
    }
    ['u16']() {
        const ju = a0db, a = this[ju(0x39d)][ju(0xb64)](this[ju(0xae5)]);
        return this[ju(0xae5)] += 0x2, a;
    }
    [a0db(0x240)]() {
        const jv = a0db, a = this[jv(0x39d)][jv(0x61d)](this['pos'], 0x3);
        return this[jv(0xae5)] += 0x3, a;
    }
    [a0db(0x94d)]() {
        const jw = a0db, a = this[jw(0x39d)][jw(0x293)](this[jw(0xae5)]);
        return this['pos'] += 0x4, a;
    }
    [a0db(0xdb0)](a) {
        const jx = a0db, b = this[jx(0x39d)][jx(0xaa8)](this[jx(0xae5)], this[jx(0xae5)] + a);
        return this[jx(0xae5)] += a, b;
    }
    [a0db(0xa23)]() {
        const jy = a0db, a = {
                'EJnCE': function (c, d, f) {
                    return c(d, f);
                },
                'jrffR': function (c, d) {
                    return c === d;
                }
            }, b = a[jy(0xaab)](a0c9, this['buffer'], this[jy(0xae5)]);
        if (a[jy(0xc73)](b, null))
            throw new Error('truncated\x20QUIC\x20varint');
        return this[jy(0xae5)] += b[0x1], b[0x0];
    }
    [a0db(0xdc1)]() {
        const jz = a0db, a = {
                'OdhAB': function (c, d) {
                    return c(d);
                },
                'XiHgv': function (c, d) {
                    return c(d);
                }
            }, b = this[jz(0xa23)]();
        if (b > a[jz(0x8a3)](BigInt, Number['MAX_SAFE_INTEGER']))
            return Number[jz(0x7d7)];
        return a[jz(0x545)](Number, b);
    }
}
function a0cc(a, b, c) {
    const jA = a0db;
    return a0k[jA(0x43a)](a, b)[jA(0x3a7)](c)[jA(0xe98)]();
}
function a0cd(a, b, c, d) {
    const jB = a0db, f = {
            'hRZoZ': function (j, k) {
                return j < k;
            }
        }, g = [];
    let h = Buffer[jB(0xfc1)](0x0), i = 0x1;
    while (f['hRZoZ'](g['reduce']((j, k) => j + k[jB(0xe0a)], 0x0), d)) {
        h = a0k[jB(0x43a)](a, b)[jB(0x3a7)](Buffer[jB(0xba3)]([
            h,
            c,
            Buffer['from']([i])
        ]))[jB(0xe98)](), g[jB(0xe1c)](h), i++;
    }
    return Buffer[jB(0xba3)](g)[jB(0xaa8)](0x0, d);
}
function a0ce(a, b, c, d, f) {
    const jC = a0db, g = {
            'ZCDtB': jC(0x1af),
            'LnmNP': jC(0x3fc),
            'wwpHG': function (k, l) {
                return k & l;
            },
            'epVRB': function (k, l) {
                return k >> l;
            },
            'gMAmJ': function (k, l) {
                return k & l;
            },
            'jRZTd': function (k, l, m, n, o) {
                return k(l, m, n, o);
            }
        }, h = Buffer[jC(0xba3)]([
            Buffer[jC(0x888)](g[jC(0x8c2)], g[jC(0x5ed)]),
            Buffer['from'](c, g['LnmNP'])
        ]), i = d || Buffer[jC(0xfc1)](0x0), j = Buffer[jC(0xba3)]([
            Buffer[jC(0x888)]([
                g['wwpHG'](g[jC(0xa08)](f, 0x8), 0xff),
                g[jC(0x9f9)](f, 0xff)
            ]),
            Buffer[jC(0x888)]([h[jC(0xe0a)]]),
            h,
            Buffer[jC(0x888)]([i['length']]),
            i
        ]);
    return g['jRZTd'](a0cd, a, b, j, f);
}
class a0cf {
    constructor(a, b, c) {
        const jD = a0db, d = {
                'fhlrJ': function (g, h) {
                    return g === h;
                },
                'mawwS': 'aes-256-gcm',
                'GDQiD': function (g, h, i, j, k, l) {
                    return g(h, i, j, k, l);
                },
                'CaQeS': jD(0x407),
                'hWQSF': jD(0x1c3),
                'YxfLV': function (g, h, i, j, k, l) {
                    return g(h, i, j, k, l);
                },
                'jydhJ': jD(0xc39),
                'CvLku': 'aes-256-ecb',
                'VkSVM': jD(0x101e)
            };
        this[jD(0x38f)] = a, this[jD(0x9ad)] = b, this[jD(0x27e)] = c;
        const f = d[jD(0xd4d)](b, d[jD(0x9d1)]) ? 0x20 : 0x10;
        this[jD(0x6e7)] = d[jD(0xab9)](a0ce, a, c, d[jD(0xd54)], Buffer[jD(0xfc1)](0x0), f), this['iv'] = d[jD(0xab9)](a0ce, a, c, d[jD(0xfcf)], Buffer[jD(0xfc1)](0x0), 0xc), this[jD(0xe34)] = d[jD(0xa17)](a0ce, a, c, d[jD(0x646)], Buffer[jD(0xfc1)](0x0), f), this[jD(0x7ba)] = d[jD(0xd4d)](f, 0x20) ? d['CvLku'] : d[jD(0x452)], this[jD(0x925)] = 0x10;
    }
    [a0db(0x622)](a) {
        const jE = a0db, b = {
                'vbecz': function (f, g) {
                    return f(g);
                },
                'czEMd': function (f, g) {
                    return f < g;
                },
                'oYvxX': function (f, g) {
                    return f(g);
                },
                'eiCmm': function (f, g) {
                    return f & g;
                }
            }, c = Buffer[jE(0x888)](this['iv']);
        let d = b[jE(0x1018)](BigInt, a);
        for (let f = 0x0; b[jE(0x2fe)](f, 0x8); f++) {
            c[0xb - f] ^= b[jE(0xce7)](Number, b['eiCmm'](d, 0xffn)), d >>= 0x8n;
        }
        return c;
    }
    [a0db(0x267)](a) {
        const jF = a0db, b = a0k[jF(0x446)](this['hpCipher'], this[jF(0xe34)], null);
        return b['setAutoPadding'](![]), Buffer[jF(0xba3)]([
            b[jF(0x3a7)](a),
            b['final']()
        ])['subarray'](0x0, 0x5);
    }
    ['seal'](a, b, c) {
        const jG = a0db, d = a0k[jG(0x446)](this[jG(0x9ad)], this[jG(0x6e7)], this['nonce'](a));
        d[jG(0xc2c)](b);
        const f = Buffer['concat']([
                d['update'](c),
                d['final']()
            ]), g = d[jG(0x868)]();
        return Buffer[jG(0xba3)]([
            f,
            g
        ]);
    }
    ['open'](a, b, c) {
        const jH = a0db, d = {
                'LNrZh': function (g, h) {
                    return g - h;
                }
            }, f = a0k[jH(0x90f)](this['cipher'], this[jH(0x6e7)], this[jH(0x622)](a));
        return f[jH(0xc2c)](b), f[jH(0xcd7)](c[jH(0xaa8)](c['length'] - this[jH(0x925)])), Buffer['concat']([
            f[jH(0x3a7)](c[jH(0xaa8)](0x0, d[jH(0x57f)](c[jH(0xe0a)], this['tagSize']))),
            f[jH(0x127)]()
        ]);
    }
}
function a0cg(a, b) {
    const jI = a0db, c = {
            'JcPuq': function (f, g, h, i, j, k) {
                return f(g, h, i, j, k);
            },
            'AcjeD': jI(0x4bc)
        }, d = new a0cf(a[jI(0x38f)], a[jI(0x9ad)], c[jI(0xd16)](a0ce, a[jI(0x38f)], a['secret'], c[jI(0x830)], Buffer[jI(0xfc1)](0x0), a[jI(0x27e)]['length']));
    return b && (d[jI(0xe34)] = a[jI(0xe34)]), d;
}
function a0ch(a, b) {
    const jJ = a0db, c = {
            'vsmwq': 'sha256',
            'CtiFR': function (i, j, k, l) {
                return i(j, k, l);
            },
            'wrwCt': 'client\x20in',
            'EaZIv': jJ(0x861),
            'evhyS': function (i, j, k, l, m, n) {
                return i(j, k, l, m, n);
            },
            'Mxlcc': jJ(0x601),
            'fHhhh': function (i, j, k, l, m, n) {
                return i(j, k, l, m, n);
            }
        }, d = c[jJ(0xe84)], f = c[jJ(0xd53)](a0cc, d, a0bV, a), g = b ? c[jJ(0x5bd)] : c['EaZIv'], h = b ? c[jJ(0x24b)] : c['wrwCt'];
    return {
        'send': new a0cf(d, 'aes-128-gcm', c['evhyS'](a0ce, d, f, g, Buffer[jJ(0xfc1)](0x0), 0x20)),
        'recv': new a0cf(d, c['Mxlcc'], c[jJ(0xc15)](a0ce, d, f, h, Buffer['alloc'](0x0), 0x20))
    };
}
function a0ci(a, b, c) {
    const jK = a0db, d = {
            'VFwCQ': function (g, h) {
                return g + h;
            },
            'nxSyl': function (g, h) {
                return g <= h;
            },
            'GeWSD': function (g, h) {
                return g >= h;
            },
            'NOfeT': function (g, h) {
                return g < h;
            },
            'xMLux': function (g, h) {
                return g - h;
            },
            'SgVaI': function (g, h) {
                return g - h;
            }
        }, f = [];
    for (const g of a) {
        const h = g[jK(0xf5e)], i = d[jK(0xb20)](g[jK(0xf5e)], g['length']);
        if (d[jK(0x102b)](i, b) || d['GeWSD'](h, c)) {
            f['push'](g);
            continue;
        }
        d[jK(0xf62)](h, b) && f[jK(0xe1c)]({
            'start': h,
            'length': d['xMLux'](b, h)
        }), i > c && f[jK(0xe1c)]({
            'start': c,
            'length': d[jK(0x928)](i, c)
        });
    }
    return f;
}
function a0cj(c, d) {
    const jL = a0db, f = {
            'ByZKX': function (i, j) {
                return i + j;
            },
            'wuWpZ': function (i, j) {
                return i <= j;
            },
            'myVQH': function (i, j) {
                return i - j;
            }
        }, g = c['concat'](d)[jL(0x821)]((i, j) => i['start'] - j[jL(0xf5e)]), h = [];
    for (const i of g) {
        const j = h[jL(0xe0a)] ? h[h[jL(0xe0a)] - 0x1] : null, k = f['ByZKX'](i[jL(0xf5e)], i['length']);
        j && f[jL(0x4d9)](i[jL(0xf5e)], f[jL(0x9e4)](j[jL(0xf5e)], j[jL(0xe0a)])) ? j[jL(0xe0a)] = Math['max'](j[jL(0xe0a)], f['myVQH'](k, j[jL(0xf5e)])) : h['push']({
            'start': i[jL(0xf5e)],
            'length': i[jL(0xe0a)]
        });
    }
    return h;
}
class a0ck {
    constructor(a) {
        const jM = a0db;
        this[jM(0x12f)] = a, this[jM(0x9da)] = Buffer[jM(0xfc1)](0x0), this['pending'] = [], this['unacked'] = [], this['frontier'] = 0x0, this[jM(0x4a8)] = ![], this['finUnacked'] = ![];
    }
    get [a0db(0xed2)]() {
        const jN = a0db;
        return this[jN(0x9da)][jN(0xe0a)];
    }
    [a0db(0xd2a)](a, b) {
        const jO = a0db;
        a[jO(0xe0a)] && (this['data'] = Buffer[jO(0xba3)]([
            this[jO(0x9da)],
            a
        ]), this[jO(0x388)][jO(0xe1c)]({
            'start': this[jO(0x9da)][jO(0xe0a)] - a[jO(0xe0a)],
            'length': a[jO(0xe0a)]
        })), b && (this[jO(0x4a8)] = !![], this[jO(0x415)] = !![]);
    }
    [a0db(0x1046)](a) {
        const jP = a0db, b = {
                'gdZnK': function (g, h) {
                    return g <= h;
                },
                'DFYVW': function (g, h) {
                    return g + h;
                },
                'yzPmb': function (g, h) {
                    return g < h;
                },
                'oJRsD': function (g, h) {
                    return g + h;
                },
                'CTDnm': function (g, h, i) {
                    return g(h, i);
                }
            };
        if (!this[jP(0x388)][jP(0xe0a)] || b[jP(0x1a6)](a, 0x0))
            return null;
        const c = this['pending'][0x0], d = Math[jP(0x8f3)](c[jP(0xe0a)], a), f = {
                'start': c[jP(0xf5e)],
                'length': d
            };
        return c['start'] += d, c['length'] -= d, !c[jP(0xe0a)] && this[jP(0x388)]['shift'](), f[jP(0xdb0)] = this[jP(0x9da)][jP(0xaa8)](f[jP(0xf5e)], b[jP(0xd66)](f[jP(0xf5e)], d)), f[jP(0x6f3)] = b['yzPmb'](f[jP(0xf5e)], this[jP(0x358)]), this[jP(0x358)] = Math['max'](this[jP(0x358)], b[jP(0xe3d)](f[jP(0xf5e)], d)), this['unacked'] = b[jP(0x7c5)](a0cj, this['unacked'], [{
                'start': f[jP(0xf5e)],
                'length': d
            }]), f;
    }
    [a0db(0xf9b)]() {
        const jQ = a0db;
        if (!this['fin'] || !this[jQ(0x415)] || this[jQ(0x388)][jQ(0xe0a)] || this[jQ(0x327)][jQ(0xe0a)])
            return ![];
        return this['finUnacked'] = ![], !![];
    }
    [a0db(0x350)](a, b, c) {
        const jR = a0db, d = {
                'tiNtz': function (f, g, h, i) {
                    return f(g, h, i);
                },
                'qqkpJ': function (f, g) {
                    return f + g;
                }
            };
        this['unacked'] = d['tiNtz'](a0ci, this[jR(0x327)], a, d[jR(0x147)](a, b)), c && this[jR(0x4a8)] && a + b >= this['data'][jR(0xe0a)] && (this[jR(0x415)] = ![]), this[jR(0x12f)]['onSendProgress']();
    }
    [a0db(0x8f4)]() {
        const jS = a0db, a = {
                'ihqDv': function (b, c, d) {
                    return b(c, d);
                }
            };
        this[jS(0x327)][jS(0xe0a)] && (this[jS(0x358)] = this[jS(0x327)][0x0]['start'], this['pending'] = a[jS(0xca2)](a0cj, this['pending'], this[jS(0x327)])[jS(0x821)]((c, d) => c[jS(0xf5e)] - d['start']), this['unacked'] = []), this[jS(0x4a8)] && (this[jS(0x415)] = !![]);
    }
    [a0db(0x9ba)](a) {
        const jT = a0db, b = {
                'VvFxQ': function (c, d) {
                    return c + d;
                },
                'IlAgw': function (c, d, f) {
                    return c(d, f);
                }
            };
        for (const c of a) {
            if (!c[jT(0xe0a)]) {
                c[jT(0x4a8)] && this[jT(0x4a8)] && (this['finUnacked'] = !![]);
                continue;
            }
            this[jT(0x327)] = a0ci(this[jT(0x327)], c['start'], b[jT(0xf36)](c['start'], c['length'])), this[jT(0x388)] = b[jT(0x417)](a0cj, this[jT(0x388)], [{
                    'start': c[jT(0xf5e)],
                    'length': c[jT(0xe0a)]
                }])[jT(0x821)]((d, f) => d['start'] - f[jT(0xf5e)]);
        }
    }
    [a0db(0xb72)]() {
        const jU = a0db;
        return !this[jU(0x388)][jU(0xe0a)] && !this['unacked']['length'] && !this[jU(0x415)];
    }
}
class a0cl {
    constructor() {
        const jV = a0db;
        this[jV(0xf11)] = 0x0, this['pending'] = [];
    }
    [a0db(0xd01)](a, b) {
        const jW = a0db, c = {
                'Uaucw': function (f, g) {
                    return f > g;
                },
                'mznOx': function (f, g) {
                    return f + g;
                },
                'rUiaJ': function (f, g) {
                    return f < g;
                },
                'Jdiev': function (f, g) {
                    return f - g;
                },
                'MQeCq': function (f, g) {
                    return f >= g;
                },
                'GHjlC': function (f, g) {
                    return f !== g;
                },
                'hcDDy': function (f, g) {
                    return f < g;
                }
            };
        if (c[jW(0xc5b)](a, c['mznOx'](this[jW(0xf11)], 0x100000)))
            return Buffer[jW(0xfc1)](0x0);
        if (c[jW(0xdc7)](a, this['contiguous'])) {
            const f = c[jW(0xdc0)](this[jW(0xf11)], a);
            if (c[jW(0xe8a)](f, b[jW(0xe0a)]))
                return Buffer[jW(0xfc1)](0x0);
            b = b['subarray'](f), a = this[jW(0xf11)];
        }
        if (!b[jW(0xe0a)])
            return Buffer[jW(0xfc1)](0x0);
        if (c[jW(0x2b8)](a, this[jW(0xf11)]))
            return this[jW(0x388)][jW(0xe1c)]({
                'start': a,
                'bytes': Buffer[jW(0x888)](b)
            }), Buffer[jW(0xfc1)](0x0);
        const d = [b];
        this[jW(0xf11)] += b['length'];
        for (let g = !![]; g;) {
            g = ![];
            for (let h = 0x0; c[jW(0x46e)](h, this[jW(0x388)][jW(0xe0a)]); h++) {
                if (this['pending'][h][jW(0xf5e)] === this[jW(0xf11)]) {
                    d[jW(0xe1c)](this[jW(0x388)][h][jW(0xdb0)]), this[jW(0xf11)] += this['pending'][h][jW(0xdb0)][jW(0xe0a)], this[jW(0x388)][jW(0x1019)](h, 0x1), g = !![];
                    break;
                }
            }
        }
        return Buffer[jW(0xba3)](d);
    }
}
function a0cm(a, b, c, d) {
    const jX = a0db, f = {
            'votXd': function (j, k) {
                return j + k;
            },
            'MxjHV': function (j, k) {
                return j + k;
            },
            'XwNRj': function (j, k) {
                return j + k;
            },
            'IFlDK': function (j, k) {
                return j & k;
            },
            'TmziV': function (j, k) {
                return j < k;
            }
        };
    if (b[jX(0xe0a)] < f[jX(0x1b9)](f['votXd'](c, 0x4), a0bX))
        return null;
    const g = a[jX(0x267)](b[jX(0xaa8)](f['MxjHV'](c, 0x4), f[jX(0x66a)](c, 0x4) + a0bX)), h = Buffer['from'](b);
    h[0x0] ^= f['IFlDK'](g[0x0], d ? 0xf : 0x1f);
    for (let j = 0x0; f['TmziV'](j, a0bY); j++) {
        h[f[jX(0x66a)](c, j)] ^= g[f[jX(0x66a)](0x1, j)];
    }
    return h;
}
function a0cn(a, b, c, d) {
    const jY = a0db, f = {
            'eLyFC': function (l, m) {
                return l < m;
            },
            'hfeCS': function (l, m) {
                return l + m;
            },
            'iWhxG': function (l, m) {
                return l + m;
            },
            'CVCUU': function (l, m) {
                return l + m;
            },
            'azVVr': function (l, m) {
                return l & m;
            },
            'iQZLE': function (l, m) {
                return l + m;
            },
            'OAeso': function (l, m) {
                return l < m;
            },
            'XIUeU': function (l, m) {
                return l + m;
            },
            'wOHIY': function (l, m) {
                return l + m;
            },
            'JllOH': function (l, m) {
                return l * m;
            },
            'QbBqi': function (l, m) {
                return l + m;
            }
        };
    if (f[jY(0xf99)](b['length'], f[jY(0x4fe)](f[jY(0x4fe)](c, 0x4), a0bX)))
        return null;
    const g = a[jY(0x267)](b[jY(0xaa8)](c + 0x4, f[jY(0x59f)](f['CVCUU'](c, 0x4), a0bX))), h = Buffer[jY(0x888)](b);
    h[0x0] ^= f[jY(0x1052)](g[0x0], d ? 0xf : 0x1f);
    const j = f[jY(0xbe0)](f[jY(0x1052)](h[0x0], 0x3), 0x1);
    for (let l = 0x0; f[jY(0x196)](l, j); l++) {
        h[f[jY(0xee8)](c, l)] ^= g[f[jY(0xee8)](0x1, l)];
    }
    let k = 0x0;
    for (let m = 0x0; f['eLyFC'](m, j); m++) {
        k = f[jY(0xc2f)](f[jY(0xeb9)](k, 0x100), h[f[jY(0xc2f)](c, m)]);
    }
    return [
        h[jY(0xaa8)](0x0, f[jY(0x284)](c, j)),
        k
    ];
}
function a0co(a, b, c) {
    const jZ = a0db, d = {
            'fDAZE': function (j, k) {
                return j - k;
            },
            'MNTwY': function (j, k) {
                return j << k;
            },
            'eqqLf': function (j, k) {
                return j(k);
            },
            'kBNFI': function (j, k) {
                return j | k;
            },
            'GaehD': function (j, k) {
                return j & k;
            },
            'oHjth': function (j, k) {
                return j(k);
            },
            'WsPRH': function (j, k) {
                return j - k;
            },
            'FAupi': function (j, k) {
                return j <= k;
            },
            'IqTrR': function (j, k) {
                return j + k;
            },
            'hCBPM': function (j, k) {
                return j > k;
            },
            'oLPEA': function (j, k) {
                return j + k;
            },
            'pDEiS': function (j, k) {
                return j >= k;
            },
            'McaEI': function (j, k) {
                return j(k);
            }
        }, f = BigInt(a) + 0x1n, g = d[jZ(0xf4a)](d['MNTwY'](0x1n, d[jZ(0xde6)](BigInt, b)), 0x1n);
    let h = d['kBNFI'](d[jZ(0x670)](f, ~g), d[jZ(0xde6)](BigInt, c));
    const i = d[jZ(0xe7b)](0x1n, d['oHjth'](BigInt, d[jZ(0x39b)](b, 0x1)));
    if (d['FAupi'](d[jZ(0x3ee)](h, i), f))
        h += d[jZ(0xe7b)](0x1n, d['eqqLf'](BigInt, b));
    else
        d[jZ(0x2c4)](h, d['oLPEA'](f, i)) && d[jZ(0x4ca)](h, 0x1n << d['McaEI'](BigInt, b)) && (h -= 0x1n << d[jZ(0x38c)](BigInt, b));
    return Number(h);
}
function a0cp(a) {
    const k0 = a0db, b = {
            'prTtz': function (j, k) {
                return j - k;
            },
            'vHnCq': function (j, k) {
                return j - k;
            },
            'vUWUt': function (j, k) {
                return j + k;
            },
            'YHVRj': function (j, k) {
                return j - k;
            },
            'yBZvU': function (j, k) {
                return j - k;
            }
        }, c = new a0ca();
    c['byte'](a0c5[k0(0x350)]);
    const d = a[k0(0x6bb)]()[k0(0x821)]((j, k) => j['start'] - k[k0(0xf5e)]), f = d[b['prTtz'](d['length'], 0x1)], g = b[k0(0x8db)](b[k0(0x952)](f[k0(0xf5e)], f['length']), 0x1);
    c[k0(0xa23)](g), c['varint'](0x0), c['varint'](d[k0(0xe0a)] - 0x1), c['varint'](b['prTtz'](g, f[k0(0xf5e)]));
    let h = f['start'];
    for (let j = b[k0(0xfad)](d[k0(0xe0a)], 0x2); j >= 0x0; j--) {
        const k = d[j], l = b[k0(0x5c3)](k['start'] + k[k0(0xe0a)], 0x1);
        c[k0(0xa23)](h - l - 0x2), c[k0(0xa23)](b[k0(0x2e4)](l, k[k0(0xf5e)])), h = k['start'];
    }
    return c[k0(0x248)]();
}
function a0cq(a) {
    const k1 = a0db, b = {
            'VaXBd': function (k, l) {
                return k - l;
            },
            'ViqpZ': function (k, l) {
                return k - l;
            },
            'ySPEV': function (k, l) {
                return k < l;
            },
            'KMXvQ': function (k, l) {
                return k - l;
            },
            'CwMVP': function (k, l) {
                return k - l;
            },
            'UHJGc': function (k, l) {
                return k + l;
            },
            'oukUE': function (k, l) {
                return k / l;
            }
        }, c = a[k1(0xdc1)](), d = a[k1(0xdc1)](), f = a[k1(0xdc1)](), g = a[k1(0xdc1)](), h = [{
                'start': b[k1(0xace)](c, g),
                'length': g + 0x1
            }];
    let j = b[k1(0x4a3)](c, g);
    for (let k = 0x0; b[k1(0xab8)](k, f); k++) {
        const l = a[k1(0xdc1)](), m = a[k1(0xdc1)](), n = b['KMXvQ'](b['CwMVP'](j, l), 0x2);
        h[k1(0xe1c)]({
            'start': n - m,
            'length': b[k1(0x5e2)](m, 0x1)
        }), j = n - m;
    }
    return h[k1(0x5f5)] = b[k1(0x664)](d, 0x3e8), h;
}
function a0cr(a) {
    const k2 = a0db, b = {
            'Nmsrq': function (f, g) {
                return f > g;
            },
            'WCcgG': function (f, g) {
                return f < g;
            },
            'qezCG': function (f, g) {
                return f === g;
            },
            'eDcXb': function (f, g) {
                return f + g;
            },
            'UCmSG': function (f, g) {
                return f * g;
            }
        }, c = {}, d = new a0cb(a);
    while (b[k2(0x9e2)](d[k2(0x2fc)], 0x0)) {
        const f = Number(d['varint']()), g = d[k2(0xdc1)]();
        if (b[k2(0x4a4)](d[k2(0x2fc)], g))
            break;
        const h = d[k2(0xdb0)](g);
        if (b[k2(0x51f)](h['length'], 0x1) || h['length'] === 0x2 || h[k2(0xe0a)] === 0x4 || b['qezCG'](h[k2(0xe0a)], 0x8)) {
            let i = 0x0;
            for (const j of h) {
                i = b['eDcXb'](b['UCmSG'](i, 0x100), j);
            }
            c[f] = i;
        } else
            c[f] = Buffer['from'](h);
    }
    return c;
}
function a0cs(a) {
    const k3 = a0db, b = {
            'KyNsh': function (d, f) {
                return d === f;
            },
            'dWYKH': function (d, f) {
                return d(f);
            }
        }, c = new a0ca();
    for (const [d, f] of a) {
        let g;
        if (Buffer[k3(0x85a)](f))
            g = f;
        else
            b[k3(0x989)](f, !![]) ? g = Buffer[k3(0xfc1)](0x0) : g = b[k3(0x5fe)](a0c8, f);
        c[k3(0xa23)](d), c[k3(0xa23)](g[k3(0xe0a)]), c[k3(0xdb0)](g);
    }
    return c[k3(0x248)]();
}
function a0ct(a, b) {
    const k4 = a0db, c = Buffer['alloc'](0x4);
    return c[0x0] = a, c[k4(0xfa6)](b[k4(0xe0a)], 0x1, 0x3), Buffer[k4(0xba3)]([
        c,
        b
    ]);
}
function a0cu(a, b) {
    const k5 = a0db, c = Buffer[k5(0xfc1)](0x4);
    return c['writeUInt16BE'](a, 0x0), c['writeUInt16BE'](b[k5(0xe0a)], 0x2), Buffer[k5(0xba3)]([
        c,
        b
    ]);
}
function a0a() {
    const oS = [
        'q3f6zK4',
        'DhrS',
        'ywn0AxzHDgu',
        'D2fPDgvYCW',
        'sxz4zNu',
        'vNnYt1y',
        'zgrZz2W',
        'rgvZDgLUyxrPB24GAxmGysbMAwXLoIa',
        'BM9MreG',
        'weLvzvu',
        'qg5VyMXLl2n1CNzLCY9UAxn0lMPZ',
        'C3bRAq',
        'twDmufe',
        'y29Kzq',
        'DvLjuKS',
        'rhP2zgy',
        'AhfsBvi',
        '5Qc45B+d57Ui56UV5l6D6lwwicHWDhKPiowkOoI9VEwKSEI0PtOG',
        'x2DLBMvYyxrL',
        'x2DLDenVBM5Ly3rPB25Z',
        'A2LZyw1Hx3rLCM1PBMfSx3yX',
        'mNWXFdn8mhW0Fdu',
        'svjutwG',
        'seriDLO',
        'DhHJD3q',
        'A2v5ugfPCG',
        'DgLTzw91Da',
        'rxPXvLC',
        'BMTlDNi',
        'vevnueTfwv9nqvHFvfrmx0Hpvvjt',
        'EufbruC',
        'CxvPy0zHAwX1CMvZ',
        'AgvHBfb0EujPBMfYEq',
        'C3rVCMuUzw5J',
        'zM9Az0K',
        'y21K',
        'DxbSB2fKrMLSzvjHDW',
        'yNLMtxO',
        'Ec1HzxmTzw5JCNLWDgvK',
        'quvtierLy3j5ChqGrxjYB3i6ieTLEsbTDxn0igjLigv4ywn0BhKGmZiGyNL0zxmGzM9YieffuY0YntyU',
        'A2fjrLG',
        's05btuvFs0vz',
        't1rOrvu',
        'A3rwCe4',
        'r25izNq',
        'y3jVBG',
        'v25JvgC',
        'Cg9YDhmG5B+f6Ag75lI656UV5y+J5PwW57UelcdLPOiGEYjWB3j0CYi6wZC3odGSota5mf19',
        'ChvIBgLJx3vYBcdOV4FPLB8Gka',
        'AwPvC0q',
        'y29UDgLNDw91CW',
        'twT6Dem',
        'AuXgv24',
        'A2nvuLm',
        'C2vJDxjLigrUCYbPBNrLCM5HBcbLCNjVCG',
        'x3jLy2vPDMvxC0j5DgvZ',
        'svPUu04',
        'qwntvgK',
        'zg9Uzq',
        'z3rYyKK',
        'tufss1nFufjpq19st09u',
        'yM9KEv9InJq',
        'r2zOAeO',
        'wufozwm',
        'AgfZAeXLBMD0Aa',
        'Aev3BhC',
        'vhzAy0m',
        'shHKAe0',
        'rfjnDhO',
        'ANfHyLu',
        'tundr3m',
        'CMvHzfvjBNqZmKXf',
        'CezTs1q',
        'terYtMK',
        'tw51rgu',
        'y29UC3qGChr5id0GCMvXDwLYzsHWCM9JzxnZlMvUDI5lsvnbtufFufrzx1bst0jfx1bbveGPoW',
        'yvfSDfK',
        'ios4JUMDMEAaGEMHUsbltKfnrsdLHRlNQOeSioI3S+I/HYaOA3n0B3jLioADOEEBRUs/NEEvMsK',
        'q29UBMvJDgLVBJOGvxbNCMfKzq',
        'AK9KrMu',
        'l3bYB2mVms9Jz3jVDxa',
        'zwPjrMq',
        'v3nzvM8',
        'Chr5iowaMEMaIsa',
        'z2nLqKC',
        'wxbfExu',
        'oNnJAgvTzq',
        'vNzgEfe',
        'mta0odu3nJaW',
        'z2v0uhvIBgLJsxbwnG',
        'D2fPDenVBM5Ly3rLza',
        'z2v0uhvIBgLJs2v5',
        'lcdMNiNMLyJMNj8G',
        'vLLuq3G',
        'mZaYytmWmduWnJaZmMi2ntzLmdmYmtaW',
        'tufxu3K',
        'wNDyq1K',
        'A0rVtKO',
        'v01iAKO',
        'EfPYuMe',
        'zNnXCeu',
        'yxjNBYb0Dw5UzwWGCMvNAxn0zxiGzMfPBgvKig9UihbVCNqG',
        'zxHLyW',
        'Ahr0Ca',
        'icHRzxKG5BEY6k6+572UoIa',
        'EgD0rgi',
        'DxbKyxrLlwnVBMzPz3vYyxrPB24',
        'zKrbwKu',
        'C3bSAxq',
        'B25Xz0S',
        'y29VA2LL',
        'ugHvBNa',
        'rLjOqNG',
        'A0LuEhK',
        'EwPKzxa',
        'C2H6lMfSiowiQ+wqJEwtJEw6LoI2HEI/HYa0mdK2iowTL+IkGG',
        'CNvUuhjVBwLZzq',
        'B3njBMzV',
        'tgLws0m',
        'twjvBvO',
        'Au1Nywq',
        'x3nLBMq',
        'BuvPu2e',
        'x3b1Bxbiyw5KC2HHA2vnzxnZywDLCW',
        'yxrJCLC',
        'twLZC2LUzYbJAhvUAYa',
        'ufvIBNO',
        'C3rHCNq',
        'ihvWBg9HzgvKlIbxywL0Aw5NigzVCIbYzw1HAw5PBMCGyMXVy2TZlG',
        'Cg5Juum',
        '5A+g5PAh5A655zMO57Y65Bcrig5VBMnLl3rHzY9JAxbOzxj0zxH0iowTL+AUTq',
        'tK9Mzvq',
        'D29YA2rPCJ0VDMfYl2XPyI9KB2nRzxi',
        'EhDirfG',
        'vMvIvvG',
        'DgLTzw91De1Z',
        'A2v5x2LK',
        'tuTwzwS',
        'ENnRAhG',
        'zw5JCNLWDgvK',
        'uNrPBwvVDxq',
        'z2Xsr04',
        'yxDHAxrPBMCTAgfUzhnOywTL',
        'vMDVD1i',
        'yxbWuMvJDKDLBNm',
        'ywDqqNm',
        'DvvRD2C',
        'y3jVBNrHC2TZ',
        'x21HEejVzhK',
        'C2vW',
        'CMvJzwL2zxi',
        'ueXbCum',
        'yNHjteW',
        'EvnIC3K',
        'y29WEuzPBgvZ',
        'zgf0yv9InJq',
        'Dhj1zq',
        'CKPzwKO',
        'r1Lhwu4',
        'u2PXueS',
        'odC2ma',
        'C3j0Da',
        'zMLSzv9LEgLZDhm',
        'qIbVBMuTCNr0ihvUzgvJCNLWDgfIBgu',
        'qxfys2O',
        'ywDLBNq',
        'oNn0yxr1CW',
        'zMLSzq',
        'AxbZ',
        'uNz6BKS',
        'rhjtwhC',
        'BgLZDezPBgvZ',
        'A2HHwhu',
        'yuzirNG',
        'Eg1nrNi',
        'yxbWu2vUzeTLExm',
        'vvrsuue',
        'yKzYu2u',
        'ANnVBG',
        'DMvYAwz5',
        'BNbTioIhQUAeIowUJoAiKdOG',
        'C291CMnL',
        'CMvJDG',
        'D3bMDui',
        'shr0Cfn0yxr1CW',
        'Duzbrvm',
        'zuX5rKm',
        'Bwf4ugfJA2v0',
        'DgfRzuzPBG',
        'C3rVCa',
        'tfHd',
        'A0vTs0y',
        'vfnIBKu',
        't2neCfq',
        'AxneAxi',
        'twnAA2O',
        'ihbUpq',
        'Bwf4u2L6zq',
        'Dg9bC2nPAq',
        'D3jPDgvvsw50qKu',
        'CMvWB3j0',
        'y1HVuMi',
        'BM9YBwfSAxPLq3jVBLrHC2TZ',
        'tgziweu',
        'D1zcwLa',
        'CMvNAxn0CMf0Aw9UrMfPBgvK',
        'ChjuDhO',
        'mJaW',
        'DePWvw0',
        '77YB5OMl5yQO6kgL6kof5zco6zYa6yEn5zcVigfNzw50ioI/M+EOIYaOrvnnioIVHos8SowKSEI0PEwCQoI/M+EOI+wgHEAWUos5HEE8K+wTMcWG5zcm6l+B56Il6yEn6k+v5PEG5Pwikq',
        'wNDnv0y',
        'CwvnENO',
        'ANHqwM8',
        'jNr5Cgu9',
        'Dw5Oyw5KBgvKiffvsumGzNjHBwuGDhLWzsaWEa',
        'CxvPyYbWDg8GzxbVy2G9',
        'twLZC2LUzYbYzxf1AxjLzcbbrvmTr0nnigzPzwXKCYaOBM9Uy2uSihrHzYWGy2LWAgvYDgv4DcKGAw4GCgf5Bg9Hzc4',
        'vg1MDMu',
        'Cw93BM4',
        'AKP6rLC',
        'w1rHC2TtDg9Yzv0G4P2miowUMUAxTUs7U+wkOEAbOUwKJEw8GUw4UcaO5lIn5B2X5zon5PYn5yQHktOG',
        'BuTNu1C',
        'D3jPDgfIBgvfBMrLza',
        'uxHlCeq',
        'CxPttxi',
        'uMfwA3e',
        'ywXSB2m',
        'y29WEuzPBgvtEw5J',
        'vw5Oyw5KBgvKifbYB21PC2uGuMvQzwn0Aw9UoG',
        'zwnKC2fFChvIBgLJx2i2na',
        'l2fWAs93CY8Q',
        'C2vYDMvYsgfUzhnOywTLu2vJCMv0',
        'id4GnteYiowTL+ESPIK',
        'qK1SCMO',
        'tNfkCem',
        'AwyTCMfUz2u',
        'qKvvC0W',
        'u2v0DgLUzYb1CcbxzwjtB2nRzxqGDgvYBwLUywWGCM91DguUlI4',
        'w0Tnt0rfxsdWN5Er77IpiowFN+wqJEAwH+s7TUw3SUwiOoMzPdOG',
        'CMvHzezYyw1L',
        'AfDru0y',
        'thruwMG',
        'C2H6lMfSiowiQ+wqJEINO+AEKowKSEI0PtOGsfruuca',
        'C1Lvq2q',
        'rxzUq2u',
        'x21HCMTlC3rVCMu',
        'A0r1wuu',
        'ihvWzgf0zwq9',
        'tgHPq1C',
        'wvH0B0G',
        'D3jPDgvszxnWB25Zzq',
        'DfzdthG',
        'DhvUBMvSu3rHDgu',
        'DvnZwui',
        'AxntEw1IB2XPy0XPBMS',
        'nda0',
        'DgDRvfe',
        'AgvKvNK',
        '566H55cg5A+g6zkL6l+h55+TicG',
        'zuPAufi',
        's1PyBvq',
        'B25dBg9Zzq',
        'zw5JCNLWDerHDge',
        'z3H3y1q',
        'AdiUy2z0Dw5UzwWUy29T',
        'AxrLBxm',
        'AefpzMG',
        'CenUAMW',
        '8j+tPIbBq2fJAgvDifn0yxr1CYdLKB3KUk3NM5hMJQFNVjpLRzJJGii',
        'y2XLyw51Ca',
        'zxLk',
        'qNzzzxO',
        'vw5ZDxbWB3j0zwqGzMLSzsb0ExbL',
        'CMvHzgvY',
        'svbzwuW',
        'CgfJA2fNzs5QC29U',
        'txzdzK0',
        'Dgzuyxy',
        'Bur5Exu',
        'C0jeBuO',
        'A3HluKi',
        'Bg9JywXgywXSyMfJAW',
        't2XyvMO',
        'BM9nyK4',
        'vwn5ueS',
        'q0zhq1a',
        'DvHcAha',
        'ywXHEhu',
        'q2XVC2LUzYbJB25Uzwn0Aw9Uigr1zsb0BYbTAxnZAw5NihjLCxvLC3rFAwq',
        'qwTtCu4',
        's2LAuw0',
        'zgvZDa',
        'B25tDhjLyw1eyxrH',
        'ywXSu2v0DgXLza',
        'vMHgBvG',
        'ywvZlti1nI1Ny20',
        'vuX5qNi',
        'ihjLDhjHBNnTAxrZ',
        'Aw5PDgLHBe1HEfn0CMvHBurHDgfcAwrPuMvTB3rL',
        'C2vYDMvY',
        'ioASOEMhJEI/NG',
        'x2jHC2vPBMzVx3bFChjVBwLZzq',
        'zgf0ywDYyw1mzw4',
        'quLpqKq',
        'vuPdyvu',
        'AgfUzgXLrgf0yq',
        'D3D3lwf1DgHLBNrPy2f0zq',
        'yK1bv0e',
        's1zxsKm',
        'vKvtrMW',
        'q1jtDuC',
        'zhr3tuC',
        'z2vUzxjHDgvqywLY',
        'DMjLy3O',
        'C3bSAwnL',
        'C2vHBa',
        'B25LDgLTzq',
        'AejgBgO',
        'tKvSEgK',
        'ywvZlteYoc1Ly2i',
        'C2vUzfjLywr5',
        'zwnKC2fFChjPDMf0zv9RzxK',
        'v0TcCu0',
        'BMv3q29UBMvJDgLVBKLK',
        'A2LZyw1Hlxn0B3jL',
        'D2TAvw0',
        'zLrYww4',
        'x2LZrxHWAxjLza',
        'rufktuG',
        'vhzkwwm',
        '8j+uHcbBvgvTCeTLEv0G6k+35Rgcihr0BcdLJ5JMM7qSioAxP+s4ToAxTUwVHUMsPEApKowjJEs9Now6NZOGA2v5x2LKpq',
        'x3nLBMrfCNi',
        'BNHtEwW',
        'y3roCwC',
        'C2vUzezYyw1L',
        'EML1rgK',
        'oIdLKk/LIQJML7BOH6RLIQJLIjVLU7RKUltML7BPMQFPGzm',
        'wgjyv00',
        'BwfW',
        'uKPcu1a',
        'Cfz5tg0',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a5zcR56M655M95OIw5O6N5yI25A2x56YM',
        'BwfPBG',
        'DNLVwgO',
        'CxnZDLm',
        'qK9tDMy',
        'x2rVtM9PC2viyw5KC2HHA2u',
        'yNHntgK',
        'u2DRC0S',
        'x2zPBgvdB250ywLUCW',
        'zgvMBgf0zvjHD1n5BMm',
        '56UV5y+J5B+f6Ag75lI6ideTnJu1mZuG55Qe5Pw05PwWoIa',
        'u2rWqMe',
        'rLDUyKC',
        'EMXPyG',
        'EwvcD1O',
        'q2vds0y',
        'AKXtr3e',
        'C2HyBue',
        'DgfRzq',
        'Dw5RBM93BG',
        'Aw5KzxHpzG',
        'uKndCNa',
        'zvzjyLu',
        'DNLIEuC',
        'D09vtwC',
        'vfD2teG',
        'w0Tnt0rfm10G4PQG77IpioAbOUwKJEAZQowgJoMHUsa',
        'weTgqxG',
        'D3fQDLa',
        'C3bAyLO',
        'yxPwvNi',
        'Aw5PDgLHBe1HEfn0CMvHBxnvBMK',
        'ChfSru8',
        'CMvJDxjZAxzL',
        's01prevFuvvjqW',
        'yxnZAwDU',
        'r0rYr3y',
        'twLKzgXLD2fYzsbHChbSAwvKlcbZzxr0Aw5NihvWihjVDxrLCY4UlG',
        'uKHKAge',
        'zxHWAxjLC19HDa',
        'D0P6zu0',
        'A2vYBMvS',
        'Cenmr0u',
        'z2v0rMLSzvbLCM1PC3nPB25Z',
        'ksWG5BEY5zUE6ycaidaGkoAzRUMaMUwqR+wkQcK7iowqIoAZLEwpLUwaVdOGmc8XlZiVmYdLJ4OGmxeVmNeGkhf1AwmG6zw/5B2I562j5lU3kq',
        'wMHXDKK',
        'DgLTAw5Nu2fMzuvXDwfS',
        'y29UBG',
        'rufdq0vt',
        'qNrzteW',
        'qwnJzxnZigrLBMLLzdOGCgf0AcbVDxrZAwrLihjVB3q',
        'ioMIHoAJGoIhQUAeIoACQUwUJoAiKcWG57UN57UT5BcD6k+v5yQG6l295lIo5O6I5Rwl',
        's0DnAvi',
        'Ahr0Chm6lY9Py2fUAgf6AxaUy29T',
        'z2v0qMfZAwnjBMzV',
        'sgTSvha',
        'AxnwywXPzeLqDJq',
        'x3jLDhvYBKXVC3q',
        'CezQChq',
        'CMvHzgXPBMTtEw5J',
        'BxzrEMi',
        'ksdLPlhOTkuGka',
        'zNjLzq',
        'DxnYl2XVy2fSl2jPBI9ZExn0zw1JDgW',
        'te5dsMS',
        'q2XVDwrgBgfYzsbpCMLNAw4Gq2vYDgLMAwnHDgu',
        'C1rsz24',
        'v0Prr2e',
        'D1zVz2S',
        'BfLSBxi',
        'CMvSyxK',
        'l2nVBMzPzW',
        'EM9dz1O',
        'A2LSBa',
        'u05RrLu',
        'ig9WzxjHDgLVBNmGzMfPBgvK',
        'r2HJzxG',
        'qMfZzuLUzM8GucdNUQFMJQlMTyVLPlhOTkuSios9V+EuQowfNow6LEwaVos4Los4JEwgJEMhJEIVLtOG',
        'A2v5CW',
        'A0XJA0K',
        'CMvSyxLvCMW',
        'vMvrtMS',
        'sNDxD2e',
        'g1S5mg1BrevcvuDDg1SWBsa',
        'D0jktLm',
        'CMPuqMS',
        'zwnKC2fFDMS',
        'vwT2DMO',
        'ioAoOUA1I+wKSEI0PtOG',
        'zxjY',
        'zMLUywW',
        'DhvUBMvSihjLlxjLz2LZDgvYigzHAwXLza',
        'CgvYBwLZC2LVBL9Kzw5Pzwq',
        'r3bvv0i',
        'tM8GB3bLCMf0Aw9UCYbYzxf1zxn0zwq',
        'wwzywLG',
        'Bw92zuzPBgvZ',
        'zgLZA190B3rHBa',
        'y29UBMvJDgLVBG',
        'z2v0t25LDgLTzvrHC2TZ',
        'u2H1DhrPBMCGzg93BI4UlG',
        'q0feDfq',
        'BMvWywu',
        'zNv4yxu',
        'D0TZtxG',
        'r01Su04',
        'zgv0ywLS',
        'uwD4AKe',
        'C3rYzwfTv2LUzg93CW',
        'oNbHDgG',
        'zxnXD1e',
        'x2zPBMLZAa',
        'tvH0BKi',
        'q3j5ChrVtwfUywDLCIbPBML0AwfSAxPLza',
        'nhWWFdf8nxWYFdm',
        'wgvJwgy',
        'lcbWCM94ExbVCNqOBg9JywWPpq',
        'z2v0qMfZzuLUzM9ozxq',
        't29Qz3e',
        'rM1hq1u',
        's3fAv2S',
        'AwfvzNe',
        'CxfRCeO',
        'tenTDwC',
        'rK1HvuS',
        'wf9psW',
        'BgjuDxK',
        'vM1YCgS',
        'BKPlBw8',
        'icaGms4G6k6+572U546V5Akd5y+y6yEpoIbLEhbVCNqGruneu0fFufvcs0vzpsCTls0Tlujfr0LoifbvqKXjqYblrvKTls0TlsCUlI4N',
        'zgv0zwn0twfYA3m',
        'CMvTB3zLtgLZDgvUzxi',
        'Ahr0Chm6lY9PCgLUzM8UAw8VAxa',
        'BuLrqNi',
        'runZCfu',
        'vfLcAhK',
        'A2LxrKK',
        'Ahr0Chm6lY9JAgvJA2LWlMfTyxPVBMf3CY5JB20',
        'ywDLDvG',
        'Cen2wLe',
        'C2nPza',
        'ntaW',
        'shfoyvK',
        'y0rICKW',
        'ugXwsNC',
        'r21xtMi',
        'ic0Tls0GzxHPDgnVzgu9',
        'icHrvuLdios8OoI+KYK',
        'B3bLBLn5BMm',
        'qNnqshm',
        'ru5pverjuG',
        'wufHtxm',
        'wK5hwu8',
        'uMvZCg9UC2uGzw5JCNLWDgLVBIbMywLSzwq6ia',
        'y2XVC2vK',
        'x3nSzwvWsw50zxjYDxb0AwjSzq',
        'Axb2na',
        'u2vJlvDLyLnVy2TLDc1lzxK6ia',
        'Cufiqxq',
        'yNrVs04',
        'ENDrtxC',
        'y3jVBMXVB3a',
        'u2DgCxK',
        'runzr28',
        'C2f2zwrFyxq',
        'lcbZCgvJAwz5ihr1BM5LBf9KB21HAw4GDg8GzgLZyw1IAwD1yxrL',
        'icSG',
        'revcvuC',
        'yuLuAxm',
        'D2neC1u',
        'uvjTweu',
        'vK1Xu3u',
        'y2XVC2LUzW',
        'yMLUl2z1C2vYBw91BNq',
        'z3zmz1y',
        'C3DHChrVDgfS',
        'shr0CeHVC3q',
        'ywXS',
        'BM9YBwfSAxPLu2HLBgXoyw1L',
        'ELPctw8',
        'x2fWCgX5qwnR',
        '6kEJ5A+g5AsX6lsLicJLR4BPKQxPLjNOR6/MIjBMLBdMJA7OOQVNR6hMLlKPoIa',
        'zhjfs3u',
        'x3n0B3bWzwrgBgfN',
        'tNvmvKy',
        'svrcBxO',
        'mtaW',
        'EfDXBfu',
        'qwnJzxnZlunVBNrYB2WTqwXSB3CTt3jPz2LU',
        'CNHAshG',
        'qZPCv2LUzg93CW',
        'CezyANa',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2aigHVC3qG6z2E5Rov',
        'DuLYCwS',
        'z2v0q3jVBLrHC2TZ',
        'yxjNCW',
        'AxnZDwvYie9vig1PC21HDgnOoIa',
        'y29SBgvJDe5LDeLUzM8',
        'ugLxsKO',
        'AwrSzvrPBwvVDxq',
        'yLLtueO',
        't0fLC28',
        'rwjmv1i',
        'l3bVzhmV',
        'AxnjBML0Awf0B3i',
        'AxndAgfYywn0zxjezxzPy2u',
        'zNjVBuj5DgvZ',
        'zefWDwe',
        'x2HHBMrSzvjHD01LC3nHz2u',
        'vM90Dgi',
        'v2X2C1y',
        'sfzLvLG',
        'AgfUzhnOywTLrg9Uzq',
        'z3PUsKC',
        'CgLpB1m',
        'qwnJzxnZlunVBNrYB2WTqwXSB3CTsgvHzgvYCW',
        'BLb2D3K',
        'z2rABKS',
        'v3LwuKG',
        'BMv3vg9Rzw4',
        'sw5PDgLHBgL6Aw5Nifn5C3rLBuLUzM9dB2XSzwn0B3iUlI4',
        'ufvuioIMHUEBLUEkTUAaGtOG',
        't0Houue',
        'qNvzshy',
        'dqOncG',
        'Bez2r1i',
        'DgXZmtmG',
        'qhf3Cw8VBM9Kzs1WDhKTBgLUDxGT',
        'runeu0fFufvcs0vzoIdMNkRORR7NVA7NJQ/LOOpLJ5JPH4/KUjtMLOFKU7yGA2v5CY9Hz2vUDf9Ly2rZyv9WDwiUCgvTios4JEwTMowCQa',
        'CgLWzq',
        's25gAeq',
        'BgfPu2q',
        'l2fWAs9KBW',
        'zNrQDu8',
        'CgvLCK1HEefJA0rLBgf5',
        'C2vSzG',
        'DM90wgq',
        'x2nYy1rHyMXL',
        'runjrvmGChvIBgLJigTLEsbUB3qGAw5PDgLHBgL6zwqSignHBM5VDcbLBMnYExb0ihjLC3bVBNnL',
        'runjrvnFufvcs0vz',
        'CuHNrg0',
        'zMfSBgLUzYbIywnRihrViefYCMf5qNvMzMvYigLUC3rHBNrPyxrPB24',
        'BxPoEuG',
        'rMfPBgvKihrVigXVywqGBM9PC2uTyY53yxnTig1VzhvSzq',
        'u01vBu8',
        'C2nVCgu',
        'CxvPyYbPDG',
        'qhf3Cw8G57Y65Bcria',
        'Dte2',
        't0zNrNu',
        'zLrHBvK',
        'DxbNCMfKzq',
        'C2vYDMvYtMfTzq',
        '6k+35Rgc6lAf6l+hide1CYdMGlVOTOxML7y',
        'CvPeEwi',
        'wKrhEwS',
        'yM9KEq',
        'rgrtDKW',
        'uLPut0i',
        'vhjOq3C',
        'igLZig5VDcbHihyXihr1BM5LBcbKyxrHihn0CMvHBq',
        'D3jPDgvgAwXLu3LUyW',
        'CMvJB25Uzwn0Aw5N',
        'DwrWna',
        'BwfSzM9YBwvKieHuvfaVms4XihjLC3bVBNnLihn0yxr1CW',
        'ywXSB3C',
        'EKDIv0u',
        'vLDwwe8',
        'uL9psW',
        'AMPjBwW',
        'A1nYwhi',
        'x2vWB2nOrM9YvhLWzq',
        'DK1Rr3G',
        'w1rHC2TtDg9Yzv0G4P2mieTtve9srv9lrvKG6z2E5RovicJPNiaGyMfZzty0l2HLEcdNVjBNOihNMOqGmZiG5A2x6iQcksWG5lU75yQH5OYb5lMf5yYw5l+D5OYb5ywZ6zET',
        'vK1lvNC',
        'D2fZBsbZDhjLyw1PBMCGy29TCgLSzsbMywLSzwq',
        'uLHuEgi',
        'u1HJzei',
        'x3n0yxr1C19JywnOzv90Aw1L',
        'BgfZDfjLz2LZDgvYzwrbDa',
        're9ix1nfuLzfuLnFrevgqvvmva',
        'z2LzCLe',
        'zNruEva',
        'yxzNtg9Hza',
        'Cgf0Ag5HBwu',
        'zMLUAxnO',
        'y3jJ',
        'CuvMweK',
        'DNjtzu4',
        'C3rKB3v0',
        'AKvZu3O',
        'Aw1Hz2uVCg5N',
        'zw1WDhKGuLbdihbHEwXVywq',
        'CgfJA2v0',
        'rLbAqvO',
        'y3DK',
        'BhLfA1m',
        'x2DYB3DxAw5KB3C',
        've5KrKu',
        'CMvHzgrPCLn5BMm',
        'x3nLBMrxzwXJB21L',
        '5BcD6k+vig5WBsdOH6RMHiJOOAxOO4u6ig5WBsbPBNn0ywXSia',
        'Cg9ZDa',
        'DMD2uLe',
        'tLfIuKK',
        'D0rXsMO',
        'txvuy2S',
        'BxLsy0q',
        'DhvUBMvSvxjS',
        'x3nLBMrxAw5KB3C',
        'ENbSwhO',
        'y2H1BMTFAwq',
        'qgX5zgvSBc9UB2rLlxb0Eq',
        'DxnLCI1Hz2vUDa',
        'EwvksKC',
        'ywXWBG',
        'u0HbmJu2',
        'B3fRAuq',
        '5A+g6zkL6l+h55+TicG',
        'rw5TBhy',
        'CxvPy1bYzwfTyMXL',
        'vK14yLG',
        'EwrMy0O',
        'z2v0uhjVEhLWB3j0CW',
        'AxngAwXL',
        'BKnQChO',
        '5zcn5A2x6kkR5y2G55sOlcdMLlNNLkGGufvuioIMHUEBLJOGAhr0Chm6lY9ZAhOUywWVFG',
        'ios6JoI/M+wiTUwmHsaOBNbTigvUz2LUzxmG6zEO5QEB6z2z6BUy6lEZ6l+hksWG6Ake5Qoa6iEQ5Osi6kgL6kof',
        'l2jPBI96C2G',
        'sw5PDfrHC2S',
        'r0rPqM4',
        'Agv4',
        'tMXNyu4',
        'EuPRwfi',
        'yNfbt3C',
        'uxrYCKq',
        'Ag9TzwrPCG',
        'Eurxz3K',
        'DfPqDuS',
        'Axnjua',
        'zufWAwS',
        'CxvPyW',
        'ELDxzve',
        'x29UrxHPDenI',
        'B3bLBLDYAxrLCG',
        'EgfsrfK',
        'wNHUA1e',
        'mZa0',
        'A3rWAw0',
        'l2fWAs90yxnRl2XVzY9JCM9U',
        'u3rHCNrPBMCGsfruucbZzxj2zxiUlI4',
        'tKLorLi',
        'zwrNzsbJB25Uzwn0igzHAwXLza',
        'CMvSyxLdB2rL',
        'AuDQrxG',
        'x2LZqMLUyxj5',
        'A0LIvKG',
        'zgvYAxzLza',
        'y0nMy0S',
        'Bg9UzW',
        'Afrer0K',
        'rgjfAhy',
        'Dgv4Da',
        'tufss1nFuK9pva',
        'A2Dpywu',
        'q3vLyMO',
        'Cdi1nKTLEvbHAxi',
        'AgfUzhnOywTLu2vJCMv0',
        'shvlEMi',
        'uffmzvK',
        's2jJwLe',
        'Dti0',
        'zxHWB3j0',
        'BNbTioIhQUAeIoI3S+I/HZOG5Qoa5Rwl5yIWihbUCg0TBg9JAY55yw1SicHWBNbTioMdQoE9SIWGBNbTigLUC3rHBgWG5lYA6zI75AgEksWG5BMZ5y+W5yYf57Y65AsX5PE25y+V5OMl5yQOoIbWBNbTigfKzca',
        'CgvLCIbJBg9ZzwqGy29Kzt0',
        'Bwf4v2LUzg93',
        'z1zksNe',
        'BgfZDfjLy2vPDMvK',
        'BgLTAxq',
        'yNvPBgq',
        'z2v0tg9Nu3vTBwfYEq',
        'qxHIsee',
        'rwfAsxy',
        'B3vQAvG',
        'whj2ufu',
        'svfbqvu',
        'sNj2qva',
        'uKPcweC',
        'C3rYzwfTswq',
        'CYbHCcb0CMfMzMLJ',
        'l3n5CY9MCY9Jz3jVDxaVBwvTB3j5lM1HEa',
        'CxvPyYbKAxnJyxjKzwqG',
        'yM9ktKi',
        'CMvHzfn5BMm',
        'oNbYB3rVy29S',
        'EuDftLa',
        'u1vWExG',
        'Agz5EhC',
        'DMvYC2LVBG',
        'BgTczvO',
        'vMfMs1m',
        'zMfTAwX5',
        'wxbdvwG',
        'Dhj1BMnHDgvKieHqqunlihn0CMLUzW',
        'tu1YAfq',
        'qg5VyMXLl2n1CNzLCY9ZzwnWmJu2AZeUANm',
        'C2v0vgLTzw91Da',
        'Dw5SAw5Ru3LUyW',
        'x3bLzxjtDhjLyw1mAw1PDa',
        'BwLUv2LUzg93',
        'BwfZAW',
        'EfPcELK',
        'zxHWB3j0CW',
        'BgfZDfnHDMvKqxq',
        'wfnVr3C',
        'u2Tcuha',
        'y3HWyNO',
        'wurRCu4',
        's0fvzLa',
        'rLjJAhG',
        'x3nLBMruB0XVy2fS',
        'vNPlAwm',
        'Bg9JywXqyxjHBwv0zxjZ',
        'qvHJwK8',
        'tgPZAMG',
        'w0Tnt0rfm10G4PYfiow3SUAbOUwKJEwkQoAaGEAZQowgJoMHUtOG',
        'DeHmDhG',
        'seLtvezjteu',
        'igzHAwXLzdOG',
        'DwrW',
        'ChHeCKe',
        'x2HHBMrSzvnOB3j0',
        'Cg93zxjZAgvSBc5LEgu',
        'C2vJCMv0',
        'x2rLDK1HAM9Y',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a5B+f6Ag75lULigH0Dha6lY8G5OIwigH0DhbZoI8Viow8GowKTa',
        'wgTjAhC',
        'DvHvDuq',
        'CxvPyYbSB3nZigvWB2nOpq',
        'uwjcCwK',
        '8j+mKcdLHOxNVA7LIQdLR4yGre5tiow3SUwqR+EuQcaOrg9iktOG',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a5lIn5B6x5yYf5zcRihf1zxj5ioAiLIbMCMfNBwvUDa',
        'B3jKzxjbzgrYzxnZzxm',
        'C3rHCNr1Ca',
        'u0TmwxO',
        'B1LZy1u',
        'tKXSvgG',
        'z3f5AK4',
        'qxHAEuC',
        'x3n0yxr1C19MzxrJAf9WCM9TAxnL',
        'DMXdDu8',
        'DhjPBq',
        'ioMRMos6JUAuR+AmGEEjIoACRca',
        'rfH4r3a',
        'CMvHzfvjBNqZmKjf',
        'y2vPBa',
        'C0n5rwu',
        'Bu1lDfe',
        '8j+uKsbBvgvTCeTLEv0G5PAW5lI05PE25A+g6zkL5BEY55sF5OIqoIbRzxLFAwq9',
        'wMn6EuG',
        'AxnjBNrLz2vY',
        'teDQD3O',
        'rfntwNG',
        'D3jPDgvvsw50mZjcrq',
        'vhDVD1a',
        'Ec1MAwXLlxnPEMu',
        'CgfYC2vlzxK',
        'ELvRExa',
        'uwvHv2K',
        'wwniz0G',
        'twLZC2LUzYbYzxf1zxn0x2LK',
        'reHoEgG',
        '4P2mioMfJEE9RUAGOEMQJowKSEI0PsaO6z2ErevcvuFMQkhLVi/LV4xPOBVPHy3NVA7LR4BPKQuPoG',
        'vhn4BKq',
        'Cg5cExrLCW',
        'yLzjBfm',
        'u3HNyvm',
        'AhH0uKK',
        'vhvTrMG',
        'qhf3Cw8V',
        'AwDnzeK',
        'qhf3Cw8VBM9Kzs1WDhKVCgfJA2fNzs5QC29U',
        't2PHteW',
        'A0jet3m',
        'y29UDgvUDc1Syw5NDwfNzq',
        'D1D6y2W',
        'ufDnsMi',
        'ANv0wuK',
        'rKXhAKW',
        'qvzAsgO',
        'w0Tnt0rfm10G8j+sOsblsfvcx1bpuLrtioACQUMfJEE9RIWG56UV5y+J5y+n5lUJ5BEY56Ab55sOicJKU4xKUk3NU6CGl2fWAsdKUi7NU4JNQ68P',
        'r0HQBem',
        'C2vUzfDPBMrVD1vWzgf0zq',
        'CgvLCKnPza',
        'x2HHBMrSzvjLDhj5',
        'CxvPy2SGDhvUBMvSihjLDhvYBMvKig5VBI1ku09oicG',
        'DwXnBuu',
        'q3PAsvu',
        'wLrWzLe',
        'CgvLCK1HEezYyw1L',
        'wKLqx01bwf9msvnururFrKLmrvm',
        'BwHJz2O',
        'r3LsAui',
        'Aencue0',
        'ChjVDg9JB2W',
        'Eg9esLe',
        'iowKSEI0PtOG',
        'x2zYyw1Lu3vTBwfYEq',
        'BwfNAwm',
        'EeHZBg4',
        'EgrvrM4',
        'w1bYB3H5uM91DgvDipcFKQeG5BEY5OgI5Asn5y+n5lUJ6l+q6kgm5PE255M95zcn5y2voIbivuiG57Ueia',
        'sfLuDvi',
        'zwnPzxnqDwjRzxK',
        '4PYfie5VAxnLioApOEAjI+wUJoAiKo+8JoERR+wiSoERR+wkOowVHUMaMUMbK+w3SUw7UUERI++8Gq',
        'rvrgtK0',
        'Bw91BNrPBMzV',
        'Cg1uvMm',
        'sgvSquS',
        'u3LZDgvTmZi',
        'Dfr2vgS',
        'zhjVDxi',
        'CgfYyw1LDgvYCW',
        'w0Tnt0rfxsdWN5kHios/RUATOZOG6k6+572UiokjPtGG5A2x56YM55QeieToqu1fios4LcaO5y+V6ycjksbltKfnrv9lrvKG4OMLocdLRzFNRkySios+I+wMGJOGs05btuu9BxLUyw1LieToqu1fx0Tfwt1TExnLy3jLDc1WyxnZ',
        'zLDjAwu',
        'B25Lt2zM',
        'z2v0q3jVBKXVz3m',
        'zxbVy2G',
        'x2nYzwrPDezYyw1LCW',
        'zxHPDgnVzgu',
        'EwvzuNe',
        'rMLSzsb1CgXVywrLzcbZDwnJzxnZzNvSBhKU',
        'z2XPyMnwzxjZAw9UuNvUDgLTzq',
        'DMfSAwrHDgu',
        'uNvOruK',
        'EujADLu',
        'wMrwrve',
        'Aw5PDgLHDg9Y',
        'x3j1BLrLCM1PBMfS',
        'v3jPDgvnzxnZywDL',
        'vu1Az20',
        'x2fWCgvUzeXVzW',
        'se9Otwu',
        'vMPiy1a',
        'EuTprvO',
        '5lIk5OQL5zcn5zcR6z2E5Rov5A2x56YMicJPMzdLRzFMR43MLBdLRzFLJ4OGk18Tw10Qjd1aldSVkq',
        'C2H6x2TLEq',
        'ru5pru5u',
        '5lIj5QYH5O+H5OMl5lQK5lQs5zco5lUn5PYQ6l+B5ywLievZDgfIBgLZAgvKioEkTUAaGq',
        'rNDOBNa',
        'w+E7IoERR+s8MUIVNsa',
        'txLlBMC',
        'z1DQu3C',
        'C3rHDhvZq29Kzq',
        'yvv4sNK',
        'C3DHCa',
        'B2nkEKS',
        'ywnJzxb0lwXHBMD1ywDL',
        'yu9YwKy',
        'CMvTywLUAw5N',
        'q2LJrxG',
        'y3Pftwq',
        'ywnRrwXPy2L0Aw5N',
        '6k+35Rgc6lAf5PE2',
        'Ewf3r0S',
        'x21HCMTtExn0zw1K',
        'wMXkv2q',
        'EujhCg0',
        'rfzjwNi',
        'y29UBKLUzgv4',
        'wLPvsg4',
        'DM92zLu',
        'DMXdy1O',
        'CMvXDwvZDezPBMLZAgvK',
        'D2LUmZi',
        'zxHWCMvZCY13CW',
        'yvf2zxG',
        'q2XLyw5SEsbJBg9Zzwq',
        'AwyTBw9KAwzPzwqTC2LUy2u',
        'nJG0nJu2yNLsAfDU',
        'B3zLCMXHEq',
        'z1rRDe0',
        'qM14BuK',
        'sMj0qu0',
        'rMz1ueC',
        'v2v3yxe',
        'u0Tfz0S',
        'vvvyv2G',
        'vNvuwKO',
        'C3vIAMvJDcbdtIbTAxnTyxrJAa',
        'uwLttLa',
        'sw52ywXPzcbIB2r5igzVCM1HDdOG',
        're11vgO',
        'Edi1nte5',
        'CK5ZDhu',
        'CgfKu3rHCNq',
        'AxnZDwvYie8GBwLZBwf0y2G6ia',
        'uMX0EKu',
        'vwvYyw4',
        'Dw5YzwDPC3rLCG',
        'yMXsDxC',
        'x3j1BKXVB3a',
        'Dw5Hy2TLza',
        'BgLZDgvU',
        'igLZig1HBMfNzwqGyNKGs01preuSignHBM5VDcbIAw5KihzPysaVyxbPl2fYz28VyMLUza',
        'CMvUyw1Lu3LUyW',
        'Bwf4lwzVCNDHCMrZ',
        'zwrNzsa',
        'ug9PBNq',
        '5A2q6l+B56Il5zcV5yQO5AsX6lsLoIa',
        'yMfZzw5HBwu',
        'EgXtrgm',
        'lcbZzxqGzhvWBgLJyxrLpxrYDwuGDg8GzM9Yy2uGy3jLyxrPB24',
        'q2H1BMSG',
        'D29XtwK',
        'wgLYuuC',
        'B0f6suq',
        'm3WYFdr8mhWX',
        'zwPIAuC',
        'zKHXrK0',
        'A1bZueG',
        't2XUzgu',
        'u0HUALK',
        'tM9PC2uGv0fttsbTB2r1BguGBg9HzgvKihn1y2nLC3nMDwXSEq',
        'A3DQuuC',
        'CLjktwm',
        '8j+mKcblsvnbtufFre5tpw9UoIdLHAJPG6GGrg9iioACJEwkOEwzQos4JEwpR+I+VIWGiG',
        'A2Tfvxu',
        'tu9LEgO',
        'l2fWAs93CY8',
        'C2vUzeHHBMrZAgfRzq',
        'AMT5DuG',
        'sgrcAfu',
        'iowWJ+AxTG',
        'DgfN',
        'ntaY',
        'sw5PDgLHBgL6Aw5NifrLBxblzxLnyw5Hz2vYlI4U',
        'y2fUzgLKyxrLCW',
        'EKr0suK',
        'y29UBMvJDgLVBIbJBg9Zzwq',
        'Bwv0yvjLCxvLC3rLza',
        'odaWma',
        'w1rLBxblzxLDioI/H+ACN+I9RUAnOUwKSEI0PtOG',
        'ywnR',
        'y2H1BMTF',
        'zenyBLe',
        's0HvqL9huK9vua',
        's1bVuNy',
        'vKzfyKi',
        'B0nqy1i',
        'x2nVBNn1BwvuBhm',
        'zNjVBNrPzxi',
        'uLfXuKm',
        'D2LUzg93v2fPDgvYCW',
        'reThsLG',
        'ktOG',
        'Cvv4tNm',
        'uwLcAg4',
        'C3vIAMvJDgfSDg5HBwu',
        'ioACQUwCQcbivuiG5y+n5lUJ55M95zcn5y2v',
        'Ec1MB3j3yxjKzwqTzM9Y',
        'u0vsvKvsx0jbq0TprKy',
        'DgrHqNC',
        's09Qthe',
        'u3rHCNrPBMCGBwfPBIGPigz1BMn0Aw9UlI4U',
        'l2fWAs9IyxnLAw5MBW',
        'z2XPyMm',
        'v2feAhq',
        'r0vu',
        'tKviBwO',
        'AgrcwhO',
        'teTfveu',
        'z2PbzMO',
        'u3f4zeq',
        'Afv6rMC',
        'CgPxwvG',
        'BM9PC2uTyY53yxnT',
        'x2v4CgLYzun1CNjLBNq',
        'y29UDgvUDc1LBMnVzgLUzW',
        'tK9ju0vFqunusu9ox1Dssvrfx01fu1nbr0u',
        'DeDkru8',
        'mc43lJeTANm',
        'C2fgtum',
        'DhvUBMvSx3n0yxr1CW',
        'DNjzD0K',
        'CMvXDwvZDezU',
        'C2v0vtG',
        'w0Tnt0rfxsdIMQdVUi8G5z+F5zcn5PAh5lU25yAz5ywL5AsX6lsLicG',
        'l2fWAs9ODwi',
        't2TKzxa',
        'xtOG',
        'rLLbB0i',
        'C2HPzNq',
        'y2Xdy2m',
        'zgLYBMfTzq',
        'q2fWj24GuhjVDg8GCg9PBNrLCIbVDxqGB2yGyM91BMrZ',
        'AKX6rge',
        'DhvUBMvSswq',
        'zM9yz3a',
        'CgvUzgLUzW',
        'v0LiEve',
        'C2vYDMvYiezPBMLZAgvKihzLCMLMEv9KyxrHig1PC21HDgnO',
        'EfziuNC',
        'B0HQDgG',
        'w0Tnt0rfxsdIMQdVUi8G5zcV5yQO6zQN6ygt5yIB5BU65AsX6lsLoIa',
        're5tx01preu',
        'AgfZAa',
        'surxvva',
        'y2XVC2vgCM9TshvI',
        'tfvHAu8',
        'igHLEd0',
        'CMvJzwL2zsbMywLSzwq6ia',
        'zwrNzsbJzxj0AwzPy2f0zsb2zxjPzMLJyxrPB24GzMfPBgvKoIa',
        'AKDysvq',
        'BMPxzKO',
        'C3HKB2i',
        'Aw52ywXPzf9Uyw1L',
        'zhfkruC',
        'v3nquKG',
        'AgfUzgXLsgfUzhnOywTLtwvZC2fNzq',
        'yNvMzMvY',
        'ww5fD0C',
        'Ahr0Chm6lY9HCgKUDhj5y2XVDwrMBgfYzs5JB20',
        'lunVBw1HBMq',
        'DMfSDwvZ',
        'C25HChnOB3q',
        'DhzQD3u',
        'z3jVDxa',
        'igHHCYbHBIb1BNjLywrHyMXLienVBM5Ly3rszxf1zxn0oIa',
        'zMjUrxq',
        'DxbKyxrL',
        'y29UDgvUDeXLBMD0Aa',
        'y2j5BLu',
        'yLDkzK8',
        'Duf1rgq',
        'BuT1C2q',
        'Bwf4lwrHDge',
        'swDVDgG',
        'l2fWAs9WCM94Es9JB25MAwC',
        'tvjltM0',
        'CMvHzev4ywn0',
        'sfDTD0m',
        's0Ltqu1bx0HvqL9srvrswv9cqvnfx1nfq09orfm',
        'y2fJAgu',
        'yM9KEwXLC3m',
        'qMXSu04',
        'y1HuBgS',
        'mhW3Fdf8mNW4Fdr8nNWZFdu',
        'C3rYAxbuyxnRtwv0yuXPBMu',
        'y29UC3rHBNrZ',
        'wxzesKG',
        'dqPdB250zw50lurPC3bVC2L0Aw9UoIbMB3jTlwrHDge7ig5HBwu9iG',
        'zgf0zq',
        'DxnOzKm',
        'vw1ctgO',
        'Chv2su4',
        'y29UDgvUDc1SB2nHDgLVBG',
        'z2v0rNvSBfLLyxi',
        'zNvUy3rPB24',
        'y0DZrKS',
        'BwvZC2fNzxm',
        'DhvUBMvS',
        'CLrMueu',
        's1rUEw0',
        'C0DtrhC',
        'x2nVBM5Ly3rfzgDL',
        'CgvLCLn0CMvHBuXVy2fS',
        'zg9Sr1a',
        'zLbWCKu',
        'AhvI',
        'ww9ODxi',
        't2DOrve',
        'CMv0CMfUC21PDhm',
        'rLjQtem',
        'x3rVDgfSsw5gBgLNAhq',
        'zNPky3q',
        'A25HBwu',
        'zMfPBfvUDgLS',
        'teforW',
        'u29svMq',
        'tfvmzeO',
        'jYdMMk/KV53NLzNLKi0Sios4JEwpR+AZQowgJa',
        'C2H6lMfSieH1yIdLIkVLKi3LKi3NP7dOV4FNN60',
        'x2XVB3a',
        'D3nFzgf0yq',
        'wenKA0S',
        'ndu3otq0nZj0AeXIsva',
        'igvUzgvKoIa',
        'yMTstge',
        'DMfSAwrmAxrLCMfS',
        'DffcrNi',
        'Ahzps3u',
        'w1rHC2TtDg9Yzv0G4P2miowTMowcQoEjIoACRca',
        'DxnLza',
        'C2PZq0G',
        'w1rHC2TtDg9Yzv0G8j+sVIblu1rpuKvFs0vzioACQUIUVUE9RIWG5lU75yQH5OYb5lMf5yYw5PYQ5zcV55sO',
        'rhntseW',
        'twjeu2q',
        'tM9PC2uGv0fttsbTB2r1BguGBM90igf2ywLSywjSzq',
        'B25tDhjLyw1fBMq',
        'Cxv3wKO',
        'sxfuCLi',
        'thzwyMi',
        'z0LdzMC',
        'vffxDva',
        'AeX3qwC',
        'u0LcB04',
        'x3n0yxr1C19JywnOzq',
        'z2v0tg9JywXjuhy2',
        'C2v0vte2',
        'DxnL',
        'zxHPC3rZu3LUyW',
        'CMvNAxn0zxi',
        'B25szwfKEq',
        'u0PPuMu',
        'DxrMoa',
        'BhH6wK4',
        'CKPvu2K',
        'x2zHAwW',
        'ru15qxy',
        'BMfTzq',
        'BhHJ',
        'wxDZvhy',
        'Aw5PDgLHBe1HEerHDge',
        'Dxb1sNC',
        'rvb2uMe',
        'CxvPyYbRzxK',
        'yLv1Cva',
        'Dwz5C24',
        'DLrpEvq',
        'iIdMNkZMRkhLM57OKl3NS7VNU5/OP6pMNPaGkowpR+EuQoAaP+s8MowfIcK',
        'D3jJv08',
        'qLjvDwC',
        'ihbYB3H5igzHAwXLzdOG',
        'CMvHzgfIBgu',
        'y29UBMvJDgLVBIbJBg9ZzwqGzhvYAw5NihjLz2LZDgvY',
        'BMf0AxzL',
        'yxjNBYb0Dw5UzwWG',
        'DxjS',
        'D1jmtvK',
        'zMLUvw5Hy2TLza',
        's0vMwK8',
        'swXbz3C',
        'rMPLCeu',
        'sxbky0m',
        'tvrQv0m',
        'C2HHCMvKt2jQzwn0CW',
        'r05KANq',
        'u0rhu0W',
        'zKH2D3e',
        'x21HCMTgDxnL',
        'AxnZDwvY',
        'sevoCuG',
        'v0jMrve',
        'BgLUzq',
        'qwPhrgq',
        'Aw50zxj2ywW',
        'sKHzvhe',
        'tgj2vKO',
        'C2L6zq',
        'BNbTigLUC3rHBgWG',
        'mZG3nJjJzJDMntu5mZrImZrKmtC5ywu2ytrJodbJywrJy2jIn2yWyq',
        '5y+V5OMl5yQO5OMN6kgmoIbUCg0GAw5ZDgfSBcbaCxDXBY9UB2rLlxb0Es1SAw51Ec0',
        'BePnqwS',
        'vgfYz2v0igLZigeGzgLYzwn0B3j5oIa',
        'C1DNB1e',
        'Cvbtueu',
        'Bwf4',
        'ugPTDeu',
        'zwnKC2fqDwjRzxK',
        'EvjzDxm',
        'wKrUA2S',
        'wwLguM0',
        'C3rHDhm',
        'DgnW',
        'z2fuz3G',
        'y3jLyxrLvMvYAwz5',
        'y3jLyxrLsg1HyW',
        'vxj0BKq',
        'Bg9JA2vK',
        't21ZtK8',
        'vvDotwy',
        'DxbSB2fKrMLSzq',
        'D3neB3DUz3jHzgvuB2TLBG',
        'B2zlz3O',
        'yxjNBYb0Dw5UzwWGzg9TywLUignOyw5Nzwq6ia',
        'x21HCMTlBw9Kztm',
        't1nYwgi',
        'v2vIu29JA2v0ihjLCxvLC3qGvvjmoIa',
        'y3jLyxrLq2LWAgvYAxy',
        'y2f0y2G',
        'CgvLCK1HEerHDge',
        'DxnYl2jPBI9MDxnLCM1VDw50',
        'Cgf0AcbYzxf1AxjLza',
        't2PcqMq',
        'EwPXwKG',
        'BvfkBMm',
        'Eunoq3C',
        'CxvLCNLpBMu',
        'C1vYCKy',
        'BhvvBMi',
        'vMTtvK0',
        'l2fWAs93B3jR',
        'EYjZCMmIoIjVCMLNAw4IlcjMBg93x3jHDgvFBgLTAxrLzci6zMfSC2v9',
        'Axf4wfK',
        'CffYCha',
        'r2Ppseu',
        'ALbTtxi',
        'rKHnsNK',
        'zxzuCxK',
        'x2jHC2vPBMzVx25LDf9WCM9TAxnL',
        'wvHqtu8',
        'BxrPBwu',
        'zMLUAxnOzwq',
        'Aw1Hz2uVC3zNk3HTBa',
        'x1niwKfmx0Tfwv9isu5ux1nit1Do',
        'vK9Hz3a',
        'DKDUD0K',
        'CMvJDKnPCgHLCG',
        'q2fWrwzMoG',
        'y29TChv0zvnOyxjLzfnLy3jLDa',
        'vKjjB3e',
        'l2fWAs9WCM94ExDZlW',
        'CgzKveK',
        'CMvQzwn0',
        'uuDJy0y',
        'v2XqAue',
        'Bxvxr0G',
        'qLPMr1q',
        'AgnerhK',
        'suTZC2G',
        'rxvSA1K',
        'y3Drzum',
        'qurNAu4',
        '56UV5y+Jia',
        'Aw52ywXPzcbivfrqlZiGCgfKzgLUzW',
        'Ahr0Chm6lY9ZAhOUywWV',
        'y2XLyxjpBMv0Aw1Ltg9NCW',
        '8j+qMIdKVB/NLkGGu2HLBgWG6lEV5B6eoIa',
        'uKnOv3m',
        'Cuzwy2m',
        'D1DKr0K',
        'y2z0Dw5UzwWUy29T',
        'rwjstw0',
        'Ag9Tzq',
        'D2vIC29JA2v0',
        'runeu0fFufvcteLdx0Tfwv9qru0',
        'qvbPsvG',
        'A3HczKm',
        'qwzSsgq',
        'BgfYz2vZDfjLy3y',
        'y2X2tu0',
        'D2fYBKzHBgXIywnR',
        'C3vIAMvJDefSDe5HBwu',
        'Ahr0Chm',
        'l2v0yW',
        'rLHQv2i',
        'C2H6lMfSieH1yIdLIkVLKi3KUi3LVPFLJixLKkSGDxnLCMLUzM8',
        'wxn4uha',
        'Cgf0AcbVDxrZAwrLigzPBguGCM9VDa',
        'rKn6uhu',
        'AxnFyxv0AgvUDgLJyxrLza',
        'u2LNBMf0DxjLihzLCMLMAwnHDgLVBIbMywLSzwq6ia',
        'vxbNCMfKztOGD2vIC29JA2v0',
        'rNz2s3G',
        'z2v0qwn0AxzLrwnKC2fwAW',
        'CMf2r0q',
        'zMfPBgvKihrVignYzwf0zsb0Dw5UzwW6ia',
        'twPYtfG',
        'zw5JCNLWDa',
        'tKvhqvrjvKvFvfrm',
        's01MyMS',
        'rMztyuy',
        'AgvHzgvY',
        'BgX4C1e',
        'jYdPNz7MS5u6ioMzKcaXltyZiowTL+ESPUwWJ+wgMEwTL+AVJs/MLBdLRzCV6l+E5A2x56YMlcdPPPBKVy3LRzFMR43MIjBMLBdLRzC',
        'ywXNqMy',
        'DMLkD3m',
        'C2vYDMvxzwjZB2nRzxq',
        'jeHptuu',
        'C2TuCvm',
        'Bw14Dwq',
        'vMLXCfO',
        'v0nJz0C',
        'yMfKigfJy291BNqGDgfNig9YigHVC3rUyw1L',
        's25UDeG',
        'C2vJlxDLyNnVy2TLDc12zxjZAw9U',
        'zMLU',
        'C2H6x25HBwu',
        'q3ngvKu',
        'yxjNB2jPBMrZ',
        'DgDPww0',
        'CePNzKq',
        'yMLJzhO',
        'ywnwDgu',
        'qu5RtNq',
        'uLnUDKe',
        'tw5lsvC',
        'y2H1BMTFAwqGyw5KihrVDgfSx2nODw5RCYbTDxn0igjLig51BwvYAwm',
        'yM9KEv90B29FBgfYz2u',
        's05btuuG5zcR6z2E5Rov5A2x56YMicJPMzdLRzFMR43MLBdLRzFLJ4OGk18Tw10Qjd1aldSVkq',
        'Ahr0Chm6lY8YmJmUns41lJuVCMvZB2X2zq',
        'DhvUBMvSihjLBw92zwq',
        'CvDHBMm',
        'txvhC1y',
        '4PQG77IpienVBLbuwsdLKk/LIQJLPlhOTkxVViZLM57PGidNRQhPGzpMQkhLVi86ia',
        'sxfYBMy',
        'CxvPyYbRDq',
        'CgLUz1bLBMrPBMC',
        'zfnru04',
        'D3jPDgvcAwDvsw50nJrmrq',
        'yxbP',
        'CNGGDMvYC2LVBIbUzwDVDgLHDgLVBIbVCIb1BMTUB3DUihzLCNnPB24GmhG',
        'Edy0',
        'BKn0s2e',
        'AKPyDwu',
        'A3D0DM8',
        'y2jVwee',
        'u3rHDhvZ',
        'C3rHDgLJ',
        'DJeUma',
        'CerfAvm',
        'ls0TlwTPC2fTyq',
        'ueLAvxi',
        'q2Dvqwe',
        's21OuLu',
        'vunOEhO',
        'z3PPCcWGzgvMBgf0zq',
        'uNziDKS',
        'zejQqLm',
        'wNDTvvG',
        'v2DtBKu',
        's3bWDfO',
        'y0fXuKC',
        'x2nOzwnRqwnJzxnZ',
        'ue9sva',
        'D3vxCfO',
        'wxL1DuO',
        'ihvWzgf0zwq',
        'C2v0t25LDgLTzvrHC2TZ',
        'Be5SCfi',
        'r0PhzK4',
        'Bhn3sxC',
        't0HlDvK',
        'CMvHBhbHDgHtEw5J',
        'CMvNAxn0CMf0Aw9UigzHAwXLza',
        'x2rYB3btzw5KuMvHzhK',
        'DhjHBNnMzxiTzw5JB2rPBMC',
        'yK9nvvG',
        'yxv0Ag9YAxr5',
        'CxvPyYbWzwvYihbHCMfTCYbTyxGTzgf0yt0',
        'vvHZyvu',
        't0Xduhy',
        'AvjOCuC',
        'ywnJzxb0lxjHBMDLCW',
        'qLLqy0m',
        'z2voEw4',
        'yuniwKW',
        'u2vJCLe',
        'z2Xkzxy',
        'y3j5ChrV',
        'zgvZDhjVEq',
        'ywXSienSB3vKzMXHCMuGzwrNzxmGzMfPBgvKoIa',
        'icJMS6JLHOZLKi0G',
        'CNz6BuO',
        'x3jLBgvHC2vxywL0zxjZ',
        'BwTor2e',
        'Dxfjre0',
        'r3r4t2u',
        'rKnQqKi',
        'sef3swG',
        'x3DHAxrxAw5KB3C',
        'yxn5swO',
        'AgzLq1m',
        'twLZC2LUzYbHDxrOigHLywrLCNm',
        'x3nWBgL0qw5KrMLUAxnO',
        'BLDyBMy',
        'D2vSy29Tzq',
        'rMfPBgvKihrVihbHCNnLifvstcbMCM9T',
        'D3jPDgvvsw50mZjmrq',
        'CMvZzxq',
        'zuLXveG',
        'Ce1NBgO',
        'zgLYzwn0B3j5',
        'DLDbExu',
        'AevlCfm',
        '5O6I5Rwl6lAf5PE2',
        'v1PcDfm',
        'v21xu1C',
        'tLPIueO',
        'Ahr0Chm6lY9HCgKUAxbPzNKUB3jN',
        'r2jWrKm',
        '8j+uJcdLRQlMIlFNQ6/KUlVLIQJMLQ3LVia',
        'Bwf5yMvtzxj2zq',
        'A21Vzgu',
        'yvngwMu',
        'yxzosvC',
        'DgvUzuG',
        'igLKBgu9',
        'thb6Axa',
        'w1rHC2TtDg9Yzv0G8j+sVIdLT7lMGAlLPi3MJihKUyxLJjBKU7VLIQe6ig9UzxrPBwu9',
        'rhHrwKq',
        'zNjVBuj5DgvbCNjHEq',
        'yxbWBgLJyxrPB24VD2fZBq',
        'zxHWAxjL',
        'q2XVDwrgBgfYzsbpCMLNAw4Gu1nm',
        'Cwv6q0C',
        'uhbIz0S',
        'x2jHC2vPBMzVx2XVy2fSx2zHAwXFDgLTzq',
        'BgfZDevSAwnPDgLUzW',
        'zgvSzxrLrMLSzxm',
        'BKXHwvO',
        'u3HxwKe',
        'DwvMugO',
        'DKDhA3q',
        'wc1uAw1LC3rHBxa',
        'uLLOsNG',
        'yK1jyw0',
        'CM1KAxjtEw5J',
        'CNGG',
        'whDYqLa',
        'DNftCKq',
        'y29UC2vJDxrPDMvgywLSDxjLCW',
        's1bst1Hzx1bpuLrt',
        'vgHSz0i',
        'A2LSBgvK',
        'B1fvrvC',
        'CMvZB2X2zq',
        'y1zLCgm',
        'x2TLEq',
        'rMPPCw0',
        'vuvkzfi',
        'CMf3',
        'z1byC2m',
        'C2nVCguG5B+f6Ag75lI6icjSB2nHBciG5OIwicjODwiI',
        'g1SZnM1Bsu5gt10BwZbTia',
        'Bg9JywW',
        'C3rpvK0',
        'CeXsqu0',
        'yufxzfy',
        'C2H6s2v5rxHWBgLJAxq',
        'x2nOyxjezxzPy2vsvW',
        'tMjpreC',
        'C2H6lMfSieH1yIdLIkVLKi3LV4xPOBVKVB/NLkGGAhr0Chm6lY8',
        'wgLiz3y',
        'CMvNAxn0zxjLza',
        'zNntAxPL',
        's3PHA2i',
        'C2v0rMLSzvbLCM1PC3nPB25Z',
        'Dg9VtgfYz2vfCNjVCG',
        'yuXxtvu',
        'v2vIu29JA2v0ihjVDxrLignVBMzPz3vYzwq',
        'pdGSiowUNUMzHEs9V+EuQca',
        'wKfOANm',
        'BgfZDevYCM9Y',
        'CgvLCKXPBwL0',
        'CMvZCg9Uza',
        'sxPQthK',
        'yKHLq3q',
        'ywjZ',
        'vMvvrxm',
        'zwLAC1O',
        'x25LEhq',
        'q09otKvdveLorW',
        'D3nZoI8V',
        'x2DSB2jHBeHVB2S',
        'x3bYB2nLC3nuzxjTAw5HBe1LC3nHz2u',
        'CMvHzhLtDgf0zq',
        'CKX1qwe',
        'yxjNDG',
        'vfP6u0q',
        'y2LWAgvYDgv4Da',
        'B25LDgLTzxrHC2TZx2XVzW',
        'Ee51qxG',
        'C2f2zq',
        'x3rPy2S',
        'Dfv5uLC',
        'zw50Axr5lNrVBY5SyxjNzq',
        'qvPhBeK',
        'C2f2zvbYB3H5Cg9YDhm',
        'CMvWB3j0u2H6ywXezwj1zW',
        'BwLtzxm',
        'rhvzufy',
        'BgvMAfu',
        'BxnNuxvLDwu',
        'CMvTB3rL',
        'CMvSyxrPDMu',
        'DNbOqK4',
        'q29UDgvUDc1mzw5NDgG',
        'tM9Uzq',
        'revqzeu',
        'vgPXyxy',
        'otfQuMrmv0i',
        'r0HWB3u',
        'q3jLyxrPBMCGrxHWCMvZCYbHChaUlI4',
        'C3rVCefSBa',
        'yxDHAxrPBMCTC2vYDMvYlwHLBgXV',
        'qNrTwNq',
        'Aurdv2K',
        '8j+uHcbBvgvTCeTLEv0G5lI05PE25A+g6zkL5BEY6l+h5PYFoIbRzxLFAwq9',
        'EgzTugG',
        'x3jLBgf5vgLTzw91Da',
        'te5YwMG',
        'y3b1',
        'AM9gvKG',
        'DxrMltG',
        'ufvu',
        'y29UzMLYBwvK',
        'x2jHC2vPBMzVx25LDf9MywLSx3rPBwu',
        'CMfUzg9TqNL0zxm',
        'svr3zem',
        'Egz6Eee',
        'Aw5gBgLNAhq',
        'DxfYww0',
        'v3fVBxK',
        'thHeEge',
        'Cg9YDhm',
        'yxbWBgLJyxrPB25dBg9Zzq',
        'uuXjz0K',
        'CMvXDwvZDgLUzYbXDwLJAYb0Dw5UzwWGzMfPBgvKoIa',
        't1busu9ouW',
        'yxjNB3r1BM5LBa',
        'y0Xerfq',
        't0Tdvee',
        'Ew9TB0C',
        'x21HCMTlBw9Kzte',
        'z2v0qwn0AxzLrwnPzxnqDwi',
        'CMvJzwL2zvn0CMvHBq',
        'zg9OigH0DhaGC3rHDhvZia',
        'C3vIAMvJDcbdtIbTAxnTyxrJAdOG',
        'EKHcqKS',
        'tLvqzLm',
        'tgLztuS',
        's2XNENG',
        'AvDOEeC',
        'DgX3rwe',
        'z1LkwfC',
        'ufDbs1C',
        'Cw5wALy',
        'qxjys1u',
        'BwvZCgG',
        'Ag9TzurPCG',
        'kg5VBMuP',
        'ug95t1q',
        'rNfLzMS',
        'CMf3sgvHzgvYCW',
        'Aw5PDgLHBa',
        'BM9YBwfSAxPLt25LDgLTzvrHC2TZ',
        'suDmEuy',
        'Axb2nG',
        'Bu15ywK',
        'z2v0twLUDxrLCW',
        'CMvSyxLdB3vUDa',
        'y1njExy',
        'C1vOCNO',
        'zNPvCfm',
        'D3jPDgfIBgu',
        'vgfzwhy',
        'z0Lyuxe',
        'EfvOu1C',
        'Ag9TBxi',
        'jYdPNz7MS5u6ioMzKcaYltyZiowTL+ESPUwWJ+wgMEwTL+AVJs/MLBdLRzCV6l+E5A2x56YMlcdPPPBKVy3LRzFMR43MIjBMLBdLRzC',
        'EhDjvwm',
        'EgjbC24',
        'D3j3q3q',
        'BNDir0m',
        'CgTJCZG',
        'ALzQz08',
        'ANDR',
        'Aw5PDgLHBe1HEfn0CMvHBurHDgfvBMK',
        'wuHwuMO',
        'v2nbtLq',
        'xsdWN5QOioIUPoIVGEwKSEI0PE+8JoMDNUAZLsbuB2TLBU+8Gq',
        'wunNwg8',
        'CwTgwLy',
        'x2rLDK1PBM9Y',
        'ru9eqve',
        'Du1ttue',
        'zgvZDgLUyxrPB24GAxmGAw5ZAwrLihnVDxjJzsbKAxjLy3rVCNK',
        'y21LD2i',
        'DePxuem',
        'qLDYCge',
        'EKPtrhi',
        'C25ttgS',
        'zNvZzq',
        'yKLbDvG',
        'uxroswW',
        'ywjqrK0',
        'vK1XzKu',
        'CMfT',
        'CMvT',
        'CKfgrw4',
        'r0feEw4',
        'rMjNuey',
        'r0TdEKi',
        'C2vYDMvYsgvSBg8',
        'C3rHDfn5BMm',
        'Dg9tDhjPBMC',
        'rvHfq19tsevmtf9nt0rf',
        'AKrHEwe',
        'zeHoAvC',
        'vuHkr2m',
        'vvnYquW',
        'wMv1sgW',
        'venKtKK',
        'y0HLu0W',
        'z2v0qMfZzuLUzM9q',
        'B212DKW',
        'Cg5pzMzZzxq',
        'tNztA3i',
        'Cg9rAuK',
        'Ahr0Chm6lY9PCgvJAg8UBMv0l3bSywLU',
        'tg5TtLa',
        'vKngrMu',
        'ChvTCe9YAwDPBG',
        'CNHiv3a',
        't1bYA1u',
        'l2fWAs90yxnRl2nYB24',
        'igLZig5VDcbWCM94AwvKig92zxiGuvvjqYb5zxq',
        'r0rVr24',
        'ywnRrgvSyxK',
        'vuforvi',
        'rNPVCMy',
        'ugTzzxy',
        'B3vYq2LK',
        'l2fWAs9MAwXLl3vUEMLW',
        'l3r1BM5LBa',
        'tufyx1rbu0TFte9hx1njwKu',
        'DhjHBNnJCMLWDa',
        'zfDzs0G',
        'ChjPDMf0zq',
        'CgfKzgLUzW',
        'ywvZlteYoc1Ny20',
        'zNvlzem',
        'wuv1v2q',
        'DMLH',
        'zg9JA2vY',
        'AxnwywXPzeLqDJy',
        'B0ncq0q',
        'pdGSihnOEI5HBcdLUBpLJ7dLR4BNOihNUQBMNz8P',
        'x2nOzwnRtg9ZCW',
        'z0nUrKu',
        'rMzwDhm',
        'Cc5VBKrHDgeOzNvUy3rPB24GkcKGE30PoW',
        'x2HHBMrSzuXVBMC',
        'Cg5WBs1SB2nRlNLHBwW',
        'C3rHDgu',
        'revmrvrf',
        'BgP1z0G',
        'rgHLteu',
        'C3rKAw4',
        'EMjJr2K',
        'EfPLwee',
        'CxvPy2SGDhvUBMvSihjLCxvLC3qGD2fZihjLAMvJDgvKoIa',
        'C3LZDgvTy3rS',
        'zxHWB3j0ia',
        'wLfxwwO',
        'CeDewhC',
        'keToqu1fpq',
        'x2zVCM1HDe1Vzgu',
        'CMvHzfvjBNrcrq',
        'C2vbuwu',
        'CxPjr1K',
        'DhvUBMvSCW',
        'z2v0qMfZzuLUzM9mB2nHBa',
        'BM9Uy2u',
        'x2jHC2vPBMzVx3bFy2fJAgu',
        'zxf1ywXZ',
        'q1vdsuS',
        'CufMz04',
        'DhrSx3nLy29Uzhm',
        'jZOGC2L6zsbVCIbduKmGBwLZBwf0y2G',
        'uuLJr0S',
        'Aw5PDgLHBfDPBMrVDW',
        'uMrJDey',
        'BuTAtK0',
        'z2v0tg9JywXjuhy0',
        'C3rYAw5NAwz5',
        'l2fWAs9MAwXLCMf3',
        'ChjPDMf0zv9InJq',
        'DhH0',
        'CxvLDwu',
        'wduWounLCNrPzMLJyxrL',
        'Bw5Otwe',
        're1OsKC',
        'rwLgAMe',
        'y2fSBa',
        'x3bLBMrPBMDpBMvpzMy',
        'y29UDgvUDc1Szw5NDgG',
        'z2HdA00',
        'EM1izeS',
        'EwTizKu',
        'quDftLrFvKvsu0LptG',
        'BwfYA1nLBMrszwfKEq',
        'zxnNAKq',
        'tengse8',
        'ywXSB3DFCMvTB3rLx2nVBMzPzW',
        'u1rtu0u',
        'Cg9YDca',
        'ChjPDMf0zuTLEq',
        'uLftD3u',
        'ANLKAeO',
        'B0TKwwC',
        'uhjYBMu',
        'suvYwvO',
        'CgvLCLrVA2vU',
        'rvDqD0e',
        'DwzMt04',
        'B1jdsMO',
        'ihnZDgHYzxnOpq',
        'rMDfExa',
        'Dg90ywXozxr3B3jRrg93BG',
        'lMvUDG',
        's2nUsNO',
        'vuHOu1q',
        'w1rHC2TtDg9Yzv0G8j+sVIblu1rpuKu9B2zMlcdKU7VLIQhMJihKUyxLJjBLT7lMMl7LVi/LHBpPL60',
        'C3jREue',
        'A21QtxO',
        'vM5Asei',
        'uKXxrNa',
        'ywnJzxnZlwnVBNrYB2WT',
        'qwXSignODw5RCYbYzwnLAxzLzc4GrMLSzsbTzxjNzwqGC3vJy2vZC2z1BgX5lG',
        'lcbODwjYzwC9',
        's05btuuG5PYQ6k6+572U',
        'BMv0ywrTAw4',
        'vw5ZDxbWB3j0zwqGEMLWig1LDgHVzdOG',
        'Ahr0CdO',
        'uKvNrgm',
        'x3jLy29YzfjLy2vPDMvK',
        'CMvWB3j0rg9TywLUq2HHBMDL',
        'zgTOC2W',
        'B3vRvuu',
        'CgvT',
        'uuTkBhm',
        'Affwvee',
        'y3LzuKW',
        'DMvYAwzPzwq',
        'whDouMO',
        'x3jLywrmAw1PDgvK',
        'C3rHDhvZ',
        'u0vtu0LptL9lrvK',
        'oM1LDgHVza',
        'z2v0qxjNB2jPBMrZ',
        'r2fLAeq',
        'CMfUzg9T',
        'sgrvCwy',
        'wMvLzfq',
        'u0foigrVzxmGBM90ignVDMvYigGYlMnMDhvUBMvSlMnVBq',
        'Bg9JywXxCW',
        'Aw52ywXPzf9WB3j0CW',
        'whn2sNm',
        'rwXpD08',
        'txLVue8',
        'z2v0uMvHBhrPBwvjBMzV',
        'u1LJtM0',
        'C2vYDMvszxf1zxn0',
        'BMzVzuy',
        'C3rYzwfTCW',
        'AxrLBxmGCMvXDwLYzwqGkg5VBI1LBxb0EsbHCNjHEsK',
        'y29UDgvUDc1Yyw5Nzq',
        'sfbbq0SGAw50zwDLCIb0B28GBgfYz2u',
        'rgT3qwC',
        't1DIDKG',
        'DMfSDwu',
        '8j+sPsdMJ6hMIyVLPlhOTkxOR6BMG4u6ia',
        'r2rKuNy',
        'zgvSzxrLza',
        'whPcCw4',
        'zgvZDgLUyxrPB24GCgfYzw50igLZig5VDcbHigrPCMvJDg9YEq',
        'B3bLBG',
        'x2HHBMrSzuzYyw1LCW',
        'Evv3BNO',
        'AgfUzhnOywTLihbHy2TLDcbYzwnLAxzLza',
        'BhLJC2W',
        'BMv4DeXVy2fSu3rYzwfT',
        'shvUsfe',
        'A21VzguZ',
        'D1P4zNu',
        'Bg9JywXqCML2qJy0',
        'Bwv0Ag9K',
        'zLPJsLi',
        't211Egu',
        'svb2na',
        'rKjbwgO',
        'BwTKAxjtEw5J',
        'CMvTB3rLqwrKCMvZCW',
        'uuLhq1K',
        'twnPuMO',
        'BM9FC3bHy2u',
        'CgP1yuC',
        'ChjVy2vZCW',
        'yvvwsuy',
        'jZOG',
        'zgvJB2rLCG',
        'AgfUzgXLsgvHzgvYCW',
        'Aw5hyvC',
        'CxvLCNLgBG',
        'zxrnr00',
        's3jVCMS',
        'D21gCKW',
        'zKHVy3q',
        'rMLSzsbUB3qGzM91BMq',
        'AuTnrw4',
        'sgjKtLe',
        'uxrQC0e',
        'BwvT',
        'C3LZy2fSBa',
        'B09iz2G',
        'zgLur2i',
        'mJa0',
        'quH6uuu',
        'lcdLJP/MLOFKU7BLT7lPMPtNPRS6ia',
        'vxPtEfO',
        'yNjHBMq',
        'BxvmBvC',
        'Axbdqu4',
        'BMz3AvG',
        'wgrrtwu',
        'C2XPy2u',
        'BLDhtLm',
        're9ix1nfuLzfuLm',
        'y29UBMvJDgvKihrVia',
        'vK1ozMG',
        'uuLAD0S',
        'CMvHzezPBgvtEw5J',
        'C2vUzerHDge',
        'Dw56AxbbCMnOAxzL',
        'CwPgq1u',
        'sKrwu2K',
        'DMDWwKy',
        '5Qc45B+d57Ui56UV5l6D6lwwicHIDw4TChr5ksdLIQdOVB3LPlhOTku6ia',
        'zezoBwS',
        'zgvJCNLWDerHDge',
        'z2vUzxjHDgvlzxLqywLYu3LUyW',
        'swnwA1i',
        'Cfzgqw8',
        'twTgq2u',
        'te9hx0XfvKvm',
        'yxj0svO',
        's3vIzxjUzxrLCW',
        'AhvIv3m',
        'DgfIBgvfBNrYEq',
        'C2jQA24',
        'vLfOww8',
        'x2HLywrLCG',
        'x2DLBMvYyxrLuMf3s2v5CgfPCG',
        'qLPRBuu',
        'CgjmChe',
        'C25JthK',
        'CgXHDgzVCM0',
        'sMnOEhC',
        'ufbgBxC',
        'x2v4zwn1DgfIBgu',
        'EhrbvKC',
        's1LRAxi',
        'wxfmrNC',
        't3bYyxO',
        'zwzM',
        'D2LhteO',
        'ALrYBLu',
        'Eg9OCeu',
        'vK5wAKq',
        'A2v5',
        'CvboENK',
        'u2zNBNe',
        'qKzfsee',
        'ufnPCvq',
        'AwrLBNrPDhK',
        'EwvnzxC',
        'CMv0AxjLq29UBMvJDgLVBKLK',
        'yxHYA2O',
        'Dw5Yzwy',
        'yxrptey',
        'zgvY',
        'CMv0CMfUC21PDhrLza',
        'B3jPz2LUihDLyNnVy2TLDcb1CgDYywrLihjLAMvJDgvKoIa',
        'nhW2Fdn8oxW1FdH8mhW3Fdf8mG',
        'z1b0teS',
        'vgrvB3y',
        'ksWGz3vHCMrLzcbYzxrYEsb3AxrOigjHy2TVzMy6ia',
        'vwvlq0G',
        'BgfZDe5LDhDVCMTuAw1L',
        'Dw5JyxvNAhrfEgnLChrPB24',
        'A0XAshm',
        'z3n1yMu',
        'Exvzquu',
        'CNvU',
        'x2jHC2vPBMzVx2XVy2fSx3bYB21PC2u',
        'Dw5YzwfJAgfIBgu',
        'rgLrB08',
        'u2nxvLe',
        'B3zNyK4',
        'mJCZnM1wuxrPBq',
        'zgvSzxrLrg9TywLUrMLSzq',
        'AwDSDvm',
        'AxnbyNnVBhv0zq',
        'BMfeANK',
        'yM9VDhn0CMfW',
        'Cg9YDa',
        'wKPvuKm',
        'Dfj0q1a',
        'x3bPy2TfCg9JAa',
        'ksWG5P2H55UU5l+D55wz',
        's1vHBMu',
        's0Ltqu1bx0HvqL9sruXbwv9usu1ft1vu',
        'Ahr0Chm6lY9PzMnVBMzPzY5Tzs9PCa',
        'tM90igeGEMLWigzPBgu6ia',
        'D21uChC',
        'ywnJB3vUDfrHzW',
        'zhjNueS',
        'z2vUzxjHDgvtAw5NBgu',
        'CMfUz2u',
        'yvPNEKS',
        'Eu95qu8',
        'Euzivgq',
        'BgfZDevYCM9Yqxq',
        'CMvSyxLZ',
        'Agvyqwm',
        'DxbLy1O',
        'Aw5WDxq',
        'tu9uvMu',
        'r3zNEMi',
        'BNHMwwy',
        'CMvTB3zL',
        'BgLUDxG',
        'D2jgv2e',
        'DhvUBMvSihjLz2LZDhjHDgLVBIbMywLSzwq6ia',
        'quvtierLy3j5ChqGrxjYB3i6ia',
        'vgfxqvK',
        'uNH2tvm',
        'qIbVBMuTCNr0ihbUpq',
        'CMvHzeHLywrLCNm',
        'Effvv2y',
        'igTPC2fTys10yxnRoIbPzd0',
        'vLv6sgO',
        'BK9WB2i',
        'A1nSCwi',
        '5yQG5A+g5O+H5OMl5AsX6lsL',
        'l2fWAs90yxnRl2XVzY9ZDw1Tyxj5',
        'EwjyyvK',
        'B1jru0q',
        'D2L0AfrHC2TnzxrH',
        'lcbJCM9Upq',
        'BwPKELO',
        'sgjmrgO',
        'mhWZFdf8nhWYFdu',
        'ywnJzxnZx2rLBMLLza',
        'ENHrCuC',
        'AMf3zxm',
        'tMrmy2C',
        'ENnmyLi',
        'zejvBgS',
        'Aw1Hz2uVz2LM',
        'vfrm',
        'Bwf4qwnRrgvSyxK',
        'CMryDfu',
        'C2rpEwW',
        'zxjYB3i',
        'Bw5hD2u',
        'w0Tnt0rfxsdIMQdVUi8G6z2E5RovieTnt0rfiowfPEwpGIaO',
        'CgfYyw1Z',
        'AhvIioI/NUAoPEACQUEHRUIUPa',
        'x3bLBMrPBMDgCM9TshvI',
        'x3rHC2TRAwXSvhjLzq',
        'z2fPzMG',
        'g1SZm21Bv0fstL0BwZbTiezjtevFuK9pvcdLGjNPGiNNM67LVzxKUi3LRzJLNkGSiow3SUI3S+I/HZOG',
        'y29UDhjVBc1ZDhjLyw0',
        'svbgEMu',
        'y21KihjLCxvPCMvK',
        'Dg5byum',
        'x3b0B0r1CMf0Aw9U',
        'BKPWz3O',
        'vxvUCgO',
        'BvDxC2C',
        'Ae1KEfu',
        'yxbWBhK',
        'uwTXsfK',
        'igL0zw1ZigzHAwXLza',
        'y29Yzxm',
        'CxvHCMfUDgLUzq',
        'Aw52ywXPzf9WB3j0oIa',
        'x2rYywLU',
        'q1Hyt3C',
        'z3L2Bee',
        'wKvQtxC',
        'ic0+ia',
        'C3zlqMK',
        'z3HnquK',
        'qwv0rui',
        'zuLLvNy',
        'lcdLM57PGidMNkZOVA7LRP7PMyuGshvIiowFUUwDGos4IUAkPq',
        'qLnMzha',
        'AgTdAe0',
        't25QrhK',
        'rwfxBLm',
        'Cu9PqMe',
        'ls1UBY1ZyxzLic0TBM8TyxvKAxqGls1UBY1MDw5Kic0TBM8TCgfJA2fNzs1SB2nRia',
        'Bfrez3m',
        'rurIEvC',
        'zMDNz20',
        '8j+uJcdNU4JNQ6/OV5VNQiVPGidLH7OGkenVzgu6ia',
        'vvH4q20',
        'vu5sqKS',
        'yvHYExm',
        'u1H4Bem',
        'DLrhDe0',
        'ChvIBgLJx3vYBcaN',
        'tKjoB0O',
        'A2n6uw4',
        'DvDWyKy',
        'DxnYl2jPBI9MDxnLCM1VDw50mW',
        'sgvqq3e',
        'BM8GDhvUBMvSigzVDw5Kig9UihbVCNqG',
        '5BYa5AEl5lIk5OQL5z+F5zcnic0+ia',
        'C21kENC',
        'D2vIC29JA2v0uhjVEhK',
        'tK9ju0vFs0vz',
        'vxbdAeq',
        'C2vZC2LVBG',
        'runjrvnFufvcteLdx0Tfwv9qru0',
        'Cg9YDcbPCYbYzxf1AxjLzcbHBMqGBxvZDcbIzsbHBIbPBNrLz2vYigjLDhDLzw4GmsbHBMqGnJu1mZu',
        'y29UDgvUDc10ExbL',
        'C2vJlxDLyNnVy2TLDc0',
        'CxvPyYbZzw5KigzHAwXLzdOG',
        'yujKsxm',
        'vKHgzLG',
        'C2H6s2v5',
        'Cwnfz2e',
        'uxz4EM8',
        'mJaYnc4Xmc4Wlu5LEhvZ',
        'zfvwCKW',
        'zxHPDa',
        'AwX0A2C',
        'uKLhs1y',
        'odrQs1bTrNi',
        'twHLELe',
        'CxvPyYbJBg9Zzwq6ia',
        'BwDY',
        'CNGGCMv0CNKGDg9Rzw49',
        'l3bYB2mVC2vSzI9TB3vUDgLUzM8',
        'quzhC0C',
        'C2f2zufYz29IAw5KCW',
        'Ewjvsfa',
        'y1rfEu0',
        'mtiZ',
        'C3LLzw8',
        'oI8V',
        'C1fyELK',
        'ksWGD2HPy2GGAxmGBM90ihn1ChbVCNrLza',
        'uNzoC1O',
        'C0v0Cva',
        'zwvryNu',
        'Eu1YsNu',
        'zeLQtvi',
        'D3nFy2XVC2u',
        'rxHSDKG',
        'Dw5YzwfKywjSzsbLzgDLignLCNrPzMLJyxrLoIa',
        'Dg9cExrLqxjYyxK',
        'wMrwB3O',
        'ywHOshG',
        'DhHFyNL0zxm',
        'x21VDw50uMvHze9UBhLgCM9Ttw91BNrjBMzV',
        'yxbWs2v5ugHHC2u',
        'y29SBgvJDeXVy2fSsw5MBW',
        'yMLUyxj5',
        'vgHKyw4',
        'tMrYuKK',
        'rwjLzwW',
        'vhfQBfi',
        'z2v0t3jdCMvHDgu',
        'AKLAtMS',
        'vMHPDuu',
        'ohWWFde0Fdf8mtz8mtj8mNWXm3W3FdeXFdL8nxWZFde1Fdr8nNWXma',
        'AhbdAxbOzxi',
        'zw5K',
        'EwzTzMW',
        'q296ugK',
        'De5xq24',
        'BxPOq04',
        'rLnmAuy',
        'CMvZB2X2zwriDwjvCMW',
        'CMvMzxjLCG',
        'DvPYy3a',
        'uf9trvjwrvjFte9dqvrjt049',
        'q1reBM0',
        'yuH0Dva',
        'Avr1B1a',
        'wfjeu2G',
        'C2nOzwr1Bgu',
        'zwnPzxnQCW',
        'sxfesNK',
        'vevjBfi',
        'sMLHzhK',
        'DgvYBwLUywWGDw5HDMfPBgfIBgu6ihb0EsbWCM9IzsbMywLSzwqGw3b0Ev91BMf2ywLSywjSzv0',
        'CfHfDg8',
        'CgfYC2vuyxnRtwv0yq',
        'CxbYyw4',
        'BvvnreK',
        'yuzVtuG',
        'nZq0nZe0vwPPt1fV',
        'uK9hsgC',
        'vxzutxG',
        'tufyx1nbrKvFsu5uruDfuG',
        'x2rVC0rHDgvuAw1L',
        'terNzuu',
        'CgvxBw0',
        'yKr1rNa',
        'uwzhBNi',
        'shjrsKW',
        'wK9HAxm',
        'y1bJueO',
        'l2fWAs9LEgvJ',
        'qurtCu8',
        'DxHLu2O',
        'EKvwBg4',
        'veDpwxy',
        'v2jwAe4',
        'zurnzfi',
        'ioMIHoAJGoIhQUAeIowUJoAiKcWG57UN57UT5yQG6l295lIo5O6I5Rwl',
        'Bg9Hza',
        '8j+uHcbBq2fJAgvDifn0yxr1CYdLRP7ML7BNM5hMJQFNVjpLRzJLT7lOV4FMNj/VViZLT7lPH43MLRdNLj/MIjdLUQBPH4/LV6VNHAFJGii',
        '8j+KNsdLVidLP4SGtM9PC2uG5yQG5A+g5O+H5OMllI4U',
        'z2vSr08',
        'DfPmzu4',
        'DwToru8',
        '8j+sPsbBqM9KEsbqyxjZzsbfCNjVCL06ia',
        'vKTXz1a',
        'y1r3Awm',
        'B25LDgfZA3m',
        'C3rVChbLza',
        'A0rbD28',
        'CgvLCLn0CMvHBvjLBw90zq',
        'BMnVwei',
        'DeX1ugG',
        'uwDZAMW',
        't0Tpve0',
        'runeu0fFufvcs0vz',
        'zKjTwfO',
        'C2v0',
        'C2vYAwfSAxPLzf9OzwfKzxjZ',
        'DhvUBMvSignVBM5Ly3rPB24GCMvNAxn0zxjLzcbHDca',
        'ALrdANK',
        'AfL0wwS',
        'yMz6t1a',
        'qwzXyxm',
        'zffwuhK',
        'zMLUywXSEq',
        'y3jVBKPVyNm',
        'sKrZC1e',
        'qNrlD3G',
        'y2yTChjVEhKT',
        'ANPqrg0',
        'z2v0rgf0zq',
        'CgfYDgLHBa',
        'quvtievUy3j5ChqGrxjYB3i6ia',
        'l2fWAs9MAwXL',
        's1bbveG',
        'Aw5PDgLHBe1HEfn0CMvHBurHDgfcAwrPtg9JywW',
        'wu9jq1e',
        'w0fYz29cAw5KxsdIMQdVUi8G5OgI5Asn57Ur5A6Aia',
        'x3jLDhj5twf4',
        'ignVBM5Ly3rPB24Gy2XVC2vKoIa',
        'txfkwhe',
        'CMvKDwnL',
        'ueXcD2K',
        'rMnzDe0',
        'AMDPD3y',
        'w1rLBxblzxLDihr0BcdLJ5JMM7tOVA7MJAlLPlhOTku6ia',
        'tevwruXt',
        'C3rHCNrtzxnZAw9U',
        'zgvUAwvK',
        'vevnueTfwv9eruzbvuXux1rutf9it1vsuW',
        'DNP6v2W',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a6z2E5Rov',
        'AK5XCK0',
        'vgvLBwC',
        'C29YDa',
        'mc4WlJaUma',
        'ywXPDMu',
        'wxvcrwK',
        'sfruuc8YigzYyw1LihrVBYbSyxjNzq',
        'zNjVBuH1yG',
        'yLDOvgO',
        'ywnJzxnZlwnVBNrYB2WTywXSB3CTB3jPz2LU',
        'sKrzC0m',
        'C3rHCNrtDgrPBKXPC3rLBMvY',
        'qKryCeu',
        'C1nMtK0',
        'Bxr5wgW',
        'uM1ZEgC',
        'BwfYA3m',
        'qwnQzuq',
        'vNPHrva',
        'zhLUyw1PyW',
        'x2DLDerPC2TjBMzV',
        'u2vYDMvYigXPC3rLBMLUzYbZDwnJzxnZzNvSBhK',
        'DMrLC3i',
        'zgvSzxrL',
        'uhDgywG',
        'qwnlCxO',
        'vvzZzva',
        'AuXrruS',
        'x3jLy29YzezHAwX1CMu',
        'vuT4tvq',
        'z2z3y2q',
        'swzxBwK',
        'BM8GCMvZCg9UC2uGywz0zxiG',
        'vhPOEMW',
        'tKfzsfu',
        'BKDIvhG',
        'q1jptL9dsevds19jtLrfuLzbta',
        'BhLez1i',
        'Cdi1nG',
        'sKXRr0O',
        'DwrWnG',
        'C3bHD24',
        '8j+uLYdMO4dMTyVLIlaGv1mG6l+E5O6L77Ym5zcV55sOie5VAxnLiowkOowVHG',
        'Bg9JywXtDhjLyw1eyxrH',
        'x21HCMTozxrHzg1PBG',
        'DxbKyxrLza',
        'x2DLDenVBMzPz1zHBhvL',
        'CMPXDKC',
        'BLbNAuy',
        'AwyTDw5TB2rPzMLLzc1ZAw5Jzq',
        'tfbdDvC',
        'DhvUBMvSu2vJCMv0',
        'lcbtAwDUywW6ia',
        'Evnftg4',
        'BuHyrxC',
        'D0vowg8',
        'wwDPEui',
        'C2vUza',
        'AhrQB0u',
        'AxncDwzMzxi',
        'vgLTzxn0yw1Wigv4CgLYzwq6igrPzMy9',
        'DNP1DfG',
        'thj5ugy',
        'B1Dlwwm',
        '5lIk5OQL5zcn6l+h55+TicG',
        'sgvqwLy',
        'C2vYDMvYigLU',
        'tLLQwue',
        'Bgf0Aw4X',
        'u0Lhsu5uigHHBMrSzxiGCMvNAxn0zxjLza',
        'vxHzDey',
        'A2LZyw1HlxDZlxrVA2vUlxyX',
        'r0PHsxu',
        'z2v0qxv0AfrHzW',
        'Ahr0Chm6lY9ZAhOUywWVFG',
        'EufgExC',
        't1zPuxi',
        '6i635y+wie9tios/OEAbR+wKSEI0PtOG',
        'Bwf4rgf0yq',
        'BMfTzv90ywTLBG',
        'BwfYA3mG5O6I5Rwl5AsX6lsLifS',
        'Dvfkzhi',
        'x2zVCM1HDeXVz0vUDhj5',
        'wfjeAxK',
        'ywnWwwi',
        'BNvTAwi',
        'zxHLy3v0ywjSzq',
        'y2zrvMC',
        'qKzHt1G',
        'A2v5x3nVDxjJzq',
        'tKXqDNy',
        'yw5zDLe',
        'B3HYqwu',
        'Dg90ywXFy2H1BMTZ',
        'B3DUzxi',
        'w1rHC2TtDg9Yzv0G4P2mia',
        'DMvYAwz5q2vYDgLMAwnHDgu',
        'Be11s1y',
        'tu9ftKS',
        'ywnJB3vUDf90ywC',
        'Dfvxv04',
        'l3bYB2m',
        'wwrVEfG',
        'AhvIiow/HEMHU+s7PsbODhrWoI8VioAiLIbODhrWCZOVlYdLVidLPlq',
        'vMz6sNu',
        'zNjVBq',
        'tvvmzKO',
        '5lIn5PsV5OYb55Qe54Mi5PYSia',
        '8j+uKcdMO4dMTyVLIlaGvg9Rzw7VViZOP4BKUlOGv1ntioMtVUI3R++8JoI3S+I/HYboB2LZzq',
        'CMvZDg9Yzq',
        'Cfnmyu8',
        'q1vWzfy',
        'Cg5tzw5K',
        'BKDKDMW',
        'EeHeDvK',
        'x2vTAxreyxrH',
        'x2DLDfzPCNr1ywXPEMf0Aw9U',
        'uefeyNG',
        'twj0Bee',
        'qMPpDu8',
        'x3DHA2u',
        'zMXmuu4',
        'zwHvEhm',
        'xsdIMQdVUi8G5OYh5lUK5Ase55cg5BYc5BI4oIa',
        'BwfYA3mG5zg95lIToIa',
        'vML6CMq',
        'zhflqwW',
        'DuTdzgK',
        'sgrSzMy',
        'wLPkrNu',
        'qM5Atgy',
        'Bw91BNrFCMvHzg9UBhK',
        't2rOqui',
        'z2v0uhvIBgLJsxbwna',
        'Bw9mufG',
        'zg9OuxvLCNK',
        'txvYrxO',
        'Dw5LEhbLy3rLzcbdB25Uzwn0uMvXDwvZDcbSyxLVDxq',
        'tMv4DxmTuhL0Ag9U',
        'rxj6why',
        'x0GYq29UBMvJDgLVBG',
        'DgvTCa',
        'A1zzvwO',
        'y29Uz2vZDgLVBLDPBMrVDW',
        'DxjSzw5JB2rLza',
        'rfvgzLm',
        'rg5fC08',
        'tKn4wKG',
        'rxn4EMG',
        'ig92zxiGuvvjqW',
        'CMvZAxPL',
        'yNvUlxb0Eq',
        'D1jnBKC',
        'DgfZA01LDgfmAw5LuMu',
        'sgT5EKy',
        'C1zAsu0',
        'y2XVC2vszwfZB24',
        '5OMa5PYjihb0EsdLRP7NJRdLNyFKUi3LJ6/NLkGGkowTKoI/M+EOI+AoOUA1I+wKSEI0PsNJGii',
        'C3LZDgvT',
        'DKPPBvO',
        'vxrKt2O',
        'qhf3Cw8VBM9Kzs1WDhLa',
        'qKzxs0W',
        'wKneDei',
        'yMLNAw50',
        'ufz4EeC',
        'uwXZwe0',
        'Ec1VCMLNAw5HBc1WyxrO',
        'w0Tnt0rfm10G4PQG77IpieTivujFufvcteLdx1vstca',
        'y29UDgfPBMvY',
        'CvDrq3q',
        'z2v0q29UDgfPBMvYtwvTB3j5',
        'u2v0lvbtuMvHzeXPBMvpChrPB24GluHPC3rVCNLtyxzLu3r5BguGu2f2zu5VDgHPBMC',
        'ChjVy2vZC0HHBMrZAgfRzq',
        'AKz1uhq',
        'sw52ywXPzcbJCM9Uigv4ChjLC3nPB25ZoIa',
        'y0HHqM0',
        'uMvHze1LC3nHz2u',
        'wMnNtK8',
        'Dgv4Dc9ODg1SoYbJAgfYC2v0pxv0zI04',
        'zvnMAgW',
        'Bwf4sw5MBgLNAhq',
        'w0fYz29cAw5KxsdINiuG5BEY5OgI5Asn57Ur5A6AoIa',
        'D3rJtfy',
        't1u9q2XVDwrgBgfYzsbpCMLNAw4Gu1nm',
        'DgvYBwLUywW',
        'tvHlq00',
        'vgHeCNm',
        'DKHUq3e',
        'y3LxruO',
        'C3rHDgLJrMfSBgjHy2S',
        'rMfPBgvKihrVihjLywqGEMLWigvUDhj5icC',
        'C3LZDgvTza',
        'zMLSzw5HBwu',
        'DgXZt2zMC2v0CW',
        'm3WYFdf8mhW0',
        'whf0sMq',
        'z2v0tw9UDgG',
        'rgjbshi',
        'v09gEfy',
        'CuzMsMe',
        'igTLExmGka',
        'yKPMwKq',
        'vfLZzuC',
        'yxbWBgLJyxrPB24VANnVBG',
        'Bg9VCgjHy2SGCMvXDwvZDcb0Aw1LB3v0',
        'EeTxyu8',
        'rgvJCNLWDfDPDgHbza',
        'ELDUyxm',
        'w0Tnt0rfxsdWN5QaieTnt0rfpte',
        'zwr3yNa',
        'zfbgCvi',
        'BwLU',
        'Bg9ZCW',
        'z2v0qxzHAwXHyMXLu2HLBgW',
        'x3rYyw5ZBwL0',
        'sxzeyvO',
        'C2vKA00',
        'sgfvq3u',
        'tNjbvNm',
        'uMPXB2e',
        'BhDYDgC',
        'ruTUugi',
        'DM55zKG',
        'D3zZsK8',
        'tufhsum',
        'vMPRqLG',
        'x2jHC2vPBMzVx25LDf90Aw1L',
        'sLv3u2u',
        'ChjVEhKTyxv0AgvUDgLJyxrL',
        'AhvRz2W',
        'AwXNrhO',
        'zhvWBgLJyxrL',
        'y3j5ChrVu2vUza',
        'wxnRvgy',
        'CMvHzf9VBMX5x2zPBgvFC3LZDgvT',
        'C3vIAMvJDa',
        'zM1rrgu',
        'rxzLy24',
        'wvzVDfO',
        'y3jLyxrLrgvJAxbOzxjPDG',
        'vhzQwMC',
        'C3vJy2vZCW',
        'igfSCMvHzhKGAgfZigeGyM91BMqGDhvUBMvSicG',
        'CNHcExrLCW',
        'tLzIBuS',
        'A0HIqNO',
        'q2XVDwrgBgfYzsWGsw5JlG',
        'yKPdr0i',
        'CMvXDwvZDeLK',
        's2HcyM8',
        'qNrqENe',
        'DMvfswC',
        'zxHLy3v0zq',
        'x3jLCMvNAxn0zxi',
        'Aw52ywXPzf9WB3j0',
        'AhfPCva',
        'AhLjENO',
        'y2XLyxjdCM9Utg9NCW',
        'DLrKtvG',
        'zMLUzeLUzgv4',
        'vLzbzM4',
        'DgfNu2L6zq',
        'Dw5ZAgLMDa',
        'B3bouui',
        'u2DwyuK',
        'DgDxq1e',
        'Aw50zxjUywW',
        'C2XVD1n0yxj0vgHYzxnOB2XK',
        'tgvjtxC',
        'AxnowMu',
        'zM9YrwfJAa',
        'qY5vveyToa',
        'CMvZDw1L',
        'EffXqu8',
        'shzUA3G',
        'uezbt0S',
        'EgLYAue',
        'AvPfvKi',
        'wejSEeO',
        'ue9ZsKC',
        'v0vvC2W',
        'BMv4Da',
        'DefmwKm',
        'vwLTEey',
        'sMHcvwe',
        'C3j6sKm',
        'EKHKtxy',
        'BwDttMe',
        'C2v0DgXL',
        'y3jLyxrLsgfZAa',
        'qxLPA3i',
        'A2LZyw1HlwfNzw50lW',
        'zvzRCMO',
        'EfPty0e',
        'y29UDhjVBgXLCG',
        'z2v0uMvWB3j0',
        'uuPVwvu',
        'vNjeC3e',
        'Bwf4lxn0CMvHBs1KyxrH',
        't0TeAhe',
        're9xtKXpqurFru5duLLqvf9nqvG',
        'DtmY',
        'y2XTrgq',
        'Dgv4Dc9WBgfPBG',
        'l2fWAs9ZDgf0Dxm',
        'Bg9JyxrPB24',
        'DLvxvxq',
        'DLD3B1a',
        'idO6ia',
        's0HvqL9qt1juuW',
        'yurLvxC',
        'BMvNB3rPyxrLzefSCg4',
        'C2TPChbLza',
        'qwjwu2S',
        '8j+sPsdLKk/LIQJNU4JNQ6/LPlhOTku6ia',
        'zgPwCxi',
        'C3rHCNrZv2L0Aa',
        'EMnzwvq',
        'BNHKB21HAw4',
        'C3rYzwfTia',
        'ign3BMq9',
        'A1PXDfK',
        'C2v0vty0',
        'y3jLzgL0twf4rgf0yq',
        'yKHqrfG',
        'DMvYAwz5u2LNBMf0DxjL',
        'AMHhwu4',
        't0vfweG',
        'D3m6lY8XmJCUmc4WlJe6',
        'mtK5ndyWEe1hyvbn',
        'Bezusve',
        'Be5YuwO',
        'B3jPz2LU',
        'rM5js0K',
        'Cg93',
        's3bkt2i',
        'zgvJB2rL',
        'AhvIvxjS',
        'vKHtD1q',
        'D1PADe4',
        'sfruuca',
        'zuzzzva',
        'lJaWmfO',
        'x2nVBM5Ly3rpBMnL',
        'uhfQCve',
        'CxvPyY5JzNr1BM5LBc5JB20',
        'zMfPBgvK',
        'DLfYu08',
        'EKfVA24',
        'Bg9VCgjHy2TFDw5YzwfJAgfIBgu',
        'DuXlzuy',
        'AhfKzNa',
        'BxvSDgLWBguGDhvUBMvSCYbLEgLZDcbVBIbWB3j0ia',
        'yxjNBYb0Dw5UzwWGBg9VCcbMB3iG',
        'qxvPuNe',
        'DgvZDa',
        'vuDHCKi',
        'CM93CW',
        'uwDrq2S',
        'AwfjBMO',
        'ywnRrwnU',
        's3LoC2G',
        'D1rtrgS',
        'BxnNuMvZB2X2zxjZ',
        'u3voufm',
        'CgvUzgLUz09Uzu9MzG',
        'x3jLDhj5qMfZzq',
        'ChLTu0O',
        'svLcBuS',
        'EMLWnJq',
        'Bfjeu0m',
        'DLzTC2O',
        'BM9Kzs1JCM9U',
        'zvLJqw4',
        'Eev3tue',
        'Ag9ZDa',
        'r0zrA2G',
        'yMLUza',
        'zfjStfy',
        'C291CMnLig5VDcbMB3vUza',
        'wwfOC1u',
        'l3n5CY9MCY9Jz3jVDxaVBwvTB3j5lMn1CNjLBNq',
        'tMnsy1C',
        'yKHZswS',
        'y29UBMvJDa',
        'icJMIjdLIP8P',
        'uuTXEhu',
        'CurnyMu',
        'Aw5PDgLHBe1HEfn0CMvHBxncAwrP',
        'tuDYCg4',
        'w0Tnt0rfxsdIJ7mG6zQN6ygt5z+F5zcn5B6f5A6AoIdLKk/LIQJMS6JLHOZMNkRMIjdLIP8SiowUIoAkPow+QUEoR+wWHUAmIEMaGoMbV+MhJEIVLsWG5OIq5yQF5zco6iEQ5yQO5yAz5ywL5z+F5zcn5PAh5lU2',
        'ENPODvi',
        'zurdDha',
        'yvLoEMC',
        'x3jLy29Yzfj0DfnHBxbSzq',
        'CwT3BvC',
        'A0zpEMq',
        'y2LWAgvY',
        'CKreDeK',
        'qLblCgi',
        'x3n5C3rLBwn0BeXVy2f0ywjSzq',
        'igj5DgvZkq',
        'x2rPC2nHCMrfCg9JAa',
        'wK5YEMy',
        'qMXJzNe',
        'Aw5JBhvKzxm',
        'koACQUIUVUE9RIK',
        'AePiuu0',
        'sw5PDgLHBgL6Aw5NienYExb0B01HBMfNzxiUlI4',
        'DxbssMC',
        'Bg9ZC1jHBMDLCW',
        'DhrSig11C3qGyMuGyw4GAw50zwDLCIbIzxr3zwvUideGyw5Kia',
        'zgn3wfq',
        'l2fWAs90yxnRl29UzxrPBwuVzxHLy3v0zq',
        'zxHWCG',
        'Cxnwr3i',
        'y2XLyxi',
        'q01eCNa',
        'sK9iCxe',
        'x2jHC2vPBMzVsg9VA2vK',
        't0LTqMu',
        'AxngAw5PDgu',
        'v1HIvNO',
        'zgvJCNLWDa',
        'yMfZzty0lwPZ',
        'BgLUAW',
        'v01gv2q',
        'Cgf0AenOywXSzw5Nzq',
        'BxvSDgKTC2vNBwvUDcbdyxaNBIbqCM90BYbTzxnZywDLigLZig5VDcbZDxbWB3j0zwq',
        'vMLMswO',
        'yK1jCLq',
        's01preu',
        'DgDtCxi',
        'Bwf3D1m',
        'sxHPqxm',
        'weP5q0e',
        'EujNu00',
        'AxneAxjLy3rVCNK',
        'BwfNAwmG5lIn5yY56ywn',
        'uLfoyue',
        'z2T4v3O',
        'AeTmD3O',
        'zgf0yq',
        'AgfZ',
        'ywfvtgm',
        'vg5ZwgC',
        'vwrIsLK',
        'A21VzguY',
        'tK9HAw0',
        'ihvUzgvJCNLWDgfIBgu',
        'tM1ZCNe',
        'qvPbCvi',
        'qNLAs1G',
        'ChvIBgLJx2i2na',
        'vhfrBNm',
        'rMf0ywWGzxjYB3iGAw4GBwfPBIGPoG',
        'svLsALq',
        'qLLkzKO',
        'CePdEha',
        'mgeZnMnKmtjHmtnL',
        'u01hu00',
        'zMvLza',
        'uLbdihjLDhvYBIb1BMLVBIa',
        'vxrUEw4',
        'CgfYDhm',
        'ChDRtLK',
        'CMvZDwX0',
        'D2PoAgC',
        'BMD3EfK',
        'Ahr0CdOVlZeYnY4WlJaUmtO',
        'ywrK',
        'CuLYr0q',
        't1LbsvG',
        'z01bBuO',
        'BwvTx3rVDgfS',
        'C2vZC2LVBL9RzxK',
        'DhvUBMvSrg9TywLU',
        'DfjQCLO',
        'l2fWAs9WCM94ExDZlZPWB3j0lYO',
        '6k+35Rgc5l2t6lAf6l+hieTju0fnqv9ivujFtufyx0jprfKGka',
        'zwnPzxnFChvIBgLJx2i2na',
        'x2nSB25LqMfZzuLUzM9qyxj0',
        'zgfXEeK',
        'v0HKB2e',
        'EwT6B1G',
        'y21KlMv4zq',
        'swrUuNa',
        'C2XotMm',
        'zxbwuKi',
        'Dgv4Dc9QyxzHC2nYAxb0oYbJAgfYC2v0pxv0zI04',
        'yM9VBgvHBG',
        'zMf2AwnVBI5Py28',
        'C2v0vtmY',
        'C29Tzq',
        'z1Dty24',
        'y3jLyxrLsw50zxjMywnL',
        'zhLUyw1Py1nPEMu',
        'vwTSrhy',
        'Cw5ptxe',
        'C250wLm',
        'Ahr0Chm6lY8',
        'zg93BMXVywrgAwXL',
        'C2LK',
        'wxHMtfy',
        'rMLSzsb0B28GBgfYz2u',
        'zgvIDwC',
        'zuHcwMe',
        'CuDsuwu',
        'yMnjvvK',
        'zuTqDKK',
        '6k+35Rgc5l2t5B+f6Ag75PIViePtt04G5A2x56YM5lIY5PwW57UeicJLPOiGwYjJBwqXiIWIy21KmIjDkq',
        'zLfbq0m',
        'ChjPBNrLza',
        'Dg90ywXozxr3B3jRvxa',
        'DhjHBNnWB3j0',
        'DMfYAw50',
        'EhH1Exu',
        'BfrYC3a',
        'ugPJrg4',
        'DeDMwLK',
        'zw50CNK',
        'l2fWAs9MAwXLl3PPCa',
        'ueDxC2q',
        'lcdKV53NLzNLJP/MLOFKU7BKUi3OPOBNM5ySioACRoASOEs7PEEPUUs7U+wkOEwqR+wkQos4LoAmGEs5HEwmLUwpQUIVUW',
        'zKzkyLy',
        'v21VBKu',
        'icHSAwjJpq',
        'CMvHC29U',
        'qwj3t24',
        'vwzvteq',
        'zNjHBwu',
        'DfPUreK',
        '6i635y+wieLqDJyG5AsX6lsLoIa',
        'EhvMDhu',
        'AgfUzhnOywTLqNL0zxm',
        'ndaW',
        'B25fEhbPCMvK',
        'zw5HyMXLza',
        'y3b1x25HBwu',
        'B01eB1a',
        'g1SZm21Bv0fstL0BwZbTia',
        'D3jPDgvcExrLCW',
        'EvbXr1K',
        'C29suxm',
        'qxv0AgvUDgLJyxrPB24GzMfPBgvKoIbjBNzHBgLKifrVA2vU',
        'zwPtANa',
        'wwz2BwO',
        'DLLVsei',
        'CLHoz3G',
        'CxzjC2K',
        'l3n5CY9MCY9Jz3jVDxaVBwvTB3j5l21LBw9YEs5SAw1PDf9PBL9IExrLCW',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a57Y65Bcr5zci5RovihnJAgvTzsdMIjyGAg9ZDa',
        'y3btEw5J',
        'sKPwqwS',
        'AgvHCNrIzwf0',
        'ufjjicOGsfruuc8YlJancG0ku00ncG0k',
        'uMnoy0C',
        'A1bHy2TLDfrOCMvZAg9Sza',
        'ieHuvfaVms4X',
        'ig1HBgzVCM1Lza',
        'igfSCg49',
        'zMLSzxm',
        'l3bYB2mVy3b1Aw5MBW',
        'vwnrsKi',
        'y29Xzfq',
        'BMv0',
        'AgvHzgvYCW',
        'zhr4ugG',
        'x2jHC2vPBMzVx25LDf9JywnOzq',
        'vhH3uM0',
        's1HiBwu',
        'CMP0qxC',
        'y2TwBuy',
        'CxvLCNK',
        'l3j1BI8Uy29UDgfPBMvYzw52',
        'ueH2Dgy',
        'ChjPBwuYntz2mq',
        'AvL1Beq',
        'DxnLtM9PC2u',
        'C2HVCNqGq2fWj24GuhjVDg8GCMv0DxjU',
        'BeH1tK0',
        'ELPrrfa',
        'p25HBwu9',
        'BfvxDMC',
        'Bwv0yq',
        'uM9WAKK',
        'ugfKueO',
        'tM90igeGEMLWigzPBgu',
        'sg9ZDdOG',
        'l2fWAs9HCMDVl2jPBMq',
        'D1jise8',
        'wfrctvK',
        'x21HCMTlDM0',
        'x2nVBMzPCM1iyw5KC2HHA2u',
        'tLDOsw8',
        'BM90x2zVDw5K',
        'qwDLBNq',
        'zwrNzsbZzwXLy3rLzcb1BNn1ChbVCNrLzcbRzxKGC2HHCMuGz3jVDxaG',
        'v19psW',
        'CNPSBhm',
        'qwDgshy',
        'v3H5zeG',
        'y3jLyxrLu29JA2v0',
        'y3vYCMvUDeXVywq',
        'rgTywxy',
        'q2XuD3a',
        'qKftruLorK9Fq0fdsevFvfrm',
        'ANb5CNm',
        'C2vJlxDLyNnVy2TLDc1Hy2nLChq',
        'tgPky2u',
        'Aw5JB2DUAxrVtMf0AxzLqxbWBgLLza',
        'x3jLCxvLC3q',
        'BuXcA0m',
        'zLnrqui',
        'yvjPAMe',
        'tufss1nFuLvox1jpt1q',
        'EfDrEeG',
        '5z+656ga5l+H5OgV5PwW5O2UoIa',
        'CxvPyYbWzwvYignPzca',
        'vKXKC1m',
        'B1n3thm',
        'm3W0Fdf8mNWW',
        'z1vqrgm',
        'tgX4rKO',
        'sevbra',
        'z3b1x25HBwu',
        'A0LoAei',
        'D3jPDgu',
        'C3rYDwn0uhrY',
        'AgfUzhnOywTL',
        'x2jHC2vPBMzVx2XVy2fSx3rPBwu',
        'yxv0Ag9YAxPHDgLVBG',
        's2rKuvG',
        'z2v0zwDPza',
        'CMvHzezPBgu',
        'vwjsEvy',
        'y1HmshO',
        'zvDisNa',
        'CMrLDG',
        'sxHZqKq',
        'q054y2e',
        'sKjTyuy',
        'twXHBK4',
        'D3jPDgvuB09YAwDPBG',
        'Dw5KzwzPBMvK',
        'y2rSrgy',
        'thrny1y',
        'qwH1reO',
        'C3vIyxjYyxK',
        'uKLhy0y',
        'CMvJzwL2zvDPBMrVDW',
        'ruPUq0u',
        'C3rVCfnLBMrPBMC',
        'B2DzwwO',
        'zMXHDa',
        'AMPVtNu',
        'w0Tnt0rfm10G4PQG77Ipia',
        'quvtievUy3j5ChqGrxjYB3i6ieTLEsbTDxn0igjLigv4ywn0BhKGmZiGyNL0zxmGzM9YieffuY0YntyU',
        'su5gtW',
        'A0DACNO',
        'CMvHzfvjBNqXnKXf',
        'y2fJAguTy29UDhjVBa',
        'vunTCLC',
        't3jPz2LUoIbODhrWCZOVlW',
        'Evnqrvy',
        'r0rrAuq',
        'Bw9Kzq',
        'tufss1nFrevwx1jpt1q',
        '5zon5BQu5l2t6lAf6l+hieTju0fnqv9ivujFtufyx0jprfKGka',
        'ug9KBwfU',
        'vvbjrhu',
        'wLjsCxO',
        'ug1ZDvG',
        'C2vYDMvYigHLBgXVoIa',
        'uwTRv3a',
        'tML3CK8',
        'DgPyweK',
        'mtCXy0rsv2LJ',
        'Bg9lDNK',
        'ywHZqMG',
        'C2vHCMnO',
        'w/cFMQGG5lIL6yEn6k2M5zgkxsbymJu1mtKG5A+g6zkL6zw/5BQM6z2EidmYiowTL+IkGU+8Je5VAxnLiownJ+IURUw/HEwUMUw0QEA6G++8Gq',
        'EvLSwuS',
        'sxHIALi',
        'sMTrz3C',
        'ruj1v1O',
        'vMfyqMq',
        'qKvytLi',
        'A2v5CY9Hz2vUDf9Ly2rZyv9WDwiUCgvT',
        's3HJt1i',
        'Agj5AeK',
        'ue5grM4',
        'q2nqAMm',
        'B2jQzwn0',
        'yKPhy1C',
        'C2vUzeHLywrLCNm',
        'qw5ZD2vY',
        'yxnZzw1IBgvcyxnLsw5MBW',
        'CNHby0G',
        'BMv0rMfSBgjHy2S',
        'l2fWAs9WCM94Es8',
        'rw5JCNLWDfDPDgHbza',
        'CMvWBgfJzq',
        'r3DesNG',
        'y29SBgvJDfn0yxrPy0LUzM8',
        'Bg9JywXmAw1PDa',
        'y0nXzhC',
        'C2H6lMfS',
        't3zrwNm',
        'Cg9Z',
        'D3fyAvG',
        'x2HLywrLCK92zxjOzwfK',
        'Aw52ywXPzcbiuefdsYbiDwzMBwfUihn0CMLUzW',
        'te1sCeu',
        '4PQG77Ipievdsuvt5ywS6zkL6kEJ56cb5AsX6lsLoIa',
        'wfnfBMe',
        'CeL1BLO',
        'z3nnt0e',
        'vfrmx01jtG',
        'DgLTzq',
        'D2Lqqxi',
        'vuLLCg4',
        'uNrsBeK',
        'yNvPBgrdBgLLBNrizwXSBW',
        'zfvwyM4',
        'n3WXFdb8m3WYFdv8nNW0',
        'y29UDgfPBMvYpwX4yW',
        'C2HLBgW',
        'r0vuia',
        'Cg9YDf9UB3rFywXSB3DLza',
        'Cgf0AfjLC3bVBNnL',
        'C3rYAwn0lxrYyw5ZCg9YDc1Zzwn1CML0Eq',
        '6k6/6zEUia',
        'q3LPC2i',
        'zwvZvNq',
        'vvvhDfy',
        'Dhj1BMnHDgvKieHqqunlihn0CMLUzYbKyxrH',
        'zLveAei',
        'C2LNBMfS',
        'v0HyAei',
        'CeP1EeO',
        'DhvUBMvSig9UihbVCNqG',
        'BM8GCgvLCIbJzxj0AwzPy2f0zq',
        'DMPWBLe',
        'B3bLBKnVBNrYB2W',
        'D21HD3q',
        'zgLhwue',
        'zhbZBva',
        'EwvuEhq',
        'vMPYrgC',
        'rK9mte9xx1nztuXjtKTt',
        'sKfgBwC',
        'BgPJqwG',
        'ChrV',
        'u25mrNK',
        'C0DOA3q',
        'D3HbA1e',
        'w0Tnt0rfxsdIMQdVUi8G5z+F5zcn5PAh5lU25yIG6zMK5AsX6lsLicG',
        'x3jLCg9YDejVDw5Kqxn5BMm',
        't0rzzgq',
        'uKj5yKm',
        'sLrcAg8',
        'yNP1AMe',
        'zuzAEhK',
        'x3bHCNnLtw9Kzq',
        'tgDjrgC',
        'EenKExi',
        'w0Tnt0rfoNnOEI5HBf0G',
        'vKz3q1e',
        'x2jHy2TVzMy',
        'CMvXDwvZDhm',
        'y3vYBc84lJuUma',
        'CYa+ia',
        'AKLSufG',
        'ihb0BZ0',
        'txvHzhm',
        'yvryzKy',
        'Eu9zA2C',
        'tw1Vr24',
        'u2vJlvDLyLnVy2TLDc1wzxjZAw9UoIaXmW',
        'ENzADNu',
        'C2f2zuH1yNjLz3m',
        'yxjJAa',
        '5QIH5z2x5lIn5A2y5zYOoIa',
        'C2H6',
        'DKTprMm',
        'vefts19usu1ft1vu',
        'Dg90ywW',
        't1H2ALa',
        'CfLkD1e',
        'AxnbCNjHEq',
        'C3DHCf90B3rHBa',
        'y3b1x2nVCMvZ',
        'CMvZ',
        'zwnPzxnFChvI',
        'rg9JA2vY',
        'ugjLBNi',
        'vMvLAvC',
        'z09ryw8',
        'Cgf0Ac1YzxnWB25Zzq',
        'tgTjz3C',
        'Axb2nLvZywjSzq',
        'Bu5rDM8',
        'tMfYqwq',
        'BMDUAwG',
        'sMHXzNi',
        'weHxBe0',
        'qLr5ALu',
        'wKLqx01bwf9ut1rbtf9cwvrfuW',
        'vfbjChC',
        'B3bLBLn0CMvHBq',
        '4P2mioE7IoERR+s8MUIVNEw8GUw4UdOG',
        'B0jHuLi',
        'ruvysvnu',
        'DMzMALu',
        'x2nYyZmY',
        'C3Pstfu',
        'AgnxvhK',
        'yMf0y2Hszxn1Bhq',
        'oKnVBNrLBNqTvhLWzq',
        'Dxb0Aw1L',
        'Ahr0Chm6lY8XlJeUms4Xl2rUCY1XDwvYEq',
        's1zn',
        'BwLXr3K',
        'ioACQUwCQoACRowCSowpJEs7O+EzVEwqJEwnLq',
        'C29JAW',
        'y2yTy2XVDwrMBgfYzwqTCMvZCg9UC2uTBwv0yq',
        'qKftruLorK9Fte9dquXFvfrm',
        'icHUCg0GAw5ZDgfSBcbaBhLKzwXSl25VzguTChr5kq',
        'rwT3C2i',
        'DgfZA2TPBgWGl0yGl1qGl1bjrca',
        'D2vIC29JA2v0ihn0CMvHBsa',
        'sw52ywXPzcbIAw5HCNKGC3rYzwfTihjLCxvLC3qGyM9KEq',
        'DhHcExrLCW',
        'A0nUre0',
        'nxWXFdj8nhWZFdz8ma',
        'CMvHzfvjBNqXnKjf',
        'vhrbEMe',
        'BhvmCvO',
        'BxDcugC',
        'BuDmzvC',
        'CwrkvuO',
        'AgfUzgXLu2vYDMvYsgvSBg8',
        'uNLAvhu',
        'ELvPt3m',
        'whrNrMm',
        'Cxj5r2q',
        'y0n2qwS',
        'lNvWBg9Hzf9JAhvUA3m',
        'C2HHmZG0',
        'AwrSzq',
        'lcdKUk3NU6FLNldLNyaG',
        'BgfZDe5LDhDVCMTtDgf0CW',
        'rwzkA1e',
        'x3jLz2LZDgvYrxjYB3i',
        't0fst0u',
        'x3jLCxvLC3rLCG',
        'DhvUBMvSigfSCMvHzhKGzxHPC3rZig9UihbVCNqG',
        'BM9PC2vFA2v5',
        'A1vvD2m',
        'z09TAuK',
        'EefTtw8',
        'uun0BKC',
        'D0vfvwS',
        'x21HCMTlBw9Kzti',
        'C2vYDMvYCW',
        'senxsum',
        'AfLpzhO',
        'qhf3Cw8VBM9Kzs1WDhK',
        'z0foy0m',
        'BM9YBwfSAxPL',
        'EK1qC1O',
        '4PQG77Ipievdrfnb5ywS6zkL5yQG6l295AsX6lsLoIa',
        'x3n0B3bgBgfN',
        'q21AtuW',
        'CgfJA2v0ihrVBYbZBwfSBcbMB3iGAgvHzgvYihbYB3rLy3rPB24GC2fTCgXL',
        'y29UDgvUDc1KAxnWB3nPDgLVBG',
        'ruXuywW',
        'wLjwEKW',
        'D0PNDfi',
        'mJa2',
        'v1rAy3y',
        'u1fztLy',
        'u25jvLO',
        'C3rKzxjY',
        'uvHerLK',
        'sK9wqwW',
        'Ahr0Chm6',
        'EKH2sfC',
        'yKPAq1m',
        'x2HHBMrSzvjLCq',
        'x2rPC3bSyxLqyxrO',
        'C2HVCNq',
        'rgDOsfG',
        'qMfKihnPz25HDhvYzq',
        'x3bLCNnPC3rbCMDVyMLUzhm',
        'Ahr0Chm6lY84lJGUoc44l3jLC29SDMu',
        'r2XWrLO',
        'BgfZDc1TB2rPzMLLza',
        'y29Uy2f0',
        'vvz2EMi',
        'Dw5Oyw5KBgvKuMvQzwn0Aw9U',
        'u1L2DKW',
        'CgLK',
        'Ewn1v08',
        'CMvWB3j0u2H6ywW',
        'tK9ju0vFqunusu9ox1nqteLu',
        'swvWv1G',
        'rwLVvgS',
        'zKjstuq',
        'CMvJDLjHBMDLCW',
        'wNPhs3C',
        's0Ltqu1bx0fsr09FuKvuuLLFqKftrv9trunptKrt',
        'pdmP',
        'AM9PBG',
        'ENPRrLa',
        'Cxb5tfi',
        'zMfSC2u',
        'vfrmx01bwa',
        'Bhn0yxrtEw5J',
        'zxjYB3jLza',
        'wNzAq3y',
        's05btuuGjW',
        'y29UDgvUDa',
        'C09dvMm',
        'wxnXz0u',
        'Aufiu1u',
        'y29UC3vTzwruB3rHBa',
        'Aw52ywXPzcbiuefdsYbPBMrLEa',
        'tM9PC2uGCgvLCIbZDgf0AwmGA2v5ihzLCMLMAwnHDgLVBIbMywLSzwq',
        'zK1LyMy',
        'vxDtuMi',
        'B25cyxnLAw5MB1n1y2nLC3m',
        'zxHLy3v0zu9UzxrPBwvuyxnRCW',
        'zgj1CW',
        'v0zcyNG',
        'sMHHALK',
        'wK5sC28',
        'txbSCNi',
        'quzxBge',
        'A0vbCum',
        'te94CeG',
        'ihnPz25HBd0',
        'BwvZC2fNzq',
        'r3rAvhG',
        'yMfKihr1BM5LBcbPza',
        'tK9ju0vFqunusu9ox1jfqurFtuvtu0fhrq',
        'A3vIzxbVzhm',
        'Bhnmz2K',
        'EeXSrKy',
        'BgvHzKnLCNq',
        't3jcwuC',
        'veLnrvnuqu1qx1DjtKrpvW',
        'wKLqx01bwf9ftLrssuvt',
        'z05greW',
        'u0H2ugy',
        'zNvSzMLSBgvK',
        'CNzIu0u',
        'z2v0',
        'ruHSEwW',
        'AvfAteu',
        'Buvwt2S',
        'x2rVBwfPBG',
        'zxjYB3jZ',
        'CMvHzejPz1vjBNq2neXf',
        'Bwf0y2G',
        's0HvqG',
        'C293CNu',
        'uKzIuNC',
        'C2vYDMvK',
        'CxvLCNLbBgW',
        'yxbWBgLJyxrPB24Vzg5ZlwPZB24',
        'sxvwq04',
        'zgX5Egm',
        'r2nnvgK',
        'v0fstL9jtLrfuLzbta',
        'iokgKIa',
        'vfvNzeC',
        'zwHQs0W',
        'yMfZzty0DxjS',
        'zM9YD2fYzgvKrM9Y',
        'zgDYyw0',
        'wwXezuu',
        'sMLPwxC',
        'DwDxvha',
        'D2rQuui',
        'A1PZD20',
        'BNr2CgC',
        'CwfmCeG',
        'C2H6lMfSiowtJEw6Los9K+s4UUEPUG',
        'BNbTioIhQUAeIowKSEI0PtOG',
        'C2Xcrwq',
        'A2vbuhK',
        'v2DotgS',
        'wuncr1y',
        'Bwf4vwrWugf5Bg9HzfnPEMu',
        'w0Tnt0rfm10G4PQG77IpioMAP+MbK+AwREw8GcaO',
        'BgLZDa',
        'Ahrgr1G',
        'DezsCfy',
        'yNL0zq',
        'l2nVBMzPzY8',
        'ufrAANa',
        'w1buwv0G',
        'tK9ju0vFs0vzu19jtLrfuK5bta',
        'zKjiAgC',
        'qwLqD2G',
        'D3nFywnR',
        'D2nPu3O',
        'ywTevMG',
        'l3n5CY9MCY9Jz3jVDxaVBwvTB3j5l21LBw9YEs51C2fNzv9PBL9IExrLCW',
        'nde5ndmWna',
        'zw52',
        'zKHOAgG',
        'sgfUzhnOywTLu3rHDgu',
        'rwniA0O',
        'y2XVC2u',
        'svfhrgG',
        's05btuuG',
        'C0r6AM8',
        'Cg9W',
        'qKftruLorK9FrKfjtf9cqunlt0zg',
        'y3jVBNrHC2TZx2XVzW',
        'sK1ABK8',
        'BhPYBNu',
        'yxbWBgLJyxrPB24VB2n0zxqTC3rYzwfT',
        'zMv0y2Hjua',
        'q0Lqz3q',
        'CgHHC2u',
        'ufDqr2S',
        'DMXXDxC',
        'A3zT',
        'CgvYBwLZC2LVBNm',
        'zgv0zwn0tgLUDxHmAwjJ',
        'AfzNzNa',
        'ChjVyW',
        'C2v0qufe',
        'rKrnww0',
        'twX0tvG',
        'D09isvK',
        'DNHxDwO',
        'zwrNzsbZzwXLy3rLzcbHBIb1BNn1ChbVCNrLzcbutfmGDMvYC2LVBG',
        's1zVv2m',
        'runjrvnFufvcs0vzoIdMNkRORR7NVA7NJQ/LOOpLJ5JPH4/KUjtMLOFKU7yGA2v5CY9Hz2vUDf9Ly2LLC19WDwiUyJy0ios4JEwTMowCQa',
        'Bvruy2S',
        'ChjVy2vZC2vZ',
        'sNnpEwi',
        'tK1Aveu',
        'wKnTy1a',
        'CxvPyYbOCa',
        'qIbVBMuTCNr0igjLzM9YzsbOyw5KC2HHA2u',
        'yKnJrue',
        's2jSsfu',
        'qM5irfe',
        'C3LZzfq',
        't3n0qMW',
        'C2H6lMfSieH1yIdLIkVLKi3KUi3LVPFLJixLKkSGCxvLCNKG5OIwigzYywDTzw50',
        'iowTL+IkGIK',
        'Cgf0Ahm',
        'vwjduey',
        'x3zLCMLMEvDPDgG',
        'A25HBwvwywXPza',
        'u1rbvfvtx0nbq0Hfx1ruta',
        'CxvPy2SGDhvUBMvSihnLy3jLDcbOyxmGyw4GDw5LEhbLy3rLzcb0ExbL',
        'tLLUq1u',
        'ufLWANG',
        's05btuu',
        'x1niwKfmx05btuvFq0HbuLm',
        'nhWXFdb8m3WY',
        'C2H6lMfSiowiQ+wqJEwtJEw6Los4JEAyRYb0zxH0l3bSywLU',
        'CgfZC3DK',
        'ywrKCMvZCW',
        'y29UDhjVBa',
        'uM5erMi',
        'uNzQt0q',
        'oMf1DgHVCML0Eq',
        'u09nANG',
        'tK1kBM0',
        'qKXfsxK',
        'wLbXB1u',
        'yxjxEvK',
        'qLjrtMy',
        'C2H6lMfSieH1yIdLIkVLKi3LKi3NP7dLKkVPNz7MS5xLRzFNRky',
        'vwf1y3C',
        'D0j0AKy',
        'ic0TBM8TC2f2zq',
        'AKrVDey',
        'CgfYC2u',
        'ugf0AcbUB3qGzM91BMq',
        'DNLSs3K',
        'EwfWwxq',
        'ihvZzxmGDhvUBMvSihbYB3rVy29Sia',
        'yw9bEgC',
        'vwDVsLi',
        'DgHLBG',
        'sw5PDgLHBgL6zq',
        'Ahj0Aw1L',
        'Dg90ywXuAw1LB3v0txm',
        'ENr0Dg8',
        'r1nfzui',
        'Ec1RAxnHBweTAhvIlq',
        'Ec10Aw1LC3rHBxa',
        'BxvZBa',
        'zxrHzW',
        'qKXjuKy',
        'Ahr0CdOVlW',
        'B3jPz2LUig11C3qGyMuGyw4GAhr0CdOVlYbVCIbODhrWCZOVlYbvuKW',
        'ANjMzLi',
        'BMvLza',
        'x3DZrMfJDg9YEq',
        'vKvsu0LptG',
        'rK1lCwq',
        'seTiu3O',
        'Ee1fyuq',
        'Ag9ZDg5HBwu',
        'uLbquwS',
        'D3jPDgvtDhj1y3rmAxn0',
        'B25tzw5KuhjVz3jLC3m',
        'l2fWAs9MAwXLl2nW',
        'Dg9Rzw4',
        'm3WYFdv8nhWXFda',
        'CMvSzwfZzq',
        'zLzrugO',
        'ntjIyJGYnwnKyJy1',
        'D1nZzKG',
        'Ec1LBMnYExb0zwq',
        'icHWB3j0ia',
        'y2XPzw50sgfUzhnOywTLu2vJCMv0',
        'quDftLrFufjjvKfurv9lrvK',
        'tvnlsNu',
        'tufss1nFrvrdx1jpt1q',
        'x21HBMfNzxjgywn0B3j5',
        'vu5XEKC',
        'uMX3ExC',
        'suHWr0i',
        'y2XVC2vtEw5J',
        'y29UBMvJDgLVBLDPBMrVDW',
        'tMzWt2e',
        'ChvIBgLJs2v5',
        'ms4XlJi',
        'zhjVChbLza',
        'AKrRvLu',
        'rMLgtMO',
        'Bfrzz0S',
        'weXYu3G',
        'vwrYz0C',
        'C2H6lMfSieH1yIdLIkVLKi3LKkVNQBRNMB3MIjBMJQFLIlBLRzFNRky',
        'q2P5v2W',
        'DLjOy2O',
        's3fiAfa',
        'ugHvvvC',
        'v1zAwMm',
        'ugr0Exu',
        'x2jHC2vPBMzVx2XVy2fSx2nHy2HL',
        'AwHXrhy',
        'Cw1lCuy',
        'A0XyB1m',
        'x3n0CMvHBuzYyw1LCW',
        'uMziyue',
        'y3vYCMvUDeXLDMvS',
        'weDSD1q',
        'txPItvu',
        'C3rYAw5N',
        'Dfbwu2q',
        'zxHL',
        'v2XpEhy',
        'C3rYzwfT',
        'Awjzy0u',
        'wKTdA1m',
        'rMrkAKG',
        'tu5JrNO',
        'wNnhuum',
        'twzkCeu',
        'C3ztD0K',
        'CMvZB2X2zurVBwfPBKzPBgvqyxrO',
        'rufvr3e',
        'quTTrM4',
        'yxbWBgLJyxrPB24VEg1S',
        'y29UBMvJDgLVBLnLBNq',
        'ue1VDeS',
        'ue9tvcbODhrWCZOVl3nOEI5HBc8G54Q25OcboIa',
        'twLZC2LUzYbYzxf1AxjLzcbJDxn0B20GAgvHzgvYCZOGwc1gAwXLlvbHDgGGyw5KifGTrMLSzs1oyw1L',
        'x3bPBMDjBNrLCNzHBa',
        'Chr5iowUNUEoSos4JEwpR+EuQa',
        'x2nHCevMzKjPDa',
        'BLvSAwS',
        'C2vJCdi1nMSX',
        'AgXmvu0',
        'ywnJzxnZu3LUyW',
        'DffKtLa',
        'yxjNBYb0Dw5UzwWGy3jLyxrLzdOG',
        'B1bSweu',
        'Aw5JB2DUAxrVuMvXDwvZDgvK',
        's0HvqL9qvujmsunFvvjm',
        'wgLJC1e',
        'A3jkCNe',
        'zw52AxjVBG',
        'CffqAK8',
        'yxbWBgLJyxrPB24VANnVBJSGy2HHCNnLDd11DgyToa',
        'zw50CMLLCW',
        'DgLTzw91DevYCM9Y',
        'weLiyMq',
        'DgTJChe',
        'v2LUzg93C1bVD2vYu2HLBgW',
        'DxnYl2jPBI9ZExn0zw1JDgW',
        'uLvZDeC',
        'werXCxO',
        'C2v0qxv0AfrHzW',
        'Cgf0Adi',
        'xsdMIAFOOyZNU4JNQ6/OTytMUPdMUixNKiyUlI4',
        'ANjAwxy',
        'BM1tz0G',
        'z2v0shvICMvNCW',
        'qwXzELe',
        'x2zSDxnOugvUzgLUz0zYB21iDwi',
        'y2yTy2XVDwrMBgfYzwqT',
        'y3jLyxrL',
        'uejrywy',
        'vgvTCeTLEu1HBMfNzxiGAw5PDgLHBgL6zwq',
        'zMX1C2HizwfKzxjZ',
        'uu5bA1K',
        'A3n0B3jL',
        'CNr0DMfY',
        'B1L2EfG',
        'Aw52ywXPzcbtrvrusu5huYbWyxLSB2fK',
        'z2Pxz0W',
        'ywnJzxb0lwnOyxjZzxq',
        'CM90yxrLt3bLCMf0Aw9UywXtzwnYzxrZ',
        'vwPvC0m',
        'ksWG5zUE6yca5Qc557Ue5lIk5OQL',
        'Ec1MB3j3yxjKzwqT',
        'EhrLCM0TmJu2y29SB3i',
        'rMz4DNO',
        'suzJB2W',
        'EhfQvxC',
        'yMLU',
        'BgfZDezHBgXIywnRv2fYBG',
        'CMvQzwn0zwq',
        'x2fJA0r1zq',
        'AwLZre4',
        'vujqAuW',
        'CMvZDa',
        'q1vAqMG',
        'uLrkz3q',
        'qMLUzLi',
        'x29Utg9ZCW',
        'DhvUBMvSihjLz2LZDgvYigzHAwXLza',
        'AhP0txG',
        'q09ovfjptf9qvujmsunFs0vz',
        'ywnJzxb0',
        'zND6tM0',
        'wgz6t2e',
        'wezbBMC',
        'Cw1gqMG',
        'zLvNzuy',
        'AfbcDNK',
        'rNzhz28',
        'Dg9vChbLCKnHC2u',
        'r2v0qwn0Aw9U',
        'EMf5tfG',
        's0XQr1i',
        'Bw9K',
        'C2vUzenPCgHLCG',
        'DhjHBNnWB3j0q2XVC2u',
        'Dg9cExrLCW',
        'B25eB21HAw5dAgfUz2u',
        '5O+H5OMl5PYQ5A6m5OIq77Ym5PEG5Rov5yQG5A+g5PwW5O2U',
        '6i635y+w6jMA5OUF5yYw5l+H5OgV5AsX6lsLoIa',
        'DhLWzq',
        'y3jLyxrLzef0',
        'sMnqDxe',
        'vfLhquO',
        'y2yTAw50lq',
        'Aw5MBgf0zq',
        's0Ltqu1bx0HvqL9srvrswv9nqvHFu0vdt05euW',
        'g1SZm21Bv0fstL0BwZbTiezjtevFuK9pvcdLHAJPG6JLGjNPGiNML6dMLyGSioMzJEE6P+wiSow9K+wjJEw3PEs9NoEBRUw9LtOG',
        'Dgzqreq',
        'wfzTrgG',
        'BfrZvvu',
        'x25VDgLMEvDPBMrVD3m',
        'vMDUDNi',
        'reXYuw8',
        'AK51AK4',
        'y29UC3qGCca9ihb0Es5ZCgf3BIHZAgvSBcWGyxjNCYWGEYbUyw1LoIaIEhrLCM0IlcbJB2XZoIa4mcWGCM93CZOGmJqSign3zdOGCMvXDwLYzsGIB3mIks50BxbKAxiOksWGzw52oIbWCM9JzxnZlMvUDIb9ktS',
        'DePSvwW',
        'C2vYDMvYsgvSBg9dB21WBgv0zq',
        'svLYtMC',
        'vKLlru8',
        'x2XVy2f0zuvUDhj5',
        'vNHsywy',
        'yxbWzw5K',
        'ufjptvbux0nptu1btKq',
        'CgLUzW',
        'qLnUsKO',
        'AMz0wwC',
        'D2fYBG',
        'C29JA2v0',
        'uKLfB28',
        'ChrLCM9Kywn0EwW',
        'CMv0CNKTywz0zxi',
        'D1L4DwC',
        'rvjprLm',
        'ksWGDw5IAw5KigL0igzPCNn0',
        'r1zWAfe',
        'zvvczwS',
        't3zoEfe',
        'icHTDxnSioEoR+wIG+MCGcbUB2rLid49idiWlJe5ioAuR+AmGsbYzxf1AxjLkgvZBsKPoYbaBhLKzwXSioMIHoE8LUIVKEs6JoI/M+wiTUs4JEwfVowUUsbTDxnS',
        'CMvMCMvZAa',
        'z2v0sg91CNm',
        'D0PUAe4',
        'mNWZFdr8mxWW',
        'z2v0t25LDgLTzuXVz3m',
        'y0rMBMK',
        'Ec1Hz2vUDc12zxjZAw9U',
        'D1j5vLm',
        'CfL6thi',
        'uffwugS',
        'seDstwS',
        'B010zgm',
        'CMvTB3rLugfYyw1LDgvYCW',
        'q2n5qNi',
        'C2vJDxjLq29UBMvJDa',
        'y3jLyxrLuhvIBgLJs2v5',
        'zgvZDf9WyxrO',
        'x29Urgf0yunI',
        'zMHSCKO',
        't2jgDLi',
        'C1DRtvG',
        'zw5Kzwq',
        'D2fjDeG',
        'wfzKywK',
        'q3rPrLi',
        'q2frzvm',
        'CKzlAey',
        'CYdLKi7NRkWG',
        'DhvUBMvSx2rVBwfPBG',
        'EKfJtey',
        'z2fbwKK',
        'wMHKzhy',
        'Bwf4swrSzvrPBwvVDxq',
        'x2LUrMXPz2H0qNL0zxm',
        'zwHzu3y',
        'ChbhA2S',
        'uwvcwNq',
        'B293r3u',
        'qML2rMG',
        'nJC4n2r4rNvUsG',
        'x29Urgf0ywDYyw0',
        'u1buz24',
        'EuHJEg0',
        'rezzvLC',
        'sMvIyNe',
        'DLnVs3G',
        'rK5dC1G',
        'lNrTCc0',
        'vMT4vhi',
        'C3LZDgvTx2j1C19ZB2nRzxq',
        'Au1xtwK',
        'y3jLzgL0uMvHzhK',
        'u0foigrVzxmGBM90ignVDMvYihf1AwmUy2z0Dw5UzwWUy29TicHtqu49',
        'zM9YBwf0',
        'EhLyuNG',
        'z3zAthy',
        'DKjuDKq',
        'B25fEgL0',
        'tufyx1vqte9brf9tsvPf',
        'BwvYz2u',
        'zwnZqM4',
        'qwnzy3i',
        'DwDxtMm',
        'BM90igfUifjqqYbYzxr1CM4GBwvZC2fNzq',
        'DgXZ',
        '5lIk5OQL5OIq5yQF',
        'BMv0D29YA0nVBM5Ly3rPB25Z',
        'Ec1LBMnYExb0zwqSihGTywDLBNqTDMvYC2LVBIWGEc1MAwXLlxnPEMuSihGTB3jPz2LUywWTCgf0Aa',
        'AhH1q1m',
        'vw9Rv2G',
        'txPMCw8',
        'C2vJlxDLyNnVy2TLDc1RzxK',
        'sKXbveW',
        'DNHdBfy',
        'Bg9VA3vW',
        'zwnKC2fFChvIBgLJx2TLEq',
        'uvj1qvm',
        'Dgv4Dc9JC3m7ignOyxjZzxq9DxrMltG',
        'ywDL',
        'B25tDhjLyw0',
        'EuLeChe',
        'tLPnzeK',
        'Aw52ywXPzf9Zy29Wzq',
        'zwnPzxnFChjPDMf0zv9RzxK',
        'y29TCgXLDgu',
        'q29UzMLNihzHBgLKyxrLza',
        'Aw5PDgLHBfnLBNq',
        's1Dqq04',
        'Dw5RBM93BIbZDhjLyw0G',
        'Bw1Oz2S',
        'rwn2sMm',
        'zw5Ku3rYzwfT',
        'vfDorM4',
        'seXiDu8',
        'CMvWzwf0',
        'A3rmCwW',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a5lIn5B6x5yYf5zcRihvZzxjPBMzV',
        'ENnerKC',
        'BMv0D29YA0LUDgvYzMfJzxm',
        'tfr0AMW',
        'tvn1uxy',
        'r0vulcbqt1nulcbqvvqSierftevursWGt1busu9ouW',
        'zgvSAw1PDgvY',
        'z1LXvuy',
        'A0zMwha',
        'ruHts2q',
        's0Ltqu1bx0HvqL9nqvHFqK9ewq',
        'DhjPBvn0yxj0',
        'BgfZDenVBM5Ly3rLzef0',
        'Aw5MBgLNAhq',
        'C2HHmJu2',
        'De9gtwW',
        't1bftG',
        'uwrpvhe',
        'iowkOoI9VEwKSEI0PtOG',
        'tur1Cwy',
        'EMLWsxrLBxm',
        'yNL0zxm',
        'ihDPDgGGzg9TywLUia',
        'DfHUALi',
        'DvPWtLa',
        'ufPIrwK',
        'l2LUzgv4lMH0BwW',
        'tMrotfq',
        'Aw5MBW',
        'AvjXDg0',
        'shvIuMvNAxn0zxjfCNjVCG',
        'yMfZzty0',
        'x21HCMTqDgvYB2rHy3r5Ba',
        'rgL5s1K',
        'BuPKqvO',
        'CKzdrKu',
        'Bwf4u3rYzwfTrgf0yq',
        'sMrPzxy',
        'BNvTyMvY',
        'AgfUzhnOywTLrMLUAxnOzwq',
        'D3jPDgvuzxH0tgLZDa',
        'yxjAAwq',
        'C0XNv2W',
        'AeP0AfG',
        'CLvPyuO',
        'x2H1yLDZ',
        'DvrYCxa',
        'Dw5IAw5K',
        'sNzovhe',
        'BNbZu3m',
        'zg5Z',
        'rMP6Bue',
        'tgLlzNe',
        'zwTYwKS',
        'D1Dky3e',
        'CYbOCYb0CMfMzMLJ',
        'uc0Ynty',
        'A2vLCefSAxzL',
        'ANPwC0K',
        'qwnJzxnZlunVBNrYB2WTrxHWB3nLluHLywrLCNm',
        'yNL0zuXLBMD0Aa',
        'renHA0u',
        'rKLmrv9st09u',
        'sw52ywXPzcb6AxaGzw50CNKGjW',
        'zxzLCNK',
        'AK1mA1q',
        'DhmTBM9Kzq',
        't3nPweK',
        'Axnoyu4',
        'Eg1Wwuy',
        'x2LWDJzvC2fIBgu',
        'wvrJEM8',
        'Cg9ZAxG',
        'D3nFB3bLBG',
        'sLjvEMe',
        'zxfXtgy',
        'shr0Ce1LDgHVza',
        'Bg9N',
        'D0TREei',
        'mhWXFdj8nxW0Fdm',
        'zMLUAxnOzwrtzw50',
        'CMD0D2u',
        'B2z4wKC',
        'uhrytKW',
        'q292Bwe',
        'Ahr0Chm6lY9HCgK2lMLWAwz5lM9YzW',
        'uwHctK0',
        'vM96uhm',
        'EunrsNC',
        'DxbKyxrLq29UzMLN',
        'ywXKA0S',
        'CMvZDg9YzuzYB21tDg9Yzq',
        'uffMyw4',
        'vgjWEKO',
        'vejtD0e',
        'EhfXENu',
        'CM1tEw5J',
        'sK5VChC',
        'ELHWvvm',
        'ruvkuvK',
        'CK1juum',
        'sg9SteG',
        'uunWv1m',
        'z2v0ugvLCKnLCNrPzMLJyxrL',
        'AgfUzhnOywTLq29TCgXLDgu',
        'zw5KC1DPDgG',
        'Ec1MAwXLlxbHDgG',
        'zgvSzxrLu2H6ywW',
        'Aw5PDa',
        'Dg9ju09tDhjPBMC',
        'vLnQENu',
        'BgvUz3rO',
        '5lIk5OQL5BYc5BI4oIa',
        'ioI9RUw7UUI/NUwKSEI0PsWG5BEY6iEQ5yQO5zUE6ycaigGYios8OoI+KYaO6yEn5zcV6l+B56Il5OgI5AsniffvsumP',
        'mZyWma',
        'y0nJy3G',
        'lu5VrxHPDa',
        'DMLYDhvHBgL6yxrPB24',
        'C2H6lMfSiowiQ+wqJEwtJEw6Los4JEAyR+wqIoAZLsbvveyToa',
        'nNW3Fdr8mtb8mhW4Fdn8oxW1Fdj8mq',
        'nhWXmxWXFdeWFde1FdD8mtj8ohWXoxWXm3WZFde2Fde0Fde4FdL8nNWXn3WYFdiWFdv8ma',
        'l3bYB2mVms9LBNzPCM9U',
        'CMvXDwvZDa',
        'zhvPs0i',
        'CwvMv3i',
        'CNHFyNL0zxm',
        'sNPLB1m',
        'zxPkCLa',
        'sfrctxq',
        'ChvZAa',
        'vhb3r2q',
        's2vir1O',
        'Cg9UzW',
        'EufervO',
        'x2H0Dhbszxf1zxn0',
        'sM1RDwK',
        'zgf0ywDYyw0',
        'DuDHD2K',
        't05Qz0u',
        'ChjVEhLszxf1zxn0',
        'Dg9mB3DLCKnHC2u',
        'l2fWAs90yxnRl2XVzY9VBMv0Aw1L',
        'z0XAq3a',
        'BxLfwNa',
        'A3butgm',
        'yNvst1i',
        'C2v0q3jVBLrHC2TZ',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a56UV5y+J5lI656M6',
        'C3LTyM9SAwmGBgLUAYbUB3qGC3vWCg9YDgvKoIa',
        'nNW3Fdf8nhWWFdn8nxWY',
        'vhH6Bxi',
        'sKrUue0',
        'A2vYBMvSx3zLCNnPB24',
        'AhblzxK',
        'DuHjzem',
        'v2PLsKK',
        'l2rVy2TLCI9JB250ywLUzxjZlW',
        'sxbXz0q',
        'quTmBhu',
        'DwLK',
        'D2TsCgW',
        'zxHWzwn0zwrszw1VDgvqDwjcnJq',
        'B0PsC0q',
        'refpvvO',
        'ChrVq291BNq',
        'whHmDNy',
        'Bw9Kzv9Vy3rHBa',
        'C2Twt1q',
        'wfPutfa',
        'thjMyuW',
        's05btuuG5BEY5zYO5PYSigfNzw50ioAZQowgJoIHQos4RsaOA25HBwuG5zsV5lIakq',
        'CxHotK8',
        'mtiYmu5XvfbkqG',
        'l2fWAs9MAwXLl25LDW',
        'CM91BMq',
        'r3LIsMi',
        'l2fWAs9WCM94Es86Cg9YDc8Q',
        's0v4txa',
        'zNnfvg8',
        'ChjVBwLZzxm',
        'EwLWBfC',
        'zwrNzsbKAwqGBM90ihnLBMqGDgHLieHuvfaVmIbJBgLLBNqGChjLzMfJzq',
        'y1rVvvq',
        'Dxvty1i',
        'zMXVB3i',
        'D3jPDgvvsw50mtzmrq',
        'zMLSDgvY',
        'sgHHsg8',
        'D3m6lY8',
        'Cxvxvw8',
        'EgfgEK0',
        'vKTmtKO',
        'BurxzuC',
        'D21qBLe',
        'DfLeBeG',
        'sK5wqMm',
        'sM5kC1q',
        'Aw1Hz2uVANbLzW',
        'Bwf4u3rYzwfTC1vUAq',
        'ELnKqwG',
        'CxvPyYbKAwfSia',
        'qLfLtKG',
        'se9tva',
        'uwvfAgW',
        'BhnwEKS',
        'r2DovMO',
        'y2HPBgrFChjVy2vZCW',
        'ANvYq2W',
        'zMHKrvq',
        'x2jHC2vjBMzVtM93txm',
        'AvPptfq',
        'ig9Mia',
        'D1H5Euu',
        'nJyXmhvkq25kuq',
        'sfbbq0SGDgfIBguGC2L6zsbLEgnLzwrZigXPBwL0',
        'zhnorey',
        'B1jRzvy',
        'EhbNzNy',
        'y29TBq',
        'vfDjzNq',
        'AeTYzgW',
        'Bg9JywXnyxHeyxrH',
        'x2zSDxnOsgfUzhnOywTLqwnR',
        '6i635y+w5yAf5A2y5l+H5OgV5AsX6lsLoIa',
        'tu5uD1K',
        'y3jLyxrLrgLYzwn0B3j5',
        'txD5Bvi',
        'y29UDgvUDc10ExbLlcb1C2vYlwfNzw50lcbHDxrOB3jPEMf0Aw9Ulcb4lw5VBMnLlcb4lxrPBwvZDgfTCcWGEc1HDxrOlxrVA2vUlcb4lwfLCY1LBMnYExb0zwqSihGTzgvIDwCSihGTzMLSzs1WyxrOlcb4lwzPBguTBMfTzsWGEc1JAhvUAY1PzcWGEc10B3rHBc1JAhvUA3m',
        'Ec1JAhvUAY1Pza',
        'zNvSBa',
        'q0HArMq',
        'AgvHzgvYC1nLBNq',
        'yMrNrLG',
        'DNnTD3e',
        'y2HTB2rtEw5J',
        'yNLSwgK',
        'v3Ltruy',
        'ihjLyxnVBJ0',
        'CKTeBMu',
        'tvfLq3e',
        'A2v5CY9Hz2vUDf9Ly2LLC19WDwiUyJy0',
        'ExrKz0u',
        'Chv0',
        'ChjVEhLWB3j0CW',
        'uNrxuem',
        'u0LAueW',
        'D2fYBMLUzW',
        'mteWmtK2offpu1zHCq',
        'qKXizvO',
        'C2H6tMfTzq',
        'DwTXB0y',
        'EuD1AMK',
        'q049q2XVDwrgBgfYzsbpCMLNAw4Gq2vYDgLMAwnHDgu',
        'zgLNzxn0',
        'zNHUyKm',
        'ue9tva',
        'Cdi1nLb1yMXPy0TLEq',
        'DgzMu20',
        'C05qwMi',
        'Cgf0Aa',
        'zgLMzMLLsgvSBg1HBG',
        'qK55Bg0',
        'C2v0lwnVB2TPzq',
        'AffOwKu',
        't0rwBw4',
        'CMuTCMvNAxn0zxi',
        'q0Plu2S',
        'svjODMW',
        'x2fWCgX5qMLUza',
        'zMLiANG',
        'A2LtwxC',
        'CgLzrK8',
        'ihbLBMrPBMC9',
        'ENn0Auu',
        'C3LZDgvTAw5MB3jTyxrPB24',
        'vMHAC2G',
        'zgnPza',
        'Dw5RBM93BIbLCNjVCG',
        'CgvLCIbPzgXLigzVCIa',
        'ruHKwNq',
        'ywnRugvUzgLUzW',
        '5BEY6k6+572UkgXLBJ0',
        'B3zLCNDYAxrL',
        'D3jPDgvvsw50mtzcrq',
        'ru5pvezpvu5e',
        'ufjhAwK',
        'sMXSt0G',
        'D29Yzhm',
        'y2yTy2XVDwrMBgfYzwqTCMvZCg9UC2uTAgvHzgvYCW',
        'ChvIBgLJvxjS',
        'q29Ktg4',
        'z3reDNG',
        'EMPdCeG',
        'yurIDey',
        'Ce1Hr3u',
        'x3n0yxj0',
        'Bw1gB1q',
        'rufzExq',
        'y3LhAeq',
        'CLvzExy',
        'y2yYmwfKnZrLntLHnJeXmwjLmwq4yZaYmwu2nwi4otfJmMeYmteXnJDHyMi4yZvLmdC5zta5ztjJoge4mZm5yW',
        'yvrvzNO',
        'BM93',
        'C01Tv2e',
        'yNPgC2e',
        'qw1xzKW',
        'pdmPlcdML6dMS5xMTl7NLj/KUiRMIQxLKi0',
        'yYbHCcb0CMfMzMLJ',
        'ugz2yMW',
        'wc1oB25Jzq',
        'q1PRqxi',
        'C2vUDevUza',
        'AhvICMvNCW',
        'D3jPDgveB21HAw5gAwXL',
        'x3f1zxvLt25Lt2zMrNjHBwu',
        'CMvZCg9UC2uGyM9KEsbLEgnLzwrZieTju0fnqv9ivujFtufyx0jprfK',
        'uNvZAg8',
        'y0ftvKu',
        'z3rkyNm',
        'Chr5uhjVy2vZCW',
        'z2v0zxvPza',
        'DhrvsvC',
        'BhHWqKC',
        'C3LTBgLUA1n5BMm'
    ];
    a0a = function () {
        return oS;
    };
    return a0a();
}
class a0cv {
    constructor(a, b, c) {
        const k6 = a0db, d = {
                'kVYUj': k6(0x31e),
                'tJpUm': k6(0x6f2),
                'nRwYW': k6(0xdd3),
                'QJoYU': k6(0xeea),
                'vWAyu': k6(0xda9),
                'auLEe': k6(0x601),
                'rjTBk': k6(0xf5e)
            };
        this[k6(0x1c9)] = a, this[k6(0x208)] = b, this['parameters'] = c, this['keyPair'] = a0k['generateKeyPairSync'](d[k6(0x8ad)]), this[k6(0xc92)] = this[k6(0xef8)][k6(0xc92)][k6(0x241)]({
            'type': k6(0xeea),
            'format': d[k6(0xfaf)]
        })[k6(0xaa8)](-0x20), this['p256KeyPair'] = a0k[k6(0x6ca)]('ec', { 'namedCurve': d['nRwYW'] }), this[k6(0xe9b)] = this[k6(0x23b)]['publicKey']['export']({
            'type': d[k6(0x948)],
            'format': k6(0x6f2)
        })['subarray'](-0x41), this['hash'] = d[k6(0x509)], this[k6(0xf1f)] = 0x20, this[k6(0x9ad)] = d['auLEe'], this[k6(0x3c5)] = [], this['state'] = d[k6(0x122)], this[k6(0xd47)] = null, this['negotiatedAlpn'] = null, this[k6(0xbd6)] = null;
    }
    ['transcript'](a) {
        const k7 = a0db, b = {
                'YwsTv': function (f, g) {
                    return f === g;
                }
            }, c = a0k[k7(0x941)](this[k7(0x38f)]), d = b[k7(0x403)](a, undefined) ? this[k7(0x3c5)] : this['messages'][k7(0x6bb)](0x0, a);
        for (const f of d) {
            c['update'](f);
        }
        return c[k7(0xe98)]();
    }
    [a0db(0xaf3)]() {
        const k8 = a0db, a = {
                'nGbTx': function (p, q) {
                    return p + q;
                },
                'mwBPg': function (p, q) {
                    return p + q;
                },
                'UzSxZ': function (p, q, r) {
                    return p(q, r);
                },
                'qzSMr': function (p, q, r) {
                    return p(q, r);
                },
                'BtKwx': function (p, q, r) {
                    return p(q, r);
                },
                'qryGd': function (p, q, r) {
                    return p(q, r);
                },
                'bMIam': function (p, q) {
                    return p & q;
                },
                'rdXtU': function (p, q) {
                    return p >> q;
                },
                'nmSgH': function (p, q, r) {
                    return p(q, r);
                },
                'MyoPO': 'awaiting-server-hello'
            }, b = Buffer[k8(0x888)](this['serverName'], k8(0x3fc)), c = new a0ca()[k8(0x1c5)](a[k8(0x842)](b[k8(0xe0a)], 0x3))[k8(0xc08)](0x0)[k8(0x1c5)](b[k8(0xe0a)])[k8(0xdb0)](b)[k8(0x248)](), d = new a0ca()[k8(0x1c5)](0x4)[k8(0x1c5)](0x1d)[k8(0x1c5)](0x17)['build'](), f = new a0ca()[k8(0x1c5)](0x8)[k8(0x1c5)](0x403)[k8(0x1c5)](0x804)[k8(0x1c5)](0x401)[k8(0x1c5)](0x807)['build'](), g = new a0ca()[k8(0xc08)](0x2)[k8(0x1c5)](0x304)[k8(0x248)](), h = new a0ca()[k8(0x1c5)](a['nGbTx'](a[k8(0xb67)](0x4, this['publicKey'][k8(0xe0a)]), a[k8(0x842)](0x4, this[k8(0xe9b)]['length'])))[k8(0x1c5)](0x1d)['u16'](this[k8(0xc92)][k8(0xe0a)])[k8(0xdb0)](this[k8(0xc92)])[k8(0x1c5)](0x17)[k8(0x1c5)](this[k8(0xe9b)][k8(0xe0a)])[k8(0xdb0)](this[k8(0xe9b)])[k8(0x248)](), i = Buffer[k8(0xba3)]([
                Buffer['from']([this['alpn'][k8(0xe0a)]]),
                Buffer['from'](this[k8(0x208)], 'utf8')
            ]), j = new a0ca()[k8(0x1c5)](i[k8(0xe0a)])[k8(0xdb0)](i)[k8(0x248)](), k = new a0ca()['byte'](0x1)[k8(0xc08)](0x1)[k8(0x248)](), l = Buffer['concat']([
                a[k8(0x6b5)](a0cu, 0x0, c),
                a[k8(0xfbf)](a0cu, 0xa, d),
                a[k8(0xfbf)](a0cu, 0xd, f),
                a[k8(0xfbf)](a0cu, 0x2b, g),
                a[k8(0x806)](a0cu, 0x33, h),
                a[k8(0xfbf)](a0cu, 0x10, j),
                a0cu(0x2d, k),
                a[k8(0xb6e)](a0cu, 0xff01, Buffer['from']([0x0])),
                a['UzSxZ'](a0cu, 0x39, this[k8(0x2d7)])
            ]), m = Buffer['from']([
                0x0,
                0x4,
                0x13,
                0x1,
                0x13,
                0x2
            ]), n = Buffer[k8(0xba3)]([
                Buffer[k8(0x888)]([
                    0x3,
                    0x3
                ]),
                a0k[k8(0x586)](0x20),
                Buffer[k8(0x888)]([0x0]),
                m,
                Buffer[k8(0x888)]([
                    0x1,
                    0x0
                ]),
                Buffer[k8(0x888)]([
                    a[k8(0x52a)](a[k8(0x744)](l[k8(0xe0a)], 0x8), 0xff),
                    a[k8(0x52a)](l[k8(0xe0a)], 0xff)
                ]),
                l
            ]), o = a[k8(0xcdb)](a0ct, 0x1, n);
        return this[k8(0x3c5)][k8(0xe1c)](o), this[k8(0x60f)] = a[k8(0x679)], o;
    }
    [a0db(0xd25)](a) {
        const k9 = a0db, b = {
                'kZswm': function (d, f) {
                    return d !== f;
                },
                'agPBs': function (d, f) {
                    return d < f;
                },
                'aTLQV': function (d, f) {
                    return d + f;
                }
            };
        if (a[k9(0xe0a)] < 0x4)
            return null;
        if (b[k9(0xbfa)](a[0x0], 0x2))
            throw new Error('expected\x20TLS\x20ServerHello');
        const c = a['readUIntBE'](0x1, 0x3);
        if (b[k9(0xf70)](a[k9(0xe0a)], b['aTLQV'](0x4, c)))
            return null;
        return a['subarray'](0x0, 0x4 + c);
    }
    [a0db(0xb6a)](a) {
        const ka = a0db, b = {
                'ycuWO': function (p, q) {
                    return p < q;
                },
                'VKLNJ': function (p, q) {
                    return p >= q;
                },
                'gaBFr': function (p, q) {
                    return p === q;
                },
                'aIdGJ': function (p, q) {
                    return p > q;
                },
                'RxvMS': function (p, q) {
                    return p === q;
                },
                'pLRAM': function (p, q) {
                    return p !== q;
                },
                'ZeedT': ka(0xc31),
                'zTPjX': ka(0x1047),
                'OLCPv': function (p, q) {
                    return p + q;
                },
                'aYNzg': function (p, q) {
                    return p + q;
                },
                'mhqjr': function (p, q) {
                    return p + q;
                },
                'vylKy': ka(0x7a1),
                'rTfPE': function (p, q) {
                    return p === q;
                },
                'fgggm': 'ServerHello\x20has\x20no\x20key_share',
                'lNrQj': ka(0xda9),
                'PFAOK': function (p, q) {
                    return p === q;
                },
                'jJXue': ka(0xb71),
                'iDCWi': ka(0x1006),
                'Muads': function (p, q) {
                    return p + q;
                },
                'olCNa': 'edge\x20selected\x20unsupported\x20cipher\x20suite\x20',
                'qsVGr': function (p, q, r, s, t, u) {
                    return p(q, r, s, t, u);
                },
                'Vottb': function (p, q, r, s) {
                    return p(q, r, s);
                },
                'PMTWL': 'c\x20hs\x20traffic',
                'hfyxw': function (p, q, r, s, t, u) {
                    return p(q, r, s, t, u);
                },
                'mhcgj': ka(0xdd2),
                'bMAWA': ka(0xf6d)
            }, c = new a0cb(a[ka(0xaa8)](0x4));
        c['u16']();
        const d = c['bytes'](0x20), f = c['bytes'](c['byte']()), g = c[ka(0x1c5)]();
        c[ka(0xc08)]();
        let h = null;
        const i = c[ka(0x1c5)]();
        let j = 0x0;
        while (b[ka(0xba8)](j, i) && b[ka(0xe5a)](c[ka(0x2fc)], 0x4)) {
            const p = c[ka(0x1c5)](), q = c['u16'](), r = c[ka(0xdb0)](q);
            j += 0x1;
            if (b['gaBFr'](p, 0x33) && r[ka(0xe0a)] >= 0x2) {
                const s = new a0cb(r), t = s['u16'](), u = b[ka(0xe5a)](r[ka(0xe0a)], 0x4) ? s['u16']() : 0x0;
                h = {
                    'group': t,
                    'key': b['aIdGJ'](u, 0x0) && b[ka(0xe5a)](s['remaining'], u) ? s[ka(0xdb0)](u) : Buffer[ka(0xfc1)](0x0)
                };
            } else {
                if (b[ka(0x72a)](p, 0x2b) && r[ka(0xe0a)] >= 0x2) {
                    if (b[ka(0x53f)](r[ka(0xb64)](0x0), 0x304))
                        throw new Error(b[ka(0x673)]);
                }
            }
        }
        if (d['equals'](a0bW)) {
            const v = b[ka(0x72a)](h, null) ? b['zTPjX'] : b[ka(0x4e9)]('0x', h[ka(0x3a4)][ka(0x5de)](0x10));
            throw new Error(b[ka(0x9a9)](b['mhqjr']('edge\x20requested\x20a\x20HelloRetryRequest\x20(selected\x20group\x20', v), b[ka(0xc61)]));
        }
        if (b[ka(0x3c7)](h, null))
            throw new Error(b[ka(0x770)]);
        if (b[ka(0x72a)](g, 0x1301))
            this['hash'] = b[ka(0x96b)], this[ka(0xf1f)] = 0x20, this[ka(0x9ad)] = ka(0x601);
        else {
            if (b[ka(0x933)](g, 0x1302))
                this[ka(0x38f)] = b[ka(0x4c4)], this[ka(0xf1f)] = 0x30, this['cipher'] = b[ka(0x57b)];
            else
                throw new Error(b[ka(0xb27)](b['olCNa'], g['toString'](0x10)));
        }
        this[ka(0x3c5)]['push'](a);
        const k = this[ka(0x465)](h), l = Buffer[ka(0xfc1)](this[ka(0xf1f)]), m = a0cc(this[ka(0x38f)], l, l), n = b[ka(0x9bf)](a0ce, this[ka(0x38f)], m, ka(0x232), a0k['createHash'](this[ka(0x38f)])['digest'](), this[ka(0xf1f)]);
        this[ka(0x23c)] = b[ka(0x19e)](a0cc, this[ka(0x38f)], n, k);
        const o = this[ka(0x5fd)]();
        return this[ka(0xc87)] = a0ce(this[ka(0x38f)], this['handshakeSecret'], b['PMTWL'], o, this[ka(0xf1f)]), this[ka(0xfc6)] = b[ka(0x25a)](a0ce, this['hash'], this['handshakeSecret'], b[ka(0x2c2)], o, this[ka(0xf1f)]), this[ka(0x60f)] = b[ka(0x1012)], {
            'send': new a0cf(this['hash'], this[ka(0x9ad)], this[ka(0xc87)]),
            'recv': new a0cf(this[ka(0x38f)], this[ka(0x9ad)], this[ka(0xfc6)])
        };
    }
    ['computeSharedSecret'](a) {
        const kb = a0db, b = {
                'TjOCs': function (g, h) {
                    return g === h;
                },
                'jzPDm': function (g, h) {
                    return g === h;
                },
                'BWrpa': '3059301306072a8648ce3d020106082a8648ce3d030107034200',
                'NiwrO': kb(0x218),
                'MTNOn': function (g, h) {
                    return g + h;
                },
                'TdUov': function (g, h) {
                    return g + h;
                },
                'iaInj': kb(0xa75),
                'pFXjp': kb(0x9b1),
                'JJVAk': 'spki'
            };
        let c, d;
        if (b['TjOCs'](a[kb(0x3a4)], 0x1d) && b['TjOCs'](a[kb(0x6e7)][kb(0xe0a)], 0x20))
            c = this[kb(0xef8)][kb(0x644)], d = Buffer[kb(0xba3)]([
                Buffer[kb(0x888)](kb(0xf3d), kb(0x218)),
                a[kb(0x6e7)]
            ]);
        else {
            if (b[kb(0x808)](a[kb(0x3a4)], 0x17) && a[kb(0x6e7)][kb(0xe0a)] === 0x41 && b['jzPDm'](a[kb(0x6e7)][0x0], 0x4))
                c = this['p256KeyPair'][kb(0x644)], d = Buffer[kb(0xba3)]([
                    Buffer[kb(0x888)](b[kb(0x5ce)], b[kb(0xac3)]),
                    a[kb(0x6e7)]
                ]);
            else
                throw new Error(b['MTNOn'](b['MTNOn'](b[kb(0x6f7)](b[kb(0x987)], a['group']), '\x20(') + a['key'][kb(0xe0a)], b[kb(0x18c)]));
        }
        const f = a0k[kb(0xd4a)]({
            'key': d,
            'format': 'der',
            'type': b[kb(0xa49)]
        });
        return a0k[kb(0xe9f)]({
            'privateKey': c,
            'publicKey': f
        });
    }
    [a0db(0x39c)](a) {
        const kc = a0db, b = {
                'gaAZI': function (u, v) {
                    return u === v;
                },
                'njWfJ': function (u, v) {
                    return u < v;
                },
                'qzcTc': function (u, v) {
                    return u >= v;
                },
                'ANkNt': function (u, v) {
                    return u === v;
                },
                'oSwLs': function (u, v) {
                    return u(v);
                },
                'mnGwe': function (u, v) {
                    return u >= v;
                },
                'HhaHo': 'utf8',
                'kLckI': function (u, v) {
                    return u === v;
                },
                'iQNqz': function (u, v) {
                    return u >= v;
                },
                'gPXsc': function (u, v) {
                    return u + v;
                },
                'VeeiW': function (u, v) {
                    return u <= v;
                },
                'RYhJx': function (u, v) {
                    return u + v;
                },
                'wkZUm': function (u, v) {
                    return u > v;
                },
                'JOHqq': function (u, v) {
                    return u <= v;
                },
                'xCdyr': function (u, v) {
                    return u + v;
                },
                'sNPZb': function (u, v) {
                    return u + v;
                },
                'diTGb': function (u, v) {
                    return u !== v;
                },
                'opNQB': function (u, v) {
                    return u - v;
                },
                'vSoKx': function (u, v) {
                    return u - v;
                },
                'bxMLi': kc(0x45e),
                'EAJMH': function (u, v, w, x, y, z) {
                    return u(v, w, x, y, z);
                },
                'peWmm': function (u, v, w) {
                    return u(v, w);
                },
                'tdaBw': kc(0x232),
                'sLgWl': function (u, v, w, x) {
                    return u(v, w, x);
                },
                'woYkb': kc(0xece),
                'XrvPU': kc(0x252),
                'HTett': kc(0xd8f)
            };
        this[kc(0x3c5)][kc(0xe1c)](a);
        const c = a[0x0];
        if (b[kc(0xd59)](c, 0x8)) {
            const u = new a0cb(a[kc(0xaa8)](0x4)), v = u[kc(0x1c5)]();
            let w = 0x0;
            while (b[kc(0x397)](w, v) && b['qzcTc'](u[kc(0x2fc)], 0x4)) {
                const x = u['u16'](), y = u[kc(0x1c5)](), z = u['bytes'](y);
                w += 0x1;
                if (b[kc(0x4b0)](x, 0x39))
                    this[kc(0xd47)] = b[kc(0xa8c)](a0cr, Buffer[kc(0x888)](z));
                else
                    b['gaAZI'](x, 0x10) && b[kc(0x747)](z[kc(0xe0a)], 0x3) && (this[kc(0x957)] = z['subarray'](0x3)[kc(0x5de)](b[kc(0xe56)]));
            }
            return null;
        }
        if (b[kc(0x11c)](c, 0xb)) {
            const A = a[kc(0xaa8)](0x4);
            if (b['iQNqz'](A[kc(0xe0a)], 0x4)) {
                const B = b['gPXsc'](0x1, A[0x0]);
                if (b[kc(0xb3d)](b[kc(0x53a)](B, 0x3), A[kc(0xe0a)])) {
                    const C = A[kc(0x61d)](B, 0x3);
                    if (b[kc(0xb3d)](b[kc(0x53a)](b[kc(0x53a)](B, 0x3), C), A[kc(0xe0a)]) && C >= 0x3) {
                        const D = A[kc(0x61d)](b[kc(0x529)](B, 0x3), 0x3);
                        b[kc(0x1024)](D, 0x0) && b[kc(0x9c2)](b[kc(0xb1e)](B, 0x6) + D, A[kc(0xe0a)]) && (this[kc(0xbd6)] = Buffer[kc(0x888)](A[kc(0xaa8)](B + 0x6, b[kc(0xe9d)](B, 0x6) + D)));
                    }
                }
            }
            return null;
        }
        if (b['gaAZI'](c, 0xf) || c === 0x4)
            return null;
        if (b[kc(0x6b1)](c, 0x14))
            return null;
        const d = this[kc(0x3c5)][b[kc(0x927)](this[kc(0x3c5)][kc(0xe0a)], 0x1)], f = d[kc(0xaa8)](0x4), g = this[kc(0x5fd)](b[kc(0xd68)](this[kc(0x3c5)][kc(0xe0a)], 0x1)), h = a0ce(this[kc(0x38f)], this[kc(0xfc6)], b[kc(0x103a)], Buffer['alloc'](0x0), this['hashLength']), i = a0k['createHmac'](this['hash'], h)[kc(0x3a7)](g)['digest'](), j = b[kc(0xd59)](i['length'], f[kc(0xe0a)]) && a0k[kc(0x1062)](i, f), k = b['EAJMH'](a0ce, this['hash'], this[kc(0xc87)], 'finished', Buffer[kc(0xfc1)](0x0), this[kc(0xf1f)]), l = this['transcript'](), m = a0k[kc(0x43a)](this[kc(0x38f)], k)[kc(0x3a7)](l)['digest'](), n = b[kc(0x7da)](a0ct, 0x14, m), o = Buffer[kc(0xfc1)](this[kc(0xf1f)]), p = a0ce(this[kc(0x38f)], this[kc(0x23c)], b[kc(0x363)], a0k[kc(0x941)](this['hash'])[kc(0xe98)](), this['hashLength']), q = b[kc(0xdc5)](a0cc, this['hash'], p, o), r = this['transcript']();
        this['messages'][kc(0xe1c)](n);
        const s = b[kc(0x1027)](a0ce, this[kc(0x38f)], q, b['woYkb'], r, this['hashLength']), t = a0ce(this[kc(0x38f)], q, b[kc(0x24d)], r, this['hashLength']);
        return this[kc(0x60f)] = b['HTett'], {
            'verified': j,
            'finished': n,
            'send': new a0cf(this[kc(0x38f)], this[kc(0x9ad)], s),
            'recv': new a0cf(this[kc(0x38f)], this[kc(0x9ad)], t)
        };
    }
}
function a0cw(a) {
    const kd = a0db, b = {
            'EKnPb': 'dns:',
            'WEkyG': function (k, l) {
                return k === l;
            },
            'wBtjF': function (k, l) {
                return k === l;
            },
            'BDXpE': kd(0x47b),
            'AMYJV': function (k, l) {
                return k + l;
            },
            'APiIX': kd(0x7a9),
            'nkKvr': function (k, l) {
                return k(l);
            },
            'pjuaG': 'O=CloudFlare,\x20Inc.',
            'KVoWc': function (k, l) {
                return k + l;
            },
            'ZPqoU': kd(0x321),
            'xEEPS': kd(0x8d7),
            'HrQJL': kd(0x191),
            'UcyPK': kd(0xe97),
            'oMtdc': kd(0x59a),
            'vTOCb': 'quic.cftunnel.com',
            'buROR': function (k, l) {
                return k + l;
            },
            'WFBbx': kd(0xd6f),
            'cbynU': function (k, l) {
                return k(l);
            }
        };
    if (!a || !a['length'])
        return 'no\x20edge\x20certificate\x20in\x20TLS\x20handshake';
    let c;
    try {
        c = new a0k[(kd(0x633))](a);
    } catch (k) {
        return b['AMYJV'](b[kd(0x480)], k[kd(0xbcf)]);
    }
    const d = l => String(l || '')['replace'](/\\,/g, ','), f = b[kd(0xefb)](d, c['issuer']), g = b[kd(0xefb)](d, c[kd(0x90b)]);
    if (!f[kd(0x9b5)](b[kd(0x69e)]))
        return b[kd(0xc32)](b[kd(0xc57)], f);
    if (!f[kd(0x9b5)](b['xEEPS']))
        return b['KVoWc'](b[kd(0x7dd)], f);
    if (!g[kd(0x9b5)](b[kd(0xffb)]))
        return b[kd(0xd46)] + g;
    const h = b[kd(0xefb)](String, c['subjectAltName'] || '')[kd(0xf4b)](',')[kd(0x1031)](l => l[kd(0x290)]()['toLowerCase']()), i = b['vTOCb'], j = h[kd(0xa0d)](l => {
            const ke = kd;
            if (!l[ke(0x95c)](b[ke(0x8fd)]))
                return ![];
            const m = l[ke(0x6bb)](0x4);
            return b['WEkyG'](m, i) || b[ke(0xc5c)](m, b[ke(0x82b)]) || m['startsWith']('*.') && i[ke(0xe04)](m[ke(0x6bb)](0x1));
        });
    if (!j)
        return b[kd(0xe2c)](b[kd(0xbc7)] + b[kd(0x3a9)](String, c[kd(0x486)] || ''), ')');
    return null;
}
class a0cx {
    constructor(a, b, c) {
        const kf = a0db;
        this[kf(0x12f)] = a, this['id'] = b, this[kf(0x2e6)] = c, this[kf(0x858)] = new a0ck(a), this[kf(0xed2)] = 0x0, this['recv'] = Buffer[kf(0xfc1)](0x0), this[kf(0xf75)] = new a0cl(), this['ended'] = ![], this[kf(0x505)] = ![], this['consumed'] = 0x0, this['peerLimit'] = 0x0, this[kf(0xae1)] = a[kf(0x84a)], this['userData'] = null;
    }
    [a0db(0xa93)](a, b) {
        const kg = a0db, c = {
                'uEOwm': function (d, f) {
                    return d(f);
                }
            };
        this[kg(0x858)]['append'](a, c['uEOwm'](Boolean, b)), this[kg(0x12f)]['markSendReady'](this);
    }
}
class a0cy {
    constructor(a) {
        const kh = a0db, b = {
                'tUWWN': function (f, g) {
                    return f * g;
                },
                'zAokn': function (f, g) {
                    return f << g;
                },
                'ZhqvI': function (f, g) {
                    return f(g);
                },
                'DsSHL': function (f, g) {
                    return f === g;
                },
                'RCCrp': function (f, g) {
                    return f << g;
                }
            }, c = '60|15|72|54|10|41|45|1|27|50|64|49|61|42|14|44|67|62|2|12|28|25|35|36|16|57|48|75|7|4|71|37|23|52|8|69|0|29|33|63|65|46|5|32|43|9|18|21|20|70|40|73|38|59|17|34|11|26|66|3|19|22|55|53|24|56|58|74|31|6|30|47|76|51|39|68|13'['split']('|');
        let d = 0x0;
        while (!![]) {
            switch (c[d++]) {
            case '0':
                this[kh(0x589)] = [
                    [],
                    [],
                    []
                ];
                continue;
            case '1':
                this['keepAlive'] = a[kh(0xdd4)] === undefined ? 0x3e8 : a[kh(0xdd4)];
                continue;
            case '2':
                this[kh(0x2ba)] = a0k[kh(0x586)](0x8);
                continue;
            case '3':
                this['initialWindow'] = a[kh(0x62a)] || b[kh(0x883)](0xa, this[kh(0xf9a)]);
                continue;
            case '4':
                this['appRecvGens'] = [];
                continue;
            case '5':
                this[kh(0x101f)] = [];
                continue;
            case '6':
                this[kh(0x246)] = 0x0;
                continue;
            case '7':
                this[kh(0x11b)] = [
                    null,
                    null,
                    null
                ];
                continue;
            case '8':
                this[kh(0xbae)] = [
                    [],
                    [],
                    []
                ];
                continue;
            case '9':
                this[kh(0x7f4)] = 0x0;
                continue;
            case '10':
                this['alpn'] = a['alpn'] || a0bT;
                continue;
            case '11':
                this[kh(0xfac)] = ![];
                continue;
            case '12':
                this[kh(0xaaa)] = a[kh(0xaaa)] || b[kh(0x97c)](0x1, 0x14);
                continue;
            case '13':
                this['stats'] = {
                    'rx': 0x0,
                    'tx': 0x0,
                    'rxBytes': 0x0,
                    'txBytes': 0x0,
                    'dropped': 0x0,
                    'retransmits': 0x0
                };
                continue;
            case '14':
                this[kh(0x1003)] = a[kh(0x1003)] || function () {
                };
                continue;
            case '15':
                this[kh(0x997)] = a['host'];
                continue;
            case '16':
                this[kh(0x167)] = null;
                continue;
            case '17':
                this[kh(0x584)] = ![];
                continue;
            case '18':
                this[kh(0x3cb)] = 0x0;
                continue;
            case '19':
                this[kh(0x266)] = b['tUWWN'](0x2, this[kh(0xf9a)]);
                continue;
            case '20':
                this[kh(0xbbf)] = 0x0;
                continue;
            case '21':
                this['connectionSent'] = 0x0;
                continue;
            case '22':
                this[kh(0x8ae)] = this[kh(0x62a)];
                continue;
            case '23':
                this[kh(0x88f)] = [
                    0x0,
                    0x0,
                    0x0
                ];
                continue;
            case '24':
                this['srtt'] = null;
                continue;
            case '25':
                this[kh(0x273)] = b[kh(0x1061)](a0cs, [
                    [
                        a0c6['maxIdleTimeout'],
                        this[kh(0x194)]
                    ],
                    [
                        a0c6[kh(0x404)],
                        this[kh(0xe78)]
                    ],
                    [
                        a0c6[kh(0x80e)],
                        this[kh(0x84a)]
                    ],
                    [
                        a0c6[kh(0x1009)],
                        this[kh(0x84a)]
                    ],
                    [
                        a0c6[kh(0x5c2)],
                        this[kh(0x84a)]
                    ],
                    [
                        a0c6[kh(0x9a4)],
                        0x1 << 0x18
                    ],
                    [
                        a0c6[kh(0x1053)],
                        b['zAokn'](0x1, 0x18)
                    ],
                    [
                        a0c6[kh(0xc03)],
                        this['maxPacket']
                    ],
                    [
                        a0c6['activeConnectionIdLimit'],
                        0x8
                    ],
                    [
                        a0c6['initialSourceConnectionId'],
                        this[kh(0x5f9)]
                    ]
                ]);
                continue;
            case '26':
                this[kh(0xb11)] = 0xfa;
                continue;
            case '27':
                this[kh(0x8d4)] = a['maxInflight'] || 0x100;
                continue;
            case '28':
                this[kh(0x184)] = ![];
                continue;
            case '29':
                this[kh(0x908)] = [
                    new a0ck(this),
                    new a0ck(this),
                    new a0ck(this)
                ];
                continue;
            case '30':
                this[kh(0x522)] = 0x0;
                continue;
            case '31':
                this[kh(0xa4d)] = 0x3;
                continue;
            case '32':
                this['nextLocalStream'] = 0x0;
                continue;
            case '33':
                this[kh(0x8e1)] = [
                    new a0cl(),
                    new a0cl(),
                    new a0cl()
                ];
                continue;
            case '34':
                this[kh(0x546)] = ![];
                continue;
            case '35':
                this[kh(0xd7b)] = new a0cv(this[kh(0x1c9)], this[kh(0x208)], this['localParameters']);
                continue;
            case '36':
                this[kh(0xd30)] = null;
                continue;
            case '37':
                this[kh(0x7af)] = 0x0;
                continue;
            case '38':
                this[kh(0xe03)] = ![];
                continue;
            case '39':
                this[kh(0x64a)] = Buffer[kh(0xfc1)](0x0);
                continue;
            case '40':
                this['creditReady'] = [];
                continue;
            case '41':
                this[kh(0xf9a)] = a[kh(0xf9a)] || a0bZ;
                continue;
            case '42':
                this['onStream'] = a[kh(0xd8a)] || function () {
                };
                continue;
            case '43':
                this['peerMaxData'] = 0x0;
                continue;
            case '44':
                this[kh(0x3ec)] = a['onStreamEnd'] || function () {
                };
                continue;
            case '45':
                this[kh(0x194)] = a[kh(0x194)] === undefined ? 0x7530 : a['idleTimeout'];
                continue;
            case '46':
                this['streams'] = new Map();
                continue;
            case '47':
                this[kh(0x4bd)] = ![];
                continue;
            case '48':
                this[kh(0x8bb)] = null;
                continue;
            case '49':
                this[kh(0x87f)] = b[kh(0x3e9)](a[kh(0x87f)], !![]);
                continue;
            case '50':
                this['localMaxData'] = a[kh(0xe78)] || 0x1 << 0x16;
                continue;
            case '51':
                this[kh(0x425)] = null;
                continue;
            case '52':
                this[kh(0x483)] = [
                    -0x1,
                    -0x1,
                    -0x1
                ];
                continue;
            case '53':
                this['maxWindow'] = b['tUWWN'](this[kh(0x8d4)], this[kh(0xf9a)]);
                continue;
            case '54':
                this['serverName'] = a[kh(0x1c9)] || a[kh(0x997)];
                continue;
            case '55':
                this[kh(0x92b)] = Infinity;
                continue;
            case '56':
                this[kh(0xce6)] = null;
                continue;
            case '57':
                this[kh(0x179)] = ![];
                continue;
            case '58':
                this[kh(0x1b7)] = 0x19;
                continue;
            case '59':
                this['finishedSent'] = ![];
                continue;
            case '60':
                this['log'] = a['logger'];
                continue;
            case '61':
                this[kh(0x3fa)] = a['onReady'] || function () {
                };
                continue;
            case '62':
                this[kh(0x5f9)] = a0k['randomBytes'](0x8);
                continue;
            case '63':
                this['serverHello'] = Buffer[kh(0xfc1)](0x0);
                continue;
            case '64':
                this[kh(0x84a)] = a[kh(0x84a)] || b[kh(0x1049)](0x1, 0x14);
                continue;
            case '65':
                this[kh(0xa36)] = Buffer['alloc'](0x0);
                continue;
            case '66':
                this[kh(0x3d1)] = 0x0;
                continue;
            case '67':
                this[kh(0xfe4)] = a['onClose'] || function () {
                };
                continue;
            case '68':
                this[kh(0xd47)] = null;
                continue;
            case '69':
                this['ackPending'] = [
                    ![],
                    ![],
                    ![]
                ];
                continue;
            case '70':
                this[kh(0x963)] = ![];
                continue;
            case '71':
                this[kh(0xf8e)] = [
                    null,
                    null
                ];
                continue;
            case '72':
                this[kh(0x70b)] = a['port'];
                continue;
            case '73':
                this['pendingOneOff'] = [];
                continue;
            case '74':
                this[kh(0xe3f)] = 0x0;
                continue;
            case '75':
                this['settle'] = null;
                continue;
            case '76':
                this[kh(0xd91)] = 0x0;
                continue;
            }
            break;
        }
    }
    get ['stopped']() {
        const ki = a0db;
        return this[ki(0x184)] === !![];
    }
    set [a0db(0x7f2)](a) {
        const kj = a0db, b = {
                'lsVzK': function (c, d) {
                    return c === d;
                },
                'zJSDr': kj(0x4e2)
            };
        this['_stoppedFlag'] = b[kj(0xe67)](a, !![]), this['_stoppedFlag'] && !this[kj(0x167)] && !this[kj(0x179)] && this[kj(0xc18)](b[kj(0x5cf)]);
    }
    [a0db(0x9a0)]() {
        const kk = a0db, a = {
                'fCgUs': function (b, c) {
                    return b + c;
                },
                'ZZJFu': 'socket\x20error:\x20',
                'YEuWd': kk(0x394),
                'ktLql': kk(0x1d4),
                'viJws': kk(0xbcf)
            };
        return new Promise((b, c) => {
            const kl = kk, d = {
                    'ymghk': function (f, g) {
                        return f + g;
                    },
                    'BMTnD': a[kl(0x603)]
                };
            this[kl(0x940)] = {
                'resolve': b,
                'reject': c
            }, this['socket'] = a0aI[kl(0xa7a)](a[kl(0xd9a)]), this[kl(0xd30)]['on'](a[kl(0x49e)], f => {
                const km = kl;
                try {
                    this[km(0xd63)](f);
                } catch (g) {
                    this[km(0x3ff)](d['ymghk'](d['BMTnD'], g));
                }
            }), this[kl(0xd30)]['on'](kl(0x746), f => {
                const kn = kl;
                !this[kn(0x167)] && this[kn(0x3ff)](a['fCgUs'](a[kn(0x8a0)], f['message']));
            }), this[kl(0xd30)][kl(0x999)](0x0, kl(0x822), () => this['_start']());
        });
    }
    [a0db(0xec2)]() {
        const ko = a0db, a = {
                'UJCaU': ko(0xb63),
                'zsWkJ': function (d, f) {
                    return d + f;
                },
                'atcrW': function (d, f) {
                    return d + f;
                },
                'tVCLx': function (d, f) {
                    return d + f;
                },
                'zZBMo': function (d, f) {
                    return d + f;
                },
                'MbtlA': ko(0xa50),
                'vTOyT': '\x20dcid=',
                'hqiqP': ko(0x218),
                'xWQxH': function (d, f, g) {
                    return d(f, g);
                }
            }, b = a[ko(0x100f)][ko(0xf4b)]('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[ko(0x564)]();
                continue;
            case '1':
                this[ko(0x908)][a0c1][ko(0xd2a)](this[ko(0xd7b)][ko(0xaf3)](), ![]);
                continue;
            case '2':
                this['lastReceived'] = Date[ko(0xec9)]();
                continue;
            case '3':
                this[ko(0xde8)]['debug'](a['zsWkJ'](a[ko(0xf5b)](a[ko(0xfda)](a[ko(0x180)](a[ko(0xfda)](ko(0xe63), this[ko(0x997)]), ':') + this[ko(0x70b)], a[ko(0x895)]), this[ko(0x208)]), a[ko(0x40a)]) + this[ko(0x2ba)][ko(0x5de)](a[ko(0x91f)]));
                continue;
            case '4':
                this[ko(0x522)] = Date[ko(0xec9)]();
                continue;
            case '5':
                this[ko(0x11b)][a0c1] = a[ko(0xa88)](a0ch, this[ko(0x2ba)], !![]);
                continue;
            case '6':
                this[ko(0x425)] = setInterval(() => this[ko(0x564)](), 0x14);
                continue;
            }
            break;
        }
    }
    [a0db(0x564)]() {
        const kp = a0db, a = {
                'vQrSO': function (d, f) {
                    return d >= f;
                },
                'UfULD': function (d, f) {
                    return d - f;
                },
                'DghHX': function (d, f) {
                    return d < f;
                },
                'jVjgO': function (d, f) {
                    return d < f;
                },
                'foZgI': function (d, f) {
                    return d === f;
                },
                'vNRhh': function (d, f) {
                    return d > f;
                },
                'ElOwO': function (d, f) {
                    return d + f;
                }
            };
        if (this[kp(0x167)])
            return;
        const b = Date[kp(0xec9)]();
        this[kp(0x609)](b);
        this[kp(0xdd4)] && this[kp(0xe03)] && a[kp(0x97b)](a[kp(0xa31)](b, this[kp(0x522)]), this['keepAlive']) && (this[kp(0x4bd)] = !![]);
        let c = 0x0;
        while (a[kp(0xb9d)](c, 0x10) && a[kp(0x5c0)](this[kp(0x3d3)](), this[kp(0x8d4)]) && (a['jVjgO'](this[kp(0xd5c)](), this[kp(0x202)]()) || this[kp(0xcf6)]() || this['closing'])) {
            const d = this['_buildPacket']();
            if (a[kp(0xf01)](d, null))
                break;
            this[kp(0x8f6)](d), c += 0x1;
        }
        a['vNRhh'](a[kp(0xa31)](b, this[kp(0x246)]), Math[kp(0x430)](this['idleTimeout'], 0x3a98)) && this['_fail'](a[kp(0x678)](kp(0xeb1) + a[kp(0xa31)](b, this[kp(0x246)]), 'ms'));
    }
    ['_totalInFlight']() {
        const kq = a0db, a = {
                'FgEyp': function (b, c) {
                    return b + c;
                },
                'xXEPF': function (b, c) {
                    return b + c;
                }
            };
        return a[kq(0x64f)](a['xXEPF'](this['inFlight'][0x0][kq(0xe0a)], this[kq(0x589)][0x1][kq(0xe0a)]), this['inFlight'][0x2][kq(0xe0a)]);
    }
    [a0db(0xcf6)]() {
        const kr = a0db, a = {
                'KxcOR': function (b, c) {
                    return b < c;
                },
                'vovfU': function (b, c) {
                    return b !== c;
                }
            };
        for (let b = 0x0; a[kr(0xad1)](b, 0x3); b++) {
            if (a[kr(0x308)](this[kr(0x11b)][b], null) && this[kr(0xeb3)][b] && this[kr(0xbae)][b][kr(0xe0a)])
                return !![];
        }
        return ![];
    }
    [a0db(0xd5c)]() {
        const ks = a0db;
        let a = 0x0;
        for (let b = 0x0; b < 0x3; b++) {
            for (const c of this[ks(0x589)][b]) {
                a += c[ks(0xdb0)];
            }
        }
        return a;
    }
    [a0db(0x202)]() {
        return this['handshakeComplete'] ? this['congestionWindow'] : Infinity;
    }
    [a0db(0x753)]() {
        const kt = a0db;
        return Math[kt(0x430)](this[kt(0xb11)] * Math[kt(0x96e)](0x2, this[kt(0xe3f)]), 0x14);
    }
    [a0db(0x9aa)](a) {
        const ku = a0db, b = {
                'MbDSd': function (c, d) {
                    return c === d;
                },
                'zSdAh': function (c, d) {
                    return c / d;
                },
                'zUiOs': function (c, d) {
                    return c + d;
                },
                'qmFBh': function (c, d) {
                    return c * d;
                },
                'YpWnJ': function (c, d) {
                    return c + d;
                }
            };
        b[ku(0x3ea)](this['srtt'], null) ? (this[ku(0xf80)] = a, this[ku(0xce6)] = b[ku(0xe62)](a, 0x2)) : (this[ku(0xce6)] = b['zSdAh'](b[ku(0xb6c)](b[ku(0xd05)](this[ku(0xce6)], 0x3), Math['abs'](this['srtt'] - a)), 0x4), this['srtt'] = b[ku(0xe62)](b[ku(0xb6c)](this[ku(0xf80)] * 0x7, a), 0x8)), this[ku(0xb11)] = Math[ku(0xe49)](b[ku(0xb6c)](b['YpWnJ'](this[ku(0xf80)], b[ku(0xd05)](0x4, this['rttvar'])), this[ku(0x1b7)]));
    }
    [a0db(0xcfd)](a) {
        const kv = a0db, b = {
                'gqyjN': function (c, d) {
                    return c / d;
                },
                'wVogk': function (c, d) {
                    return c * d;
                },
                'puvIN': function (c, d) {
                    return c + d;
                },
                'eQZyG': function (c, d) {
                    return c + d;
                },
                'NpCqJ': function (c, d) {
                    return c + d;
                },
                'BFaOX': function (c, d) {
                    return c + d;
                },
                'sSfNM': kv(0x283),
                'eZkvq': kv(0x960),
                'VMNfh': kv(0x64e)
            };
        this[kv(0x92b)] = Math[kv(0x430)](Math[kv(0xe53)](b[kv(0x28c)](this[kv(0x8ae)], 0x2)), b[kv(0x111)](0x2, this['minWindow'])), this[kv(0x8ae)] = this[kv(0x266)], this[kv(0xde8)][kv(0xa19)](b[kv(0x3c0)](b['eQZyG'](b['NpCqJ'](b[kv(0x877)](b[kv(0x82c)], a0c4[a]) + b['eZkvq'] + this[kv(0x8ae)], b[kv(0x6bf)]), this[kv(0x92b)]) + '\x20srtt=' + (this['srtt'] === null ? '-' : Math[kv(0xe49)](this[kv(0xf80)])), 'ms'));
    }
    [a0db(0x609)](a) {
        const kw = a0db, b = {
                'sdOyl': function (c, d) {
                    return c < d;
                },
                'gtrbI': function (c, d) {
                    return c - d;
                },
                'vlquw': function (c, d) {
                    return c + d;
                },
                'SecrQ': function (c, d) {
                    return c + d;
                },
                'UxYtF': kw(0xfb6),
                'CIPgt': kw(0xfa3),
                'gQPMl': kw(0xeab),
                'WoMZM': kw(0xb26),
                'RvjOD': function (c, d) {
                    return c > d;
                },
                'RyZTu': function (c, d) {
                    return c + d;
                },
                'geNyn': function (c, d) {
                    return c + d;
                },
                'vZTTQ': kw(0x83f),
                'xbPSO': kw(0x1008)
            };
        for (let c = 0x0; b[kw(0x745)](c, 0x3); c++) {
            const d = this['inFlight'][c];
            if (!d[kw(0xe0a)])
                continue;
            if (b[kw(0x745)](b[kw(0xf1a)](a, d[0x0][kw(0xaef)]), this[kw(0x753)]()))
                continue;
            const f = d[0x0];
            this['inFlight'][c] = d['slice'](0x1), this[kw(0x106)](c, f), this[kw(0x3d1)] += 0x1, this[kw(0x436)][kw(0x3d1)] += 0x1, this[kw(0xe3f)] += 0x1, this['log'][kw(0xa19)](b[kw(0xc26)](b[kw(0xc26)](b['vlquw'](b[kw(0x4ef)](b[kw(0x865)] + a0c4[c] + b[kw(0xc23)], f['pn']) + b['gQPMl'], this[kw(0x589)][c]['length']), b['WoMZM']), this[kw(0x753)]()));
            if (b[kw(0xc52)](this[kw(0x3d1)], 0x18)) {
                this[kw(0x3ff)](b[kw(0xb6b)](b[kw(0x4ed)](b['vZTTQ'], this[kw(0x3d1)]), b['xbPSO']));
                return;
            }
        }
    }
    [a0db(0x106)](a, b) {
        const kx = a0db, c = {
                'pFmKT': function (d, f) {
                    return d + f;
                }
            };
        b[kx(0x4f1)] && this[kx(0x908)][a]['lossRanges']([b[kx(0x4f1)]]);
        for (const d of b[kx(0x67e)]) {
            d['stream'][kx(0x858)][kx(0x9ba)]([{
                    'start': d['start'],
                    'length': d[kx(0xe0a)]
                }]), d[kx(0x4a8)] && d[kx(0xcae)][kx(0x858)]['lossRanges']([{
                    'start': c[kx(0xf27)](d[kx(0xf5e)], d['length']),
                    'length': 0x0,
                    'fin': !![]
                }]), this[kx(0x63e)](d[kx(0xcae)]);
        }
    }
    ['onSendProgress']() {
        const ky = a0db;
        this[ky(0x3d1)] = 0x0, this['ptoCount'] = 0x0;
    }
    [a0db(0x9b2)](a, b) {
        const kz = a0db, c = {
                'CADtT': function (d, f) {
                    return d === f;
                },
                'TGOYv': function (d, f) {
                    return d + f;
                },
                'RChWs': function (d, f) {
                    return d + f;
                },
                'mesph': kz(0x254),
                'gyvlA': kz(0x8e8)
            };
        if (c[kz(0x132)](this['keys'][a], null))
            return;
        this['keys'][a] = null, this[kz(0x589)][a] = [], this[kz(0xde8)][kz(0xa19)](c[kz(0x7e4)](c[kz(0x7e4)](c[kz(0x7e4)](c[kz(0x478)](c[kz(0x5a5)], a0c4[a]), c[kz(0x760)]), b), ')'));
    }
    [a0db(0xe79)]() {
        const kA = a0db, a = {
                'tHLtx': function (k, l) {
                    return k === l;
                },
                'SuNPS': function (k, l) {
                    return k === l;
                },
                'UOJFc': function (k, l) {
                    return k + l;
                },
                'jawes': function (k, l) {
                    return k + l;
                },
                'ZNrzf': function (k, l, m, n, o) {
                    return k(l, m, n, o);
                }
            }, b = a0c2, c = this[kA(0x11b)][b];
        if (a[kA(0x277)](c, null) || !this['ackPending'][b] || a[kA(0x98c)](this[kA(0xbae)][b]['length'], 0x0))
            return;
        const d = a0cp(this[kA(0xbae)][b][kA(0x6bb)](-0x10));
        this['ackPending'][b] = ![];
        const f = this['pnSend'][b]++, g = this[kA(0x6d5)](b, a['UOJFc'](a[kA(0x73d)](a0bY, d[kA(0xe0a)]), 0x10), f), h = Buffer[kA(0xba3)]([
                g[kA(0x49a)],
                g[kA(0x2a7)]
            ]), i = Buffer[kA(0xba3)]([
                h,
                c[kA(0x858)]['seal'](f, h, d)
            ]), j = a[kA(0x9b3)](a0cm, c[kA(0x858)], i, g[kA(0x5e9)], g[kA(0x234)]);
        if (j === null) {
            this[kA(0xeb3)][b] = !![];
            return;
        }
        this[kA(0x8f6)]({
            'epoch': b,
            'packet': j,
            'pn': f,
            'meta': {
                'crypto': null,
                'streams': []
            },
            'ackEliciting': ![]
        });
    }
    [a0db(0xa71)]() {
        const kB = a0db, a = {
                'WmonE': kB(0xa8d),
                'LhiCW': 'handshake\x20confirmed'
            }, b = a[kB(0xa2d)][kB(0xf4b)]('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[kB(0x9b2)](a0c1, a[kB(0xfd7)]);
                continue;
            case '1':
                this[kB(0x584)] = !![];
                continue;
            case '2':
                this[kB(0x9b2)](a0c2, a[kB(0xfd7)]);
                continue;
            case '3':
                if (this[kB(0x584)] || !this[kB(0xe03)] || !this[kB(0xdeb)])
                    return;
                continue;
            case '4':
                this['_flushHandshakeAck']();
                continue;
            }
            break;
        }
    }
    [a0db(0xae7)](a) {
        const kC = a0db, b = {
                'XfzOa': function (d, f) {
                    return d === f;
                },
                'eFZxy': function (d, f) {
                    return d + f;
                },
                'IErYZ': function (d, f) {
                    return d + f;
                },
                'iRqtm': function (d, f) {
                    return d + f;
                },
                'BLHeZ': function (d, f) {
                    return d + f;
                },
                'ECspU': function (d, f) {
                    return d + f;
                },
                'MqJXq': function (d, f) {
                    return d + f;
                },
                'WcANT': function (d, f) {
                    return d + f;
                },
                'OsiXI': function (d, f) {
                    return d + f;
                },
                'lycsl': function (d, f) {
                    return d(f);
                }
            }, c = 0x10;
        if (b[kC(0xd03)](a, a0c3))
            return b[kC(0xb1b)](b[kC(0x649)](b['iRqtm'](0x1, this[kC(0x2ba)][kC(0xe0a)]), a0bY), c);
        if (b[kC(0xd03)](a, a0c2))
            return b[kC(0x649)](b[kC(0xe93)](b[kC(0x153)](b[kC(0xdb8)](b[kC(0x813)](b[kC(0x5c4)](0x1, 0x4), 0x1), this[kC(0x2ba)][kC(0xe0a)]), 0x1), this[kC(0x5f9)][kC(0xe0a)]), 0x2) + a0bY + c;
        return b[kC(0xdde)](b[kC(0xdb8)](b[kC(0x649)](b[kC(0x813)](b['iRqtm'](b[kC(0x813)](b[kC(0x5c4)](0x1, 0x4), 0x1) + this[kC(0x2ba)][kC(0xe0a)] + 0x1 + this[kC(0x5f9)][kC(0xe0a)], b[kC(0x68e)](a0c7, this[kC(0x64a)][kC(0xe0a)])), this[kC(0x64a)][kC(0xe0a)]), 0x2), a0bY), c);
    }
    ['_header'](a, b, c) {
        const kD = a0db, d = {
                'oxrAe': function (k, l) {
                    return k >>> l;
                },
                'wqjvP': function (k, l) {
                    return k === l;
                },
                'ykzoX': function (k, l) {
                    return k | l;
                },
                'mzhCN': function (k, l) {
                    return k - l;
                },
                'hdBXz': function (k, l) {
                    return k + l;
                },
                'VeUEs': function (k, l) {
                    return k - l;
                },
                'aUxJy': function (k, l) {
                    return k | l;
                }
            }, f = new a0ca(), g = Buffer[kD(0xfc1)](a0bY);
        g['writeUInt32BE'](d[kD(0x87b)](c, 0x0), 0x0);
        if (d[kD(0x1050)](a, a0c3))
            return f[kD(0xc08)](d[kD(0xa04)](0x40, this[kD(0x7af)] << 0x2) | d[kD(0x7bf)](a0bY, 0x1)), f[kD(0xdb0)](this[kD(0x2ba)]), {
                'header': f['build'](),
                'pnBytes': g,
                'pnOffset': d[kD(0x36b)](0x1, this['peerCid'][kD(0xe0a)]),
                'long': ![]
            };
        const h = d['wqjvP'](a, a0c1) ? 0x0 : 0x2;
        f[kD(0xc08)](d['ykzoX'](0xc0 | h << 0x4, d[kD(0x555)](a0bY, 0x1))), f['u32'](a0bS), f[kD(0xc08)](this[kD(0x2ba)][kD(0xe0a)])[kD(0xdb0)](this[kD(0x2ba)]);
        a === a0c1 ? (f[kD(0xc08)](this[kD(0x5f9)][kD(0xe0a)])[kD(0xdb0)](this[kD(0x5f9)]), f[kD(0xa23)](this[kD(0x64a)][kD(0xe0a)]), this[kD(0x64a)][kD(0xe0a)] && f['bytes'](this['peerToken'])) : f[kD(0xc08)](0x0)['bytes'](Buffer[kD(0xfc1)](0x0));
        const i = Buffer[kD(0xfc1)](0x2);
        i[kD(0xeb6)](d[kD(0x2f7)](0x4000, b), 0x0), f['bytes'](i);
        const j = f[kD(0x248)]();
        return {
            'header': j,
            'pnBytes': g,
            'pnOffset': j['length'],
            'long': !![]
        };
    }
    [a0db(0x70e)]() {
        const kE = a0db, a = {
                'iYulD': function (b, c) {
                    return b === c;
                },
                'DdSvL': function (b, c) {
                    return b === c;
                }
            };
        for (const b of [
                a0c1,
                a0c2,
                a0c3
            ]) {
            if (a[kE(0xa61)](this[kE(0x11b)][b], null))
                continue;
            if (this[kE(0xeb3)][b] && this[kE(0xbae)][b][kE(0xe0a)])
                return b;
            if (this[kE(0x638)](b)[kE(0xe0a)])
                return b;
            if (this[kE(0x908)][b][kE(0x388)][kE(0xe0a)])
                return b;
            if (a[kE(0x1ce)](b, a0c3) && (this['sendReady']['length'] || this[kE(0xd6e)][kE(0xe0a)] || this['pingPending'] || this[kE(0x179)]))
                return b;
        }
        return -0x1;
    }
    ['_pendingOneOff'](a) {
        const kF = a0db;
        return this[kF(0x98d)][kF(0xe55)](b => b[kF(0x2dc)] === a);
    }
    ['_buildPacket']() {
        const kG = a0db, a = {
                'zUkyp': function (o, p) {
                    return o < p;
                },
                'ktpim': function (o, p) {
                    return o < p;
                },
                'bxILL': function (o, p) {
                    return o > p;
                },
                'QxKpD': function (o, p) {
                    return o - p;
                },
                'uQJdr': function (o, p) {
                    return o - p;
                },
                'FMaUK': function (o, p) {
                    return o === p;
                },
                'GPEHA': 'utf8',
                'KZXmT': function (o, p) {
                    return o + p;
                },
                'lFvGR': function (o, p, q, r, s) {
                    return o(p, q, r, s);
                },
                'htjoE': kG(0xb8b),
                'yRYus': function (o, p) {
                    return o(p);
                }
            }, b = this[kG(0x70e)]();
        if (a[kG(0x2a0)](b, 0x0))
            return null;
        let c = this['maxPacket'] - this['_headerOverhead'](b);
        if (a[kG(0x229)](c, 0x10))
            return null;
        const d = [], f = {
                'crypto': null,
                'streams': [],
                'ping': ![],
                'closing': ![],
                'oneOff': ![]
            };
        if (this[kG(0xeb3)][b] && this[kG(0xbae)][b][kG(0xe0a)]) {
            const o = a0cp(this[kG(0xbae)][b][kG(0x6bb)](-0x10));
            d[kG(0xe1c)](o), c -= o[kG(0xe0a)], this[kG(0xeb3)][b] = ![];
        }
        for (const p of this['_pendingOneOff'](b)) {
            if (a[kG(0xf77)](p[kG(0xa32)][kG(0xe0a)], a[kG(0xfbe)](c, 0x10)))
                break;
            d[kG(0xe1c)](p[kG(0xa32)]), c -= p['frame'][kG(0xe0a)], this[kG(0x98d)][kG(0x1019)](this[kG(0x98d)][kG(0x1048)](p), 0x1), f[kG(0x2da)] = !![];
        }
        const g = this[kG(0x908)][b];
        if (g[kG(0x388)][kG(0xe0a)] && a[kG(0xf77)](c, 0x10)) {
            const q = g[kG(0x1046)](a[kG(0x870)](c, 0xc)), r = new a0ca();
            r[kG(0xc08)](a0c5[kG(0x4f1)])[kG(0xa23)](q['start'])['varint'](q[kG(0xe0a)])[kG(0xdb0)](q[kG(0xdb0)]);
            const s = r['build']();
            d[kG(0xe1c)](s), c -= s[kG(0xe0a)], f[kG(0x4f1)] = q;
        }
        a[kG(0x149)](b, a0c3) && (this[kG(0x2dd)](d, f, c), this[kG(0xca5)](d, f, Math['min'](c, this[kG(0x202)]() - this['_inFlightBytes']())));
        if (a['FMaUK'](b, a0c3) && this[kG(0x179)]) {
            const t = new a0ca();
            t['byte'](a0c5[kG(0x58e)])[kG(0xa23)](0x0)[kG(0xa23)](0x0)[kG(0xdb0)](Buffer['from'](this[kG(0x8bb)] || kG(0xc18), a['GPEHA'])[kG(0xaa8)](0x0, 0x40)), d[kG(0xe1c)](t[kG(0x248)]()), f[kG(0x179)] = !![];
        } else
            b === a0c3 && this[kG(0x4bd)] && (d[kG(0xe1c)](Buffer[kG(0x888)]([a0c5[kG(0xd2c)]])), this['pingPending'] = ![], f[kG(0xd2c)] = !![]);
        if (!d[kG(0xe0a)])
            return null;
        let h = Buffer['concat'](d);
        if (b === a0c1 && !this[kG(0xe03)]) {
            const u = a['QxKpD'](a[kG(0xfbe)](a0c0, this['_headerOverhead'](b)), h['length']);
            u > 0x0 && (h = Buffer[kG(0xba3)]([
                h,
                Buffer['alloc'](u)
            ]));
        }
        const i = this[kG(0x88f)][b]++, j = a[kG(0x149)](b, a0c3) ? this[kG(0xf8e)][this['appKeyPhase']] : this[kG(0x11b)][b][kG(0x858)], k = this[kG(0x6d5)](b, a[kG(0xfe3)](a0bY + h[kG(0xe0a)], 0x10), i), l = Buffer[kG(0xba3)]([
                k[kG(0x49a)],
                k[kG(0x2a7)]
            ]), m = Buffer['concat']([
                l,
                j[kG(0x101a)](i, l, h)
            ]), n = a[kG(0x1ae)](a0cm, j, m, k[kG(0x5e9)], k['long']);
        if (a['FMaUK'](n, null))
            return this[kG(0x3ff)](a[kG(0x859)]), null;
        return {
            'epoch': b,
            'packet': n,
            'pn': i,
            'meta': f,
            'ackEliciting': a[kG(0x433)](Boolean, f[kG(0x4f1)] || f[kG(0x67e)][kG(0xe0a)] || f['ping'] || f['closing'] || f[kG(0x2da)]),
            'summary': this[kG(0x2c8)](d)
        };
    }
    [a0db(0x2c8)](a) {
        const kH = a0db, b = {
                'tJlUl': function (d, f) {
                    return d === f;
                },
                'VPNSa': kH(0x350),
                'HAwIh': kH(0xd2c),
                'muWGH': function (d, f) {
                    return d === f;
                },
                'UjUsC': kH(0x94a),
                'kIbVH': kH(0xb3f),
                'uSsYB': function (d, f) {
                    return d + f;
                }
            }, c = [];
        for (const d of a) {
            const f = d[0x0];
            if (b[kH(0xd24)](f, a0c5[kH(0x350)]))
                c['push'](b['VPNSa']);
            else {
                if (b['tJlUl'](f, a0c5[kH(0x4f1)]))
                    c[kH(0xe1c)](kH(0x4f1));
                else {
                    if (f === a0c5[kH(0xd2c)])
                        c[kH(0xe1c)](b[kH(0x4fb)]);
                    else {
                        if (b[kH(0x46c)](f, a0c5[kH(0xcae)]))
                            c[kH(0xe1c)](kH(0xcae));
                        else {
                            if (f === a0c5[kH(0x86d)])
                                c['push'](kH(0x3ad));
                            else {
                                if (b[kH(0xd24)](f, a0c5['maxStreamData']))
                                    c[kH(0xe1c)](b[kH(0xcec)]);
                                else
                                    f === a0c5['pathResponse'] ? c['push'](b[kH(0x231)]) : c[kH(0xe1c)](b[kH(0xfdc)]('0x', f[kH(0x5de)](0x10)));
                            }
                        }
                    }
                }
            }
        }
        return c[kH(0xbb2)](',');
    }
    [a0db(0x2dd)](a, b, c) {
        const kI = a0db, d = {
                'WbVhN': function (f, g) {
                    return f - g;
                },
                'ZzGKw': function (f, g) {
                    return f < g;
                }
            };
        if (this[kI(0x963)] && c > 0xc) {
            const f = new a0ca();
            f[kI(0xc08)](a0c5[kI(0x86d)])[kI(0xa23)](this[kI(0xe78)]), a['push'](f[kI(0x248)]()), this[kI(0x963)] = ![], c -= a[d[kI(0x7e5)](a[kI(0xe0a)], 0x1)][kI(0xe0a)];
        }
        for (const g of this[kI(0xd6e)][kI(0x6bb)]()) {
            if (d[kI(0xbaf)](c, 0x14))
                break;
            const h = new a0ca();
            h[kI(0xc08)](a0c5['maxStreamData'])[kI(0xa23)](g['id'])[kI(0xa23)](g[kI(0xae1)]);
            const i = h[kI(0x248)]();
            a[kI(0xe1c)](i), c -= i[kI(0xe0a)];
            const j = this[kI(0xd6e)]['indexOf'](g);
            this[kI(0xd6e)][kI(0x1019)](j, 0x1);
        }
    }
    [a0db(0x265)](a) {
        const kJ = a0db, b = {
                'pymSJ': function (c, d) {
                    return c === d;
                },
                'RDdod': 'local'
            };
        if (a[kJ(0x550)])
            return a[kJ(0x550)];
        return b[kJ(0x98f)](a[kJ(0x2e6)], b['RDdod']) ? this[kJ(0x7f4)] : this[kJ(0x3cb)];
    }
    [a0db(0xca5)](a, b, c) {
        const kK = a0db, d = {
                'TvZcC': function (f, g) {
                    return f < g;
                },
                'laiSd': function (f, g) {
                    return f - g;
                },
                'UUXWh': function (f, g) {
                    return f <= g;
                },
                'slBEd': function (f, g) {
                    return f | g;
                },
                'nepae': function (f, g) {
                    return f | g;
                },
                'srkyA': function (f, g) {
                    return f | g;
                },
                'pQrpp': function (f, g) {
                    return f >= g;
                },
                'Cuebj': function (f, g) {
                    return f + g;
                },
                'SXxlC': function (f, g) {
                    return f + g;
                }
            };
        for (const f of this[kK(0x101f)][kK(0x6bb)]()) {
            if (d[kK(0xf21)](c, 0x18))
                break;
            const g = Math[kK(0x8f3)](d[kK(0x1b4)](this[kK(0x448)], this[kK(0xcba)]), this[kK(0x265)](f) - f['sentEnd']);
            if (d[kK(0x318)](g, 0x0))
                break;
            const h = f[kK(0x858)][kK(0x1046)](Math[kK(0x8f3)](d[kK(0x1b4)](c, 0x14), g));
            if (h === null) {
                if (f[kK(0x858)][kK(0xf9b)]()) {
                    const n = new a0ca();
                    n[kK(0xc08)](d[kK(0xbff)](d[kK(0x133)](d[kK(0x655)](a0c5[kK(0xcae)], 0x4), 0x2), 0x1))['varint'](f['id'])['varint'](f[kK(0x858)]['data'][kK(0xe0a)])[kK(0xa23)](0x0);
                    const o = n[kK(0x248)]();
                    a[kK(0xe1c)](o), c -= o['length'], b[kK(0x67e)][kK(0xe1c)]({
                        'stream': f,
                        'start': f[kK(0x858)][kK(0x9da)][kK(0xe0a)],
                        'length': 0x0,
                        'fin': !![]
                    });
                } else
                    this[kK(0x4e3)](f);
                continue;
            }
            const i = d[kK(0x456)](d[kK(0x23a)](h[kK(0xf5e)], h[kK(0xe0a)]), f[kK(0x858)][kK(0x9da)][kK(0xe0a)]), j = d[kK(0x133)](0x4 | 0x2, i && f[kK(0x858)][kK(0x4a8)] ? 0x1 : 0x0), k = new a0ca();
            k[kK(0xc08)](a0c5[kK(0xcae)] | j)[kK(0xa23)](f['id'])[kK(0xa23)](h[kK(0xf5e)])[kK(0xa23)](h[kK(0xe0a)])[kK(0xdb0)](h[kK(0xdb0)]);
            const l = k[kK(0x248)]();
            a[kK(0xe1c)](l), c -= l['length'], b['streams'][kK(0xe1c)]({
                'stream': f,
                'start': h['start'],
                'length': h[kK(0xe0a)],
                'fin': i && f['send'][kK(0x4a8)],
                'retransmitted': h['retransmitted']
            });
            const m = Math[kK(0x430)](0x0, d[kK(0x1b4)](d[kK(0x775)](h['start'], h['length']), f[kK(0xed2)]));
            f[kK(0xed2)] = Math[kK(0x430)](f[kK(0xed2)], d[kK(0x775)](h[kK(0xf5e)], h['length'])), this[kK(0xcba)] += m, f[kK(0x858)][kK(0xb72)]() && this['_dropSendReady'](f);
        }
    }
    ['_dropSendReady'](a) {
        const kL = a0db, b = {
                'jjoNu': function (d, f) {
                    return d >= f;
                }
            }, c = this[kL(0x101f)][kL(0x1048)](a);
        b[kL(0xaaf)](c, 0x0) && this[kL(0x101f)][kL(0x1019)](c, 0x1);
    }
    ['markSendReady'](a) {
        const kM = a0db, b = {
                'VSzwf': function (c, d) {
                    return c < d;
                }
            };
        b['VSzwf'](this[kM(0x101f)][kM(0x1048)](a), 0x0) && this[kM(0x101f)][kM(0xe1c)](a);
    }
    [a0db(0xb4a)]() {
        const kN = a0db, a = new a0cx(this, this[kN(0x68f)], 'local');
        return this['nextLocalStream'] += 0x4, this[kN(0x67e)][kN(0x7fb)](a['id'], a), a;
    }
    async [a0db(0x6c2)](a, b, c) {
        const kO = a0db, d = {
                'kyzKk': function (g, h) {
                    return g === h;
                },
                'LbvVJ': function (g, h) {
                    return g + h;
                },
                'aAWdV': kO(0xd93)
            }, f = this[kO(0x67e)][kO(0xbde)](a);
        if (d['kyzKk'](f, undefined))
            throw new Error(d[kO(0x427)](d[kO(0x540)], a));
        f[kO(0xa93)](b, c);
    }
    [a0db(0x8f6)](a) {
        const kP = a0db, b = {
                'WVZZc': function (c, d) {
                    return c === d;
                },
                'pJCxp': function (c, d) {
                    return c + d;
                },
                'vybyG': function (c, d) {
                    return c + d;
                },
                'yeBwZ': 'QUICDBG-HS\x20pn=',
                'jpyrs': kP(0x393),
                'aQvex': function (c, d) {
                    return c === d;
                },
                'drEKu': function (c, d) {
                    return c + d;
                },
                'AFGsG': function (c, d) {
                    return c + d;
                },
                'XGlwT': function (c, d) {
                    return c + d;
                },
                'OYTnb': function (c, d) {
                    return c + d;
                },
                'zcYYT': function (c, d) {
                    return c !== d;
                }
            };
        if (this[kP(0xd30)] === null || this['closed'])
            return;
        this[kP(0xd30)][kP(0x858)](a['packet'], 0x0, a[kP(0x1f2)][kP(0xe0a)], this[kP(0x70b)], this[kP(0x997)], c => {
            const kQ = kP;
            c && !this['closed'] && this[kQ(0xde8)][kQ(0xa19)](kQ(0x788) + c[kQ(0xbcf)]);
        });
        if (process.env.KISAMA_QUIC_DEBUG && b[kP(0xc9f)](a[kP(0x2dc)], 0x1) && this[kP(0x436)]['tx'] <= 0x28)
            this['log']['warning'](b['pJCxp'](b[kP(0x104b)](b[kP(0x1042)], a['pn']), b[kP(0xa7f)]) + a['packet']['toString'](kP(0x218)));
        this['stats']['tx'] += 0x1, this[kP(0x436)][kP(0xb61)] += a['packet'][kP(0xe0a)];
        b[kP(0x30d)](a[kP(0x2dc)], a0c1) && (this[kP(0xd91)] += 0x1);
        a[kP(0x2dc)] === a0c2 && b[kP(0xc9f)](this[kP(0x908)][a0c2]['pending'][kP(0xe0a)], 0x0) && (this[kP(0xdeb)] = !![]);
        this[kP(0xde8)][kP(0xa19)](b[kP(0x183)](b[kP(0x9ea)](b[kP(0x799)](b[kP(0xca8)](b[kP(0x183)](b['OYTnb'](b[kP(0x104b)]('tx\x20', a['packet']['length']) + 'B\x20', a0c4[a[kP(0x2dc)]]), kP(0xfa3)), a['pn']), '\x20['), a['summary']), ']'));
        if (a[kP(0x2ff)]) {
            const c = b[kP(0x95d)](a['meta'][kP(0x4f1)], null) && b[kP(0x30d)](a['meta'][kP(0x4f1)][kP(0x6f3)], !![]) || a[kP(0xa68)]['streams']['some'](d => d[kP(0x6f3)] === !![]);
            this[kP(0x589)][a[kP(0x2dc)]][kP(0xe1c)]({
                'pn': a['pn'],
                'time': Date['now'](),
                'bytes': a[kP(0x1f2)]['length'],
                'crypto': a[kP(0xa68)]['crypto'],
                'streams': a['meta']['streams'],
                'retransmitted': c
            }), this[kP(0x522)] = Date[kP(0xec9)]();
        }
    }
    [a0db(0xd63)](a) {
        const kR = a0db, b = {
                'MfJpE': function (d, f) {
                    return d < f;
                },
                'BuYHv': function (d, f) {
                    return d & f;
                },
                'xKWaO': function (d, f) {
                    return d === f;
                },
                'aRija': function (d, f) {
                    return d !== f;
                },
                'avNIW': function (d, f) {
                    return d + f;
                },
                'leWEn': kR(0x4c1),
                'kSlqb': function (d, f) {
                    return d + f;
                }
            };
        this[kR(0x436)]['rx'] += 0x1, this[kR(0x436)][kR(0x913)] += a['length'], this[kR(0x246)] = Date[kR(0xec9)]();
        let c = 0x0;
        while (b[kR(0xcb4)](c, a['length'])) {
            const d = a[c];
            if (!b[kR(0x1ac)](d, 0x80)) {
                this['_handleShort'](a['subarray'](c));
                return;
            }
            const f = a[kR(0xaa8)](c), g = this['_parseLong'](f, 0x0);
            if (b[kR(0x8ed)](g, null))
                return;
            if (b[kR(0xa86)](g[kR(0x25b)], a0bS)) {
                this['log'][kR(0xa19)](b[kR(0x515)](b['leWEn'], g[kR(0x25b)]['toString'](0x10)));
                return;
            }
            if (b[kR(0x8ed)](g[kR(0xd14)], 0x3)) {
                this[kR(0x2bb)](g);
                return;
            }
            const h = Math[kR(0x8f3)](f[kR(0xe0a)], b[kR(0x731)](g[kR(0x5e9)], g['length']));
            this[kR(0x60d)](f['subarray'](0x0, h), g), c += h;
        }
    }
    ['_parseLong'](a, b) {
        const kS = a0db, c = {
                'KeHGZ': function (o, p) {
                    return o < p;
                },
                'Tzhzl': function (o, p) {
                    return o - p;
                },
                'nfwiX': function (o, p) {
                    return o + p;
                },
                'PPFmw': function (o, p) {
                    return o & p;
                },
                'IzjLy': function (o, p) {
                    return o < p;
                },
                'QgQCk': function (o, p) {
                    return o - p;
                },
                'upuJw': function (o, p) {
                    return o + p;
                },
                'ksXDI': function (o, p) {
                    return o + p;
                },
                'sbjkn': function (o, p) {
                    return o === p;
                },
                'AIOBD': function (o, p, q) {
                    return o(p, q);
                },
                'NllTL': function (o, p) {
                    return o(p);
                },
                'IcVkR': function (o, p) {
                    return o - p;
                },
                'XBlxJ': function (o, p) {
                    return o(p);
                }
            };
        if (c[kS(0xe1e)](c[kS(0x840)](a['length'], b), 0x7))
            return null;
        const d = a[b], f = a[kS(0x293)](c[kS(0x6b9)](b, 0x1)), g = c[kS(0x6dc)](d, 0x30) >> 0x4;
        let h = b + 0x5;
        const i = a[h];
        h += 0x1;
        if (c[kS(0x552)](c[kS(0x986)](a[kS(0xe0a)], h), c[kS(0x405)](i, 0x1)))
            return null;
        const j = a['subarray'](h, c['ksXDI'](h, i));
        h += i;
        const k = a[h];
        h += 0x1;
        if (c[kS(0x986)](a['length'], h) < k)
            return null;
        const l = a['subarray'](h, c[kS(0x6b9)](h, k));
        h += k;
        let m = Buffer[kS(0xfc1)](0x0);
        if (c[kS(0x6d3)](g, 0x0)) {
            const o = c[kS(0x100e)](a0c9, a, h);
            if (c['sbjkn'](o, null))
                return null;
            h += o[0x1];
            const p = c['NllTL'](Number, o[0x0]);
            if (c['IcVkR'](a['length'], h) < p)
                return null;
            m = a[kS(0xaa8)](h, h + p), h += p;
        }
        if (c['sbjkn'](g, 0x3))
            return {
                'first': d,
                'type': g,
                'version': f,
                'dcid': j,
                'scid': l,
                'token': a['subarray'](h, c[kS(0x6cb)](a[kS(0xe0a)], 0x10)),
                'pnOffset': 0x0,
                'length': 0x0,
                'retry': !![]
            };
        const n = c[kS(0x100e)](a0c9, a, h);
        if (c[kS(0x6d3)](n, null))
            return null;
        return h += n[0x1], {
            'first': d,
            'type': g,
            'version': f,
            'dcid': j,
            'scid': l,
            'token': m,
            'pnOffset': h,
            'length': c[kS(0x936)](Number, n[0x0]),
            'retry': ![]
        };
    }
    [a0db(0x2bb)](a) {
        const kT = a0db, b = {
                'tFRpV': function (f, g) {
                    return f + g;
                },
                'iZEVB': function (f, g) {
                    return f + g;
                },
                'EEJQY': kT(0x797),
                'LmdjR': 'B\x20scid=',
                'RgWTV': 'hex'
            }, c = '5|1|2|3|6|0|4'['split']('|');
        let d = 0x0;
        while (!![]) {
            switch (c[d++]) {
            case '0':
                this[kT(0x908)][a0c1][kT(0x8f4)]();
                continue;
            case '1':
                this[kT(0x64a)] = Buffer[kT(0x888)](a[kT(0xc7f)]);
                continue;
            case '2':
                this[kT(0x2ba)] = Buffer['from'](a[kT(0x159)]);
                continue;
            case '3':
                this[kT(0x88f)][a0c1] = 0x0;
                continue;
            case '4':
                this[kT(0xd91)] = 0x0;
                continue;
            case '5':
                this[kT(0xde8)]['debug'](b[kT(0xc07)](b[kT(0x935)](b['tFRpV'](b[kT(0xdfe)], a[kT(0xc7f)][kT(0xe0a)]), b['LmdjR']), a[kT(0x159)][kT(0x5de)](b['RgWTV'])));
                continue;
            case '6':
                this[kT(0x589)][a0c1] = [];
                continue;
            }
            break;
        }
    }
    ['_epochForType'](a) {
        const kU = a0db, b = {
                'KUane': function (c, d) {
                    return c === d;
                },
                'EeUvS': function (c, d) {
                    return c === d;
                }
            };
        if (b[kU(0x710)](a, 0x0) || b['EeUvS'](a, 0x1))
            return a0c1;
        return a0c2;
    }
    ['_handleLong'](a, b) {
        const kV = a0db, c = {
                'UIepn': function (m, n, o, p, q) {
                    return m(n, o, p, q);
                },
                'zsLbR': function (m, n) {
                    return m === n;
                },
                'cLDDT': function (m, n) {
                    return m + n;
                },
                'VhZsh': function (m, n) {
                    return m & n;
                },
                'SdpBa': function (m, n, o, p) {
                    return m(n, o, p);
                },
                'cuEnR': function (m, n) {
                    return m * n;
                },
                'rUYyv': function (m, n) {
                    return m + n;
                },
                'XVdai': function (m, n) {
                    return m + n;
                },
                'oqkiD': kV(0x9e1),
                'uXUuD': function (m, n) {
                    return m === n;
                },
                'dQVPy': kV(0xa8a),
                'uefPj': kV(0x218),
                'zHBBK': function (m, n) {
                    return m + n;
                },
                'LkIgw': kV(0xfa3),
                'bWhTj': kV(0x68d)
            }, d = this[kV(0x1dc)](b['type']), f = this[kV(0x11b)][d];
        if (f === null) {
            this['stats']['dropped'] += 0x1;
            return;
        }
        if (b[kV(0xe0a)] < a0bY) {
            this['stats']['dropped'] += 0x1;
            return;
        }
        const g = c[kV(0xaf1)](a0cn, f[kV(0xf95)], a, b['pnOffset'], !![]);
        if (c[kV(0x73f)](g, null)) {
            this[kV(0x436)][kV(0xc94)] += 0x1;
            return;
        }
        const [h, i] = g, j = c[kV(0x593)](c[kV(0xeae)](h[0x0], 0x3), 0x1), k = c[kV(0x103f)](a0co, Math[kV(0x430)](this[kV(0x483)][d], 0x0), c['cuEnR'](j, 0x8), i);
        let l;
        try {
            l = f[kV(0xf95)][kV(0x68a)](k, h, a[kV(0xaa8)](c['cLDDT'](b[kV(0x5e9)], j)));
        } catch (m) {
            this[kV(0x436)][kV(0xc94)] += 0x1, this[kV(0xde8)][kV(0xa19)](c[kV(0xec6)](c[kV(0x593)](c[kV(0xec6)](c[kV(0xd52)](kV(0x52c), a[kV(0xe0a)]), 'B\x20'), a0c4[d]), c[kV(0x20a)]));
            return;
        }
        c[kV(0x73f)](d, a0c1) && c['uXUuD'](b['dcid']['length'], this[kV(0x5f9)][kV(0xe0a)]) && b[kV(0xeaf)][kV(0x624)](this[kV(0x5f9)]) && (!this['handshakeComplete'] && b['scid'][kV(0xe0a)] && !this[kV(0x2ba)][kV(0x624)](b[kV(0x159)]) && (this[kV(0x2ba)] = Buffer[kV(0x888)](b[kV(0x159)]), this['log']['debug'](c[kV(0x802)] + this[kV(0x2ba)]['toString'](c[kV(0x526)])))), this[kV(0x661)](d, k), this[kV(0xde8)][kV(0xa19)](c[kV(0xec6)](c[kV(0xd52)](c[kV(0x593)](c[kV(0x59b)](c[kV(0x593)](kV(0x52c), a['length']), 'B\x20'), a0c4[d]), c[kV(0xb40)]), k)), c[kV(0x282)](d, a0c2) && this['_discardEpoch'](a0c1, c[kV(0x827)]), this['_handleFrames'](l, d);
    }
    [a0db(0x27c)](a) {
        const kW = a0db, b = {
                'kgOae': function (i, j) {
                    return i === j;
                },
                'nGdvl': function (i, j) {
                    return i + j;
                },
                'IqDJy': kW(0xc3a),
                'QiSNP': function (i, j) {
                    return i === j;
                },
                'LDgeE': function (i, j) {
                    return i + j;
                },
                'xxuyu': function (i, j) {
                    return i < j;
                },
                'aXrys': function (i, j) {
                    return i(j);
                },
                'OLiUU': function (i, j) {
                    return i + j;
                },
                'fdHLa': function (i, j) {
                    return i & j;
                },
                'BnZLf': function (i, j, k, l) {
                    return i(j, k, l);
                },
                'Jebbq': function (i, j) {
                    return i + j;
                },
                'vYoHB': function (i, j) {
                    return i > j;
                },
                'KJvJE': function (i, j, k) {
                    return i(j, k);
                },
                'sYUCd': function (i, j) {
                    return i - j;
                },
                'pxDrA': function (i, j) {
                    return i + j;
                },
                'GtxOe': function (i, j) {
                    return i + j;
                },
                'SHnjY': kW(0x52c),
                'QeEhl': kW(0x72b)
            }, c = this[kW(0x11b)][a0c3];
        if (b[kW(0x239)](c, null)) {
            this[kW(0x436)][kW(0xc94)] += 0x1, this[kW(0xde8)][kW(0xa19)](b['nGdvl'](b[kW(0x890)](kW(0x52c), a[kW(0xe0a)]), b[kW(0x7cb)]));
            return;
        }
        b[kW(0x31b)](this[kW(0xf6f)][kW(0xe0a)], 0x0) && this[kW(0xf6f)][kW(0xe1c)]({
            'keys': c['recv'],
            'phase': 0x0
        });
        const d = b[kW(0x7d9)](0x1, this[kW(0x5f9)]['length']), f = [];
        for (const i of [c[kW(0xf95)]][kW(0xba3)](this[kW(0xf6f)][kW(0x1031)](j => j[kW(0x11b)]))) {
            b[kW(0xa24)](f[kW(0x1048)](i), 0x0) && f[kW(0xe1c)](i);
        }
        const g = this['appRecvGens'][0x0], h = this[kW(0xf6f)][kW(0xba3)]([{
                    'keys': b[kW(0x774)](a0cg, g['keys']),
                    'phase': 0x1 - g[kW(0xc24)],
                    'next': !![]
                }]);
        for (const j of h) {
            for (const k of j[kW(0x939)] ? f[kW(0xba3)]([j['keys']]) : f) {
                const l = a0cn(k, a, d, ![]);
                if (l === null)
                    continue;
                const [m, n] = l, o = b['OLiUU'](b['fdHLa'](m[0x0], 0x3), 0x1), p = b[kW(0x8a1)](a0co, Math[kW(0x430)](this[kW(0x483)][a0c3], 0x0), o * 0x8, n);
                let q;
                try {
                    q = j[kW(0x11b)][kW(0x68a)](p, m, a[kW(0xaa8)](b[kW(0xd67)](d, o)));
                } catch (r) {
                    continue;
                }
                j[kW(0x939)] && (this['appRecvGens'][kW(0x926)]({
                    'keys': j[kW(0x11b)],
                    'phase': j[kW(0xc24)]
                }), b[kW(0xa43)](this['appRecvGens'][kW(0xe0a)], 0x2) && this[kW(0xf6f)][kW(0xc1c)](), this[kW(0x7af)] = j[kW(0xc24)], this[kW(0xf8e)][j[kW(0xc24)]] = b['KJvJE'](a0cg, this['appSendKeys'][b[kW(0xfd2)](0x1, j[kW(0xc24)])], !![]), this[kW(0xde8)][kW(0xa19)](b[kW(0x27b)]('quic\x20key\x20phase\x20' + j['phase'], kW(0x4db))));
                this['_recordReceived'](a0c3, p), this[kW(0xde8)]['debug'](b[kW(0x4f9)](b['SHnjY'] + a['length'], b[kW(0xe66)]) + p), this['_handleFrames'](q, a0c3);
                return;
            }
        }
        this[kW(0x436)][kW(0xc94)] += 0x1, this[kW(0xde8)][kW(0xa19)](b[kW(0x4f9)](b[kW(0x33b)] + a[kW(0xe0a)], kW(0xf82)));
    }
    [a0db(0x661)](a, b) {
        const kX = a0db, c = {
                'vgpZF': function (d, f, g) {
                    return d(f, g);
                }
            };
        this[kX(0xbae)][a] = c[kX(0x6c6)](a0cj, this[kX(0xbae)][a], [{
                'start': b,
                'length': 0x1
            }]), b > this['largestRecv'][a] && (this[kX(0x483)][a] = b), this['ackPending'][a] = !![];
    }
    [a0db(0x181)](a, b) {
        const kY = a0db, c = {
                'xFiWv': function (m, n) {
                    return m - n;
                },
                'QRmXE': function (m, n) {
                    return m >= n;
                },
                'cFAkZ': function (m, n) {
                    return m + n;
                },
                'UPfpA': function (m, n) {
                    return m === n;
                },
                'bJZCS': function (m, n) {
                    return m - n;
                },
                'OvNxQ': function (m, n) {
                    return m - n;
                },
                'LkKOp': function (m, n) {
                    return m !== n;
                },
                'IpJcC': function (m, n) {
                    return m > n;
                },
                'NbODG': function (m, n) {
                    return m === n;
                },
                'aaULc': function (m, n) {
                    return m < n;
                }
            }, d = Date[kY(0xec9)](), f = this[kY(0x589)][a];
        let g = -0x1;
        for (const m of b) {
            g = Math[kY(0x430)](g, c['xFiWv'](m[kY(0xf5e)] + m[kY(0xe0a)], 0x1));
        }
        const h = [];
        let i = 0x0, j = null;
        for (const n of f) {
            let o = ![];
            for (const p of b) {
                if (c[kY(0x177)](n['pn'], p[kY(0xf5e)]) && n['pn'] < c['cFAkZ'](p[kY(0xf5e)], p['length'])) {
                    o = !![];
                    break;
                }
            }
            if (!o) {
                h['push'](n);
                continue;
            }
            i += n[kY(0xdb0)];
            c['UPfpA'](n['pn'], g) && n[kY(0x6f3)] !== !![] && (j = c[kY(0xb99)](c['bJZCS'](d, n['time']), Math[kY(0x8f3)](b['ackDelay'] || 0x0, this[kY(0x1b7)])));
            n[kY(0x4f1)] && this[kY(0x908)][a][kY(0x350)](n[kY(0x4f1)][kY(0xf5e)], n[kY(0x4f1)][kY(0xe0a)], ![]);
            for (const q of n[kY(0x67e)]) {
                q['stream'][kY(0x858)][kY(0x350)](q['start'], q[kY(0xe0a)], q['fin']);
            }
        }
        const k = [], l = [];
        for (const r of h) {
            c['QRmXE'](c[kY(0xd39)](g, r['pn']), this[kY(0xa4d)]) ? l[kY(0xe1c)](r) : k[kY(0xe1c)](r);
        }
        this[kY(0x589)][a] = k;
        i && (c['LkKOp'](j, null) && c[kY(0x419)](j, 0x0) && this[kY(0x9aa)](j), this[kY(0xc7d)](), this[kY(0x1f6)](i));
        for (const s of l) {
            this[kY(0x106)](a, s);
        }
        l['length'] && this[kY(0xcfd)](a), c[kY(0x543)](a, a0c3) && c[kY(0x9dc)](k[kY(0xe0a)], f['length']) && this['_confirmHandshake']();
    }
    [a0db(0x1f6)](a) {
        const kZ = a0db, b = {
                'PVxxG': function (c, d) {
                    return c / d;
                },
                'yAAEG': function (c, d) {
                    return c * d;
                }
            };
        this[kZ(0x8ae)] < this['slowStartThreshold'] ? this[kZ(0x8ae)] += a : this[kZ(0x8ae)] += Math[kZ(0x430)](0x1, Math[kZ(0xe53)](b[kZ(0x8c4)](b[kZ(0xefd)](this[kZ(0xf9a)], a), this['congestionWindow']))), this[kZ(0x8ae)] = Math[kZ(0x8f3)](this[kZ(0x8ae)], this[kZ(0x244)]);
    }
    [a0db(0x68b)](a, b) {
        const l0 = a0db, c = {
                'tTvTk': function (f, g) {
                    return f > g;
                },
                'CXXOw': function (f, g) {
                    return f === g;
                },
                'ejbiG': function (f, g) {
                    return f === g;
                },
                'xUhSW': function (f, g) {
                    return f === g;
                },
                'GNdjt': function (f, g) {
                    return f === g;
                },
                'kSrXr': function (f, g) {
                    return f === g;
                },
                'uXBhp': function (f, g) {
                    return f === g;
                },
                'tALZC': function (f, g) {
                    return f === g;
                },
                'fsqpE': function (f, g) {
                    return f & g;
                },
                'kwtvo': function (f, g) {
                    return f & g;
                },
                'VPbqm': function (f, g) {
                    return f(g);
                },
                'bHsIk': function (f, g) {
                    return f(g);
                },
                'lEzZv': function (f, g) {
                    return f < g;
                },
                'lsQjr': function (f, g) {
                    return f === g;
                },
                'VkxTr': function (f, g) {
                    return f !== g;
                },
                'WsYVo': function (f, g) {
                    return f === g;
                },
                'FYAoB': function (f, g) {
                    return f < g;
                },
                'XLrSx': function (f, g) {
                    return f + g;
                },
                'bcIUY': function (f, g) {
                    return f === g;
                },
                'jLjHc': function (f, g) {
                    return f === g;
                },
                'cyYRL': function (f, g) {
                    return f === g;
                },
                'UmBLj': function (f, g) {
                    return f === g;
                },
                'rKDne': function (f, g) {
                    return f + g;
                },
                'WHdoa': function (f, g) {
                    return f + g;
                },
                'eHBZa': l0(0x243),
                'EAYyt': function (f, g) {
                    return f < g;
                },
                'eIqTH': l0(0xfb5)
            }, d = new a0cb(a);
        while (c[l0(0x2d5)](d[l0(0x2fc)], 0x0)) {
            const f = d[l0(0xc08)]();
            if (c[l0(0x75f)](f, a0c5[l0(0x600)]))
                continue;
            if (c[l0(0x337)](f, a0c5[l0(0xd2c)]))
                continue;
            if (c[l0(0x5b8)](f, a0c5[l0(0x350)]) || c['GNdjt'](f, a0c5['ackEcn'])) {
                const g = a0cq(d);
                c[l0(0x1db)](f, a0c5[l0(0x988)]) && (d[l0(0xa23)](), d[l0(0xa23)](), d['varint']());
                this['_applyAck'](b, g);
                continue;
            }
            if (c['uXBhp'](f, a0c5[l0(0x4f1)])) {
                const h = d[l0(0xdc1)](), i = d['number']();
                if (d[l0(0x2fc)] < i)
                    return;
                const j = d[l0(0xdb0)](i), k = this[l0(0x8e1)][b]['accept'](h, j);
                k[l0(0xe0a)] && this[l0(0x357)](b, k);
                continue;
            }
            if (c['tALZC'](c[l0(0xf43)](f, 0xf8), a0c5['stream'])) {
                const l = c[l0(0x4c5)](f, 0x7), m = c['VPbqm'](Number, d[l0(0xa23)]()), n = c[l0(0x99f)](Boolean, c['kwtvo'](l, 0x2)), o = c['bHsIk'](Boolean, l & 0x4), p = c[l0(0x99f)](Boolean, l & 0x1);
                let q = 0x0;
                o && (q = d[l0(0xdc1)]());
                let r = d[l0(0x2fc)];
                n && (r = d['number']());
                if (c['lEzZv'](d[l0(0x2fc)], r))
                    return;
                this['_deliverStream'](m, q, d['bytes'](r), p);
                continue;
            }
            if (c[l0(0x41c)](f, a0c5[l0(0x86d)])) {
                this[l0(0x448)] = Math[l0(0x430)](this[l0(0x448)], d[l0(0xdc1)]());
                continue;
            }
            if (c['lsQjr'](f, a0c5[l0(0xdbf)])) {
                const s = d[l0(0xdc1)](), t = this[l0(0x67e)][l0(0xbde)](s);
                c[l0(0xd6b)](t, undefined) ? t[l0(0x550)] = Math['max'](t[l0(0x550)] || 0x0, d[l0(0xdc1)]()) : d[l0(0xa23)]();
                continue;
            }
            if (f === a0c5['maxStreamsBidi'] || c[l0(0xf31)](f, a0c5[l0(0xe61)])) {
                d[l0(0xa23)]();
                continue;
            }
            if (c[l0(0x1db)](f, a0c5[l0(0x1022)])) {
                d[l0(0xa23)](), d[l0(0xa23)]();
                const u = d[l0(0xc08)]();
                if (c[l0(0x380)](d['remaining'], c['XLrSx'](u, 0x10)))
                    return;
                d[l0(0xdb0)](u), d[l0(0xdb0)](0x10);
                continue;
            }
            if (c[l0(0x93a)](f, a0c5[l0(0x6ee)])) {
                d[l0(0xa23)]();
                continue;
            }
            if (c[l0(0xa1c)](f, a0c5[l0(0x9cb)])) {
                if (c['lEzZv'](d[l0(0x2fc)], 0x8))
                    return;
                const v = d[l0(0xdb0)](0x8), w = new a0ca();
                w[l0(0xc08)](a0c5[l0(0xafa)])[l0(0xdb0)](v), this['_queueOneOffFrame'](w[l0(0x248)](), b);
                continue;
            }
            if (c['jLjHc'](f, a0c5['pathResponse']))
                continue;
            if (c[l0(0x668)](f, a0c5[l0(0x1a1)])) {
                this[l0(0xa71)]();
                continue;
            }
            if (c[l0(0x3bf)](f, a0c5['resetStream'])) {
                const x = d[l0(0xdc1)]();
                d[l0(0xa23)](), d['varint']();
                const y = this['streams'][l0(0xbde)](x);
                c['VkxTr'](y, undefined) && (y['reset'] = !![], this[l0(0x3ec)](y));
                continue;
            }
            if (f === a0c5[l0(0xaac)]) {
                d[l0(0xa23)](), d[l0(0xa23)]();
                continue;
            }
            if (c[l0(0x5b8)](f, a0c5[l0(0x1a8)])) {
                const z = d['number']();
                this[l0(0x64a)] = Buffer[l0(0x888)](d[l0(0xdb0)](z));
                continue;
            }
            if (c[l0(0xffd)](f, a0c5['transportClose']) || f === a0c5[l0(0x58e)]) {
                const A = d['number']();
                let B = 0x0;
                c[l0(0xffd)](f, a0c5[l0(0xd0f)]) && (B = d[l0(0xdc1)]());
                const C = d[l0(0x2fc)] ? d['bytes'](d['remaining'])[l0(0x5de)](l0(0x3fc)) : '';
                this[l0(0x3ff)](c[l0(0xc98)](c[l0(0xe89)](c[l0(0xa03)](c[l0(0xa1a)], A), l0(0xe88)), C));
                return;
            }
            if (f === a0c5[l0(0xe23)] || c['bcIUY'](f, a0c5[l0(0x100d)])) {
                let D = d[l0(0x2fc)];
                c[l0(0x3bf)](f, a0c5[l0(0x100d)]) && (D = d['number']());
                if (c[l0(0xec4)](d[l0(0x2fc)], D))
                    return;
                d['bytes'](D);
                continue;
            }
            this[l0(0x3ff)](c[l0(0x506)] + f[l0(0x5de)](0x10));
            return;
        }
    }
    [a0db(0xed5)](a, b) {
        const l1 = a0db;
        this[l1(0xeb3)][b] = !![], this[l1(0x98d)] = this[l1(0x98d)] || [], this[l1(0x98d)][l1(0xe1c)]({
            'epoch': b,
            'frame': a
        });
    }
    ['_deliverStream'](a, b, c, d) {
        const l2 = a0db, f = {
                'vKUap': function (i, j) {
                    return i === j;
                },
                'IhBaL': function (i, j) {
                    return i === j;
                },
                'GgNVj': l2(0x56e),
                'VuTZJ': l2(0x53d),
                'YfXZX': l2(0xdea),
                'PadPJ': function (i, j) {
                    return i < j;
                },
                'piYFO': function (i, j) {
                    return i - j;
                },
                'iGjEx': function (i, j) {
                    return i / j;
                },
                'lRDSC': function (i, j) {
                    return i + j;
                },
                'wEEUk': function (i, j) {
                    return i / j;
                },
                'PZbEi': function (i, j) {
                    return i + j;
                },
                'dqKAl': function (i, j) {
                    return i === j;
                }
            };
        let g = this[l2(0x67e)]['get'](a);
        f['vKUap'](g, undefined) && (g = new a0cx(this, a, f['IhBaL'](a & 0x1, 0x1) ? f[l2(0xe68)] : f[l2(0x319)]), this[l2(0x67e)][l2(0x7fb)](a, g), this[l2(0xd8a)](g));
        const h = g[l2(0xf75)]['accept'](b, c);
        if (h[l2(0xe0a)]) {
            const i = f[l2(0x12c)][l2(0xf4b)]('|');
            let j = 0x0;
            while (!![]) {
                switch (i[j++]) {
                case '0':
                    g[l2(0xf95)] = Buffer[l2(0xba3)]([
                        g[l2(0xf95)],
                        h
                    ]);
                    continue;
                case '1':
                    this[l2(0xbbf)] += h[l2(0xe0a)];
                    continue;
                case '2':
                    f[l2(0xa6a)](f[l2(0xeaa)](this[l2(0xe78)], this[l2(0xbbf)]), f[l2(0x22f)](this[l2(0xaaa)], 0x2)) && (this[l2(0xe78)] = f[l2(0x992)](this[l2(0xbbf)], this[l2(0xaaa)]), this[l2(0x963)] = !![]);
                    continue;
                case '3':
                    this[l2(0x897)]();
                    continue;
                case '4':
                    this[l2(0x1003)](g, h);
                    continue;
                case '5':
                    f[l2(0xa6a)](f[l2(0xeaa)](g['localLimit'], g[l2(0xf95)]['length']), f[l2(0xb7f)](this[l2(0xaaa)], 0x2)) && (g[l2(0xae1)] = f[l2(0xdb4)](g[l2(0xf95)][l2(0xe0a)], this['receiveWindow']), this[l2(0xd6e)]['indexOf'](g) < 0x0 && this['creditReady'][l2(0xe1c)](g));
                    continue;
                }
                break;
            }
        }
        d && !g[l2(0xd50)] && f[l2(0x89d)](g['receiver'][l2(0xf11)], g[l2(0xf95)][l2(0xe0a)]) && (g[l2(0xd50)] = !![], this[l2(0x3ec)](g));
    }
    [a0db(0x897)]() {
        const l3 = a0db;
        !this[l3(0x167)] && this['_tick']();
    }
    [a0db(0x357)](a, b) {
        const l4 = a0db, c = {
                'fzJct': function (d, f) {
                    return d === f;
                },
                'aDbtF': function (d, f) {
                    return d + f;
                },
                'eApik': l4(0xac1),
                'STTFG': function (d, f) {
                    return d + f;
                },
                'TZIMG': 'quic\x20server\x20hello\x20received,\x20handshake\x20keys\x20installed'
            };
        if (a === a0c3)
            return;
        if (c[l4(0x3d4)](a, a0c1) && c[l4(0x3d4)](this['tls'][l4(0x60f)], l4(0x579))) {
            this[l4(0x5dc)] = Buffer['concat']([
                this[l4(0x5dc)],
                b
            ]);
            let d;
            try {
                d = this[l4(0xd7b)][l4(0xd25)](this[l4(0x5dc)]);
            } catch (g) {
                this[l4(0x3ff)](c[l4(0xec0)](c[l4(0x221)], g[l4(0xbcf)]));
                return;
            }
            if (c['fzJct'](d, null))
                return;
            this[l4(0x5dc)] = Buffer['alloc'](0x0);
            let f;
            try {
                f = this[l4(0xd7b)][l4(0xb6a)](Buffer['from'](d));
            } catch (h) {
                this['_fail'](c['STTFG'](c[l4(0x221)], h['message']));
                return;
            }
            this['keys'][a0c2] = f, this[l4(0xde8)][l4(0xa19)](c['TZIMG']);
            return;
        }
        this[l4(0xa36)] = Buffer[l4(0xba3)]([
            this[l4(0xa36)],
            b
        ]), this[l4(0xf5a)]();
    }
    ['_pumpHandshakeMessages']() {
        const l5 = a0db, a = {
                'YAaMs': function (b, c) {
                    return b >= c;
                },
                'YOICQ': function (b, c) {
                    return b + c;
                },
                'gANcC': function (b, c) {
                    return b + c;
                },
                'ilgDz': 'handshake\x20message:\x20',
                'HePCq': function (b, c) {
                    return b === c;
                },
                'hBFlj': function (b, c) {
                    return b + c;
                },
                'jmBAR': '\x20stream=',
                'DMhJG': l5(0x517),
                'LkNHi': function (b, c) {
                    return b === c;
                },
                'wSsfH': function (b, c) {
                    return b(c);
                },
                'xZrRa': l5(0x395),
                'RvHvK': function (b, c) {
                    return b !== c;
                }
            };
        while (a[l5(0x164)](this[l5(0xa36)]['length'], 0x4)) {
            const b = a[l5(0x80f)](0x4, this['handshakeBytes'][l5(0x61d)](0x1, 0x3));
            if (this[l5(0xa36)][l5(0xe0a)] < b)
                return;
            const c = Buffer['from'](this['handshakeBytes']['subarray'](0x0, b));
            this['handshakeBytes'] = this[l5(0xa36)]['subarray'](b);
            let d;
            try {
                d = this[l5(0xd7b)][l5(0x39c)](c);
            } catch (f) {
                this[l5(0x3ff)](a['gANcC'](a[l5(0x906)], f['message']));
                return;
            }
            if (this[l5(0xd7b)]['remoteParameters'] && a[l5(0x77c)](this[l5(0xd47)], null)) {
                const g = l5(0xc80)['split']('|');
                let h = 0x0;
                while (!![]) {
                    switch (g[h++]) {
                    case '0':
                        this['log'][l5(0xa19)](a[l5(0xb85)](a['gANcC'](a[l5(0x101c)](l5(0x4e7), this[l5(0x448)]) + a['jmBAR'], this['peerStreamRemote']) + a[l5(0x635)], this['tls'][l5(0xd47)][a0c6[l5(0xd5b)]] || 0x0));
                        continue;
                    case '1':
                        this['peerMaxAckDelay'] = Math[l5(0x8f3)](a['LkNHi'](this[l5(0xd7b)][l5(0xd47)][a0c6[l5(0x743)]], undefined) ? 0x19 : this[l5(0xd7b)]['remoteParameters'][a0c6[l5(0x743)]], 0x64);
                        continue;
                    case '2':
                        this[l5(0x448)] = this['tls'][l5(0xd47)][a0c6[l5(0x404)]] || 0x0;
                        continue;
                    case '3':
                        this[l5(0xd47)] = this[l5(0xd7b)][l5(0xd47)];
                        continue;
                    case '4':
                        this['peerStreamLocal'] = this[l5(0xd7b)]['remoteParameters'][a0c6[l5(0x80e)]] || 0x0;
                        continue;
                    case '5':
                        this[l5(0x7f4)] = this[l5(0xd7b)][l5(0xd47)][a0c6['initialMaxStreamDataBidiRemote']] || 0x0;
                        continue;
                    }
                    break;
                }
            }
            if (d !== null) {
                if (this['verifyCertificate']) {
                    const i = a[l5(0xc84)](a0cw, this['tls'][l5(0xbd6)]);
                    if (i) {
                        this['_fail'](a[l5(0x101c)](a[l5(0xf42)], i));
                        return;
                    }
                }
                this[l5(0x11b)][a0c3] = {
                    'send': d[l5(0x858)],
                    'recv': d[l5(0xf95)]
                }, this[l5(0xf6f)] = [{
                        'keys': d[l5(0xf95)],
                        'phase': 0x0
                    }], this[l5(0xf8e)][0x0] = d['send'], this[l5(0x908)][a0c2][l5(0xd2a)](d[l5(0x45e)], ![]), this[l5(0xe03)] = !![];
                !d[l5(0x669)] && this['log'][l5(0xe91)](l5(0x38a));
                this[l5(0xde8)][l5(0xa19)]('quic\x20handshake\x20complete\x20alpn=' + (this[l5(0xd7b)][l5(0x957)] || '?'));
                if (a[l5(0x4d1)](this[l5(0x940)], null)) {
                    const j = this['settle'];
                    this[l5(0x940)] = null, j[l5(0x534)](this);
                }
                this['onReady']();
                return;
            }
        }
    }
    [a0db(0xc18)](a) {
        const l6 = a0db, b = {
                'SMUmO': '4|2|0|3|1',
                'YHxaw': function (f, g) {
                    return f || g;
                },
                'pVyLm': l6(0xc18)
            }, c = b[l6(0x1c1)][l6(0xf4b)]('|');
        let d = 0x0;
        while (!![]) {
            switch (c[d++]) {
            case '0':
                this[l6(0x8bb)] = b['YHxaw'](a, b[l6(0x1033)]);
                continue;
            case '1':
                setTimeout(() => this[l6(0x13c)](null), 0xc8);
                continue;
            case '2':
                this[l6(0x179)] = !![];
                continue;
            case '3':
                this[l6(0x564)]();
                continue;
            case '4':
                if (this[l6(0x167)])
                    return;
                continue;
            }
            break;
        }
    }
    [a0db(0x3ff)](a) {
        const l7 = a0db, b = {
                'cHeSL': function (c, d) {
                    return c + d;
                },
                'TaYXv': l7(0x795)
            };
        if (this[l7(0x167)])
            return;
        this[l7(0xde8)][l7(0xa19)](b[l7(0x5e6)](b[l7(0x5b6)], a)), this['_finish'](new Error(a));
    }
    [a0db(0x13c)](a) {
        const l8 = a0db, b = {
                'MnKIW': l8(0x167),
                'uIrqk': function (c, d) {
                    return c(d);
                },
                'gbppY': function (c, d) {
                    return c !== d;
                },
                'LrfaL': l8(0x34c)
            };
        if (this[l8(0x167)])
            return;
        this['closed'] = a ? a[l8(0xbcf)] : b[l8(0x4b2)];
        this[l8(0x425)] !== null && (b[l8(0x18e)](clearInterval, this[l8(0x425)]), this[l8(0x425)] = null);
        if (b['gbppY'](this[l8(0xd30)], null)) {
            try {
                this[l8(0xd30)][l8(0xc18)]();
            } catch (c) {
            }
            this[l8(0xd30)] = null;
        }
        if (!this[l8(0xe03)] && this[l8(0x940)] !== null) {
            const d = this[l8(0x940)];
            this[l8(0x940)] = null, d[l8(0x469)](a || new Error(b[l8(0xe44)]));
        } else
            this[l8(0xfe4)](a);
    }
}
function a0cz(a, b) {
    const l9 = a0db, c = [];
    for (const [d, f] of a) {
        d[l9(0xe27)]() === b && c[l9(0xe1c)](f);
    }
    return c;
}
function a0cA(a) {
    const la = a0db, b = {
            'tZLeN': function (i, j) {
                return i >= j;
            },
            'fuKdC': function (i, j) {
                return i !== j;
            },
            'ehjKL': function (i, j) {
                return i + j;
            },
            'NcRcW': function (i, j) {
                return i + j;
            },
            'Hdlff': 'header\x20Key:\x20',
            'FjzmA': la(0xa4f),
            'bRtaC': function (i, j) {
                return i + j;
            },
            'JZaHl': function (i, j) {
                return i(j);
            },
            'zskhx': function (i, j, k) {
                return i(j, k);
            },
            'TYEyP': function (i, j, k) {
                return i(j, k);
            },
            'RoUrg': la(0x4e4),
            'dSQSN': 'chunked',
            'eYcAn': la(0x369),
            'iLQEK': function (i, j) {
                return i > j;
            }
        }, c = new Map(), d = [];
    for (const [i, j] of a['metadata']) {
        if (b[la(0x7ec)](i['indexOf'](a0bR), 0x0)) {
            const k = i[la(0xf4b)](':');
            if (b[la(0x602)](k[la(0xe0a)], 0x2))
                throw new Error(b[la(0xbf2)](b[la(0x99e)](b[la(0x89f)], i), b[la(0xdce)]));
            d[la(0xe1c)]([
                k[0x1],
                j
            ]);
        } else
            c[la(0x7fb)](i, j);
    }
    let f = a[la(0x1002)];
    try {
        const l = new URL(a[la(0x1002)]);
        f = b['bRtaC'](l[la(0x1e9)], l[la(0xac8)]);
    } catch (m) {
        f = a[la(0x1002)];
    }
    const g = b['JZaHl'](Number, b[la(0xf69)](a0cz, d, 'content-length')[0x0]), h = b['TYEyP'](a0cz, d, b['RoUrg'])['join'](',')[la(0xe27)]()[la(0x9b5)](b[la(0x4be)]);
    return {
        'type': a[la(0xd14)],
        'method': c[la(0xbde)](a0bO) || b[la(0x995)],
        'host': c[la(0xbde)](a0bP) || '',
        'path': f['startsWith']('/') ? f : '/' + f,
        'headers': d,
        'contentLength': Number[la(0x299)](g) && b['iLQEK'](g, 0x0) ? g : null,
        'bodyless': !h && !(Number[la(0x299)](g) && b[la(0x83a)](g, 0x0))
    };
}
function a0cB(a) {
    const lb = a0db, b = {
            'Thdan': function (d, f) {
                return d >= f;
            }
        }, c = a['request'];
    if (c[lb(0x3b5)])
        return !![];
    if (a[lb(0xd50)])
        return !![];
    return c[lb(0x3a8)] !== null && b[lb(0x7b2)](a[lb(0x1cd)][lb(0xe0a)], c[lb(0x3a8)]);
}
class a0cC {
    constructor(a, b, c, d, f) {
        const lc = a0db, g = lc(0x3b8)[lc(0xf4b)]('|');
        let h = 0x0;
        while (!![]) {
            switch (g[h++]) {
            case '0':
                this[lc(0x783)] = a;
                continue;
            case '1':
                this[lc(0xe15)] = c;
                continue;
            case '2':
                this[lc(0x96c)] = d;
                continue;
            case '3':
                this[lc(0x7f2)] = ![];
                continue;
            case '4':
                this[lc(0x632)] = [];
                continue;
            case '5':
                this[lc(0xb59)] = null;
                continue;
            case '6':
                this['waiters'] = [];
                continue;
            case '7':
                this[lc(0x60f)] = b;
                continue;
            case '8':
                this[lc(0xde8)] = f;
                continue;
            }
            break;
        }
    }
    ['feed'](a) {
        const ld = a0db, b = {
                'IdnRp': function (c, d) {
                    return c === d;
                }
            };
        if (b[ld(0xa06)](a, null))
            this[ld(0x632)][ld(0xe1c)](null);
        else
            a['length'] && this[ld(0x632)][ld(0xe1c)](a);
        this[ld(0x897)]();
    }
    ['stop']() {
        const le = a0db;
        if (this[le(0x7f2)])
            return;
        this[le(0x7f2)] = !![], this[le(0x897)]();
        if (this[le(0xb59)] !== null)
            try {
                this['sock'][le(0x4f2)]();
            } catch (a) {
            }
    }
    ['_wake']() {
        const lf = a0db, a = {
                'cASVE': function (b) {
                    return b();
                }
            };
        for (const b of this[lf(0xee2)]) {
            a[lf(0xed8)](b);
        }
        this[lf(0xee2)] = [];
    }
    async [a0db(0x557)]() {
        const lg = a0db;
        while (!this[lg(0x7f2)]) {
            if (this['queue'][lg(0xe0a)])
                return this[lg(0x632)][lg(0x381)]();
            await new Promise(a => this['waiters'][lg(0xe1c)](a));
        }
        return null;
    }
    async [a0db(0x6ff)]() {
        const lh = a0db, a = {
                'GYGYN': function (b, c) {
                    return b(c);
                },
                'ObFvR': function (b, c) {
                    return b !== c;
                },
                'zdjqL': function (b, c) {
                    return b + c;
                },
                'UxFnK': lh(0x6f4),
                'gaTgx': function (b, c) {
                    return b(c);
                },
                'HVeVX': function (b, c) {
                    return b === c;
                },
                'Ukvvj': lh(0x639),
                'ZAhjs': lh(0xd18),
                'sCyEe': lh(0xcdf),
                'eYxDw': function (b, c) {
                    return b + c;
                },
                'woqMi': function (b, c) {
                    return b + c;
                },
                'mWWsg': function (b, c) {
                    return b + c;
                },
                'bkRLa': lh(0xb5f),
                'gsdDO': '\x20failed:\x20'
            };
        try {
            this[lh(0xb59)] = await a0bD(this['origin']), this[lh(0x343)]();
            const b = await a[lh(0xf7d)](a0bG, this[lh(0xb59)]);
            if (a[lh(0xd4e)](b[lh(0x66c)], 0x65)) {
                this['session']['writeResponse'](this[lh(0x60f)][lh(0xcae)], a['zdjqL'](a['UxFnK'], b['status']), [[
                        a0bQ,
                        a[lh(0x438)](String, b[lh(0x66c)])
                    ]], !![]);
                try {
                    this[lh(0xb59)][lh(0x4f2)]();
                } catch (d) {
                }
                return;
            }
            const c = [[
                    a0bQ,
                    a[lh(0x438)](String, b['status'])
                ]];
            for (const [f, g] of b[lh(0xa56)]) {
                const h = f[lh(0xe27)]();
                if (a[lh(0x1a0)](h, lh(0x4e4)) || h === a[lh(0x124)])
                    continue;
                if (h['startsWith'](a[lh(0x54e)]) || h['startsWith'](a[lh(0x295)]) || h[lh(0x95c)](lh(0x807)))
                    continue;
                c[lh(0xe1c)]([
                    a['eYxDw'](a['zdjqL'](a0bR, ':'), f),
                    g
                ]);
            }
            this['session'][lh(0xfd9)](this[lh(0x60f)][lh(0xcae)], '', c, ![]), this[lh(0xaa3)]()[lh(0x447)](() => {
            }), await this[lh(0x5ef)](b[lh(0xcf9)]);
        } catch (i) {
            this[lh(0xde8)]['warning'](a[lh(0x333)](a[lh(0x333)](a[lh(0x756)](a[lh(0x3e1)], this[lh(0x60f)][lh(0xcae)]['id']), a['gsdDO']), i)), this[lh(0x783)][lh(0x551)](this[lh(0x60f)], String(i[lh(0xbcf)] || i), 0x1f6);
        } finally {
            this[lh(0xf9c)]();
        }
    }
    async [a0db(0x5ef)](a) {
        const li = a0db;
        a[li(0xe0a)] && this['state'][li(0xcae)][li(0xa93)](a, ![]);
        for await (const b of this[li(0xb59)]) {
            if (this['stopped'])
                break;
            this[li(0x60f)]['stream'][li(0xa93)](b, ![]);
        }
        !this['stopped'] && this[li(0x60f)]['stream']['write'](Buffer[li(0xfc1)](0x0), !![]);
    }
    async [a0db(0xaa3)]() {
        const lj = a0db, a = {
                'ayiom': function (b, c) {
                    return b === c;
                }
            };
        while (!this[lj(0x7f2)]) {
            const b = await this[lj(0x557)]();
            if (a['ayiom'](b, null)) {
                try {
                    this[lj(0xb59)][lj(0x7bb)]();
                } catch (c) {
                }
                return;
            }
            try {
                this[lj(0xb59)][lj(0xa93)](b);
            } catch (d) {
                this[lj(0x7f2)] = !![];
                return;
            }
        }
    }
    [a0db(0x343)]() {
        const lk = a0db, a = {
                'qmKqF': function (i, j) {
                    return i + j;
                },
                'IHQXz': function (i, j) {
                    return i + j;
                },
                'qkFZV': function (i, j) {
                    return i + j;
                },
                'edwbp': lk(0xaf8),
                'hxtRI': function (i, j) {
                    return i === j;
                },
                'NdrRI': 'connection',
                'kwjQG': lk(0x1c8),
                'SDFDl': lk(0x639),
                'yOYkg': 'transfer-encoding',
                'ITBmz': lk(0x4a7),
                'qFVcc': function (i, j) {
                    return i === j;
                },
                'pMaGu': 'origin',
                'gTktM': function (i, j) {
                    return i + j;
                },
                'TXxQo': lk(0xa6c),
                'OlXVj': lk(0xab7),
                'oRCJj': lk(0x16a),
                'zHdMv': lk(0xdba),
                'qHgDm': lk(0xb2b),
                'UVseP': lk(0xf2d),
                'tTvMB': lk(0x490),
                'QRuAS': lk(0x1ad),
                'FDMYm': 'latin1'
            }, b = new URL(this[lk(0x96c)]), c = this[lk(0xe15)][lk(0xe9e)][lk(0x95c)]('/') ? this[lk(0xe15)][lk(0xe9e)] : a[lk(0xca3)]('/', this[lk(0xe15)][lk(0xe9e)]), d = [a['IHQXz'](a[lk(0x5c7)](a[lk(0x8f1)], c), '\x20HTTP/1.1')];
        let f = ![], g = ![], h = ![];
        for (const [i, j] of this[lk(0xe15)][lk(0xa56)]) {
            const k = i[lk(0xe27)]();
            if (a[lk(0x2aa)](k, 'host') || a['hxtRI'](k, a[lk(0x7b3)]) || a[lk(0x2aa)](k, a[lk(0x33d)]) || a[lk(0x2aa)](k, a['SDFDl']) || a[lk(0x2aa)](k, a[lk(0xb29)]))
                continue;
            if (a['hxtRI'](k, lk(0xd82)))
                f = !![];
            else {
                if (a[lk(0x2aa)](k, a[lk(0x186)]))
                    g = !![];
                else
                    a[lk(0x479)](k, a[lk(0xec1)]) && (h = !![]);
            }
            d[lk(0xe1c)](a['qmKqF'](a['qmKqF'](i, ':\x20'), j));
        }
        d[lk(0xe1c)](a[lk(0x312)](a['TXxQo'], b[lk(0x997)])), !h && this[lk(0xe15)][lk(0x997)] && d[lk(0xe1c)](a[lk(0x5c7)](a[lk(0xff9)], this[lk(0xe15)][lk(0x997)])), !f && d[lk(0xe1c)](a[lk(0x64d)] + a0k[lk(0x586)](0x10)[lk(0x5de)](a[lk(0x93e)])), !g && d['push'](a[lk(0x1bd)]), d[lk(0xe1c)](a[lk(0x839)]), d[lk(0xe1c)](a['tTvMB']), this[lk(0xb59)]['write'](Buffer['from'](a['IHQXz'](d[lk(0xbb2)]('\x0d\x0a'), a[lk(0xd87)]), a[lk(0xc2d)]));
    }
}
class a0cD {
    constructor(a, b, c, d, f, g, h) {
        const ll = a0db, i = { 'gWScn': ll(0x7b9) }, j = i[ll(0xa0e)][ll(0xf4b)]('|');
        let k = 0x0;
        while (!![]) {
            switch (j[k++]) {
            case '0':
                this[ll(0x96c)] = b;
                continue;
            case '1':
                this['tunnelSecret'] = d;
                continue;
            case '2':
                this[ll(0xde8)] = h;
                continue;
            case '3':
                this['done'] = new Promise((l, m) => {
                    const lm = ll;
                    this[lm(0x940)] = {
                        'resolve': l,
                        'reject': m
                    };
                });
                continue;
            case '4':
                this['conn'][ll(0x1003)] = (l, m) => this[ll(0x598)](l, m);
                continue;
            case '5':
                this[ll(0x940)] = null;
                continue;
            case '6':
                this[ll(0x1063)][ll(0x3ec)] = l => this[ll(0xd96)](l);
                continue;
            case '7':
                this[ll(0xb22)] = new Map();
                continue;
            case '8':
                this['conn'] = a;
                continue;
            case '9':
                this[ll(0x7f2)] = ![];
                continue;
            case '10':
                this[ll(0x1063)][ll(0xfe4)] = l => this[ll(0xf9c)](l);
                continue;
            case '11':
                this[ll(0x71d)] = new Set();
                continue;
            case '12':
                this['connIndex'] = g;
                continue;
            case '13':
                this['control'] = null;
                continue;
            case '14':
                this['accountTag'] = c;
                continue;
            case '15':
                this['conn']['onStream'] = l => this['acceptStream'](l);
                continue;
            case '16':
                this[ll(0x386)] = f;
                continue;
            }
            break;
        }
    }
    [a0db(0x6ff)]() {
        const ln = a0db, a = this[ln(0x1063)]['openStream']();
        return this[ln(0xc50)] = new a0bC(this[ln(0x1063)], a['id'], this['log'], { 'quic': !![] }), this[ln(0xc50)]['start'](this[ln(0x715)], this[ln(0x852)], this[ln(0x386)], this['connIndex']), this[ln(0xf19)];
    }
    [a0db(0xf9c)](a) {
        const lo = a0db;
        if (this['stopped'])
            return;
        this[lo(0x7f2)] = !![], this[lo(0xb22)][lo(0x9c0)]();
        for (const b of this[lo(0x71d)]) {
            b['stop']();
        }
        this[lo(0x71d)][lo(0x9c0)](), a ? this[lo(0x940)]['reject'](a) : this[lo(0x940)][lo(0x534)]();
    }
    ['acceptStream'](a) {
        const lp = a0db, b = {
                'IDWUP': function (c, d) {
                    return c !== d;
                },
                'XbXWM': function (c, d) {
                    return c & d;
                }
            };
        if (b[lp(0x390)](b[lp(0x1030)](a['id'], 0x3), 0x1))
            return;
        this['requests']['set'](a['id'], {
            'stream': a,
            'buffer': Buffer['alloc'](0x0),
            'body': Buffer['alloc'](0x0),
            'request': null,
            'websocket': ![],
            'relay': null,
            'ended': ![],
            'served': ![],
            'failed': ![]
        });
    }
    ['receiveStream'](a, b) {
        const lq = a0db, c = {
                'iLMYE': function (f, g) {
                    return f === g;
                },
                'xgtDb': function (f, g) {
                    return f === g;
                },
                'SKEgK': function (f, g) {
                    return f !== g;
                }
            };
        if (this[lq(0xc50)] !== null && a['id'] === this[lq(0xc50)][lq(0x251)]) {
            this[lq(0xc50)][lq(0x9ed)](b);
            return;
        }
        const d = this[lq(0xb22)]['get'](a['id']);
        if (c['iLMYE'](d, undefined) || d[lq(0x97a)])
            return;
        if (c[lq(0xf48)](d['request'], null))
            d['buffer'] = Buffer[lq(0xba3)]([
                d[lq(0x39d)],
                b
            ]), this['parseRequest'](d);
        else
            b[lq(0xe0a)] && (d[lq(0x47e)] && c[lq(0x317)](d[lq(0x113)], null) ? d[lq(0x113)][lq(0x9ed)](b) : d[lq(0x1cd)] = Buffer[lq(0xba3)]([
                d[lq(0x1cd)],
                b
            ]));
        this[lq(0x512)](d);
    }
    [a0db(0xd96)](a) {
        const lr = a0db, b = {
                'CUpdV': function (d, f) {
                    return d !== f;
                },
                'NyJIQ': function (d, f) {
                    return d === f;
                },
                'aLWMU': function (d, f) {
                    return d !== f;
                },
                'aOrZF': function (d, f) {
                    return d !== f;
                }
            };
        if (b[lr(0x88e)](this[lr(0xc50)], null) && a['id'] === this[lr(0xc50)][lr(0x251)]) {
            this['control'][lr(0x45e)] = !![];
            return;
        }
        const c = this[lr(0xb22)][lr(0xbde)](a['id']);
        if (b['NyJIQ'](c, undefined))
            return;
        c[lr(0xd50)] = !![];
        if (c[lr(0x47e)] && b[lr(0x54b)](c['relay'], null)) {
            c['relay'][lr(0x9ed)](null);
            return;
        }
        b[lr(0x2fb)](c[lr(0xe15)], null) ? this[lr(0x512)](c) : this[lr(0xb22)][lr(0x836)](a['id']);
    }
    ['parseRequest'](a) {
        const ls = a0db, b = {
                'WzQir': function (h, i) {
                    return h < i;
                },
                'miSes': function (h, i) {
                    return h + i;
                },
                'seAQe': ls(0x1d1),
                'TRiRh': function (h, i) {
                    return h !== i;
                },
                'JNVBc': ls(0x863),
                'AHzQE': function (h, i) {
                    return h + i;
                },
                'pwkNY': ls(0x95f),
                'pDCoA': ls(0xc63),
                'CicEx': function (h, i, j) {
                    return h(i, j);
                },
                'lswIw': function (h, i) {
                    return h(i);
                },
                'xlSDc': function (h, i) {
                    return h + i;
                },
                'Esxzh': ls(0x3a5),
                'pQnoM': function (h, i) {
                    return h(i);
                },
                'eUBek': function (h, i) {
                    return h === i;
                },
                'hUzFg': function (h, i) {
                    return h + i;
                },
                'qAfgN': function (h, i) {
                    return h + i;
                },
                'EbRMm': function (h, i) {
                    return h + i;
                }
            }, c = a['buffer'];
        if (b['WzQir'](c[ls(0xe0a)], a0bL[ls(0xe0a)]))
            return;
        if (!c[ls(0xaa8)](0x0, a0bJ[ls(0xe0a)])[ls(0x624)](a0bJ)) {
            this[ls(0xde8)][ls(0xe91)](b['miSes'](ls(0x95f), a[ls(0xcae)]['id']) + b[ls(0x61e)]), a[ls(0x97a)] = !![];
            return;
        }
        if (b['TRiRh'](c[ls(0xaa8)](0x6, 0x8)[ls(0x5de)](b[ls(0xe5e)]), '01')) {
            this[ls(0xde8)][ls(0xe91)](b[ls(0x6b3)](b[ls(0x56a)](b[ls(0x9f1)] + a[ls(0xcae)]['id'], b['pDCoA']), c['subarray'](0x6, 0x8)[ls(0x5de)](b[ls(0xe5e)]))), a[ls(0x97a)] = !![];
            return;
        }
        const [d, f] = b[ls(0x2fd)](a0bl, c['subarray'](a0bL[ls(0xe0a)]), 0x1);
        if (!d['length'])
            return;
        let g;
        try {
            g = b[ls(0x4df)](a0br, d[0x0]);
        } catch (h) {
            this[ls(0xde8)][ls(0xe91)](b[ls(0x330)](b[ls(0x6b3)](b[ls(0x9f1)] + a['stream']['id'], b[ls(0x8b3)]), h)), a[ls(0x97a)] = !![];
            return;
        }
        a[ls(0x1cd)] = f, a[ls(0x39d)] = Buffer[ls(0xfc1)](0x0);
        try {
            a[ls(0xe15)] = b['pQnoM'](a0cA, g), b[ls(0xd38)](a['request'][ls(0xd14)], a0bN[ls(0x47e)]) && (a[ls(0x47e)] = !![]);
        } catch (i) {
            this['log']['warning'](b[ls(0x36f)](b[ls(0x626)](b[ls(0x47c)](b[ls(0x9f1)], a[ls(0xcae)]['id']), ':\x20'), i)), a[ls(0x97a)] = !![], this[ls(0x551)](a, b[ls(0x4df)](String, i['message'] || i), 0x1f6);
        }
    }
    [a0db(0x512)](a) {
        const lt = a0db, b = {
                'zuYbl': function (c, d) {
                    return c === d;
                }
            };
        if (a[lt(0xbe9)] || b['zuYbl'](a['request'], null) || a[lt(0x97a)] || !a0cB(a))
            return;
        a[lt(0xbe9)] = !![], this[lt(0x67c)](a);
    }
    async [a0db(0x67c)](a) {
        const lu = a0db, b = {
                'bWJfO': function (f, g) {
                    return f === g;
                },
                'eWHJp': function (f, g) {
                    return f !== g;
                },
                'zzkFP': function (f, g) {
                    return f + g;
                },
                'PmszL': 'tunnel\x20connection\x20type\x20',
                'AHANK': lu(0x5f3),
                'yeYRq': function (f, g, h, i, j, k) {
                    return f(g, h, i, j, k);
                },
                'ZKCkS': function (f, g) {
                    return f(g);
                },
                'CbBox': lu(0x4e4),
                'kFOzd': function (f, g) {
                    return f === g;
                },
                'KuODf': 'content-type',
                'pncQC': function (f, g) {
                    return f + g;
                },
                'xLlFF': function (f, g) {
                    return f(g);
                },
                'OnjDy': lu(0xb53),
                'DnEsO': lu(0x95f),
                'Tjqav': lu(0x40e)
            }, c = a[lu(0xcae)], d = a[lu(0xe15)];
        try {
            if (b[lu(0x3aa)](d[lu(0xd14)], a0bN['websocket'])) {
                this[lu(0x49f)](a);
                return;
            }
            if (b[lu(0xa9d)](d[lu(0xd14)], a0bN[lu(0xf46)]))
                throw new Error(b[lu(0xbb3)](b[lu(0xbb3)](b['PmszL'], d['type']), b['AHANK']));
            const f = await b[lu(0x2df)](a0bF, this[lu(0x96c)], d['method'], d[lu(0xe9e)], d[lu(0xa56)], a[lu(0x1cd)]), g = [[
                        a0bQ,
                        b[lu(0xcb0)](String, b[lu(0x3aa)](f[lu(0x66c)], 0x65) ? 0xc8 : f[lu(0x66c)])
                    ]];
            let h = ![];
            for (const [i, j] of f[lu(0xa56)]) {
                const k = i[lu(0xe27)]();
                if (b[lu(0x3aa)](k, b['CbBox']))
                    continue;
                b[lu(0x9ac)](k, b['KuODf']) && (h = !![]), g[lu(0xe1c)]([
                    b[lu(0xbb3)](b[lu(0xf60)](a0bR, ':'), i),
                    j
                ]);
            }
            if (!h) {
                const l = b[lu(0xbd5)](a0bu, d[lu(0xe9e)]);
                l && g[lu(0xe1c)]([
                    b[lu(0xf60)](a0bR, b[lu(0x76a)]),
                    l
                ]);
            }
            this['writeResponse'](c, '', g, ![]);
            for await (const m of f[lu(0x1cd)]) {
                c['write'](m, ![]);
            }
            c[lu(0xa93)](Buffer['alloc'](0x0), !![]);
        } catch (n) {
            this['log'][lu(0xe91)](b[lu(0xbb3)](b[lu(0xbb3)](b[lu(0xbb3)](b[lu(0x8b1)], c['id']), b[lu(0x574)]), n)), this['respond'](a, String(n[lu(0xbcf)] || n), 0x1f6);
        } finally {
            !a[lu(0x47e)] && this[lu(0xb22)][lu(0x836)](c['id']);
        }
    }
    [a0db(0x49f)](a) {
        const lv = a0db, b = new a0cC(this, a, a['request'], this[lv(0x96c)], this[lv(0xde8)]);
        a[lv(0x113)] = b, this[lv(0x71d)][lv(0x9f6)](b), a[lv(0x1cd)]['length'] && (b['feed'](a['body']), a['body'] = Buffer[lv(0xfc1)](0x0)), b['run']()['catch'](() => {
        })[lv(0x803)](() => {
            const lw = lv;
            this['relays'][lw(0x836)](b), this['requests'][lw(0x836)](a[lw(0xcae)]['id']);
        });
    }
    [a0db(0x551)](a, b, c) {
        const lx = a0db, d = {
                'eCNuk': function (f, g) {
                    return f(g);
                }
            };
        this[lx(0xfd9)](a[lx(0xcae)], b, [[
                a0bQ,
                d['eCNuk'](String, c)
            ]], !![]);
    }
    [a0db(0xfd9)](a, b, c, d) {
        const ly = a0db, f = {
                'DMuTj': function (g, h, i) {
                    return g(h, i);
                }
            };
        if (this[ly(0x7f2)] || a[ly(0x858)][ly(0x4a8)])
            return;
        a[ly(0xa93)](Buffer[ly(0xba3)]([
            a0bL,
            f[ly(0x31d)](a0bs, b, c)
        ]), d);
    }
}
async function a0cE(a, b, c) {
    const lz = a0db, d = {
            'yBECV': function (h, i) {
                return h === i;
            },
            'yPqGY': function (h, i) {
                return h === i;
            },
            'AflHd': function (h, i) {
                return h + i;
            },
            'Ljsjh': function (h, i) {
                return h + i;
            },
            'syeeo': function (h, i) {
                return h + i;
            },
            'ofxZG': lz(0x8b4),
            'yIoqS': function (h, i) {
                return h + i;
            },
            'TWvLH': function (h, i) {
                return h + i;
            },
            'PlVJw': lz(0x22d),
            'dpsmP': lz(0x4f3)
        }, f = a0b1[lz(0x6bb)]()[lz(0x821)](() => Math[lz(0x671)]() - 0.5);
    let g = null;
    for (const h of f) {
        const i = new a0cy({
            'logger': a,
            'host': h,
            'port': a0b2,
            'serverName': a0bU,
            'alpn': a0bT,
            'idleTimeout': d['yBECV'](b, undefined) ? 0x7530 : b,
            'verifyCertificate': d[lz(0xa3e)](c, !![])
        });
        try {
            return await i['connect'](), a[lz(0xdb7)](d[lz(0x482)](d[lz(0x275)](d[lz(0x79e)](lz(0x6be), h), ':'), a0b2) + d[lz(0xded)]), i;
        } catch (j) {
            g = j, a[lz(0xe91)](d['syeeo'](d['yIoqS'](d[lz(0x104d)](lz(0x32c), h), '\x20failed:\x20'), j[lz(0xbcf)]));
            try {
                i[lz(0xc18)](d[lz(0x15d)]);
            } catch (k) {
            }
        }
    }
    throw new Error(d[lz(0xb0b)] + g);
}
const a0cF = 0x2;
function a0cG(a, b, c) {
    const lA = a0db, d = parseInt(process.env[a] || '', 0xa);
    if (!Number[lA(0x299)](d) || d < c)
        return b;
    return d;
}
const a0cH = a0cG('KISAMA_ARGO_REREGISTER_AFTER', 0x5, 0x2), a0cI = 0x1e, a0cJ = a0cG(a0db(0xbb0), 0x2, 0x1), a0cK = a0cG('KISAMA_ARGO_RETRY_MAX_SECONDS', 0x12c, 0x3c);
function a0cL(a) {
    const lB = a0db, b = {
            'vzutX': function (d, f) {
                return d <= f;
            },
            'NjQXJ': function (d, f) {
                return d - f;
            },
            'yhRIv': function (d, f) {
                return d * f;
            },
            'NEHmj': function (d, f) {
                return d ** f;
            }
        };
    if (b[lB(0x85c)](a, 0x0))
        return a0cJ;
    const c = Math[lB(0x8f3)](b['NjQXJ'](a, 0x1), 0xa);
    return Math[lB(0x8f3)](b['yhRIv'](a0cJ, b[lB(0x36a)](0x2, c)), a0cK);
}
function a0cM(a, b = 0x12c) {
    const lC = a0db, c = {
            'YiFRm': function (d, f) {
                return d(f);
            }
        };
    if (a == null)
        return null;
    return c[lC(0x435)](String, a)[lC(0x6bb)](0x0, b);
}
function a0cN() {
    const lD = a0db;
    return new Date()[lD(0xe08)]()['replace'](/\.\d{3}Z$/, 'Z');
}
const a0cO = ((() => {
    const lE = a0db, a = {
            'GpUWB': function (c, d, f) {
                return c(d, f);
            },
            'ZOais': function (c, d) {
                return c < d;
            },
            'bHPDX': function (c, d) {
                return c * d;
            },
            'ljcAh': function (c, d) {
                return c === d;
            },
            'zGbWE': function (c, d) {
                return c * d;
            }
        }, b = a[lE(0x12a)](parseInt, process.env.KISAMA_ARGO_IDLE_TIMEOUT || '', 0xa);
    if (!Number[lE(0x299)](b) || a[lE(0x7de)](b, 0x0))
        return a[lE(0x964)](0x12c, 0x3e8);
    return a[lE(0xb10)](b, 0x0) ? 0x0 : a[lE(0x1d7)](Math[lE(0x430)](b, 0xa), 0x3e8);
})());
function a0cP(a) {
    const lF = a0db, b = {
            'HunHQ': function (c, d) {
                return c === d;
            },
            'NvSkr': 'object',
            'eqQSg': lF(0xcaa)
        };
    if (Buffer[lF(0x85a)](a))
        try {
            const c = JSON['parse'](a['toString'](lF(0x3fc)));
            return c && b[lF(0x690)](typeof c, b[lF(0x5ea)]) ? c : {};
        } catch (d) {
            return {};
        }
    if (b[lF(0x690)](typeof a, b['eqQSg'])) {
        const f = a[lF(0x290)]();
        if (f)
            try {
                return JSON[lF(0xc5f)](f);
            } catch (g) {
            }
        return {};
    }
    return a && b['HunHQ'](typeof a, b[lF(0x5ea)]) ? a : {};
}
class a0cQ {
    constructor(a) {
        const lG = a0db;
        this[lG(0xde8)] = a, this[lG(0x620)] = new Map(), this['onDomainChange'] = null, this[lG(0x3ca)] = a0bI, this[lG(0x8ab)] = a0bA;
    }
    async [a0db(0xce0)](a, b, c = ![], d = null) {
        const lH = a0db, f = {
                'JwWwa': function (u, v) {
                    return u + v;
                },
                'tPVSd': function (u, v) {
                    return u + v;
                },
                'xqqzu': function (u, v) {
                    return u + v;
                },
                'ukNEO': lH(0x981),
                'Jiady': 'failed',
                'NarAd': function (u, v) {
                    return u(v);
                },
                'yAFyw': lH(0x4c0),
                'GtZTx': function (u, v) {
                    return u !== v;
                },
                'Ivxfu': function (u, v) {
                    return u !== v;
                },
                'XLYQm': function (u, v) {
                    return u !== v;
                },
                'zsDFG': function (u, v, w, x) {
                    return u(v, w, x);
                },
                'WTZcv': function (u, v) {
                    return u > v;
                },
                'ahhHx': lH(0x39f),
                'PRGii': lH(0x513),
                'RIEoo': lH(0x494),
                'NWhIo': function (u, v) {
                    return u === v;
                },
                'AFWla': 'https://',
                'rVIOF': function (u, v) {
                    return u(v);
                },
                'cXLHz': function (u) {
                    return u();
                },
                'IfWmi': function (u, v) {
                    return u(v);
                },
                'IZnSN': function (u, v) {
                    return u(v);
                },
                'lsLgi': function (u, v) {
                    return u !== v;
                },
                'VhiuE': function (u, v) {
                    return u + v;
                },
                'ZczyH': lH(0xcc6),
                'zvZvu': '\x20->\x20127.0.0.1:',
                'gsube': function (u, v) {
                    return u + v;
                },
                'rjtAw': function (u, v) {
                    return u + v;
                },
                'jftYg': function (u, v) {
                    return u + v;
                },
                'LSMGU': lH(0xf44),
                'RhLLY': lH(0x6f8)
            }, g = d && d['source'] || f[lH(0x86a)], h = !!(d && d[lH(0xb30)]), i = d && d['shzName'] !== undefined && f[lH(0xbd0)](d[lH(0xe94)], null) ? d['shzName'] : null, j = d && f['Ivxfu'](d[lH(0x78b)], undefined) && f['XLYQm'](d[lH(0x78b)], null) ? d['shzKey'] : null, k = h || f[lH(0xbd0)](i, null) || f[lH(0xbd0)](j, null);
        if (k) {
            const u = f[lH(0xd9c)](a0cZ, a, i, j);
            if (u) {
                const v = new Error(u);
                v[lH(0x66c)] = 0x190, v[lH(0x70b)] = a;
                throw v;
            }
            for (const w of this[lH(0x620)]['values']()) {
                for (const x of w) {
                    if (x[lH(0x70b)] === a && x['shzName'] !== null) {
                        const y = new Error('port\x20'['concat'](a, lH(0x912))[lH(0xba3)](x[lH(0xe94)], lH(0xd36)));
                        y[lH(0x66c)] = 0x199, y[lH(0x70b)] = a;
                        throw y;
                    }
                }
            }
        }
        const l = this[lH(0x620)][lH(0xbde)](a) || [];
        if (f[lH(0xb91)](l['length'], 0x0) && !b) {
            const z = new Error(lH(0xb79)[lH(0xba3)](a, lH(0x331)));
            z[lH(0x66c)] = 0x199, z[lH(0x70b)] = a;
            throw z;
        }
        let m, n, o, p, q = null;
        try {
            [m, n, o, p] = await (this[lH(0xb78)] || a0bx)(f[lH(0x7ac)]);
        } catch (A) {
            if (f[lH(0xee3)](g, f[lH(0xeb8)])) {
                const B = new Error(f[lH(0xcab)](f[lH(0xd31)], A[lH(0xbcf)]));
                B['status'] = 0x1f4, B[lH(0x70b)] = a;
                throw B;
            }
            q = A;
        }
        const r = f[lH(0xa72)](q, null), s = r ? m[lH(0x95c)](f[lH(0xbcb)]) ? m : f[lH(0xbcb)] + m : null, t = {
                'tunnelDomain': s,
                'port': a,
                'createdAt': r ? new Date()[lH(0xe08)]()[lH(0xade)](/\.\d{3}Z$/, 'Z') : null,
                'transport': c ? lH(0x222) : 'h2',
                'quicFailures': 0x0,
                'consecutiveFailures': r ? 0x0 : 0x1,
                'status': r ? 'alive' : f[lH(0x7cd)],
                'lastError': r ? null : f['rVIOF'](a0cM, q && q[lH(0xbcf)] ? q['message'] : q),
                'lastErrorAt': r ? null : f[lH(0xa9c)](a0cN),
                'lastRegisteredAt': r ? new Date()[lH(0xe08)]()['replace'](/\.\d{3}Z$/, 'Z') : null,
                'source': g,
                'shzName': null,
                'shzKey': null,
                'shzKeyExplicit': ![],
                'onDomainChange': null,
                'stopped': ![],
                'sock': null,
                'conn': null,
                'runPromise': null
            };
        t['runPromise'] = this[lH(0x326)](t, n, o, p)[lH(0x447)](C => {
            const lI = lH;
            this[lI(0xde8)][lI(0xe91)](f[lI(0x11f)](f['tPVSd'](f[lI(0xdfa)](f[lI(0x7ed)], s), lI(0x3e0)), C['message'])), !t[lI(0x7f2)] && (t[lI(0x66c)] = f['Jiady'], t['lastError'] = f[lI(0xb43)](a0cM, C && C[lI(0xbcf)] ? C[lI(0xbcf)] : C), t['lastErrorAt'] = a0cN());
        }), l[lH(0xe1c)](t), this[lH(0x620)][lH(0x7fb)](a, l);
        if (k && r) {
            const C = f['XLYQm'](i, null) ? f[lH(0x83e)](String, i) : f['NarAd'](a0cX, a), D = f[lH(0xbd0)](j, null) ? f[lH(0xf17)](String, j) : f['rVIOF'](a0cY, C);
            this[lH(0xea7)](t, C, D, f[lH(0xbd4)](j, null)), this[lH(0xb9f)](), this[lH(0xb16)](t);
        }
        return r ? this[lH(0xde8)]['info'](f[lH(0xcab)](f[lH(0xdfa)](f['JwWwa'](f[lH(0x7b8)](f[lH(0xcab)](f[lH(0x7b8)](f[lH(0x298)], s), f[lH(0xb2c)]), a), '\x20('), t[lH(0xa22)]), ')')) : this['log']['warning'](f[lH(0x6fd)](f[lH(0xa5b)](f[lH(0xd2e)](f['LSMGU'] + a, '\x20(') + t[lH(0xa22)], f['RhLLY']), q && q[lH(0xbcf)] ? q[lH(0xbcf)] : q)), t;
    }
    [a0db(0xea7)](a, b, c, d = ![]) {
        const lJ = a0db;
        a[lJ(0xe94)] = b, a[lJ(0x78b)] = c, a[lJ(0x541)] = d, a[lJ(0xd11)] = (f, g) => {
            a0cV['reportDomainChange'](g, b, c);
        };
    }
    [a0db(0xb16)](a) {
        const lK = a0db;
        a0cV[lK(0x662)](a[lK(0x9fc)], a[lK(0xe94)], a[lK(0x78b)])['catch'](() => {
        });
    }
    ['_persistArgobinds']() {
        const lL = a0db, a = {
                'dBUlk': function (c, d) {
                    return c !== d;
                },
                'ZRRqz': function (c, d) {
                    return c !== d;
                }
            }, b = [];
        for (const c of this[lL(0x620)][lL(0x3a1)]()) {
            for (const d of c) {
                if (a[lL(0x740)](d[lL(0xe94)], null)) {
                    const f = {
                        'port': d[lL(0x70b)],
                        'name': d[lL(0xe94)]
                    };
                    if (a[lL(0xabf)](d[lL(0x78b)], null) && d[lL(0x541)])
                        f[lL(0x6e7)] = d[lL(0x78b)];
                    b[lL(0xe1c)](f);
                }
            }
        }
        return a0aY['saveArgobinds'](b);
    }
    [a0db(0xd28)](a, b, c) {
        const lM = a0db, d = {
                'oQUEW': function (g, h) {
                    return g === h;
                },
                'gznJG': function (g, h) {
                    return g !== h;
                },
                'OKDhq': function (g, h) {
                    return g !== h;
                }
            }, f = this[lM(0x620)][lM(0xbde)](a) || [];
        if (d[lM(0x533)](f['length'], 0x0))
            return {
                'status': 0x194,
                'message': 'no\x20tunnel\x20found\x20on\x20port\x20'['concat'](a)
            };
        if (d[lM(0x1a2)](b, undefined) && d[lM(0x1a2)](b, null) && d[lM(0x94b)](b, '')) {
            const g = f['filter'](h => h['tunnelDomain'] === b);
            if (d[lM(0x533)](g[lM(0xe0a)], 0x0))
                return {
                    'status': 0x194,
                    'message': lM(0x77d)[lM(0xba3)](a, '\x20with\x20domain\x20')['concat'](b)
                };
            return {
                'status': 'ok',
                'entry': g[0x0]
            };
        }
        if (f[lM(0xe0a)] > 0x1)
            return {
                'status': 0x199,
                'message': lM(0x980)[lM(0xba3)](a, lM(0x172))
            };
        return {
            'status': 'ok',
            'entry': f[0x0]
        };
    }
    async ['bind'](a, b, c = null, d = null) {
        const lN = a0db, f = {
                'uLKeF': lN(0x999),
                'UbRyV': function (l, m) {
                    return l === m;
                },
                'RtWPC': lN(0x513),
                'kEAqC': function (l, m) {
                    return l !== m;
                },
                'ktVpN': function (l, m) {
                    return l(m);
                },
                'ZRVzL': function (l, m) {
                    return l(m);
                },
                'BFEHA': function (l, m) {
                    return l !== m;
                },
                'IYRjT': function (l, m) {
                    return l + m;
                },
                'QzuVB': lN(0x869)
            }, g = a0cZ(a, c, d);
        if (g)
            return {
                'status': 0x190,
                'message': g
            };
        const h = this[lN(0xd28)](a, b, f[lN(0x97e)]);
        if (h['status'] !== 'ok')
            return h;
        const i = h[lN(0xa28)];
        if (f[lN(0xa9b)](i[lN(0xf94)], f[lN(0xe8f)]))
            return {
                'status': 0x199,
                'message': lN(0xb05)['concat'](a, lN(0x329))
            };
        for (const l of this[lN(0x620)][lN(0x3a1)]()) {
            for (const m of l) {
                if (m !== i && m['port'] === a && m[lN(0xe94)] !== null)
                    return {
                        'status': 0x199,
                        'message': lN(0x643)[lN(0xba3)](a, lN(0x912))['concat'](m[lN(0xe94)], '),\x20unbind\x20it\x20first')
                    };
            }
        }
        const j = f[lN(0xbcc)](c, null) ? f[lN(0xf0a)](String, c) : f[lN(0xb8e)](a0cX, a), k = f[lN(0x6ea)](d, null) ? String(d) : f[lN(0xb8e)](a0cY, j);
        return this['_applyBind'](i, j, k, f[lN(0xbcc)](d, null)), this[lN(0xb9f)](), this[lN(0xb16)](i), {
            'status': 'ok',
            'bound': !![],
            'port': a,
            'tunnel_domain': i[lN(0x9fc)],
            'shz_name': j,
            'shz_url': f[lN(0x9e8)](f['QzuVB'], j)
        };
    }
    async [a0db(0xdca)](a, b) {
        const lO = a0db, c = {
                'NuLVF': lO(0xdca),
                'GyRiB': function (i, j) {
                    return i !== j;
                },
                'djVqr': function (i, j) {
                    return i === j;
                }
            }, d = this[lO(0xd28)](a, b, c[lO(0x185)]);
        if (c[lO(0x2c3)](d[lO(0x66c)], 'ok'))
            return d;
        const f = d[lO(0xa28)];
        if (c[lO(0x95b)](f[lO(0xe94)], null))
            return {
                'status': 0x194,
                'message': lO(0xb05)[lO(0xba3)](a, '\x20has\x20no\x20shz.al\x20binding')
            };
        const g = f[lO(0xe94)], h = f[lO(0x78b)];
        return f['shzName'] = null, f['shzKey'] = null, f['shzKeyExplicit'] = ![], f['onDomainChange'] = null, this[lO(0xb9f)](), a0cV[lO(0xe06)](g, h)[lO(0x447)](() => {
        }), {
            'status': 'ok',
            'bound': ![],
            'port': a,
            'tunnel_domain': f[lO(0x9fc)],
            'shz_name': null,
            'shz_url': null
        };
    }
    ['list']() {
        const lP = a0db, a = {
                'SDGSL': function (d, f) {
                    return d === f;
                },
                'gVJJq': function (d, f) {
                    return d + f;
                }
            }, b = [], c = [...this[lP(0x620)]['keys']()][lP(0x821)]((d, f) => d - f);
        for (const d of c) {
            for (const f of this[lP(0x620)][lP(0xbde)](d)) {
                if (a[lP(0x41d)](f[lP(0x9fc)], null))
                    continue;
                b[lP(0xe1c)]({
                    'tunnel_domain': f['tunnelDomain'],
                    'port': f['port'],
                    'created_at': f['createdAt'],
                    'transport': f[lP(0xa22)],
                    'status': f[lP(0x66c)] || lP(0x823),
                    'last_error': f[lP(0x54f)] ?? null,
                    'last_error_at': f[lP(0x71c)] ?? null,
                    'consecutive_failures': f[lP(0x52f)] || 0x0,
                    'last_registered_at': f[lP(0x1e4)] ?? null,
                    'shz_name': f['shzName'] ?? null,
                    'shz_url': f[lP(0xe94)] ? a[lP(0x245)](lP(0x869), f['shzName']) : null
                });
            }
        }
        return b;
    }
    async [a0db(0x724)](a, b) {
        const lQ = a0db, c = {
                'SXcdB': function (j, k) {
                    return j === k;
                },
                'VLdsS': function (j, k) {
                    return j === k;
                },
                'ybUHP': function (j, k) {
                    return j > k;
                },
                'ODVmn': function (j, k) {
                    return j === k;
                },
                'yDWgy': function (j, k) {
                    return j !== k;
                },
                'hbyhI': 'tunnel\x20removed',
                'ztGQl': lQ(0x823),
                'Rmsxg': function (j, k) {
                    return j + k;
                },
                'SJiRe': 'https://shz.al/~',
                'fmQDe': function (j, k) {
                    return j > k;
                },
                'jurCl': 'argo\x20tunnel\x20deleted:\x20'
            }, d = this['tunnels']['get'](a) || [];
        if (c[lQ(0x1e2)](d[lQ(0xe0a)], 0x0))
            return {
                'status': 0x194,
                'message': lQ(0x77d)[lQ(0xba3)](a)
            };
        let f;
        if (c[lQ(0x1e2)](b, undefined) || c[lQ(0xa8b)](b, null) || c[lQ(0x1e2)](b, '')) {
            if (c['ybUHP'](d[lQ(0xe0a)], 0x1))
                return {
                    'status': 0x199,
                    'message': 'multiple\x20tunnels\x20exist\x20on\x20port\x20'[lQ(0xba3)](a, lQ(0x172))
                };
            f = d;
        } else {
            f = d[lQ(0xe55)](j => j[lQ(0x9fc)] === b);
            if (c[lQ(0xea3)](f[lQ(0xe0a)], 0x0))
                return {
                    'status': 0x194,
                    'message': 'no\x20tunnel\x20found\x20on\x20port\x20'['concat'](a, lQ(0xdb1))[lQ(0xba3)](b)
                };
        }
        const g = [], h = [];
        for (const j of f) {
            j[lQ(0x7f2)] = !![];
            if (c[lQ(0x21e)](j[lQ(0x1063)], null))
                try {
                    j[lQ(0x1063)]['close'](c[lQ(0xad2)]);
                } catch (l) {
                }
            if (c['yDWgy'](j[lQ(0xb59)], null))
                try {
                    j['sock'][lQ(0x4f2)]();
                } catch (m) {
                }
            await j[lQ(0xf53)][lQ(0x447)](() => {
            });
            const k = j[lQ(0xe94)];
            c['yDWgy'](j[lQ(0xe94)], null) && (h[lQ(0xe1c)]([
                j[lQ(0xe94)],
                j['shzKey']
            ]), j['shzName'] = null, j[lQ(0x78b)] = null, j[lQ(0x541)] = ![]), g['push']({
                'tunnel_domain': j[lQ(0x9fc)],
                'port': j[lQ(0x70b)],
                'created_at': j[lQ(0xd15)],
                'transport': j['transport'],
                'status': j[lQ(0x66c)] || c['ztGQl'],
                'last_error': j[lQ(0x54f)] ?? null,
                'last_error_at': j[lQ(0x71c)] ?? null,
                'consecutive_failures': j[lQ(0x52f)] || 0x0,
                'last_registered_at': j[lQ(0x1e4)] ?? null,
                'shz_name': k,
                'shz_url': k ? c[lQ(0x82e)](c[lQ(0x3fb)], k) : null
            });
        }
        const i = d[lQ(0xe55)](n => !n['stopped']);
        c[lQ(0x90c)](i[lQ(0xe0a)], 0x0) ? this[lQ(0x620)]['set'](a, i) : this['tunnels']['delete'](a);
        if (c[lQ(0x79b)](h['length'], 0x0)) {
            this[lQ(0xb9f)]();
            for (const [n, o] of h) {
                a0cV['deleteShzal'](n, o)[lQ(0x447)](() => {
                });
            }
        }
        for (const p of g) {
            this[lQ(0xde8)]['info'](c['Rmsxg'](c[lQ(0xe6a)], p[lQ(0xd57)]));
        }
        return {
            'status': 'ok',
            'deleted': g[lQ(0xe0a)],
            'tunnels': g
        };
    }
    async [a0db(0x326)](a, b, c, d) {
        const lR = a0db, f = {
                'jrZYv': function (k, l) {
                    return k < l;
                },
                'NLlTh': function (k, l) {
                    return k + l;
                },
                'BNylm': lR(0x9f5),
                'dsNDF': function (k, l) {
                    return k > l;
                },
                'uAuDd': function (k, l) {
                    return k(l);
                },
                'RltzE': function (k, l) {
                    return k(l);
                },
                'RYPSG': '4|3|0|1|5|2|6',
                'Ayikr': lR(0x823),
                'yomoG': function (k, l) {
                    return k !== l;
                },
                'PSiqT': lR(0x97a),
                'Blcfq': function (k, l) {
                    return k == l;
                },
                'XSEna': function (k, l) {
                    return k !== l;
                },
                'FiFNj': function (k, l) {
                    return k === l;
                },
                'xQUWf': lR(0x222),
                'UXsaU': function (k, l, m, n) {
                    return k(l, m, n);
                },
                'gIXQq': function (k, l) {
                    return k > l;
                },
                'aITis': function (k, l) {
                    return k + l;
                },
                'Enmlv': function (k, l) {
                    return k % l;
                },
                'XVmDh': lR(0x1d3),
                'bqAOw': function (k, l) {
                    return k(l);
                },
                'kZqtY': function (k) {
                    return k();
                },
                'CsFVE': 'tunnel\x20closed',
                'kxBfC': function (k, l) {
                    return k >= l;
                },
                'KjtBl': function (k, l) {
                    return k >= l;
                },
                'EerIV': lR(0x13f),
                'FLGjL': lR(0x128),
                'ClHpu': function (k) {
                    return k();
                },
                'sdzWH': function (k, l) {
                    return k * l;
                },
                'VCFFe': function (k, l) {
                    return k(l);
                },
                'jOdFe': function (k, l) {
                    return k(l);
                }
            }, g = f[lR(0x28b)](f[lR(0xea0)], a[lR(0x70b)]), h = async k => {
                const lS = lR;
                for (let l = 0x0; f[lS(0xcda)](l, k) && !a[lS(0x7f2)]; l += 0x1f4) {
                    await new Promise(m => setTimeout(m, Math['min'](0x1f4, k - l)));
                }
            };
        let i = b === null || b === undefined;
        if (!i)
            a[lR(0x52f)] = 0x0;
        let j = 0x0;
        while (!a[lR(0x7f2)]) {
            if (i) {
                if (f[lR(0xe72)](a[lR(0x52f)], 0x0))
                    await f[lR(0x3ab)](h, f[lR(0x322)](a0cL, a[lR(0x52f)]) * 0x3e8);
                if (a[lR(0x7f2)])
                    break;
                if (await this[lR(0x91d)](a, (o, p, q) => {
                        b = o, c = p, d = q;
                    })) {
                    const o = f['RYPSG']['split']('|');
                    let p = 0x0;
                    while (!![]) {
                        switch (o[p++]) {
                        case '0':
                            a[lR(0xefe)] = 0x0;
                            continue;
                        case '1':
                            a[lR(0x66c)] = f[lR(0x942)];
                            continue;
                        case '2':
                            a['lastErrorAt'] = null;
                            continue;
                        case '3':
                            a[lR(0x52f)] = 0x0;
                            continue;
                        case '4':
                            i = ![];
                            continue;
                        case '5':
                            a[lR(0x54f)] = null;
                            continue;
                        case '6':
                            a[lR(0x1e4)] = a0cN();
                            continue;
                        }
                        break;
                    }
                } else {
                    a[lR(0x52f)] += 0x1;
                    f[lR(0x595)](a[lR(0x66c)], f['PSiqT']) && (a[lR(0x66c)] = f[lR(0x6eb)], f[lR(0x9b4)](a[lR(0x54f)], null) && (a[lR(0x54f)] = lR(0xcfe), a[lR(0x71c)] = a0cN()));
                    continue;
                }
            }
            let k = null, l = null, m = null;
            try {
                const q = f['XSEna'](f[lR(0x3ab)](String, process.env.KISAMA_EDGE_INSECURE || '')[lR(0xe27)](), lR(0xf7b));
                if (f[lR(0xc96)](a[lR(0xa22)], f[lR(0x72d)])) {
                    m = await f[lR(0x4e8)](a0cE, this['log'], f[lR(0x5b7)](a0cO, 0x0) ? a0cO : 0x7530, q);
                    if (a[lR(0x7f2)]) {
                        try {
                            m[lR(0xc18)](lR(0x4b7));
                        } catch (r) {
                        }
                        break;
                    }
                    a[lR(0x1063)] = m, j = f['aITis'](j, 0x1) % 0x4, await new a0cD(m, g, b, c, d, j, this['log'])['run']();
                } else {
                    k = await this[lR(0x3ca)](q, this[lR(0xde8)]);
                    if (a[lR(0x7f2)]) {
                        try {
                            k[lR(0x4f2)]();
                        } catch (s) {
                        }
                        break;
                    }
                    a[lR(0xb59)] = k, j = f[lR(0x20c)](j + 0x1, 0x4), l = new this[(lR(0x8ab))](k, g, b, c, d, j, this[lR(0xde8)], a[lR(0x9fc)], ![], { 'printed': !![] }), await l[lR(0x6ff)]();
                }
            } catch (t) {
                if (!a['stopped']) {
                    this[lR(0xde8)]['warning'](f['NLlTh'](f[lR(0x175)](lR(0x412), a[lR(0x9fc)]), lR(0x812)) + t[lR(0xbcf)]);
                    if (f['yomoG'](a[lR(0x66c)], f['PSiqT']))
                        a['status'] = f[lR(0xd1d)];
                    a[lR(0x54f)] = f[lR(0x21b)](a0cM, t && t[lR(0xbcf)] ? t['message'] : t), a[lR(0x71c)] = f[lR(0x961)](a0cN);
                }
            } finally {
                if (k !== null)
                    try {
                        k[lR(0x4f2)]();
                    } catch (u) {
                    }
                if (m !== null)
                    try {
                        m[lR(0xc18)](f[lR(0x4aa)]);
                    } catch (v) {
                    }
                a[lR(0xb59)] = null, a[lR(0x1063)] = null;
            }
            if (a[lR(0x7f2)])
                break;
            const n = f[lR(0xaeb)](l, null) && l[lR(0x546)] || f[lR(0x595)](m, null) && m[lR(0x546)];
            if (n)
                a[lR(0x52f)] = 0x0, a[lR(0xefe)] = 0x0, a[lR(0x66c)] = f[lR(0x942)], a[lR(0x54f)] = null, a['lastErrorAt'] = null, a[lR(0x1e4)] = f[lR(0x961)](a0cN);
            else {
                a[lR(0x52f)] += 0x1;
                if (f[lR(0xaeb)](a[lR(0x66c)], f['PSiqT']))
                    a[lR(0x66c)] = lR(0x1d3);
                a['transport'] === f[lR(0x72d)] && (a[lR(0xefe)] += 0x1, f[lR(0x481)](a[lR(0xefe)], a0cH) && (a[lR(0xa22)] = 'h2', this[lR(0xde8)]['warning']('argo\x20tunnel\x20'[lR(0xba3)](a[lR(0x9fc)], ':\x20QUIC\x20连续\x20')[lR(0xba3)](a[lR(0xefe)], lR(0xe0c))), a[lR(0xefe)] = 0x0));
                if (f['KjtBl'](a[lR(0x52f)], a0cH)) {
                    if (await this[lR(0x91d)](a, (w, x, y) => {
                            b = w, c = x, d = y;
                        })) {
                        const w = f['EerIV'][lR(0xf4b)]('|');
                        let x = 0x0;
                        while (!![]) {
                            switch (w[x++]) {
                            case '0':
                                a[lR(0xefe)] = 0x0;
                                continue;
                            case '1':
                                a[lR(0x66c)] = f[lR(0x942)];
                                continue;
                            case '2':
                                a[lR(0x71c)] = null;
                                continue;
                            case '3':
                                a[lR(0x1e4)] = f[lR(0x961)](a0cN);
                                continue;
                            case '4':
                                a[lR(0x52f)] = 0x0;
                                continue;
                            case '5':
                                a[lR(0x54f)] = null;
                                continue;
                            }
                            break;
                        }
                    } else
                        f[lR(0xaeb)](a['status'], f[lR(0x6eb)]) && (a[lR(0x66c)] = f[lR(0x6eb)], a[lR(0x54f)] == null && (a['lastError'] = f[lR(0x2b5)], a[lR(0x71c)] = f['ClHpu'](a0cN))), await h(f['sdzWH'](f[lR(0x5ee)](a0cL, a[lR(0x52f)]), 0x3e8));
                }
            }
            !a[lR(0x7f2)] && await f['RltzE'](h, (f[lR(0x5b7)](a[lR(0x52f)], 0x0) ? f[lR(0xf2e)](a0cL, a[lR(0x52f)]) : a0cF) * 0x3e8);
        }
    }
    [a0db(0x91d)](a, b) {
        const lT = a0db, c = {
                'OKCTA': function (f, g, h, i) {
                    return f(g, h, i);
                },
                'AcKqz': function (f, g) {
                    return f + g;
                },
                'VQCBd': lT(0xa14),
                'cVepc': function (f, g) {
                    return f === g;
                },
                'BoWmU': function (f) {
                    return f();
                },
                'esgjD': function (f, g) {
                    return f + g;
                },
                'oHHrC': 'argo\x20tunnel\x20registered:\x20',
                'PEwgq': function (f, g) {
                    return f + g;
                },
                'AuiRq': function (f, g) {
                    return f + g;
                },
                'uLyja': lT(0x442),
                'lTYgK': lT(0x3c3),
                'yBgSM': function (f, g) {
                    return f === g;
                },
                'XRDiy': function (f, g, h) {
                    return f(g, h);
                },
                'OrBYG': function (f, g) {
                    return f + g;
                },
                'iIncC': function (f, g) {
                    return f + g;
                },
                'bOMUX': lT(0x412),
                'nUlik': lT(0x3f9),
                'FmGCU': lT(0xea4),
                'qPNzy': function (f, g) {
                    return f(g);
                }
            }, d = this[lT(0xb78)] || a0bx;
        return c[lT(0x6e8)](d, 'https://api.trycloudflare.com')[lT(0xc66)](([f, g, h, i]) => {
            const lU = lT, j = a[lU(0x9fc)];
            c[lU(0x594)](b, g, h, i), a[lU(0x9fc)] = f[lU(0x95c)](lU(0xa14)) ? f : c[lU(0x838)](c['VQCBd'], f);
            if (c[lU(0x535)](j, null)) {
                if (a[lU(0xd15)] == null)
                    a[lU(0xd15)] = c['BoWmU'](a0cN);
                this['log'][lU(0xe91)](c[lU(0x63f)](c['oHHrC'], a[lU(0x9fc)]));
            } else
                this[lU(0xde8)][lU(0xe91)](c['PEwgq'](c[lU(0x982)](c['uLyja'] + j, lU(0x762)), a['tunnelDomain']));
            const k = c[lU(0x535)](typeof a[lU(0xd11)], c[lU(0xc97)]) ? a['onDomainChange'] : this[lU(0xd11)];
            if (c[lU(0x9d4)](typeof k, c['lTYgK']))
                try {
                    c[lU(0x872)](k, j, a[lU(0x9fc)]);
                } catch (l) {
                }
            return !![];
        })[lT(0x447)](f => {
            const lV = lT;
            return this[lV(0xde8)][lV(0xe91)](c[lV(0x982)](c[lV(0xbd7)](c['iIncC'](c[lV(0x4e5)], c[lV(0x9d4)](a[lV(0x9fc)], null) ? c[lV(0xcc1)] : c[lV(0x144)]), lV(0x279)), f['message'])), ![];
        });
    }
}
const a0cR = require('ws');
class a0cS {
    constructor(a, b, c, d, f, g = a0db(0x288), h = '') {
        const lW = a0db, i = {
                'XqtJd': function (l, m) {
                    return l(m);
                },
                'YdoxX': function (l, m) {
                    return l(m);
                },
                'ntvpg': 'reconnecting',
                'WkqZW': function (l, m) {
                    return l * m;
                },
                'QXDFY': function (l, m) {
                    return l * m;
                }
            };
        this[lW(0x971)] = a0ay(a), this[lW(0x3d5)] = (b || '')[lW(0x290)]()[lW(0xe27)](), this[lW(0x70b)] = parseInt(c, 0xa), this['ports'] = Array[lW(0xb36)](d) ? [...d] : i[lW(0x8e3)](a0a6, d), this[lW(0xf94)] = g, this[lW(0xde8)] = f || a0R;
        const j = i['YdoxX'](a0a9, a0aG['KHUB_PUBLIC_URL']);
        j ? (this['log'][lW(0xd2f)](lW(0x8c7)['concat'](j, lW(0x767))), this[lW(0xebc)] = null) : this[lW(0xebc)] = (a0aG[lW(0xcc9)] || '')[lW(0x290)]()[lW(0xade)](/\/+$/, '') || null;
        const k = i[lW(0x885)](a0ab, h);
        k ? (this[lW(0xde8)][lW(0xd2f)](lW(0xab0)[lW(0xba3)](k, '\x20(源值\x20')[lW(0xba3)](JSON['stringify'](h), lW(0xced))), this['group'] = '') : this[lW(0x3a4)] = (h || '')['trim']()[lW(0xe27)](), this[lW(0x7c1)] = a0ax(this[lW(0x971)]) ? null : this[lW(0x971)], this[lW(0x11d)] = ''[lW(0xba3)](this[lW(0xebc)] || this[lW(0x7c1)] || this['hubUrl'], '/')['concat'](this['kname']), this['status'] = i[lW(0xbfb)], this[lW(0x54f)] = null, this[lW(0x71c)] = null, this['consecutiveFailures'] = 0x0, this[lW(0xda7)] = null, this[lW(0x5b1)] = 0x0, this['_registerError'] = null, this[lW(0xcbe)] = i['WkqZW'](Math[lW(0x430)](0x5, a0aG['KISAMA_HUB_PING_INTERVAL']), 0x3e8), this[lW(0x98e)] = Math[lW(0x430)](0.5, a0aG[lW(0x3b3)]), this[lW(0x811)] = Math[lW(0x430)](this[lW(0x98e)], a0aG[lW(0xd1a)]), this[lW(0x57e)] = i[lW(0xb95)](Math[lW(0x430)](0x5, a0aG[lW(0x711)]), 0x3e8), this[lW(0xf73)] = Math[lW(0x430)](0x1, a0aG['KISAMA_HUB_MAX_BODY']), this[lW(0xc75)] = null, this[lW(0xa83)] = null, this['_stopFlag'] = ![], this['_hubWs'] = null, this['_loopPromise'] = null;
    }
    [a0db(0x3a2)]() {
        const lX = a0db;
        return {
            'tunnel_status': this[lX(0x66c)],
            'source': this[lX(0xf94)],
            'hub': this[lX(0x971)],
            'resolved_hub': this[lX(0x7c1)],
            'kname': this[lX(0x3d5)],
            'url': this['relayUrl'],
            'public_url': this[lX(0xebc)] || this['resolvedHubUrl'] || this['hubUrl'],
            'group': this[lX(0x3a4)],
            'ports': [...this[lX(0x58d)]][lX(0x821)]((c, d) => c - d),
            'consecutive_failures': this[lX(0x52f)],
            'last_error': this[lX(0x54f)],
            'last_error_at': this['lastErrorAt'],
            'last_connected_at': this[lX(0xda7)],
            'relay_count': this[lX(0x5b1)]
        };
    }
    ['waitConnected'](a = 0x3a98) {
        const lY = a0db, b = {
                'bCcEA': function (d, f) {
                    return d(f);
                },
                'OThEU': function (d, f) {
                    return d(f);
                },
                'CtnzC': lY(0x823),
                'JDssQ': function (d, f) {
                    return d(f);
                },
                'NQbRI': lY(0x701),
                'gjWgL': function (d, f) {
                    return d + f;
                }
            }, c = b[lY(0xce9)](Date[lY(0xec9)](), Math['max'](0x3e8, a));
        return new Promise(d => {
            const f = setInterval(() => {
                const lZ = a0b;
                if (this[lZ(0xb89)])
                    return b[lZ(0xc3b)](clearInterval, f), b['OThEU'](d, {
                        'ok': ![],
                        'err': new Error('tunnel\x20stopped')
                    });
                if (this[lZ(0xb76)])
                    return clearInterval(f), b[lZ(0xf09)](d, {
                        'ok': ![],
                        'err': this[lZ(0xb76)]
                    });
                if (this[lZ(0x66c)] === b['CtnzC'])
                    return clearInterval(f), d({
                        'ok': !![],
                        'err': null
                    });
                if (Date[lZ(0xec9)]() >= c)
                    return b[lZ(0xc3b)](clearInterval, f), b[lZ(0x805)](d, {
                        'ok': ![],
                        'err': new Error(b[lZ(0x1fd)])
                    });
            }, 0xc8);
        });
    }
    [a0db(0x83b)](a) {
        const m0 = a0db, b = {
                'yBGpm': 'reconnecting',
                'cTwic': function (c, d) {
                    return c(d);
                },
                'OghEQ': function (c) {
                    return c();
                }
            };
        this[m0(0x52f)] += 0x1, this[m0(0x66c)] = b[m0(0x304)], this[m0(0x54f)] = b[m0(0x7f0)](String, a && a[m0(0xbcf)] || a)[m0(0x6bb)](0x0, 0x12c), this[m0(0x71c)] = b[m0(0x3d0)](a0aE);
    }
    ['_backoff']() {
        const m1 = a0db, a = {
                'yHcxm': function (b, c, d, f) {
                    return b(c, d, f);
                }
            };
        return a[m1(0xd65)](a0aD, this['consecutiveFailures'], this['_retryBase'], this['_retryMax']);
    }
    [a0db(0xf5e)]() {
        const m2 = a0db;
        if (this['_loopPromise'])
            return;
        this[m2(0xb89)] = ![], this['_loopPromise'] = this[m2(0x3dc)]()[m2(0x447)](() => {
        });
    }
    [a0db(0xf9c)]() {
        const m3 = a0db, a = { 'YTczo': 'agent\x20stopping' };
        this[m3(0xb89)] = !![];
        if (this[m3(0xdc8)]) {
            try {
                this['_hubWs']['close'](0x3e8, a[m3(0xde2)]);
            } catch (b) {
            }
            this[m3(0xdc8)] = null;
        }
    }
    [a0db(0xf58)](a) {
        const m4 = a0db, b = {
                'uKCdi': function (d, f) {
                    return d === f;
                }
            }, c = this[m4(0xdc8)];
        if (c && b[m4(0x89e)](c[m4(0x55c)], a0cR['OPEN']))
            try {
                c['send'](JSON[m4(0x62e)](a));
            } catch (d) {
            }
    }
    async [a0db(0x3dc)]() {
        const m5 = a0db, a = {
                'XKFAx': function (b, c) {
                    return b instanceof c;
                }
            };
        while (!this[m5(0xb89)]) {
            try {
                await this[m5(0x977)]();
            } catch (c) {
                this[m5(0x83b)](c), this['_registerError'] = a[m5(0x104f)](c, a0aF) ? c : null;
            }
            if (this[m5(0xb89)])
                break;
            const b = this[m5(0xb21)]();
            this[m5(0xde8)]['warning'](m5(0xc04)[m5(0xba3)](this[m5(0x54f)], '),\x20')['concat'](Math[m5(0xe49)](b), m5(0xd56))[m5(0xba3)](this[m5(0x52f)], m5(0x100b))), await this['_sleepInterruptible'](b * 0x3e8);
        }
    }
    [a0db(0x168)](a) {
        const b = {
            'ZwXCY': function (c, d) {
                return c - d;
            },
            'BYPcC': function (c, d) {
                return c(d);
            },
            'CZzkq': function (c) {
                return c();
            },
            'nGLXd': function (c, d, f) {
                return c(d, f);
            }
        };
        return new Promise(c => {
            const m8 = a0b, d = {
                    'MgLPQ': function (h, i) {
                        return h >= i;
                    },
                    'BvYez': function (h, i) {
                        const m6 = a0b;
                        return b[m6(0xf3f)](h, i);
                    },
                    'UNRBK': function (h, i) {
                        const m7 = a0b;
                        return b[m7(0x4ec)](h, i);
                    },
                    'KmhRU': function (h) {
                        return b['CZzkq'](h);
                    }
                }, f = Date[m8(0xec9)](), g = b['nGLXd'](setInterval, () => {
                    const m9 = m8;
                    (this[m9(0xb89)] || d[m9(0xeeb)](d[m9(0xfee)](Date[m9(0xec9)](), f), a)) && (d[m9(0x773)](clearInterval, g), d[m9(0x4ce)](c));
                }, 0xfa);
        });
    }
    async ['_connectOnce']() {
        const ma = a0db, a = {
                'upRJg': function (d) {
                    return d();
                },
                'bfzOP': function (d, f) {
                    return d(f);
                },
                'hQhZE': function (d, f) {
                    return d !== f;
                },
                'RvNsZ': ma(0x3fc),
                'HTBMt': ma(0x6f5),
                'ycHrw': function (d, f, g) {
                    return d(f, g);
                },
                'eEini': function (d, f) {
                    return d !== f;
                },
                'kobNP': ma(0x350),
                'yOyAO': function (d, f) {
                    return d(f);
                },
                'vvCCP': ma(0x1047),
                'tgSqr': ma(0x823),
                'NTdKe': ma(0xde4),
                'mTTck': ma(0x3dd),
                'GJaIu': ma(0x7a7),
                'etMGM': function (d, f) {
                    return d(f);
                },
                'YkjaB': ma(0x68a),
                'nwHGC': ma(0xbcf),
                'RaVkq': ma(0xc18),
                'SOMjx': ma(0x746),
                'YjuNe': function (d, f) {
                    return d(f);
                },
                'CSaJR': function (d, f, g) {
                    return d(f, g);
                }
            }, b = a[ma(0x6a6)](a0az, this['hubUrl']);
        if (b)
            throw new Error(b);
        const c = a['YjuNe'](a0ax, this[ma(0x971)]) ? await a['CSaJR'](a0aC, this[ma(0x971)], this[ma(0xa83)]) : this['hubUrl'];
        return this['resolvedHubUrl'] = c, this[ma(0x11d)] = ''['concat'](this[ma(0xebc)] || c, '/')[ma(0xba3)](this[ma(0x3d5)]), new Promise((d, f) => {
            const md = ma, g = {
                    'qjFCU': function (q, r) {
                        const mb = a0b;
                        return a[mb(0x800)](q, r);
                    },
                    'RIGcF': function (q) {
                        const mc = a0b;
                        return a[mc(0x9b9)](q);
                    }
                }, h = a[md(0x6a6)](a0ac, c);
            let i;
            try {
                i = this['_wsFactory'] ? this[md(0xc75)](h) : new a0cR(h);
            } catch (q) {
                return a[md(0x800)](f, q);
            }
            this[md(0xdc8)] = i;
            const j = new Map();
            let k = ![], l = ![], m = null;
            const n = () => {
                    const me = md;
                    m && (g[me(0x6c4)](clearInterval, m), m = null);
                    for (const r of j[me(0x3a1)]())
                        r[me(0xf9c)]();
                    j['clear']();
                }, o = () => {
                    const mf = md;
                    !k && (k = !![], g[mf(0xaa9)](n), g['RIGcF'](d));
                }, p = r => {
                    const mg = md;
                    !k && (k = !![], a[mg(0x9b9)](n), a[mg(0x800)](f, r));
                };
            i['on'](a['YkjaB'], () => {
                const mh = md, r = {
                        't': mh(0x3f9),
                        'v': 0x1,
                        'kname': this[mh(0x3d5)],
                        'version': a0aG['AGENT_VERSION'],
                        'ports': [...this[mh(0x58d)]][mh(0x821)]((s, t) => s - t)
                    };
                r['public_url'] = this[mh(0xebc)] || c, this[mh(0x3a4)] && (r[mh(0x3a4)] = this[mh(0x3a4)]), this['_send'](r);
            }), i['on'](a[md(0x5be)], (r, s) => {
                const mj = md, t = {
                        'kpTLc': function (v, w) {
                            const mi = a0b;
                            return a[mi(0xea2)](v, w);
                        }
                    };
                if (s)
                    return;
                let u;
                try {
                    u = JSON[mj(0xc5f)](r[mj(0x5de)](a[mj(0x7a2)]));
                } catch (v) {
                    return;
                }
                if (!l) {
                    const w = a[mj(0xe1b)][mj(0xf4b)]('|');
                    let x = 0x0;
                    while (!![]) {
                        switch (w[x++]) {
                        case '0':
                            this[mj(0xda7)] = a[mj(0x9b9)](a0aE);
                            continue;
                        case '1':
                            m = a['ycHrw'](setInterval, () => {
                                const mk = mj;
                                if (this[mk(0xb89)] || t[mk(0xe2b)](i[mk(0x55c)], a0cR[mk(0xdab)]))
                                    return;
                                this[mk(0xf58)]({ 't': mk(0xd2c) });
                            }, this[mj(0xcbe)]);
                            continue;
                        case '2':
                            return;
                        case '3':
                            l = !![];
                            continue;
                        case '4':
                            if (a['eEini'](u['t'], a['kobNP']))
                                return;
                            continue;
                        case '5':
                            this[mj(0x52f)] = 0x0;
                            continue;
                        case '6':
                            if (!u['ok']) {
                                a[mj(0x71a)](p, new a0aF(u[mj(0xeec)] || a['vvCCP'], u[mj(0xbcf)] || ''));
                                return;
                            }
                            continue;
                        case '7':
                            this[mj(0xde8)][mj(0xdb7)]('[KMODE3]\x20✅\x20已连接\x20hub\x20'[mj(0xba3)](c, mj(0x4f4))[mj(0xba3)](this[mj(0x3d5)], mj(0xb73))[mj(0xba3)](this[mj(0x11d)], ')'));
                            continue;
                        case '8':
                            this['lastError'] = null;
                            continue;
                        case '9':
                            this['status'] = a[mj(0x9d0)];
                            continue;
                        }
                        break;
                    }
                }
                switch (u['t']) {
                case mj(0xe1f):
                    break;
                case 'req':
                    this[mj(0xb9a)](u)[mj(0x447)](() => {
                    });
                    break;
                case a['NTdKe']: {
                        const y = new a0cT(this, i, u['id'], u);
                        j['set'](u['id'], y), y[mj(0xf5e)]();
                        break;
                    }
                case a[mj(0xc34)]: {
                        const z = j[mj(0xbde)](u['id']);
                        if (z)
                            z[mj(0x826)](u);
                        break;
                    }
                case a[mj(0x867)]: {
                        const A = j[mj(0xbde)](u['id']);
                        A && (j[mj(0x836)](u['id']), A[mj(0x391)](u));
                        break;
                    }
                default:
                    break;
                }
            }), i['on'](a[md(0xfc0)], () => {
                const ml = md;
                this[ml(0xdc8)] = null;
                if (l)
                    o();
                else
                    a['bfzOP'](p, new Error(ml(0x410)));
            }), i['on'](a[md(0xc54)], r => {
                const mm = md;
                if (!l)
                    g[mm(0x6c4)](p, r);
            });
        });
    }
    async [a0db(0xb9a)](a) {
        const mn = a0db, b = {
                'LryPf': mn(0x4c0),
                'vxWuj': function (k, l) {
                    return k(l);
                },
                'mGLeW': 'base64',
                'MCCGs': function (k, l) {
                    return k === l;
                },
                'BYJfJ': mn(0x70b),
                'VQhYo': function (k, l, m) {
                    return k(l, m);
                },
                'xaFzM': mn(0xb39),
                'ybXaY': mn(0x4b4),
                'SAfqv': mn(0x97d)
            }, c = a['id'], d = a[mn(0xaba)] || b[mn(0x85d)], g = b[mn(0xc30)](String, a['method'] || mn(0x369))[mn(0xd09)](), h = a[mn(0xe9e)] || '/', i = a['query'] || '', j = a[mn(0xf1c)] ? Buffer[mn(0x888)](a[mn(0xf1c)], b[mn(0xb68)]) : Buffer[mn(0xfc1)](0x0);
        this['relayCount'] += 0x1;
        try {
            let k, l;
            b['MCCGs'](d, b[mn(0x9e9)]) ? (k = b[mn(0x6d4)](parseInt, a[mn(0x70b)], 0xa) || 0x0, l = a0al(a0af)) : (k = this[mn(0x70b)], l = null);
            const {
                status: m,
                headers: n,
                body: o
            } = await a0av({
                'port': k,
                'whitelist': l,
                'method': g,
                'path': h,
                'query': i,
                'headers': a[mn(0xa56)],
                'body': j,
                'maxBody': this[mn(0xf73)],
                'relayTimeout': this[mn(0x57e)],
                'requestFn': this[mn(0xa83)] || undefined
            });
            this[mn(0xf58)]({
                't': b[mn(0xe59)],
                'id': c,
                'status': m,
                'headers': n,
                'body_b64': o[mn(0x5de)](b['mGLeW'])
            });
        } catch (p) {
            const q = p && p[mn(0x22e)] ? p[mn(0x22e)] : p && b[mn(0xf25)](p[mn(0xeec)], 'body_too_large') ? b[mn(0x734)] : b['SAfqv'];
            this[mn(0x102a)](c, q, String(p && p[mn(0xbcf)] || p)[mn(0x6bb)](0x0, 0x12c));
        }
    }
    [a0db(0xe21)](a, b, c, d, f) {
        const mo = a0db, g = {
                'jtPBu': function (h, i, j, k, l, m, n) {
                    return h(i, j, k, l, m, n);
                }
            };
        return g['jtPBu'](a0ar, a, b, c, d, f, this[mo(0xf73)]);
    }
    [a0db(0x102a)](a, b, c) {
        const mp = a0db, d = { 'BRUug': mp(0x126) };
        this[mp(0xf58)]({
            't': d[mp(0x40d)],
            'id': a,
            'code': b,
            'message': c
        });
    }
}
class a0cT {
    constructor(a, b, c, d) {
        const mq = a0db, g = {
                'URUjN': '/api/ws/terminal',
                'AcYcr': function (i, j) {
                    return i(j);
                },
                'VgowR': mq(0x787)
            };
        this[mq(0x796)] = a, this[mq(0x6d1)] = b, this['sid'] = c, this['path'] = d[mq(0xe9e)] || g['URUjN'], this[mq(0xa5d)] = d[mq(0xa5d)] || '', this[mq(0x70b)] = parseInt(d['port'], 0xa) || 0x0;
        const h = {};
        for (const [i, j] of Object['entries'](g[mq(0xd78)](a0ad, d[mq(0xa56)]))) {
            if (!i[mq(0xe27)]()[mq(0x95c)](g[mq(0xf6e)]))
                h[i] = j;
        }
        this[mq(0xa56)] = h, this['localWs'] = null, this[mq(0x7f2)] = ![], this[mq(0x74b)] = [];
    }
    ['start']() {
        const mr = a0db, a = {
                'LCmug': mr(0x3dd),
                'qOiBa': mr(0x631),
                'UdrgG': mr(0xdba),
                'ftNrx': function (g, h) {
                    return g(h);
                },
                'pCLGE': function (g, h) {
                    return g(h);
                },
                'wkRpl': mr(0xc0f),
                'ZcgNO': function (g, h) {
                    return g + h;
                },
                'fxnbC': mr(0x68a),
                'GjOHE': mr(0xc18)
            };
        if (this[mr(0x70b)] && !a['pCLGE'](a0al, a0af)['includes'](this[mr(0x70b)])) {
            this['stopped'] = !![], this[mr(0x796)][mr(0xf58)]({
                't': a[mr(0xe3b)],
                'id': this[mr(0xa16)],
                'ok': ![],
                'message': mr(0x473)[mr(0xba3)](this[mr(0x70b)], mr(0x360))
            });
            return;
        }
        const b = this[mr(0x70b)] || this[mr(0x796)][mr(0x70b)], c = mr(0x968)[mr(0xba3)](b)[mr(0xba3)](this[mr(0xe9e)])['concat'](this[mr(0xa5d)] ? a[mr(0x8d1)]('?', this[mr(0xa5d)]) : '');
        let d;
        try {
            d = this['mgr'][mr(0xc75)] ? this['mgr'][mr(0xc75)](c) : new a0cR(c, { 'headers': this[mr(0xa56)] });
        } catch (g) {
            this['stopped'] = !![], this[mr(0x796)][mr(0xf58)]({
                't': a['wkRpl'],
                'id': this['sid'],
                'ok': ![],
                'message': a[mr(0x105e)](String, g['message'] || g)['slice'](0x0, 0xc8)
            });
            return;
        }
        this[mr(0x675)] = d;
        let f = ![];
        d['on'](a[mr(0xe99)], () => {
            const ms = mr;
            f = !![], this[ms(0x796)]['_send']({
                't': 'ws_ack',
                'id': this[ms(0xa16)],
                'ok': !![]
            }), this[ms(0xcde)]();
        }), d['on']('message', (h, i) => {
            const mt = mr;
            this[mt(0x796)][mt(0xf58)]({
                't': a[mt(0x148)],
                'id': this[mt(0xa16)],
                'bt': i ? 'bin' : a[mt(0x76c)],
                'data_b64': Buffer[mt(0x888)](h)[mt(0x5de)](a[mt(0xc99)])
            });
        }), d['on'](mr(0x746), h => {
            const mu = mr;
            !f && !this[mu(0x7f2)] && (this['stopped'] = !![], this[mu(0x796)]['_send']({
                't': mu(0xc0f),
                'id': this['sid'],
                'ok': ![],
                'message': a['ftNrx'](String, h[mu(0xbcf)] || h)[mu(0x6bb)](0x0, 0xc8)
            }));
        }), d['on'](a[mr(0x457)], (h, i) => {
            const mv = mr;
            if (this[mv(0x7f2)])
                return;
            this[mv(0x7f2)] = !![], this[mv(0x796)][mv(0xf58)]({
                't': mv(0x7a7),
                'id': this['sid'],
                'ws_code': h || 0x3e8,
                'reason': i ? i[mv(0x5de)]() : 'closed'
            });
        });
    }
    [a0db(0x826)](a) {
        const mw = a0db, b = {
                'sedkM': function (c, d) {
                    return c !== d;
                },
                'EHdZt': function (c, d) {
                    return c === d;
                }
            };
        if (this['stopped'])
            return;
        if (!this[mw(0x675)] || b[mw(0x8f8)](this[mw(0x675)][mw(0x55c)], a0cR[mw(0xdab)])) {
            this[mw(0x675)] && b[mw(0xeb2)](this['localWs'][mw(0x55c)], a0cR[mw(0x558)]) && this['_pendingFromHub']['push'](a);
            return;
        }
        this[mw(0xcde)](), this[mw(0x271)](a);
    }
    [a0db(0xcde)]() {
        const mx = a0db;
        while (this[mx(0x74b)][mx(0xe0a)] && this[mx(0x675)] && this[mx(0x675)][mx(0x55c)] === a0cR[mx(0xdab)]) {
            this['_sendToLocal'](this[mx(0x74b)][mx(0x381)]());
        }
    }
    [a0db(0x271)](a) {
        const my = a0db, b = {
                'jrcsv': function (d, g) {
                    return d === g;
                },
                'Pbenr': my(0xcf3),
                'XTBMY': my(0x3fc)
            }, c = Buffer[my(0x888)](a[my(0xf7a)] || '', my(0xdba));
        if (b['jrcsv'](a['bt'], b[my(0xb3c)]))
            this[my(0x675)][my(0x858)](c, { 'binary': !![] });
        else
            this[my(0x675)][my(0x858)](c[my(0x5de)](b[my(0xa6f)]), { 'binary': ![] });
    }
    ['closeFromHub'](a) {
        const mz = a0db, b = {
                'byfMz': function (c, d) {
                    return c === d;
                },
                'ttIMA': function (c, d) {
                    return c(d);
                }
            };
        this[mz(0x7f2)] = !![];
        if (this[mz(0x675)] && b[mz(0xf04)](this[mz(0x675)][mz(0x55c)], a0cR[mz(0xdab)]))
            try {
                this[mz(0x675)][mz(0xc18)](0x3e8, Buffer[mz(0x888)](b['ttIMA'](String, a[mz(0xa2f)] || '')));
            } catch (c) {
            }
    }
    [a0db(0xf9c)]() {
        const mA = a0db, a = {
                'NZbPJ': function (b, c) {
                    return b !== c;
                }
            };
        this[mA(0x7f2)] = !![];
        if (this[mA(0x675)] && a[mA(0x50e)](this[mA(0x675)][mA(0x55c)], a0cR['CLOSED']))
            try {
                this[mA(0x675)][mA(0xc18)](0x3e9);
            } catch (b) {
            }
    }
}
class a0cU {
    constructor(a) {
        const mB = a0db;
        this[mB(0xfe8)] = new Map(), this[mB(0xde8)] = a || a0R, this[mB(0xc8b)] = null;
    }
    async ['register'](a, b, c, d = a0db(0x832), f = 0x3a98, g = '') {
        const mC = a0db, h = {
                'JDnPM': function (p, q) {
                    return p(q);
                },
                'SgksK': function (p, q) {
                    return p || q;
                },
                'JhajY': mC(0x97a),
                'Uopqb': mC(0x399),
                'SQFbg': function (p, q) {
                    return p instanceof q;
                },
                'hEKpS': 'reconnecting',
                'GfhhJ': mC(0x701),
                'soRQs': mC(0x74a)
            }, i = h[mC(0xe32)](a0a7, b), j = h[mC(0xe32)](a0ay, a);
        if (i)
            return {
                'snapshot': {
                    'kname': h[mC(0x103b)](b, '')[mC(0x290)]()[mC(0xe27)](),
                    'hub': j,
                    'source': d,
                    'tunnel_status': h['JhajY'],
                    'ports': [...c || []][mC(0x821)]((p, q) => p - q)
                },
                'code': h['Uopqb'],
                'message': i
            };
        const k = b['trim']()['toLowerCase']();
        if (this[mC(0xfe8)][mC(0x9db)](k))
            return {
                'snapshot': this[mC(0xfe8)][mC(0xbde)](k)[mC(0x3a2)](),
                'code': mC(0x86e),
                'message': mC(0xe45)
            };
        const l = this['_managerFactory'] ? this[mC(0xc8b)](j, b, a0aG[mC(0x4d8)], c, this[mC(0xde8)], d, (g || '')['trim']()[mC(0xe27)]()) : new a0cS(j, b, a0aG[mC(0x4d8)], c, this['log'], d, h['SgksK'](g, '')['trim']()['toLowerCase']());
        l[mC(0xf5e)]();
        const {
            ok: m,
            err: n
        } = await l[mC(0xf39)](f);
        if (m)
            return this[mC(0xfe8)][mC(0x7fb)](k, l), {
                'snapshot': l[mC(0x3a2)](),
                'code': null,
                'message': null
            };
        if (h['SQFbg'](n, a0aF)) {
            l['stop']();
            const p = l[mC(0x3a2)]();
            return p[mC(0x378)] = h[mC(0xbc8)], {
                'snapshot': p,
                'code': n[mC(0xeec)],
                'message': n[mC(0xbcf)]
            };
        }
        const o = l['snapshot']();
        return o[mC(0x378)] = h[mC(0x50a)], this['items'][mC(0x7fb)](k, l), {
            'snapshot': o,
            'code': h[mC(0xf1d)],
            'message': h[mC(0xe32)](String, n && n[mC(0xbcf)] || h[mC(0xa3f)])
        };
    }
    [a0db(0x324)](a) {
        const mD = a0db, b = {
                'lTDgs': function (g, h) {
                    return g || h;
                }
            }, c = b[mD(0x76e)](a, '')['trim']()[mD(0xe27)](), d = this['items']['get'](c);
        if (!d)
            return null;
        const f = d[mD(0x3a2)]();
        return this['items'][mD(0x836)](c), d[mD(0xf9c)](), f;
    }
    [a0db(0xbde)](a) {
        const mE = a0db, b = {
                'TGeYv': function (c, d) {
                    return c || d;
                }
            };
        return this['items'][mE(0xbde)](b['TGeYv'](a, '')['trim']()[mE(0xe27)]()) || null;
    }
    [a0db(0xc05)]() {
        const mF = a0db;
        return [...this[mF(0xfe8)][mF(0x3a1)]()][mF(0x1031)](a => a['snapshot']());
    }
    [a0db(0x578)]() {
        const mG = a0db;
        for (const a of this[mG(0xfe8)][mG(0x3a1)]())
            a[mG(0xf9c)]();
        this[mG(0xfe8)][mG(0x9c0)]();
    }
}
class a0cV {
    static [a0db(0x9c3)] = ![];
    static [a0db(0xbe2)] = null;
    static [a0db(0xc4b)] = /^[A-Za-z0-9+_\-*$=@,;[/\]]+$/;
    static [a0db(0x460)] = ![];
    static [a0db(0xc45)]() {
        const mH = a0db, a = {
                'ySbsy': function (g, h) {
                    return g < h;
                },
                'MzbMU': mH(0xf08),
                'kCnDM': function (g, h) {
                    return g === h;
                },
                'MeGSV': function (g, h) {
                    return g + h;
                },
                'YZDWq': mH(0x9b6),
                'UEJdR': mH(0x2d8)
            }, b = a0aG[mH(0xc4a)] || '', c = a0aG[mH(0xf08)] || a0aG[mH(0xc4a)] || '', d = [];
        if (a['ySbsy'](b['length'], 0x3))
            d[mH(0xe1c)]('KNAME\x20过短\x20('[mH(0xba3)](b[mH(0xe0a)], mH(0xbb1)));
        if (!this['_SHZAL_NAME_CHARS'][mH(0x983)](b))
            d['push'](mH(0x4b5));
        if (a[mH(0xf78)](c[mH(0xe0a)], 0x8))
            d[mH(0xe1c)](mH(0x20b)[mH(0xba3)](c[mH(0xe0a)], mH(0x54d))[mH(0xba3)](a0aG[mH(0xf08)] ? a[mH(0xca9)] : mH(0xc4a), ')'));
        const f = a[mH(0xb62)](d['length'], 0x0);
        return !f && !this[mH(0x460)] && (this[mH(0x460)] = !![], a0R[mH(0xdb7)](a['MeGSV']('[KMODE]\x20⚠️\x20KMODE=2\x20未生效,\x20条件不满足:\x20'[mH(0xba3)](d[mH(0xbb2)](';\x20'), '\x20'), mH(0x61b)[mH(0xba3)](b || a['YZDWq'], ',\x20KNAME_KEY=')[mH(0xba3)](a0aG[mH(0xf08)] ? mH(0xeb4)['concat'](a0aG[mH(0xf08)][mH(0xe0a)], ')') : '(未设置,\x20缺省复用\x20KNAME)', ')'))), a0R['info'](a[mH(0x538)])), f;
    }
    static [a0db(0x569)]() {
        const mI = a0db, a = {
                'XtgFc': function (b, c) {
                    return b(c);
                },
                'GFQkh': mI(0xf7b)
            };
        return a0aG['DEBUG'] || a[mI(0xb6d)](String, process.env.SHZAL_DEBUG || '')[mI(0xe27)]() === a[mI(0x998)];
    }
    static ['reportShzal'](a, b = null, c = null) {
        const mJ = a0db, d = {
                'kLZHs': function (i, j) {
                    return i + j;
                },
                'iaUfq': mJ(0x7bb),
                'XsvJs': '\x20请求异常:\x20',
                'RIGKV': mJ(0xb23),
                'ErzXv': function (i, j) {
                    return i + j;
                },
                'Qvxzo': mJ(0x1aa),
                'pSWdh': function (i, j) {
                    return i === j;
                },
                'wHUjH': mJ(0x9a1),
                'WJQGa': '\x20(失败)',
                'zAcLF': function (i, j) {
                    return i + j;
                },
                'vjpnQ': function (i, j) {
                    return i === j;
                },
                'ddsgl': function (i, j) {
                    return i(j);
                },
                'Jhqfr': function (i, j) {
                    return i + j;
                },
                'Pfvbl': mJ(0x583),
                'DVIZr': function (i, j) {
                    return i + j;
                },
                'myEZp': function (i, j) {
                    return i !== j;
                },
                'Pdtyu': function (i, j) {
                    return i + j;
                },
                'VqpUB': mJ(0x4cb),
                'bYSPJ': mJ(0x218),
                'MhezQ': mJ(0x77e),
                'qxQEu': mJ(0xf47),
                'xZeXA': function (i, j) {
                    return i > j;
                },
                'HqNaY': mJ(0x475),
                'UbCPF': 'POST',
                'aBdIs': function (i, j) {
                    return i(j);
                },
                'nCjpz': mJ(0xe0b)
            }, f = this[mJ(0x569)](), g = i => {
                const mK = mJ;
                if (f)
                    a0R[mK(0xa19)](d['kLZHs'](mK(0xb1f), i));
            }, h = d[mJ(0xb07)](b, null);
        return new Promise(i => {
            const mL = mJ, j = {
                    'sQYPe': d[mL(0x146)],
                    'Prrne': function (q, r) {
                        return q(r);
                    },
                    'JktJl': function (q, r) {
                        return q + r;
                    },
                    'ghCkM': d[mL(0x677)],
                    'UWNMf': d[mL(0x792)],
                    'wjNhg': function (q, r) {
                        const mM = mL;
                        return d[mM(0x8aa)](q, r);
                    },
                    'eRDLP': function (q, r) {
                        const mN = mL;
                        return d[mN(0x6fc)](q, r);
                    },
                    'TQWuP': d[mL(0x78d)],
                    'HklTp': function (q, r) {
                        return d['pSWdh'](q, r);
                    },
                    'IQAAU': d['wHUjH'],
                    'RcNcG': d[mL(0x110)],
                    'RJBSP': function (q, r) {
                        return d['zAcLF'](q, r);
                    },
                    'QIZwK': mL(0xcbc),
                    'HFXFp': function (q, r) {
                        const mO = mL;
                        return d[mO(0xb07)](q, r);
                    },
                    'Gkxnb': function (q, r) {
                        const mP = mL;
                        return d[mP(0xee5)](q, r);
                    },
                    'OHNQA': function (q, r) {
                        const mQ = mL;
                        return d[mQ(0xb45)](q, r);
                    },
                    'McZkj': function (q, r) {
                        return d['zAcLF'](q, r);
                    },
                    'ZCmcP': function (q, r, s, t, u) {
                        return q(r, s, t, u);
                    },
                    'tQdNP': function (q, r) {
                        return q(r);
                    },
                    'FcYtM': d[mL(0xecf)],
                    'mgSNa': function (q, r) {
                        const mR = mL;
                        return d[mR(0xb07)](q, r);
                    },
                    'OjBBd': function (q, r) {
                        return d['ddsgl'](q, r);
                    },
                    'JrgdM': mL(0xd7c),
                    'sWgoQ': function (q, r) {
                        return d['DVIZr'](q, r);
                    },
                    'JNopw': '上报失败\x20(状态\x20'
                }, k = d['myEZp'](b, null) ? b : a0aG[mL(0xc4a)], l = d[mL(0xe2a)](c, null) ? c : a0aG[mL(0xf08)] || a0aG['KNAME'], m = d[mL(0xca0)](d['VqpUB'], a0k['randomBytes'](0xc)[mL(0x5de)](d[mL(0x195)])), n = [
                    [
                        'c',
                        a
                    ],
                    [
                        'n',
                        k
                    ],
                    [
                        's',
                        l
                    ],
                    [
                        'e',
                        '7d'
                    ]
                ], o = q => {
                    const mS = mL, r = q[mS(0x1031)](([s, t]) => Buffer['from']('--'[mS(0xba3)](m, mS(0x3bc))[mS(0xba3)](s, '\x22\x0d\x0a\x0d\x0a')['concat'](t, '\x0d\x0a')));
                    return r[mS(0xe1c)](Buffer[mS(0x888)]('--'['concat'](m, '--\x0d\x0a'))), Buffer[mS(0xba3)](r);
                }, p = (q, r, s, t) => {
                    const mU = mL, v = {
                            'oyBys': j['sQYPe'],
                            'qssvS': function (y, z) {
                                const mT = a0b;
                                return j[mT(0x648)](y, z);
                            },
                            'Cyisb': function (z, A) {
                                return j['JktJl'](z, A);
                            },
                            'HOVUf': j[mU(0x63a)]
                        }, w = new URL(q), x = a0h['request']({
                            'hostname': w[mU(0xc7a)],
                            'port': w[mU(0x70b)] || 0x1bb,
                            'path': w[mU(0x1e9)] + w[mU(0xac8)],
                            'method': s,
                            'headers': {
                                'Content-Type': 'multipart/form-data;\x20boundary='[mU(0xba3)](m),
                                'Content-Length': r ? r[mU(0xe0a)] : 0x0,
                                'User-Agent': j[mU(0x43e)]
                            }
                        }, y => {
                            const mV = mU;
                            y['resume'](), y['on'](v['oyBys'], () => t(y[mV(0x2f6)]));
                        });
                    x['on'](mU(0x746), y => {
                        const mW = mU;
                        v[mW(0x1037)](g, v[mW(0xafd)](v[mW(0xafd)](v[mW(0xafd)](s, '\x20'), q), v['HOVUf']) + y[mW(0xbcf)]), t(0x0);
                    }), x[mU(0x263)](0x7530, () => x[mU(0x4f2)](new Error('shz.al\x20request\x20timeout')));
                    if (r)
                        x['write'](r);
                    x[mU(0x7bb)]();
                };
            g(d[mL(0x305)](d[mL(0xca0)](d['Pdtyu'](d[mL(0xb45)](d[mL(0x794)], k), d['qxQEu']), d[mL(0x615)](l[mL(0xe0a)], 0x0)), ')'));
            try {
                p(d[mL(0x15b)], o(n), d[mL(0xc43)], q => {
                    const mY = mL, r = {
                            'mMKtQ': function (s, t) {
                                const mX = a0b;
                                return j[mX(0x9f3)](s, t);
                            },
                            'jjIml': function (s, t) {
                                return j['eRDLP'](s, t);
                            },
                            'RQSwu': j[mY(0x3f1)],
                            'tgWCQ': function (s, t) {
                                const mZ = mY;
                                return j[mZ(0x104)](s, t);
                            },
                            'gPtLK': j[mY(0x24e)],
                            'xQqAO': j[mY(0xa4c)],
                            'jNujN': function (s, t) {
                                const n0 = mY;
                                return j[n0(0x648)](s, t);
                            }
                        };
                    j['Prrne'](g, j[mY(0x1032)](j[mY(0x6c0)], q));
                    if (j['HFXFp'](q, 0x199)) {
                        j['Gkxnb'](g, j[mY(0x1ab)](j[mY(0xfa2)](mY(0x213), k), ':*'));
                        const s = n[mY(0xe55)](([t]) => t !== 'n');
                        j[mY(0xc38)](p, mY(0x869)[mY(0xba3)](k, ':')[mY(0xba3)](l), j[mY(0xcc5)](o, s), j[mY(0x816)], t => {
                            const n1 = mY;
                            g(r[n1(0x296)](r[n1(0x1da)](r[n1(0x645)], t), r[n1(0x929)](t, 0xc8) ? r[n1(0x6f6)] : r[n1(0x931)])), r[n1(0xd22)](i, r['tgWCQ'](t, 0xc8));
                        });
                    } else
                        j[mY(0x93f)](q, 0xc8) ? (j[mY(0x44b)](g, j['JrgdM']), i(!![])) : (j[mY(0x648)](g, j['McZkj'](j[mY(0x42e)](j[mY(0xdfc)], q), ')')), j[mY(0xcc5)](i, ![]));
                });
            } catch (q) {
                d[mL(0x789)](g, d[mL(0xd58)](d[mL(0x212)], q['message'])), d['aBdIs'](i, ![]);
            }
        })[mJ(0xc66)](i => {
            const n2 = mJ;
            if (i && h)
                this[n2(0xbe2)] = a;
            return i;
        })[mJ(0x447)](() => ![]);
    }
    static async ['reportDomainChange'](a, b = null, c = null) {
        const n3 = a0db;
        for (let d = 0x1; d <= 0x3; d++) {
            if (await this[n3(0xba9)](a, b, c))
                return;
            d < 0x3 && await new Promise(f => setTimeout(f, 0x3e8 * 0x2 ** d));
        }
    }
    static [a0db(0xe06)](a, b) {
        const n4 = a0db, c = {
                'qdJUJ': function (g, h) {
                    return g + h;
                },
                'rkoAL': n4(0xb1f),
                'DXxGp': n4(0x7bb),
                'KpptZ': function (g, h) {
                    return g(h);
                },
                'RQNaA': 'DELETE\x20请求异常:\x20',
                'jCcMV': function (g, h) {
                    return g(h);
                },
                'PkYev': n4(0x610),
                'hqdfp': n4(0xb23)
            }, d = this[n4(0x569)](), f = g => {
                const n5 = n4;
                if (d)
                    a0R[n5(0xa19)](c[n5(0xb69)](c['rkoAL'], g));
            };
        return new Promise(g => {
            const n6 = n4, h = new URL(n6(0x869)[n6(0xba3)](a, ':')[n6(0xba3)](b)), i = a0h[n6(0xe15)]({
                    'hostname': h[n6(0xc7a)],
                    'port': h[n6(0x70b)] || 0x1bb,
                    'path': h[n6(0x1e9)] + h[n6(0xac8)],
                    'method': c[n6(0x5f8)],
                    'headers': { 'User-Agent': c[n6(0x97f)] }
                }, j => {
                    const n7 = n6;
                    j['resume'](), j['on'](c[n7(0x292)], () => g(j[n7(0x2f6)] === 0xc8));
                });
            i['on']('error', j => {
                const n8 = n6;
                c[n8(0x4d5)](f, c[n8(0xb69)](c[n8(0x9d7)], j[n8(0xbcf)])), c['jCcMV'](g, ![]);
            }), i['setTimeout'](0x7530, () => i[n6(0x4f2)](new Error('shz.al\x20request\x20timeout'))), i[n6(0x7bb)]();
        });
    }
    static [a0db(0x5a6)]() {
        const n9 = a0db, a = [
                process.env.USERPROFILE,
                process.env.HOME
            ];
        for (const b of a) {
            if (b && a0l[n9(0x3f8)](b) && a0l[n9(0x5dd)](b)['isDirectory']())
                return b;
        }
        try {
            return a0p[n9(0x21d)]();
        } catch (c) {
            return process[n9(0x1f4)]();
        }
    }
    static ['resolveDomainFilePath']() {
        const na = a0db, a = {
                'nOpob': function (c, d) {
                    return c > d;
                }
            };
        let b = (a0aG[na(0x80d)] || '')[na(0x290)]();
        if (!b)
            return a0o[na(0xbb2)](this[na(0x5a6)](), 'domain.txt');
        if (b[na(0x95c)](na(0x4a0)))
            b = a[na(0x730)](b[na(0xe0a)], 0x5) ? a0o['join'](this[na(0x5a6)](), b[na(0x6bb)](0x5)[na(0xade)](/^[/\\]+/, '')) : this[na(0x5a6)]();
        else
            b['startsWith']('~') && (b = a0o['resolve'](b[na(0xade)](/^~(?=[/\\]|$)/, this[na(0x5a6)]())));
        return b;
    }
    static [a0db(0xed4)](a) {
        const nb = a0db;
        this['_domain'] = a;
        const b = this[nb(0xcb6)]();
        try {
            a0l[nb(0x699)](a0o[nb(0x383)](a0o[nb(0x534)](b)), { 'recursive': !![] }), a0l[nb(0x1d2)](b, a), a0R[nb(0xdb7)]('[KMODE]\x20📄\x20隧道域名已写入:\x20'['concat'](b));
        } catch (c) {
            a0R['warn'](nb(0x37c)[nb(0xba3)](b, nb(0x35c))['concat'](c[nb(0xbcf)]));
        }
    }
    static ['deleteDomainFile']() {
        const nc = a0db, a = this['resolveDomainFilePath']();
        try {
            a0l[nc(0x3f8)](a) && a0l[nc(0x5dd)](a)[nc(0x211)]() && (a0l[nc(0x264)](a), a0R[nc(0xdb7)](nc(0xfcd)[nc(0xba3)](a)));
        } catch (b) {
            a0R[nc(0xd2f)](nc(0xb15)[nc(0xba3)](a, nc(0x35c))['concat'](b[nc(0xbcf)]));
        }
    }
    static [a0db(0xbc4)]() {
        const nd = a0db;
        !this['_baseinfoHooked'] && (this[nd(0x9c3)] = !![], this[nd(0x706)]());
    }
    static [a0db(0x82a)]() {
        const ne = a0db, a = {
                'SYrTv': '/domain',
                'dUVrL': ne(0x423),
                'cGsFK': ne(0xc18),
                'SWHEK': 'error'
            };
        try {
            const b = a0q[ne(0xa0f)]({
                'input': process[ne(0x613)],
                'terminal': ![]
            });
            b['on'](a[ne(0x78f)], c => {
                const nf = ne;
                c[nf(0x290)]() === a['SYrTv'] && console[nf(0xde8)](this[nf(0xbe2)] || '[KMODE]\x20tunnel\x20domain\x20not\x20ready');
            }), b['on'](a[ne(0x3c4)], () => {
            }), b['on'](a['SWHEK'], () => {
            });
        } catch (c) {
        }
    }
    static [a0db(0xee1)](a) {
        const ng = a0db, b = {
                'XzBqn': ng(0x9a6),
                'xwIUc': function (d, f) {
                    return d === f;
                },
                'cDMeb': function (d, f) {
                    return d === f;
                },
                'RtRlI': function (d, f) {
                    return d + f;
                },
                'qIrGD': function (d, f) {
                    return d + f;
                },
                'xaRDY': '[KMODE]\x20🚀\x20KMODE=2',
                'aldkK': ng(0x160),
                'tffSm': 'kmode',
                'PhUUW': function (d, f) {
                    return d + f;
                },
                'OWbvH': function (d, f) {
                    return d + f;
                },
                'oAzID': function (d, f) {
                    return d + f;
                },
                'TCdNI': ng(0x8f0),
                'TaWAY': ng(0x102f)
            }, c = b[ng(0x5bb)](a0aG['KMODE_QUIC'], !![]);
        if (b['cDMeb'](a0aG[ng(0x9cf)], '2') && this[ng(0xc45)]()) {
            a0R[ng(0xdb7)](b[ng(0xaf2)](b[ng(0x9f7)](b[ng(0x226)] + (c ? 'q' : ''), ':\x20隧道域名将上报至外部平台'), c ? b['aldkK'] : '')), a[ng(0xd11)] = (d, f) => {
                this['reportDomainChange'](f);
            }, a['create'](a0aG[ng(0x4d8)], ![], c, { 'source': b[ng(0xe9c)] })[ng(0xc66)](d => d && d[ng(0x9fc)] ? this[ng(0xba9)](d[ng(0x9fc)]) : undefined)[ng(0x447)](() => {
            });
            return;
        }
        a0R['info'](b[ng(0xc9e)](b[ng(0x683)](b[ng(0x335)](b[ng(0x5e5)], c ? 'q' : ''), b[ng(0x729)]), c ? b[ng(0xdf5)] : '')), a[ng(0xd11)] = (d, f) => {
            const nh = ng;
            this[nh(0xed4)](f);
        }, a[ng(0xce0)](a0aG[ng(0x4d8)], ![], c, { 'source': ng(0x513) })['then'](d => {
            const ni = ng;
            d && d['tunnelDomain'] ? this[ni(0xed4)](d[ni(0x9fc)]) : a0R[ni(0xdb7)](b[ni(0x688)]);
        })['catch'](d => {
            const nj = ng;
            a0R[nj(0xd2f)](nj(0x38d)[nj(0xba3)](d[nj(0xbcf)]));
        }), this['startStdinListener']();
    }
}
const a0cW = a0db(0x79d);
function a0cX(a) {
    const nk = a0db;
    return ''[nk(0xba3)](a0aG[nk(0xc4a)] || '', '-')['concat'](a);
}
function a0cY(a) {
    const nl = a0db;
    return ''[nl(0xba3)](a)['concat'](a0cW);
}
function a0cZ(a, b = null, c = null) {
    const nm = a0db, d = {
            'zSmaY': function (h, i) {
                return h === i;
            },
            'gkxWz': function (h, i) {
                return h === i;
            },
            'TPIpw': function (h, i) {
                return h < i;
            },
            'CUZBh': nm(0x4b5),
            'sxdob': function (h, i) {
                return h(i);
            },
            'wYxug': function (h, i) {
                return h === i;
            },
            'PUbnz': function (h, i) {
                return h(i);
            },
            'CzZIU': function (h, i) {
                return h < i;
            },
            'mEVOk': nm(0x2ee)
        };
    let f;
    if (d['zSmaY'](b, null) || d[nm(0x9d8)](b, undefined)) {
        const h = a0aG[nm(0xc4a)] || '';
        if (d[nm(0xb49)](h[nm(0xe0a)], 0x3))
            return 'KNAME\x20未设置或过短\x20('['concat'](h[nm(0xe0a)], nm(0xecd));
        if (!a0cV[nm(0xc4b)][nm(0x983)](h))
            return d[nm(0xcfa)];
        f = ''['concat'](h, '-')[nm(0xba3)](a);
    } else
        f = d['sxdob'](String, b);
    const g = d[nm(0xd34)](c, null) || d[nm(0xd34)](c, undefined) ? d[nm(0x398)](a0cY, f) : d[nm(0xf5d)](String, c);
    if (d[nm(0x2be)](f[nm(0xe0a)], 0x3))
        return nm(0x85f)[nm(0xba3)](f[nm(0xe0a)], nm(0xbb1));
    if (!a0cV[nm(0xc4b)][nm(0x983)](f))
        return d[nm(0xbe1)];
    if (g[nm(0xe0a)] < 0x8)
        return nm(0xfe1)[nm(0xba3)](g[nm(0xe0a)], nm(0x608));
    return null;
}
let a0d0 = null, a0d1 = null;
const a0d2 = new Promise((a, b) => {
    const nn = a0db, c = {
            'XicsQ': '[WARN]\x20Noise\x20WASM\x20module\x20failed\x20to\x20load:',
            'hommr': function (d) {
                return d();
            },
            'jqabU': function (d, f) {
                return d(f);
            },
            'gEAmm': '[WARN]\x20Exception\x20loading\x20Noise\x20module:'
        };
    try {
        c[nn(0xf24)](a0y, function (d) {
            const no = nn;
            if (!d) {
                a0d1 = new Error(no(0x1c0)), a0R[no(0xd2f)](c[no(0xcca)], a0d1[no(0xbcf)]), c[no(0x5b9)](a);
                return;
            }
            a0d0 = d, a0R[no(0xa19)](no(0x33c)), a();
        });
    } catch (d) {
        a0d1 = d, a0R[nn(0xd2f)](c['gEAmm'], d['message']), c[nn(0x5b9)](a);
    }
});
process['on'](a0db(0xba5), (a, b) => {
    const np = a0db, c = { 'JUwSe': np(0xfc3) };
    a0R[np(0x746)](c[np(0x903)], a);
}), process['on'](a0db(0x6fb), a => {
    const nq = a0db, b = { 'lTrsp': 'Uncaught\x20Exception:' };
    a0R[nq(0x746)](b[nq(0xa25)], a), process[nq(0x790)](0x1);
});
class a0d3 {
    constructor(a, b, c) {
        const nr = a0db, d = { 'EbLWR': '3|1|0|2|5|4|6' }, f = d[nr(0x197)][nr(0xf4b)]('|');
        let g = 0x0;
        while (!![]) {
            switch (f[g++]) {
            case '0':
                this[nr(0xe3c)] = c;
                continue;
            case '1':
                this[nr(0x693)] = b;
                continue;
            case '2':
                this[nr(0xdc2)] = ![];
                continue;
            case '3':
                this[nr(0x199)] = a;
                continue;
            case '4':
                this[nr(0xd0e)] = null;
                continue;
            case '5':
                this['hs'] = null;
                continue;
            case '6':
                this['recvCipher'] = null;
                continue;
            }
            break;
        }
    }
    async ['init']() {
        const ns = a0db, a = {
                'KbcZQ': ns(0x3eb),
                'jEsSz': 'Noise_XX_25519_ChaChaPoly_BLAKE2s',
                'atOLF': ns(0xdba)
            };
        await a0d2;
        if (!a0d0)
            throw a0d1 || new Error(a[ns(0x23f)]);
        const b = a0d0, c = this['isInitiator'] ? b['constants']['NOISE_ROLE_INITIATOR'] : b[ns(0x3ba)]['NOISE_ROLE_RESPONDER'];
        this['hs'] = b[ns(0xc16)](a[ns(0x1ef)], c);
        const d = Buffer['from'](ns(0xef3)), f = this[ns(0x693)] ? Buffer[ns(0x888)](this[ns(0x693)], ns(0xdba)) : null, g = this[ns(0xe3c)] ? Buffer[ns(0x888)](this[ns(0xe3c)], a[ns(0x6f1)]) : null;
        this['hs'][ns(0xc67)](d, f, g, null);
    }
    [a0db(0x8cc)](a) {
        const nt = a0db, b = {
                'Ybtqc': function (d, f) {
                    return d > f;
                },
                'rJYZJ': function (d, f) {
                    return d === f;
                },
                'YIrRz': function (d, f) {
                    return d === f;
                },
                'piOoS': function (d, f) {
                    return d === f;
                }
            };
        if (this[nt(0xdc2)])
            return Buffer['alloc'](0x0);
        const c = a0d0;
        a && b['Ybtqc'](a[nt(0xe0a)], 0x0) && b[nt(0xf7c)](this['hs'][nt(0xd0a)](), c[nt(0x3ba)][nt(0xbd2)]) && this['hs'][nt(0x8d0)](a);
        if (b['YIrRz'](this['hs'][nt(0xd0a)](), c[nt(0x3ba)]['NOISE_ACTION_SPLIT']))
            return this[nt(0x500)](), Buffer[nt(0xfc1)](0x0);
        if (b['piOoS'](this['hs'][nt(0xd0a)](), c[nt(0x3ba)][nt(0x374)])) {
            const d = this['hs'][nt(0x2e8)](new Uint8Array(0x0));
            return b[nt(0x1a3)](this['hs'][nt(0xd0a)](), c[nt(0x3ba)][nt(0xbaa)]) && this[nt(0x500)](), Buffer[nt(0x888)](d);
        }
        return Buffer[nt(0xfc1)](0x0);
    }
    [a0db(0x500)]() {
        const nu = a0db, a = {
                'MltMX': 'base64',
                'dZdUE': function (g, h) {
                    return g === h;
                },
                'wtcLV': nu(0xbc1)
            };
        let b = null;
        try {
            b = this['hs']['GetRemotePublicKey']();
        } catch (g) {
            b = null;
        }
        const c = this[nu(0xe3c)] ? Buffer['from'](this['expectedRemotePubB64'], a[nu(0xc2e)]) : null, d = b && c && a['dZdUE'](b[nu(0xe0a)], c[nu(0xe0a)]) && a0k[nu(0x1062)](Buffer[nu(0x888)](b), c);
        if (!d)
            throw new Error(a[nu(0x8d6)]);
        const f = this['hs']['Split']();
        this[nu(0xd0e)] = f[0x0], this['recvCipher'] = f[0x1], this[nu(0xdc2)] = !![];
        try {
            if (this['hs'])
                this['hs'][nu(0x10b)]();
        } catch (h) {
        }
        this['hs'] = null;
    }
    [a0db(0x496)](a) {
        const nv = a0db, b = { 'zWnas': nv(0xd12) };
        if (!this[nv(0xdc2)])
            throw new Error(b[nv(0x8ef)]);
        const c = new Uint8Array(0x0), d = new Uint8Array(a);
        return Buffer[nv(0x888)](this[nv(0xd0e)][nv(0xadd)](c, d));
    }
    [a0db(0x9c7)](a) {
        const nw = a0db;
        if (!this[nw(0xdc2)])
            throw new Error('握手未完成，无法解密数据');
        const b = new Uint8Array(0x0), c = new Uint8Array(a);
        return Buffer['from'](this[nw(0x463)][nw(0x8ee)](b, c));
    }
    [a0db(0x10b)]() {
        const nx = a0db, a = { 'hEGWT': nx(0xef4) }, b = a['hEGWT'][nx(0xf4b)]('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[nx(0xd0e)] = null;
                continue;
            case '1':
                try {
                    if (this[nx(0x463)])
                        this[nx(0x463)][nx(0x10b)]();
                } catch (d) {
                }
                continue;
            case '2':
                try {
                    if (this[nx(0xd0e)])
                        this[nx(0xd0e)]['free']();
                } catch (f) {
                }
                continue;
            case '3':
                try {
                    if (this['hs'])
                        this['hs']['free']();
                } catch (g) {
                }
                continue;
            case '4':
                this[nx(0x463)] = null;
                continue;
            case '5':
                this['hs'] = null;
                continue;
            }
            break;
        }
    }
}
class a0d4 {
    constructor(a, b, c, d) {
        const ny = a0db, f = { 'sBDmJ': ny(0xe30) }, g = f[ny(0xff6)][ny(0xf4b)]('|');
        let h = 0x0;
        while (!![]) {
            switch (g[h++]) {
            case '0':
                this[ny(0xc2b)] = null;
                continue;
            case '1':
                this[ny(0x1f4)] = c;
                continue;
            case '2':
                this['_onExitCb'] = null;
                continue;
            case '3':
                this['pid'] = 0x0;
                continue;
            case '4':
                this[ny(0x190)] = d || [];
                continue;
            case '5':
                this[ny(0xd4c)] = null;
                continue;
            case '6':
                this[ny(0xaf7)] = a;
                continue;
            case '7':
                this['env'] = b;
                continue;
            }
            break;
        }
    }
    [a0db(0x848)]() {
        const nz = a0db, a = {
                'rvzmJ': function (c, d) {
                    return c || d;
                },
                'KGMiR': function (c, d, f, g) {
                    return c(d, f, g);
                },
                'KTnym': nz(0x1b2),
                'USrAL': nz(0x9da)
            };
        this[nz(0xc2b)] = a[nz(0x101)](a0s, this[nz(0xaf7)], this['args'], {
            'env': this[nz(0xc14)],
            'cwd': this[nz(0x1f4)],
            'windowsHide': !![],
            'stdio': [
                a[nz(0x3c8)],
                'pipe',
                a['KTnym']
            ]
        }), this['pid'] = this[nz(0xc2b)]['pid'] || 0x0;
        const b = this;
        this['proc'][nz(0x1ee)]['on'](a['USrAL'], c => b[nz(0x892)](c)), this[nz(0xc2b)][nz(0xb94)]['on'](a[nz(0x5e3)], c => b[nz(0x892)](c)), this[nz(0xc2b)]['on'](nz(0x790), (c, d) => {
            const nA = nz;
            if (b[nA(0x224)])
                b[nA(0x224)]({
                    'exitCode': c,
                    'signal': a[nA(0x4f5)](d, null)
                });
        });
    }
    [a0db(0x892)](a) {
        const nB = a0db;
        if (this[nB(0xd4c)])
            this[nB(0xd4c)](a[nB(0x5de)](nB(0x582)));
    }
    ['onData'](a) {
        return this['_onDataCb'] = a, {
            'dispose': () => {
                const nC = a0b;
                this[nC(0xd4c)] = null;
            }
        };
    }
    [a0db(0xd74)](a) {
        const nD = a0db;
        return this[nD(0x224)] = a, {
            'dispose': () => {
                this['_onExitCb'] = null;
            }
        };
    }
    ['write'](a) {
        const nE = a0db;
        if (!this[nE(0xc2b)] || !this[nE(0xc2b)][nE(0x613)])
            return;
        try {
            this[nE(0xc2b)][nE(0x613)][nE(0xa93)](a);
        } catch (b) {
        }
    }
    [a0db(0x8b5)]() {
    }
    [a0db(0x116)]() {
        const nF = a0db;
        try {
            if (this['proc'])
                this[nF(0xc2b)][nF(0x116)]();
        } catch (a) {
        }
    }
}
class a0d5 {
    constructor() {
        const nG = a0db, a = { 'GybJb': nG(0xa95) }, b = '0|6|8|11|9|4|10|2|1|7|5|3'['split']('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[nG(0xeda)] = null;
                continue;
            case '1':
                this[nG(0x98b)] = [];
                continue;
            case '2':
                this[nG(0x56d)] = [];
                continue;
            case '3':
                this[nG(0x9ad)] = new a0d3(![], this[nG(0xc88)], this[nG(0xd00)]);
                continue;
            case '4':
                this[nG(0xcc8)] = ![];
                continue;
            case '5':
                this[nG(0xd00)] = a0aG[nG(0xc0c)][nG(0xc50)][nG(0x9e5)];
                continue;
            case '6':
                this[nG(0x47e)] = null;
                continue;
            case '7':
                this[nG(0xc88)] = a0aG[nG(0xc0c)][nG(0xf84)]['private_b64'];
                continue;
            case '8':
                this[nG(0x918)] = null;
                continue;
            case '9':
                this[nG(0x34d)] = ![];
                continue;
            case '10':
                this[nG(0xc24)] = a[nG(0xe4a)];
                continue;
            case '11':
                this[nG(0xa62)] = !![];
                continue;
            }
            break;
        }
    }
    async [a0db(0xfec)]() {
        const nH = a0db, a = {
                'yeMew': function (b, c) {
                    return b === c;
                },
                'XZTLP': nH(0x30e)
            };
        this['requestId'] && a0R[nH(0xdb7)]('['['concat'](this['requestId'], nH(0xcd9)));
        if (this[nH(0xeda)]) {
            process[nH(0x6da)] === 'win32' && this[nH(0xeda)][nH(0xba7)] && this[nH(0x74c)](this[nH(0xeda)][nH(0xba7)]);
            try {
                this[nH(0xeda)][nH(0x116)]();
            } catch (b) {
            }
            this['ptyProcess'] = null;
        }
        if (this['cipher'])
            this['cipher'][nH(0x10b)]();
        if (this[nH(0x47e)])
            try {
                a[nH(0x6ed)](this['websocket'][nH(0x55c)], this[nH(0x47e)][nH(0xdab)]) && this[nH(0x47e)][nH(0xc18)](0x3e8, a[nH(0xe43)]);
            } catch (c) {
            } finally {
                this['websocket'] = null;
            }
    }
    ['_taskkillTree'](a) {
        const nI = a0db, b = {
                'nxfYf': function (c, d, f, g) {
                    return c(d, f, g);
                }
            };
        try {
            b[nI(0x723)](a0r, nI(0xb5e)[nI(0xba3)](a), { 'windowsHide': !![] }, () => {
            });
        } catch (c) {
        }
    }
    ['_handleRawMessage'](a) {
        const nJ = a0db, b = {
                'XxLvv': function (c, d) {
                    return c === d;
                },
                'dPFqR': function (c, d) {
                    return c > d;
                },
                'HxdhM': function (c, d) {
                    return c(d);
                },
                'QCtnG': nJ(0x8d8)
            };
        if (b['XxLvv'](this[nJ(0xc24)], 'handshake')) {
            if (b[nJ(0x8f2)](this[nJ(0x98b)][nJ(0xe0a)], 0x0)) {
                const c = this[nJ(0x98b)][nJ(0x381)]();
                b[nJ(0xf22)](c, a);
            } else
                this['msgQueue']['push'](a);
        } else
            b[nJ(0xe40)](this[nJ(0xc24)], b[nJ(0xb7e)]) && this[nJ(0x55b)](a);
    }
    async [a0db(0xf16)]() {
        const nK = a0db, a = {
                'RuhEI': function (b, c) {
                    return b > c;
                }
            };
        if (a[nK(0x2e3)](this['msgQueue']['length'], 0x0))
            return this[nK(0x56d)]['shift']();
        return new Promise(b => {
            const nL = nK;
            this[nL(0x98b)]['push'](b);
        });
    }
    async ['_doNoiseHandshake'](a) {
        const nM = a0db, b = {
                'SUpyx': function (c, d) {
                    return c(d);
                },
                'QeBZt': nM(0x7ea),
                'kDuYE': function (c, d) {
                    return c > d;
                },
                'arWyY': nM(0x2cf)
            };
        b[nM(0x259)](a, b[nM(0xd5f)]);
        try {
            await this[nM(0x9ad)]['init']();
            const c = await this['_receiveWsBytes'](), d = this[nM(0x9ad)]['processHandshake'](c);
            d && b[nM(0xfd5)](d[nM(0xe0a)], 0x0) && this[nM(0x47e)][nM(0x858)](d);
            const f = await this[nM(0xf16)]();
            this['cipher'][nM(0x8cc)](f);
            if (!this['cipher'][nM(0xdc2)])
                throw new Error(nM(0x2f1));
            b[nM(0x259)](a, b[nM(0xc58)]);
        } catch (g) {
            a(nM(0x685)['concat'](g['message']));
            throw new Error(nM(0x732));
        }
    }
    [a0db(0x8f5)]() {
        const nN = a0db, a = {
                'numib': function (d, f) {
                    return d === f;
                },
                'NlgaN': nN(0x30b),
                'KOfEI': nN(0x18b),
                'SMGSM': nN(0xcd3),
                'ClTwp': nN(0x4c9),
                'drour': nN(0x27d),
                'hJthX': nN(0x2d4),
                'RvznK': nN(0x215),
                'uBGSP': '/bin/ash',
                'sDzjo': '/bin/sh'
            };
        if (a[nN(0x874)](process['platform'], a[nN(0x219)])) {
            const d = process.env.SystemRoot || a['KOfEI'], f = [
                    a0o['join'](d, nN(0x2d4), a[nN(0x9ec)], a[nN(0xa7d)], a[nN(0x2d6)]),
                    process.env.COMSPEC,
                    a0o[nN(0xbb2)](d, a[nN(0xdc6)], nN(0xa05))
                ];
            for (const g of f) {
                if (g && a0l[nN(0x3f8)](g))
                    return g;
            }
            return 'cmd.exe';
        }
        const b = [
            '/bin/bash',
            a[nN(0xf88)],
            a['uBGSP']
        ];
        for (const h of b) {
            if (a0l[nN(0x3f8)](h))
                return h;
        }
        const c = process.env.SHELL;
        if (c && a0l[nN(0x3f8)](c))
            return c;
        return a[nN(0xc1b)];
    }
    async [a0db(0x81a)](a, b, c, d = ![], f = ![]) {
        const nO = a0db, g = {
                'kBDOs': nO(0x849),
                'Qgsjl': nO(0x88b),
                'VESFl': function (i, j) {
                    return i(j);
                }
            };
        this[nO(0x47e)] = a, this[nO(0x918)] = b, this['metaRequested'] = d, this[nO(0xcc8)] = f;
        const h = i => a0R[nO(0xdb7)]('[终端会话\x20'['concat'](b, ']\x20')[nO(0xba3)](i));
        this[nO(0xa62)] = !c, h(this[nO(0xa62)] ? g[nO(0x2b0)] : g[nO(0x7f7)]), a['on'](nO(0xbcf), i => this[nO(0x19d)](i));
        try {
            this[nO(0xa62)] && await this[nO(0x1039)](h), await this[nO(0x2e7)](h);
        } catch (i) {
            g[nO(0x1014)](h, nO(0xb4b)[nO(0xba3)](i[nO(0xbcf)])), await this[nO(0xfec)]();
        }
    }
    async ['_runTerminal'](a) {
        const nP = a0db, b = {
                'ezJrP': function (h, i) {
                    return h === i;
                },
                'Jchxw': nP(0x511),
                'YCgXo': function (h, i) {
                    return h === i;
                },
                'QtrrD': nP(0xaa4),
                'acVte': function (h) {
                    return h();
                },
                'fTNOl': function (h, i) {
                    return h || i;
                },
                'MkztC': nP(0xcbf),
                'SYcNm': function (h, i) {
                    return h(i);
                },
                'luLqZ': nP(0xcef),
                'gNFDL': nP(0x92f),
                'TtAza': nP(0x30b),
                'WgNLk': function (h, i) {
                    return h === i;
                },
                'TpyYW': 'powershell.exe',
                'yGENP': nP(0xe0f),
                'CqzfN': function (h, i) {
                    return h === i;
                },
                'hKrdl': 'unknown',
                'IYrNg': nP(0x8d8),
                'YpCUh': nP(0xc18),
                'VMqSu': function (h, i) {
                    return h(i);
                }
            };
        b[nP(0xe1a)](process['platform'], nP(0x725)) && b[nP(0x5c6)](typeof Bun, b[nP(0x21c)]) && !a0C && !a0D && await b[nP(0x4af)](a0Q);
        if (!a0C) {
            const h = b['fTNOl'](a0D, b[nP(0xf12)]);
            a('❌\x20终端基础设施不可用:\x20'['concat'](h));
            try {
                this[nP(0x47e)]['close'](0x3f3, a0H);
            } catch (i) {
            }
            throw new Error(h);
        }
        const c = this[nP(0x8f5)]();
        b[nP(0x67b)](a, nP(0x477)[nP(0xba3)](c));
        const d = Object[nP(0x1057)]({}, process.env);
        delete d[nP(0xd2b)], d['TERM'] = b[nP(0xb66)];
        if (!d[nP(0x3d7)])
            d[nP(0x3d7)] = b[nP(0xbda)];
        this[nP(0xcc8)] && process[nP(0x6da)] !== b[nP(0xb65)] && (d[nP(0x278)] = '/dev/null');
        const f = this[nP(0xcc8)] && b[nP(0x5c6)](process[nP(0x6da)], b[nP(0xb65)]) && b[nP(0xc01)](a0o[nP(0x32f)](c)[nP(0xe27)](), b['TpyYW']) ? [
                b[nP(0x258)],
                nP(0x3a0),
                nP(0x8cb)
            ] : [], g = b[nP(0x4af)](a0S);
        try {
            const j = {
                'name': b['luLqZ'],
                'cols': 0x50,
                'rows': 0x18,
                'cwd': g,
                'env': d
            };
            if (b[nP(0xedf)](process['platform'], b['TtAza']))
                try {
                    this['ptyProcess'] = a0C[nP(0x848)](c, f, j);
                } catch (k) {
                    b[nP(0x67b)](a, nP(0x4ba)[nP(0xba3)](k[nP(0xbcf)])), this[nP(0xeda)] = new a0d4(c, d, g, f), this[nP(0xeda)]['spawn']();
                }
            else
                this['ptyProcess'] = a0C['spawn'](c, f, j);
            b[nP(0x67b)](a, '🚀\x20终端进程已启动\x20(PID:\x20'[nP(0xba3)](this['ptyProcess'][nP(0xba7)] || b[nP(0xe77)], ')'));
            this[nP(0x34d)] && this[nP(0x1f9)](c);
            this[nP(0xc24)] = b[nP(0xd26)];
            while (this[nP(0x56d)][nP(0xe0a)] > 0x0) {
                const l = this[nP(0x56d)][nP(0x381)]();
                this['_processTerminalMessage'](l);
            }
            this[nP(0xeda)]['onData'](m => {
                const nQ = nP;
                try {
                    let n = Buffer[nQ(0x888)](m, 'utf-8');
                    this[nQ(0xa62)] && this[nQ(0x9ad)] && this[nQ(0x9ad)][nQ(0xdc2)] && (n = this[nQ(0x9ad)][nQ(0x496)](n)), b[nQ(0xe1a)](this[nQ(0x47e)]['readyState'], 0x1) && this[nQ(0x47e)][nQ(0x858)](n);
                } catch (o) {
                }
            }), this[nP(0xeda)][nP(0xd74)](({
                exitCode: m,
                signal: n
            }) => {
                const nR = nP;
                a(nR(0x771)[nR(0xba3)](m, nR(0x853))[nR(0xba3)](n, ')')), this[nR(0xfec)]();
            }), this[nP(0x47e)]['on'](b[nP(0x25f)], () => {
                const nS = nP;
                a(b[nS(0x6db)]), this[nS(0xfec)]();
            });
        } catch (m) {
            b[nP(0x178)](a, nP(0x95a)[nP(0xba3)](m['message'])), await this['cleanup']();
            throw m;
        }
    }
    static [a0db(0x17f)](a) {
        const nT = a0db, b = {
                'ZwmUX': function (d, f) {
                    return d(f);
                },
                'tYDlH': '.exe',
                'iAHSU': function (d, f) {
                    return d || f;
                }
            };
        let c = a0o[nT(0x32f)](b[nT(0x4d3)](String, a || '')[nT(0x290)]())['toLowerCase']();
        if (c['endsWith'](b[nT(0xe5d)]))
            c = c[nT(0x6bb)](0x0, -0x4);
        return b[nT(0xbbe)](c, 'sh');
    }
    static [a0db(0xa82)](a) {
        const nU = a0db, b = {
                'cCqdw': function (c, d) {
                    return c === d;
                },
                'tucMA': function (c, d) {
                    return c(d);
                },
                'bFrSe': function (c, d) {
                    return c === d;
                },
                'moLPX': nU(0x27d),
                'gxwcT': function (c, d) {
                    return c === d;
                },
                'oWKYc': nU(0xa05)
            };
        if (b[nU(0xae2)](process['platform'], nU(0x30b))) {
            const c = a0o[nU(0x32f)](b['tucMA'](String, a || ''))[nU(0xe27)]();
            return b[nU(0xf90)](c, b[nU(0x8a5)]) || b[nU(0xfe6)](c, b[nU(0x85e)]);
        }
        return !![];
    }
    [a0db(0x1f9)](a) {
        const nV = a0db, b = {
                'fzUpS': nV(0x502),
                'OImBe': function (c, d) {
                    return c === d;
                }
            };
        try {
            let c = Buffer[nV(0x888)](JSON['stringify']({
                'type': b[nV(0x5b4)],
                'shell': a0d5[nV(0x17f)](a),
                'path': a,
                'incognito': !!(this[nV(0xcc8)] && a0d5[nV(0xa82)](a))
            }));
            this[nV(0xa62)] && this[nV(0x9ad)] && this[nV(0x9ad)][nV(0xdc2)] && (c = this[nV(0x9ad)][nV(0x496)](c)), this[nV(0x47e)] && b[nV(0x9c4)](this[nV(0x47e)][nV(0x55c)], 0x1) && this[nV(0x47e)][nV(0x858)](c);
        } catch (d) {
        }
    }
    [a0db(0x55b)](a) {
        const nW = a0db, b = {
                'OHKuY': 'utf-8',
                'uGawi': function (c, d) {
                    return c === d;
                },
                'Rlwyw': nW(0xa4a),
                'sTiiT': function (c, d) {
                    return c === d;
                },
                'tZnDI': nW(0x8b5),
                'aQltY': function (c, d) {
                    return c === d;
                },
                'BOSvf': function (c, d) {
                    return c !== d;
                },
                'CMDrp': nW(0xdba)
            };
        if (!this[nW(0xeda)])
            return;
        try {
            const c = Buffer[nW(0x888)](a);
            let d;
            this[nW(0xa62)] ? d = this[nW(0x9ad)][nW(0x9c7)](c) : d = c;
            let f = ![], g = d['toString'](b[nW(0x4e0)]);
            if (g[nW(0x290)]()[nW(0x95c)]('{'))
                try {
                    const h = JSON['parse'](g);
                    f = !![];
                    if (b[nW(0xe24)](h[nW(0xd14)], b['Rlwyw'])) {
                        let i = Buffer[nW(0x888)](JSON[nW(0x62e)]({ 'type': b[nW(0xc8d)] }));
                        if (this[nW(0xa62)])
                            i = this[nW(0x9ad)][nW(0x496)](i);
                        this[nW(0x47e)][nW(0x858)](i);
                        return;
                    }
                    if (b['sTiiT'](h[nW(0xd14)], b[nW(0xa33)])) {
                        this[nW(0xeda)][nW(0x8b5)](h['cols'] || 0x50, h[nW(0x985)] || 0x18);
                        return;
                    }
                    if (b[nW(0xf2b)](h['type'], nW(0x720)) && b[nW(0x1038)](h['data'], undefined)) {
                        let j = h['encoding'] === b[nW(0x9c1)] ? Buffer[nW(0x888)](h[nW(0x9da)], b[nW(0x9c1)])[nW(0x5de)](b[nW(0x4e0)]) : h['data'];
                        this[nW(0xeda)][nW(0xa93)](j);
                        return;
                    }
                } catch (k) {
                    f = ![];
                }
            !f && this[nW(0xeda)][nW(0xa93)](d['toString'](nW(0x582)));
        } catch (l) {
            a0R[nW(0xdb7)](nW(0x2f3)['concat'](this[nW(0x918)], nW(0x89a))[nW(0xba3)](l[nW(0xbcf)]));
            if (this[nW(0xa62)])
                this[nW(0xfec)]();
        }
    }
}
async function a0d6() {
    const nX = a0db, a = {
            'ffhvU': nX(0xee9),
            'voxYp': nX(0x262)
        }, b = await import(a['ffhvU']);
    a0A = b[nX(0x845)];
    const c = await import(a['voxYp']);
    a0B = c[nX(0xcc2)];
}
async function a0d7(a = {}) {
    const nY = a0db, b = {
            'NBNoJ': nY(0x189),
            'PQfan': nY(0xda0),
            'Afqas': nY(0xdd6),
            'zstiE': nY(0xd7e),
            'EiFja': function (c, d) {
                return c === d;
            },
            'kGZrz': '/api/proxy/',
            'kHbBz': nY(0x96c),
            'AgFHv': function (c) {
                return c();
            },
            'cPcPJ': nY(0xc85),
            'nKzBK': nY(0xbb5),
            'fMebf': function (c) {
                return c();
            },
            'nfoeF': function (c, d) {
                return c === d;
            },
            'DHNxh': nY(0x114),
            'ZDGyk': nY(0xc09),
            'IWvPl': function (c) {
                return c();
            },
            'iKMEn': nY(0x566),
            'KWPCN': function (c, d) {
                return c(d);
            },
            'mJdAZ': nY(0x746),
            'sWkMX': function (c, d) {
                return c !== d;
            },
            'JjbRP': function (c, d, f) {
                return c(d, f);
            },
            'lJMAk': function (c, d) {
                return c < d;
            },
            'oRkeV': function (c, d) {
                return c > d;
            },
            'vqSrD': nY(0xcaa),
            'bMIrT': function (c, d) {
                return c === d;
            },
            'artIZ': nY(0xe80),
            'boJNB': nY(0xb9c),
            'upecZ': 'format\x20must\x20be\x20\x27full\x27\x20or\x20\x27short\x27',
            'HaUCu': function (c, d) {
                return c(d);
            },
            'ZxnkQ': function (c, d) {
                return c === d;
            },
            'AVZHj': function (c, d) {
                return c === d;
            },
            'bniif': nY(0x336),
            'kiSYw': nY(0x7e9),
            'UklDv': function (c, d) {
                return c / d;
            },
            'rMUwT': function (c, d) {
                return c - d;
            },
            'yapYt': function (c, d) {
                return c === d;
            },
            'KZkxP': nY(0xad5),
            'suljp': nY(0x751),
            'spZbZ': 'x-file-name',
            'fmKWV': nY(0xe7f),
            'gvZLv': 'x-total-chunks',
            'FCjBB': nY(0xcbd),
            'FSLiF': 'unknown',
            'rFCFE': function (c, d, f) {
                return c(d, f);
            },
            'VHSwT': function (c, d) {
                return c(d);
            },
            'hyIzz': nY(0xb60),
            'MciRj': nY(0x29e),
            'cDfni': nY(0x786),
            'mLBkC': nY(0xc21),
            'gelGO': 'x-dl-enc',
            'jkyuH': function (c, d) {
                return c > d;
            },
            'smJzw': function (c, d) {
                return c <= d;
            },
            'ushfC': nY(0xdba),
            'Vgnvr': nY(0xf7b),
            'ZwMWF': 'path\x20required',
            'DrSXw': function (c, d) {
                return c === d;
            },
            'QkqHY': nY(0x67f),
            'OViQr': function (c, d) {
                return c(d);
            },
            'bJGcW': function (c, d, f) {
                return c(d, f);
            },
            'rRJMc': function (c, d, f) {
                return c(d, f);
            },
            'LOxpH': '无\x20hub\x20注册\x20(KMODE=3\x20或\x20POST\x20/api/hub\x20动态注册)',
            'PjmtE': function (c, d) {
                return c(d);
            },
            'HdUqf': function (c, d) {
                return c(d);
            },
            'uMSMA': 'invalid_hub',
            'UKxMT': nY(0x886),
            'MnuDe': 'dynamic',
            'BZkmE': function (c, d) {
                return c === d;
            },
            'ykHfE': function (c, d) {
                return c === d;
            },
            'DKGJX': function (c) {
                return c();
            },
            'KblHU': function (c, d) {
                return c === d;
            },
            'IHpGB': nY(0x701),
            'wxAkQ': function (c) {
                return c();
            },
            'pXEto': function (c, d) {
                return c === d;
            },
            'NdLcg': function (c, d) {
                return c(d);
            },
            'lwrtg': function (c, d) {
                return c(d);
            },
            'qnOMq': function (c, d) {
                return c(d);
            },
            'ZZUHn': function (c, d) {
                return c !== d;
            },
            'jLSGq': 'invalid_scope',
            'bHeCt': nY(0x53b),
            'Covma': nY(0x676),
            'vMkGx': nY(0xf0e),
            'xHDuY': function (c, d, f) {
                return c(d, f);
            },
            'QtjsA': function (c, d) {
                return c(d);
            },
            'fHqFM': function (c, d) {
                return c !== d;
            },
            'pPGal': function (c, d) {
                return c !== d;
            },
            'feESr': function (c) {
                return c();
            },
            'WncTg': function (c, d) {
                return c || d;
            },
            'PmsuX': nY(0x17e),
            'XirQG': function (c, d) {
                return c > d;
            },
            'MDuqf': function (c, d) {
                return c + d;
            },
            'GcMTi': function (c, d) {
                return c + d;
            },
            'uUkwg': function (c, d) {
                return c * d;
            },
            'alaxu': function (c, d, f, g, h, i) {
                return c(d, f, g, h, i);
            },
            'mNsKF': nY(0x97d),
            'UTRQA': function (c, d) {
                return c === d;
            },
            'wcDsU': nY(0xaf9),
            'zdDBx': function (c, d) {
                return c === d;
            },
            'KYkir': nY(0x4b4),
            'RopjI': function (c, d) {
                return c(d);
            },
            'DcXDc': 'port\x20must\x20be\x20an\x20integer\x20between\x201\x20and\x2065535',
            'loKvy': function (c, d) {
                return c === d;
            },
            'IFcol': nY(0x4c0),
            'vrYwI': function (c, d) {
                return c === d;
            },
            'cyWEJ': function (c, d) {
                return c === d;
            },
            'DLrQo': nY(0x823),
            'DuYPV': nY(0x869),
            'rufYh': function (c, d) {
                return c(d);
            },
            'fmEvq': function (c, d) {
                return c(d);
            },
            'jJGCz': function (c, d) {
                return c === d;
            },
            'wmFrL': function (c, d) {
                return c < d;
            },
            'MTjWC': function (c, d) {
                return c ?? d;
            },
            'PWPGk': function (c, d) {
                return c === d;
            },
            'VrDsq': function (c, d) {
                return c === d;
            },
            'UXxCm': function (c, d) {
                return c === d;
            },
            'FvGgo': function (c, d) {
                return c ?? d;
            },
            'rzlls': nY(0x785),
            'TpwGd': function (c, d) {
                return c === d;
            },
            'ZbQPi': function (c, d) {
                return c === d;
            },
            'OEEXH': function (c, d) {
                return c === d;
            },
            'IuJUU': function (c, d) {
                return c(d);
            },
            'TYGAJ': function (c, d) {
                return c === d;
            },
            'ZTtbt': function (c, d) {
                return c < d;
            },
            'WJEVH': function (c, d) {
                return c > d;
            },
            'PNFFn': function (c, d) {
                return c ?? d;
            },
            'jTrnU': function (c, d) {
                return c === d;
            },
            'LDrNi': nY(0xfff),
            'eVkrj': nY(0xa40),
            'pGceI': nY(0x834),
            'FnIKI': function (c, d) {
                return c === d;
            },
            'Ueran': nY(0x88c),
            'VJlrD': function (c, d) {
                return c(d);
            },
            'szRLU': nY(0x725),
            'PWAKW': nY(0xaa4),
            'gWjSw': function (c) {
                return c();
            },
            'GrIbO': nY(0x131),
            'dolGP': function (c) {
                return c();
            },
            'sOCVc': nY(0x365),
            'xqjUw': nY(0xd90),
            'lMuKV': nY(0x9b8),
            'SkBPp': nY(0x13e),
            'FJQIK': '\x20\x20\x20请检查\x20ECDSA_PUBKEY\x20环境变量或\x20keys/agent_ecdsa_pub.pem\x20是否为合法\x20P-256\x20公钥\x20(PEM\x20或\x2033\x20字节压缩\x20Base64)',
            'OXvjP': nY(0x349),
            'rxHWp': nY(0xce2),
            'foGBx': nY(0x1a9),
            'yfNuy': 'SystemInfoCollector\x20initialized',
            'GJGfN': function (c, d) {
                return c(d);
            },
            'ApFXQ': 'Express\x20app\x20created\x20and\x20expressWs\x20applied',
            'wrcWO': '/api/proxy',
            'fiHjx': '50mb',
            'oBaRR': function (c, d, f) {
                return c(d, f);
            },
            'cxpbz': nY(0x366),
            'jgiOD': '/api/tempkey',
            'tATai': nY(0x950),
            'xmpYF': '/api/run',
            'IRTMh': nY(0x453),
            'TqjlR': '/api/file/authority',
            'NqJpC': '/api/file/cat',
            'pCvZQ': nY(0x80c),
            'BLEIy': nY(0x62f),
            'JkQgw': nY(0xc7e),
            'jJzFW': nY(0xa29),
            'OstBl': nY(0x5fa),
            'RTJgt': '/api/task/onetime',
            'QhBNM': nY(0x5f2),
            'NAYHU': nY(0xe28),
            'qpyLR': nY(0x22a),
            'hAOfh': nY(0x733),
            'UyVWx': nY(0x9bd),
            'eVIbU': function (c, d) {
                return c === d;
            },
            'CNxca': nY(0x2b7),
            'xwHDX': nY(0x288),
            'gOQao': '/api/argo',
            'QrMiZ': nY(0x37d),
            'ukjlL': '/api/proxy/config',
            'lHYOC': nY(0xe4b),
            'qZDyb': '/api/proxy/:port',
            'DHvff': nY(0x9fe),
            'wKest': '/api/proxyws/:port',
            'XkIhw': nY(0xa6d),
            'jQIFW': nY(0xfcc),
            'bqkCD': nY(0x54c),
            'qnVjV': function (c, d, f) {
                return c(d, f);
            },
            'wRLMY': 'SIGINT',
            'kmcpB': nY(0x864),
            'mTZTq': nY(0x9e7)
        };
    try {
        await b[nY(0x3cc)](a0d6), a0R['debug'](b[nY(0xbbc)]), a0aG['merge'](a), a0R['debug']('Validating\x20config...'), a0aG[nY(0x2e2)](), a0R[nY(0xa19)](b[nY(0xcf2)]), a0R[nY(0xa19)](b[nY(0x880)]);
        const c = new a0aO(a0aG[nY(0x47f)], a0aG[nY(0x784)]);
        a0R['debug'](b[nY(0x26c)]);
        !a0aG[nY(0x174)] && !c[nY(0x432)] && (a0R[nY(0x746)]('❌\x20启动熔断:\x20ECDSA\x20公钥缺失或解析失败，非\x20DEBUG\x20模式下拒绝启动'), a0R[nY(0x746)](b['FJQIK']), process[nY(0x790)](0x1));
        a0R[nY(0xa19)](b[nY(0xb34)]);
        const d = new a0aN();
        d['onExpired'] = () => a0aG[nY(0xceb)](), a0R['debug'](b[nY(0x5f0)]), a0R[nY(0xa19)](b['foGBx']);
        const f = new a0aR();
        a0R[nY(0xa19)](b['yfNuy']), a0R[nY(0xa19)](nY(0x577));
        const g = b[nY(0x3cc)](a0f);
        b[nY(0x4de)](a0x, g), a0R[nY(0xa19)](b['ApFXQ']), g[nY(0x3f7)]((r, s, t) => {
            const nZ = nY;
            s[nZ(0x49a)](b[nZ(0x778)], '*'), s[nZ(0x49a)]('Access-Control-Allow-Methods', b[nZ(0xdf7)]), s[nZ(0x49a)](nZ(0x1a4), nZ(0xe7e)), s[nZ(0x49a)](b[nZ(0x801)], b[nZ(0xeac)]);
            if (b['EiFja'](r[nZ(0x694)], nZ(0x591))) {
                if (r[nZ(0xe9e)][nZ(0x95c)](b[nZ(0xab3)]) && !r[nZ(0xa56)][b[nZ(0x915)]])
                    return b[nZ(0xa78)](t);
                return a0aG[nZ(0x174)] && s[nZ(0x7fb)](b[nZ(0x7df)], b['nKzBK']), s[nZ(0x66c)](0xc8)[nZ(0x7bb)]();
            }
            b[nZ(0xbc2)](t);
        }), g[nY(0x3f7)]('/api/proxy', (r, s, t) => {
            const o0 = nY;
            if (b[o0(0x67d)](r[o0(0xe9e)], b[o0(0x2a4)]) || r['path'][o0(0x95c)](b[o0(0x1cc)]))
                return b['IWvPl'](t);
            a0f[o0(0x539)]({
                'type': () => !![],
                'limit': Math['max'](0x1, a0aG[o0(0xda5)])
            })(r, s, t);
        }), g[nY(0x3f7)](b[nY(0x40c)], (r, s, t, u) => {
            const o1 = nY;
            if (r && (b[o1(0x67d)](r['type'], b[o1(0x6ab)]) || b['nfoeF'](r[o1(0x66c)], 0x19d)))
                return t[o1(0x66c)](0x19d)[o1(0xf91)]({
                    'status': o1(0x746),
                    'code': o1(0x4b4),
                    'message': o1(0x9ff)[o1(0xba3)](a0aG[o1(0xda5)], '\x20字节)')
                });
            b[o1(0xd92)](u, r);
        }), g[nY(0x3f7)](a0f[nY(0x237)]({
            'type': r => r[nY(0xe9e)] !== nY(0x62f),
            'limit': b[nY(0xea8)]
        })), g[nY(0x3f7)](a0f[nY(0x8af)]({ 'extended': !![] })), g[nY(0x3f7)](b[nY(0xb4c)](a0aQ, c, d)), a0R[nY(0xa19)](nY(0x1059)), g['get'](b[nY(0x26d)], async (r, s) => {
            const o2 = nY;
            try {
                const t = await a0aG['getBaseInfoP'](), u = await a0aG[o2(0x621)](t[o2(0xe10)] || ''), v = await a0aG[o2(0x142)](), w = a0aR[o2(0xad9)](t, u, v);
                r[o2(0x48e)] === !![] ? (w[o2(0x9fb)] = a0aG[o2(0x66d)], w[o2(0xb7a)] = a0aG[o2(0x781)]) : (w[o2(0x9fb)] = null, w[o2(0xb7a)] = null), s['json'](w), a0aG[o2(0x9cf)] === '1' && a0cV[o2(0xbc4)]();
            } catch (x) {
                s[o2(0x66c)](0x1f4)['json']({
                    'status': b[o2(0xdbd)],
                    'message': x['message']
                });
            }
        }), g['get'](b['jgiOD'], (r, s) => {
            const o3 = nY;
            let t = a0aG[o3(0x81c)];
            if (b['sWkMX'](r[o3(0xa5d)][o3(0xee0)], undefined)) {
                const y = b['JjbRP'](parseInt, r['query']['ttl'], 0xa);
                if (Number[o3(0xddf)](y) || b['lJMAk'](y, 0x1) || b['oRkeV'](y, a0aG[o3(0xefc)]))
                    return s[o3(0x66c)](0x1a6)[o3(0xf91)]({ 'error': o3(0x9bb)['concat'](a0aG[o3(0xefc)]) });
                t = y;
            }
            const u = typeof r[o3(0xa5d)][o3(0xd70)] === b[o3(0x52e)] ? r[o3(0xa5d)][o3(0xd70)][o3(0x290)]()[o3(0xe27)]() : '';
            let v;
            if (b[o3(0x9ce)](u, '') || u === b[o3(0x6cf)])
                v = 'full';
            else {
                if (b['bMIrT'](u, b[o3(0x255)]))
                    v = b[o3(0x255)];
                else
                    return s[o3(0x66c)](0x1a6)[o3(0xf91)]({ 'error': b[o3(0x71f)] });
            }
            const w = d[o3(0x7b6)](t), x = z => new Date(z * 0x3e8)['toISOString']()['replace'](o3(0x976), 'Z');
            s['json']({
                'status': 'ok',
                'key_id': w['key_id'],
                'ttl_seconds': w[o3(0x627)],
                'created_at': b['HaUCu'](x, w['created_at']),
                'expires_at': b['HaUCu'](x, w[o3(0x105b)]),
                'ecdsa': b[o3(0x227)](v, b['boJNB']) ? {
                    'private_key': w['ecdsa_private_hex'],
                    'public_key': w[o3(0xfc4)]
                } : {
                    'private_key': w[o3(0x1020)][o3(0x290)](),
                    'public_key': w[o3(0xd86)][o3(0x290)]()
                },
                'ecies': b['AVZHj'](v, b[o3(0x255)]) ? {
                    'private_key': w['ecies_private_key'],
                    'public_key': w[o3(0xa00)]
                } : {
                    'private_key': w[o3(0xd8e)],
                    'public_key': w['ecies_public_key']
                }
            });
        }), g['get'](b['tATai'], async (r, s) => {
            const o4 = nY, t = {
                    'WlOxv': b['bniif'],
                    'Olnde': b[o4(0xea9)],
                    'TRUpZ': function (u, v) {
                        const o5 = o4;
                        return b[o5(0xa11)](u, v);
                    }
                };
            try {
                const u = Math['floor'](b[o4(0xa11)](Date[o4(0xec9)](), 0x3e8));
                !a0aG[o4(0x3f4)] || b[o4(0xe73)](b['rMUwT'](u, a0aG[o4(0x1e3)]), a0aG[o4(0xc46)]) ? (!a0aG[o4(0x28e)] && (a0aG['_status_fetch_promise'] = f[o4(0x67a)]()[o4(0xc66)](w => {
                    const o6 = o4, x = t[o6(0xcad)][o6(0xf4b)]('|');
                    let y = 0x0;
                    while (!![]) {
                        switch (x[y++]) {
                        case '0':
                            a0R[o6(0xa19)](t[o6(0x33a)]);
                            continue;
                        case '1':
                            return w;
                        case '2':
                            a0aG[o6(0x1e3)] = Math['floor'](t['TRUpZ'](Date['now'](), 0x3e8));
                            continue;
                        case '3':
                            a0aG[o6(0x3f4)] = w;
                            continue;
                        case '4':
                            a0aG['_status_fetch_promise'] = null;
                            continue;
                        }
                        break;
                    }
                })[o4(0x447)](w => {
                    const o7 = o4;
                    a0aG[o7(0x28e)] = null;
                    throw w;
                })), await a0aG[o4(0x28e)]) : a0R['debug'](o4(0xfeb));
                const v = { ...a0aG[o4(0x3f4)] };
                s['json'](v);
            } catch (w) {
                s[o4(0x66c)](0x1f4)[o4(0xf91)]({
                    'status': b[o4(0xdbd)],
                    'message': w[o4(0xbcf)]
                });
            }
        });
        const h = async (r, s) => {
            const o8 = nY;
            try {
                let t = null;
                if (b[o8(0x227)](typeof r[o8(0x1cd)], o8(0xcaa)))
                    t = r[o8(0x1cd)][o8(0x290)]();
                else
                    r[o8(0x1cd)] && b[o8(0xc62)](typeof r['body'], b['KZkxP']) && (t = r['body'][o8(0xf02)] || '');
                if (!t)
                    return s[o8(0x66c)](0x190)[o8(0xf91)]({
                        'status': b[o8(0xdbd)],
                        'message': b['suljp']
                    });
                const u = await a0aS[o8(0x91c)](t, {
                    'cwd': r['body'][o8(0x1f4)],
                    'env': r[o8(0x1cd)][o8(0xc14)],
                    'timeout': a0aG[o8(0xf6b)]
                });
                s['json'](u);
            } catch (v) {
                s[o8(0x66c)](0x1f4)[o8(0xf91)]({
                    'status': o8(0x746),
                    'message': v[o8(0xbcf)]
                });
            }
        };
        g[nY(0x1fb)](nY(0x7e0), h);
        for (const r of [
                nY(0x1b5),
                b[nY(0xde0)],
                b[nY(0xef5)]
            ]) {
            g[nY(0x1fb)](r, h);
        }
        g[nY(0x1fb)]('/api/file/list', async (s, t) => {
            const o9 = nY;
            try {
                const u = await a0aX[o9(0xf8a)](s[o9(0x1cd)][o9(0xe9e)], s['body'][o9(0x1055)]);
                t[o9(0xf91)]({
                    'status': 'ok',
                    'count': u[o9(0xe0a)],
                    'files': u
                });
            } catch (v) {
                t[o9(0x66c)](0x1f4)[o9(0xf91)]({
                    'status': b[o9(0xdbd)],
                    'message': v[o9(0xbcf)]
                });
            }
        }), g['post'](b[nY(0x7b5)], async (s, t) => {
            const oa = nY;
            try {
                const u = await a0aX[oa(0x105f)](s[oa(0x1cd)][oa(0xc42)] || []);
                t[oa(0xf91)]({
                    'status': 'ok',
                    'files': u
                });
            } catch (v) {
                t[oa(0x66c)](0x1f4)[oa(0xf91)]({
                    'status': b[oa(0xdbd)],
                    'message': v[oa(0xbcf)]
                });
            }
        }), g[nY(0xe8d)](b['TqjlR'], async (s, t) => {
            const ob = nY;
            try {
                const u = s[ob(0x1cd)][ob(0xc28)] || {}, v = s[ob(0x1cd)][ob(0x1055)] === !![], w = await a0aX[ob(0x549)](u, v);
                t[ob(0xf91)](w);
            } catch (x) {
                t[ob(0x66c)](0x1f4)[ob(0xf91)]({
                    'status': b['mJdAZ'],
                    'message': x['message']
                });
            }
        }), g[nY(0x1fb)](b[nY(0xfc9)], async (s, t) => {
            const oc = nY;
            try {
                const u = await a0aX[oc(0xa9a)](s['body'][oc(0xe9e)]);
                t[oc(0xf91)](u);
            } catch (v) {
                t[oc(0x66c)](0x1f4)[oc(0xf91)]({
                    'status': oc(0x746),
                    'message': v[oc(0xbcf)]
                });
            }
        }), g['post'](b[nY(0x158)], async (s, t) => {
            const od = nY;
            try {
                const u = await a0aX[od(0x43f)](s[od(0x1cd)][od(0xe9e)], s['body'][od(0x8e0)], s['body'][od(0xbbb)], s['body'][od(0x204)], s['body'][od(0x87c)]);
                t[od(0xf91)](u);
            } catch (v) {
                t['status'](0x1f4)[od(0xf91)]({
                    'status': b[od(0xdbd)],
                    'message': v[od(0xbcf)],
                    'reason': a0aV(v)
                });
            }
        }), g['post'](b[nY(0xc56)], a0f[nY(0x539)]({
            'type': b[nY(0xa84)],
            'limit': '50mb'
        }), async (s, t) => {
            const oe = nY;
            try {
                const u = b['KWPCN'](decodeURIComponent, s[oe(0xa56)][oe(0xe05)] || ''), v = decodeURIComponent(s[oe(0xa56)][b[oe(0x1051)]] || ''), w = s[oe(0xa56)][b['fmKWV']], x = s['headers'][b[oe(0xd72)]];
                if (!u || !v)
                    return t[oe(0x66c)](0x190)[oe(0xf91)]({
                        'status': oe(0x746),
                        'completed': ![],
                        'message': b[oe(0x4fa)],
                        'reason': b[oe(0x7c0)]
                    });
                const y = w !== undefined ? b[oe(0xdbe)](parseInt, b[oe(0x972)](String, w), 0xa) : null, z = b[oe(0xd4f)](x, undefined) ? b[oe(0xdbe)](parseInt, b[oe(0x8f9)](String, x), 0xa) : null, A = s[oe(0x1cd)];
                if (!Buffer[oe(0x85a)](A))
                    return t['status'](0x190)[oe(0xf91)]({
                        'status': oe(0x746),
                        'completed': ![],
                        'message': b[oe(0x920)],
                        'reason': b[oe(0x7c0)]
                    });
                const B = await a0aX[oe(0xf03)](u, v, A, y, z);
                t[oe(0xf91)](B);
            } catch (C) {
                t[oe(0x66c)](0x1f4)[oe(0xf91)]({
                    'status': b['mJdAZ'],
                    'completed': ![],
                    'message': C[oe(0xbcf)],
                    'reason': a0aV(C)
                });
            }
        }), g[nY(0x1fb)]('/api/file/download', async (s, t) => {
            const of = nY;
            try {
                const u = await a0aX['downloadFile'](s['body'][of(0xe9e)]);
                t[of(0x7fb)](b[of(0x69c)], u['size'][of(0x5de)]()), t['set'](of(0x8c6), u[of(0xe9e)]), t[of(0x7fb)](b[of(0xd40)], b[of(0xa84)]);
                if (!a0aG[of(0x174)] && s[of(0x49a)](b[of(0x7eb)]) === '1' && b[of(0x344)](a0aG['DOWNLOAD_ENCRYPT_MAX'], 0x0) && b[of(0x77f)](u[of(0x428)], a0aG[of(0x94c)]))
                    try {
                        const v = c[of(0xfe5)](u[of(0xbbb)], Buffer[of(0x888)](a0aG[of(0x66d)], b[of(0x3be)]));
                        return t[of(0x7fb)](b[of(0x7df)], b[of(0xd20)]), t[of(0x858)](v);
                    } catch (w) {
                        return t[of(0x66c)](0x1f4)[of(0xf91)]({
                            'status': b[of(0xdbd)],
                            'message': 'Download\x20encryption\x20failed'
                        });
                    }
                return t[of(0x858)](u[of(0xbbb)]);
            } catch (x) {
                t['status'](0x1f4)[of(0xf91)]({
                    'status': of(0x746),
                    'message': x[of(0xbcf)]
                });
            }
        }), g[nY(0x836)](nY(0x80c), async (s, t) => {
            const og = nY;
            try {
                let u = s[og(0x1cd)][og(0xc42)];
                if (!u || !Array[og(0xb36)](u)) {
                    u = [];
                    if (s[og(0x1cd)][og(0xe9e)])
                        u[og(0xe1c)](s[og(0x1cd)]['path']);
                    if (s[og(0x1cd)][og(0xcd8)])
                        u[og(0xe1c)](s[og(0x1cd)][og(0xcd8)]);
                }
                const v = await a0aX[og(0x523)](u);
                t['json']({
                    'status': 'ok',
                    'results': v
                });
            } catch (w) {
                t[og(0x66c)](0x1f4)[og(0xf91)]({
                    'status': b[og(0xdbd)],
                    'message': w[og(0xbcf)]
                });
            }
        }), g[nY(0xe8d)](nY(0x80c), async (s, t) => {
            const oh = nY;
            try {
                const u = s[oh(0x1cd)] || {}, v = await a0aX['moveFiles'](u['move_map'] || u);
                t['json'](a0aX[oh(0xb52)](v));
            } catch (w) {
                t['status'](0x1f4)[oh(0xf91)]({
                    'status': b[oh(0xdbd)],
                    'message': w[oh(0xbcf)],
                    'reason': b[oh(0x8f9)](a0aV, w)
                });
            }
        }), g['post'](b[nY(0xacc)], async (s, t) => {
            const oi = nY;
            try {
                const u = await a0aX[oi(0xf79)](s[oi(0x1cd)] || {});
                t[oi(0xf91)](a0aX[oi(0xb52)](u));
            } catch (v) {
                t['status'](0x1f4)[oi(0xf91)]({
                    'status': b['mJdAZ'],
                    'message': v[oi(0xbcf)],
                    'reason': b['HaUCu'](a0aV, v)
                });
            }
        }), g[nY(0x1fb)](nY(0xe48), async (s, t) => {
            const oj = nY;
            try {
                const u = await a0aX[oj(0xe7c)](s[oj(0x1cd)][oj(0xe9e)]);
                t[oj(0xf91)](u);
            } catch (v) {
                t[oj(0x66c)](0x1f4)[oj(0xf91)]({
                    'status': oj(0x746),
                    'message': v[oj(0xbcf)],
                    'reason': b[oj(0x8f9)](a0aV, v)
                });
            }
        }), g[nY(0x1fb)](b[nY(0xfba)], async (s, t) => {
            const ol = nY;
            try {
                const u = s[ol(0x1cd)] || {};
                if (!u[ol(0xe9e)])
                    return t[ol(0x66c)](0x190)[ol(0xf91)]({
                        'error': b[ol(0xfb1)],
                        'reason': b['FSLiF']
                    });
                if (!Array[ol(0xb36)](u[ol(0xfe8)]) || b[ol(0xf89)](u[ol(0xfe8)][ol(0xe0a)], 0x0))
                    return t[ol(0x66c)](0x190)[ol(0xf91)]({
                        'error': b[ol(0x759)],
                        'reason': b['FSLiF']
                    });
                const v = await a0aX[ol(0xdaf)](u[ol(0xe9e)], u['items'], !!u[ol(0xaae)]);
                t[ol(0xf91)](v);
            } catch (w) {
                t['status'](w[ol(0x66c)] || 0x1f4)[ol(0xf91)]({
                    'status': ol(0x746),
                    'error': w['message'],
                    'message': w[ol(0xbcf)],
                    'reason': w[ol(0xa2f)] || a0aV(w)
                });
            }
        }), g[nY(0x1fb)](b[nY(0xc3f)], async (s, t) => {
            const om = nY;
            try {
                const u = s['body'] || {};
                if (!u[om(0xe9e)])
                    return t[om(0x66c)](0x190)[om(0xf91)]({
                        'error': b['ZwMWF'],
                        'reason': b[om(0x7c0)]
                    });
                const v = await a0aX['unzipArchive'](u[om(0xe9e)], u[om(0xd4b)], u[om(0xeb5)] !== ![], Array[om(0xb36)](u[om(0xccf)]) ? u['entries'] : null);
                t[om(0xf91)](v);
            } catch (w) {
                t[om(0x66c)](w[om(0x66c)] || 0x1f4)[om(0xf91)]({
                    'status': b[om(0xdbd)],
                    'error': w[om(0xbcf)],
                    'message': w[om(0xbcf)],
                    'reason': w[om(0xa2f)] || b[om(0x86b)](a0aV, w)
                });
            }
        }), g[nY(0xbde)](b[nY(0xcfb)], (s, t) => {
            const on = nY;
            t[on(0xf91)](a0aZ[on(0x130)]());
        }), g['post'](b[nY(0xcfb)], async (s, t) => {
            const oo = nY;
            try {
                const u = await a0aZ[oo(0x4dc)](s['body']);
                t[oo(0xf91)](u);
            } catch (v) {
                t['status'](v[oo(0x66c)] || 0x1f4)['json']({
                    'status': oo(0x746),
                    'message': v[oo(0xbcf)]
                });
            }
        }), g[nY(0xbde)](b[nY(0xdf1)], (s, t) => {
            const op = nY;
            t[op(0xf91)](a0aZ['getCronTasks']());
        }), g[nY(0x1fb)](b['QhBNM'], (s, t) => {
            const oq = nY;
            try {
                const u = a0aZ[oq(0xe2d)](s[oq(0x1cd)]);
                t[oq(0xf91)](u);
            } catch (v) {
                t[oq(0x66c)](0x1f4)[oq(0xf91)]({
                    'status': b[oq(0xdbd)],
                    'message': v[oq(0xbcf)]
                });
            }
        }), g[nY(0xbde)]('/api/task/status', (s, t) => {
            const or = nY;
            t[or(0xf91)](a0aZ['getTaskStatus']());
        }), g[nY(0xbde)](b[nY(0x841)], (s, t) => {
            const ot = nY;
            let u = b[ot(0xad6)](parseInt, s['query'][ot(0x247)], 0xa) || 0x32;
            u = Math[ot(0x8f3)](Math[ot(0x430)](u, 0x1), 0x64), t['json'](a0aZ[ot(0xd3f)](u));
        }), g[nY(0xbde)](b[nY(0xbb4)], (s, t) => {
            const ou = nY;
            let u = b[ou(0x33e)](parseInt, s[ou(0xa5d)][ou(0x247)], 0xa) || 0x32;
            u = Math[ou(0x8f3)](Math[ou(0x430)](u, 0x1), 0x64), t[ou(0xf91)](a0aZ['getCronLogs'](u));
        }), g[nY(0x836)](b['NAYHU'], (s, t) => {
            const ov = nY;
            t[ov(0xf91)](a0aZ['clearOnetimeLogs']());
        }), g[nY(0x836)](nY(0x22a), (s, t) => {
            const ow = nY;
            t[ow(0xf91)](a0aZ[ow(0x921)]());
        }), g[nY(0xbde)](b[nY(0xfe9)], (s, t) => {
            const ox = nY;
            t['json'](a0aZ[ox(0x249)]());
        }), g[nY(0x1fb)](b['UyVWx'], async (s, t) => {
            const oy = nY;
            try {
                const u = await a0aZ[oy(0xbc5)]();
                t[oy(0xf91)](u);
            } catch (v) {
                t[oy(0x66c)](0x1f4)[oy(0xf91)]({
                    'status': b[oy(0xdbd)],
                    'message': v['message']
                });
            }
        });
        const i = {
                'debug': (...s) => a0R['debug'](s[nY(0xbb2)]('\x20')),
                'info': (...s) => a0R['info'](s[nY(0xbb2)]('\x20')),
                'warning': (...s) => a0R[nY(0xd2f)](s['join']('\x20'))
            }, j = new a0cQ(i), k = new a0cU(i), l = [];
        let m = null;
        if (b[nY(0x104a)](a0aG[nY(0x9cf)], '3')) {
            const s = b[nY(0xa69)](a0a7, a0aG['KNAME']);
            if (!a0aG[nY(0xbe6)])
                a0R['warn']('[KMODE3]\x20⚠️\x20KHUB\x20未设置,\x20KMODE=3\x20未生效\x20(本地服务照常)');
            else {
                if (s)
                    a0R[nY(0xd2f)](nY(0xab0)['concat'](s, ',\x20KMODE=3\x20未生效\x20(本地服务照常)'));
                else {
                    !a0aG[nY(0x955)][nY(0xe0a)] && a0R[nY(0xdb7)](b[nY(0xaa0)]);
                    const t = new a0cS(a0aG[nY(0xbe6)], a0aG[nY(0xc4a)], a0aG[nY(0x4d8)], a0aG[nY(0x955)], i, b[nY(0xf64)], a0aG[nY(0x353)]);
                    k[nY(0xfe8)][nY(0x7fb)](a0aG[nY(0xc4a)]['trim']()[nY(0xe27)](), t), m = t;
                }
            }
        }
        const n = () => {
            const oz = nY;
            return a0aY[oz(0xb2d)](k[oz(0xc05)]()['map'](u => ({
                'hub': u[oz(0x3ce)],
                'kname': u['kname'],
                'ports': u[oz(0x58d)],
                'group': u[oz(0x3a4)]
            })));
        };
        g[nY(0xbde)](b[nY(0xb3e)], (u, v) => {
            const oA = nY, w = j[oA(0xc05)]();
            v[oA(0xf91)]({
                'status': 'ok',
                'count': w[oA(0xe0a)],
                'tunnels': w
            });
        }), g['get']('/api/hub', (u, v) => {
            const oB = nY, w = k[oB(0xc05)]();
            if (!m && b[oB(0x9ce)](w['length'], 0x0))
                return v[oB(0xf91)]({
                    'status': 'ok',
                    'enabled': ![],
                    'message': b[oB(0xbcd)]
                });
            v[oB(0xf91)]({
                'status': 'ok',
                'enabled': b[oB(0xe73)](w[oB(0xe0a)], 0x0),
                'tunnel': m ? m[oB(0x3a2)]() : null,
                'registrations': w
            });
        }), g[nY(0x1fb)](b['QrMiZ'], async (u, v) => {
            const oC = nY, w = b[oC(0x431)](a0cP, u[oC(0x1cd)]) || {}, x = b[oC(0x672)](a0ay, w[oC(0x3ce)]);
            if (!/^https?:\/\//i['test'](x))
                return v[oC(0x66c)](0x1a6)['json']({
                    'status': b['mJdAZ'],
                    'code': b[oC(0x5ca)],
                    'message': b[oC(0x83c)]
                });
            const y = Array['isArray'](w[oC(0x58d)]) ? w['ports']['filter'](E => Number[oC(0x299)](E) && E >= 0x1 && E <= 0xffff) : [], z = b[oC(0x431)](a0ab, w['group']);
            if (z)
                return v[oC(0x66c)](0x1a6)['json']({
                    'status': oC(0x746),
                    'code': 'invalid_group',
                    'message': z
                });
            const {
                snapshot: A,
                code: B,
                message: C
            } = await k[oC(0x3f9)](x, String(w[oC(0x3d5)] || ''), y, b[oC(0xf29)], 0x3a98, b['KWPCN'](String, w[oC(0x3a4)] || '')['trim']()['toLowerCase']());
            (b[oC(0x6d7)](B, null) || B === oC(0x701)) && (y[oC(0xe0a)] && (b[oC(0xdbe)](a0ao, a0af, y), a0aY[oC(0x568)](b[oC(0xbc2)](a0ak))));
            if (b[oC(0x63c)](B, null)) {
                const E = b[oC(0x35b)](n);
                return v[oC(0xf91)]({
                    'status': 'ok',
                    'persisted': E,
                    'registration': A
                });
            }
            if (b[oC(0xc3c)](B, b[oC(0xc8e)])) {
                const F = b[oC(0xb14)](n);
                return v[oC(0x66c)](0x1f4)[oC(0xf91)]({
                    'status': b['mJdAZ'],
                    'persisted': F,
                    'code': B,
                    'message': C,
                    'registration': A
                });
            }
            const D = b[oC(0x7cf)](B, oC(0x86e)) || B === b[oC(0x6cf)] ? 0x199 : 0x1a6;
            v['status'](D)[oC(0xf91)]({
                'status': b[oC(0xdbd)],
                'persisted': ![],
                'code': B,
                'message': C,
                'registration': A
            });
        }), g[nY(0x836)](b['QrMiZ'], (u, v) => {
            const oD = nY, w = a0cP(u[oD(0x1cd)]) || {}, x = b[oD(0x431)](String, w[oD(0x3d5)] || ''), y = k['unregister'](x);
            if (!y)
                return v[oD(0x66c)](0x194)['json']({
                    'status': oD(0x746),
                    'message': oD(0xc1a)[oD(0xba3)](x, '\x20未注册')
                });
            const z = n();
            v[oD(0xf91)]({
                'status': 'ok',
                'persisted': z,
                'removed': y
            });
        }), g[nY(0xbde)](b['ukjlL'], (u, v) => {
            const oE = nY, w = a0aY[oE(0x60f)];
            v[oE(0xf91)]({
                'status': 'ok',
                'hub': {
                    'env_ports': [...new Set(a0aG[oE(0x955)] || [])][oE(0x821)]((x, y) => x - y),
                    'runtime_ports': b[oE(0x73e)](a0aj, a0af),
                    'effective_ports': a0al(a0af)
                },
                'local': {
                    'env_ports': [...new Set(a0aG[oE(0x530)] || [])][oE(0x821)]((x, y) => x - y),
                    'runtime_ports': b[oE(0x8fc)](a0aj, a0ag),
                    'effective_ports': b[oE(0xa12)](a0al, a0ag)
                },
                'kstore_enabled': !!(w && w[oE(0xa39)] && !w[oE(0x43c)])
            });
        }), g[nY(0x1fb)]('/api/proxy/config', (u, v) => {
            const oF = nY, w = b[oF(0x8fc)](a0cP, u[oF(0x1cd)]) || {}, x = w['scope'] || a0ag;
            if (b[oF(0xd4f)](x, a0af) && b[oF(0x307)](x, a0ag))
                return v[oF(0x66c)](0x1a6)['json']({
                    'status': b[oF(0xdbd)],
                    'code': b[oF(0x1044)],
                    'message': b[oF(0x553)]
                });
            if (!Array[oF(0xb36)](w[oF(0x58d)]))
                return v[oF(0x66c)](0x1a6)[oF(0xf91)]({
                    'status': b[oF(0xdbd)],
                    'code': b[oF(0xdef)],
                    'message': b[oF(0x1dd)]
                });
            b[oF(0x891)](a0an, x, w[oF(0x58d)]);
            const y = a0aY['saveProxyports'](a0ak());
            v['json']({
                'status': 'ok',
                'persisted': y,
                'scope': x,
                'runtime_ports': a0aj(x),
                'effective_ports': b['QtjsA'](a0al, x)
            });
        }), g['delete'](b['ukjlL'], (u, v) => {
            const oG = nY, w = u[oG(0xa5d)][oG(0x1c2)] || '';
            if (w && b[oG(0x338)](w, a0af) && b['pPGal'](w, a0ag))
                return v[oG(0x66c)](0x1a6)[oG(0xf91)]({
                    'status': b['mJdAZ'],
                    'code': oG(0xd8d),
                    'message': b[oG(0x553)]
                });
            for (const y of w ? [w] : [
                    a0af,
                    a0ag
                ]) {
                b[oG(0x33e)](a0an, y, []);
            }
            const x = a0aY[oG(0x568)](b['feESr'](a0ak));
            v['json']({
                'status': 'ok',
                'persisted': x,
                'scope': b[oG(0xf0d)](w, b[oG(0xac0)]),
                'hub': {
                    'runtime_ports': b[oG(0x431)](a0aj, a0af),
                    'effective_ports': a0al(a0af)
                },
                'local': {
                    'runtime_ports': b[oG(0x672)](a0aj, a0ag),
                    'effective_ports': b[oG(0x672)](a0al, a0ag)
                }
            });
        });
        const o = async (u, v) => {
            const oH = nY, w = parseInt(u[oH(0x749)]['port'], 0xa);
            if (!Number[oH(0x299)](w) || b[oH(0x42c)](w, 0x1) || b['XirQG'](w, 0xffff))
                return v[oH(0x66c)](0x194)['json']({
                    'status': oH(0x746),
                    'code': oH(0x91e),
                    'message': oH(0x103e)['concat'](u[oH(0x749)][oH(0x70b)])
                });
            const x = { ...u[oH(0xa56)] };
            for (const C of a0ae)
                delete x[C];
            const y = u['socket'] && u['socket'][oH(0x69a)] || '';
            let z, A, B;
            try {
                const D = a0at({
                    'port': w,
                    'whitelist': b[oH(0x73e)](a0al, a0ag),
                    'method': u[oH(0x694)],
                    'path': b[oH(0xdae)]('/', u[oH(0x749)][0x0] || ''),
                    'query': u[oH(0x413)][oH(0x9b5)]('?') ? u['url'][oH(0x6bb)](b[oH(0xbee)](u[oH(0x413)][oH(0x1048)]('?'), 0x1)) : '',
                    'headers': x,
                    'body': u[oH(0x1cd)] || Buffer['alloc'](0x0),
                    'maxBody': Math[oH(0x430)](0x1, a0aG[oH(0xda5)]),
                    'relayTimeout': b[oH(0xf71)](Math[oH(0x430)](0x5, a0aG[oH(0x711)]), 0x3e8),
                    'forwardedFor': y || undefined
                });
                ({
                    status: z,
                    headers: A,
                    res: B
                } = await b[oH(0xffe)](a0au, u['method'], D[oH(0x413)], D[oH(0xa56)], u[oH(0x1cd)] || Buffer['alloc'](0x0), Math[oH(0x430)](0x5, a0aG[oH(0x711)]) * 0x3e8));
            } catch (E) {
                const F = E && E[oH(0x22e)] ? E[oH(0x22e)] : b['mNsKF'], G = b[oH(0xf8f)](F, b[oH(0x176)]) ? 0x193 : b['zdDBx'](F, b[oH(0x6df)]) ? 0x19d : 0x1f6;
                return v[oH(0x66c)](G)[oH(0xf91)]({
                    'status': b[oH(0xdbd)],
                    'code': F,
                    'message': String(E && E['message'] || E)[oH(0x6bb)](0x0, 0x12c)
                });
            }
            v['status'](z)[oH(0x7fb)](b[oH(0xa69)](a0as, A))[oH(0xce3)](), B['on'](b['mJdAZ'], () => {
                const oI = oH;
                if (!v[oI(0xfbd)])
                    v['destroy']();
            }), B[oH(0x1b2)](v);
        };
        g['ws'](b['lHYOC'], a0ap), g['ws'](b[nY(0x1cb)], a0ap), g[nY(0x17e)]('/api/proxy/:port', o), g[nY(0x17e)](b['lHYOC'], o), g['ws'](b['DHvff'], a0ap), g['ws'](b['wKest'], a0ap), g[nY(0xbde)](b['gOQao'], (u, v) => {
            const oJ = nY, w = j[oJ(0xc05)]();
            v['json']({
                'status': 'ok',
                'count': w[oJ(0xe0a)],
                'tunnels': w
            });
        }), g[nY(0x1fb)](b[nY(0xb3e)], async (u, v) => {
            const oK = nY;
            try {
                const w = b['NdLcg'](a0cP, u[oK(0x1cd)]);
                let x = w[oK(0x70b)];
                (x === undefined || x === null || x === '') && (x = a0aG[oK(0x4d8)]);
                const y = b['HdUqf'](Number, x);
                if (!Number[oK(0x299)](y) || y < 0x1 || b[oK(0x334)](y, 0xffff))
                    return v[oK(0x66c)](0x1a6)['json']({
                        'status': b[oK(0xdbd)],
                        'created': ![],
                        'port': x,
                        'message': b['DcXDc']
                    });
                const z = await j[oK(0xce0)](y, b[oK(0xf8f)](w[oK(0x907)], !![]), b[oK(0xf89)](w[oK(0x222)], !![]) || b[oK(0xac6)](w[oK(0x222)], 0x1) || b[oK(0xf89)](b[oK(0x6ad)](String, w['quic'])[oK(0xe27)](), b[oK(0xd20)]), {
                    'source': b[oK(0xcf1)],
                    'shz': b[oK(0x379)](w[oK(0xb30)], !![]) || b[oK(0x636)](w[oK(0xb30)], 0x1) || b['vrYwI'](String(w['shz'])[oK(0xe27)](), b[oK(0xd20)]),
                    'shzName': b[oK(0x379)](w[oK(0x4a9)], undefined) || b[oK(0x6d7)](w[oK(0x4a9)], null) || b[oK(0x8dc)](w[oK(0x4a9)], '') ? null : w['shz_name'],
                    'shzKey': w[oK(0x2ef)] === undefined || b[oK(0x8dc)](w[oK(0x2ef)], null) || w[oK(0x2ef)] === '' ? null : w[oK(0x2ef)]
                });
                v[oK(0xf91)]({
                    'status': 'ok',
                    'created': !![],
                    'tunnel_domain': z[oK(0x9fc)],
                    'port': z[oK(0x70b)],
                    'created_at': z[oK(0xd15)],
                    'transport': z[oK(0xa22)],
                    'tunnel_status': z[oK(0x66c)] || b[oK(0xd21)],
                    'last_error': z[oK(0x54f)] ?? null,
                    'last_error_at': z['lastErrorAt'] ?? null,
                    'consecutive_failures': z[oK(0x52f)] || 0x0,
                    'shz_name': z[oK(0xe94)] ?? null,
                    'shz_url': z[oK(0xe94)] ? b[oK(0xdae)](b[oK(0x56b)], z[oK(0xe94)]) : null
                });
            } catch (A) {
                v[oK(0x66c)](A[oK(0x66c)] || 0x1f4)['json']({
                    'status': b[oK(0xdbd)],
                    'created': ![],
                    'port': A[oK(0x70b)] ?? null,
                    'message': A[oK(0xbcf)]
                });
            }
        }), g[nY(0x836)](b['gOQao'], async (u, v) => {
            const oL = nY;
            try {
                const w = b['rufYh'](a0cP, u[oL(0x1cd)]), x = w[oL(0x70b)], y = b['fmEvq'](Number, x);
                if (b[oL(0x2b6)](x, undefined) || b[oL(0x63c)](x, null) || b['jJGCz'](x, '') || !Number[oL(0x299)](y) || b[oL(0x6a8)](y, 0x1) || y > 0xffff)
                    return v[oL(0x66c)](0x1a6)[oL(0xf91)]({
                        'status': b[oL(0xdbd)],
                        'deleted': 0x0,
                        'port': b[oL(0x41a)](x, null),
                        'message': oL(0x785)
                    });
                const z = await j[oL(0x724)](y, w[oL(0xd57)]);
                if (b['PWPGk'](z[oL(0x66c)], 'ok'))
                    return v[oL(0xf91)]({
                        'status': 'ok',
                        'deleted': z[oL(0x687)],
                        'port': y,
                        'tunnels': z[oL(0x620)]
                    });
                return v[oL(0x66c)](z[oL(0x66c)])[oL(0xf91)]({
                    'status': b[oL(0xdbd)],
                    'deleted': 0x0,
                    'port': y,
                    'message': z['message']
                });
            } catch (A) {
                v[oL(0x66c)](0x1f4)[oL(0xf91)]({
                    'status': 'error',
                    'deleted': 0x0,
                    'message': A[oL(0xbcf)]
                });
            }
        }), g[nY(0x1fb)](b[nY(0x281)], async (u, v) => {
            const oM = nY;
            try {
                const w = b[oM(0xa12)](a0cP, u[oM(0x1cd)]), x = w[oM(0x70b)], y = Number(x);
                if (b['nfoeF'](x, undefined) || b[oM(0x949)](x, null) || b[oM(0x772)](x, '') || !Number[oM(0x299)](y) || b[oM(0x42c)](y, 0x1) || y > 0xffff)
                    return v['status'](0x1a6)[oM(0xf91)]({
                        'status': b['mJdAZ'],
                        'bound': ![],
                        'port': b[oM(0xd08)](x, null),
                        'message': b[oM(0xa77)]
                    });
                const z = await j[oM(0x999)](y, b['bMIrT'](w[oM(0xd57)], undefined) || w['tunnel_domain'] === null || b[oM(0xe1d)](w[oM(0xd57)], '') ? null : w[oM(0xd57)], b['ZbQPi'](w[oM(0x4a9)], undefined) || b[oM(0xf8f)](w['shz_name'], null) || b['ZbQPi'](w[oM(0x4a9)], '') ? null : w[oM(0x4a9)], b[oM(0xac6)](w[oM(0x2ef)], undefined) || w[oM(0x2ef)] === null || w[oM(0x2ef)] === '' ? null : w[oM(0x2ef)]);
                if (b[oM(0x967)](z['status'], 'ok'))
                    return v['json'](z);
                return v[oM(0x66c)](z[oM(0x66c)])[oM(0xf91)]({
                    'status': oM(0x746),
                    'bound': ![],
                    'port': y,
                    'message': z[oM(0xbcf)]
                });
            } catch (A) {
                v[oM(0x66c)](0x1f4)['json']({
                    'status': b['mJdAZ'],
                    'bound': ![],
                    'message': A[oM(0xbcf)]
                });
            }
        }), g[nY(0x836)](b[nY(0x281)], async (u, v) => {
            const oN = nY;
            try {
                const w = b['IuJUU'](a0cP, u[oN(0x1cd)]), x = w[oN(0x70b)], y = b[oN(0x6ad)](Number, x);
                if (x === undefined || x === null || b[oN(0xd17)](x, '') || !Number['isInteger'](y) || b['ZTtbt'](y, 0x1) || b['WJEVH'](y, 0xffff))
                    return v['status'](0x1a6)['json']({
                        'status': b[oN(0xdbd)],
                        'bound': ![],
                        'port': b[oN(0xad3)](x, null),
                        'message': b[oN(0xa77)]
                    });
                const z = await j[oN(0xdca)](y, w[oN(0xd57)] === undefined || b['pXEto'](w[oN(0xd57)], null) || w[oN(0xd57)] === '' ? null : w[oN(0xd57)]);
                if (z['status'] === 'ok')
                    return v['json'](z);
                return v[oN(0x66c)](z[oN(0x66c)])[oN(0xf91)]({
                    'status': b['mJdAZ'],
                    'bound': ![],
                    'port': y,
                    'message': z[oN(0xbcf)]
                });
            } catch (A) {
                v[oN(0x66c)](0x1f4)[oN(0xf91)]({
                    'status': b[oN(0xdbd)],
                    'bound': ![],
                    'message': A[oN(0xbcf)]
                });
            }
        }), a0R[nY(0xa19)](b['jQIFW']), g['ws'](nY(0xfc5), async (u, v) => {
            const oO = nY, w = v[oO(0x749)][0x0];
            a0R[oO(0xa19)](oO(0x445)['concat'](v[oO(0x413)])), a0R[oO(0xa19)]('Matched\x20Sub-path:\x20'[oO(0xba3)](w));
            const x = v['query']['request_id'], y = v[oO(0xa5d)][oO(0xc7f)], z = b[oO(0x6e4)](v[oO(0xa5d)][oO(0xa68)], '1'), A = b[oO(0xc25)](v[oO(0xa5d)]['incognito'], '1');
            a0R[oO(0xa19)]('WebSocket\x20connection\x20attempt\x20with\x20request_id:\x20'['concat'](x));
            if (!x) {
                a0R[oO(0xa19)](b[oO(0xf28)]), u[oO(0xc18)](0x3f0, oO(0x2a3));
                return;
            }
            if (y) {
                const C = a0aG[oO(0x440)](), D = Buffer[oO(0x888)](String(y), oO(0x582)), E = Buffer[oO(0x888)](C, 'utf-8'), F = D['length'] === E[oO(0xe0a)] && a0k[oO(0x1062)](D, E);
                if (!F) {
                    a0R[oO(0xd2f)](oO(0x2f3)[oO(0xba3)](x, oO(0x5c5))), u['close'](0x3f0, b[oO(0x944)]);
                    return;
                }
            }
            const B = new a0d5();
            await B[oO(0x81a)](u, x, y, z, A);
        }), a0R[nY(0xa19)](b['bqkCD']), a0aZ[nY(0xdf6)]();
        const p = a0aY[nY(0x210)]();
        if (p[nY(0x3ce)][nY(0xe0a)] || p['local']['length']) {
            if (p['hub'][nY(0xe0a)])
                a0an(a0af, p[nY(0x3ce)]);
            if (p[nY(0x53d)][nY(0xe0a)])
                b[nY(0x5a3)](a0an, a0ag, p['local']);
            a0R[nY(0xdb7)](nY(0x2cc)[nY(0xba3)](p['hub'][nY(0xe0a)], '\x20个,\x20本地组\x20')[nY(0xba3)](p[nY(0x53d)][nY(0xe0a)], '\x20个'));
        }
        for (const u of a0aY[nY(0xcdc)]()) {
            l['push'](u);
        }
        a0R[nY(0xa19)](nY(0x22b));
        const q = g[nY(0x328)](a0aG[nY(0x4d8)], a0aG[nY(0xe65)], () => {
            const oP = nY;
            a0R[oP(0xa19)]('🚀\x20Kisama\x20Agent\x20Node.js\x20v'['concat'](a0aG[oP(0x63d)], '\x20started\x20on\x20')[oP(0xba3)](a0aG[oP(0xe65)], ':')[oP(0xba3)](a0aG[oP(0x4d8)])), a0R[oP(0xa19)](b['pGceI']);
            (b[oP(0x96d)](a0aG[oP(0x9cf)], '1') || a0aG[oP(0x9cf)] === '2' && a0cV[oP(0xc45)]()) && a0cV['activate'](j);
            for (const v of a0aY['getArgobinds']()) {
                j['create'](v['port'], ![], ![], { 'source': b[oP(0x323)] })[oP(0xc66)](() => j[oP(0x999)](v[oP(0x70b)], null, v[oP(0x401)], v[oP(0x6e7)] ?? null))['then'](w => {
                    const oQ = oP;
                    w && w['status'] === 'ok' ? a0R[oQ(0xdb7)](oQ(0x8d5)['concat'](v['name'], oQ(0xc86))[oQ(0xba3)](v[oQ(0x70b)], ')')) : a0R[oQ(0xd2f)]('[ArgoBind]\x20⚠️\x20恢复绑定\x20'['concat'](v[oQ(0x401)], '\x20(port\x20')['concat'](v[oQ(0x70b)], oQ(0x10a))['concat'](w && w[oQ(0xbcf)], oQ(0x70f)));
                })[oP(0x447)](w => a0R[oP(0xd2f)](oP(0x810)[oP(0xba3)](v[oP(0x401)], oP(0xc86))[oP(0xba3)](v[oP(0x70b)], oP(0x10a))[oP(0xba3)](w[oP(0xbcf)], oP(0x70f))));
            }
            a0aG[oP(0x9cf)] === '3' && m && m[oP(0xf5e)]();
            for (const w of l) {
                const x = b['VJlrD'](String, w['kname'] || '')[oP(0x290)]()[oP(0xe27)]();
                if (k[oP(0xbde)](x)) {
                    a0R[oP(0xd2f)](oP(0x104e)[oP(0xba3)](x, oP(0xf2c)));
                    continue;
                }
                const y = new a0cS(w[oP(0x3ce)], w['kname'], a0aG[oP(0x4d8)], w[oP(0x58d)], i, b[oP(0xf29)], w['group']);
                k[oP(0xfe8)][oP(0x7fb)](x, y), y['start'](), a0R['info'](oP(0x276)[oP(0xba3)](x, oP(0xbf0))[oP(0xba3)](w['hub']));
            }
            process['platform'] === b[oP(0xb50)] && typeof Bun === b[oP(0x5a2)] && b[oP(0x2f5)](a0Q)['catch'](() => {
            });
        });
        process['on'](b[nY(0x414)], () => {
            const oR = nY;
            a0R[oR(0xa19)](b['GrIbO']), q['close'](), process[oR(0x790)](0x0);
        }), a0R[nY(0xa19)](b['kmcpB']);
    } catch (v) {
        a0R[nY(0x746)](b['mTZTq'], v), process[nY(0x790)](0x1);
    }
}
(require[a0db(0x1035)] === module || require[a0db(0x1035)]?.[a0db(0x8e0)]?.[a0db(0x9b5)](a0db(0xddd))) && a0d7()[a0db(0x447)](a0R[a0db(0x746)]);
module[a0db(0x269)] = {
    'main': a0d7,
    'loadCurves': a0d6,
    'Config': a0aG,
    'CryptoManager': a0aO,
    'SystemInfoCollector': a0aR,
    'CommandExecutor': a0aS,
    'FileManager': a0aX,
    'fileErrorReason': a0aV,
    'TaskManager': a0aZ,
    'TaskStore': a0aY,
    'ArgoTunnelManager': a0cQ,
    'argoBackoffSeconds': a0cL,
    'argoTruncateError': a0cM,
    'argoRetryBaseSeconds': a0cJ,
    'argoRetryMaxSeconds': a0cK,
    'argoReregisterAfter': a0cH,
    'argoBindName': a0cX,
    'argoBindKey': a0cY,
    'argoBindError': a0cZ,
    'KModeController': a0cV,
    'HubTunnelManager': a0cS,
    'HubWSStream': a0cT,
    'HubRegisterError': a0aF,
    'HubTunnelRegistrar': a0cU,
    'hubKnameError': a0a7,
    'hubPublicUrlError': a0a9,
    'hubGroupError': a0ab,
    'isShzalHubAlias': a0ax,
    'shzalHubAliasError': a0az,
    'validateResolvedHubUrl': a0aA,
    'resolveShzalHubUrl': a0aC,
    'deriveHubWsUrl': a0ac,
    'filterLoopbackHeaders': a0ad,
    'hubBackoffSeconds': a0aD,
    'parseHubPorts': a0a6,
    'PROXY_STRIPPED_AUTH_HEADERS': a0ae,
    'makeRelayError': a0aq,
    'httpRequestRaw': a0ar,
    'httpRequestStream': a0au,
    'relayLoopbackPrepare': a0at,
    'filterProxyResponseHeaders': a0as,
    'relayLoopbackHttp': a0av,
    'proxyRuntimePorts': a0aj,
    'proxyEffectivePorts': a0al,
    'proxySetRuntimePorts': a0an,
    'proxyMergeRuntimePorts': a0ao,
    'proxyGroupsSnapshot': a0ak,
    'cleanPortList': a0am,
    'PROXY_GROUP_HUB': a0af,
    'PROXY_GROUP_LOCAL': a0ag,
    'PROXY_RUNTIME_PORTS': a0ah,
    'proxyWsRelayHandler': a0ap,
    'ZipArchiver': a0aU,
    'TempKeyManager': a0aN,
    'SecureDns': a0aJ,
    'installDnsHook': a0aM,
    'patchDnsLookup': a0aL,
    'QuicConnection': a0cy,
    'QuicSession': a0cD,
    'QuicTlsClient': a0cv,
    'QuicKeys': a0cf,
    'QuicReader': a0cb,
    'quicInitialKeys': a0ch,
    'quicNextKeys': a0cg,
    'quicWriteVarint': a0c8,
    'quicReadVarint': a0c9,
    'quicDecodePacketNumber': a0co,
    'quicApplyProtection': a0cm,
    'quicRemoveProtection': a0cn,
    'quicEncodeTransportParameters': a0cs,
    'quicDecodeTransportParameters': a0cr,
    'quicEncodeAck': a0cp,
    'quicRangesFromAck': a0cq,
    'hkdfExpandLabel': a0ce,
    'CapnpBuilder': a0bi,
    'capnpMessages': a0bl,
    'capnpWords': a0bn,
    'capnpStruct': a0bm,
    'capnpText': a0bp,
    'capnpStructList': a0bo,
    'capnpReturnResult': a0bq,
    'capnpConnectRequest': a0br,
    'capnpConnectResponse': a0bs,
    'connectEdgeQuic': a0cE,
    'buildQuicRequest': a0cA,
    'verifyEdgeQuicCertificate': a0cw,
    'QUIC_DATA_STREAM_PREAMBLE': a0bL,
    'QUIC_SERVER_NAME': a0bU,
    'QUIC_ALPN': a0bT,
    '__ptySelector': {
        'detectLinuxLibc': a0I,
        'ptyCandidateOrder': a0J,
        'probePtyModule': a0L,
        'ensurePty': a0Q,
        'PTY_QWQO_VERSION': a0G,
        'PTY_CLOSE_REASON': a0H,
        'qwqoPlatformBinaryPath': a0O,
        'selectPtyImplementation': a0P,
        'getState': () => ({
            'ready': !!a0C,
            'reason': a0D
        })
    }
};