#!/usr/bin/env node
const a0db = a0b;
(function (a, b) {
    const da = a0b, c = a();
    while (!![]) {
        try {
            const d = -parseInt(da(0xde1)) / 0x1 + -parseInt(da(0x883)) / 0x2 * (-parseInt(da(0xb75)) / 0x3) + -parseInt(da(0x958)) / 0x4 * (-parseInt(da(0x74d)) / 0x5) + -parseInt(da(0x5bb)) / 0x6 * (parseInt(da(0xf66)) / 0x7) + parseInt(da(0xa9b)) / 0x8 + parseInt(da(0xa1c)) / 0x9 + parseInt(da(0xe57)) / 0xa * (-parseInt(da(0x443)) / 0xb);
            if (d === b)
                break;
            else
                c['push'](c['shift']());
        } catch (f) {
            c['push'](c['shift']());
        }
    }
}(a0a, 0x5f1fc));
const a0c = [
    a0db(0xc26),
    a0db(0x9e2),
    a0db(0xf78)
];
function a0d(a) {
    const dc = a0db, b = { 'YlAye': dc(0xfeb) };
    return function (c, d, f) {
        const dd = dc, g = c['toString']();
        if (a0c[dd(0x979)](h => g[dd(0x499)](h))) {
            if (typeof f === b[dd(0x27d)])
                f();
            return !![];
        }
        return a[dd(0xc18)](this, arguments);
    };
}
process[a0db(0xa5e)][a0db(0xbf1)] = a0d(process['stdout'][a0db(0xbf1)]), process[a0db(0x631)][a0db(0xbf1)] = a0d(process[a0db(0x631)][a0db(0xbf1)]);
const a0f = require('express'), a0g = require('http'), a0h = require('https'), a0i = require(a0db(0x4d6)), a0j = require(a0db(0x9b4)), a0k = require(a0db(0x754)), a0l = require('fs'), a0m = require('fs')['promises'], a0n = require(a0db(0xcf4)), a0o = require(a0db(0x257)), a0p = require('os'), a0q = require(a0db(0x4ce)), {
        exec: a0r,
        spawn: a0s
    } = require('child_process'), a0t = require(a0db(0x2a0)), a0u = require(a0db(0x71b)), {encrypt: a0v} = require(a0db(0x65f)), a0w = require('base64-js'), a0x = require('express-ws'), a0y = require(a0db(0x4c0));
function a0z() {
    const de = a0db, a = {
            'RUxDX': de(0x3a1),
            'dbKcZ': function (b, c) {
                return b <= c;
            },
            'QTBcM': function (b, c) {
                return b >= c;
            },
            'WPjgx': function (b, c) {
                return b in c;
            }
        };
    try {
        const b = a0o['join'](__dirname, a[de(0x1d2)]);
        if (!a0l[de(0x3b4)](b))
            return;
        for (let c of a0l['readFileSync'](b, de(0xfc2))['split'](/\r?\n/)) {
            let d = c['trim']();
            if (!d || d[de(0xe8a)]('#'))
                continue;
            if (d['startsWith'](de(0x627)))
                d = d[de(0x234)](0x7)[de(0x5c3)]();
            const f = d[de(0xc49)]('=');
            if (a[de(0xc0b)](f, 0x0))
                continue;
            const g = d[de(0x234)](0x0, f)[de(0xc69)]();
            let h = d[de(0x234)](f + 0x1)['trim']();
            a[de(0x3d6)](h[de(0xc93)], 0x2) && (h[de(0xe8a)]('\x22') && h[de(0xb6e)]('\x22') || h[de(0xe8a)]('\x27') && h['endsWith']('\x27')) && (h = h[de(0x234)](0x1, -0x1));
            if (g && !a[de(0x40d)](g, process.env))
                process.env[g] = h;
        }
    } catch (i) {
    }
}
a0z();
let a0A, a0B, a0C = null, a0D = null, a0E = null, a0F = ![];
const a0G = a0db(0xd7e), a0H = 'terminal\x20unavailable:\x20pty\x20probe\x20failed\x20[pty_unavailable]';
function a0I() {
    const df = a0db, a = {
            'TbswI': function (b, c) {
                return b !== c;
            },
            'lUhlU': df(0xf22),
            'zeqPF': 'musl'
        };
    if (a[df(0xb97)](process['platform'], a[df(0xeb2)]))
        return null;
    try {
        const b = process['report'][df(0xd57)]();
        if (b[df(0x72d)] && b[df(0x72d)][df(0xd15)])
            return df(0x719);
        if ((b[df(0xfea)] || [])['some'](c => /(?:ld-musl|libc\.musl)/[df(0xc82)](String(c))))
            return a['zeqPF'];
    } catch (c) {
    }
    return null;
}
function a0J(a) {
    const dg = a0db, b = {
            'HoHFs': function (d, f) {
                return d !== f;
            },
            'bCksD': function (d) {
                return d();
            },
            'TRzPt': function (d, f) {
                return d === f;
            },
            'LTmjN': dg(0x58b),
            'RqTaw': '@qwqo/node-pty',
            'seBlR': '@lydell/node-pty'
        }, c = b['HoHFs'](a, undefined) ? a : b[dg(0xcf3)](a0I);
    if (b[dg(0x3c5)](c, b[dg(0xa83)]))
        return [
            b['RqTaw'],
            dg(0x8c6)
        ];
    return [
        b[dg(0x9e9)],
        dg(0x83d)
    ];
}
const a0K = [
    'const\x20pty\x20=\x20require(process.env.KISAMA_PTY_PROBE_PATH);',
    a0db(0xc8a),
    'const\x20args\x20=\x20process.platform\x20===\x20\x22win32\x22\x20?\x20[\x22/d\x22,\x20\x22/c\x22,\x20\x22exit\x22]\x20:\x20[\x22-c\x22,\x20\x22exit\x200\x22];',
    'const\x20p\x20=\x20pty.spawn(shell,\x20args,\x20{\x20name:\x20\x22xterm\x22,\x20cols:\x2080,\x20rows:\x2024,\x20cwd:\x20require(\x22os\x22).tmpdir(),\x20env:\x20process.env\x20});',
    'p.onData(function\x20()\x20{});',
    a0db(0xc6f),
    'setTimeout(function\x20()\x20{\x20process.exit(3);\x20},\x208000);'
][a0db(0x536)]('\x0a');
function a0L(a) {
    const dh = a0db, b = {
            'HpXal': function (c, d) {
                return c(d);
            },
            'rlpvN': function (c, d) {
                return c(d);
            },
            'YMcas': dh(0xd67),
            'tNTOQ': function (c, d, f) {
                return c(d, f);
            },
            'qLANN': function (c, d) {
                return c + d;
            },
            'ZEysJ': dh(0x86f),
            'xggMZ': function (c, d, f, g) {
                return c(d, f, g);
            },
            'tIHNP': dh(0x81a),
            'oApkS': dh(0xe95),
            'LIrEY': dh(0x9ba),
            'VlegD': dh(0x712),
            'SYolg': 'exit'
        };
    return new Promise(c => {
        const dj = dh, d = {
                'sNqAx': function (l, m) {
                    const di = a0b;
                    return b[di(0xb29)](l, m);
                },
                'Estnr': function (l, m, n) {
                    return l(m, n);
                },
                'yzzGU': b[dj(0x813)],
                'rBncS': function (l, m, n) {
                    const dk = dj;
                    return b[dk(0xa87)](l, m, n);
                },
                'UFdgP': function (l, m, n) {
                    return l(m, n);
                },
                'prtaG': function (l, m, n) {
                    return b['tNTOQ'](l, m, n);
                },
                'NVqST': function (l, m) {
                    const dl = dj;
                    return b[dl(0x861)](l, m);
                },
                'azmai': b[dj(0xa48)]
            };
        let f;
        try {
            f = require['resolve'](a);
        } catch (l) {
            b[dj(0x4d9)](c, {
                'ok': ![],
                'detail': dj(0xa3b)['concat'](String(l[dj(0x4e2)])[dj(0xe84)]('\x0a')[0x0])
            });
            return;
        }
        const g = b[dj(0x55a)](a0s, process[dj(0xf8c)], [
            '-e',
            a0K
        ], {
            'cwd': a0p[dj(0xed6)](),
            'env': {
                ...process.env,
                'KISAMA_PTY_PROBE_PATH': f
            },
            'stdio': [
                b[dj(0x3ed)],
                b[dj(0x3ed)],
                b[dj(0x8d2)]
            ]
        });
        let h = '';
        if (g[dj(0x631)])
            g[dj(0x631)]['on'](b[dj(0x256)], m => {
                const dm = dj;
                h += d[dm(0x874)](String, m);
                if (h[dm(0xc93)] > 0x7d0)
                    h = h[dm(0x234)](-0x7d0);
            });
        let i = ![];
        const j = (m, n) => {
                const dn = dj;
                !i && (i = !![], b[dn(0x4d9)](c, {
                    'ok': m,
                    'detail': n
                }));
            }, k = setTimeout(() => {
                const dp = dj;
                try {
                    g['kill']();
                } catch (m) {
                }
                d[dp(0x6f4)](j, ![], d[dp(0xf87)]);
            }, 0x3a98);
        g['on'](b[dj(0xe6a)], m => {
            const dq = dj;
            d['sNqAx'](clearTimeout, k), d[dq(0x581)](j, ![], dq(0x1041)[dq(0x7b6)](m[dq(0x4e2)]));
        }), g['on'](b[dj(0xab9)], (m, n) => {
            const dr = dj;
            clearTimeout(k);
            if (m === 0x0)
                d['UFdgP'](j, !![], 'ok');
            else
                d[dr(0x833)](j, ![], dr(0x26a)[dr(0x7b6)](m, '\x20signal=')[dr(0x7b6)](n)[dr(0x7b6)](h ? d[dr(0xc01)](d['azmai'], h['trim']()[dr(0xe84)]('\x0a')['pop']()) : ''));
        });
    });
}
function a0M() {
    const ds = a0db;
    return process[ds(0xdb8)][0x1] && a0o[ds(0x3ca)](a0o['resolve'](process['argv'][0x1])) || process[ds(0x7e6)]();
}
function a0N(a) {
    const dt = a0db, b = {
            'QjBkD': function (j, k) {
                return j(k);
            },
            'MsxNv': function (j, k) {
                return j(k);
            },
            'jFTqv': function (j) {
                return j();
            },
            'nxysX': function (j, k) {
                return j !== k;
            },
            'zjYTi': dt(0x58b),
            'ggFzS': dt(0x719),
            'Uqsko': dt(0xeba),
            'TxROX': function (j, k) {
                return j(k);
            },
            'HrTUb': function (j, k) {
                return j + k;
            },
            'kAMzu': dt(0x7d1),
            'mOGpD': '--fetch-retries=1\x20--fetch-retry-mintimeout=2000\x20--fetch-retry-maxtimeout=5000\x20--fetch-timeout=20000',
            'FLlaF': function (j, k) {
                return j(k);
            }
        };
    if (a0F)
        return Promise[dt(0x568)](![]);
    a0F = !![];
    const c = b['jFTqv'](a0I);
    if (b[dt(0x208)](c, b['zjYTi']) && c !== b[dt(0x5be)])
        return Promise[dt(0x568)](![]);
    const d = dt(0xef6)[dt(0x7b6)](process['arch'], '-')[dt(0x7b6)](c), f = ''['concat'](d, '@')[dt(0x7b6)](a0G), g = b[dt(0x7b9)](a0M);
    if (!a0l[dt(0x3b4)](a0o[dt(0x536)](g, b['Uqsko'])))
        return b[dt(0xd83)](a, dt(0x831)[dt(0x7b6)](g, dt(0x45d))), Promise['resolve'](![]);
    if (a0l[dt(0x3b4)](a0o[dt(0x536)](g, dt(0x9a8))))
        return a(dt(0xf60)[dt(0x7b6)](f)), Promise['resolve'](![]);
    const h = '@qwqo/node-pty@'[dt(0x7b6)](a0G), i = b[dt(0xe8d)](b[dt(0xb51)], b['mOGpD']);
    return b[dt(0xa15)](a, '尝试\x20npm\x20自愈补装:\x20npm\x20install\x20'[dt(0x7b6)](h, '\x20')[dt(0x7b6)](f, dt(0x6ca))[dt(0x7b6)](g, ')')), new Promise(j => {
        const dx = dt, k = {
                'JFvAF': function (l, m) {
                    return b['QjBkD'](l, m);
                },
                'tchVa': function (l, m) {
                    const du = a0b;
                    return b[du(0xc90)](l, m);
                },
                'SGvlD': function (l, m) {
                    const dv = a0b;
                    return b[dv(0x57e)](l, m);
                },
                'RvigK': function (l, m) {
                    const dw = a0b;
                    return b[dw(0x57e)](l, m);
                }
            };
        a0r(dx(0x80c)[dx(0x7b6)](h, '\x20')[dx(0x7b6)](f, '\x20')[dx(0x7b6)](i), {
            'cwd': g,
            'timeout': 0xafc8,
            'windowsHide': !![]
        }, l => {
            const dy = dx;
            if (l) {
                k[dy(0x763)](a, 'npm\x20自愈失败:\x20'[dy(0x7b6)](String(l[dy(0x4e2)])[dy(0xe84)]('\x0a')[0x0])), k['tchVa'](j, ![]);
                return;
            }
            k[dy(0x453)](a, 'npm\x20自愈完成:\x20'['concat'](h, dy(0xab4))[dy(0x7b6)](f)), k[dy(0x696)](j, !![]);
        });
    });
}
function a0O(a, b, c) {
    const dz = a0db, d = { 'ZSpZV': dz(0xeba) };
    return a0o['join'](a0o[dz(0x3ca)](a), '..', dz(0xf7f)[dz(0x7b6)](c, '-')[dz(0x7b6)](b), d[dz(0xd99)]);
}
async function a0P(a, b) {
    const dA = a0db, c = {
            'thOOL': function (m) {
                return m();
            },
            'dHjNj': '@qwqo/',
            'XOtdP': function (m, n, o, p) {
                return m(n, o, p);
            },
            'YzFMD': function (m, n) {
                return m(n);
            },
            'XxBnJ': function (m, n) {
                return m(n);
            },
            'rUhID': function (m, n) {
                return m(n);
            },
            'mrsSr': function (m, n) {
                return m + n;
            },
            'gogHG': 'unknown'
        }, f = b || {}, g = f['candidates'] || c[dA(0x1e0)](a0J), h = f['healPtyBinary'] || a0N, i = f['probePtyModule'] || a0L, j = f[dA(0x364)] || (m => require(m)), k = f[dA(0x394)] || a0I, l = f[dA(0xace)] || (() => require['resolve'](dA(0xe5a)));
    for (const m of g) {
        if (m[dA(0xe8a)](c[dA(0xc24)])) {
            const p = k();
            if (p) {
                let q = null;
                try {
                    q = c[dA(0xa2a)](a0O, l(), p, process[dA(0x83c)]);
                } catch (r) {
                    q = null;
                }
                if (q && !a0l[dA(0x3b4)](q)) {
                    c[dA(0xb41)](a, '@qwqo\x20缺少\x20'[dA(0x7b6)](p, dA(0x1ad)));
                    const s = await c[dA(0x418)](h, a);
                    a(s ? 'pty\x20候选\x20'[dA(0x7b6)](m, dA(0x829)) : 'pty\x20候选\x20'[dA(0x7b6)](m, '\x20预检自愈未完成,\x20继续尝试加载与探测'));
                }
            }
        }
        let n = null;
        try {
            n = j(m);
        } catch (t) {
            c[dA(0xba1)](a, 'pty\x20候选\x20'[dA(0x7b6)](m, '\x20加载失败:\x20')[dA(0x7b6)](t && t[dA(0x1e8)] ? c['mrsSr'](t['code'], '\x20') : '')[dA(0x7b6)](c[dA(0xb41)](String, t && t['message'])[dA(0xe84)]('\x0a')[0x0]));
            continue;
        }
        const o = await i(m);
        if (o['ok'])
            return c['YzFMD'](a, dA(0x912)[dA(0x7b6)](m, dA(0x533))['concat'](a0I() || c[dA(0x22a)], ')')), {
                'name': m,
                'mod': n
            };
        c[dA(0xba1)](a, dA(0xfab)[dA(0x7b6)](m, dA(0x50e))[dA(0x7b6)](o[dA(0x9bc)]));
    }
    return null;
}
function a0Q() {
    const dB = a0db, a = {
            'lfXRp': function (b, c) {
                return b + c;
            },
            'dPWEE': dB(0xbc6),
            'EYRTQ': dB(0x464),
            'wfCOF': function (b) {
                return b();
            },
            'oOWcA': dB(0xe0b),
            'TxBBP': dB(0x576)
        };
    if (a0C || a0D)
        return Promise['resolve'](a0C);
    return !a0E && (a0E = a0P(b => {
        const dC = dB;
        try {
            a0R['info']('[PTY]\x20'['concat'](b));
        } catch (c) {
            console[dC(0x1cd)](a[dC(0x98d)](a['dPWEE'], b));
        }
    })[dB(0xeb3)](b => {
        const dD = dB;
        return b ? a0C = b['mod'] : a0D = a[dD(0x98d)](a[dD(0x96b)] + dD(0xf0e)[dD(0x7b6)](process[dD(0x83c)], '-')['concat'](a[dD(0x6d2)](a0I) || a[dD(0x56c)], '@')[dD(0x7b6)](a0G, dD(0x455)), a[dD(0x190)]) + dD(0x287), a0C;
    })), a0E;
}
if (typeof Bun !== a0db(0x2fd))
    try {
        a0C = require(a0db(0x7bf));
    } catch (a0d8) {
        a0D = a0db(0x4ca) + a0d8[a0db(0x4e2)];
    }
else {
    if (process['platform'] !== a0db(0xf22))
        try {
            a0C = require(a0db(0x8c6));
        } catch (a0d9) {
            a0D = '核心终端依赖\x20(pty)\x20加载失败:\x20' + a0d9[a0db(0x4e2)] + a0db(0x1013);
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
        const dE = a0db, a = {
                'FVtih': function (b, c) {
                    return b !== c;
                },
                'QrvKK': 'undefined'
            };
        return a[dE(0xc2a)](typeof a0aG, a[dE(0x7d6)]) && a0aG[dE(0x9fc)] !== undefined ? a0aG[dE(0x9fc)] : 0x2;
    },
    'debug': a => {
        const dF = a0db;
        a0R['currentLevel'] <= a0R[dF(0xc83)]['DEBUG'] && console['log'](dF(0xd47)['concat'](a));
    },
    'info': a => {
        const dG = a0db, b = {
                'uhigm': function (c, d) {
                    return c <= d;
                }
            };
        b[dG(0xc33)](a0R[dG(0x99b)], a0R[dG(0xc83)][dG(0xd0e)]) && console[dG(0x1cd)](dG(0x5bd)[dG(0x7b6)](a));
    },
    'warn': a => {
        const dH = a0db;
        a0R['currentLevel'] <= a0R['LEVELS'][dH(0xe82)] && console[dH(0x1cd)]('\x1b[33m[WARN]\x1b[0m\x20'[dH(0x7b6)](a));
    },
    'error': a => {
        const dI = a0db, b = {
                'kzWiU': function (c, d) {
                    return c <= d;
                }
            };
        b[dI(0xb2f)](a0R[dI(0x99b)], a0R[dI(0xc83)]['ERROR']) && console[dI(0x1cd)](dI(0x23b)[dI(0x7b6)](a));
    }
};
function a0S() {
    const dJ = a0db, a = [
            process.env.USERPROFILE,
            process.env.HOME,
            a0p[dJ(0xeb5)](),
            process['cwd']()
        ];
    for (const b of a) {
        if (b && a0l[dJ(0x3b4)](b) && a0l[dJ(0x1ea)](b)[dJ(0x35e)]())
            return b;
    }
    return process[dJ(0x7e6)]();
}
function a0T() {
    const dK = a0db;
    let a = null;
    try {
        a = a0p['homedir']();
    } catch (c) {
    }
    const b = [
        process.env.FILE_ROOT,
        a
    ];
    for (const d of b) {
        if (d && a0l[dK(0x3b4)](d) && a0l[dK(0x1ea)](d)[dK(0x35e)]())
            return d;
        if (d)
            console['log'](dK(0x53e)[dK(0x7b6)](d));
    }
    return console['log'](dK(0xfae)[dK(0x7b6)](process['cwd']())), process[dK(0x7e6)]();
}
class a0U {
    constructor(a = 'ok') {
        this['status'] = a;
    }
}
class a0V extends a0U {
    constructor(a = 'ok', b = 0x0) {
        const dL = a0db;
        super(a), this[dL(0x5ac)] = b;
    }
}
class a0W extends a0U {
    constructor() {
        const dM = a0db;
        super(), this['arch'] = '', this['cpu_cores'] = 0x0, this[dM(0x6e8)] = '', this[dM(0xe38)] = 0x0, this[dM(0x1024)] = '', this['ipv4'] = null, this['ipv6'] = null, this['mem_total'] = 0x0, this['os'] = '', this[dM(0x67a)] = '', this[dM(0x875)] = 0x0, this['version'] = a0aG[dM(0xa2f)], this['virtualization'] = '', this[dM(0x639)] = [], this[dM(0x1c0)] = '', this['noise_key'] = null;
    }
}
class a0X extends a0U {
    constructor() {
        const dN = a0db, a = { 'ATxfM': dN(0x283) }, b = a[dN(0xb36)][dN(0xe84)]('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                super();
                continue;
            case '1':
                this['process'] = 0x0;
                continue;
            case '2':
                this['message'] = '';
                continue;
            case '3':
                this[dN(0xa49)] = { 'usage': 0x0 };
                continue;
            case '4':
                this['ram'] = {
                    'total': 0x0,
                    'used': 0x0
                };
                continue;
            case '5':
                this[dN(0x99c)] = {
                    'tcp': 0x0,
                    'udp': 0x0
                };
                continue;
            case '6':
                this[dN(0xf30)] = {
                    'load1': 0x0,
                    'load5': 0x0,
                    'load15': 0x0
                };
                continue;
            case '7':
                this[dN(0xc31)] = 0x0;
                continue;
            case '8':
                this[dN(0x6be)] = {
                    'total': 0x0,
                    'used': 0x0
                };
                continue;
            case '9':
                this[dN(0x3ea)] = {
                    'up': 0x0,
                    'down': 0x0,
                    'totalUp': 0x0,
                    'totalDown': 0x0
                };
                continue;
            case '10':
                this['swap'] = {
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
        const dO = a0db, a = { 'PKmAG': dO(0xed8) }, b = a['PKmAG'][dO(0xe84)]('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[dO(0xe9d)] = '';
                continue;
            case '1':
                this[dO(0xfd4)] = 0x0;
                continue;
            case '2':
                super();
                continue;
            case '3':
                this[dO(0xad1)] = '';
                continue;
            case '4':
                this['timeout'] = ![];
                continue;
            }
            break;
        }
    }
}
class a0Z {
    constructor() {
        const dP = a0db;
        this[dP(0x769)] = '', this['path'] = '', this[dP(0x52d)] = '', this['size'] = 0x0, this['mtime'] = '', this[dP(0x7d0)] = '', this['mode_octal'] = '', this['owner'] = '';
    }
}
class a0a0 {
    constructor() {
        const dQ = a0db, a = { 'TTaYD': dQ(0x8d9) }, b = a['TTaYD'][dQ(0xe84)]('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[dQ(0x38e)] = ![];
                continue;
            case '1':
                this[dQ(0x7d0)] = '';
                continue;
            case '2':
                this[dQ(0x257)] = '';
                continue;
            case '3':
                this[dQ(0x4b0)] = '';
                continue;
            case '4':
                this[dQ(0x5ad)] = ![];
                continue;
            case '5':
                this[dQ(0x769)] = '';
                continue;
            case '6':
                this['readable'] = ![];
                continue;
            case '7':
                this[dQ(0x52d)] = '';
                continue;
            }
            break;
        }
    }
}
class a0a1 extends a0U {
    constructor() {
        const dR = a0db;
        super(), this[dR(0xafc)] = [];
    }
}
class a0a2 {
    static [a0db(0xba5)]() {
        const dS = a0db, a = {
                'XdYmo': dS(0x351),
                'iecAt': dS(0x694),
                'qiLnD': 'base64url',
                'sQcSx': function (i, j) {
                    return i !== j;
                },
                'eoVIb': function (i, j) {
                    return i !== j;
                },
                'BpACF': 'base64'
            }, {
                privateKey: b,
                publicKey: c
            } = a0k[dS(0x8af)](a[dS(0xb78)]), d = b[dS(0x3ad)]({ 'format': a[dS(0x740)] }), f = c['export']({ 'format': a[dS(0x740)] }), g = Buffer[dS(0xc0a)](d['d'], a[dS(0x3db)]), h = Buffer[dS(0xc0a)](f['x'], a['qiLnD']);
        return (a[dS(0xf92)](g[dS(0xc93)], 0x20) || a[dS(0xadd)](h[dS(0xc93)], 0x20)) && a0R[dS(0x712)]('[🚨\x20严重警告]\x20X25519\x20密钥长度非\x2032\x20字节，Noise\x20协议必定崩溃！'), {
            'private_b64': g[dS(0x34b)](a[dS(0xcf2)]),
            'public_b64': h['toString'](a[dS(0xcf2)])
        };
    }
    static [a0db(0xe4b)](a) {
        const dT = a0db, b = this['_generateRawKeypair']();
        return {
            'role': a,
            'private_b64': b[dT(0xc6e)],
            'public_b64': b[dT(0x459)]
        };
    }
    static [a0db(0xbe5)](a = a0db(0xc29), b = a0db(0x4c4)) {
        const dU = a0db, c = {
                'control': this[dU(0xe4b)](a),
                'agent': this[dU(0xe4b)](b)
            };
        return c;
    }
}
const a0a3 = new Set([
        a0db(0x771),
        a0db(0xa70),
        a0db(0x365),
        a0db(0x948),
        a0db(0xf18),
        a0db(0xfbc),
        a0db(0x209)
    ]), a0a4 = /^[a-z0-9][a-z0-9-]{1,62}$/, a0a5 = new Set([
        'connection',
        'keep-alive',
        a0db(0x408),
        a0db(0xae9),
        'te',
        'trailer',
        a0db(0x4ef),
        'transfer-encoding',
        a0db(0xa63),
        a0db(0xc8d)
    ]);
function a0a6(a) {
    const dV = a0db, b = {
            'ibgwC': function (d, f) {
                return d(f);
            },
            'QZUoq': function (d, f, g) {
                return d(f, g);
            },
            'OPxwK': function (d, f) {
                return d >= f;
            },
            'vMOth': function (d, f) {
                return d <= f;
            }
        }, c = new Set();
    for (const d of b[dV(0x315)](String, a || '')[dV(0xe84)](',')) {
        const f = d[dV(0xc69)]();
        if (!/^\d+$/[dV(0xc82)](f))
            continue;
        const g = b['QZUoq'](parseInt, f, 0xa);
        if (b[dV(0x1a0)](g, 0x1) && b['vMOth'](g, 0xffff))
            c[dV(0x102d)](g);
    }
    return [...c][dV(0xc70)]((h, i) => h - i);
}
function a0a7(a) {
    const dW = a0db, b = {
            'gsIJM': function (d, f) {
                return d || f;
            }
        }, c = b[dW(0x8b8)](a, '')[dW(0xc69)]()[dW(0xcdb)]();
    if (!c)
        return dW(0x9e1);
    if (!a0a4[dW(0xc82)](c))
        return dW(0x43e)[dW(0x7b6)](a, dW(0x67b));
    if (a0a3[dW(0x7a1)](c))
        return dW(0x43e)[dW(0x7b6)](a, dW(0x976));
    return null;
}
const a0a8 = /^https?:\/\/\S+$/;
function a0a9(a) {
    const dX = a0db, b = {
            'LacFZ': function (d, f) {
                return d > f;
            }
        }, c = (a || '')[dX(0xc69)]()[dX(0xd62)](/\/+$/, '');
    if (!c)
        return null;
    if (b['LacFZ'](c[dX(0xc93)], 0x200))
        return dX(0x957)['concat'](c[dX(0xc93)], '\x20>\x20512\x20字符)');
    if (!a0a8['test'](c))
        return dX(0xf31)['concat'](c, '\x27\x20非法:\x20必须以\x20http://\x20或\x20https://\x20开头且无空白字符');
    return null;
}
const a0aa = /^[a-z0-9][a-z0-9-]{0,62}$/;
function a0ab(a) {
    const dY = a0db, b = (a || '')[dY(0xc69)]()[dY(0xcdb)]();
    if (!b)
        return null;
    if (!a0aa[dY(0xc82)](b))
        return dY(0x314)['concat'](b, '\x27\x20非法:\x20限\x201-63\x20字符小写字母/数字/连字符,\x20首位字母或数字');
    return null;
}
function a0ac(a) {
    const dZ = a0db, b = {
            'ChmFF': function (d, f) {
                return d || f;
            },
            'qtZMC': dZ(0x53d),
            'FbJcl': function (d, f) {
                return d + f;
            },
            'qhtec': dZ(0x560),
            'SviDL': dZ(0x907),
            'QsmGo': dZ(0x442),
            'fVkWl': dZ(0x4d7)
        }, c = b[dZ(0x196)](a, '')[dZ(0xc69)]()[dZ(0xd62)](/\/+$/, '');
    if (c['startsWith'](b[dZ(0x6aa)]))
        return b[dZ(0xd4a)](b[dZ(0x5fd)] + c[dZ(0x234)](0x8), b[dZ(0x76a)]);
    if (c[dZ(0xe8a)](b['QsmGo']))
        return b[dZ(0xd4a)](dZ(0x4d7), c[dZ(0x234)](0x7)) + dZ(0x907);
    return b['FbJcl'](b[dZ(0x9e8)], c) + b[dZ(0x76a)];
}
function a0ad(a) {
    const e0 = a0db, b = {
            'lftFF': function (d, f) {
                return d(f);
            },
            'ScHmG': e0(0x5a4)
        }, c = {};
    for (const [d, f] of Object[e0(0xa30)](a || {})) {
        const g = b[e0(0xdbc)](String, d)[e0(0xcdb)]();
        if (a0a5[e0(0x7a1)](g) || g[e0(0xe8a)]('x-kisama-hub-') || g['startsWith'](b[e0(0xbc9)]))
            continue;
        c[g] = f;
    }
    return c;
}
const a0ae = [
        a0db(0x9c3),
        a0db(0x796),
        a0db(0xffb),
        'x-aes-encrypted',
        a0db(0xda7),
        a0db(0xa27)
    ], a0af = a0db(0x4e7), a0ag = a0db(0x184), a0ah = {
        [a0af]: new Set(),
        [a0ag]: new Set()
    };
function a0ai(a) {
    const e1 = a0db, b = {
            'LHUdq': function (c, d) {
                return c === d;
            }
        };
    return b[e1(0x9d3)](a, a0af) ? Array['isArray'](a0aG[e1(0xd61)]) ? a0aG[e1(0xd61)] : [] : a === a0ag ? Array[e1(0x9af)](a0aG['KPROXY_PORTS']) ? a0aG[e1(0xf09)] : [] : [];
}
function a0aj(a) {
    const e2 = a0db;
    return [...a0ah[a] || new Set()][e2(0xc70)]((c, d) => c - d);
}
function a0ak() {
    const e3 = a0db, a = {
            'KDQuf': function (b, c) {
                return b(c);
            },
            'GXUTg': function (b, c) {
                return b(c);
            }
        };
    return {
        [a0af]: a[e3(0xad4)](a0aj, a0af),
        [a0ag]: a[e3(0xb14)](a0aj, a0ag)
    };
}
function a0al(a) {
    const e4 = a0db, b = {
            'DtIfb': function (c, d) {
                return c(d);
            }
        };
    return [...new Set([
            ...b[e4(0x1040)](a0ai, a),
            ...a0ah[a] || new Set()
        ])][e4(0xc70)]((c, d) => c - d);
}
function a0am(a) {
    const e5 = a0db, b = {
            'lJIBy': e5(0xabf),
            'RZpyl': function (d, f) {
                return d(f);
            },
            'qheDU': function (d, f) {
                return d < f;
            },
            'Egsbb': function (d, f) {
                return d > f;
            }
        }, c = new Set();
    for (const d of a || []) {
        if (typeof d === b[e5(0xa40)])
            continue;
        const f = b[e5(0x3d5)](Number, d);
        if (!Number[e5(0x6ea)](f) || b[e5(0x4fa)](f, 0x1) || b[e5(0x91d)](f, 0xffff))
            continue;
        c[e5(0x102d)](f);
    }
    return c;
}
function a0an(a, b) {
    const e6 = a0db, c = {
            'GpdgX': function (f, g) {
                return f(g);
            }
        };
    if (!a0ah[a])
        a0ah[a] = new Set();
    const d = c[e6(0x48b)](a0am, b);
    a0ah[a]['clear']();
    for (const f of d)
        a0ah[a][e6(0x102d)](f);
}
function a0ao(a, b) {
    const e7 = a0db, c = {
            'UjVpO': function (f, g) {
                return f(g);
            }
        };
    if (!a0ah[a])
        a0ah[a] = new Set();
    const d = c[e7(0xe64)](a0am, b);
    for (const f of d)
        a0ah[a][e7(0x102d)](f);
}
async function a0ap(a, b) {
    const e8 = a0db, c = {
            'Ukwjo': e8(0x289),
            'WboIG': e8(0x519),
            'GWpqf': function (n, o, p) {
                return n(o, p);
            },
            'CnHij': function (n, o) {
                return n < o;
            },
            'WxwcQ': function (n, o) {
                return n > o;
            },
            'jYZph': function (n, o) {
                return n + o;
            },
            'VagtE': 'invalid_port:\x20',
            'AxiOY': function (n, o) {
                return n(o);
            },
            'tPgMg': function (n, o) {
                return n + o;
            },
            'NDnhi': e8(0x4d2),
            'tmJsW': e8(0xa26),
            'dEcGX': function (n, o) {
                return n(o);
            },
            'VUeij': e8(0x230),
            'UtXZj': e8(0xb5a),
            'uTpwj': e8(0x188),
            'haDuy': e8(0x712),
            'TcoIz': e8(0x4e2),
            'VxRFB': e8(0x403)
        }, d = c[e8(0x326)](parseInt, b['params']['port'], 0xa);
    if (!Number[e8(0x6ea)](d) || c[e8(0x939)](d, 0x1) || c['WxwcQ'](d, 0xffff)) {
        a[e8(0x403)](0x3f0, c[e8(0x8f8)](c[e8(0x834)], c[e8(0x90d)](String, b[e8(0x6b3)][e8(0xfad)])[e8(0x234)](0x0, 0x50)));
        return;
    }
    if (!a0al(a0ag)[e8(0x499)](d)) {
        a[e8(0x403)](0x3f0, c['tPgMg'](c[e8(0xb5f)] + d, c['tmJsW']));
        return;
    }
    const f = b[e8(0x6b3)][0x0] || '', g = b[e8(0x1a3)][e8(0x499)]('?') ? b['url']['slice'](c[e8(0x541)](b[e8(0x1a3)][e8(0xc49)]('?'), 0x1)) : '', h = e8(0xb54)['concat'](d, '/')['concat'](f)[e8(0x7b6)](g ? c[e8(0x8f8)]('?', g) : ''), i = {};
    for (const [n, o] of Object[e8(0xa30)](b['headers'] || {})) {
        const p = c[e8(0x9d2)](String, n)[e8(0xcdb)]();
        if (a0a5[e8(0x7a1)](p) || p[e8(0xe8a)](c[e8(0x101b)]) || p[e8(0xe8a)](c[e8(0xc57)]))
            continue;
        if (a0ae[e8(0x499)](p))
            continue;
        i[n] = Array[e8(0x9af)](o) ? o[0x0] : o;
    }
    let j;
    try {
        j = new a0cR(h, { 'headers': i });
    } catch (q) {
        a[e8(0x403)](0x3f3, String(q && q[e8(0x4e2)] || q)['slice'](0x0, 0x64));
        return;
    }
    const l = [];
    let m = ![];
    j['on'](c[e8(0xcb9)], () => {
        const e9 = e8;
        m = !![];
        for (const r of l)
            j[e9(0x2f9)](r[e9(0x9ba)], { 'binary': r['binary'] });
        l['length'] = 0x0;
    }), j['on'](e8(0x4e2), (r, s) => {
        const ea = e8;
        if (a[ea(0x1046)] === a['OPEN'])
            a['send'](r, { 'binary': s });
    }), j['on']('close', () => {
        const eb = e8;
        try {
            a[eb(0x403)](0x3e8, c[eb(0x1cb)]);
        } catch (r) {
        }
    }), j['on'](c[e8(0xc4d)], () => {
        const ec = e8;
        try {
            a['close'](0x3f3, c[ec(0xd17)]);
        } catch (r) {
        }
    }), a['on'](c['TcoIz'], (r, s) => {
        const ed = e8;
        if (m)
            j['send'](r, { 'binary': s });
        else
            l[ed(0x66f)]({
                'data': r,
                'binary': s
            });
    }), a['on'](c['VxRFB'], () => {
        const ee = e8;
        try {
            j[ee(0x403)]();
        } catch (r) {
        }
    }), a['on'](c[e8(0xc4d)], () => {
        try {
            j['close']();
        } catch (r) {
        }
    });
}
function a0aq(a, b) {
    const ef = a0db, c = new Error(b);
    return c[ef(0x73b)] = a, c;
}
function a0ar(a, b, c, d, f, g, h = {}) {
    const eg = a0db, i = {
            'sgNSd': function (j, k) {
                return j(k);
            },
            'BZipF': eg(0x816),
            'XILBI': eg(0x712),
            'jPzoY': function (j, k) {
                return j(k);
            },
            'sCKac': function (j, k) {
                return j > k;
            },
            'TfBbb': function (j, k, l) {
                return j(k, l);
            },
            'pNIBU': function (j, k) {
                return j(k);
            },
            'eeSuB': function (j, k) {
                return j === k;
            },
            'LPvZc': eg(0xf2a)
        };
    return new Promise((j, k) => {
        const ek = eg, l = {
                'PxkmT': function (t, v) {
                    return t(v);
                },
                'AyaeN': function (t, v) {
                    const eh = a0b;
                    return i[eh(0x897)](t, v);
                },
                'caKni': function (t, v) {
                    const ei = a0b;
                    return i[ei(0x84e)](t, v);
                },
                'qQVLC': function (t, v, w) {
                    return i['TfBbb'](t, v, w);
                },
                'SIahe': 'body_too_large',
                'HAdGD': function (t, v) {
                    const ej = a0b;
                    return i[ej(0x897)](t, v);
                }
            };
        let m;
        try {
            m = new URL(b);
        } catch (t) {
            return i[ek(0xa8c)](k, t);
        }
        const n = i['eeSuB'](m[ek(0xe9e)], i['LPvZc']) ? a0h : a0g;
        let o = ![], p = null;
        const q = v => {
                const el = ek;
                if (o)
                    return;
                o = !![];
                if (p)
                    i['sgNSd'](clearTimeout, p);
                i[el(0x8c1)](j, v);
            }, r = v => {
                const em = ek;
                if (o)
                    return;
                o = !![];
                if (p)
                    l['PxkmT'](clearTimeout, p);
                l[em(0x291)](k, v);
            }, s = n[ek(0x4f3)](m, {
                'method': a,
                'headers': c
            }, v => {
                const eo = ek, w = [];
                let x = 0x0, y = ![];
                v['on']('data', z => {
                    const en = a0b;
                    if (y || o)
                        return;
                    x += z[en(0xc93)];
                    if (l['caKni'](x, g)) {
                        y = !![], r(h[en(0x288)] || l[en(0xa79)](a0aq, l[en(0xf89)], en(0x50a))), v[en(0xa60)]();
                        return;
                    }
                    w[en(0x66f)](z);
                }), v['on'](i[eo(0x1d8)], () => {
                    const ep = eo;
                    if (y || o)
                        return;
                    q({
                        'status': v[ep(0x18c)],
                        'headers': v[ep(0x3b2)],
                        'body': Buffer['concat'](w)
                    });
                }), v['on'](i[eo(0xd1f)], r);
            });
        if (h[ek(0x573)]) {
            p = setTimeout(() => {
                const eq = ek;
                l[eq(0xea8)](r, h[eq(0x9ae)] || new Error(eq(0x7a3))), s[eq(0xa60)]();
            }, h[ek(0x573)]);
            if (p['unref'])
                p['unref']();
        }
        s['setTimeout'](f, () => {
            const er = ek;
            l[er(0x291)](r, h[er(0x9ae)] || new Error(er(0x7a3))), s[er(0xa60)]();
        }), s['on'](i[ek(0xd1f)], r);
        if (d && d['length'])
            s[ek(0xbf1)](d);
        s['end']();
    });
}
function a0as(a) {
    const es = a0db, b = {
            'nNCUP': function (d, f) {
                return d(f);
            },
            'FATUN': function (d, f) {
                return d === f;
            },
            'PwvbF': es(0xaa4)
        }, c = {};
    for (const [d, f] of Object[es(0xa30)](a || {})) {
        const g = b['nNCUP'](String, d)[es(0xcdb)]();
        if (a0a5['has'](g) || b[es(0xc2e)](g, es(0x595)) || g[es(0xe8a)](b[es(0xa29)]))
            continue;
        c[d] = f;
    }
    return c;
}
function a0at(a) {
    const et = a0db, b = {
            'jJvwS': function (m, n, o) {
                return m(n, o);
            },
            'bPcBp': function (m, n) {
                return m > n;
            },
            'BrWBq': et(0xd46),
            'OctLO': function (m, n) {
                return m(n);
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
    if (d && !d['includes'](c))
        throw b['jJvwS'](a0aq, et(0xe53), et(0x528)[et(0x7b6)](c, et(0x1b5)));
    if (i && b[et(0x4bd)](i[et(0xc93)], j))
        throw b[et(0xf1e)](a0aq, b[et(0xf3f)], '请求体超过\x20KISAMA_HUB_MAX_BODY\x20('[et(0x7b6)](j, et(0x6f8)));
    const k = et(0xc1c)[et(0x7b6)](c)[et(0x7b6)](f)[et(0x7b6)](g ? '?' + g : ''), l = b[et(0xa4a)](a0ad, h);
    if (a[et(0x92e)])
        l['x-forwarded-for'] = a[et(0x92e)];
    return {
        'url': k,
        'headers': l
    };
}
function a0au(a, b, c, d, f) {
    const eu = a0db, g = {
            'gpQFG': function (h, i) {
                return h(i);
            },
            'MDMxU': function (h, i) {
                return h(i);
            },
            'CVoCS': function (h, i) {
                return h === i;
            },
            'mTklH': eu(0xf2a),
            'XpfVW': 'error'
        };
    return new Promise((h, i) => {
        const ev = eu;
        let j;
        try {
            j = new URL(b);
        } catch (m) {
            return g[ev(0x2f2)](i, m);
        }
        const k = g['CVoCS'](j['protocol'], g['mTklH']) ? a0h : a0g, l = k[ev(0x4f3)](j, {
                'method': a,
                'headers': c
            }, n => {
                const ew = ev;
                g[ew(0xa55)](h, {
                    'status': n[ew(0x18c)],
                    'headers': n[ew(0x3b2)],
                    'res': n
                });
            });
        l['setTimeout'](f, () => l[ev(0xa60)](new Error(ev(0x7a3)))), l['on'](g[ev(0xf1c)], i);
        if (d && d[ev(0xc93)])
            l[ev(0xbf1)](d);
        l['end']();
    });
}
async function a0av(a) {
    const ex = a0db, b = {
            'vLXDH': function (n, o) {
                return n(o);
            },
            'avSBL': function (n, o, p, q, r, s, t) {
                return n(o, p, q, r, s, t);
            },
            'oQXIO': 'loopback_unreachable',
            'ZPHDg': function (n, o) {
                return n(o);
            },
            'QGCpe': function (n, o) {
                return n > o;
            },
            'CGZTG': function (n, o, p) {
                return n(o, p);
            }
        }, {
            url: c,
            headers: d
        } = b[ex(0x180)](a0at, a), {
            port: f,
            maxBody: g,
            relayTimeout: h,
            method: i,
            body: j
        } = a;
    let k, l, m;
    try {
        a[ex(0x173)] ? {
            status: k,
            headers: l,
            body: m
        } = await a['requestFn'](i, c, d, j) : {
            status: k,
            headers: l,
            body: m
        } = await b[ex(0x342)](a0ar, i, c, d, j, h, g);
    } catch (n) {
        if (n && n[ex(0x73b)])
            throw n;
        throw a0aq(b[ex(0x2a5)], b[ex(0x6f3)](String, n && n[ex(0x4e2)] || n)[ex(0x234)](0x0, 0x12c));
    }
    if (b[ex(0xe4c)](m['length'], g))
        throw b[ex(0xf14)](a0aq, ex(0xd46), '响应体超过\x20KISAMA_HUB_MAX_BODY\x20('[ex(0x7b6)](g, '\x20字节)'));
    return {
        'status': k,
        'headers': l,
        'body': m
    };
}
function a0aw(a) {
    const ey = a0db, b = {
            'Terdn': function (f, g) {
                return f(g);
            },
            'XwmDe': function (f, g) {
                return f || g;
            },
            'ULhFX': ey(0xf73),
            'aAmaJ': function (f, g) {
                return f + g;
            }
        }, c = b[ey(0xc2f)](String, b[ey(0x55b)](a, ''))[ey(0xc69)](), d = c[ey(0xc49)](b[ey(0x151)]);
    return d < 0x0 ? '' : c['slice'](b['aAmaJ'](d, 0x3))[ey(0xe84)]('/')[0x0];
}
function a0ax(a) {
    const ez = a0db, b = {
            'MTMkv': function (m, n) {
                return m(n);
            },
            'ZyqfG': function (m, n) {
                return m + n;
            },
            'NSyzz': function (m, n) {
                return m !== n;
            },
            'uJZyz': ez(0x4d8)
        }, c = b[ez(0x934)](String, a || '')[ez(0xc69)](), d = c[ez(0xd62)](/[\t\r\n]/g, ''), f = d[ez(0x2c8)](/^[A-Za-z][A-Za-z0-9+.-]*:([\s\S]*)$/);
    if (!f)
        return ![];
    let g = f[0x1];
    if (g[ez(0xe8a)]('//'))
        g = g['slice'](0x2);
    const h = g[ez(0x2c8)](/^([^/?#\\]*)([\s\S]*)$/);
    if (!h)
        return ![];
    const i = h[0x1], j = h[0x2], k = i[ez(0x234)](b[ez(0x325)](i[ez(0xa0c)]('@'), 0x1)), l = k[ez(0xe84)](':', 0x1)[0x0][ez(0xc69)]()[ez(0xcdb)]();
    if (b[ez(0x3cb)](l, b[ez(0x7f9)]))
        return ![];
    return j['startsWith']('/~') || j[ez(0x499)]('\x5c') && g[ez(0x499)]('/~');
}
function a0ay(a) {
    const eA = a0db, b = {
            'SOTsT': function (d, f) {
                return d(f);
            },
            'vLQpz': function (d, f) {
                return d || f;
            }
        }, c = b[eA(0xc94)](String, b['vLQpz'](a, ''))[eA(0xc69)]();
    return a0ax(c) ? c : c[eA(0xd62)](/\/+$/, '');
}
function a0az(a) {
    const eB = a0db, b = {
            'vpQsH': function (j, k) {
                return j(k);
            },
            'jRpYw': function (j, k) {
                return j || k;
            },
            'Hljay': 'shz.al\x20Hub\x20别名不得包含反斜杠',
            'mZBfz': 'shz.al\x20Hub\x20别名含空白或控制字符',
            'BFjcn': eB(0x1d7),
            'PQceJ': eB(0x4a2),
            'lOfju': function (j, k) {
                return j !== k;
            },
            'uVTTe': eB(0x5e1),
            'QBLzo': 'shz.al\x20Hub\x20别名不得包含\x20userinfo',
            'ZltOj': 'shz.al',
            'JyNjs': function (j, k) {
                return j > k;
            },
            'QJJDX': function (j, k) {
                return j < k;
            },
            'kVZQU': eB(0x69a),
            'HCkNZ': eB(0x514)
        };
    if (!a0ax(a))
        return null;
    const c = b['vpQsH'](String, b[eB(0x7fc)](a, ''))[eB(0xc69)]();
    if (c[eB(0x499)]('\x5c'))
        return b['Hljay'];
    if (/[\s\u0000-\u001f\u007f-\u009f]/['test'](c))
        return b[eB(0x691)];
    if (c[eB(0x499)]('?') || c['includes']('#'))
        return b['BFjcn'];
    const d = c[eB(0x2c8)](/^([A-Za-z][A-Za-z0-9+.-]*):\/\/([^/?#]+)(\/[^?#]*)$/);
    if (!d)
        return b[eB(0xc43)];
    const f = d[0x1][eB(0xcdb)](), g = d[0x2], h = d[0x3];
    if (b[eB(0xef4)](f, b[eB(0xc67)]))
        return eB(0x78d);
    if (g[eB(0x499)]('@'))
        return b[eB(0x4c6)];
    if (g[eB(0x499)](':')) {
        const j = g[eB(0xc49)](':'), k = g['slice'](0x0, j)[eB(0xcdb)](), l = g[eB(0x234)](j + 0x1);
        if (b['lOfju'](k, b[eB(0x1a4)]) || !/^[0-9]+$/[eB(0xc82)](l))
            return eB(0x4a2);
        if (b['JyNjs'](l[eB(0xc93)], 0x5) || Number(l) !== 0x1bb)
            return eB(0x344);
    } else {
        if (g[eB(0xcdb)]() !== b[eB(0x1a4)])
            return b[eB(0xc43)];
    }
    if (!h['startsWith']('/~'))
        return b[eB(0xc43)];
    const i = h['slice'](0x2);
    if (b[eB(0x522)](i[eB(0xc93)], 0x3))
        return b[eB(0x577)];
    if (!/^[A-Za-z0-9+_\-*$=@,;/\[\]]+$/[eB(0xc82)](i))
        return b[eB(0xc28)];
    return null;
}
function a0aA(a) {
    const eC = a0db, b = {
            'yzRkA': function (h, i) {
                return h(i);
            },
            'aSIyr': function (h, i) {
                return h == i;
            },
            'xMSKJ': eC(0xb1b),
            'eKiKW': eC(0xaaf),
            'nTref': 'shz.al\x20响应中的\x20Hub\x20地址含空白或控制字符',
            'otLPN': eC(0x922),
            'DIlQa': function (h, i) {
                return h !== i;
            },
            'xMgBr': eC(0xd3c),
            'elOhU': eC(0xf2a),
            'rJzEh': eC(0x3ba),
            'wpmbA': 'shz.al\x20响应中的\x20Hub\x20地址不得包含\x20userinfo',
            'gRQqt': eC(0xd51),
            'UMhXa': function (h, i) {
                return h < i;
            },
            'BPygp': function (h, i) {
                return h !== i;
            },
            'magdN': function (h, i) {
                return h > i;
            },
            'rNmRq': eC(0x33b)
        }, c = b[eC(0x41f)](String, b[eC(0xefc)](a, null) ? '' : a)['trim']();
    if (!c)
        throw new Error(b[eC(0xff8)]);
    if (c['length'] > 0x200)
        throw new Error(b[eC(0xcff)]);
    if (!/^https?:\/\//['test'](c))
        throw new Error(eC(0xe4e));
    if (c['includes']('\x5c') || /[\s\u0000-\u001f\u007f-\u009f]/[eC(0xc82)](c))
        throw new Error(b[eC(0xc1f)]);
    if (c[eC(0x499)]('?') || c[eC(0x499)]('#'))
        throw new Error(b['otLPN']);
    let d;
    try {
        d = new URL(c);
    } catch (h) {
        throw new Error(eC(0x92a));
    }
    if (b[eC(0xf3b)](d[eC(0xe9e)], b[eC(0x911)]) && d[eC(0xe9e)] !== b['elOhU'])
        throw new Error(b['rJzEh']);
    const f = b['yzRkA'](a0aw, c);
    if (f[eC(0x499)]('@'))
        throw new Error(b['wpmbA']);
    if (f['endsWith'](':'))
        throw new Error(b['gRQqt']);
    if (d[eC(0xfad)] && (b[eC(0xae3)](b[eC(0x41f)](Number, d[eC(0xfad)]), 0x1) || b[eC(0x41f)](Number, d[eC(0xfad)]) > 0xffff))
        throw new Error(eC(0xf9d));
    let g;
    if (f['startsWith']('[')) {
        const i = f[eC(0xc49)](']');
        g = i < 0x0 ? '' : f[eC(0x234)](0x1, i);
        if (b[eC(0x85a)](a0i[eC(0x8a2)](g), 0x6))
            throw new Error(eC(0x33b));
    } else {
        g = f['split'](':', 0x1)[0x0];
        if (!a0i['isIP'](g) && (b[eC(0x486)](g[eC(0xc93)], 0xfd) || !g[eC(0xe84)]('.')[eC(0xe02)](j => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/[eC(0xc82)](j))))
            throw new Error(b[eC(0xb71)]);
    }
    return c[eC(0xd62)](/\/+$/, '');
}
function a0aB(a) {
    const eD = a0db, b = {
            'IHtlm': function (g, h) {
                return g(h);
            },
            'Remot': function (g, h) {
                return g(h);
            },
            'CORHG': 'content-type',
            'iDtuL': eD(0x62f),
            'jJQTW': function (g, h) {
                return g !== h;
            },
            'jAPyL': eD(0x714),
            'gciYk': eD(0xdc6)
        }, c = {};
    for (const [g, h] of Object[eD(0xa30)](a || {}))
        c[b[eD(0xca4)](String, g)['toLowerCase']()] = b[eD(0xbf7)](String, h);
    const d = b[eD(0xbf7)](String, c[b[eD(0xa36)]] || '')[eD(0xe84)](';', 0x1)[0x0][eD(0xc69)]()['toLowerCase'](), f = String(c[b[eD(0x8db)]] || '')[eD(0xc69)]()[eD(0xcdb)]();
    if (b['jJQTW'](d, b[eD(0x6a6)]))
        throw new Error(b['gciYk']);
    if (f && b[eD(0x420)](f, eD(0xfc5)))
        throw new Error(eD(0x963));
}
async function a0aC(a, b = null) {
    const eE = a0db, c = {
            'QLPuz': function (j, k) {
                return j(k);
            },
            'jMWUC': eE(0x714),
            'OMhXA': 'curl/8.5.0',
            'zvFUh': eE(0xfc5),
            'nDJOz': function (j, k, l, m, n, o, p, q) {
                return j(k, l, m, n, o, p, q);
            },
            'chdYn': eE(0xbd6),
            'ajcpK': '请求超过\x2015s\x20总超时',
            'YEHlo': eE(0xaba),
            'aermh': function (j, k) {
                return j > k;
            },
            'riLUa': 'utf-8',
            'aEZlm': eE(0xb08),
            'LwcEO': function (j, k) {
                return j(k);
            }
        }, d = c[eE(0x82e)](a0az, a);
    if (d)
        throw new Error(d);
    const f = {
        'Accept': c[eE(0x39a)],
        'User-Agent': c[eE(0xa98)],
        'Accept-Encoding': c[eE(0x602)]
    };
    let g;
    try {
        g = b ? await b('GET', a, f, null) : await c[eE(0x55c)](a0ar, c[eE(0xca1)], a, f, null, 0x3a98, 0x1000, {
            'totalTimeoutMs': 0x3a98,
            'timeoutError': new Error(c[eE(0xe33)]),
            'tooLargeError': new Error(eE(0xac3))
        });
    } catch (j) {
        throw new Error(c['YEHlo'] + c['QLPuz'](String, j && j['message'] || j)[eE(0x234)](0x0, 0xc8));
    }
    if (g['status'] !== 0xc8)
        throw new Error('shz.al\x20别名解析失败:\x20HTTP\x20'[eE(0x7b6)](g[eE(0xa44)]));
    c['QLPuz'](a0aB, g[eE(0x3b2)]);
    const h = Buffer[eE(0xc0a)](g[eE(0x378)] || '');
    if (c[eE(0xc3e)](h[eE(0xc93)], 0x1000))
        throw new Error('shz.al\x20别名响应超过\x204096\x20字节');
    let i;
    try {
        i = new TextDecoder(c[eE(0xe80)], { 'fatal': !![] })[eE(0x1f4)](h);
    } catch (k) {
        throw new Error(c[eE(0x99d)]);
    }
    return c[eE(0x913)](a0aA, i);
}
function a0aD(a, c, d) {
    const eF = a0db, g = {
            'Wrpxm': function (k, l) {
                return k || l;
            },
            'EUWvd': function (k, l) {
                return k - l;
            },
            'DPdBo': function (k, l) {
                return k * l;
            }
        }, h = Math['max'](0.5, g[eF(0x2a4)](c, 0x2)), i = Math[eF(0x9a4)](h, g['Wrpxm'](d, 0x3c)), j = Math[eF(0x9a4)](0x0, g['EUWvd'](a, 0x1));
    return Math[eF(0xb95)](g[eF(0xc41)](h, Math[eF(0xe2e)](0x2, j)), i);
}
function a0aE() {
    const eG = a0db;
    return new Date()['toISOString']()[eG(0xd62)](/\.\d{3}Z$/, 'Z');
}
class a0aF extends Error {
    constructor(a, b) {
        const eH = a0db, c = { 'WSybU': eH(0x8d6) };
        super('['['concat'](a, ']\x20')[eH(0x7b6)](b)), this['name'] = c[eH(0xaf6)], this[eH(0x1e8)] = a;
    }
}
class a0aG {
    static [a0db(0x699)] = parseInt(process.env.EXEC_TIMEOUT || '30');
    static ['EXEC_SHELL_MODE'] = (process.env.EXEC_SHELL || a0db(0x2ce))['toLowerCase']() === 'true';
    static [a0db(0x87f)] = (process.env.DEBUG || a0db(0x4cb))[a0db(0xcdb)]() === a0db(0x2ce);
    static [a0db(0xb30)] = parseInt(process.env.TIMESTAMP_WINDOW || '3600');
    static [a0db(0x9fc)] = parseInt(process.env.LOG_LEVEL || (this[a0db(0x87f)] ? '0' : '3'), 0xa);
    static ['ECDSA_PUBLIC_KEY_PEM'] = a0aG[a0db(0xd9a)](a0db(0x638), a0db(0x3df)) || 'ECDSA公钥内容';
    static [a0db(0xcdc)] = a0aG['_getConfigValue']('ECIES_PUBKEY', 'keys/agent_ecies_pub.b64') || 'ECIES公钥内容';
    static [a0db(0xc9a)] = parseInt(process.env.TEMPKEY_TTL || a0db(0x31c), 0xa);
    static ['TEMPKEY_MAX_TTL_HOURS'] = parseInt(process.env.TEMPKEY_MAX_TTL || a0db(0x31c), 0xa);
    static ['FILE_ROOT'] = a0T();
    static ['MAX_UPLOAD_SIZE'] = parseInt(process.env.MAX_UPLOAD_SIZE || a0db(0xad9));
    static [a0db(0x252)] = (process.env.FOLLOW_SYMLINKS || 'false')[a0db(0xcdb)]() === a0db(0x2ce);
    static [a0db(0xa5b)] = Number[a0db(0xdc0)](parseInt(process.env.DOWNLOAD_ENCRYPT_MAX || '4194304', 0xa)) ? parseInt(process.env.DOWNLOAD_ENCRYPT_MAX || a0db(0x28d), 0xa) : 0x400000;
    static ['FILE_AUDIT_LOG'] = (process.env.FILE_AUDIT_LOG || a0db(0x2ce))[a0db(0xcdb)]() === 'true';
    static ['InitTask'] = !![];
    static [a0db(0x93e)] = [];
    static ['crontasks'] = {};
    static ['cronloop'] = ![];
    static ['TASK_TIMEOUT'] = parseInt(process.env.TASK_TIMEOUT || a0db(0xc27));
    static [a0db(0x9b6)] = parseInt(process.env.CRON_INTERVAL || '30');
    static [a0db(0x930)] = [];
    static [a0db(0xb57)] = [];
    static ['MAX_TASK_LOG_SIZE'] = parseInt(process.env.MAX_TASK_LOG || a0db(0x870));
    static [a0db(0x7e8)] = process.env.HOST || a0db(0x619);
    static [a0db(0x6b7)] = parseInt(process.env.KPORT || process.env.PORT || process.env.SERVER_PORT || a0db(0xece));
    static ['KMODE'] = ((() => {
        const eI = a0db, a = {
                'ugJcv': function (c, d) {
                    return c || d;
                }
            }, b = (process.env.KMODE || '0')[eI(0xc69)]();
        return /^2q(?:uic)?$/i[eI(0xc82)](b) ? '2' : a[eI(0xc7c)](b, '0');
    })());
    static [a0db(0x4fd)] = /^2q(?:uic)?$/i[a0db(0xc82)]((process.env.KMODE || '')[a0db(0xc69)]());
    static ['KNAME'] = (process.env.KNAME || '')[a0db(0xc69)]();
    static ['KNAME_KEY'] = (process.env.KNAME_KEY || '')[a0db(0xc69)]();
    static [a0db(0x928)] = process.env.KPATH || '';
    static [a0db(0xf23)] = a0ay(process.env.KHUB || '');
    static ['KHUB_PUBLIC_URL'] = (process.env.KHUB_PUBLIC_URL || '')[a0db(0xc69)]()[a0db(0xd62)](/\/+$/, '');
    static [a0db(0x977)] = (process.env.KHUB_GROUP || '')[a0db(0xc69)]()[a0db(0xcdb)]();
    static [a0db(0xd61)] = a0a6(process.env.KHUB_PORTS || '');
    static [a0db(0xf09)] = a0a6(process.env.KPROXY_PORTS || '');
    static [a0db(0xd7d)] = parseFloat(process.env.KISAMA_HUB_RETRY_BASE_SECONDS || '2') || 0x2;
    static [a0db(0x1e6)] = parseFloat(process.env.KISAMA_HUB_RETRY_MAX_SECONDS || '60') || 0x3c;
    static [a0db(0x3da)] = parseFloat(process.env.KISAMA_HUB_PING_INTERVAL || '20') || 0x14;
    static [a0db(0x5fa)] = parseFloat(process.env.KISAMA_HUB_RELAY_TIMEOUT || '60') || 0x3c;
    static ['KISAMA_HUB_MAX_BODY'] = parseInt(process.env.KISAMA_HUB_MAX_BODY || String(0x40 * 0x400 * 0x400), 0xa) || 0x40 * 0x400 * 0x400;
    static ['DNS_MODE'] = (process.env.KISAMA_DNS || 'off')['trim']()[a0db(0xcdb)]();
    static ['DOH_SERVERS'] = (process.env.KISAMA_DOH_SERVERS || '')[a0db(0xc69)]();
    static [a0db(0x760)] = [
        a0db(0x6ad),
        a0db(0xf1b),
        a0db(0x678)
    ];
    static ['AGENT_VERSION'] = process.env.AGENT_VERSION || a0db(0x830);
    static ['SESSION_KEY'] = a0k[a0db(0x3e5)](0x20)['toString'](a0db(0x9d9));
    static [a0db(0xa16)] = a0a2[a0db(0xbe5)]();
    static [a0db(0x9b2)]() {
        const eJ = a0db, a = {
                'BCvjx': eJ(0x103a),
                'nKabP': eJ(0x9d9),
                'IQyci': 'kisama-ws-token-v1'
            };
        return a0k['createHmac'](a[eJ(0xd59)], Buffer[eJ(0xc0a)](this['SESSION_KEY'], a[eJ(0x758)]))['update'](a[eJ(0x969)])[eJ(0x2c7)](a['nKabP']);
    }
    static [a0db(0x30b)]() {
        const eK = a0db, a = { 'SELQn': eK(0x5d9) }, b = a0a2['generatePair']();
        this[eK(0xa16)][eK(0xce5)] = b[eK(0xce5)], this[eK(0x628)][eK(0x298)][eK(0x9ab)] = b[eK(0xce5)]['private_b64'], this[eK(0x6fd)] = a0k[eK(0x3e5)](0x20)[eK(0x34b)](eK(0x9d9)), this[eK(0xdff)] = null, this[eK(0x496)] = 0x0, a0R[eK(0x936)](a[eK(0x23d)]);
    }
    static [a0db(0x628)] = {
        'controller': { 'private': this[a0db(0xa16)][a0db(0xce5)][a0db(0xc6e)] },
        'agent': { 'public': this[a0db(0xa16)]['agent']['public_b64'] }
    };
    static [a0db(0x47b)] = 0xe10;
    static [a0db(0x6e0)] = 0x1e;
    static [a0db(0xccf)] = 0x3c;
    static [a0db(0xe09)] = 0x1e;
    static [a0db(0x914)] = null;
    static ['_baseinfo_p_promise'] = null;
    static [a0db(0xda6)] = null;
    static [a0db(0x4ba)] = 0x0;
    static [a0db(0x9ce)] = 0x0;
    static [a0db(0x5eb)] = null;
    static [a0db(0x3a5)] = null;
    static [a0db(0x987)] = 0x0;
    static [a0db(0x4b5)] = 0x0;
    static [a0db(0x470)] = null;
    static [a0db(0xdff)] = null;
    static [a0db(0x496)] = 0x0;
    static [a0db(0xb50)] = null;
    static [a0db(0xd32)]() {
        const eL = a0db, a = {
                'nDBvE': function (b, c) {
                    return b(c);
                }
            };
        return a[eL(0x603)](Number, process[eL(0x48e)][eL(0xc40)]() / 0xf4240n);
    }
    static [a0db(0x596)](a) {
        return a ? { ...a } : null;
    }
    static async ['getBaseInfoP']() {
        const eM = a0db;
        if (this[eM(0x914)])
            return this['_cloneBaseInfoPart'](this[eM(0x914)]);
        return !this[eM(0x8b9)] && (this[eM(0x8b9)] = new a0aR()[eM(0x58c)]()[eM(0x653)](a => {
            const eN = eM;
            return a0R[eN(0x7a5)](eN(0x42c)[eN(0x7b6)](a[eN(0x4e2)]), 0x1), a0aR[eN(0xdc5)]();
        })[eM(0xeb3)](a => {
            const eO = eM;
            return this[eO(0x914)] = a, a;
        })['finally'](() => {
            const eP = eM;
            this[eP(0x8b9)] = null;
        })), this[eM(0x596)](await this[eM(0x8b9)]);
    }
    static async [a0db(0x17c)](a) {
        const eQ = a0db, b = {
                'yLtLd': function (d, f) {
                    return d < f;
                },
                'gUUDV': function (d, f) {
                    return d - f;
                },
                'sJBie': function (d, f) {
                    return d * f;
                },
                'KrEJR': function (d, f) {
                    return d < f;
                },
                'XhYJl': function (d, f) {
                    return d - f;
                }
            }, c = this[eQ(0xd32)]();
        if (this[eQ(0xda6)] && b[eQ(0x33c)](b[eQ(0xc77)](c, this['_baseinfo_local_time']), b[eQ(0x334)](this[eQ(0x6e0)], 0x3e8)))
            return this[eQ(0x596)](this[eQ(0xda6)]);
        if (this[eQ(0x9ce)] && b[eQ(0xd79)](b[eQ(0x20a)](c, this[eQ(0x9ce)]), b[eQ(0x334)](this[eQ(0xccf)], 0x3e8)))
            return this[eQ(0x596)](this[eQ(0xda6)] || a0aR['localFallback']());
        return !this[eQ(0x5eb)] && (this[eQ(0x5eb)] = new a0aR()[eQ(0xe26)](a)[eQ(0xeb3)](d => {
            const eR = eQ;
            return this[eR(0xda6)] = d, this['_baseinfo_local_time'] = this['_baseInfoNowMs'](), this[eR(0x9ce)] = 0x0, d;
        })[eQ(0x653)](d => {
            const eS = eQ;
            return a0R['debug'](eS(0x48d)[eS(0x7b6)](d[eS(0x4e2)]), 0x1), this['_baseinfo_local_fail_time'] = this[eS(0xd32)](), this[eS(0xda6)] || a0aR[eS(0xa69)]();
        })[eQ(0xbda)](() => {
            const eT = eQ;
            this[eT(0x5eb)] = null;
        })), this[eQ(0x596)](await this[eQ(0x5eb)]);
    }
    static async ['getBaseInfoNet']() {
        const eU = a0db, a = {
                'JkDWG': function (c, d) {
                    return c < d;
                },
                'aNqRq': function (c, d) {
                    return c - d;
                },
                'vxSDh': function (c, d) {
                    return c * d;
                }
            }, b = this['_baseInfoNowMs']();
        if (this['_baseinfo_net_cache'] && a[eU(0x20f)](a[eU(0x193)](b, this[eU(0x987)]), a[eU(0xcf1)](this['BASEINFO_CACHE_TTL'], 0x3e8)))
            return this[eU(0x596)](this[eU(0x3a5)]);
        if (this[eU(0x4b5)] && b - this[eU(0x4b5)] < this[eU(0xccf)] * 0x3e8)
            return this['_cloneBaseInfoPart'](this[eU(0x3a5)] || a0aR[eU(0x8b4)]());
        return !this[eU(0x470)] && (this[eU(0x470)] = new a0aR()['collectNetInfo']()[eU(0xeb3)](c => {
            const eV = eU;
            return this[eV(0x3a5)] = c, this[eV(0x987)] = this[eV(0xd32)](), this[eV(0x4b5)] = 0x0, c;
        })['catch'](c => {
            const eW = eU;
            return a0R['debug']('BaseInfo\x20net\x20组探测失败,\x20沿用上次成功值:\x20'[eW(0x7b6)](c[eW(0x4e2)]), 0x1), this[eW(0x4b5)] = this[eW(0xd32)](), this[eW(0x3a5)] || a0aR[eW(0x8b4)]();
        })[eU(0xbda)](() => {
            const eX = eU;
            this[eX(0x470)] = null;
        })), this[eU(0x596)](await this[eU(0x470)]);
    }
    static [a0db(0xd9a)](a, b) {
        const eY = a0db, c = { 'cAOhi': eY(0xfc2) }, d = process.env[a];
        if (d)
            return d;
        const f = a0o[eY(0x536)](__dirname, b);
        if (a0l[eY(0x3b4)](f))
            try {
                return a0l[eY(0x5df)](f, c[eY(0x148)])['trim']();
            } catch (g) {
            }
        return '';
    }
    static ['validate']() {
        const eZ = a0db, a = {
                'LUMcf': eZ(0xc86),
                'GwXKO': eZ(0x7ee),
                'gDbml': function (b, c) {
                    return b > c;
                },
                'IxHvr': eZ(0x271),
                'Mxwnz': eZ(0xa17),
                'rUmpq': eZ(0xdb0),
                'OCGQQ': eZ(0x1031),
                'NOSWg': eZ(0xbfd)
            };
        if (!this[eZ(0x87f)]) {
            const b = [];
            !this[eZ(0x14e)] && b[eZ(0x66f)](a[eZ(0x1047)]);
            !this[eZ(0xcdc)] && b[eZ(0x66f)](a['GwXKO']);
            if (a['gDbml'](b[eZ(0xc93)], 0x0)) {
                const c = a['IxHvr'][eZ(0xe84)]('|');
                let d = 0x0;
                while (!![]) {
                    switch (c[d++]) {
                    case '0':
                        a0R['debug'](a['Mxwnz']);
                        continue;
                    case '1':
                        a0R[eZ(0x712)](a[eZ(0x59e)]);
                        continue;
                    case '2':
                        process[eZ(0x53c)](0x1);
                        continue;
                    case '3':
                        a0R[eZ(0x7a5)](a[eZ(0xf11)]);
                        continue;
                    case '4':
                        b[eZ(0x9fb)](f => a0R[eZ(0x712)](eZ(0xff2)[eZ(0x7b6)](f)));
                        continue;
                    case '5':
                        a0R[eZ(0x7a5)](a[eZ(0x97c)]);
                        continue;
                    }
                    break;
                }
            }
        }
    }
    static [a0db(0xc79)](a = {}) {
        const f0 = a0db, b = {
                'GXYKv': function (c, d) {
                    return c !== d;
                },
                'mVWAw': function (c, d) {
                    return c !== d;
                },
                'rmPOc': function (c, d, f) {
                    return c(d, f);
                },
                'TBRmh': function (c, d) {
                    return c(d);
                },
                'WuZEU': function (c, d) {
                    return c(d);
                },
                'CmjxF': function (c, d) {
                    return c !== d;
                },
                'LpGwk': function (c, d) {
                    return c(d);
                },
                'IaYXj': function (c, d) {
                    return c(d);
                },
                'eZgLN': function (c, d) {
                    return c !== d;
                },
                'ETQse': function (c, d) {
                    return c(d);
                },
                'SGFpm': function (c, d) {
                    return c !== d;
                },
                'MnQkW': function (c, d) {
                    return c(d);
                },
                'VsMaI': function (c, d) {
                    return c(d);
                }
            };
        if (!a)
            return;
        b['GXYKv'](a[f0(0x6b7)], undefined) && b[f0(0x329)](a[f0(0x6b7)], null) && (this[f0(0x6b7)] = b[f0(0x974)](parseInt, String(a[f0(0x6b7)]), 0xa));
        a[f0(0x14e)] && (this[f0(0x14e)] = a[f0(0x14e)]['trim']());
        a[f0(0xcdc)] && (this[f0(0xcdc)] = a['ECIES_PUBLIC_KEY_PEM'][f0(0xc69)]());
        if (a['KMODE'] !== undefined && a[f0(0x2c5)] !== null) {
            const c = String(a[f0(0x2c5)])['trim']();
            if (/^(?:0|1|2|2q|2quic|3)$/i[f0(0xc82)](c)) {
                const d = c[f0(0xcdb)]();
                this[f0(0x2c5)] = d['startsWith']('2') ? '2' : d, this[f0(0x4fd)] = /^2q(?:uic)?$/[f0(0xc82)](d);
            } else
                this[f0(0x2c5)] = '0', this['KMODE_QUIC'] = ![], a0R[f0(0x936)](f0(0x4fe)['concat'](String(a[f0(0x2c5)]), f0(0xdd5)));
        }
        a[f0(0x964)] && b['TBRmh'](String, a[f0(0x964)])[f0(0xc69)]() && (this[f0(0x964)] = b[f0(0x794)](String, a[f0(0x964)])['trim']()), a['KNAME_KEY'] && String(a[f0(0x144)])[f0(0xc69)]() && (this[f0(0x144)] = b['TBRmh'](String, a[f0(0x144)])[f0(0xc69)]()), a['KPATH'] && b[f0(0x794)](String, a['KPATH'])['trim']() && (this['KPATH'] = b[f0(0x516)](String, a[f0(0x928)])[f0(0xc69)]()), b[f0(0xda5)](a[f0(0xf23)], undefined) && b[f0(0x102c)](a['KHUB'], null) && (this[f0(0xf23)] = b['LpGwk'](a0ay, b[f0(0xe2a)](String, a[f0(0xf23)]))), a[f0(0x227)] !== undefined && b[f0(0x35d)](a[f0(0x227)], null) && (this[f0(0x227)] = String(a[f0(0x227)])[f0(0xc69)]()[f0(0xd62)](/\/+$/, '')), b[f0(0xda5)](a[f0(0xd61)], undefined) && b['eZgLN'](a[f0(0xd61)], null) && (this[f0(0xd61)] = b[f0(0xe2a)](a0a6, b[f0(0xbca)](String, a[f0(0xd61)]))), b[f0(0xda5)](a[f0(0xf09)], undefined) && b[f0(0xab6)](a[f0(0xf09)], null) && (this[f0(0xf09)] = b['MnQkW'](a0a6, b[f0(0xa14)](String, a[f0(0xf09)])));
    }
}
const a0aH = require('dns'), a0aI = require(a0db(0xb58));
class a0aJ {
    static [a0db(0xde4)] = 0x1e;
    static [a0db(0x37b)] = 0x258;
    static ['NEGATIVE_TTL'] = 0x3c;
    static [a0db(0x6f9)] = 0x3c;
    static [a0db(0x1012)] = 0x12c;
    static [a0db(0xd7b)];
    static [a0db(0xf83)] = null;
    constructor(a = {}) {
        const f1 = a0db, b = (a['servers'] && a['servers'][f1(0xc93)] ? a[f1(0x249)] : a0aG[f1(0x760)])[f1(0x281)](c => String(c)[f1(0xc69)]()[f1(0xd62)](/\/+$/, ''))['filter'](Boolean);
        this[f1(0x249)] = b[f1(0xc93)] ? b : [...a0aG[f1(0x760)]], this[f1(0x8ed)] = a[f1(0x8ed)] || 0xbb8, this['queryFn'] = a[f1(0x4a8)] || ((c, d, f) => this[f1(0x4da)](c, d, f)), this[f1(0x777)] = new Map(), this[f1(0xbb6)] = new Map(), this[f1(0x711)] = this[f1(0x249)][f1(0x281)](() => 0x0), this[f1(0x174)] = 0x0;
    }
    async [a0db(0x568)](a, b) {
        const f2 = a0db, c = {
                'AbNKE': function (j, k) {
                    return j === k;
                },
                'bWclE': function (j, k) {
                    return j * k;
                },
                'leFMD': function (j, k) {
                    return j + k;
                },
                'lpDKu': 'nxdomain',
                'THbug': function (j, k) {
                    return j + k;
                },
                'PNHHF': function (j, k) {
                    return j || k;
                },
                'ndsnH': function (j, k) {
                    return j > k;
                }
            };
        b = c[f2(0xdc7)](b, 0x0);
        const d = ''[f2(0x7b6)](a, '|')['concat'](b), f = Date['now'](), g = this['cache'][f2(0xd5d)](d);
        if (g && c[f2(0xe15)](g['expire'], f))
            return g['ips'][f2(0x234)]();
        const h = this[f2(0xbb6)][f2(0xd5d)](d);
        if (h)
            return h;
        const i = ((async () => {
            const f3 = f2, j = await this[f3(0x6d1)](a, b);
            if (c[f3(0xa32)](j[f3(0xa44)], 'ok') && j[f3(0x4d3)][f3(0xc93)]) {
                const k = c['bWclE'](Math[f3(0xb95)](Math['max'](j[f3(0x60a)], a0aJ[f3(0xde4)]), a0aJ[f3(0x37b)]), 0x3e8);
                return this[f3(0x777)][f3(0x759)](d, {
                    'ips': j[f3(0x4d3)][f3(0x234)](),
                    'expire': c[f3(0x5bc)](Date[f3(0x43d)](), k)
                }), j[f3(0x4d3)][f3(0x234)]();
            }
            if (c[f3(0xa32)](j[f3(0xa44)], c[f3(0x434)]))
                return this[f3(0x777)][f3(0x759)](d, {
                    'ips': [],
                    'expire': c[f3(0xbc3)](Date[f3(0x43d)](), c[f3(0xb6b)](a0aJ[f3(0x8f9)], 0x3e8))
                }), [];
            return null;
        })());
        this['inflight'][f2(0x759)](d, i);
        try {
            return await i;
        } finally {
            this['inflight'][f2(0x8c3)](d);
        }
    }
    async [a0db(0x6d1)](a, b) {
        const f4 = a0db, c = {
                'SNiiC': function (k, l) {
                    return k !== l;
                },
                'xErPW': function (k, l) {
                    return k === l;
                },
                'drkvX': f4(0x844),
                'kJezn': f4(0x712)
            }, d = [];
        if (b !== 0x6)
            d[f4(0x66f)]([
                0x1,
                0x4
            ]);
        if (c['SNiiC'](b, 0x4))
            d['push']([
                0x1c,
                0x6
            ]);
        const f = {
            0x4: [],
            0x6: []
        };
        let g = ![], h = ![], i = ![], j = a0aJ['TTL_MAX'];
        for (const [k, l] of d) {
            try {
                const m = await this[f4(0x5e0)](a, k);
                c['xErPW'](m['status'], 'ok') && m[f4(0x4d3)][f4(0xc93)] ? (g = !![], f[l] = m['ips'], j = Math[f4(0xb95)](j, m[f4(0x60a)])) : h = !![];
            } catch (n) {
                i = !![];
            }
        }
        if (g)
            return {
                'status': 'ok',
                'ips': this[f4(0xe3d)](f[0x6], f[0x4]),
                'ttl': j
            };
        if (h && !i)
            return {
                'status': c[f4(0x2ad)],
                'ips': [],
                'ttl': 0x0
            };
        return {
            'status': c[f4(0x1ce)],
            'ips': [],
            'ttl': 0x0
        };
    }
    async ['queryOne'](a, b) {
        const f5 = a0db, c = {
                'RvYSi': function (f, g) {
                    return f < g;
                },
                'snVPg': function (f, g) {
                    return f + g;
                },
                'TXOJP': function (f, g) {
                    return f * g;
                },
                'bEXkf': function (f, g) {
                    return f === g;
                },
                'QdbvX': f5(0x80d),
                'DMCYI': 'nxdomain',
                'WWInW': function (f, g) {
                    return f !== g;
                },
                'pgtdz': function (f, g) {
                    return f !== g;
                },
                'hKNny': f5(0xb77)
            }, d = a0aJ[f5(0xccc)](a);
        for (let f = 0x0; c[f5(0xd5a)](f, this[f5(0x249)][f5(0xc93)]); f++) {
            if (c[f5(0xd5a)](Date['now'](), this['failUntil'][f]))
                continue;
            let g;
            try {
                g = await this[f5(0x4a8)](this[f5(0x249)][f], d, b);
            } catch (l) {
                this[f5(0x711)][f] = c['snVPg'](Date[f5(0x43d)](), c[f5(0x582)](a0aJ[f5(0x6f9)], 0x3e8));
                continue;
            }
            const h = g && c[f5(0x1000)](typeof g, c[f5(0x8fb)]) ? g[f5(0x57a)] || 0x0 : 0x1;
            if (c['bEXkf'](h, 0x3))
                return {
                    'status': c[f5(0xbbf)],
                    'ips': [],
                    'ttl': 0x0
                };
            if (c['WWInW'](h, 0x0))
                continue;
            const j = [];
            let k = a0aJ[f5(0x37b)];
            for (const m of g['Answer'] || []) {
                if (!m || c[f5(0x9ac)](m[f5(0x52d)], b))
                    continue;
                if (typeof m['data'] !== 'string' || !a0aJ[f5(0xcc2)](m['data'], b))
                    continue;
                j[f5(0x66f)](m[f5(0x9ba)]);
                const n = parseInt(m[f5(0xb1e)], 0xa);
                if (Number[f5(0xdc0)](n))
                    k = Math[f5(0xb95)](k, n);
            }
            if (j[f5(0xc93)])
                return {
                    'status': 'ok',
                    'ips': [...new Set(j)],
                    'ttl': k
                };
            return {
                'status': c['DMCYI'],
                'ips': [],
                'ttl': 0x0
            };
        }
        throw new Error(c[f5(0x6fb)]);
    }
    [a0db(0x4da)](a, b, c) {
        const f6 = a0db, d = {
                'cjSli': function (f, g) {
                    return f(g);
                },
                'kygIh': f6(0xfc2),
                'TbOlJ': f6(0x9ba),
                'iEibV': function (f, g) {
                    return f(g);
                },
                'LahLm': f6(0xbd6),
                'BsTyZ': f6(0xded),
                'PxaQN': 'error'
            };
        return new Promise((f, g) => {
            const f8 = f6, h = {
                    'enzYD': function (j, k) {
                        const f7 = a0b;
                        return d[f7(0x244)](j, k);
                    },
                    'iIroz': d[f8(0xcaf)],
                    'XboRL': function (j, k) {
                        const f9 = f8;
                        return d[f9(0x244)](j, k);
                    },
                    'GqhAt': d['TbOlJ'],
                    'zVscl': f8(0x816)
                }, i = a0h[f8(0x4f3)](''[f8(0x7b6)](a, f8(0x192))['concat'](d[f8(0x574)](encodeURIComponent, b), f8(0xb86))[f8(0x7b6)](c), {
                    'method': d[f8(0x392)],
                    'timeout': this[f8(0x8ed)],
                    'headers': {
                        'accept': 'application/dns-json',
                        'user-agent': f8(0xe71)[f8(0x7b6)](a0aG[f8(0xa2f)])
                    }
                }, j => {
                    const fb = f8, k = {
                            'EEjhE': function (m, n) {
                                const fa = a0b;
                                return h[fa(0x5ee)](m, n);
                            },
                            'uSdGp': h['iIroz']
                        };
                    if (j[fb(0x18c)] !== 0xc8) {
                        j['resume'](), h['XboRL'](g, new Error('doh\x20http\x20status\x20'['concat'](j[fb(0x18c)])));
                        return;
                    }
                    const l = [];
                    j['on'](h[fb(0xe75)], m => l[fb(0x66f)](m)), j['on'](h[fb(0x1007)], () => {
                        const fc = fb;
                        try {
                            k['EEjhE'](f, JSON[fc(0x49c)](Buffer[fc(0x7b6)](l)[fc(0x34b)](k['uSdGp'])));
                        } catch (m) {
                            g(m);
                        }
                    });
                });
            i['on'](d[f8(0x6c5)], () => i[f8(0xa60)](new Error(f8(0x644)))), i['on'](d[f8(0xb4b)], g), i['end']();
        });
    }
    [a0db(0x1ae)](a) {
        const fd = a0db, b = {
                'kZwKP': function (d, f) {
                    return d - f;
                },
                'PGmBb': function (d, f) {
                    return d * f;
                }
            }, c = Date[fd(0x43d)]();
        b[fd(0xa64)](c, this[fd(0x174)]) >= b['PGmBb'](a0aJ['WARN_INTERVAL'], 0x3e8) && (this[fd(0x174)] = c, a0R['warn'](fd(0xae6)[fd(0x7b6)](a, '\x22\x20本次回落系统解析\x20(可用性优先)')));
    }
    ['orderAddresses'](a, b) {
        const fe = a0db, c = [...new Set(a)], d = [...new Set(b)];
        if (!c[fe(0xc93)])
            return d;
        if (!d['length'])
            return c;
        return this[fe(0xce9)]() ? c['concat'](d) : d[fe(0x7b6)](c);
    }
    [a0db(0xce9)]() {
        const ff = a0db, a = { 'OAFCS': ff(0xa10) };
        if (a0aJ[ff(0xd7b)] === undefined)
            try {
                const b = a0aI[ff(0xc53)](a['OAFCS']);
                b[ff(0x403)](), a0aJ[ff(0xd7b)] = !![];
            } catch (c) {
                a0aJ[ff(0xd7b)] = ![];
            }
        return a0aJ['_ipv6Usable'];
    }
    static [a0db(0xcc2)](a, b) {
        const fg = a0db, c = {
                'IVcOv': function (d, f) {
                    return d === f;
                }
            };
        return c['IVcOv'](a0i[fg(0x8a2)](a), b === 0x1 ? 0x4 : 0x6);
    }
    static [a0db(0xccc)](a) {
        const fh = a0db;
        if (/^[\x00-\x7F]*$/[fh(0xc82)](a))
            return a;
        try {
            return new URL('http://'['concat'](a))['hostname'];
        } catch (b) {
            return a;
        }
    }
}
const a0aK = a0aH[a0db(0x6da)];
function a0aL(a, b) {
    const fi = a0db, c = {
            'tDypV': function (f, g) {
                return f === g;
            },
            'dCNjP': 'ENOTFOUND',
            'WsDOL': function (f, g) {
                return f(g);
            },
            'zYtww': function (f, g, h) {
                return f(g, h);
            },
            'ngqQy': function (f, g, h, i) {
                return f(g, h, i);
            },
            'kuEHd': function (f, g) {
                return f === g;
            },
            'FieyZ': fi(0xfeb),
            'jSXDd': function (f, g) {
                return f !== g;
            },
            'jdeKd': fi(0xd8d),
            'klVTI': 'object',
            'adGzI': function (f, g) {
                return f || g;
            },
            'CYLSS': fi(0x42a),
            'jxjqL': fi(0xb79),
            'JPKwn': fi(0x734),
            'IpFCm': function (f, g) {
                return f !== g;
            },
            'sEJfU': 'number'
        }, d = b || a0aK;
    return function f(g, h, i) {
        const fj = fi;
        c[fj(0x698)](typeof h, c[fj(0x277)]) && (i = h, h = {});
        if (c[fj(0xcba)](typeof g, c[fj(0xb53)]) || !g || a0i[fj(0x8a2)](g))
            return d[fj(0x231)](a0aH, g, h, i);
        const j = h || {};
        let k = typeof j === c[fj(0xbce)] ? j[fj(0x88e)] || 0x0 : c['adGzI'](j, 0x0);
        if (k === c['CYLSS'] || k === fj(0x31b))
            k = 0x4;
        else {
            if (k === c[fj(0xf5c)] || k === c['JPKwn'])
                k = 0x6;
            else {
                if (c[fj(0x4fb)](typeof k, c[fj(0x446)]))
                    k = 0x0;
            }
        }
        const l = c[fj(0x3b1)](typeof j, c[fj(0xbce)]) && !!j[fj(0x416)];
        a[fj(0x568)](g, k)[fj(0xeb3)](m => {
            const fk = fj;
            if (c[fk(0x3b1)](m, null))
                return a[fk(0x1ae)](g), d[fk(0x231)](a0aH, g, h, i);
            if (!m[fk(0xc93)]) {
                const n = new Error('getaddrinfo\x20ENOTFOUND\x20'[fk(0x7b6)](g, fk(0xbf0)));
                return n['code'] = c[fk(0x9aa)], n[fk(0xf6f)] = 'getaddrinfo', n[fk(0xedf)] = g, c['WsDOL'](i, n);
            }
            l ? c['zYtww'](i, null, m[fk(0x281)](o => ({
                'address': o,
                'family': a0i[fk(0x8a2)](o)
            }))) : c[fk(0x518)](i, null, m[0x0], a0i[fk(0x8a2)](m[0x0]));
        })[fj(0x653)](m => i(m || new Error(fj(0xf2f))));
    };
}
function a0aM(a = null) {
    const fl = a0db, b = {
            'rXKIK': function (f, g) {
                return f(g);
            },
            'Ohvbz': function (f, g) {
                return f === g;
            },
            'jEpdA': function (f, g) {
                return f !== g;
            },
            'pnLrE': function (f, g, h) {
                return f(g, h);
            }
        };
    if (a0aJ['_globalHook'])
        return a0aJ[fl(0xf83)];
    const c = b['rXKIK'](String, b['Ohvbz'](a, null) ? a0aG[fl(0x2d9)] : a)[fl(0xc69)]()['toLowerCase']();
    if (b['jEpdA'](c, 'on'))
        return null;
    let d = null;
    return a0aG[fl(0x571)] && (d = a0aG[fl(0x571)][fl(0xe84)](/[,\s]+/)[fl(0x281)](f => f[fl(0xc69)]())[fl(0x407)](Boolean)), a0aJ[fl(0xf83)] = new a0aJ({ 'servers': d }), a0aH[fl(0x6da)] = b['pnLrE'](a0aL, a0aJ[fl(0xf83)], a0aK), a0R['info'](fl(0x779)[fl(0x7b6)](a0aJ[fl(0xf83)][fl(0x249)][fl(0x536)](',\x20'))), a0aJ[fl(0xf83)];
}
a0aM();
class a0aN {
    constructor() {
        const fm = a0db;
        this[fm(0xcd0)] = null, this['onExpired'] = null;
    }
    [a0db(0xfdc)](a) {
        const fn = a0db, b = {
                'Awiaa': function (c, d) {
                    return c === d;
                },
                'TomLC': function (c, d) {
                    return c * d;
                }
            };
        this[fn(0x41b)]();
        if (this[fn(0xcd0)]) {
            if (b[fn(0xe69)](this[fn(0xcd0)][fn(0x5f9)], b[fn(0x372)](a, 0xe10)))
                return this['_key'];
            const c = this[fn(0xcd0)][fn(0x376)];
            this[fn(0xcd0)] = null, a0R[fn(0x936)](fn(0x909)['concat'](c));
            if (typeof this[fn(0x242)] === 'function')
                try {
                    this[fn(0x242)]();
                } catch (d) {
                    a0R[fn(0x712)](fn(0xfac)[fn(0x7b6)](d[fn(0x4e2)]));
                }
        }
        return this[fn(0xcd0)] = this['_generate'](a), a0R[fn(0x1028)](fn(0xf9b)[fn(0x7b6)](this[fn(0xcd0)]['key_id'], fn(0xc6c))[fn(0x7b6)](a, fn(0x64f))), this[fn(0xcd0)];
    }
    ['getActiveEcdsaVk']() {
        const fo = a0db;
        this['_expireCurrent']();
        if (this['_key'])
            return this['_key'][fo(0xbb3)];
        return null;
    }
    [a0db(0x509)]() {
        const fp = a0db;
        this[fp(0x41b)]();
        if (this[fp(0xcd0)])
            return this[fp(0xcd0)][fp(0xbbd)];
        return null;
    }
    [a0db(0x41b)]() {
        const fq = a0db, a = {
                'xXsWr': function (b, c) {
                    return b === c;
                }
            };
        if (this[fq(0xcd0)] && this[fq(0x247)](this['_key'])) {
            const b = this[fq(0xcd0)][fq(0x376)];
            this[fq(0xcd0)] = null, a0R['warn'](fq(0xb7e)[fq(0x7b6)](b));
            if (a[fq(0x926)](typeof this[fq(0x242)], fq(0xfeb)))
                try {
                    this[fq(0x242)]();
                } catch (c) {
                    a0R[fq(0x712)](fq(0xb20)[fq(0x7b6)](c[fq(0x4e2)]));
                }
        }
    }
    [a0db(0x247)](a) {
        const fr = a0db, b = {
                'GerSD': function (c, d) {
                    return c >= d;
                },
                'jrMYh': function (c, d) {
                    return c / d;
                }
            };
        return b[fr(0x89a)](Math[fr(0x241)](b['jrMYh'](Date[fr(0x43d)](), 0x3e8)), a[fr(0xd58)]);
    }
    [a0db(0xd25)](a) {
        const ft = a0db, b = {
                'aRCFu': ft(0xc4b),
                'tGASG': ft(0xfd5),
                'kfIug': ft(0xec7),
                'ajAFn': 'jwk',
                'FjVjm': ft(0x3b7),
                'OVmQX': function (o, p) {
                    return o - p;
                },
                'MtQWG': function (o, p) {
                    return o * p;
                },
                'bQHpR': function (o, p) {
                    return o + p;
                },
                'PPcWI': 'hex',
                'TTLgN': ft(0x9d9)
            }, {
                privateKey: c,
                publicKey: d
            } = a0k[ft(0x8af)]('ec', { 'namedCurve': b[ft(0xfbe)] }), f = c[ft(0x3ad)]({
                'type': ft(0xeab),
                'format': b[ft(0x4bb)]
            }), g = d[ft(0x3ad)]({
                'type': b[ft(0xd4e)],
                'format': b['tGASG']
            }), h = a0k[ft(0x3e5)](0x20), i = Buffer[ft(0xc0a)](a0B[ft(0xa0d)](h, ![])), j = c[ft(0x3ad)]({ 'format': b['ajAFn'] }), k = d[ft(0x3ad)]({
                'type': b[ft(0xd4e)],
                'format': b[ft(0xfd3)]
            }), l = k[ft(0xb99)](b[ft(0x166)](k[ft(0xc93)], 0x41)), m = Math[ft(0x241)](Date[ft(0x43d)]() / 0x3e8), n = b[ft(0x4e0)](a, 0xe10);
        return {
            'key_id': a0k[ft(0x3e5)](0x8)['toString'](ft(0x87b)),
            'created_at': m,
            'expires_at': b[ft(0xf10)](m, n),
            'ttl_seconds': n,
            'ecdsa_private_key': f,
            'ecdsa_public_key': g,
            'ecies_private_key': h[ft(0x34b)](b[ft(0x410)]),
            'ecies_public_key': i[ft(0x34b)](b[ft(0x410)]),
            'ecdsa_private_hex': Buffer['from'](j['d'], ft(0xe36))[ft(0x34b)](b[ft(0x410)]),
            'ecdsa_public_b64': Buffer[ft(0xc0a)](a0A[ft(0x674)][ft(0xddf)](l)[ft(0x1c5)](!![]))['toString'](b['TTLgN']),
            'ecies_public_b64': Buffer[ft(0xc0a)](a0B['getPublicKey'](h, !![]))['toString'](ft(0x9d9)),
            'ecdsa_vk': d,
            'ecies_pub': i
        };
    }
}
class a0aO {
    constructor(a, b) {
        const fu = a0db, c = {
                'ZKgiI': fu(0x9d9),
                'JGBmQ': 'P-256',
                'bjvTS': fu(0x694)
            };
        this['ecdsaPubkey'] = null, this['eciesPubkey'] = null;
        if (a)
            try {
                const d = a[fu(0xc69)]();
                if (d['startsWith'](fu(0x7ea)))
                    this[fu(0x4b2)] = a0k[fu(0x953)](d);
                else {
                    const f = Buffer['from'](d, c[fu(0xe48)]), g = a0A[fu(0x674)][fu(0xddf)](f), h = g[fu(0x1c5)](![]), i = m => m[fu(0x34b)](fu(0x9d9))[fu(0xd62)](/\+/g, '-')[fu(0xd62)](/\//g, '_')[fu(0xd62)](/=/g, ''), j = i(Buffer[fu(0xc0a)](h[fu(0x234)](0x1, 0x21))), k = i(Buffer[fu(0xc0a)](h[fu(0x234)](0x21, 0x41))), l = {
                            'kty': 'EC',
                            'crv': c[fu(0x9d8)],
                            'x': j,
                            'y': k
                        };
                    this[fu(0x4b2)] = a0k[fu(0x953)]({
                        'key': l,
                        'format': c[fu(0xd29)]
                    });
                }
            } catch (m) {
                a0R[fu(0x712)](fu(0x425)[fu(0x7b6)](m[fu(0x4e2)])), this[fu(0x4b2)] = null;
            }
        if (b)
            try {
                this[fu(0xad0)] = a0w['toByteArray'](b[fu(0xc69)]());
            } catch (n) {
                a0R['warn'](fu(0x92c)[fu(0x7b6)](n[fu(0x4e2)]));
            }
    }
    [a0db(0xcb6)](a, b, c, d, f, g, h = null) {
        const fv = a0db, i = {
                'xDUtR': fv(0x2e7),
                'ncaGh': function (j, k) {
                    return j - k;
                },
                'NDLRk': function (j, k) {
                    return j - k;
                },
                'NmwCk': function (j, k, l, m, n, o) {
                    return j(k, l, m, n, o);
                },
                'DTSOj': fv(0x4f0)
            };
        if (!this[fv(0x4b2)])
            throw new Error(i['xDUtR']);
        try {
            const j = parseInt(f), k = Math[fv(0x241)](Date[fv(0x43d)]() / 0x3e8);
            if (Math[fv(0x8c2)](i[fv(0x233)](k, j)) > a0aG['TIMESTAMP_WINDOW'])
                throw new Error(fv(0xa75)[fv(0x7b6)](Math[fv(0x8c2)](i[fv(0x474)](k, j)), fv(0x525))[fv(0x7b6)](a0aG['TIMESTAMP_WINDOW'], 's'));
            const l = i[fv(0x7b4)](a0aP, a, b, c, d, f);
            if (this[fv(0xd6a)](this[fv(0x4b2)], l, g))
                return fv(0xf18);
            if (h && this[fv(0xd6a)](h, l, g))
                return fv(0xde7);
            throw new Error(i['DTSOj']);
        } catch (m) {
            throw new Error(fv(0xfc4)[fv(0x7b6)](m['message']));
        }
    }
    ['_verifyWith'](a, b, c) {
        const fw = a0db;
        if (!a)
            return ![];
        try {
            const d = a0w['toByteArray'](c), f = a0k[fw(0x990)]('SHA256');
            return f['update'](b), f[fw(0x9da)](a, d);
        } catch (g) {
            return ![];
        }
    }
    [a0db(0xdc3)](a, b = null) {
        const fx = a0db, c = {
                'nFjHB': 'ECIES\x20public\x20key\x20not\x20initialized,\x20cannot\x20encrypt\x20response',
                'XqGZQ': fx(0xda9),
                'MTPGL': function (d, f, g) {
                    return d(f, g);
                },
                'iheRX': fx(0x9d9)
            };
        if (a0aG[fx(0x87f)])
            return JSON[fx(0xc0c)](a);
        if (!this[fx(0xad0)])
            throw new Error(c[fx(0xba9)]);
        try {
            const d = JSON['stringify'](a), f = Buffer['from'](d, c[fx(0x3ae)]), g = b || Buffer[fx(0xc0a)](this[fx(0xad0)]), h = c[fx(0xe50)](a0v, g, f);
            return Buffer['from'](h)['toString'](c[fx(0x70b)]);
        } catch (i) {
            throw new Error('ECIES\x20response\x20encryption\x20failed:\x20'[fx(0x7b6)](i[fx(0x4e2)]));
        }
    }
    [a0db(0x5bf)](a, b) {
        const fy = a0db, c = {
                'kCAbR': function (d, f) {
                    return d !== f;
                },
                'XDeYT': fy(0x6d9),
                'bOJEr': fy(0x9d9),
                'bRJrr': fy(0xfc2),
                'pwiqb': fy(0xb63),
                'RGSeJ': fy(0x868)
            };
        if (!b || c[fy(0xcc3)](b[fy(0xc93)], 0x20))
            throw new Error(c[fy(0x3f2)]);
        try {
            const d = Buffer[fy(0xc0a)](a, c[fy(0x585)])[fy(0x34b)](c['bRJrr']), f = JSON[fy(0x49c)](d);
            if (!f[fy(0xa4b)] || !f[fy(0xe4d)] || !f[fy(0xfc6)])
                throw new Error(c['pwiqb']);
            const g = Buffer[fy(0xc0a)](f[fy(0xa4b)], c['bOJEr']), h = Buffer[fy(0xc0a)](f[fy(0xe4d)], c['bOJEr']), i = Buffer[fy(0xc0a)](f[fy(0xfc6)], c[fy(0x585)]), j = a0k[fy(0xcd5)](c['RGSeJ'], b, g);
            j[fy(0x9a3)](h);
            let k = j[fy(0x20d)](i, null, c[fy(0x842)]);
            return k += j['final'](c['bRJrr']), k;
        } catch (l) {
            throw new Error(fy(0x9c8)[fy(0x7b6)](l[fy(0x4e2)]));
        }
    }
    ['encryptData'](a, b) {
        const fz = a0db, c = {
                'OOhjn': function (d, f) {
                    return d !== f;
                },
                'XOwRv': fz(0xa5f),
                'ayaMq': fz(0x9d9),
                'yrHBD': fz(0xfc2)
            };
        if (!b || c[fz(0x82b)](b[fz(0xc93)], 0x20))
            throw new Error(c[fz(0xc99)]);
        try {
            const d = a0k['randomBytes'](0xc), f = a0k[fz(0x1d0)](fz(0x868), b, d), g = Buffer[fz(0x7b6)]([
                    f[fz(0x20d)](a),
                    f['final']()
                ]), h = f[fz(0x3c8)](), i = {
                    'nonce': d['toString'](c['ayaMq']),
                    'tag': h[fz(0x34b)](c['ayaMq']),
                    'ciphertext': g[fz(0x34b)](c[fz(0x471)])
                };
            return Buffer[fz(0xc0a)](JSON[fz(0xc0c)](i), c['yrHBD'])[fz(0x34b)](c[fz(0x471)]);
        } catch (j) {
            throw new Error(fz(0x239)['concat'](j[fz(0x4e2)]));
        }
    }
}
function a0aP(a, b, c, d, f) {
    const fA = a0db, g = { 'vKUxk': fA(0x103a) };
    return !c && (c = a0k[fA(0x871)](g['vKUxk'])[fA(0x20d)](Buffer[fA(0x46b)](0x0))['digest'](fA(0x87b))), ''[fA(0x7b6)](a, '\x0a')[fA(0x7b6)](b, '\x0a')['concat'](c, '\x0a')[fA(0x7b6)](d, '\x0a')['concat'](f);
}
function a0aQ(a, b = null) {
    const fB = a0db, c = {
            'JVdCh': '/api/proxy/',
            'VBfeI': fB(0x4cb),
            'zXEiU': 'Content-Length',
            'koXFS': fB(0xff9),
            'kwCZz': fB(0x980),
            'ZmusG': function (d, f) {
                return d === f;
            },
            'MRmgD': fB(0xf43),
            'hOXnq': function (d, f) {
                return d === f;
            },
            'nvlCn': fB(0xd8d),
            'VEohJ': function (d, f) {
                return d === f;
            },
            'XKCAC': fB(0xde7),
            'PBohY': function (d, f) {
                return d === f;
            },
            'IRcBM': 'utf8',
            'MWazJ': fB(0x9d9),
            'tNjVw': fB(0xa27),
            'xgizQ': fB(0xda7),
            'QXEcO': fB(0x3aa),
            'BpmRP': function (d) {
                return d();
            },
            'QwQsw': fB(0xaaa),
            'URbOK': fB(0x776),
            'TVqtH': 'OPTIONS',
            'YDFvi': function (d, f) {
                return d === f;
            },
            'tsvsq': function (d) {
                return d();
            },
            'uMXSN': fB(0x9c3),
            'MYTGQ': fB(0x95a),
            'AEDVM': 'X-Timestamp',
            'hFKDf': fB(0xffb),
            'EBEci': fB(0xda2),
            'WtJEO': 'Missing\x20auth\x20headers',
            'IPTpI': fB(0xa52),
            'PKRgc': function (d, f) {
                return d !== f;
            },
            'TTYPv': fB(0xda9),
            'SQSWR': 'sha256',
            'EAvpW': fB(0x87b),
            'GWZEU': function (d, f) {
                return d === f;
            },
            'swgMz': fB(0xf18),
            'LnLnJ': function (d, f) {
                return d === f;
            },
            'fFhvL': fB(0xf67),
            'AbRkA': 'true',
            'zHfoK': fB(0x3a6),
            'zPIHw': function (d) {
                return d();
            }
        };
    return async (d, f, g) => {
        const fC = fB;
        if (d['path'][fC(0xe8a)](c['QXEcO']))
            return c[fC(0xcc0)](g);
        if (d[fC(0x257)][fC(0xe8a)](fC(0x8cf)) && !d[fC(0x257)][fC(0xe8a)](c[fC(0x85c)]) || d[fC(0x257)][fC(0xe8a)](c[fC(0xbe7)]))
            return c[fC(0xcc0)](g);
        const h = f['send'];
        f[fC(0x2f9)] = function (n) {
            const fD = fC;
            if (d[fD(0x257)][fD(0xe8a)](c[fD(0x8b3)]))
                return h[fD(0x231)](this, n);
            if (a0aG['DEBUG']) {
                const o = typeof n === fD(0xd8d) ? n : Buffer[fD(0x539)](n) ? n : JSON[fD(0xc0c)](n);
                return f[fD(0x759)]('x-encrypted', c[fD(0x21c)]), f[fD(0x759)](c[fD(0x8ae)], Buffer[fD(0x91c)](o)[fD(0x34b)]()), h[fD(0x231)](this, o);
            }
            if (f[fD(0xd5d)](c[fD(0xb7d)]) && f[fD(0xd5d)](c[fD(0xb7d)])[fD(0x499)](c[fD(0xc14)]))
                try {
                    if (d[fD(0x1aa)]) {
                        let p;
                        if (c[fD(0x8cb)](d[fD(0x257)], c[fD(0x8e0)])) {
                            const q = c[fD(0x7c0)](typeof n, c['nvlCn']) ? JSON['parse'](n) : n;
                            let r = null;
                            c['VEohJ'](d['key_source'], c[fD(0xd97)]) && b && (r = b['getActiveEciesPub']());
                            const s = a[fD(0xdc3)](q, r);
                            p = typeof s === c[fD(0x612)] ? s : JSON[fD(0xc0c)](s);
                        } else {
                            const t = Buffer[fD(0x539)](n) ? n : c[fD(0xe16)](typeof n, c[fD(0x612)]) ? Buffer['from'](n, c[fD(0xd5b)]) : Buffer[fD(0xc0a)](JSON[fD(0xc0c)](n), 'utf8');
                            p = a[fD(0xb07)](t, Buffer['from'](a0aG[fD(0x6fd)], c[fD(0x335)]));
                        }
                        return f[fD(0x759)](fD(0xda7), fD(0x2ce)), f[fD(0x759)](c[fD(0xb18)], a0aG[fD(0xa2f)]), f[fD(0x759)](c[fD(0x8ae)], Buffer['byteLength'](p, c[fD(0xd5b)])['toString']()), h[fD(0x231)](this, p);
                    } else {
                        const u = c[fD(0xe16)](typeof n, c[fD(0x612)]) ? n : JSON['stringify'](n);
                        return f[fD(0x759)](c[fD(0x8ae)], Buffer['byteLength'](u, c[fD(0xd5b)])[fD(0x34b)]()), h[fD(0x231)](this, u);
                    }
                } catch (v) {
                    if (!f['headersSent']) {
                        const w = JSON[fD(0xc0c)]({ 'error': fD(0xa19)[fD(0x7b6)](v[fD(0x4e2)]) });
                        return f[fD(0xa44)](0x1f4), f['set'](c['koXFS'], fD(0x980)), f['set'](c['zXEiU'], Buffer[fD(0x91c)](w, c[fD(0xd5b)])[fD(0x34b)]()), h['call'](this, w);
                    }
                    throw v;
                }
            return h[fD(0x231)](this, n);
        };
        const i = f[fC(0x816)];
        f[fC(0x816)] = function (...n) {
            const fE = fC;
            return a0aG[fE(0x87f)] && !d[fE(0x257)][fE(0xe8a)](c['JVdCh']) && !f[fE(0xd5d)](c[fE(0x1bd)]) && f[fE(0x759)](fE(0xda7), c['VBfeI']), i[fE(0xc18)](this, n);
        };
        if (c[fC(0x7c0)](d[fC(0xb10)], c[fC(0x3b9)]) || c[fC(0x8ce)](d['method'], fC(0xe7c)))
            return a0aG[fC(0x87f)] && f[fC(0x759)](fC(0xda7), 'false'), c['BpmRP'](g);
        d[fC(0x1aa)] = ![];
        const j = [
            c[fC(0x8e0)],
            '/api/status'
        ];
        if (a0aG[fC(0x87f)])
            return d[fC(0x1aa)] = !![], c[fC(0x3e3)](g);
        const k = d[fC(0x3b2)][c[fC(0x40c)]] || d[fC(0x3b2)][c[fC(0xb8f)]], l = d[fC(0x3b2)]['x-timestamp'] || d['headers'][c['AEDVM']], m = d[fC(0x3b2)][c[fC(0x5a1)]] || d['headers'][c[fC(0x222)]];
        if (!k || !l || !m)
            return j['includes'](d[fC(0x257)]) ? g() : f[fC(0xa44)](0x191)[fC(0x3c1)]({ 'error': c['WtJEO'] });
        try {
            let n = Buffer[fC(0x46b)](0x0);
            if (d[fC(0x257)] !== c[fC(0x79f)] && !(d[fC(0x257)]['startsWith'](fC(0x8cf)) && c[fC(0xf8f)](d[fC(0x257)], c[fC(0x85c)]))) {
                if (Buffer[fC(0x539)](d[fC(0x378)]))
                    n = d['body'];
                else {
                    if (typeof d[fC(0x378)] === 'string')
                        n = Buffer[fC(0xc0a)](d['body'], c[fC(0x954)]);
                }
            }
            const o = n['length'] > 0x0 ? a0k['createHash'](c[fC(0xe01)])['update'](n)[fC(0x2c7)](c[fC(0xf1a)]) : '', p = b ? b[fC(0x8b1)]() : null, q = a[fC(0xcb6)](d['method'], d[fC(0x257)], o, k, l, m, p);
            d['is_authenticated'] = !![], d[fC(0xd82)] = c[fC(0xb94)](q, 'temp') ? c[fC(0xd97)] : c[fC(0x1032)];
        } catch (r) {
            return j[fC(0x499)](d[fC(0x257)]) ? c[fC(0x3e3)](g) : f[fC(0xa44)](0x191)[fC(0x3c1)]({ 'error': fC(0xfc4)['concat'](r[fC(0x4e2)]) });
        }
        if (d['body'] && c[fC(0x8f1)](typeof d[fC(0x378)], c['nvlCn'])) {
            const s = (d[fC(0x3b2)][c[fC(0xf42)]] || '')['toLowerCase']() === c[fC(0x8c4)];
            try {
                if (s && d[fC(0x1aa)]) {
                    const t = Buffer[fC(0xc0a)](a0aG[fC(0x6fd)], fC(0x9d9)), u = a['decryptData'](d[fC(0x378)], t);
                    d['body'] = JSON[fC(0x49c)](u);
                } else {
                    if (d[fC(0x378)][fC(0xe8a)](c[fC(0x878)])) {
                        const v = Buffer[fC(0xc0a)](d[fC(0x378)], fC(0x9d9))[fC(0x34b)](c[fC(0x954)]);
                        d[fC(0x378)] = JSON[fC(0x49c)](v);
                    } else {
                        if (d[fC(0x378)][fC(0xc69)]()[fC(0xe8a)]('{') || d[fC(0x378)][fC(0xc69)]()['startsWith']('['))
                            d[fC(0x378)] = JSON[fC(0x49c)](d[fC(0x378)]);
                        else {
                            if (c[fC(0xfef)](d[fC(0x378)][fC(0xc69)](), ''))
                                d[fC(0x378)] = {};
                        }
                    }
                }
            } catch (w) {
                return a0R[fC(0x712)](fC(0x2da)[fC(0x7b6)](w[fC(0x4e2)])), f[fC(0xa44)](0x190)[fC(0x3c1)]({ 'error': 'Invalid\x20body\x20format:\x20'[fC(0x7b6)](w[fC(0x4e2)]) });
            }
        }
        c['zPIHw'](g);
    };
}
class a0aR {
    constructor() {
        const fF = a0db, a = {
                'qZahI': function (b, c) {
                    return b / c;
                }
            };
        this[fF(0x2a1)] = {
            'rx': 0x0,
            'tx': 0x0
        }, this['totalNetworkUp'] = 0x0, this[fF(0xaec)] = 0x0, this['lastNetworkTime'] = a['qZahI'](Date[fF(0x43d)](), 0x3e8);
    }
    async [a0db(0xbb5)]() {
        const fG = a0db, a = {
                'jHiId': fG(0x237),
                'yHFuT': function (d, f) {
                    return d === f;
                },
                'tgwqB': fG(0x9a4),
                'gTGkB': fG(0xbcb),
                'LqgaO': 'utf8',
                'wHdud': function (d, f, g) {
                    return d(f, g);
                },
                'DkQcB': fG(0xfbd),
                'gTvXj': function (d, f) {
                    return d > f;
                },
                'KgAIB': function (d, f) {
                    return d(f);
                },
                'cpyZu': function (d, f) {
                    return d - f;
                },
                'FpTtx': function (d, f) {
                    return d - f;
                }
            };
        let b = null, c = null;
        try {
            const d = (await a0m[fG(0xd33)](a[fG(0x3a4)], fG(0xfc2)))['trim']();
            b = a['yHFuT'](d, a[fG(0x153)]) ? null : parseInt(d, 0xa), c = parseInt((await a0m[fG(0xd33)](a[fG(0x887)], a['LqgaO']))['trim'](), 0xa);
        } catch {
            try {
                b = a[fG(0x5d5)](parseInt, (await a0m[fG(0xd33)](fG(0x2cc), a[fG(0x56a)]))['trim'](), 0xa), c = a[fG(0x5d5)](parseInt, (await a0m[fG(0xd33)](a['DkQcB'], a[fG(0x56a)]))[fG(0xc69)](), 0xa);
                if (a['gTvXj'](b, 0x7ffffffffffff000))
                    b = null;
            } catch {
                const f = await a0u[fG(0xe52)]();
                b = f['total'], c = f[fG(0xb62)];
            }
        }
        if (a[fG(0xb5b)](b, null)) {
            const g = await a0u[fG(0xe52)]();
            b = g[fG(0x594)], (a[fG(0xb5b)](c, null) || a[fG(0xee2)](isNaN, c)) && (c = g[fG(0xb62)]);
        }
        return {
            'total': b,
            'used': c,
            'available': a[fG(0x96e)](b, c),
            'free': a[fG(0x890)](b, c),
            'cached': 0x0,
            'buffers': 0x0
        };
    }
    async [a0db(0x309)]() {
        const fH = a0db, a = await this[fH(0x58c)](), b = await this[fH(0xe26)](a[fH(0x4bf)]), c = await this[fH(0x506)](), d = a0aR[fH(0x479)](a, b, c);
        return a0R[fH(0x7a5)](fH(0x79c)[fH(0x7b6)](JSON[fH(0xc0c)](d, null, 0x2)), 0x1), d;
    }
    static [a0db(0x479)](a, b, c) {
        const fI = a0db;
        return {
            'arch': a[fI(0x83c)],
            'cpu_cores': a[fI(0x7e7)],
            'cpu_name': a[fI(0x6e8)],
            'disk_total': b[fI(0xe38)],
            'gpu_name': a[fI(0x1024)],
            'ipv4': c['ipv4'] ?? null,
            'ipv6': c[fI(0x734)] ?? null,
            'mem_total': b[fI(0xa4c)],
            'os': a['os'],
            'kernel_version': a[fI(0x67a)],
            'swap_total': b[fI(0x875)],
            'version': a[fI(0xc2c)],
            'virtualization': a[fI(0x4bf)],
            'marks': Array[fI(0x9af)](a[fI(0x639)]) ? [...a['marks']] : []
        };
    }
    static ['staticFallback']() {
        const fJ = a0db;
        return {
            'arch': '',
            'cpu_cores': 0x0,
            'cpu_name': '',
            'gpu_name': '',
            'os': '',
            'kernel_version': '',
            'version': a0aG[fJ(0xa2f)],
            'virtualization': '',
            'marks': []
        };
    }
    static [a0db(0xa69)]() {
        return {
            'disk_total': 0x0,
            'mem_total': 0x0,
            'swap_total': 0x0
        };
    }
    static [a0db(0x8b4)]() {
        return {
            'ipv4': null,
            'ipv6': null
        };
    }
    async ['collectStaticInfo']() {
        const fK = a0db;
        let a = {}, b = {};
        try {
            a = await a0u[fK(0xa49)]();
        } catch (d) {
            a0R[fK(0x7a5)](fK(0x57c)[fK(0x7b6)](d[fK(0x4e2)]), 0x1);
        }
        try {
            b = await a0u[fK(0xa00)]();
        } catch (f) {
            a0R[fK(0x7a5)]('获取\x20OS\x20信息失败:\x20'[fK(0x7b6)](f[fK(0x4e2)]), 0x1);
        }
        let c = '';
        try {
            c = await this['_getVirtualization']();
        } catch (g) {
            a0R['debug'](fK(0x906)[fK(0x7b6)](g[fK(0x4e2)]), 0x1);
        }
        return {
            'arch': a0p['arch']() || '',
            'cpu_cores': a['cores'] || 0x0,
            'cpu_name': a[fK(0xdf6)] || '',
            'gpu_name': '',
            'os': ''[fK(0x7b6)](b[fK(0x481)] || '', '\x20')['concat'](b['release'] || '')[fK(0xc69)](),
            'kernel_version': b[fK(0x27a)] || '',
            'version': a0aG[fK(0xa2f)],
            'virtualization': c,
            'marks': this[fK(0x4aa)]()
        };
    }
    async [a0db(0xe26)](a) {
        const fL = a0db;
        let b = 0x0;
        try {
            b = (await a0u[fL(0xaa6)]())[0x0]?.[fL(0x5fe)] || 0x0;
        } catch (d) {
            a0R['debug'](fL(0x864)['concat'](d[fL(0x4e2)]), 0x1);
        }
        let c = {
            'total': 0x0,
            'swaptotal': 0x0
        };
        try {
            c = await this[fL(0xbb5)]() || c;
        } catch (f) {
            a0R[fL(0x7a5)]('获取内存信息失败:\x20'[fL(0x7b6)](f['message']), 0x1);
        }
        return {
            'disk_total': b,
            'mem_total': c['total'] || 0x0,
            'swap_total': c[fL(0x269)] || 0x0
        };
    }
    async ['collectNetInfo']() {
        const fM = a0db, a = {
                'SgObu': function (d, f) {
                    return d === f;
                },
                'IPZtm': fM(0x693),
                'GeYob': function (d, f) {
                    return d === f;
                },
                'BFwmw': fM(0xb44),
                'zxNvd': function (d, f) {
                    return d === f;
                }
            }, [b, c] = await Promise['allSettled']([
                this['getPublicIpV4'](),
                this[fM(0x609)]()
            ]);
        if (a[fM(0x2dc)](b[fM(0xa44)], a[fM(0x6df)]))
            a0R['debug'](fM(0x217)[fM(0x7b6)](b[fM(0xc81)]), 0x1);
        if (a[fM(0x2dc)](c[fM(0xa44)], a['IPZtm']))
            a0R['debug'](fM(0x773)[fM(0x7b6)](c[fM(0xc81)]), 0x1);
        return {
            'ipv4': a[fM(0xef7)](b[fM(0xa44)], a[fM(0xe04)]) ? b[fM(0xc60)] : null,
            'ipv6': a[fM(0x739)](c[fM(0xa44)], a['BFwmw']) ? c[fM(0xc60)] : null
        };
    }
    static [a0db(0x6a2)] = '/proc';
    static ['MARKS_DEV_ROOT'] = a0db(0xe4f);
    static [a0db(0xa5d)] = a0db(0x17f);
    static ['MARKS_RUN_ROOT'] = a0db(0xab1);
    static [a0db(0x35a)] = '/';
    [a0db(0x4aa)]() {
        const fN = a0db, a = {
                'SEDoe': function (d, f) {
                    return d === f;
                },
                'UzCzS': 'linux',
                'qKZxN': 'root',
                'falzY': 'kvm',
                'cgpak': 'systemd',
                'IeAKg': fN(0x9eb),
                'CugXg': function (d) {
                    return d();
                },
                'smIHH': fN(0x504),
                'Bdrmw': fN(0x8be)
            }, b = [];
        if (a[fN(0x70e)](process['platform'], a[fN(0xc45)])) {
            const d = [
                [
                    a['qKZxN'],
                    () => this[fN(0x303)]()
                ],
                [
                    a[fN(0xfc7)],
                    () => this[fN(0xc80)]()
                ],
                [
                    fN(0x629),
                    () => this['_markPterodactyl']()
                ],
                [
                    a[fN(0x558)],
                    () => this[fN(0xacb)]()
                ],
                [
                    fN(0xf99),
                    () => this[fN(0x91f)]()
                ],
                [
                    a[fN(0x675)],
                    () => this[fN(0x751)]()
                ]
            ];
            for (const [f, g] of d) {
                try {
                    if (a[fN(0xde0)](g))
                        b[fN(0x66f)](f);
                } catch (h) {
                    a0R[fN(0x7a5)]('marks\x20探测失败\x20['[fN(0x7b6)](f, fN(0xe89))['concat'](h[fN(0x4e2)]), 0x1);
                }
            }
        }
        const c = [
            [
                a[fN(0xa42)],
                () => this[fN(0x945)]()
            ],
            [
                'kmode1',
                () => this[fN(0xe24)]()
            ],
            [
                a[fN(0x784)],
                () => this[fN(0x67d)]()
            ],
            [
                fN(0x5f1),
                () => this[fN(0x248)]()
            ]
        ];
        for (const [i, j] of c) {
            try {
                if (a[fN(0xde0)](j))
                    b[fN(0x66f)](i);
            } catch (k) {
                a0R[fN(0x7a5)](fN(0x177)[fN(0x7b6)](i, fN(0xe89))[fN(0x7b6)](k[fN(0x4e2)]), 0x1);
            }
        }
        return a0R[fN(0x7a5)](fN(0x68d)['concat'](b[fN(0x536)](',') || '(none)'), 0x1), b;
    }
    [a0db(0x945)]() {
        const fO = a0db, a = {
                'Lonhq': function (b, c) {
                    return b === c;
                }
            };
        return a[fO(0xad2)](a0aY[fO(0x6f1)]['enabled'], !![]);
    }
    [a0db(0xe24)]() {
        const fP = a0db;
        return a0aG[fP(0x2c5)] === '1';
    }
    [a0db(0x67d)]() {
        const fQ = a0db, a = {
                'fjPzR': function (b, c) {
                    return b === c;
                }
            };
        return a[fQ(0xbbc)](a0aG[fQ(0x2c5)], '2');
    }
    [a0db(0x248)]() {
        const fR = a0db, a = {
                'CZAHV': function (b, c) {
                    return b === c;
                }
            };
        return a[fR(0x60c)](a0aG[fR(0x2c5)], '3');
    }
    ['_markRoot']() {
        const fS = a0db, a = {
                'QWEXY': function (b, c) {
                    return b !== c;
                },
                'MUCoT': 'function',
                'nSHso': function (b, c) {
                    return b !== c;
                },
                'UsfqQ': function (b, c) {
                    return b === c;
                },
                'pHQdc': function (b, c) {
                    return b === c;
                }
            };
        if (a[fS(0x827)](typeof process[fS(0xcc1)], a[fS(0x942)]) || a['nSHso'](typeof process[fS(0x7f3)], a[fS(0x942)]))
            return ![];
        return a['UsfqQ'](process[fS(0xcc1)](), 0x0) && a[fS(0x78e)](process[fS(0x7f3)](), 0x0);
    }
    [a0db(0xc80)]() {
        const fT = a0db;
        return a0aR['_charDeviceRW'](a0o[fT(0x536)](a0aR['MARKS_DEV_ROOT'], fT(0x709)), 0xa, 0xe8);
    }
    [a0db(0x91f)]() {
        const fU = a0db, a = {
                'ojMiY': fU(0xf99),
                'AgSNQ': fU(0xfa0),
                'CbmCc': 'bin/fusermount3',
                'fCDKK': fU(0x5b8),
                'mUALp': fU(0x448),
                'tbgrV': function (b, c) {
                    return b & c;
                }
            };
        if (!a0aR[fU(0x9fa)](a0o['join'](a0aR['MARKS_DEV_ROOT'], a[fU(0xacc)]), 0xa, 0xe5))
            return ![];
        if (this[fU(0xcef)](0x15))
            return !![];
        for (const b of [
                a[fU(0x63b)],
                a[fU(0xcfe)],
                a[fU(0xeaf)],
                a['mUALp']
            ]) {
            try {
                const c = a0l[fU(0x1ea)](a0o[fU(0x536)](a0aR['MARKS_ROOT'], b));
                if (c[fU(0x26f)]() && a[fU(0xf34)](c[fU(0x7d0)], 0x800) && a[fU(0xf34)](c[fU(0x7d0)], 0x49))
                    return !![];
            } catch {
            }
        }
        return ![];
    }
    [a0db(0x751)]() {
        const fV = a0db;
        return this[fV(0xcef)](0xc);
    }
    [a0db(0xe5f)]() {
        const fW = a0db, a = {
                'OlPnW': 'self',
                'JIJHW': 'mountinfo',
                'AmuFS': fW(0xd5c),
                'rYnGK': fW(0xfc2),
                'SLngL': fW(0x610),
                'HImaP': fW(0xfeb),
                'sHPrI': 'passwd',
                'rxCza': function (g, h) {
                    return g === h;
                },
                'TNHNf': function (g, h) {
                    return g(h);
                },
                'OVQvJ': '.dockerenv',
                'tkkhr': '.containerenv'
            };
        if (a0aR[fW(0x5d7)](a0o['join'](a0aR[fW(0x6a2)], a[fW(0x100e)], a[fW(0x6d6)]), Buffer[fW(0xc0a)](a['AmuFS'])))
            return !![];
        for (const g of [
                a[fW(0x100e)],
                '1'
            ]) {
            const h = a0aR[fW(0x597)](a0o[fW(0x536)](a0aR[fW(0x6a2)], g, fW(0xf72)));
            if (!h)
                continue;
            const i = h[fW(0x34b)](a['rYnGK'])[fW(0xe84)]('\x00'), j = i[fW(0x979)](l => l[fW(0xe8a)](fW(0x273))), k = i['some'](l => l[fW(0xe8a)]('P_SERVER_LOCATION='));
            if (j && k)
                return !![];
        }
        const b = a0aR[fW(0x597)](a0o[fW(0x536)](a0aR[fW(0xa5d)], fW(0xedf)));
        if (!b)
            return ![];
        const c = b[fW(0x34b)](fW(0xfc2))[fW(0xc69)]()[fW(0xcdb)]();
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/[fW(0xc82)](c))
            return ![];
        try {
            if (!a0l['statSync'](a0o['join'](a0aR[fW(0x35a)], a[fW(0xd0a)], fW(0x899)))[fW(0x35e)]())
                return ![];
        } catch {
            return ![];
        }
        if (typeof process[fW(0xcc1)] !== a[fW(0x2d6)])
            return ![];
        const d = process[fW(0xcc1)](), f = a0aR[fW(0x597)](a0o[fW(0x536)](a0aR[fW(0xa5d)], a[fW(0xaad)]));
        if (!f)
            return ![];
        for (const l of f[fW(0x34b)](fW(0xfc2))[fW(0xe84)]('\x0a')) {
            const m = l['split'](':');
            if (m[fW(0xc93)] > 0x2 && a['rxCza'](a['TNHNf'](Number, m[0x2]), d))
                return ![];
        }
        return a0l[fW(0x3b4)](a0o[fW(0x536)](a0aR[fW(0x35a)], a['OVQvJ'])) || a0l[fW(0x3b4)](a0o[fW(0x536)](a0aR['MARKS_RUN_ROOT'], a['tkkhr']));
    }
    [a0db(0xacb)]() {
        const fX = a0db, a = {
                'KWLBx': fX(0xd48),
                'rqjAa': fX(0x9e6),
                'dbDmL': fX(0xebb),
                'WdXOI': 'utf8',
                'AJKLc': 'systemd',
                'fdfqy': fX(0xc1e)
            };
        try {
            if (!a0l[fX(0x1ea)](a0o[fX(0x536)](a0aR[fX(0x584)], fX(0x920), a[fX(0x79b)]))['isDirectory']())
                return ![];
        } catch {
            return ![];
        }
        if (!a0l[fX(0x3b4)](a0o[fX(0x536)](a0aR['MARKS_RUN_ROOT'], fX(0x920), fX(0x9ab))) && !a0l[fX(0x3b4)](a0o[fX(0x536)](a0aR[fX(0x584)], a[fX(0x704)], a[fX(0x3bd)])))
            return ![];
        if (!a0aR['_systemctlLocatable']())
            return ![];
        const b = a0aR[fX(0x597)](a0o[fX(0x536)](a0aR[fX(0x6a2)], '1', 'comm'));
        if (b) {
            const c = b[fX(0x34b)](a[fX(0xc4a)])['trim']();
            if (c)
                return c[fX(0xcdb)]()['includes'](a[fX(0x2b8)]);
        }
        try {
            const d = a0l[fX(0x646)](a0o['join'](a0aR[fX(0x6a2)], '1', a[fX(0xc97)]));
            if (d && !a0o[fX(0x94a)](d)['toLowerCase']()['includes'](a[fX(0x2b8)]))
                return ![];
        } catch {
        }
        return !![];
    }
    ['_capEffBit'](a) {
        const fY = a0db, b = {
                'ioMNS': fY(0xeeb),
                'kemZU': fY(0xa44),
                'MqNxU': fY(0xfc2),
                'UNUuV': fY(0x8d4),
                'MWzye': function (d, f) {
                    return d === f;
                },
                'HBnga': function (d, f) {
                    return d & f;
                },
                'eFZFm': function (d, f) {
                    return d >> f;
                },
                'iDotp': function (d, f) {
                    return d(f);
                },
                'YsqEY': function (d, f) {
                    return d + f;
                }
            }, c = a0aR[fY(0x597)](a0o['join'](a0aR['MARKS_PROC_ROOT'], b[fY(0xd7a)], b[fY(0x87d)]));
        if (!c)
            return ![];
        for (const d of c[fY(0x34b)](b[fY(0x3af)])[fY(0xe84)]('\x0a')) {
            if (d[fY(0xe8a)](b[fY(0xb28)])) {
                const f = d[fY(0xe84)](/\s+/);
                if (f[fY(0xc93)] < 0x2)
                    return ![];
                try {
                    return b[fY(0xdba)](b[fY(0x39c)](b[fY(0x19e)](b[fY(0xff4)](BigInt, b['YsqEY']('0x', f[0x1])), BigInt(a)), 0x1n), 0x1n);
                } catch {
                    return ![];
                }
            }
        }
        return ![];
    }
    static [a0db(0x391)]() {
        const fZ = a0db, a = {
                'Scrwv': 'usr/bin/systemctl',
                'grKAI': fZ(0xae8)
            };
        for (const b of [
                a[fZ(0x526)],
                fZ(0x1033),
                a['grKAI']
            ]) {
            if (a0aR[fZ(0x2ac)](a0o[fZ(0x536)](a0aR[fZ(0x35a)], b)))
                return !![];
        }
        for (const c of (process.env.PATH || '')[fZ(0xe84)](a0o['delimiter'])) {
            if (c && a0aR[fZ(0x2ac)](a0o[fZ(0x536)](c, fZ(0x9bf))))
                return !![];
        }
        return ![];
    }
    static [a0db(0x2ac)](a) {
        const g0 = a0db, b = {
                'LeYfK': function (c, d) {
                    return c !== d;
                }
            };
        try {
            const c = a0l[g0(0x1ea)](a);
            return c[g0(0x26f)]() && b['LeYfK'](c[g0(0x7d0)] & 0x49, 0x0);
        } catch {
            return ![];
        }
    }
    static ['_charDeviceRW'](a, b, c) {
        const g1 = a0db, d = {
                'ngpjs': function (f, g) {
                    return f !== g;
                }
            };
        try {
            const f = a0l[g1(0x1ea)](a);
            if (!f[g1(0xdef)]())
                return ![];
            if (a0aR[g1(0xd73)](f[g1(0x8b5)]) !== b || d['ngpjs'](a0aR[g1(0x636)](f[g1(0x8b5)]), c))
                return ![];
            const g = a0l[g1(0xf4e)](a, 'r+');
            try {
                return !![];
            } finally {
                a0l[g1(0x4ea)](g);
            }
        } catch {
            return ![];
        }
    }
    static [a0db(0xd73)](a) {
        const g2 = a0db, b = {
                'jRUgJ': function (f, g) {
                    return f % g;
                },
                'qZeKk': function (f, g) {
                    return f / g;
                },
                'DNoHQ': function (f, g) {
                    return f / g;
                },
                'moxlL': function (f, g) {
                    return f >>> g;
                },
                'JhSKZ': function (f, g) {
                    return f | g;
                }
            }, c = b[g2(0x253)](Math[g2(0x241)](b[g2(0x103e)](a, 0x100)), 0x1000), d = Math[g2(0x241)](b['DNoHQ'](a, 0x100000000));
        return b[g2(0xc05)](b[g2(0x531)](c, d & ~0xfff), 0x0);
    }
    static ['_devMinor'](a) {
        const g3 = a0db, b = {
                'fIPXN': function (f, g) {
                    return f & g;
                },
                'ilkyd': function (f, g) {
                    return f % g;
                },
                'SyWzl': function (f, g) {
                    return f / g;
                },
                'eXjrz': function (f, g) {
                    return f >>> g;
                }
            }, c = a % 0x100, d = b['fIPXN'](b[g3(0xb3f)](Math[g3(0x241)](b[g3(0xa7f)](a, 0x1000)), 0x100000), 0xfff00);
        return b['eXjrz'](c | d, 0x0);
    }
    static [a0db(0x597)](a, b = 0x400 * 0x400) {
        const g4 = a0db, c = {
                'Fynha': function (f, g) {
                    return f !== g;
                }
            };
        let d = null;
        try {
            d = a0l[g4(0xf4e)](a, 'r');
            const f = Buffer[g4(0x46b)](0x2000), g = [];
            let h = 0x0;
            while (h < b) {
                const i = a0l[g4(0x1e3)](d, f, 0x0, Math[g4(0xb95)](f[g4(0xc93)], b - h), null);
                if (!i)
                    break;
                g[g4(0x66f)](Buffer[g4(0xc0a)](f['subarray'](0x0, i))), h += i;
            }
            return Buffer[g4(0x7b6)](g);
        } catch {
            return null;
        } finally {
            if (c[g4(0x657)](d, null))
                try {
                    a0l[g4(0x4ea)](d);
                } catch {
                }
        }
    }
    static [a0db(0x5d7)](a, b, c = 0x400 * 0x400, d = 0x2000) {
        const g5 = a0db, f = {
                'sbTxu': function (h, i) {
                    return h < i;
                },
                'aGcxp': function (h, i) {
                    return h - i;
                },
                'QFcwj': function (h, i) {
                    return h !== i;
                }
            };
        let g = null;
        try {
            g = a0l[g5(0xf4e)](a, 'r');
            const h = Math[g5(0x9a4)](0x0, b['length'] - 0x1), i = Buffer[g5(0x46b)](d);
            let j = Buffer['alloc'](0x0), k = 0x0;
            while (f['sbTxu'](k, c)) {
                const l = a0l[g5(0x1e3)](g, i, 0x0, Math['min'](d, f[g5(0x3dd)](c, k)), null);
                if (!l)
                    break;
                k += l;
                const m = Buffer[g5(0x7b6)]([
                    j,
                    i['subarray'](0x0, l)
                ]);
                if (f[g5(0xa90)](m[g5(0xc49)](b), -0x1))
                    return !![];
                j = h ? Buffer['from'](m[g5(0xb99)](Math[g5(0x9a4)](0x0, f['aGcxp'](m[g5(0xc93)], h)))) : Buffer[g5(0x46b)](0x0);
            }
            return ![];
        } catch {
            return ![];
        } finally {
            if (f[g5(0xa90)](g, null))
                try {
                    a0l[g5(0x4ea)](g);
                } catch {
                }
        }
    }
    [a0db(0xbf9)]() {
        const g6 = a0db, a = {
                'zzuZU': function (c, d) {
                    return c === d;
                },
                'ydToc': 'IPv4'
            }, b = a0p['networkInterfaces']();
        for (const c of Object[g6(0x9c9)](b)) {
            for (const d of b[c]) {
                const f = a['zzuZU'](d[g6(0x88e)], a[g6(0x29e)]) || d['family'] === 0x4;
                if (f && !d[g6(0xb2a)]) {
                    if (!/^10\./[g6(0xc82)](d[g6(0xe99)]) && !/^192\.168\./[g6(0xc82)](d[g6(0xe99)]) && !/^172\.(1[6-9]|2[0-9]|3[0-1])\./[g6(0xc82)](d['address']))
                        return d['address'];
                }
            }
        }
        return null;
    }
    async [a0db(0xb96)]() {
        const g7 = a0db, a = {
                'SofEn': g7(0x305),
                'rhrwF': g7(0x1d5),
                'byLzi': g7(0x49e)
            }, b = [
                a[g7(0xc46)],
                'https://icanhazip.com',
                a[g7(0xd91)],
                g7(0x665),
                a[g7(0x24c)],
                g7(0x494),
                g7(0x988)
            ];
        for (const d of b) {
            try {
                const f = await this[g7(0x60d)](d, 0x4);
                if (f && this['isValidIPv4'](f))
                    return f;
            } catch (g) {
                continue;
            }
        }
        const c = this[g7(0xbf9)]();
        if (c && this[g7(0xaa2)](c))
            return c;
        return null;
    }
    [a0db(0x28c)]() {
        const g8 = a0db, a = {
                'dtJnk': function (c, d) {
                    return c === d;
                },
                'QrQhR': g8(0xb79),
                'ZMlzJ': function (c, d) {
                    return c === d;
                },
                'neLMx': g8(0xb22)
            }, b = a0p[g8(0xcf7)]();
        for (const c of Object[g8(0x9c9)](b)) {
            for (const d of b[c]) {
                const f = a[g8(0x635)](d[g8(0x88e)], a[g8(0x825)]) || a[g8(0xa8a)](d[g8(0x88e)], 0x6);
                if (f && !d['internal']) {
                    if (!d['address'][g8(0xcdb)]()['startsWith'](a['neLMx']))
                        return d[g8(0xe99)];
                }
            }
        }
        return null;
    }
    async [a0db(0x609)]() {
        const g9 = a0db, a = {
                'xQCzf': 'https://api6.ipify.org',
                'RUoCF': g9(0xe55)
            }, b = this[g9(0x28c)]();
        if (b && this['isValidIPv6'](b))
            return b;
        const c = [
            a[g9(0xcde)],
            'https://icanhazip.com',
            a[g9(0xd9c)]
        ];
        for (const d of c) {
            try {
                const f = await this[g9(0x60d)](d, 0x6);
                if (f && this['isValidIPv6'](f))
                    return f;
            } catch (g) {
                a0R[g9(0x7a5)](g9(0xc5f)[g9(0x7b6)](d, '\x20失败:\x20')[g9(0x7b6)](g[g9(0x4e2)]));
                continue;
            }
        }
        return null;
    }
    async [a0db(0x60d)](a, b = 0x0) {
        const ga = a0db, c = {
                'btQUN': function (d, f) {
                    return d !== f;
                },
                'NecoN': function (d, f) {
                    return d(f);
                },
                'PSzDl': ga(0x9ba),
                'lVylT': 'end',
                'VwiIU': ga(0x3ce),
                'ZNDkS': function (d, f) {
                    return d(f);
                },
                'UAcxU': 'https',
                'jQUem': ga(0x714)
            };
        return new Promise((d, f) => {
            const gb = ga, g = c[gb(0x327)](require, c[gb(0xfb8)]), h = {
                    'timeout': 0x1388,
                    'family': b,
                    'headers': { 'Accept': c[gb(0xa95)] }
                }, i = g[gb(0xd5d)](a, h, j => {
                    const gc = gb;
                    let k = '';
                    if (c[gc(0x50c)](j[gc(0x18c)], 0xc8)) {
                        c[gc(0xb19)](f, new Error(gc(0xc21)[gc(0x7b6)](j[gc(0x18c)])));
                        return;
                    }
                    j['on'](c['PSzDl'], l => k += l), j['on'](c[gc(0xe1f)], () => d(k[gc(0xc69)]()));
                });
            i['on']('error', f), i[gb(0xd88)](0x1388, () => {
                const gd = gb;
                i[gd(0xa60)](), c[gd(0xb19)](f, new Error(c['VwiIU']));
            });
        });
    }
    ['isValidIPv4'](a) {
        const ge = a0db;
        return /^(\d{1,3}\.){3}\d{1,3}$/[ge(0xc82)](a);
    }
    [a0db(0x983)](a) {
        const gf = a0db;
        if (!/^[0-9a-fA-F:]+$/['test'](a) || !a['includes'](':'))
            return ![];
        const b = a[gf(0xe84)](':')[0x0];
        return /^[23][0-9a-fA-F]{3}$/[gf(0xc82)](b);
    }
    async ['getRealtimeInfo']() {
        const gg = a0db, a = {
                'EypAa': function (m, n) {
                    return m / n;
                },
                'JksTn': function (m, n) {
                    return m - n;
                },
                'ILVzO': function (m, n) {
                    return m - n;
                },
                'gHEoq': function (m, n) {
                    return m / n;
                },
                'bmdHU': function (m, n) {
                    return m * n;
                },
                'eNGFz': function (m, n) {
                    return m * n;
                },
                'GXfAK': function (m, n) {
                    return m / n;
                },
                'Mnbqf': function (m, n) {
                    return m / n;
                }
            }, [b, c, d, f] = await Promise[gg(0x416)]([
                a0u[gg(0x356)](),
                a0u[gg(0xe52)](),
                a0u[gg(0x5c7)](),
                a0u[gg(0x356)]()
            ]), g = d[0x0] || {
                'tx_bytes': 0x0,
                'rx_bytes': 0x0
            }, h = a[gg(0xfe8)](Date[gg(0x43d)](), 0x3e8), i = a[gg(0xa8d)](h, this['lastNetworkTime']), j = a[gg(0xe6b)](g['tx_bytes'], this[gg(0x2a1)]['tx']), k = a[gg(0xa8d)](g[gg(0x797)], this[gg(0x2a1)]['rx']);
        this[gg(0x77b)] += j, this['totalNetworkDown'] += k, this['lastNetworkStats'] = {
            'tx': g['tx_bytes'],
            'rx': g[gg(0x797)]
        }, this[gg(0x389)] = h;
        const l = await a0u[gg(0x605)]();
        return {
            'cpu': { 'usage': Math[gg(0x47d)](b[gg(0x356)]) },
            'ram': {
                'total': c[gg(0x594)],
                'used': c[gg(0x8f7)]
            },
            'swap': {
                'total': c['swaptotal'],
                'used': c[gg(0x7c3)]
            },
            'load': {
                'load1': a[gg(0xf77)](Math['round'](a[gg(0x727)](f[gg(0xc4f)], 0x64)), 0x64),
                'load5': Math[gg(0x47d)](a[gg(0xa12)](f[gg(0xc4f)], 0x64)) / 0x64,
                'load15': a[gg(0x44c)](Math[gg(0x47d)](f['avgLoad'] * 0x64), 0x64)
            },
            'disk': await this['_getDiskInfo'](),
            'network': {
                'up': Math[gg(0x47d)](a['GXfAK'](j, i)),
                'down': Math[gg(0x47d)](a[gg(0x32d)](k, i)),
                'totalUp': this[gg(0x77b)],
                'totalDown': this[gg(0xaec)]
            },
            'connections': await this[gg(0x310)](),
            'uptime': a0p['uptime'](),
            'process': l?.[gg(0x416)] || 0x0,
            'message': ''
        };
    }
    async [a0db(0xccd)]() {
        const gh = a0db, a = {
                'BLfDj': gh(0xd39),
                'YGnpq': gh(0x559),
                'nHikK': gh(0xf8a),
                'uYAtq': gh(0x7af),
                'EkAyg': gh(0xf82),
                'Vedvt': gh(0x2f8),
                'qnkYM': gh(0x41a),
                'zAKJT': gh(0x307),
                'mZGeY': gh(0xfd2),
                'Kyosv': gh(0xb61),
                'XhHcx': 'utf8',
                'Voqpd': gh(0x896),
                'AEceA': gh(0xd77),
                'VAsMp': 'container=lxc',
                'pAmpv': gh(0xf4d),
                'oEcxw': gh(0x523),
                'sELKX': 'KVM',
                'tPnhP': gh(0xe43)
            };
        try {
            if (a0l[gh(0x3b4)](a[gh(0x68b)]))
                return a[gh(0xcc7)];
            if (a0l[gh(0x3b4)](gh(0x1045)))
                return a[gh(0xd01)];
            if (a0l[gh(0x3b4)](a[gh(0x52e)])) {
                const b = a0l[gh(0x5df)](gh(0x7af), 'utf8')[gh(0xcdb)]();
                if (b[gh(0x499)](gh(0xad7)) || b[gh(0x499)](a[gh(0xdf7)]))
                    return gh(0x559);
                else {
                    if (b[gh(0x499)](a[gh(0x1027)]))
                        return a[gh(0x8a9)];
                    else {
                        if (b[gh(0x499)](a[gh(0x393)]))
                            return a[gh(0x663)];
                    }
                }
            }
            if (a0l[gh(0x3b4)](a[gh(0x2ef)])) {
                const c = a0l[gh(0x5df)](a[gh(0x2ef)], a[gh(0x2eb)]);
                if (c['includes'](gh(0x5ba)) || c[gh(0x499)](a[gh(0xa02)]))
                    return a['YGnpq'];
                else {
                    if (c[gh(0x499)]('/pods/') || c['includes']('kubelet'))
                        return a['qnkYM'];
                }
            }
            if (a0l['existsSync'](a[gh(0x9f0)])) {
                const d = a0l[gh(0x5df)]('/proc/1/environ', gh(0xfc2));
                if (d[gh(0x499)](a[gh(0x592)]))
                    return a[gh(0x663)];
            }
            if (a0l[gh(0x3b4)](a[gh(0x83b)])) {
                const f = a0l['readFileSync'](a[gh(0x83b)], a[gh(0x2eb)]);
                if (f[gh(0x499)](a[gh(0xf84)]) || f['includes'](a[gh(0x263)]))
                    return a[gh(0xf84)];
            }
        } catch (g) {
        }
        return a['tPnhP'];
    }
    async ['_getDiskInfo']() {
        const gi = a0db, a = {
                'zDbhC': function (b, c) {
                    return b > c;
                },
                'hfGRo': function (b, c) {
                    return b !== c;
                },
                'lLbhR': 'tmpfs',
                'sAanj': gi(0x60b),
                'FNoiF': gi(0xa04)
            };
        try {
            const b = await a0u['fsSize'](), c = b['filter'](g => {
                    const gj = gi;
                    return a[gj(0xe0c)](g[gj(0x5fe)], 0x0) && a[gj(0xbc1)](g[gj(0x52d)], a[gj(0x436)]) && g[gj(0x52d)] !== a[gj(0xf7a)] && g['fs'][gj(0xe8a)](a[gj(0xe68)]);
                }), d = c['reduce']((g, h) => g + h[gi(0x5fe)], 0x0), f = c[gi(0xf98)]((g, h) => g + h['used'], 0x0);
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
    async [a0db(0x310)]() {
        const gk = a0db;
        try {
            const a = await a0u['networkConnections'](), b = a[gk(0x407)](d => d[gk(0xe9e)] === gk(0x493))['length'], c = a['filter'](d => d['protocol'] === gk(0x918))[gk(0xc93)];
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
    static async [a0db(0x458)](a, b = {}) {
        const gl = a0db, c = {
                'gBNsk': gl(0x102b),
                'mwAvr': function (d, f) {
                    return d(f);
                },
                'iULMe': function (d, f, g, h) {
                    return d(f, g, h);
                },
                'vjVAe': function (d, f) {
                    return d * f;
                },
                'BEirN': function (d, f) {
                    return d * f;
                }
            }, {
                cwd: cwd = process[gl(0x7e6)](),
                env: env = {},
                timeout: timeout = a0aG[gl(0x699)]
            } = b;
        return new Promise(d => {
            const gn = gl, f = {
                    'Bbkat': function (i, j) {
                        return i - j;
                    },
                    'gfZIz': function (i, j) {
                        return i === j;
                    },
                    'BFbPW': c['gBNsk'],
                    'PGSiI': function (i, j) {
                        const gm = a0b;
                        return c[gm(0x94d)](i, j);
                    }
                }, g = Date[gn(0x43d)](), h = c[gn(0xc5e)](a0r, a, {
                    'cwd': cwd,
                    'env': {
                        ...process.env,
                        ...env
                    },
                    'timeout': c[gn(0x881)](timeout, 0x3e8),
                    'maxBuffer': c[gn(0x452)](c['BEirN'](0xa, 0x400), 0x400)
                }, (i, j, k) => {
                    const go = gn, l = f['Bbkat'](Date[go(0x43d)](), g), m = i && i[go(0x24b)] && i['signal'];
                    let n = j || '';
                    if (k)
                        n += k;
                    let o = 0x0;
                    if (i) {
                        if (m)
                            o = 0x7c;
                        else
                            f[go(0x721)](typeof i[go(0x1e8)], f[go(0x7f1)]) ? o = i[go(0x1e8)] : o = -0x1;
                    }
                    f[go(0xa21)](d, {
                        'result': n,
                        'exitcode': o,
                        'timeout': m,
                        'cmd': a
                    });
                });
        });
    }
}
function a0aT(a) {
    const gp = a0db, b = {
            'XzTNV': function (c, d) {
                return c !== d;
            },
            'KHIUB': 'ENOENT',
            'VAqdN': gp(0x483),
            'oOLOx': function (c, d) {
                return c === d;
            }
        };
    try {
        const c = a0l['realpathSync'][gp(0xc63)](a0o[gp(0x568)](a0aG[gp(0xf36)])), d = a0o['resolve'](a);
        let f = d;
        while (!![]) {
            try {
                a0l[gp(0x2d4)](f);
                break;
            } catch (j) {
                if (b[gp(0x95c)](j[gp(0x1e8)], b['KHIUB']) && b[gp(0x95c)](j[gp(0x1e8)], b['VAqdN']))
                    throw j;
                const k = a0o[gp(0x3ca)](f);
                if (b[gp(0x6bb)](k, f))
                    return ![];
                f = k;
            }
        }
        const g = a0l[gp(0x5d0)][gp(0xc63)](f), h = a0o['relative'](c, g);
        if (h[gp(0xe8a)]('..') || a0o[gp(0xb23)](h))
            return ![];
        const i = a0o[gp(0xaca)](f, d);
        if (i && (i[gp(0xe8a)]('..') || a0o[gp(0xb23)](i)))
            return ![];
        return !![];
    } catch (l) {
        return ![];
    }
}
class a0aU {
    static [a0db(0xbee)] = 0x4e20;
    static [a0db(0xd8a)] = 0x200 * 0x400 * 0x400;
    static [a0db(0x9ef)] = 0x1f4;
    static ['_crcTable'] = null;
    static [a0db(0x9f7)](a) {
        const gq = a0db, b = {
                'ECckZ': function (g, h) {
                    return g < h;
                },
                'TIQPw': function (g, h) {
                    return g & h;
                },
                'cnjBN': function (g, h) {
                    return g ^ h;
                },
                'apoFL': function (g, h) {
                    return g >>> h;
                },
                'gouXL': function (g, h) {
                    return g < h;
                },
                'Leeul': function (g, h) {
                    return g >>> h;
                },
                'dJbLL': function (g, h) {
                    return g & h;
                },
                'DUqkQ': function (g, h) {
                    return g ^ h;
                },
                'ysdFi': function (g, h) {
                    return g >>> h;
                }
            };
        if (!a0aU[gq(0xdfc)]) {
            const g = new Int32Array(0x100);
            for (let h = 0x0; h < 0x100; h++) {
                let j = h;
                for (let l = 0x0; b[gq(0x1003)](l, 0x8); l++)
                    j = b['TIQPw'](j, 0x1) ? b['cnjBN'](0xedb88320, b['apoFL'](j, 0x1)) : b['apoFL'](j, 0x1);
                g[h] = j;
            }
            a0aU[gq(0xdfc)] = g;
        }
        const d = a0aU['_crcTable'];
        let f = -0x1;
        for (let m = 0x0; b['gouXL'](m, a[gq(0xc93)]); m++)
            f = b['cnjBN'](b['Leeul'](f, 0x8), d[b[gq(0xb67)](b['DUqkQ'](f, a[m]), 0xff)]);
        return b[gq(0x51e)](b[gq(0xdfd)](f, -0x1), 0x0);
    }
    static ['_dosDateTime'](a) {
        const gr = a0db, b = {
                'Otscp': function (g, h) {
                    return g & h;
                },
                'lxoup': function (g, h) {
                    return g | h;
                },
                'bbhLa': function (g, h) {
                    return g | h;
                },
                'nSfXW': function (g, h) {
                    return g << h;
                },
                'QzLFY': function (g, h) {
                    return g >> h;
                },
                'KXjWC': function (g, h) {
                    return g & h;
                },
                'yfjIB': function (g, h) {
                    return g - h;
                },
                'ELfTi': function (g, h) {
                    return g << h;
                },
                'dBYSI': function (g, h) {
                    return g + h;
                }
            }, c = b['Otscp'](b['lxoup'](b['bbhLa'](b[gr(0x39f)](a['getHours'](), 0xb), a['getMinutes']() << 0x5), b[gr(0xee4)](a[gr(0x788)](), 0x1)), 0xffff), f = b[gr(0x5e3)](b[gr(0x2b5)](b[gr(0x39f)](b[gr(0x3e7)](a['getFullYear'](), 0x7bc), 0x9), b[gr(0x503)](b[gr(0x6d4)](a[gr(0x1bb)](), 0x1), 0x5)) | a['getDate'](), 0xffff);
        return {
            'time': c,
            'date': f
        };
    }
    static [a0db(0x921)](a) {
        const gs = a0db, b = {
                'XmlYR': function (i, j) {
                    return i < j;
                },
                'PuBbX': function (i, j) {
                    return i - j;
                },
                'MwnRu': function (i, j) {
                    return i >= j;
                },
                'xoWyT': gs(0xfc2),
                'ZOVja': function (i, j) {
                    return i(j);
                },
                'nWmNu': function (i, j) {
                    return i(j);
                },
                'AtcjK': function (i, j) {
                    return i(j);
                },
                'QsKDS': function (i, j) {
                    return i + j;
                },
                'NdMpP': function (i, j) {
                    return i(j);
                },
                'vZYFO': function (i, j) {
                    return i(j);
                }
            }, c = a0l[gs(0xf4e)](a, 'w'), d = [];
        let f = 0x0, g = 0x0;
        const h = i => {
            const gt = gs;
            let j = 0x0;
            while (b[gt(0x2e5)](j, i[gt(0xc93)]))
                j += a0l[gt(0x6a0)](c, i, j, b[gt(0x50f)](i[gt(0xc93)], j));
        };
        return {
            'add'(i, j, k, l = ![]) {
                const gu = gs;
                if (b[gu(0x9e4)](g, a0aU[gu(0xbee)]))
                    return ![];
                const m = Buffer[gu(0xc0a)](i, b['xoWyT']);
                j = j || Buffer[gu(0x46b)](0x0);
                const n = l ? 0x0 : a0aU['_crc32'](j);
                let o = 0x0, p = j;
                if (!l && j['length'] > 0x0) {
                    const u = a0n[gu(0x8e9)](j, { 'level': 0x6 });
                    u[gu(0xc93)] < j[gu(0xc93)] && (o = 0x8, p = u);
                }
                const {
                        time: q,
                        date: r
                    } = a0aU[gu(0xf00)](k || new Date()), s = Buffer[gu(0x46b)](0x1e);
                s['writeUInt32LE'](0x4034b50, 0x0), s[gu(0x89e)](0x14, 0x4), s[gu(0x89e)](0x800, 0x6), s[gu(0x89e)](o, 0x8), s[gu(0x89e)](q, 0xa), s[gu(0x89e)](r, 0xc), s['writeUInt32LE'](n, 0xe), s[gu(0x1d9)](p['length'], 0x12), s[gu(0x1d9)](j[gu(0xc93)], 0x16), s[gu(0x89e)](m[gu(0xc93)], 0x1a), s[gu(0x89e)](0x0, 0x1c), b[gu(0xd89)](h, s), b[gu(0x1fb)](h, m), b[gu(0x7f4)](h, p);
                const t = Buffer['alloc'](0x2e);
                return t[gu(0x1d9)](0x2014b50, 0x0), t[gu(0x89e)](0x14, 0x4), t['writeUInt16LE'](0x14, 0x6), t['writeUInt16LE'](0x800, 0x8), t[gu(0x89e)](o, 0xa), t[gu(0x89e)](q, 0xc), t[gu(0x89e)](r, 0xe), t['writeUInt32LE'](n, 0x10), t['writeUInt32LE'](p['length'], 0x14), t[gu(0x1d9)](j[gu(0xc93)], 0x18), t['writeUInt16LE'](m[gu(0xc93)], 0x1c), t[gu(0x89e)](0x0, 0x1e), t['writeUInt16LE'](0x0, 0x20), t[gu(0x89e)](0x0, 0x22), t[gu(0x89e)](0x0, 0x24), t[gu(0x1d9)](l ? 0x10 : 0x0, 0x26), t[gu(0x1d9)](f, 0x2a), d['push'](t, m), f += b[gu(0x3a3)](0x1e, m[gu(0xc93)]) + p[gu(0xc93)], g++, !![];
            },
            'close'() {
                const gv = gs;
                let i;
                try {
                    const j = Buffer[gv(0x7b6)](d), k = Buffer[gv(0x46b)](0x16);
                    k[gv(0x1d9)](0x6054b50, 0x0), k['writeUInt16LE'](0x0, 0x4), k[gv(0x89e)](0x0, 0x6), k[gv(0x89e)](g, 0x8), k[gv(0x89e)](g, 0xa), k[gv(0x1d9)](j[gv(0xc93)], 0xc), k['writeUInt32LE'](f, 0x10), k[gv(0x89e)](0x0, 0x14), b['NdMpP'](h, j), b[gv(0x27e)](h, k);
                } catch (l) {
                    i = l;
                }
                try {
                    a0l[gv(0x4ea)](c);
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
    static [a0db(0x49c)](a) {
        const gw = a0db, b = {
                'rlVyh': function (n, o) {
                    return n - o;
                },
                'yEmYo': function (n, o) {
                    return n >= o;
                },
                'ykVgm': function (n, o) {
                    return n === o;
                },
                'xXhzt': function (n, o) {
                    return n < o;
                },
                'akQGW': function (n, o) {
                    return n + o;
                },
                'zZxfM': function (n, o) {
                    return n + o;
                },
                'zzELR': function (n, o) {
                    return n + o;
                },
                'ZtqSZ': function (n, o) {
                    return n < o;
                },
                'lXQto': function (n, o) {
                    return n <= o;
                },
                'NcWhq': function (n, o) {
                    return n !== o;
                },
                'IvCJb': function (n, o) {
                    return n + o;
                },
                'KUJqi': function (n, o) {
                    return n + o;
                },
                'VSDEv': gw(0xfc2),
                'WAMPh': function (n, o) {
                    return n + o;
                },
                'uPtgd': function (n, o) {
                    return n !== o;
                },
                'SKkLT': function (n, o) {
                    return n & o;
                },
                'DvCqJ': function (n, o) {
                    return n & o;
                },
                'ONjTI': function (n, o) {
                    return n === o;
                },
                'xpXPI': function (n, o) {
                    return n + o;
                },
                'wXjuR': function (n, o) {
                    return n + o;
                },
                'oLLqw': function (n, o) {
                    return n + o;
                }
            }, c = a0l[gw(0x5df)](a);
        let d = -0x1;
        const f = Math['max'](0x0, b[gw(0x968)](c[gw(0xc93)], 0xffff + 0x16));
        for (let n = b[gw(0x968)](c['length'], 0x16); b['yEmYo'](n, f); n--) {
            if (b[gw(0x8a6)](c['readUInt32LE'](n), 0x6054b50)) {
                d = n;
                break;
            }
        }
        if (b['xXhzt'](d, 0x0))
            throw new Error(gw(0x2a3));
        const g = c[gw(0x550)](b[gw(0x43a)](d, 0xa)), h = c[gw(0xeb8)](b[gw(0xebe)](d, 0xc)), j = c['readUInt32LE'](b['akQGW'](d, 0x10)), k = [];
        let l = j;
        const m = b[gw(0x100a)](j, h);
        for (let o = 0x0; b['ZtqSZ'](o, g) && b['lXQto'](l + 0x2e, m); o++) {
            if (b[gw(0x702)](c[gw(0xeb8)](l), 0x2014b50))
                break;
            const q = c[gw(0x550)](l + 0x8), r = c[gw(0x550)](b[gw(0xa9a)](l, 0xa)), s = c['readUInt32LE'](b[gw(0x43a)](l, 0x10)), t = c['readUInt32LE'](b[gw(0x100a)](l, 0x14)), u = c[gw(0xeb8)](b[gw(0x100a)](l, 0x18)), v = c[gw(0x550)](b[gw(0x43a)](l, 0x1c)), w = c[gw(0x550)](b['akQGW'](l, 0x1e)), x = c[gw(0x550)](b[gw(0x100a)](l, 0x20)), y = c[gw(0xeb8)](b[gw(0xabe)](l, 0x26)), z = c['readUInt32LE'](b['KUJqi'](l, 0x2a)), A = c['slice'](b['IvCJb'](l, 0x2e), b[gw(0xebe)](b[gw(0x100a)](l, 0x2e), v))[gw(0x34b)](b[gw(0x9ff)]);
            l += b['WAMPh'](b[gw(0x43a)](0x2e, v), w) + x;
            const B = {
                'name': A,
                'isDir': A[gw(0xb6e)]('/') || b[gw(0xb06)](b[gw(0xf40)](y, 0x10), 0x0),
                'method': r,
                'crc': s,
                'size': u,
                'compressedSize': t,
                'encrypted': b[gw(0x55d)](q, 0x1) !== 0x0,
                'zip64': b[gw(0xfaa)](t, 0xffffffff) || b[gw(0xfaa)](u, 0xffffffff) || b[gw(0x8a6)](z, 0xffffffff),
                'data': null
            };
            if (!B[gw(0xd14)] && !B[gw(0xc8e)] && !B[gw(0x6dd)]) {
                if (b[gw(0x1af)](b[gw(0x70c)](z, 0x1e), c[gw(0xc93)]) && c['readUInt32LE'](z) === 0x4034b50) {
                    const C = c['readUInt16LE'](b['IvCJb'](z, 0x1a)), D = c['readUInt16LE'](b[gw(0xde6)](z, 0x1c)), E = b[gw(0x70c)](b[gw(0x630)](z, 0x1e), C) + D;
                    b['KUJqi'](E, t) <= c[gw(0xc93)] && (B[gw(0x9ba)] = c[gw(0x234)](E, b[gw(0xa39)](E, t)));
                }
            }
            k[gw(0x66f)](B);
        }
        return k;
    }
    static [a0db(0xfcb)](a) {
        const gx = a0db, b = {
                'GFDdX': function (c, d) {
                    return c === d;
                },
                'LUims': function (c, d) {
                    return c + d;
                }
            };
        if (a[gx(0xb10)] === 0x0)
            return a['data'];
        if (b[gx(0x19b)](a['method'], 0x8))
            return a0n[gx(0x5ce)](a['data'], { 'maxOutputLength': b[gx(0x348)](a0aU[gx(0xd8a)], 0x1) });
        throw new Error(gx(0xdd6)['concat'](a[gx(0xb10)]));
    }
}
function a0aV(a) {
    const gy = a0db, b = {
            'BmSdG': gy(0x6dc),
            'IClxS': gy(0x103f),
            'BtesY': gy(0xb01),
            'OtTNK': gy(0xdb3),
            'oMRGU': gy(0x7a7),
            'djRXc': 'ENOTDIR',
            'lfDSl': gy(0xa82),
            'RItfO': gy(0x6ef),
            'AEPBM': gy(0x3d3),
            'ngwhC': gy(0xab5)
        };
    switch (a && a[gy(0x1e8)]) {
    case b['BmSdG']:
        return b[gy(0x543)];
    case b[gy(0x2ae)]:
    case b[gy(0xb88)]:
        return b[gy(0x4b6)];
    case b[gy(0xcbe)]:
        return gy(0xc0f);
    case b[gy(0xa05)]:
        return gy(0x313);
    case gy(0xca5):
        return b['RItfO'];
    case b['AEPBM']:
        return gy(0xb9c);
    default:
        return b[gy(0xbba)];
    }
}
class a0aW extends Error {
    constructor(a, b = 0x1f4, c) {
        const gz = a0db, d = {
                'qfVIX': function (f, g) {
                    return f(g);
                }
            };
        super(a, c ? { 'cause': c } : undefined), this[gz(0xa44)] = b, this['reason'] = d[gz(0xb8e)](a0aV, c || this);
    }
}
class a0aX {
    static [a0db(0xf6b)](a) {
        const gA = a0db, b = {
                'KYMvI': function (k, l) {
                    return k - l;
                },
                'ofdly': function (k, l) {
                    return k === l;
                },
                'eNoip': gA(0x712),
                'OnNYC': gA(0x149),
                'AYkTF': function (k, l) {
                    return k === l;
                },
                'gTiMg': function (k, l) {
                    return k > l;
                },
                'xBaSq': 'partial'
            }, c = Array[gA(0x9af)](a) ? a : [], d = c[gA(0xc93)], f = c['filter'](k => k && k['status'] === 'ok')[gA(0xc93)], g = b['KYMvI'](d, f);
        let h = 'ok', i = '';
        if (b[gA(0x49f)](d, 0x0))
            h = b['eNoip'], i = b['OnNYC'];
        else {
            if (b['AYkTF'](f, 0x0))
                h = b[gA(0x78a)], i = gA(0x77c)['concat'](d, gA(0x4f7));
            else
                b[gA(0xaea)](g, 0x0) && (h = b[gA(0x71a)], i = ''[gA(0x7b6)](g, gA(0x2df))[gA(0x7b6)](d, gA(0x4f7)));
        }
        const j = {
            'status': h,
            'total': d,
            'success': f,
            'results': c
        };
        if (i)
            j[gA(0x4e2)] = i;
        return j;
    }
    static ['_mountReadOnlyFromMountInfo'](a, b) {
        const gB = a0db, c = {
                'FDCaf': function (j, k) {
                    return j == k;
                },
                'VfIFl': function (j, k) {
                    return j(k);
                },
                'zWLCS': gB(0xfc2),
                'jWebN': function (j, k) {
                    return j === k;
                },
                'NeKjR': function (j, k) {
                    return j + k;
                },
                'Ihool': function (j, k) {
                    return j !== k;
                }
            };
        if (a == null || c[gB(0x3d9)](b, null))
            return undefined;
        const d = a0o[gB(0x6b9)][gB(0xacf)](c[gB(0x350)](String, a));
        if (!a0o[gB(0x6b9)][gB(0xb23)](d))
            return undefined;
        const f = Buffer['isBuffer'](b) ? b[gB(0x34b)](c[gB(0xfee)]) : String(b), g = {
                '040': '\x20',
                '011': '\x09',
                '012': '\x0a',
                '134': '\x5c'
            };
        let h = -0x1, i;
        for (const j of f['split'](/\r?\n/)) {
            const k = j['trim']()[gB(0xe84)](/\s+/);
            if (k['length'] < 0x6 || !k[0x4])
                continue;
            const l = k[0x4][gB(0xd62)](/\\(040|011|012|134)/g, (o, p) => g[p]), m = a0o[gB(0x6b9)][gB(0xacf)](l);
            if (!a0o[gB(0x6b9)][gB(0xb23)](m))
                continue;
            const n = c[gB(0x745)](m, '/') ? '/' : c[gB(0x63a)](m['replace'](/\/+$/, ''), '/');
            if (c[gB(0x4df)](d, m) && !d[gB(0xe8a)](n))
                continue;
            if (m[gB(0xc93)] <= h)
                continue;
            i = k[0x5][gB(0xe84)](',')['includes']('ro'), h = m[gB(0xc93)];
        }
        return i;
    }
    static async [a0db(0x705)](a, b = ![]) {
        const gC = a0db, c = {
                'fATCo': gC(0xc07),
                'VhNtk': function (h, i) {
                    return h(i);
                },
                'amSNZ': function (h, i) {
                    return h || i;
                },
                'xPcIP': 'Path\x20not\x20found'
            }, d = a0o[gC(0x568)](a0aG[gC(0xf36)], c[gC(0x186)](a, '.'));
        if (!c[gC(0xd26)](a0aT, d))
            throw new Error('Access\x20denied:\x20path\x20outside\x20root');
        if (!a0l[gC(0x3b4)](d))
            throw new Error(c[gC(0xe9c)]);
        const f = [], g = h => {
                const gD = gC, i = a0l[gD(0x601)](h);
                for (const j of i) {
                    const k = a0o[gD(0x536)](h, j), l = a0l['statSync'](k), m = new a0Z();
                    m[gD(0x769)] = j, m[gD(0x257)] = a0o[gD(0xaca)](a0aG[gD(0xf36)], k), m['type'] = l['isDirectory']() ? gD(0x9b0) : c[gD(0x53a)], m[gD(0x5fe)] = l[gD(0x5fe)], m[gD(0x9db)] = l['mtime']['toISOString'](), m['mode'] = this['_formatMode'](l[gD(0x7d0)], l[gD(0x35e)]()), m[gD(0x4b0)] = '0o'['concat']((l['mode'] & 0x1ff)[gD(0x34b)](0x8)), m[gD(0x70a)] = ''[gD(0x7b6)](l[gD(0x5e8)], ':')[gD(0x7b6)](l['gid']), f[gD(0x66f)](m), b && l[gD(0x35e)]() && c[gD(0xd26)](g, k);
                }
            };
        return c[gC(0xd26)](g, d), f;
    }
    static async [a0db(0xd71)](a) {
        const gE = a0db, b = {
                'fRSWi': function (f, g) {
                    return f === g;
                },
                'HrBkQ': gE(0xf22),
                'gJFgs': gE(0xb61),
                'eysvR': 'utf8',
                'sOpsq': function (f, g) {
                    return f(g);
                },
                'KFlfh': function (f, g) {
                    return f & g;
                },
                'NYeRX': gE(0x9b0),
                'AGxln': 'file',
                'ShAvH': function (f, g) {
                    return f !== g;
                }
            }, c = [];
        let d = null;
        if (b['fRSWi'](process[gE(0xf25)], b[gE(0x2a8)]))
            try {
                d = a0l[gE(0x5df)](b[gE(0x756)], b[gE(0x286)]);
            } catch (f) {
            }
        for (const g of a) {
            const h = a0o[gE(0x568)](a0aG[gE(0xf36)], g);
            if (!b[gE(0xe39)](a0aT, h))
                continue;
            try {
                const i = a0l['statSync'](h), j = this[gE(0x293)](h, a0l[gE(0xa56)][gE(0xad6)]), k = this['_checkAccess'](h, a0l['constants'][gE(0x102e)]), l = this[gE(0x293)](h, a0l['constants'][gE(0x21b)]), m = new a0a0();
                m['path'] = a0o['relative'](a0aG[gE(0xf36)], h), m['name'] = a0o[gE(0x94a)](h), m[gE(0x7d0)] = this[gE(0x3c4)](i['mode'], i[gE(0x35e)]()), m[gE(0x4b0)] = '0o'[gE(0x7b6)](b[gE(0xefe)](i[gE(0x7d0)], 0x1ff)[gE(0x34b)](0x8)), m[gE(0x52d)] = i[gE(0x35e)]() ? b[gE(0x73d)] : b[gE(0xdc2)], m[gE(0x3eb)] = j, m['writable'] = k, m[gE(0x5ad)] = l;
                if (b['ShAvH'](d, null)) {
                    let n;
                    try {
                        n = a0l[gE(0x5d0)]['native'](h);
                    } catch (o) {
                    }
                    if (n) {
                        const p = this['_mountReadOnlyFromMountInfo'](n, d);
                        if (b['ShAvH'](p, undefined))
                            m[gE(0xd36)] = p;
                    }
                }
                c[gE(0x66f)](m);
            } catch (q) {
            }
        }
        return c;
    }
    static [a0db(0x293)](a, b) {
        try {
            return a0l['accessSync'](a, b), !![];
        } catch {
            return ![];
        }
    }
    static [a0db(0xf48)](a) {
        const gF = a0db, b = {
                'wEHgD': function (c, d) {
                    return c === d;
                },
                'RtdHd': 'number',
                'TAOeG': 'string',
                'TmtOw': function (c, d, f) {
                    return c(d, f);
                }
            };
        if (b[gF(0xd03)](typeof a, b[gF(0xabb)]))
            return a;
        if (typeof a === b['TAOeG']) {
            const c = a[gF(0xc69)]();
            if (/^[0-7]{3,4}$/[gF(0xc82)](c))
                return b[gF(0x6d8)](parseInt, c, 0x8);
        }
        throw new Error(gF(0xf12));
    }
    static ['_formatMode'](a, b) {
        const gG = a0db, c = {
                'WsCzH': function (i, j) {
                    return i & j;
                },
                'mRwrv': function (i, j, k) {
                    return i(j, k);
                }
            }, d = b ? 'd' : '-', f = [
                'r',
                'w',
                'x'
            ], g = c['WsCzH'](a, 0x1ff)[gG(0x34b)](0x8)['padStart'](0x3, '0');
        let h = d;
        for (const i of g) {
            const j = c[gG(0x226)](parseInt, i, 0xa);
            h += f['map']((k, l) => j & 0x4 >> l ? k : '-')['join']('');
        }
        return h;
    }
    static async [a0db(0x228)](a, b = ![]) {
        const gH = a0db, c = {
                'xPlLJ': function (g, h) {
                    return g(h);
                },
                'iFLVj': function (g, h) {
                    return g(h);
                },
                'UzOji': gH(0x50d),
                'zSXPx': function (g, h) {
                    return g(h);
                },
                'vCywu': gH(0x712)
            }, d = [];
        for (const [g, h] of Object[gH(0xa30)](a)) {
            const i = a0o[gH(0x568)](a0aG['FILE_ROOT'], g);
            if (!a0aT(i)) {
                d[gH(0x66f)]({
                    'path': g,
                    'requested': String(h),
                    'applied': '',
                    'mode_octal': '',
                    'status': c[gH(0x1043)]
                });
                continue;
            }
            try {
                const j = this[gH(0xf48)](h), k = m => {
                        const gI = gH;
                        a0l[gI(0x575)](m, j);
                    };
                if (b && a0l[gH(0x3b4)](i) && a0l[gH(0x1ea)](i)[gH(0x35e)]()) {
                    const m = n => {
                        const gJ = gH;
                        c[gJ(0x42b)](k, n);
                        const o = a0l[gJ(0x601)](n);
                        for (const p of o) {
                            const q = a0o[gJ(0x536)](n, p);
                            a0l[gJ(0x1ea)](q)[gJ(0x35e)]() ? c['iFLVj'](m, q) : c['xPlLJ'](k, q);
                        }
                    };
                    m(i);
                } else
                    k(i);
                const l = j[gH(0x34b)](0x8);
                d[gH(0x66f)]({
                    'path': g,
                    'requested': String(h),
                    'applied': l,
                    'mode_octal': '0o'[gH(0x7b6)](l),
                    'status': 'ok'
                });
            } catch (n) {
                d['push']({
                    'path': g,
                    'requested': c[gH(0x25f)](String, h),
                    'applied': '',
                    'mode_octal': '',
                    'status': c[gH(0x622)],
                    'message': n[gH(0x4e2)]
                });
            }
        }
        const f = d[gH(0x407)](o => o['status'] === 'ok')[gH(0xc93)];
        return {
            'status': 'ok',
            'total': d[gH(0xc93)],
            'success': f,
            'results': d
        };
    }
    static async [a0db(0xd33)](a) {
        const gK = a0db, b = {
                'GebPY': function (h, i) {
                    return h(i);
                },
                'NnEvl': function (h, i) {
                    return h > i;
                },
                'vsCmg': function (h, i) {
                    return h * i;
                },
                'SMIrF': 'base64',
                'chznK': 'utf-8'
            }, c = a0o[gK(0x568)](a0aG[gK(0xf36)], a);
        if (!b[gK(0xf79)](a0aT, c))
            throw new Error(gK(0xfc0));
        const d = a0l[gK(0x1ea)](c);
        if (b[gK(0x6ee)](d[gK(0x5fe)], b[gK(0x6b6)](0x400, 0x400)))
            throw new Error(gK(0xc3f));
        const f = a0l[gK(0x5df)](c), g = this[gK(0xe98)](f);
        return {
            'status': 'ok',
            'path': a0o['relative'](a0aG[gK(0xf36)], c),
            'content': g ? a0w['fromByteArray'](f) : f[gK(0x34b)](gK(0xfc2)),
            'encoding': g ? b[gK(0x6d5)] : b['chznK'],
            'is_binary': g,
            'size': d['size']
        };
    }
    static [a0db(0xe98)](a) {
        const gL = a0db, b = {
                'zRKrS': function (c, d) {
                    return c === d;
                },
                'zkrpm': function (c, d) {
                    return c < d;
                },
                'FlPEB': function (c, d) {
                    return c === d;
                }
            };
        if (!a || b[gL(0x1039)](a['length'], 0x0))
            return ![];
        for (let c = 0x0; b['zkrpm'](c, Math[gL(0xb95)](a['length'], 0x200)); c++) {
            if (b['FlPEB'](a[c], 0x0))
                return !![];
        }
        return ![];
    }
    static async [a0db(0xfed)](a, b, c, d = null, f = null) {
        const gM = a0db, g = {
                'TNNVr': function (l, m) {
                    return l > m;
                },
                'UaLsW': gM(0xc3f),
                'ITaxQ': function (l, m) {
                    return l !== m;
                },
                'IbEhr': function (l, m) {
                    return l !== m;
                },
                'iOgyr': function (l, m) {
                    return l(m);
                },
                'lPEwC': 'chunk_id\x20and\x20total_chunks\x20must\x20be\x20numeric',
                'mIXtF': '.upload_chunks',
                'FUaNx': function (l, m) {
                    return l === m;
                },
                'fUHzH': function (l, m) {
                    return l < m;
                }
            }, h = a0o[gM(0x568)](a0aG[gM(0xf36)], a);
        let j = h;
        b && (j = a0o['join'](h, b));
        if (!a0aT(j))
            throw new Error(gM(0xfc0));
        !a0l[gM(0x3b4)](a0o['dirname'](j)) && a0l[gM(0x169)](a0o[gM(0x3ca)](j), { 'recursive': !![] });
        const k = a0w[gM(0xf52)](c);
        if (g[gM(0xbf4)](k[gM(0xc93)], a0aG[gM(0x35c)]))
            throw new Error(g[gM(0x798)]);
        if (g[gM(0xa8e)](d, null) && g[gM(0xefd)](f, null)) {
            const l = g[gM(0xd38)](Number, d), m = Number(f);
            if (Number['isNaN'](l) || Number[gM(0x3e6)](m))
                throw new Error(g[gM(0xfda)]);
            const n = a0o[gM(0x536)](a0o[gM(0x3ca)](j), g[gM(0x3ac)], a0o[gM(0x94a)](j));
            !a0l[gM(0x3b4)](n) && a0l[gM(0x169)](n, { 'recursive': !![] });
            const o = a0o[gM(0x536)](n, 'chunk_'['concat'](l));
            a0l[gM(0x2f5)](o, k);
            const p = a0l['readdirSync'](n)[gM(0x407)](s => s[gM(0xe8a)](gM(0xebf))), q = p[gM(0xc93)], r = g[gM(0x775)](q, m);
            if (r) {
                const s = [];
                for (let u = 0x0; g[gM(0xfe1)](u, m); u++) {
                    const v = a0o[gM(0x536)](n, gM(0xebf)[gM(0x7b6)](u));
                    if (!a0l[gM(0x3b4)](v))
                        throw new Error('Missing\x20chunk\x20'[gM(0x7b6)](u));
                    s['push'](a0l[gM(0x5df)](v));
                }
                a0l[gM(0x2f5)](j, Buffer[gM(0x7b6)](s));
                const t = a0o[gM(0x3ca)](n);
                a0l[gM(0x4ab)](n, {
                    'recursive': !![],
                    'force': !![]
                });
                try {
                    a0l[gM(0xdf5)](t);
                } catch (w) {
                }
            }
            return {
                'status': 'ok',
                'path': a0o['relative'](a0aG[gM(0xf36)], j),
                'received': q,
                'total': m,
                'chunked': !![]
            };
        }
        return a0l[gM(0x2f5)](j, k), {
            'status': 'ok',
            'path': a0o['relative'](a0aG[gM(0xf36)], j),
            'received': k[gM(0xc93)],
            'total': k[gM(0xc93)],
            'chunked': ![]
        };
    }
    static async [a0db(0x265)](a, b, c, d = null, f = null) {
        const gN = a0db, g = {
                'kdayQ': function (k, l) {
                    return k || l;
                },
                'jJmfc': function (k, l) {
                    return k(l);
                },
                'cYIob': 'Access\x20denied:\x20path\x20outside\x20root',
                'CskVZ': function (k, l) {
                    return k > l;
                },
                'Kgtgi': gN(0xc3f),
                'bmdHR': function (k, l) {
                    return k !== l;
                },
                'zqtsh': function (k, l) {
                    return k(l);
                },
                'NYfgO': function (k, l) {
                    return k(l);
                },
                'GzyVW': gN(0xbdf),
                'euyZV': function (k, l) {
                    return k === l;
                },
                'mrXkb': gN(0x102a),
                'RbxLK': 'File\x20uploaded\x20successfully.'
            }, h = a0o[gN(0x568)](a0aG['FILE_ROOT'], g[gN(0x497)](a, '.'));
        let j = h;
        b && (j = a0o[gN(0x536)](h, b));
        if (!g['jJmfc'](a0aT, j))
            throw new Error(g['cYIob']);
        !a0l['existsSync'](a0o[gN(0x3ca)](j)) && a0l[gN(0x169)](a0o[gN(0x3ca)](j), { 'recursive': !![] });
        if (g['CskVZ'](c[gN(0xc93)], a0aG['MAX_UPLOAD_SIZE']))
            throw new Error(g[gN(0x3f1)]);
        if (d !== null && g[gN(0x2d7)](f, null)) {
            const k = g['zqtsh'](Number, d), l = g['NYfgO'](Number, f);
            if (Number['isNaN'](k) || Number[gN(0x3e6)](l))
                throw new Error(g['GzyVW']);
            const m = a0o[gN(0x536)](a0o['dirname'](j), '.upload_chunks', a0o[gN(0x94a)](j));
            !a0l[gN(0x3b4)](m) && a0l[gN(0x169)](m, { 'recursive': !![] });
            const n = a0o[gN(0x536)](m, gN(0xebf)[gN(0x7b6)](k));
            a0l[gN(0x2f5)](n, c);
            const o = a0l[gN(0x601)](m)[gN(0x407)](r => r['startsWith']('chunk_')), p = o[gN(0xc93)], q = g['euyZV'](p, l);
            if (q) {
                const r = [];
                for (let t = 0x0; t < l; t++) {
                    const u = a0o[gN(0x536)](m, gN(0xebf)[gN(0x7b6)](t));
                    if (!a0l['existsSync'](u))
                        throw new Error(gN(0x216)['concat'](t));
                    r[gN(0x66f)](a0l[gN(0x5df)](u));
                }
                a0l[gN(0x2f5)](j, Buffer['concat'](r));
                const s = a0o['dirname'](m);
                a0l['rmSync'](m, {
                    'recursive': !![],
                    'force': !![]
                });
                try {
                    a0l[gN(0xdf5)](s);
                } catch (v) {
                }
                return {
                    'status': 'ok',
                    'path': a0o[gN(0xaca)](a0aG['FILE_ROOT'], j),
                    'chunk_id': k,
                    'completed': !![],
                    'message': g[gN(0xadb)]
                };
            }
            return {
                'status': 'ok',
                'path': a0o[gN(0xaca)](a0aG[gN(0xf36)], j),
                'chunk_id': k,
                'completed': ![],
                'message': gN(0xf1d)[gN(0x7b6)](k, gN(0x640))
            };
        }
        return a0l[gN(0x2f5)](j, c), {
            'status': 'ok',
            'path': a0o[gN(0xaca)](a0aG['FILE_ROOT'], j),
            'chunk_id': 0x0,
            'completed': !![],
            'message': g[gN(0x18b)]
        };
    }
    static async [a0db(0x9f6)](a) {
        const gO = a0db, b = {
                'SiNnJ': function (g, h) {
                    return g(h);
                },
                'BthCR': 'Access\x20denied:\x20path\x20outside\x20root'
            }, c = a0o[gO(0x568)](a0aG[gO(0xf36)], a);
        if (!b['SiNnJ'](a0aT, c))
            throw new Error(b[gO(0x143)]);
        if (!a0l[gO(0x3b4)](c))
            throw new Error(gO(0x9bb));
        const d = a0l[gO(0x1ea)](c), f = await a0l[gO(0x654)][gO(0xd33)](c);
        return {
            'path': a0o[gO(0xaca)](a0aG[gO(0xf36)], c),
            'content': f,
            'size': d[gO(0x5fe)]
        };
    }
    static async [a0db(0x427)](a) {
        const gP = a0db, b = {
                'EvdKS': gP(0x50d),
                'RqLhH': gP(0x6ef),
                'PPerb': gP(0x712)
            }, c = [];
        for (const d of a) {
            const f = a0o[gP(0x568)](a0aG[gP(0xf36)], d);
            if (!a0aT(f)) {
                c['push']({
                    'path': d,
                    'status': b['EvdKS']
                });
                continue;
            }
            try {
                if (a0l[gP(0x3b4)](f)) {
                    const g = a0l[gP(0x1ea)](f);
                    g[gP(0x35e)]() ? a0l[gP(0x4ab)](f, {
                        'recursive': !![],
                        'force': !![]
                    }) : a0l['unlinkSync'](f), c[gP(0x66f)]({
                        'path': d,
                        'status': gP(0x7b2)
                    });
                } else
                    c['push']({
                        'path': d,
                        'status': b[gP(0x63e)]
                    });
            } catch (h) {
                c[gP(0x66f)]({
                    'path': d,
                    'status': b[gP(0x593)],
                    'message': h[gP(0x4e2)]
                });
            }
        }
        return c;
    }
    static async ['moveFiles'](a) {
        const gQ = a0db, b = {
                'mNTuN': function (d, f) {
                    return d(f);
                },
                'HfkIG': function (d, f) {
                    return d(f);
                },
                'hdlmh': gQ(0x91a),
                'aghHd': function (d, f) {
                    return d === f;
                },
                'RItew': gQ(0xca5),
                'ukYcm': gQ(0x995),
                'hmQGh': gQ(0xc58),
                'CQqLC': gQ(0x1037),
                'oTrfp': gQ(0x1008)
            }, c = [];
        for (const [d, f] of Object['entries'](a || {})) {
            const g = a0o[gQ(0x568)](a0aG[gQ(0xf36)], d), h = a0o[gQ(0x568)](a0aG[gQ(0xf36)], f);
            if (!b['mNTuN'](a0aT, g) || !b['HfkIG'](a0aT, h)) {
                c[gQ(0x66f)]({
                    'from': d,
                    'to': f,
                    'status': gQ(0x1008),
                    'error': b[gQ(0x1014)],
                    'message': b['hdlmh']
                });
                continue;
            }
            try {
                a0l['lstatSync'](g);
            } catch (i) {
                const j = b[gQ(0xcf5)](i[gQ(0x1e8)], b['RItew']) ? 'source\x20not\x20found' : i[gQ(0x4e2)];
                c[gQ(0x66f)]({
                    'from': d,
                    'to': f,
                    'status': i[gQ(0x1e8)] === b['RItew'] ? b[gQ(0xb7a)] : b[gQ(0xcb1)],
                    'error': j,
                    'message': j
                });
                continue;
            }
            try {
                const k = a0o[gQ(0x3ca)](h);
                !a0l[gQ(0x3b4)](k) && a0l['mkdirSync'](k, { 'recursive': !![] });
                if (!a0l['statSync'](k)[gQ(0x35e)]()) {
                    const l = b[gQ(0x8e7)];
                    c[gQ(0x66f)]({
                        'from': d,
                        'to': f,
                        'status': b['oTrfp'],
                        'error': l,
                        'message': l
                    });
                    continue;
                }
                a0l[gQ(0x333)](g, h), c['push']({
                    'from': d,
                    'to': f,
                    'status': 'ok'
                });
            } catch (m) {
                c[gQ(0x66f)]({
                    'from': d,
                    'to': f,
                    'status': b['hmQGh'],
                    'error': m['message'],
                    'message': m[gQ(0x4e2)]
                });
            }
        }
        return c;
    }
    static async ['copyFiles'](a) {
        const gR = a0db, b = {
                'iLBrZ': function (d, f) {
                    return d(f);
                },
                'jyjiG': 'path\x20outside\x20file\x20root',
                'pixJJ': function (d, f) {
                    return d === f;
                },
                'VRtqw': function (d, f) {
                    return d === f;
                },
                'wbXyn': gR(0xca5),
                'TBtJF': gR(0xc58),
                'xWdQz': gR(0x1037),
                'GgUuq': gR(0x1008),
                'vLsEk': function (d, f) {
                    return d === f;
                },
                'CjgLo': function (d, f) {
                    return d !== f;
                },
                'YMPbH': 'destination\x20is\x20inside\x20source\x20directory',
                'nojto': function (d, f, g) {
                    return d(f, g);
                }
            }, c = [];
        for (const [d, f] of Object[gR(0xa30)](a || {})) {
            const g = a0o['resolve'](a0aG[gR(0xf36)], d), h = a0o[gR(0x568)](a0aG[gR(0xf36)], f);
            if (!b[gR(0x552)](a0aT, g) || !b['iLBrZ'](a0aT, h)) {
                c[gR(0x66f)]({
                    'from': d,
                    'to': f,
                    'status': gR(0x1008),
                    'error': b[gR(0xc1a)],
                    'message': gR(0x91a)
                });
                continue;
            }
            try {
                a0l[gR(0x2d4)](g);
            } catch (i) {
                const j = b[gR(0xd1c)](i['code'], gR(0xca5)) ? gR(0x982) : i[gR(0x4e2)];
                c[gR(0x66f)]({
                    'from': d,
                    'to': f,
                    'status': b[gR(0xbfa)](i[gR(0x1e8)], b['wbXyn']) ? gR(0x995) : b['TBtJF'],
                    'error': j,
                    'message': j
                });
                continue;
            }
            try {
                const k = a0o[gR(0x3ca)](h);
                !a0l[gR(0x3b4)](k) && a0l['mkdirSync'](k, { 'recursive': !![] });
                if (!a0l[gR(0x1ea)](k)[gR(0x35e)]()) {
                    const m = b['xWdQz'];
                    c[gR(0x66f)]({
                        'from': d,
                        'to': f,
                        'status': b[gR(0xe94)],
                        'error': m,
                        'message': m
                    });
                    continue;
                }
                const l = a0l[gR(0x1ea)](g);
                if (l[gR(0x35e)]()) {
                    const n = a0o['relative'](g, h);
                    if (b['vLsEk'](n, '') || b[gR(0xbcd)](n, '..') && !n[gR(0xe8a)]('..'[gR(0x7b6)](a0o[gR(0x175)])) && !a0o[gR(0xb23)](n))
                        throw new Error(b['YMPbH']);
                    if (a0l[gR(0xd24)])
                        a0l[gR(0xd24)](g, h, { 'recursive': !![] });
                    else {
                        const o = (p, q) => {
                            const gS = gR, r = a0l[gS(0x2d4)](p);
                            if (r[gS(0xf71)]())
                                a0l[gS(0xed0)](a0l[gS(0x646)](p), q);
                            else {
                                if (r[gS(0x35e)]()) {
                                    if (!a0l[gS(0x3b4)](q))
                                        a0l[gS(0x169)](q, { 'recursive': !![] });
                                    for (const s of a0l[gS(0x601)](p)) {
                                        o(a0o[gS(0x536)](p, s), a0o[gS(0x536)](q, s));
                                    }
                                } else
                                    a0l[gS(0xf05)](p, q);
                            }
                        };
                        b[gR(0x1fc)](o, g, h);
                    }
                } else
                    a0l['copyFileSync'](g, h);
                c[gR(0x66f)]({
                    'from': d,
                    'to': f,
                    'status': 'ok'
                });
            } catch (p) {
                c['push']({
                    'from': d,
                    'to': f,
                    'status': b[gR(0xf4b)],
                    'error': p[gR(0x4e2)],
                    'message': p[gR(0x4e2)]
                });
            }
        }
        return c;
    }
    static async ['createDirectory'](a) {
        const gT = a0db, b = {
                'tAGdQ': function (d, f) {
                    return d(f);
                }
            }, c = a0o[gT(0x568)](a0aG['FILE_ROOT'], a);
        if (!b[gT(0xfbb)](a0aT, c))
            throw new Error(gT(0xfc0));
        return a0l['mkdirSync'](c, { 'recursive': !![] }), {
            'status': 'ok',
            'path': a0o[gT(0xaca)](a0aG[gT(0xf36)], c)
        };
    }
    static [a0db(0x2ba)](a) {
        const gU = a0db;
        return a0o[gU(0xaca)](a0aG['FILE_ROOT'], a) || '.';
    }
    static async [a0db(0x6ac)](a, b, c = ![]) {
        const gV = a0db, d = {
                'QwZRw': function (s, t) {
                    return s(t);
                },
                'ULrmw': 'path\x20outside\x20file\x20root',
                'eqelP': function (s, t, u) {
                    return s(t, u);
                },
                'PGGLy': gV(0x437),
                'WGQJN': function (s, t) {
                    return s === t;
                },
                'KAKuT': gV(0x302),
                'yBjUu': function (s, t) {
                    return s !== t;
                },
                'Ogjmn': gV(0xca5),
                'CfxSO': 'skipped',
                'rcjEY': function (s, t) {
                    return s === t;
                },
                'oCiDy': gV(0x255),
                'DRkVx': function (s, t, u, v) {
                    return s(t, u, v);
                },
                'cNZwn': gV(0x32c),
                'LEmll': function (s) {
                    return s();
                },
                'NMkjK': function (s) {
                    return s();
                },
                'pjdqp': function (s, t) {
                    return s > t;
                },
                'JncmN': gV(0x712)
            };
        if (!a)
            throw new a0aW(d[gV(0xbb2)], 0x190);
        if (!Array['isArray'](b) || d[gV(0x750)](b[gV(0xc93)], 0x0))
            throw new a0aW(d[gV(0xb81)], 0x190);
        const f = a0o[gV(0x568)](a0aG[gV(0xf36)], a);
        if (!a0aT(f))
            throw new a0aW(gV(0xfc0), 0x193);
        let g;
        try {
            g = a0l[gV(0x1ea)](f);
        } catch (s) {
            if (d['yBjUu'](s[gV(0x1e8)], d[gV(0xe74)]))
                throw s;
        }
        if (g && g[gV(0x35e)]())
            throw new a0aW('Target\x20is\x20a\x20directory:\x20'[gV(0x7b6)](a), 0x190);
        a0l[gV(0x169)](a0o[gV(0x3ca)](f), { 'recursive': !![] });
        if (g)
            a0l[gV(0xb49)](f);
        const h = a0aU[gV(0x921)](f), i = [];
        let j = 0x0, k = 0x0, l = ![], m = ![];
        const n = () => {
                const gW = gV;
                if (m)
                    return;
                m = !![], h[gW(0x403)]();
            }, o = (t, u, v = 0x0) => {
                const gX = gV;
                k++, i[gX(0x66f)]({
                    'item': t,
                    'status': gX(0x712),
                    'error': u[gX(0x4e2)] || String(u),
                    'added': v
                });
            };
        try {
            for (const t of b) {
                if (l) {
                    i[gV(0x66f)]({
                        'item': t,
                        'status': d[gV(0x71f)],
                        'added': 0x0
                    });
                    continue;
                }
                const u = a0o[gV(0x568)](a0aG[gV(0xf36)], t || '');
                if (!a0aT(u)) {
                    d[gV(0xfe0)](o, t, new Error(gV(0x91a)));
                    continue;
                }
                let v;
                try {
                    v = a0l[gV(0x1ea)](u);
                } catch (z) {
                    if (d[gV(0x617)](z[gV(0x1e8)], d['Ogjmn']))
                        i[gV(0x66f)]({
                            'item': t,
                            'status': 'not_found',
                            'added': 0x0
                        });
                    else
                        d['eqelP'](o, t, z);
                    continue;
                }
                let w = 0x0, x = ![], y = null;
                if (v[gV(0x26f)]()) {
                    let A;
                    try {
                        A = a0l[gV(0x5df)](u);
                    } catch (B) {
                        d[gV(0xfe0)](o, t, B);
                        continue;
                    }
                    if (!h['add'](a0o[gV(0x94a)](u), A, v[gV(0x9db)])) {
                        l = !![], i[gV(0x66f)]({
                            'item': t,
                            'status': d[gV(0x71f)],
                            'added': 0x0
                        });
                        continue;
                    }
                    w = 0x1;
                } else {
                    if (v[gV(0x35e)]()) {
                        const C = a0o['basename'](u), D = (E, F) => {
                                const gY = gV;
                                let G;
                                try {
                                    G = a0l[gY(0x601)](E);
                                } catch (H) {
                                    y = y || H;
                                    return;
                                }
                                for (const I of G) {
                                    if (x)
                                        return;
                                    const J = a0o[gY(0x536)](E, I), K = F ? ''[gY(0x7b6)](F, '/')[gY(0x7b6)](I) : I;
                                    let L;
                                    try {
                                        L = a0l['lstatSync'](J);
                                    } catch (M) {
                                        y = y || M;
                                        continue;
                                    }
                                    if (L[gY(0xf71)]()) {
                                        y = y || new Error(gY(0x2bb)[gY(0x7b6)](K));
                                        continue;
                                    }
                                    if (!d[gY(0x4be)](a0aT, J)) {
                                        y = y || new Error(d[gY(0x860)]);
                                        continue;
                                    }
                                    if (L[gY(0x35e)]()) {
                                        if (!h[gY(0x102d)](''[gY(0x7b6)](K, '/'), Buffer['alloc'](0x0), L[gY(0x9db)], !![])) {
                                            x = !![];
                                            return;
                                        }
                                        d[gY(0xfe0)](D, J, K);
                                    } else {
                                        if (L[gY(0x26f)]()) {
                                            let N;
                                            try {
                                                N = a0l['readFileSync'](J);
                                            } catch (O) {
                                                y = y || O;
                                                continue;
                                            }
                                            if (!h[gY(0x102d)](K, N, L['mtime'])) {
                                                x = !![];
                                                return;
                                            }
                                            w++;
                                        } else
                                            y = y || new Error(gY(0xe76)[gY(0x7b6)](K));
                                    }
                                }
                            };
                        D(u, c ? '' : C);
                    } else {
                        d[gV(0xfe0)](o, t, new Error(d['oCiDy']));
                        continue;
                    }
                }
                if (y)
                    d[gV(0x723)](o, t, y, w);
                else
                    x ? (l = !![], i[gV(0x66f)]({
                        'item': t,
                        'status': d[gV(0xe45)],
                        'added': w
                    })) : i[gV(0x66f)]({
                        'item': t,
                        'status': 'ok',
                        'added': w
                    });
                j += w;
            }
            d[gV(0xb12)](n);
        } finally {
            if (!m)
                try {
                    d[gV(0x1dc)](n);
                } catch (E) {
                }
        }
        const p = i[gV(0x407)](F => F['status'] === 'ok' || F[gV(0xa44)] === gV(0x32c))[gV(0xc93)];
        let q = 'ok';
        if (d[gV(0x54b)](k, 0x0))
            q = d['pjdqp'](p, 0x0) ? d[gV(0xe45)] : d['JncmN'];
        const r = {
            'status': q,
            'path': a0aX['_displayPath'](f),
            'entries': j,
            'size': a0l[gV(0x1ea)](f)[gV(0x5fe)],
            'results': i
        };
        if (d[gV(0x54b)](k, 0x0))
            r[gV(0x4e2)] = ''[gV(0x7b6)](k, '\x20of\x20')[gV(0x7b6)](b[gV(0xc93)], gV(0x898));
        return r;
    }
    static async [a0db(0x7f6)](a, b, c = !![], d = null) {
        const gZ = a0db, f = {
                'QphmW': gZ(0x437),
                'vSNoC': function (q, r) {
                    return q(r);
                },
                'apTnY': 'Access\x20denied:\x20path\x20outside\x20root',
                'XbECU': function (q, r) {
                    return q === r;
                },
                'fONyT': 'ENOENT',
                'qIEUy': function (q, r) {
                    return q !== r;
                },
                'zdLHb': function (q, r) {
                    return q > r;
                },
                'NGmJN': function (q, r) {
                    return q + r;
                },
                'faAXc': function (q, r) {
                    return q + r;
                },
                'kiios': function (q, r) {
                    return q !== r;
                },
                'lKmxY': function (q, r) {
                    return q < r;
                }
            };
        if (!a)
            throw new a0aW(f[gZ(0xc19)], 0x190);
        const g = a0o[gZ(0x568)](a0aG[gZ(0xf36)], a);
        if (!f[gZ(0xd16)](a0aT, g))
            throw new a0aW(f['apTnY'], 0x193);
        let h;
        try {
            h = a0l[gZ(0x1ea)](g);
        } catch (q) {
            if (f[gZ(0xa65)](q['code'], f[gZ(0xb1d)]))
                throw new a0aW(gZ(0xb1f)['concat'](a), 0x190, q);
            throw q;
        }
        if (h[gZ(0x35e)]())
            throw new a0aW('Path\x20is\x20a\x20directory:\x20'['concat'](a), 0x190);
        let i;
        if (b) {
            i = a0o[gZ(0x568)](a0aG[gZ(0xf36)], b);
            if (!a0aT(i))
                throw new a0aW('Access\x20denied:\x20path\x20outside\x20root', 0x193);
            let r;
            try {
                r = a0l[gZ(0x1ea)](i);
            } catch (s) {
                if (f[gZ(0x7b8)](s[gZ(0x1e8)], f[gZ(0xb1d)]))
                    throw s;
            }
            if (r && !r['isDirectory']())
                throw new a0aW(gZ(0xaf9)['concat'](b), 0x190);
        } else
            i = a0o[gZ(0x3ca)](g);
        a0l[gZ(0x169)](i, { 'recursive': !![] });
        let j;
        try {
            j = a0aU['parse'](g);
        } catch (t) {
            if (t[gZ(0x1e8)])
                throw t;
            throw new a0aW(gZ(0x9d7)['concat'](a), 0x190, t);
        }
        const k = (d || [])[gZ(0x407)](u => u);
        let l = 0x0, m = 0x0, n = 0x0;
        const o = [];
        let p = ![];
        for (const u of j) {
            if (u[gZ(0xd14)])
                continue;
            if (l + m >= a0aU['ZIP_MAX_ENTRIES'] || n >= a0aU[gZ(0xd8a)]) {
                m++;
                continue;
            }
            const v = u[gZ(0x769)][gZ(0xd62)](/\\/g, '/');
            if (k[gZ(0xc93)]) {
                const B = v[gZ(0xe84)]('/')[gZ(0x8d3)]();
                if (!k[gZ(0x499)](v) && !k[gZ(0x499)](B)) {
                    m++;
                    continue;
                }
            }
            if (u[gZ(0xc8e)] || u[gZ(0x6dd)] || f[gZ(0x16e)](f[gZ(0x722)](n, u[gZ(0x5fe)]), a0aU[gZ(0xd8a)])) {
                m++;
                continue;
            }
            const w = a0o['resolve'](i, v), x = a0o[gZ(0xaca)](i, w);
            if (x[gZ(0xe8a)]('..') || a0o[gZ(0xb23)](x)) {
                m++;
                continue;
            }
            if (!f[gZ(0xd16)](a0aT, w)) {
                m++;
                continue;
            }
            let y;
            try {
                y = a0aU['inflate'](u);
            } catch (C) {
                throw new a0aW(gZ(0x744)[gZ(0x7b6)](u[gZ(0x769)], '\x27:\x20')[gZ(0x7b6)](C[gZ(0x4e2)]), 0x1f4, C);
            }
            if (f[gZ(0x7b8)](y[gZ(0xc93)], u['size']) || f[gZ(0x16e)](f[gZ(0x6e1)](n, y[gZ(0xc93)]), a0aU['ZIP_MAX_TOTAL_BYTES']) || f['kiios'](a0aU[gZ(0x9f7)](y), u[gZ(0x2ee)]))
                throw new a0aW('Invalid\x20zip\x20entry\x20\x27'['concat'](u[gZ(0x769)], '\x27:\x20size\x20or\x20CRC\x20mismatch'), 0x1f4);
            if (!c && a0l[gZ(0x3b4)](w)) {
                m++;
                continue;
            }
            a0l[gZ(0x169)](a0o[gZ(0x3ca)](w), { 'recursive': !![] });
            let z, A;
            try {
                z = a0l[gZ(0xf4e)](w, 'w');
                try {
                    a0l[gZ(0x2f5)](z, y);
                } catch (D) {
                    A = D;
                }
                try {
                    a0l[gZ(0x4ea)](z);
                } catch (E) {
                    A = A || E;
                }
            } finally {
                if (A) {
                    try {
                        a0l[gZ(0xb49)](w);
                    } catch (F) {
                    }
                    throw A;
                }
            }
            l++, n += y[gZ(0xc93)], f[gZ(0x2ea)](o['length'], a0aU['ZIP_MAX_LISTED_FILES']) ? o[gZ(0x66f)](a0aX[gZ(0x2ba)](w)) : p = !![];
        }
        return {
            'status': 'ok',
            'path': a0aX['_displayPath'](g),
            'dest': a0aX['_displayPath'](i),
            'extracted': l,
            'skipped': m,
            'files': o,
            'files_truncated': p
        };
    }
}
class a0aY {
    static [a0db(0x345)] = a0db(0xfe4);
    static [a0db(0xd8f)] = 0x1;
    static [a0db(0x6f1)] = {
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
    static [a0db(0x8b6)]() {
        const h0 = a0db;
        for (const a of [
                process.env.USERPROFILE,
                process.env.HOME
            ]) {
            if (a && a0l[h0(0x3b4)](a))
                return a;
        }
        try {
            return a0p[h0(0xeb5)]() || process[h0(0x7e6)]();
        } catch (b) {
            return process[h0(0x7e6)]();
        }
    }
    static [a0db(0xada)](a) {
        const h1 = a0db, b = {
                'RfNIo': 'hex',
                'Srmfx': function (c, d) {
                    return c === d;
                }
            };
        if (!a)
            return null;
        try {
            if (/^[0-9a-fA-F]{64}$/[h1(0xc82)](a)) {
                const d = Buffer[h1(0xc0a)](a, b['RfNIo']);
                return b[h1(0x534)](d['length'], 0x20) ? d : null;
            }
            if (!/^[A-Za-z0-9+/]+={0,2}$/[h1(0xc82)](a))
                return null;
            const c = Buffer[h1(0xc0a)](a, 'base64');
            return b[h1(0x534)](c[h1(0xc93)], 0x20) ? c : null;
        } catch (f) {
            return null;
        }
    }
    static [a0db(0x472)]() {
        const h2 = a0db, a = {
                'KizQU': h2(0x8fc),
                'aAXgB': h2(0xd4b),
                'NiRHC': h2(0x4cb),
                'KmZMz': h2(0x484),
                'GOBmd': h2(0x2be)
            }, b = a0aY[h2(0x6f1)];
        let c = (process.env.KSTORE || '')['trim']();
        if ([
                a['KizQU'],
                '0',
                a[h2(0x728)],
                a[h2(0xecb)]
            ][h2(0x499)](c['toLowerCase']()))
            return a0R['info']('[TaskStore]\x20💾\x20KSTORE=off,\x20任务持久化已显式关闭'), b;
        const d = (process.env.KSTORE_KEY || '')[h2(0xc69)]();
        !c && (c = a0o['join'](a0aY[h2(0x8b6)](), h2(0x588), h2(0x25a)));
        const f = a0aY[h2(0xada)](d);
        if (!f) {
            if (d)
                a0R['error'](a[h2(0xec5)]);
            else
                a0R[h2(0x1028)](a[h2(0xef5)]);
            return b;
        }
        return b[h2(0x257)] = c, b[h2(0xd05)] = f, b[h2(0xda4)] = !![], a0R[h2(0x1028)](h2(0xe8c)[h2(0x7b6)](b[h2(0x257)])), b;
    }
    static ['encrypt'](a, b) {
        const h3 = a0db, c = {
                'vYHgs': 'aes-256-gcm',
                'urrOb': h3(0xfc2),
                'IQYJN': 'base64'
            }, d = a0k['randomBytes'](0xc), f = a0k[h3(0x1d0)](c['vYHgs'], a, d), g = Buffer[h3(0x7b6)]([
                f[h3(0x20d)](Buffer[h3(0xc0a)](b, c['urrOb'])),
                f[h3(0x4c3)]()
            ]), h = {
                'nonce': d[h3(0x34b)](c['IQYJN']),
                'tag': f[h3(0x3c8)]()['toString'](c[h3(0xe0d)]),
                'ciphertext': g[h3(0x34b)](c[h3(0xe0d)])
            };
        return Buffer[h3(0xc0a)](JSON[h3(0xc0c)](h), c[h3(0xfe9)])[h3(0x34b)](c['IQYJN']);
    }
    static ['decrypt'](a, b) {
        const h4 = a0db, c = {
                'OHSNe': h4(0x9d9),
                'KTqVc': h4(0x868),
                'QYjFE': h4(0xfc2)
            }, d = JSON['parse'](Buffer[h4(0xc0a)](b, c[h4(0xfdd)])[h4(0x34b)]('utf8'));
        if (!d['nonce'] || !d[h4(0xe4d)] || !d['ciphertext'])
            throw new Error(h4(0x2b1));
        const f = a0k[h4(0xcd5)](c[h4(0x965)], a, Buffer['from'](d[h4(0xa4b)], c[h4(0xfdd)]));
        return f[h4(0x9a3)](Buffer['from'](d['tag'], h4(0x9d9))), Buffer[h4(0x7b6)]([
            f[h4(0x20d)](Buffer[h4(0xc0a)](d[h4(0xfc6)], c[h4(0xfdd)])),
            f[h4(0x4c3)]()
        ])[h4(0x34b)](c[h4(0x841)]);
    }
    static ['load']() {
        const h5 = a0db, a = {
                'HSccN': function (c, d) {
                    return c === d;
                },
                'WZfnS': h5(0xd8d),
                'VXmMW': h5(0xfc2),
                'zettz': function (c, d) {
                    return c !== d;
                },
                'UaujU': h5(0x7d7),
                'nAzYM': function (c, d) {
                    return c(d);
                },
                'uGajR': function (c, d) {
                    return c(d);
                },
                'wmZhG': function (c, d) {
                    return c(d);
                }
            }, b = a0aY[h5(0x6f1)];
        b[h5(0x1001)] = [], b['proxyports'] = {
            'hub': [],
            'local': []
        }, b['argobinds'] = [];
        if (!b[h5(0xda4)])
            return {
                'onetasks': [],
                'crontasks': {}
            };
        try {
            if (!a0l[h5(0x3b4)](b[h5(0x257)]))
                return {
                    'onetasks': [],
                    'crontasks': {}
                };
            const c = a0l[h5(0x5df)](b[h5(0x257)], a[h5(0x90f)])[h5(0xc69)]();
            if (!c)
                return {
                    'onetasks': [],
                    'crontasks': {}
                };
            let d;
            try {
                d = JSON[h5(0x49c)](a0aY['decrypt'](b[h5(0xd05)], c));
            } catch (l) {
                throw new Error(h5(0xe32)[h5(0x7b6)](l[h5(0x4e2)]));
            }
            if (!d || a['zettz'](d['magic'], a0aY[h5(0x345)]))
                throw new Error(a[h5(0xf8b)]);
            const f = parseInt(d[h5(0xc2c)], 0xa) || 0x0;
            if (f > a0aY[h5(0xd8f)])
                return b[h5(0xbe6)] = !![], a0R['error'](h5(0x264)['concat'](f, '\x20高于支持版本\x20')[h5(0x7b6)](a0aY[h5(0xd8f)], h5(0x971))), {
                    'onetasks': [],
                    'crontasks': {}
                };
            if (f !== a0aY[h5(0xd8f)])
                throw new Error(h5(0x3d8)['concat'](f));
            const g = d[h5(0x9ba)] || {};
            b['lastSavedAt'] = d[h5(0x361)] || null;
            const h = Array[h5(0x9af)](g[h5(0x93e)]) ? g['onetasks'][h5(0x281)](String) : [], i = {};
            for (const [m, n] of Object['entries'](g[h5(0x41d)] || {}))
                i[String(m)] = a['nAzYM'](String, n);
            b[h5(0x1001)] = (Array[h5(0x9af)](g[h5(0x1001)]) ? g[h5(0x1001)] : [])[h5(0x407)](o => o && typeof o[h5(0x4e7)] === h5(0xd8d) && typeof o[h5(0x33a)] === h5(0xd8d))[h5(0x281)](o => ({
                'hub': o[h5(0x4e7)],
                'kname': o['kname'],
                'ports': Array[h5(0x9af)](o['ports']) ? o[h5(0xb84)][h5(0x407)](q => Number[h5(0x6ea)](q) && q >= 0x1 && q <= 0xffff) : [],
                'group': String(o[h5(0x5c9)] || '')[h5(0xc69)]()['toLowerCase']()
            }));
            const j = o => (Array[h5(0x9af)](o) ? o : [])[h5(0x407)](q => Number[h5(0x6ea)](q) && q >= 0x1 && q <= 0xffff);
            return g[h5(0x28b)] && !Array['isArray'](g['proxyports']) ? b['proxyports'] = {
                'hub': a[h5(0xce8)](j, g['proxyports'][h5(0x4e7)]),
                'local': a[h5(0x6ce)](j, g[h5(0x28b)][h5(0x184)])
            } : b['proxyports'] = {
                'hub': [],
                'local': a[h5(0xbd8)](j, g['proxyports'])
            }, b[h5(0xac0)] = (Array[h5(0x9af)](g['argobinds']) ? g[h5(0xac0)] : [])[h5(0x407)](o => o && typeof o[h5(0x769)] === h5(0xd8d) && o['name'] && Number['isInteger'](o[h5(0xfad)]) && o['port'] >= 0x1 && o[h5(0xfad)] <= 0xffff)[h5(0x281)](o => {
                const h6 = h5, p = {
                        'port': o[h6(0xfad)],
                        'name': o[h6(0x769)]
                    };
                if (a['HSccN'](typeof o[h6(0xd05)], a[h6(0x981)]) && o['key'])
                    p[h6(0xd05)] = o[h6(0xd05)];
                return p;
            }), a0R[h5(0x1028)](h5(0xf86)['concat'](h['length'], h5(0xfb1))[h5(0x7b6)](Object[h5(0x9c9)](i)[h5(0xc93)], ',\x20hubreg=')[h5(0x7b6)](b[h5(0x1001)][h5(0xc93)], h5(0x29f))[h5(0x7b6)](b[h5(0x28b)]['hub'][h5(0xc93)], h5(0xe8f))['concat'](b[h5(0x28b)][h5(0x184)][h5(0xc93)], ',\x20argobind=')[h5(0x7b6)](b[h5(0xac0)][h5(0xc93)])), {
                'onetasks': h,
                'crontasks': i
            };
        } catch (o) {
            return a0aY[h5(0x367)](h5(0x799)[h5(0x7b6)](o['message'])), {
                'onetasks': [],
                'crontasks': {}
            };
        }
    }
    static [a0db(0x742)]() {
        const h7 = a0db;
        return [...a0aY[h7(0x6f1)][h7(0x1001)] || []];
    }
    static [a0db(0xd56)](a) {
        const h8 = a0db, b = a0aY[h8(0x6f1)];
        if (!b[h8(0xda4)] || b[h8(0xbe6)])
            return ![];
        return b[h8(0x1001)] = (a || [])[h8(0x407)](c => c && c[h8(0x4e7)] && c[h8(0x33a)])[h8(0x281)](c => ({
            'hub': String(c[h8(0x4e7)]),
            'kname': String(c[h8(0x33a)]),
            'ports': (c['ports'] || [])[h8(0x407)](d => Number[h8(0x6ea)](d) && d >= 0x1 && d <= 0xffff),
            'group': String(c[h8(0x5c9)] || '')['trim']()[h8(0xcdb)]()
        })), a0aY['save'](a0aG[h8(0x93e)], a0aG['crontasks']);
    }
    static [a0db(0x74b)]() {
        const h9 = a0db, a = a0aY['state'][h9(0x28b)] || {};
        return {
            'hub': [...a['hub'] || []],
            'local': [...a[h9(0x184)] || []]
        };
    }
    static [a0db(0xa73)](a) {
        const ha = a0db, b = {
                'GYoIL': function (f, g) {
                    return f === g;
                },
                'aNfly': ha(0xabf),
                'HfWhW': function (f, g) {
                    return f < g;
                },
                'ofwGP': function (f, g) {
                    return f(g);
                }
            }, c = a0aY[ha(0x6f1)];
        if (!c[ha(0xda4)] || c[ha(0xbe6)])
            return ![];
        const d = f => {
            const hb = ha, g = new Set();
            for (const h of f || []) {
                if (b[hb(0x1e2)](typeof h, b[hb(0x7a2)]))
                    continue;
                const i = Number(h);
                if (!Number[hb(0x6ea)](i) || b['HfWhW'](i, 0x1) || i > 0xffff)
                    continue;
                g[hb(0x102d)](i);
            }
            return [...g]['sort']((j, k) => j - k);
        };
        return c['proxyports'] = a && !Array[ha(0x9af)](a) ? {
            'hub': d(a[ha(0x4e7)]),
            'local': b['ofwGP'](d, a[ha(0x184)])
        } : {
            'hub': [],
            'local': b[ha(0x7ba)](d, a)
        }, a0aY[ha(0x62a)](a0aG[ha(0x93e)], a0aG[ha(0x41d)]);
    }
    static [a0db(0x3b3)]() {
        const hc = a0db;
        return (a0aY['state'][hc(0xac0)] || [])[hc(0x281)](a => ({ ...a }));
    }
    static [a0db(0xda8)](a) {
        const hd = a0db, b = {
                'iqagT': function (d, f) {
                    return d(f);
                },
                'oPBeO': function (d, f) {
                    return d(f);
                }
            }, c = a0aY[hd(0x6f1)];
        if (!c[hd(0xda4)] || c[hd(0xbe6)])
            return ![];
        return c[hd(0xac0)] = (a || [])[hd(0x407)](d => d && d[hd(0x769)] && Number[hd(0x6ea)](d['port']) && d[hd(0xfad)] >= 0x1 && d[hd(0xfad)] <= 0xffff)[hd(0x281)](d => {
            const he = hd, f = {
                    'port': d['port'],
                    'name': b[he(0x97f)](String, d[he(0x769)])
                };
            if (typeof d[he(0xd05)] === he(0xd8d) && d[he(0xd05)])
                f[he(0xd05)] = b['oPBeO'](String, d['key']);
            return f;
        }), a0aY[hd(0x62a)](a0aG[hd(0x93e)], a0aG[hd(0x41d)]);
    }
    static [a0db(0x367)](a) {
        const hf = a0db;
        try {
            const b = a0aY['state'];
            if (b[hf(0x257)] && a0l[hf(0x3b4)](b[hf(0x257)])) {
                const c = ''[hf(0x7b6)](b['path'], hf(0x3f8))[hf(0x7b6)](Date[hf(0x43d)]());
                a0l[hf(0x333)](b[hf(0x257)], c), a0R[hf(0x712)](hf(0x4c7)['concat'](a, hf(0x566))['concat'](c));
            } else
                a0R[hf(0x712)](hf(0x4c7)[hf(0x7b6)](a));
        } catch (d) {
            a0R[hf(0x712)](hf(0x4c7)[hf(0x7b6)](a, hf(0xe20))[hf(0x7b6)](d[hf(0x4e2)]));
        }
    }
    static [a0db(0x62a)](a, b) {
        const hg = a0db, c = { 'BVbqX': hg(0xfc2) }, d = a0aY[hg(0x6f1)];
        if (!d[hg(0xda4)] || d['locked'])
            return ![];
        let f = null;
        try {
            const g = {
                    'magic': a0aY[hg(0x345)],
                    'version': a0aY['VERSION'],
                    'saved_at': new Date()[hg(0x9f5)]()[hg(0xd62)](/\.\d+Z$/, 'Z'),
                    'data': {
                        'onetasks': a || [],
                        'crontasks': b || {},
                        'hubregs': d['hubregs'] || [],
                        'argobinds': d[hg(0xac0)] || [],
                        'proxyports': d[hg(0x28b)] || {
                            'hub': [],
                            'local': []
                        }
                    }
                }, h = a0aY[hg(0xc39)](d['key'], JSON[hg(0xc0c)](g));
            return a0l[hg(0x169)](a0o[hg(0x3ca)](d[hg(0x257)]), { 'recursive': !![] }), f = ''[hg(0x7b6)](d[hg(0x257)], hg(0x1be))[hg(0x7b6)](process[hg(0x90e)]), a0l['writeFileSync'](f, h, c[hg(0x52f)]), a0l[hg(0x333)](f, d[hg(0x257)]), d['lastSavedAt'] = g[hg(0x361)], !![];
        } catch (i) {
            a0R[hg(0x712)](hg(0xfd8)[hg(0x7b6)](i[hg(0x4e2)]));
            try {
                if (f && a0l[hg(0x3b4)](f))
                    a0l[hg(0xb49)](f);
            } catch (j) {
            }
            return ![];
        }
    }
}
class a0aZ {
    static [a0db(0xc22)] = new Map();
    static [a0db(0x86c)](a, b) {
        const hh = a0db, c = {
                'yIbxs': function (d, f) {
                    return d - f;
                }
            };
        a[hh(0x66f)](b), a[hh(0xc93)] > a0aG[hh(0x9a2)] && a[hh(0x659)](0x0, c[hh(0x530)](a[hh(0xc93)], a0aG[hh(0x9a2)]));
    }
    static [a0db(0xe49)](a, b, c, d, f = null) {
        const hi = a0db, g = new Date()[hi(0x9f5)]();
        return {
            'ts': g,
            'cmd': a,
            'output': b,
            'exitcode': c,
            'type': d,
            'cron': f,
            'formatted': ''[hi(0x7b6)](g, '\x20----\x20')[hi(0x7b6)](a, hi(0x198))[hi(0x7b6)](c, '\x0a')[hi(0x7b6)](b?.[hi(0xc69)]() || '')
        };
    }
    static [a0db(0x4a6)]() {
        const hj = a0db;
        return {
            'status': 'ok',
            'count': a0aG[hj(0x93e)][hj(0xc93)],
            'tasks': a0aG[hj(0x93e)]
        };
    }
    static [a0db(0xf0a)] = /^\s*(?:#|rem\b)\s*kisama-task:\s*(.*)$/i;
    static [a0db(0x14c)](a) {
        const hk = a0db, b = {
                'WnliB': function (d, f) {
                    return d(f);
                },
                'nMyGv': function (d, f) {
                    return d ?? f;
                },
                'vCwTx': function (d, f) {
                    return d(f);
                }
            }, c = b[hk(0x103c)](String, b[hk(0x38c)](a, ''))[hk(0xe84)]('\x0a')[hk(0x234)](0x0, 0x3);
        for (const d of c) {
            const f = a0aZ['taskMetaLineRe']['exec'](d);
            if (!f)
                continue;
            const g = /\bid=(\d+)\b/[hk(0x451)](f[0x1])?.[0x1];
            if (!g)
                return null;
            const h = b[hk(0x5c1)](Number, /\bupdated=(\d+)\b/['exec'](f[0x1])?.[0x1] || 0x0);
            return {
                'id': g,
                'updated': h
            };
        }
        return null;
    }
    static [a0db(0x97d)](a) {
        const hl = a0db, b = {
                'bbQyY': function (d, f) {
                    return d(f);
                },
                'vzTzn': function (d, f) {
                    return d ?? f;
                }
            }, c = String(a ?? '')[hl(0xe84)]('\x0a');
        for (let d = 0x0; d < Math[hl(0xb95)](0x3, c[hl(0xc93)]); d++) {
            if (a0aZ[hl(0xf0a)][hl(0xc82)](c[d]))
                return [
                    ...c[hl(0x234)](0x0, d),
                    ...c['slice'](d + 0x1)
                ][hl(0x536)]('\x0a');
        }
        return b['bbQyY'](String, b[hl(0x7a6)](a, ''));
    }
    static [a0db(0xc09)](a, b, c) {
        const hm = a0db, d = {
                'gdAES': function (j, k) {
                    return j === k;
                },
                'WAhnh': hm(0x7ef),
                'WfRwD': hm(0xd0b)
            }, f = a0aZ[hm(0x97d)](a), g = d[hm(0x61d)](process[hm(0xf25)], d[hm(0xc47)]) ? d['WfRwD'] : '#', h = ''[hm(0x7b6)](g, hm(0xe12))[hm(0x7b6)](b, '\x20updated=')['concat'](c), i = f[hm(0xe84)]('\x0a');
        return i['splice'](i[0x0]?.[hm(0xe8a)]('#!') ? 0x1 : 0x0, 0x0, h), i[hm(0x536)]('\x0a');
    }
    static ['normalizeOnetimeTasks'](a, b) {
        const hn = a0db, c = {
                'tGsjC': function (j, k) {
                    return j(k);
                },
                'guxyG': function (j, k) {
                    return j < k;
                },
                'BeBda': function (j, k) {
                    return j === k;
                },
                'ySjre': function (j, k) {
                    return j(k);
                }
            }, d = Date[hn(0x43d)](), f = j => (j || [])['map'](k => ({
                'raw': String(k ?? ''),
                'meta': a0aZ[hn(0x14c)](k),
                'eff': a0aZ[hn(0x97d)](k)[hn(0xc69)]()
            })), g = c[hn(0x27b)](f, b), h = new Set(), i = [];
        for (const {
                    raw: j,
                    meta: k,
                    eff: l
                } of c[hn(0x27b)](f, a)) {
            let m = -0x1;
            k && (m = g[hn(0x1002)]((p, q) => !h[hn(0x7a1)](q) && p['meta'] && p[hn(0xf65)]['id'] === k['id']));
            c['guxyG'](m, 0x0) && (m = g[hn(0x1002)]((p, q) => !h['has'](q) && p[hn(0x553)] === l && (!k || !p[hn(0xf65)])));
            if (m < 0x0) {
                i[hn(0x66f)](a0aZ[hn(0xc09)](l, c[hn(0x27b)](String, d), d));
                continue;
            }
            const n = g[m];
            h[hn(0x102d)](m);
            if (c[hn(0xd98)](n['eff'], l)) {
                n[hn(0xf65)] ? i[hn(0x66f)](a0aZ[hn(0xc09)](n[hn(0x100d)], n[hn(0xf65)]['id'], n['meta']['updated'])) : i[hn(0x66f)](a0aZ[hn(0xc09)](n[hn(0x100d)], k ? k['id'] : c[hn(0x27b)](String, d), k && k[hn(0x370)] ? k[hn(0x370)] : d));
                continue;
            }
            const o = n[hn(0xf65)] ? n[hn(0xf65)]['id'] : k ? k['id'] : c[hn(0x8ac)](String, d);
            i['push'](a0aZ[hn(0xc09)](l, o, d));
        }
        return i;
    }
    static ['normalizeCronTasks'](a, b) {
        const ho = a0db, c = {
                'MWNQS': function (j, k) {
                    return j < k;
                },
                'WdZEi': function (j, k) {
                    return j(k);
                },
                'lgjPS': function (j, k) {
                    return j === k;
                },
                'RPggV': function (j, k) {
                    return j(k);
                }
            }, d = Date['now'](), f = ([j, k]) => ({
                'expr': String(j),
                'raw': String(k ?? ''),
                'meta': a0aZ['parseTaskMeta'](k),
                'eff': a0aZ[ho(0x97d)](k)['trim']()
            }), g = Object[ho(0xa30)](b || {})[ho(0x281)](f), h = new Set(), i = {};
        for (const {
                    expr: j,
                    raw: k,
                    meta: l,
                    eff: m
                } of Object[ho(0xa30)](a || {})[ho(0x281)](f)) {
            let n = -0x1;
            l && (n = g[ho(0x1002)]((q, r) => !h['has'](r) && q[ho(0xf65)] && q[ho(0xf65)]['id'] === l['id']));
            n < 0x0 && (n = g[ho(0x1002)]((q, r) => !h['has'](r) && q[ho(0xae4)] === j && q[ho(0x553)] === m && (!l || !q[ho(0xf65)])));
            if (c[ho(0x75f)](n, 0x0)) {
                i[j] = a0aZ[ho(0xc09)](m, c[ho(0x368)](String, d), d);
                continue;
            }
            const o = g[n];
            h[ho(0x102d)](n);
            if (c[ho(0xae1)](o['eff'], m) && c[ho(0xae1)](o['expr'], j)) {
                o['meta'] ? i[j] = a0aZ['withTaskMeta'](o[ho(0x100d)], o['meta']['id'], o[ho(0xf65)][ho(0x370)]) : i[j] = a0aZ['withTaskMeta'](o['raw'], l ? l['id'] : c['RPggV'](String, d), l && l[ho(0x370)] ? l['updated'] : d);
                continue;
            }
            const p = o[ho(0xf65)] ? o[ho(0xf65)]['id'] : l ? l['id'] : String(d);
            i[j] = a0aZ[ho(0xc09)](m, p, d);
        }
        return i;
    }
    static async ['setOnetimeTasks'](a) {
        const hp = a0db, b = {
                'cVbNn': hp(0x54a),
                'XtDkE': function (d, f) {
                    return d < f;
                },
                'wOCar': hp(0x8c5),
                'nCSoO': function (d, f) {
                    return d === f;
                },
                'BbucQ': hp(0x712)
            };
        if (!Array[hp(0x9af)](a)) {
            const d = new Error(b[hp(0xe81)]);
            d[hp(0xa44)] = 0x190;
            throw d;
        }
        a0aG['onetasks'] = a && a['length'] > 0x0 ? a0aZ[hp(0x6a7)](a, a0aG[hp(0x93e)]) : [];
        const c = [];
        if (a0aG[hp(0xc51)] && a0aG['onetasks'][hp(0xc93)] > 0x0) {
            for (let f = 0x0; b[hp(0x363)](f, a0aG[hp(0x93e)][hp(0xc93)]); f++) {
                const g = a0aG[hp(0x93e)][f], h = await a0aS[hp(0x458)](g), j = this[hp(0xe49)](g, h[hp(0xe9d)], h['exitcode'], b[hp(0x6c8)]);
                this['_appendLog'](a0aG['onetimetasks_log'], j), c[hp(0x66f)]({
                    'index': f,
                    'cmd': g,
                    'exitcode': h['exitcode'],
                    'output': h[hp(0xe9d)],
                    'status': b['nCSoO'](h['exitcode'], 0x0) ? 'ok' : b[hp(0xf3d)]
                });
            }
            a0aG[hp(0xc51)] = ![];
        }
        return {
            'status': 'ok',
            'count': a0aG[hp(0x93e)][hp(0xc93)],
            'tasks': a0aG['onetasks'],
            'executed': c,
            'persisted': a0aY['save'](a0aG[hp(0x93e)], a0aG[hp(0x41d)])
        };
    }
    static ['getCronTasks']() {
        const hq = a0db;
        return {
            'status': 'ok',
            'count': Object[hq(0x9c9)](a0aG[hq(0x41d)])[hq(0xc93)],
            'tasks': a0aG[hq(0x41d)]
        };
    }
    static [a0db(0x672)](a) {
        const hr = a0db, b = {
                'xfUkw': function (d, f) {
                    return d === f;
                },
                'lrjUY': hr(0xfeb),
                'jJQrg': 'cron',
                'XPRIF': hr(0x712),
                'IMYcj': function (d, f) {
                    return d - f;
                },
                'GPbbw': function (d, f) {
                    return d > f;
                }
            };
        this[hr(0xc22)]['forEach'](d => {
            const hs = hr;
            b[hs(0x386)](typeof d[hs(0xfaf)], b[hs(0xd41)]) && d[hs(0xfaf)](), typeof d[hs(0xa60)] === b[hs(0xd41)] && d['destroy']();
        }), this['cronJobs'][hr(0x9de)]();
        const c = [];
        for (const d of Object[hr(0x9c9)](a || {})) {
            !a0t[hr(0xfa6)](d) && c[hr(0x66f)](d);
        }
        if (c['length'] > 0x0)
            return {
                'status': b[hr(0xc10)],
                'message': 'Invalid\x20cron\x20expressions:\x20'[hr(0x7b6)](c[hr(0x536)](',\x20')),
                'valid_count': b[hr(0x31d)](Object[hr(0x9c9)](a || {})['length'], c[hr(0xc93)])
            };
        a0aG[hr(0x41d)] = a && Object[hr(0x9c9)](a)['length'] > 0x0 ? a0aZ[hr(0xb6a)](a, a0aG['crontasks']) : {};
        for (const [f, g] of Object[hr(0xa30)](a0aG[hr(0x41d)])) {
            const h = a0t[hr(0xee5)](f, async () => {
                const ht = hr, i = await a0aS[ht(0x458)](g), j = this[ht(0xe49)](g, i[ht(0xe9d)], i[ht(0xfd4)], b[ht(0x87c)], f);
                this[ht(0x86c)](a0aG[ht(0xb57)], j);
            });
            this[hr(0xc22)][hr(0x759)](f, h);
        }
        return a0aG[hr(0x57f)] = b[hr(0x888)](Object[hr(0x9c9)](a0aG[hr(0x41d)])[hr(0xc93)], 0x0), {
            'status': 'ok',
            'count': Object[hr(0x9c9)](a0aG[hr(0x41d)])[hr(0xc93)],
            'tasks': a0aG[hr(0x41d)],
            'persisted': a0aY['save'](a0aG[hr(0x93e)], a0aG[hr(0x41d)])
        };
    }
    static ['getTaskStatus']() {
        const hu = a0db;
        return {
            'onetime': {
                'pending': a0aG[hu(0xc51)],
                'count': a0aG[hu(0x93e)][hu(0xc93)]
            },
            'cron': {
                'active': a0aG['cronloop'],
                'count': Object['keys'](a0aG[hu(0x41d)])['length'],
                'check_interval': a0aG[hu(0x9b6)]
            },
            'persistence': {
                'enabled': a0aY['state'][hu(0xda4)],
                'store_path': a0aY[hu(0x6f1)][hu(0x257)],
                'last_saved_at': a0aY[hu(0x6f1)]['lastSavedAt']
            }
        };
    }
    static [a0db(0x66b)](a = 0x32) {
        const hv = a0db, b = a0aG[hv(0x930)][hv(0x234)](-a);
        return {
            'status': 'ok',
            'count': b['length'],
            'logs': b
        };
    }
    static ['getCronLogs'](a = 0x32) {
        const hw = a0db, b = a0aG[hw(0xb57)][hw(0x234)](-a);
        return {
            'status': 'ok',
            'count': b[hw(0xc93)],
            'logs': b
        };
    }
    static [a0db(0xf8e)]() {
        const hx = a0db, a = a0aG['onetimetasks_log'][hx(0xc93)];
        return a0aG['onetimetasks_log'] = [], {
            'status': 'ok',
            'cleared': hx(0x8c5)
        };
    }
    static ['clearCronLogs']() {
        const hy = a0db, a = { 'saYTv': hy(0xdb4) }, b = a0aG[hy(0xb57)][hy(0xc93)];
        return a0aG['crontasks_log'] = [], {
            'status': 'ok',
            'cleared': a[hy(0xaf2)]
        };
    }
    static [a0db(0xe06)]() {
        const hz = a0db, a = {
                'VttYA': function (g, h) {
                    return g - h;
                }
            }, b = a0aG['onetimetasks_log'][hz(0x407)](g => g[hz(0xfd4)] === 0x0)[hz(0xc93)], c = a0aG[hz(0x930)][hz(0xc93)] - b, d = a0aG[hz(0xb57)][hz(0x407)](g => g['exitcode'] === 0x0)[hz(0xc93)], f = a[hz(0xa0a)](a0aG[hz(0xb57)][hz(0xc93)], d);
        return {
            'onetime': {
                'total_logged': a0aG[hz(0x930)][hz(0xc93)],
                'max_capacity': a0aG[hz(0x9a2)],
                'recent_success': b,
                'recent_failed': c
            },
            'cron': {
                'total_logged': a0aG[hz(0xb57)][hz(0xc93)],
                'max_capacity': a0aG['MAX_TASK_LOG_SIZE'],
                'recent_success': d,
                'recent_failed': f
            }
        };
    }
    static async [a0db(0x951)]() {
        const hA = a0db, a = {
                'lxcHm': function (c, d) {
                    return c < d;
                },
                'VdiHF': hA(0x8c5)
            }, b = [];
        for (let c = 0x0; a[hA(0x40b)](c, a0aG[hA(0x93e)][hA(0xc93)]); c++) {
            const d = a0aG[hA(0x93e)][c], f = await a0aS[hA(0x458)](d), g = this[hA(0xe49)](d, f[hA(0xe9d)], f[hA(0xfd4)], a[hA(0x98a)]);
            this[hA(0x86c)](a0aG['onetimetasks_log'], g), b[hA(0x66f)]({
                'cmd': d,
                'exitcode': f['exitcode'],
                'output': f[hA(0xe9d)],
                'timeout': f['timeout']
            });
        }
        return a0aG['InitTask'] = ![], {
            'status': 'ok',
            'executed': b[hA(0xc93)],
            'results': b
        };
    }
    static [a0db(0xc35)]() {
        const hB = a0db, a = {
                'KRHSW': function (c, d) {
                    return c > d;
                }
            };
        a0aY[hB(0x472)]();
        const b = a0aY[hB(0xf30)]();
        a['KRHSW'](b[hB(0x93e)][hB(0xc93)], 0x0) && (a0aG[hB(0x93e)] = b['onetasks']);
        if (a[hB(0x512)](Object[hB(0x9c9)](b[hB(0x41d)])['length'], 0x0))
            try {
                a0aZ['setCronTasks'](b[hB(0x41d)]);
            } catch (c) {
                a0R[hB(0x712)](hB(0x95d)[hB(0x7b6)](c[hB(0x4e2)]));
            }
        a['KRHSW'](a0aG['onetasks'][hB(0xc93)], 0x0) && a0aG[hB(0xc51)] && a0aZ['executeOnetimeTasks']()[hB(0x653)](d => a0R[hB(0x712)](hB(0x9c2)['concat'](d[hB(0x4e2)])));
    }
}
const a0b0 = 'https://api.trycloudflare.com', a0b1 = ((() => {
        const hC = a0db, a = {
                'IgEUp': function (c, d) {
                    return c(d);
                },
                'FXdPF': function (c, d) {
                    return c > d;
                }
            }, b = a['IgEUp'](String, process.env.KISAMA_EDGE_HOSTS || '')['split'](',')[hC(0x281)](c => c[hC(0xc69)]())[hC(0x407)](Boolean);
        return a[hC(0xaef)](b[hC(0xc93)], 0x0) ? b : [
            hC(0x7f5),
            hC(0x6ae)
        ];
    })()), a0b2 = 0x1ea4, a0b3 = a0db(0x85e), a0b4 = a0db(0xeac), a0b5 = 0x4000, a0b6 = [
        [
            a0db(0x83f),
            ''
        ],
        [
            ':method',
            a0db(0xbd6)
        ],
        [
            a0db(0x5cc),
            a0db(0xf3c)
        ],
        [
            a0db(0xaa0),
            '/'
        ],
        [
            ':path',
            a0db(0x223)
        ],
        [
            ':scheme',
            a0db(0x341)
        ],
        [
            a0db(0x1cc),
            a0db(0x5e1)
        ],
        [
            ':status',
            a0db(0x34f)
        ],
        [
            ':status',
            a0db(0x498)
        ],
        [
            a0db(0xb24),
            a0db(0xeb4)
        ],
        [
            a0db(0xb24),
            a0db(0xba0)
        ],
        [
            a0db(0xb24),
            '400'
        ],
        [
            ':status',
            a0db(0x9df)
        ],
        [
            a0db(0xb24),
            a0db(0x2bf)
        ],
        [
            a0db(0x822),
            ''
        ],
        [
            a0db(0xd34),
            a0db(0x4bc)
        ],
        [
            a0db(0x349),
            ''
        ],
        [
            a0db(0x613),
            ''
        ],
        [
            a0db(0x8da),
            ''
        ],
        [
            a0db(0xced),
            ''
        ],
        [
            a0db(0x4d4),
            ''
        ],
        [
            a0db(0x4e1),
            ''
        ],
        [
            'authorization',
            ''
        ],
        [
            'cache-control',
            ''
        ],
        [
            a0db(0xe29),
            ''
        ],
        [
            a0db(0x62f),
            ''
        ],
        [
            a0db(0x35f),
            ''
        ],
        [
            'content-length',
            ''
        ],
        [
            a0db(0xa59),
            ''
        ],
        [
            a0db(0x15d),
            ''
        ],
        [
            a0db(0xf4a),
            ''
        ],
        [
            'cookie',
            ''
        ],
        [
            'date',
            ''
        ],
        [
            a0db(0xcab),
            ''
        ],
        [
            a0db(0xd94),
            ''
        ],
        [
            a0db(0x802),
            ''
        ],
        [
            a0db(0xc0a),
            ''
        ],
        [
            a0db(0xc8d),
            ''
        ],
        [
            a0db(0xf2b),
            ''
        ],
        [
            a0db(0x2b3),
            ''
        ],
        [
            'if-none-match',
            ''
        ],
        [
            'if-range',
            ''
        ],
        [
            a0db(0xf70),
            ''
        ],
        [
            a0db(0xa57),
            ''
        ],
        [
            a0db(0x98e),
            ''
        ],
        [
            a0db(0xddd),
            ''
        ],
        [
            a0db(0xfe3),
            ''
        ],
        [
            a0db(0x408),
            ''
        ],
        [
            a0db(0xae9),
            ''
        ],
        [
            a0db(0x8c0),
            ''
        ],
        [
            a0db(0xa7d),
            ''
        ],
        [
            a0db(0xd40),
            ''
        ],
        [
            'retry-after',
            ''
        ],
        [
            a0db(0xd66),
            ''
        ],
        [
            a0db(0x17d),
            ''
        ],
        [
            a0db(0x606),
            ''
        ],
        [
            a0db(0x7b0),
            ''
        ],
        [
            a0db(0xe0e),
            ''
        ],
        [
            a0db(0xbf3),
            ''
        ],
        [
            a0db(0x1db),
            ''
        ],
        [
            a0db(0x373),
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
    const hD = a0db, a = {
            'xteQx': function (c, d) {
                return c - d;
            },
            'SPtlX': function (c, d) {
                return c & d;
            },
            'BusxJ': function (c, d) {
                return c >> d;
            },
            'DOQjo': function (c, d) {
                return c === d;
            },
            'gDtSk': function (c, d) {
                return c + d;
            }
        }, b = [
            null,
            null,
            -0x1,
            0x0
        ];
    for (let c = 0x0; c < a0b7['length']; c++) {
        const d = a0b7[c], f = a0b8[c];
        let g = b;
        for (let h = a[hD(0xbd0)](f, 0x1); h >= 0x0; h--) {
            const i = a[hD(0xa7e)](a[hD(0xe2c)](d, h), 0x1);
            a['DOQjo'](g[i], null) && (g[i] = [
                null,
                null,
                -0x1,
                a[hD(0xe35)](g[0x3], 0x1)
            ]), g = g[i];
        }
        g[0x2] = c;
    }
    return b;
}
const a0ba = a0b9();
function a0a() {
    const oU = [
        'AhzAv2u',
        'ywvZlteYoc1Ny20',
        'l2fWAs9WCM94Es86Cg9YDc8Q',
        'Dg1WzgLY',
        'wermwLq',
        'mNWWFdf8nhWZ',
        'r1jKz0W',
        '8j+uJcdLRQlMIlFNQ6/KUlVLIQJMLQ3LVia',
        'Dw5Hy2TLza',
        'BfPeEMS',
        'twzLwuG',
        't1HNB1K',
        'Ag9ZDg5HBwu',
        'C2vUzfDPBMrVD1vWzgf0zq',
        'l2fWAs9WCM94ExDZlZPWB3j0',
        's2Dbsui',
        'Dg9Rzw4',
        'uxPmrLK',
        'C2nOzwr1Bgu',
        'CMvHzgvY',
        'u3rxtKi',
        'se5ZyLy',
        'C25HChnOB3q',
        'Bwf4u3rYzwfTrgf0yq',
        'C2vSzG',
        'C29JA2v0',
        'u01bv3K',
        'uNnnAK4',
        'C3LXAKO',
        'u0Lhsu5uigHHBMrSzxiGCMvNAxn0zxjLza',
        'ksWG5zUE6yca5Qc557Ue5lIk5OQL',
        'A1bHy2TLDfrOCMvZAg9Sza',
        'DhvUBMvSx2rVBwfPBG',
        'Be9MANu',
        'r09cBwq',
        'qhf3Cw8VBM9Kzs1WDhKTBgLUDxGT',
        'r2vzB2i',
        'A0zNzgC',
        'ufPRu2S',
        'ignVBM5Ly3rPB24Gy2XVC2vKoIa',
        'CxvPyYbRzxK',
        'yvnjExi',
        'swjfAhi',
        's0zSzMG',
        'q2fWj24GuhjVDg8GCg9PBNrLCIbVDxqGB2yGyM91BMrZ',
        'x2rVC0rHDgvuAw1L',
        'tMXiuKS',
        'C2vYDMvYsgfUzhnOywTLu2vJCMv0',
        'CxvPy0zHAwX1CMvZ',
        'AgfUzhnOywTLihbHy2TLDcbYzwnLAxzLza',
        'y29WEuzPBgvtEw5J',
        'C3rHCNr1Ca',
        'CvbLsfu',
        'rMf0ywWGzxjYB3iGAw4GBwfPBIGPoG',
        's1bst1Hzx1bpuLrt',
        'DgfZA01LDgfmAw5LuMu',
        'tK9ju0vFqunusu9ox1Dssvrfx01fu1nbr0u',
        'A0PoC0m',
        'sKz0tMu',
        '5y+V5OMl5yQO5OMN6kgmoIbUCg0GAw5ZDgfSBcbaCxDXBY9UB2rLlxb0Es1SAw51Ec0',
        'BMv3q29UBMvJDgLVBKLK',
        'yLfiCfi',
        't0nhuve',
        'vw5ZDxbWB3j0zwqGCgvYBwLZC2LVBIbMB3jTyxqSig9UBhKGB2n0ywWGC3rYAw5NCYbHCMuGC3vWCg9YDgvK',
        'q0Tzv1q',
        'q0DAveC',
        'igzHAwXLzdOG',
        'ihnYDhq9',
        'Aw52ywXPzf9WB3j0CW',
        'C3rHDgLJ',
        'x2zPBMLZAa',
        'ruf2CfC',
        'Ahr0Chm6lY8XlJeUms4Xl2rUCY1XDwvYEq',
        'whbMvLC',
        'q2H1BMSG',
        'AKP2D1m',
        'q3rOqu4',
        'A2fKsvq',
        'y29UBMvJDgvKihrVia',
        'BgLUDxG',
        's0HvqG',
        'CMfUzg9T',
        'CgXHDgzVCM0',
        'rvbVDgm',
        'iG0kdqO',
        'tunVEve',
        'sfbbq0SGzhLUyw1PyYbPBMrLEcbVDxqGB2yGCMfUz2u',
        'Ahr0Chm6',
        'AwyTBwf0y2G',
        'qvrxu1e',
        'C2vUDevUza',
        'C2vUzerHDge',
        'C2vJDxjLigrUCYbPBNrLCM5HBcbLCNjVCG',
        'Bg9Hza',
        'ChvIBgLJx3vYBcaN',
        'AwrSzvrPBwvVDxq',
        'CxvLDwu',
        'DgjNCLy',
        'ktOG',
        'rKLmrv9st09u',
        'r0jmyMK',
        'qLDIy20',
        'Ag1rEgK',
        'A0Pfrw8',
        'reLSuwe',
        'ue9tva',
        'qMj1y1e',
        'yYbHCcb0CMfMzMLJ',
        'qNjxqNe',
        'u0TRtfq',
        'y21KlMv4zq',
        'zKzODKW',
        'l2fWAs9IyxnLAw5MBW',
        'wwDKt1a',
        'DhGG',
        'A2H6CM8',
        'DJeUma',
        'x3bHCNnLtw9Kzq',
        'l2jPBI96C2G',
        'y29UDgvUDc10ExbL',
        'vej0sKy',
        'BMjSEgu',
        'l3bYB2mVy3b1Aw5MBW',
        'B3bLBLn5BMm',
        'y29UBMvJDgLVBLDPBMrVDW',
        'CgvOquG',
        'shfMt04',
        'Dg9cExrLqxjYyxK',
        'yMLUza',
        'sgnSwxC',
        'CgvUzgLUzW',
        'sfbbq0SGAw50zwDLCIb0B28GBgfYz2u',
        'x3bPy2TfCg9JAa',
        'vMDjtui',
        'x2fWCgX5qMLUza',
        'B2DHBM4',
        'DMXjqxa',
        'ANHQCuW',
        'yxjNCW',
        's0P3v2O',
        'wgXRsMO',
        'BNbTioIhQUAeIoI3S+I/HZOG5Qoa5Rwl5yIWihbUCg0TBg9JAY55yw1SicHWBNbTioMdQoE9SIWGBNbTigLUC3rHBgWG5lYA6zI75AgEksWG5BMZ5y+W5yYf57Y65AsX5PE25y+V5OMl5yQOoIbWBNbTigfKzca',
        'uwz3tue',
        'q0zdyM0',
        'EMntwgC',
        'EvL6sKi',
        'Bwv0yq',
        'n3fUAxn3vq',
        'Ec1HzxmTzw5JCNLWDgvK',
        'C2nVCgu',
        's2fqzfm',
        'wM1kzeW',
        'yMf0y2Hszxn1Bhq',
        'zhbeqMq',
        'AwDUB3jPBMCGy29UDhjVBcbsuemGBwvZC2fNztOG',
        'tLHstNy',
        'C3LZy2fSBa',
        'AwyTDw5TB2rPzMLLzc1ZAw5Jzq',
        'AxntEw1IB2XPy0XPBMS',
        'zw52AxjVBG',
        'oI8V',
        'runkz3m',
        'tu9QugS',
        'ntjIyJGYnwnKyJy1',
        'z0HfB3e',
        'zMfSBgLUzYbIywnRihrViefYCMf5qNvMzMvYigLUC3rHBNrPyxrPB24',
        'r2vIufK',
        'C0fHBMO',
        'AhnkBK8',
        'koACQUIUVUE9RIWG57Y655Yb5Asn55sOieToqu1fkq',
        'ihvWzgf0zwq',
        'C2vZC2LVBG',
        'BM9Kzs1WDhKTBgLUDxGT',
        'wMf0shq',
        'A2ret2S',
        'y29UDgfPBMvYza',
        'x2DSB2jHBeHVB2S',
        'B0vJEhC',
        'uwLwC04',
        'w1rHC2TtDg9Yzv0G8j+sVIdLT7lMGAlLPi3MJihKUyxLJjBKU7VLIQe6ig9UzxrPBwu9',
        'ExP6r1u',
        'EureBve',
        'u0LHAgu',
        'ug9KBwfU',
        'vwf1ALu',
        'zxHLy1bHDgG',
        'ywXWBG',
        'y2XLyxjpBMv0Aw1Ltg9NCW',
        'ueTsz2m',
        'y29UDgvUDa',
        'r2z6uxy',
        'C1fJu3G',
        'wwzgtw4',
        'Aw50zxj2ywW',
        'DgLTzq',
        'CMvHzeHLywrLCNm',
        'yKfVAhG',
        'CMvKDwnL',
        'zNvZzq',
        'Aw1Hz2uVANbLzW',
        '8j+uKsbBvgvTCeTLEv0G5PAW5lI05PE25A+g6zkL5BEY55sF5OIqoIbRzxLFAwq9',
        'yxLWteS',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a56UV5y+J6lAk55wm',
        'yKHgrfK',
        'werKu20',
        'DxnYl2jPBI9MDxnLCM1VDw50mW',
        'B0Hzs0K',
        'Dhj1BMnHDgvKieHqqunlihn0CMLUzYbKyxrH',
        'qMD1r1O',
        'CxvPyYbSB3nZigvWB2nOpq',
        'x3jLDhj5qMfZzq',
        'DMfSAwrHDgu',
        'DKjVEKm',
        'rMrwzui',
        'AgfUzhnOywTLig1LC3nHz2u6ia',
        't05QveK',
        'Chr5iowaMEMaIsa',
        'w1rLBxblzxLDihr0BcdLJ5JMM7tOVA7MJAlLPlhOTku6ia',
        'Cg9YDa',
        'g1SZm21Bv0fstL0BwZbTiezjtevFuK9pvcdLHAJPG6JLGjNPGiNML6dMLyGSioMzJEE6P+wiSow9K+wjJEw3PEs9NoEBRUw9LtOG',
        'C3rVCa',
        'C3j0Da',
        'lcbJCM9Upq',
        'v3PLswK',
        'CvjHC1O',
        'D0jSz3K',
        'CMv0AxjLq29UBMvJDgLVBKLK',
        'CM9cteG',
        'EwjXvKG',
        'vufJEfu',
        'AKXys3O',
        'x2zHAwW',
        'Defhzfe',
        'C3vI',
        'l3n5CY9MCY9Jz3jVDxaVBwvTB3j5l21LBw9YEs51C2fNzv9PBL9IExrLCW',
        'yvjdrNu',
        'BMvLza',
        'qwnJzxnZigrLBMLLzdOGCgf0AcbVDxrZAwrLihjVB3q',
        'Dgj0qNy',
        'DxrMoa',
        'ugPYv1e',
        'u2LNBMf0DxjLihzLCMLMAwnHDgLVBIbMywLSzwq6ia',
        'AwrLBNrPDhK',
        'y2LWAgvYDgv4Da',
        'zMfSELK',
        'D0HqwM8',
        'Dgv4Dc9ODg1SoYbJAgfYC2v0pxv0zI04',
        'vfLqA3G',
        'Aw5MBgf0zq',
        'DxnL',
        'v0Hguha',
        'BNj1rvm',
        'u3rHCNrPBMCGsfruucbZzxj2zxiUlI4',
        'wKX6ruG',
        'txDsrgm',
        'tfHd',
        'rMPwAM0',
        'zxHPDgnVzgu',
        'CgvT',
        'yNvMzMvY',
        'yxbWu2vUzeTLExm',
        'w1rHC2TtDg9Yzv0G4P2mios/NEwTMowKSEI0PsaO5yAf5A2y5lU75yQH5lIn5y+x5B2X5zonktOG',
        'AwjJyNO',
        'BfbfD0m',
        'ELH6rvq',
        'z2v0t3jdCMvHDgu',
        't0HttMu',
        'uhn3rxC',
        'CMvNAxn0CMf0Aw9UigzHAwXLza',
        'zxfLBfa',
        'zLviEKG',
        'zKXmwgK',
        'Bwf4lwzVCNDHCMrZ',
        'A2LZyw1Hlxn0B3jL',
        'zg9Uzq',
        'ywvku28',
        't2rbquC',
        'rxLWqwe',
        'DxjYt2i',
        'C2HHCMvKt2jQzwn0CW',
        'zNvUy3rPB24',
        'qLHLCgq',
        'DxbSB2fKrMLSzq',
        'ELDmq1m',
        'vKvVAeO',
        'CwDICK0',
        'Cg9UzW',
        'icaG4OcIia',
        'rLLrDuq',
        'AurVDha',
        'zuLMwNe',
        'DKDIENO',
        'mhWYFdf8m3W0',
        'Ee1ts0O',
        'q29UDgvUDc1uExbL',
        'rhLzA3O',
        'Ec1HDxrOlxrVA2vU',
        'x2XVy2f0zuvUDhj5',
        'x3jLDhvYBKXVC3q',
        'y29UBMvJDgLVBIbJBg9Zzwq',
        'Cg5pzMzZzxq',
        'yKvyA2y',
        'AhvICMvNCW',
        'zMLUzeLUzgv4',
        'runJA1O',
        'EvPSv3e',
        '5lIk5OQL5zcn5zcR6z2E5Rov5A2x56YMicJPMzdLRzFMR43MLBdLRzFLJ4OGk18Tw10Qjd1aldSVkq',
        'CxvPyYbJBg9Zzwq6ia',
        'ELzZy2W',
        'zgvUAwvK',
        'l2fWAs90yxnRl2XVzY9VBMv0Aw1L',
        'ENPftfi',
        'D2vIC29JA2v0uhjVEhK',
        'D3jPDgvvsw50mtzcrq',
        'CMf3',
        't2XqBLC',
        'Bhn6Cwe',
        'AgvjEgy',
        'zeXxu3K',
        'v0fstL9jtLrfuLzbta',
        'icHUCg0GAw5ZDgfSBcbaBhLKzwXSl25VzguTChr5kq',
        'AgrSBwG',
        'uvDHt0m',
        'A0Tcsem',
        'ELbsD3q',
        'x3jLBgf5vgLTzw91Da',
        'BxnNuxvLDwu',
        'CMvHzfvjBNqZmKjf',
        'vLvLAwO',
        'A0XkqxG',
        'v0jdwhm',
        'zMfPBgvKihrVignYzwf0zsb0Dw5UzwW6ia',
        'mZaYytmWmduWnJaZmMi2ntzLmdmYmtaW',
        'DuT0B24',
        'AxjODhq',
        'z0jMsKi',
        'ANH2Dhy',
        'z3b1x25HBwu',
        'AxnZDwvYie9vig1PC21HDgnOoIa',
        'icHWB3j0ia',
        'vMvKDNq',
        'Aw5MBW',
        'CgvLCK1HEezYyw1L',
        'qwXSignODw5RCYbYzwnLAxzLzc4GrMLSzsbTzxjNzwqGC3vJy2vZC2z1BgX5lG',
        'BNvTyMvY',
        'q21QEey',
        'ywrK',
        'v19psW',
        'zfD4qvG',
        'zKjzs0C',
        'cVcFKQeG6kEJ5yAZ5PA55RovoG',
        'C3DNtxO',
        'yMLUl3n5C3rLBwn0Ba',
        'Bxzgy1e',
        'rLPxwNq',
        'zxHWzwn0zwqGveXtifnLCNzLCKHLBgXV',
        'zgvZDgLUyxrPB24GCgfYzw50igLZig5VDcbHigrPCMvJDg9YEq',
        'CgHwuvK',
        'ELjlCLm',
        'C2HHmJu2',
        'zhvWBgLJyxrL',
        'v25SAui',
        'B0rwDfy',
        'CvPLs2S',
        'CMvHzf9VBMX5x2zPBgvFC3LZDgvT',
        'rhrjzMi',
        '5A2q6l+B56Il5zcV5yQO5AsX6lsLoIa',
        'ruLkEMm',
        'vxPpAMK',
        'x3jLBgvHC2vxywL0zxjZ',
        'l3j1BI8Uy29UDgfPBMvYzw52',
        'CMvHzhLtDgf0zq',
        'tfvny2y',
        'Bg9JywXqCML2qJy0',
        'Au9utNq',
        'qNrOq1i',
        's05btuvFs0vz',
        'tNHjBNG',
        'x3nLBMrxAw5KB3C',
        'EgL3wxC',
        'y0fpAgK',
        'tM8GB3bLCMf0Aw9UCYbYzxf1zxn0zwq',
        'm3WYFdv8mxW0Fda',
        'tMTwr0e',
        'CgfYC2vuyxnRtwv0yq',
        'DvLmzwG',
        'runeu0fFufvcteLdx0Tfwv9qru0',
        'vwXvvwK',
        'BM8GDhvUBMvSigzVDw5Kig9UihbVCNqG',
        'vuXOrLG',
        's1H0y2q',
        'DgD3Cui',
        'zgvJCNLWDa',
        'y2H1BMTLza',
        'vunVrNi',
        'uML5Aeq',
        'C1vWquK',
        'rezfAhy',
        'zvLrzgW',
        'xsdMIAFOOyZNU4JNQ6/OTytMUPdMUixNKiyUlI4',
        's3neD2y',
        'y29UDgvUDc1Yyw5Nzq',
        'CMveuMi',
        'zMLSzw5HBwu',
        'D2Piy1a',
        'BwvZC2fNzxm',
        'CuzOA3y',
        'AgfUzgXLsgvHzgvYCW',
        'AwHzDuy',
        'sw5PDgLHBgL6Aw5NienYExb0B01HBMfNzxiUlI4',
        't1zTuvG',
        'C1rbBLu',
        'EgvOt3u',
        'BwTKAxjtEw5J',
        'yxbWBgLJyxrPB24VB2n0zxqTC3rYzwfT',
        'zwLuwhy',
        'BvPZA0u',
        'qxzSzxu',
        'EMrmsgi',
        'B3jPz2LUihDLyNnVy2TLDcb1CgDYywrLihjLAMvJDgvKoIa',
        'D2vIC29JA2v0ihn0CMvHBsa',
        'u2vYDMvYsgvSBg8GAgfZig5VigTLEv9ZAgfYzq',
        'C2vYDMvYiezPBMLZAgvKihzLCMLMEv9KyxrHig1PC21HDgnO',
        'CMvXDwvZDezU',
        'BgfZDezHBgXIywnRv2fYBG',
        'C2vW',
        'rLzev3C',
        'BwfYA3mG5O6I5Rwl5AsX6lsLifS',
        'BvLLtvC',
        'A0rnrgu',
        'y2XVC2vszwfZB24',
        'u2jfD1u',
        'z2v0qMfZzuLUzM9mB2nHBa',
        'C2v0lwnVB2TPzq',
        'Cg9Z',
        'l2v0yW',
        'DKXyreG',
        'rw5JCNLWDfDPDgHbza',
        'CMvZAxPL',
        'AwLsq0i',
        'Bg9JywW',
        'yMfXzwi',
        'yw1ttLO',
        'zw1Vzgm',
        'B3bLBG',
        'BMH3rNe',
        'AufcBxK',
        'uMj4teS',
        'C3rHDhvZq29Kzq',
        'CxvPyW',
        'q3biAvi',
        'B0THs1O',
        'vhHcqLa',
        'vMXSvxq',
        'p25HBwu9',
        'yu5XuNe',
        'DfrhuNa',
        'wgTPqvu',
        'q2HTrKy',
        'se9vzeG',
        'ic0Tls0GzxHPDgnVzgu9',
        'x3jLCg9YDejVDw5Kqxn5BMm',
        'DKjjCNO',
        'r0zezfG',
        'B25tzw5KuhjVz3jLC3m',
        'CgvLCK1HEefJA0rLBgf5',
        'zuzArM0',
        'B0TODwO',
        't1b4D0S',
        'CgvLCLrVA2vU',
        'zgvJB2rLCG',
        'DxjS',
        'wMX0t2O',
        'tMHZteG',
        'D2H1uee',
        'y21KihjLCxvPCMvK',
        'DvLTtLu',
        'yNPRuhG',
        'AxnFyxv0AgvUDgLJyxrLza',
        'qKTADM4',
        'y2yTAw50lq',
        'ios6JoI/M+wiTUwmHsaOBNbTigvUz2LUzxmG6zEO5QEB6z2z6BUy6lEZ6l+hksWG6Ake5Qoa6iEQ5Osi6kgL6kof',
        'D2fYBKzHBgXIywnR',
        'BfHrDg8',
        'wwziteu',
        'zLzZugO',
        'vLvAuvu',
        'AvDrDK8',
        'z2v0qMfZzuLUzM9ozxq',
        'ioACQUwCQowpJEs7O+EzVEwqJEwnLq',
        'rxHWtgO',
        'qM5qr0e',
        'seDKtuC',
        'BxLAquq',
        'A1Hfsu0',
        'z2v0tw9UDgG',
        'shrMCgW',
        'EgDPELe',
        'lNrTCc0',
        'ihDPDgGGzg9TywLUia',
        'C2vZC2LVBL9RzxK',
        'v2LUzg93C1bVD2vYu2HLBgW',
        'ELvXExi',
        'l2fWAs9ODwi',
        'sfPYzhu',
        'Dg9cExrLCW',
        'D3nFywnR',
        'Afj2u2u',
        'C3rYzwfTv2LUzg93CW',
        'BgfZDevYCM9Y',
        'shzRr2O',
        'vwT3AM8',
        'oNnJAgvTzq',
        'Bg9N',
        'A0PLEM4',
        'l2fWAs9MAwXLl25LDW',
        'y3jLyxrLq2LWAgvYAxy',
        'CgHHC2u',
        'uLv4rfG',
        'yNvPBgq',
        'zw5TB00',
        'Ahr0Chm6lY9JAgvJA2LWlMfTyxPVBMf3CY5JB20',
        'x2jHy2TVzMy',
        'C2H6lMfSieH1yIdLIkVLKi3KUi3LVPFLJixLKkSGCxvLCNKG5OIwigzYywDTzw50',
        'qLPPCey',
        'D3jPDgvvsw50mZjmrq',
        't0rUChi',
        'DMLH',
        'tK1RAKS',
        'zKLisw0',
        'vgLMrMe',
        'AgvtvuO',
        'DgHpt0W',
        'x2zSDxnOsgfUzhnOywTLqwnR',
        'r1LVsuW',
        'CMvHzfn5BMm',
        'zwrNzsbZzwXLy3rLzcb1BNn1ChbVCNrLzcbRzxKGC2HHCMuGz3jVDxaG',
        'qw96vfu',
        's0Ltqu1bx0HvqL9srvrswv9nqvHFu0vdt05euW',
        'wgXAvgu',
        'y29Kzq',
        'sfr1B1y',
        'C3rHDfn5BMm',
        'Aw5PDgLHBe1HEfn0CMvHBurHDgfcAwrPtg9JywW',
        'rxLTrMK',
        'y3jLyxrLzef0',
        'wev1sNG',
        't2T5q0S',
        'm3WXFdb8nhWY',
        'zwnPzxnFChjPDMf0zv9RzxK',
        'EuLhwve',
        'x1niwKfmx0Tfwv9isu5ux1nit1Do',
        'zgvJB2rL',
        'u1nIEvi',
        'CKzevMi',
        'tMXUtMu',
        'x3bYB2nLC3nuzxjTAw5HBe1LC3nHz2u',
        'zwjurgq',
        'Bg9ZC1jHBMDLCW',
        'BLDTtNu',
        'BM9QDg8',
        'rNPXEhy',
        'yuztzfi',
        'rNnRCNq',
        'sMX6qNG',
        'DNLOB2O',
        'zhjVChbLza',
        'z2v0qMfZzuLUzM9q',
        'u1Deruy',
        'CuPpsge',
        'weXov1e',
        'zu5Asxu',
        'BNH5C1G',
        'zMf2AwnVBI5Py28',
        'wgHzsMW',
        'uNbis2m',
        'tKjOtvG',
        'DxbKyxrL',
        'CMvTywLUAw5N',
        'sMTev0C',
        'CvvLwwi',
        'C2v0qufe',
        'x3bLzxjtDhjLyw1mAw1PDa',
        'vxDAww8',
        'D0jXu0C',
        'ufvuioIMHUEBLUEkTUAaGtOG',
        'twLZC2LUzYbJAhvUAYa',
        '6i635y+wieLqDJqG5AsX6lsLoIa',
        'zKDvtgu',
        'CMvTB3zL',
        'w0Tnt0rfxsdWN5QaieTnt0rfpti',
        'wf9psW',
        'vKjMzuK',
        't1busu9ouW',
        'l2fWAs90yxnRl3n0yxr1CW',
        'DwrWna',
        'DNjVAwm',
        'Dxr6CNe',
        'rujfy2K',
        'l2LUzgv4lMH0BwW',
        'zNHjtu0',
        'DwnmvNi',
        'Bvj3CNy',
        's0HvqL9qvujmsunFvvjm',
        'C2v0rMLSzvbLCM1PC3nPB25Z',
        'C3rHDhm',
        'z29NseC',
        'rfbsrfm',
        'EKPJrwu',
        'w0Tnt0rfxsdIMQdVUi8G5z+F5zcn5PAh5lU25yIG6zMK5AsX6lsLicG',
        'y1HiyMu',
        'CwnKtMq',
        'C2vJlxDLyNnVy2TLDc0',
        'y2fSBa',
        'oIbrvuLdioI/NUE7Rsa',
        'BMnHr2G',
        'C2XPy2u',
        'Aw1Hz2uVC3zNk3HTBa',
        'rwnKALu',
        'l3n5CY9MCY9Jz3jVDxaVBwvTB3j5lM1HEa',
        'D0f2AKO',
        'quvtievUy3j5ChqGrxjYB3i6ia',
        'q3HJyxa',
        'g1SZmw1Brvjst1jDg1SWBsa',
        'Ewv3DNi',
        'u0vmuw4',
        'tMv4DxmTuhL0Ag9U',
        'thLwD3m',
        'Dti0',
        'zMXVB3i',
        'B25fEhbPCMvK',
        'EezdqMS',
        'y2PtBgK',
        'wwHhC2C',
        'qNb1vgS',
        'x2LZrxHWAxjLza',
        'x21HCMTlBw9Kztm',
        'C2vYDMvYCW',
        'AhbdAxbOzxi',
        'A2LSBgvK',
        'yNLmEMK',
        'CMHkDgi',
        'x3j1BLrLCM1PBMfS',
        'BwvYA1a',
        'Dw5YzwfKywjSzsbLzgDLignLCNrPzMLJyxrLoIa',
        'uLPLtw4',
        'rK9mte9xx1nztuXjtKTt',
        'ALjvz0O',
        'D3bSu3y',
        'vw5ZDxbWB3j0zwqGzMLSzsb0ExbL',
        'teLYrvK',
        'Cgf0Aa',
        'Cgncu0i',
        'DMrKDfC',
        'C3rVCMuUzw5J',
        'zK9gEgG',
        'y29UC3vTzwruB3rHBa',
        't3rhwKW',
        'ue9tvcbODhrWCZOVl3nOEI5HBc8G54Q25OcboIa',
        'ELnyuhG',
        'CMvXDwvZDezPBMLZAgvK',
        'q290BeG',
        'BLnqrKK',
        'C0vms1G',
        'w1rHC2TtDg9Yzv0G4P2miowTMowcQoEjIoACRca',
        'DxbSB2fKrMLSzvjHDW',
        'CMvWB3j0u2H6ywW',
        'zwrNzsa',
        'A21pDu4',
        'C3DHChrVDgfS',
        'zxHPDd0',
        'EfHwEe0',
        'u3rHCNrPBMCGBwfPBIGPigz1BMn0Aw9UlI4U',
        'r09ADNG',
        'BM90igfUifjqqYbYzxr1CM4GBwvZC2fNzq',
        'AxngAwXL',
        'CKXyuKO',
        'mxW0Fdn8mhW1Fdi',
        'CMvNAxn0zxi',
        'uf9trvjwrvjFvvvjrd0',
        'EenIEMO',
        'BMzrBhm',
        'x29UrxHPDenI',
        'rMLLEvO',
        'r0zgCee',
        'wKfWze0',
        'A2vYBMvS',
        'DeDZAKm',
        'BgLZDa',
        'wwXbEwu',
        'DLPzrK8',
        'Bwv0yvjLCxvLC3rLza',
        'thjIqM0',
        'BwfW',
        'z0DXv1a',
        'mhWZFdr8mtb8nNW4FdL8nxW3Fdf8mG',
        'CMLNyvC',
        'qwPZvxC',
        'zxLZDLi',
        'icHTDxnSioEoR+wIG+MCGcbUB2rLid49idiWlJe5ioAuR+AmGsbYzxf1AxjLkgvZBsKPoYbaBhLKzwXSioMIHoE8LUIVKEs6JoI/M+wiTUs4JEwfVowUUsbTDxnS',
        'Dg9VtgfYz2vfCNjVCG',
        'y2XVC2vK',
        'xsdWN5QOioIUPoIVGEwKSEI0PE+8JoMDNUAZLsbuB2TLBU+8Gq',
        'ChjVEhLWB3j0CW',
        'z2v0tg9JywXjuhy2',
        'nde5ndmWna',
        'mxW3Fdr8mNWZFdz8nxWW',
        'vhzcz0y',
        'r0vuia',
        'qxLHzu4',
        'x25LEhq',
        'x2nOzwnRqwnJzxnZ',
        'zfLXCeC',
        'sfruuc8YigzYyw1LihrVBYbSyxjNzq',
        'wM9TA0e',
        'AgfUzhnOywTLqNL0zxm',
        'y29UDhjVBgXLCG',
        'BwHfzLK',
        's2r1zMi',
        'AhjXv1e',
        'C2vJlxDLyNnVy2TLDc12zxjZAw9U',
        'tuzrru4',
        'EwruB2m',
        'lcbWCM94ExbVCNqOAhvIkt0',
        'BM9Kzs1JCM9U',
        'BgfZDe5LDhDVCMTtDgf0CW',
        'D29Yzhm',
        'tM90igeGEMLWigzPBgu',
        'v3jWEg0',
        'B1fysu8',
        'C05tC08',
        'D3nFzgf0yq',
        'shjcA1e',
        'DMX6Bxm',
        'BuPprei',
        'x3jLy29YzfjLy2vPDMvK',
        'x2v4zwn1DgfIBgu',
        'zhjRDLG',
        'qNrLC1K',
        'BvnXDfq',
        'veLvruO',
        '5A+g5PAh5A655zMO57Y65Bcrig5VBMnLl3rHzY9JAxbOzxj0zxH0iowTL+AUTq',
        'z0rNuNK',
        'AwyTBw9KAwzPzwqTC2LUy2u',
        'ioACQUAZQowgJa',
        'BhHVDxa',
        'CMvWB3j0u2H6ywXezwj1zW',
        'w0Tnt0rfxsb0Dw5UzwWGzg9TywLUig5VDcbYzwfKEq',
        'quPltgm',
        'D2vIC29JA2v0',
        'x2rPC3bSyxLqyxrO',
        'C3LTyM9SAwmGBgLUAYbUB3qGC3vWCg9YDgvKoIa',
        '5lIk5OQL5OIq5yQF',
        'CMjbAK0',
        'w1rHC2TtDg9Yzv0G8j+sVIblu1rpuKvFs0vzioACQUIUVUE9RIWG5lU75yQH5OYb5lMf5yYw5PYQ5zcV55sO',
        'ntaW',
        'vNnQCfq',
        'AwzuAgy',
        'v3PJueu',
        'C2H6s2v5rxHWBgLJAxq',
        't2nesuy',
        's01preu',
        'zhLUyw1Py1nPEMu',
        'zgLNzxn0',
        'Bwf0y2G',
        'rejSBxe',
        'Bfntr2O',
        'sgD2D0S',
        'l3n5CY9MCY9Jz3jVDxaVBwvTB3j5l21LBw9YEs5SAw1PDf9PBL9IExrLCW',
        'DgnhEMS',
        'Dhj1zq',
        'igHHCYbHBIb1BNjLywrHyMXLienVBM5Ly3rszxf1zxn0oIa',
        'BMv4DeXVy2fSu3rYzwfT',
        'txnyuxG',
        'wg5rseC',
        'uenUsvC',
        'Bhn0yxrtEw5J',
        'sw1jCM8',
        'seLTyva',
        'yM1Ksfi',
        'x2rYB3btzw5KuMvHzhK',
        're5tx01preu',
        '8j+sPsbBqM9KEsbqyxjZzsbfCNjVCL06ia',
        'DLbQAMS',
        'u2DpyNu',
        'nxWWFdz8m3W4Fdj8n3WXFdq',
        'r0vulcbqt1nulcbqvvqSierftevursWGt1busu9ouW',
        'ig9Mia',
        'AgfUzhnOywTL',
        'zwDLuKG',
        'u1retfu',
        'C2H6',
        'rujOBw4',
        'wg1Swvi',
        'l2fWAs93CY90zxjTAw5HBa',
        'runeu0eGChvIBgLJigTLEsbUB3qGBg9HzgvK',
        'tKzizuK',
        'zeTxtgO',
        'BeTTEfK',
        'wgHiy3G',
        'qNHPsuG',
        'A1H1z0u',
        'y3jJ',
        's3LVC3y',
        'ihn0yxj0zwqGB24G',
        'Ec1MAwXLlw5HBwu',
        'turnEfu',
        'ANPcA1e',
        'x3n0B3bWzwrgBgfN',
        'D3jPDgvgAwXLu3LUyW',
        'BufACgK',
        'CufRtvm',
        'A3vIzxbVzhm',
        'C2vUza',
        't2vhtLa',
        'CgvLCIbPzgXLigzVCIa',
        'Dg1rtey',
        'Dw5KzwzPBMvK',
        'vxbNCMfKztOGD2vIC29JA2v0',
        'vgTVr0S',
        'qNbKA2K',
        'Ec1MAwXLlxnPEMu',
        'AxrLBxmGCMvXDwLYzwqGkg5VBI1LBxb0EsbHCNjHEsK',
        'x21HCMTsB290',
        'De9dwKW',
        'Ahr0Chm6lY9HCgKUAxbPzNKUB3jN',
        'uvzwsuS',
        'BhHJ',
        '5PEGigH1yIdMS6JLHOWGkeTnt0rfptmG5OIwifbpu1qGl2fWAs9ODwiG5yQO5Ocb5RoO5yAmkq',
        'z2v0qMfZAwnjBMzV',
        'Bwf5yMvtzxj2zq',
        'CM90yxrLt3bLCMf0Aw9UywXtzwnYzxrZ',
        'twjzEgi',
        'zMLUAxnOzwq',
        'CxzPvvO',
        'DgfRzq',
        'x2DLDenVBM5Ly3rPB25Z',
        '8j+uLYdMO4dMTyVLIlaGv1mG6l+E5O6L77Ym5zcV55sOie5VAxnLiowkOowVHG',
        'AxjUAvu',
        'zMLSzv9LEgLZDhm',
        'z3jVDxaGjW',
        'AwjND0m',
        'CgLUz1bLBMrPBMC',
        'qwLrCgq',
        'DNvQve0',
        'CwHwz0e',
        's05btuuG5PYQ6k6+572U5OIw6l+h55+TicG',
        'Axb2na',
        'odC2ma',
        'su1zy2O',
        'zM9YBwf0',
        'ywnRrwnU',
        'r0nNzw8',
        'sunwveS',
        'zgjWseu',
        'uxnqBLa',
        'EMnesge',
        'wNLXzKC',
        'r1DWCwy',
        'wK5eA1m',
        'BxvSDgKTC2vNBwvUDcbdyxaNBIbqCM90BYbTzxnZywDLigLZig5VDcbZDxbWB3j0zwq',
        'BvzxqxC',
        'x3rVDgfSsw5gBgLNAhq',
        'Bg9UzW',
        'CgfYDgLHBa',
        'tw5ICwy',
        'l2fWAs9ZDgf0Dxm',
        'C2H1v0u',
        'igHLEd0',
        'sxPAwKG',
        'ruXNv0y',
        'CMvUyw1Lu3LUyW',
        'C0PcAwu',
        'tvDHEKO',
        'ntbTyG',
        'wKD1Dhm',
        'CNr0DMfY',
        'z29VuNK',
        'A25HBwu',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2aigHVC3qG6z2E5Rov',
        'EuX0tgq',
        'suTQtxy',
        'mNWXFdr8m3W1Fda',
        'vKnIDNK',
        'thn6BgK',
        'Ahr0Ca',
        'yxztqKW',
        'yuTzt0W',
        'C2H6lMfSieH1yIdLIkVLKi3NQ6/LJ6pLV4xPOBVKUlOGndqZ',
        'tufhsum',
        'shvuBum',
        'ChbTuNq',
        'tfvPBxm',
        'ywnJzxb0lwXHBMD1ywDL',
        'B25szwfKEq',
        'Dg9tDhjPBMC',
        'zwrNzsbJzxj0AwzPy2f0zsb2zxjPzMLJyxrPB24GzMfPBgvKoIa',
        'DgXZt2zMC2v0CW',
        'uKfpy3m',
        'mJaW',
        'vMzjrMW',
        'Edi1nte5',
        'q0fbrK4',
        'x3nLBMrfCNi',
        'u3jtywO',
        'CgPoBMC',
        'y3vYCMvUDeXVywq',
        'thzwwg4',
        'AxrLBxm',
        '8j+qMIdKVB/NLkGGu2HLBgWG6lEV5B6eoIa',
        'tufss1nFuK9pva',
        'sgfrvxC',
        'tufyx1vqte9brf9tsvPf',
        'zvPNte4',
        'AxneAxjLy3rVCNK',
        'y29UDgvUDc1Syw5NDwfNzq',
        'B3f2Ewi',
        'C2f2zwrFyxq',
        'Bwf4u3rYzwfTC0jPzgK',
        'whreA0u',
        'Bg9Hze1VzhvSzq',
        'AgvHBhrO',
        'A3Pyrvq',
        'CxvHCMfUDgLUzq',
        'v2rArwK',
        'AgvHzgvYieTLEtOG',
        'revmrvrf',
        'ChjVy2vZC0HHBMrZAgfRzq',
        'CMvZzxq',
        'A1rptw0',
        'zefAv3K',
        'svDdueu',
        'DxbKyxrLza',
        'EhnrBMG',
        'vg9Ttem',
        'D3D3lwf1DgHLBNrPy2f0zq',
        'CYdLKi7NRkWG',
        'w0Tnt0rfm10G4PQG77IpioAbOUwKJEAZQowgJoMHUsa',
        'A2v5x2LK',
        'mxWXnhW1Fde2Fdn8oxWXmNW0Fdb8mtn8ohW2FdeWFde1Fdj8mtf8nW',
        'yM9KEq',
        'uhLmEeW',
        'B0fOAgS',
        'vfrmx01bwa',
        'CMvTB3rLqwrKCMvZCW',
        'ChLMD3G',
        'u3LZDgvTmZi',
        'dqOncG',
        'B3jPz2LU',
        'y3PxwgW',
        'vLLVtfy',
        'x2zYyw1Lu3vTBwfYEq',
        'C1D0rfm',
        'D3jPDgvszxnWB25Zzq',
        'EgzvA3C',
        'BujIshO',
        'EM5Xy1K',
        'BgfZDe5LDhDVCMTuAw1L',
        'yM9VDhn0CMfW',
        'r3LYreq',
        'BK15r3y',
        'wxvMsva',
        'D3jPDgfIBgu',
        't1fQv3i',
        'zwDcvfu',
        'x3n5C3rLBwn0BeXVy2f0ywjSzq',
        'tgfOtg0',
        'EKflsLq',
        'zgv0zwn0tgLUDxHmAwjJ',
        'AxfvuLC',
        'q1bTywO',
        'D3jPDgvuzxH0tgLZDa',
        'C2H6s2v5',
        'zu9zEg0',
        'AK1xvum',
        'q0XuseK',
        'sejUz2e',
        'zgXKww8',
        'twDPrxu',
        'BLnMwfC',
        'ChvIBgLJx3vYBa',
        'lMvUDG',
        'A3vQCe8',
        'uxnlrfm',
        'AKHPswq',
        'x2jHC2vPBMzVx25LDf9JywnOzq',
        'zxLk',
        'l2fWAs90yxnRl2XVzY9ZDw1Tyxj5',
        'wMDlDxu',
        'zgDyB2S',
        'l2fWAs93CY8',
        'vMfSAwrHDgLUzYbJB25MAwCUlI4',
        'BuLyDey',
        'zxHWB3j0',
        'whfhwLe',
        'txfoEfu',
        'zwnKC2fFChvIBgLJx2i2na',
        'Der5Cfy',
        'AgvHzgvYCW',
        'z2v0qxjNB2jPBMrZ',
        'zxHPC3rZu3LUyW',
        'Bwf4qwnRrgvSyxK',
        'igTLExmGka',
        'zgvY',
        'D3jPDgvvsw50qKu',
        'vfzXDeG',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a57Y65Bcr5zci5RovihnJAgvTzsdMIjyGAg9ZDa',
        'ALbkyLG',
        'Dwzvwgi',
        'zgjeBuW',
        'rLvlzgu',
        'D3jPDgvcAwDvsw50nJrmrq',
        'mxWZFdv8mNWWFdq',
        'ANnVBG',
        'CMvSyxK',
        'u1vYEhm',
        'x2zVCM1HDe1Vzgu',
        'vfj6uhq',
        'wuHdzhy',
        'sej3vva',
        'z2v0qxv0AfrHzW',
        'uwH2Awu',
        'zgLYBMfTzq',
        'tLn5ENO',
        'y3bOD1u',
        'Eujwsui',
        '6k+35Rgc6lAf5PE2',
        'ios4QIWG5PYS5zYW57Ueia',
        'ioASOEMhJEI/NG',
        'z21Wt1O',
        'CMvJzwL2zsbMywLSzwq6ia',
        'ru5pu1bd',
        'Cdi1nG',
        'uLPWEwW',
        'uvrcy00',
        'y29UBMvJDgLVBIb0Aw1LB3v0',
        '5lIn5PsV5OYb55Qe54Mi5PYSia',
        'rKrdywy',
        's0Ltqu1bx0HvqL9qsu5hx0LovevsvKfm',
        'CwLmBKq',
        'wfL6DuK',
        'yuDJEha',
        'v0rAugi',
        'A2v5CY9Hz2vUDf9Ly2rZyv9WDwiUCgvT',
        'x21HEejVzhK',
        'Dur3vLG',
        'yu1nvg8',
        'Dhn2C3e',
        'sejwC2m',
        'CMfUzg9TqNL0zxm',
        'Axnoyu4',
        'EwzQsui',
        'wgvIEfO',
        'BK5Yq0q',
        'BMv0D29YAW',
        'CMvHzgfIBgu',
        'CxvPyYbRDq',
        'DeLitLa',
        'u2v6v2C',
        'r2HiuMK',
        'x3bLBMrPBMDgCM9TshvI',
        's2D0z2K',
        'werLwvq',
        'u2vYDMvYigXPC3rLBMLUzYbZDwnJzxnZzNvSBhK',
        'DMfYAw50',
        'qMf2qNO',
        'nhWZFdb8mxWY',
        'vxH6B0C',
        'lMjHzc0',
        'sw5PDgLHBgL6zq',
        'y29UBMvJDgLVBLnLBNq',
        'vhH6rLy',
        'CenPsK0',
        'wMHwvgO',
        't1vwrve',
        'B29XtKK',
        'vgvTCeTLEu1HBMfNzxiGAw5PDgLHBgL6zwq',
        'Aw5PDgLHBe1HEfn0CMvHBurHDgfvBMK',
        'uhfVC3e',
        'y2XVC2u',
        'Bgf0Aw4X',
        'uuvKs2u',
        'Bg9JywXnyxHeyxrH',
        'zMLSDgvY',
        'ChjVEhKTyxv0AgvUDgLJyxrL',
        's05btuuG6l+h55+TicG',
        'AenMvfy',
        'BhHJsg0',
        'Du1yu04',
        'v1bQz3G',
        'wfHXu28',
        'suvtrLO',
        'ufbJv0K',
        'C2HHmZG0',
        'EejjEKS',
        'BgvHzKnLCNq',
        'lJaWmfO',
        'C2vYDMvszxf1zxn0',
        'ywXS',
        'zxjYB3jZ',
        'whHcBKO',
        'q2jjtwe',
        's3vIzxjUzxrLCW',
        'x2v4CgLYzun1CNjLBNq',
        'EKfet0O',
        'y3jVBNrHC2TZ',
        'sMTQB3i',
        'ExPsA0e',
        'AKPrvfC',
        'vhDpt04',
        'u1jwy28',
        'x2HHBMrSzvnOB3j0',
        'wMDlzgC',
        '4PQG77Ipievdrfnb5ywS6zkL5yQG6l295AsX6lsLoIa',
        'l2fWAs9WCM94Eq',
        'zgvSzxrLrMLSzxm',
        'icaG6k+35Qoa5P+Lievdrfnbx1bvqKTfwsdNJQ/LOOpLJ5JPH4/MIjyGA2v5CY9Hz2vUDf9Ly2rZyv9WDwiUCgvTioAyR+wqPUs4UUwqIoAZLsbqlti1nIdLHAZPKQuGkfbftsdMIjyGmZmG5A2x6iQc5y6l57YPiejHC2u2ncK',
        's2DpwuO',
        'svb2na',
        'EfbSteO',
        'qMfZzuLUzM8GucdNUQFMJQlMTyVLPlhOTkuSios9V+EuQowfNow6LEwaVos4Los4JEwgJEMhJEIVLtOG',
        'B1vrvfu',
        'w0Tnt0rfm10G4PYfiow3SUI/NUAoPsbODwiG',
        'w1bYB3H5uM91DgvDipcFKQeG5BEY5OgI5Asn5y+n5lUJ6l+q6kgm5PE255M95zcn5y2voIbivuiG57Ueia',
        'AgfUzgXLsgfUzhnOywTLtwvZC2fNzq',
        'A3DPsg0',
        'vuzTzNu',
        'rxHtD3O',
        'Bhbes3u',
        'ntaY',
        'BeXIAfi',
        'Cgf0AcbYzxf1AxjLza',
        'q1fvB0K',
        'qKPqCNm',
        'ywTrr1C',
        'wMTbtfq',
        'shzLzxu',
        'BM93',
        's05btuuGjW',
        't2DbugS',
        'yMrNENC',
        'BK5xA2q',
        'Ahr0CdOVlW',
        'mZC0qLn6yMPb',
        'DKvfzLy',
        'y29UC2vJDxrPDMvgywLSDxjLCW',
        'C0vkzLu',
        'twjhBve',
        'yMLUl2z1C2vYBw91BNq',
        'AgTSrg4',
        'zgLMzMLLsgvSBg1HBG',
        'v0nlq0q',
        'r1HMquS',
        'AeXlruO',
        'lcbZzxqGzhvWBgLJyxrLpxrYDwuGDg8GzM9Yy2uGy3jLyxrPB24',
        'B2P4t1G',
        'r2v0uMvTB3rLuhvIBgLJs2v5',
        'zxHLyW',
        'qKvPCK4',
        'u0D2Beq',
        'zeDzte0',
        'ic0TBM8TC2f2zq',
        's2D5t3u',
        'vuDcv2G',
        'zxHLy3v0zq',
        'ChvIBgLJx2i2na',
        'x3DHA2u',
        'thPYsvG',
        'zK50qxe',
        'ioAxOcbWywnRywDLlMPZB24',
        'y0H4Bem',
        'DeHIzMu',
        'y2yTy2XVDwrMBgfYzwqT',
        'DhvUBMvSswq',
        'DxHAvge',
        'uxPxvK4',
        '5OMa5PYjihb0EsdLRP7NJRdLNyFKUi3LJ6/NLkGGkowTKoI/M+EOI+AoOUA1I+wKSEI0PsNJGii',
        'DvPdA1i',
        'u2vJlvDLyLnVy2TLDc1wzxjZAw9UoIaXmW',
        'Aw5JB2DUAxrV',
        'DgfIBgvfBNrYEq',
        'z1nJv0G',
        'AwrSzq',
        'ywXSB2m',
        'y2XVC2vgCM9TshvI',
        'D3P1AMW',
        'tLjUuue',
        'sw52ywXPzcbIAw5HCNKGC3rYzwfTihjLCxvLC3qGyM9KEq',
        'x2jHC2vPBMzVx25LDf9WCM9TAxnL',
        'yxLHtxe',
        'Aw5PDa',
        'DxjTAxG',
        'tKrmuMS',
        'ufjptvbux0nptu1btKq',
        'vhrPv20',
        'DhvUBMvSigfSCMvHzhKGzxHPC3rZig9UihbVCNqG',
        'tgzfC1u',
        'yxnZzw1IBgvcyxnLsw5MBW',
        'uLbdihjLDhvYBIb1BMLVBIa',
        'qKftruLorK9Fq0fdsevFvfrm',
        'C0LlEKi',
        'CM91BMq',
        'swzQD3m',
        't1rKBMO',
        'vMvRvfy',
        'zgLZDhjV',
        'DLjZwhq',
        'ru5pverjuG',
        'w1rHC2TtDg9Yzv0G4P2mieTtve9srv9lrvKG6z2E5RovicJPNiaGyMfZzty0l2HLEcdNVjBNOihNMOqGmZiG5A2x6iQcksWG5lU75yQH5OYb5lMf5yYw5l+D5OYb5ywZ6zET',
        'DhvUBMvSig9UihbVCNqG',
        'BwfNze4',
        'ioI9RUw7UUI/NUwKSEI0PsWG5BEY6iEQ5yQO5zUE6ycaigGYios8OoI+KYaO6yEn5zcV6l+B56Il5OgI5AsniffvsumP',
        'ic0+ideYnY4WlJaUmtO',
        'CMvHzejPz1vjBNq2neXf',
        'DLDkquu',
        'r3bKz1G',
        'CMvHzfvjBNrcrq',
        'qMfZzuLUzM8GBg9JywWG57Ue5O6I5Rwl5AsX6lsLlcdMSR/NLkJKUiRMRkhMIjdLIP/LGlW6ia',
        'Ahj0Aw1L',
        't1bftG',
        'C3vIAMvJDa',
        'sMHrzvi',
        'CfPZrwq',
        'DgnW',
        'Ahr0Chm6lY9PCgLUzM8UAw8VAxa',
        'zNbVvva',
        'x3n0yxr1C19JywnOzv90Aw1L',
        'A2rHEve',
        'mJa0',
        'Aw5JBhvKzxm',
        'r25vtfe',
        'CNHcExrLCW',
        'CgfYC2u',
        'yxjNBYb0Dw5UzwWG',
        'Ahr0Chm6lY9PCgvJAg8UBMv0l3bSywLU',
        'B2zKBhK',
        'vKHfrLK',
        'vNHdu1a',
        'C2H6lMfSieH1yIdLIkVLKi3PNz7MS5u',
        'B25eyxrH',
        'CMvZDw1L',
        '8j+uKcdMO4dMTyVLIlaGvg9Rzw7VViZOP4BKUlOGv1ntioMtVUI3R++8JoI3S+I/HYboB2LZzq',
        'z2v0t25LDgLTzvrHC2TZ',
        'tM9ZsK0',
        'CxvLCNLgBG',
        'sKXlB0O',
        'zgv0zwn0twfYA3m',
        'CM1tEw5J',
        'B2LSzMG',
        'z2DVzMW',
        'qwDAzfa',
        'Dw5ZAgLMDa',
        'Bw9Kzv9Vy3rHBa',
        'BNv0Chq',
        'zwnKC2fqDwjRzxK',
        'DwXJA1q',
        'tKTWAwW',
        'x2jHC2vPBMzVx25LDf9MywLSx3rPBwu',
        'B01sr1u',
        'BgfYz2vZDfjLy3y',
        'rNDYs00',
        'ihvUzgvJCNLWDgfIBgu',
        'x2jHC2vPBMzVx2XVy2fSx3rPBwu',
        'DeDbu0C',
        'z3PPCcWGzgvMBgf0zq',
        'yLbJqNa',
        'uxDAuNC',
        'DMLYDhvHBgL6yxrPB24',
        'BM9PC2uTyY53yxnT',
        's1nTEvq',
        'qKPyrwK',
        'zMLUywW',
        'qwDLBNq',
        'y2XPzw50sgfUzhnOywTLu2vJCMv0',
        'uujmEM8',
        'w1rHC2TtDg9Yzv0G4P2mia',
        'sKLHB0O',
        'zLnlu1i',
        '5Qc45B+d57Ui56UV5l6D6lwwicHIDw4TChr5ksdLIQdOVB3LPlhOTku6ia',
        'zMfSC2u',
        'mgeZnMnKmtjHmtnL',
        'z0rKqK0',
        'CMvHzgXPBMu',
        'x2j1AwXKugfJA2v0',
        'tgL3EKW',
        'yxbWBgLJyxrPB25dBg9Zzq',
        'Cg9YDf9UB3rFywXSB3DLzdOG56UV5y+Jia',
        'AxbZ',
        'ywDL',
        'yKPxCMW',
        'BMv0',
        'D3m6lY8',
        'C2H6lMfS',
        'shbyywW',
        'zg9OuxvLCNK',
        'quPyrMC',
        'uMfAAMK',
        'Aw5PDgLHBe1HEfn0CMvHBurHDgfcAwrPuMvTB3rL',
        'qxHSzM0',
        'swHVB2W',
        'txrrv0C',
        'ywXSB3C',
        'BwvZC2fNzq',
        'tM9PC2uGv0fttsbTB2r1BguGBg9HzgvKihn1y2nLC3nMDwXSEq',
        'ENfuy0O',
        'AhblzxK',
        'BfPMB2C',
        'AhvI',
        'vKzbwLy',
        'BLnHDeO',
        'y2XVC2vtEw5J',
        'BgfZDenVBM5Ly3rLzef0',
        'EK1ft2y',
        'BgfZDfjLz2LZDgvYzwrbDa',
        'y0jVBem',
        'DhjHAwXLCNm',
        'qMfKihnPz25HDhvYzq',
        'Cgf0Adi',
        'rKzfy3K',
        'CMvXDwvZDa',
        'rgvJCNLWDfDPDgHbza',
        'EgzXwNe',
        't1boCNm',
        'ig9WzxjHDgLVBNmGzMfPBgvK',
        'rNP0CNy',
        'x3bHCNnLtg9UzW',
        'CwHLrfu',
        'sxbgq20',
        'Agn1CKG',
        's01prevFuvvjqW',
        'w0Tnt0rfxsdIMQdVUi8G6z2E5RovieTnt0rfiowfPEwpGIaO',
        'veTbv1K',
        'tMH1t2O',
        'EejmB1G',
        'u2rbugq',
        'ruXMvgK',
        'A3n0B3jL',
        'Bw92zv9Tyxa',
        'y29SBgvJDe5LDeLUzM8',
        'CMvZCg9Uza',
        'v2vIu29JA2v0ignVBM5Ly3rPB24Gyxr0zw1WDcb3AxrOihjLCxvLC3rFAwq6ia',
        'z2v0qwn0AxzLrwnPzxnqDwi',
        'CMvZCg9UC2uGyM9KEsbLEgnLzwrZieTju0fnqv9ivujFtufyx0jprfK',
        'zNjLzq',
        'yNrrvu4',
        'ywnJzxnZx2rLBMLLza',
        'ioAoOUA1I+wKSEI0PtOG',
        'uhvcyLG',
        'thnYr2y',
        'zxHWzwn0zwqGq09oveLovufusu9oigzYyw1L',
        's1jiu1C',
        'qwnJzxnZlunVBNrYB2WTrxHWB3nLluHLywrLCNm',
        'C2H6lMfSieH1yIdLIkVLKi3LKi3NP7dLKkVPNz7MS5xLRzFNRky',
        'ze11zfK',
        'v3vArvu',
        'yMX2vwe',
        'BMDXuxK',
        'DxbZDhjLyw0GzxjYB3i',
        'x3jLz2LZDgvYrxjYB3i',
        'A1zWBwm',
        '5yQG5A+g5O+H5OMl5AsX6lsL',
        'uMP4Cxe',
        'ExnKrMK',
        'yxbWuMvJDKDLBNm',
        'tuTVtKm',
        'ChLhDLK',
        'uuPkrfG',
        'uuvnvq',
        'rKXzDu0',
        'CYa+ia',
        'u2nYD3y',
        'Awz5A1a',
        '56UV5y+Jia',
        'Bwf4swrSzvrPBwvVDxq',
        'DuzKuKS',
        'zM9YBwf0ig11C3qGyMuGj2z1BgWNig9YicDZAg9YDcC',
        'r1rYtgi',
        'DhLWzq',
        'DvLbDhe',
        'qLzICvG',
        'EuLIEhm',
        'sMHts1O',
        'x3nLBMruB0XVy2fS',
        'icHSAwjJpq',
        'u3jTzNG',
        'u2nNBgO',
        'AM9PBG',
        'qKXmwxi',
        'x2H0Dhbszxf1zxn0',
        'AxncDwzMzxi',
        'zKfuq28',
        'x2vTAxreyxrH',
        'zxHPDa',
        'Ahr0Chm6lY8',
        'g1SZm21Bv0fstL0BwZbTiezjtevFuK9pvcdLGjNPGiNNM67LVzxKUi3LRzJLNkGSiow3SUI3S+I/HZOG',
        'C3rYzwfTCW',
        'EK5vC28',
        'DfbNtwC',
        't05VCxi',
        'sunSEfm',
        'AhvIvxjS',
        'CMvJDxjZAxzL',
        'zvzWrvi',
        'zxHWB3j0CW',
        'z2DPueS',
        'zgvSzxrLu2H6ywW',
        '6k+35Rgc5l2t5B+f6Ag75PIViePtt04G5A2x56YM5lIY5PwW57UeicJLPOiGwYjJBwqXiIWIy21KmIjDkq',
        'CgPKCxa',
        'q29UzMLNihzHBgLKyxrLza',
        'BhHhAK4',
        'Avj6B3a',
        'u2POA04',
        'CMvHzfvjBNqXnKXf',
        'yxDHAxrPBMCTAgfUzhnOywTL',
        'AuXcCLO',
        'zwzM',
        'ywn0AxzHDgu',
        'Aw5WDxq',
        'v2TruMW',
        'zxf1ywXZ',
        'y2DWywS',
        'rg9JA2vY',
        'EgDNtvO',
        'whDTrgu',
        'BKrkt3O',
        'rhzdCuO',
        'C2v0t25LDgLTzvrHC2TZ',
        'vLHvv04',
        'D3nZoI8V',
        'ksWG',
        'ENHIzha',
        'zxz5weC',
        's0Ltqu1bx0fsr09FuKvuuLLFtufyx1nfq09orfm',
        'Exfgr3K',
        'lcdLJP/MLOFKU7BLT7lPMPtNPRS6ia',
        'DfPwAfK',
        'CMvZB2X2zq',
        'v2vIu29JA2v0ihjLCxvLC3qGvvjmoIa',
        'thfNyu8',
        'yxfpDvy',
        'B09xy0e',
        'y2LWAgvY',
        'y2LIzhu',
        'DhjHBNnJCMLWDa',
        'uLrOuKK',
        're9ix1nfuLzfuLm',
        'zMLUvw5Hy2TLza',
        'Dg90ywXuAw1LB3v0txm',
        'AuvPyLy',
        'y2HTB2rtEw5J',
        '77YB5OMl5yQO6kgL6kof5zco6zYa6yEn5zcVigfNzw50ioI/M+EOIYaOrvnnioIVHos8SowKSEI0PEwCQoI/M+EOI+wgHEAWUos5HEE8K+wTMcWG5zcm6l+B56Il6yEn6k+v5PEG5Pwikq',
        'A1zAuvu',
        'AgfUzhnOywTLrMLUAxnOzwq',
        'sNPoA0W',
        'u3rHDhvZ',
        'zwrNzsbKAwqGBM90ig5Lz290Awf0zsbOmG',
        '6i635y+wienqvsdKV6hMGA/LPlhOTku6ia',
        'y3jLzgL0uMvHzhK',
        'txn4tNy',
        'y3jVBMXVB3a',
        'CMvTB3zLtgLZDgvUzxi',
        'CKjUy1m',
        'vfHpsLa',
        'C3rYzwfTia',
        'tufss1nFuLvox1jpt1q',
        'yK9krxi',
        'Dxr0wui',
        'EYjZCMmIoIjVCMLNAw4IlcjMBg93x3jHDgvFBgLTAxrLzci6zMfSC2v9',
        'lNrTCa',
        'BgfZDevYCM9Yqxq',
        'zLzrB08',
        'BxvZBa',
        'y29SBgvJDfn0yxrPy0LUzM8',
        'q2XVDwrgBgfYzsbpCMLNAw4Gq2vYDgLMAwnHDgu',
        'q29UDgvUDc1mzw5NDgG',
        'seLtvezjteu',
        'y2XLyxjdCM9Utg9NCW',
        'Chbeqvy',
        'vKfZtxa',
        'ufbLCMi',
        'Dg90ywW',
        'y29UDgvUDc1Szw5NDgG',
        'x2nSB25LqMfZzuLUzM9qyxj0',
        'x3jLywrmAw1PDgvK',
        'A2Tqrwq',
        'z1fOzMK',
        'rMPeCNe',
        'B25tDhjLyw0',
        'CgvLCKXPBwL0',
        'CgvLCKnPza',
        'CLvTChe',
        'zfnLDuK',
        'Aw5PDgLHBfnLBNq',
        'Aezlrgy',
        'rMT0qKu',
        'tePqu2y',
        'Ec1MB3j3yxjKzwqT',
        'sgvwrgi',
        'C0PozKm',
        'C3rHCNrtzxnZAw9U',
        'werlu3G',
        'zwrNzsbZzwXLy3rLzcb1BNn1ChbVCNrLzcbJAxbOzxiGC3vPDguG',
        'dqPdB250zw50lurPC3bVC2L0Aw9UoIbMB3jTlwrHDge7ig5HBwu9iG',
        'y3fgsMC',
        'y291BNq',
        'zxHLy3v0ywjSzq',
        'vuj1tfG',
        'C3rVCefSBa',
        'z09xvwe',
        'z2ndzM0',
        'vevxEMS',
        'BvfYvfa',
        'Aw14z0i',
        'B0z4tMS',
        'lcbZCgvJAwz5ihr1BM5LBf9KB21HAw4GDg8GzgLZyw1IAwD1yxrL',
        'tKrzq0G',
        'DxnYl2jPBI9MDxnLCM1VDw50',
        'Be9eu3C',
        'l2rVy2TLCI9JB250ywLUzxjZlW',
        'mJiXndC4mg1XBfHYta',
        'Bgvgtuq',
        'g1SZnM1Bsu5gt10BwZbTia',
        'z2DgELm',
        'zgvJCNLWDerHDge',
        'C2HVCNq',
        'DKn3vhG',
        'EK5gC2q',
        'DhjPBvn0yxj0',
        'rhzgwKi',
        'ufvhq2i',
        'DhvUBMvSu3rHDgu',
        'BMv0D29YA1n0yxrZ',
        'uur5wNe',
        'z3jVDxa',
        'Bwf4u2L6zq',
        'C3rYzwfT',
        'oM1LDgHVza',
        'tKTWwMe',
        'Aw5MBgf0zvjHD1n5BMm',
        'rLf1Cvy',
        'CMvHBhbHDgHtEw5J',
        's3f1vfe',
        'vNfRsKS',
        'ls0ncG',
        'q0Xpu0ve',
        'D0HKDwq',
        'DwDftM8',
        'x2zPBgvdB250ywLUCW',
        'Bu1Ju0W',
        '8j+uHcbBu0vdvvjjvfLDios4ToAxTUwVHUMsPEI/H+ACNYWG5BEY6l2U5O2Iifnfu1njt05Fs0vzios4JUAoP+wiTUERRYboB2LZzsdLR4BPKQxLR7KGkowqIoAZLEAoP+wiTUERR+MCGoMhJEAwSoIUPoIVGEIoT+wpLIbIyxnLAw5MBYdMLRdLR4BPKQuP',
        'Aw52ywXPzf9Uyw1L',
        'uNLfA1e',
        'qKL1AMq',
        'BgHhA2e',
        'sgfUzhnOywTLu3rHDgu',
        'CMvHzezPBgvtEw5J',
        'CxvLCNLpBMu',
        'Ahr0Chm',
        'wNbnA3u',
        's1HQv0m',
        'DgTWC1O',
        'sLfQqLC',
        'ugTkywe',
        'Bwf4rgf0yq',
        'DwLK',
        'A1vvy0y',
        'D3H1Bee',
        'x2jHC2vPBMzVx2XVy2fSx3bYB21PC2u',
        'CMvQzwn0',
        'u1jwzK8',
        'zw56wuq',
        'yuTQExi',
        'ihjLyxnVBJ0',
        'A21VzguZ',
        'ChvIBgLJs2v5',
        'yxjNBYb0Dw5UzwWGCMuTCMvNAxn0zxiGzMfPBgvKoIa',
        'vurpAu8',
        'vMPJu0O',
        'zMvLza',
        'BNHpDw0',
        '5O+H5OMl5PYQ5A6m5OIq77Ym5PEG5Rov6kEJ5A+g5PwW5O2U',
        'DhrSx3nLy29Uzhm',
        's0Ltqu1bx0HvqL9sruXbwv9usu1ft1vu',
        'sw5PDgLHBgL6Aw5Nifn5C3rLBuLUzM9dB2XSzwn0B3iUlI4',
        'sw1XwuW',
        'CwH0zwm',
        'C2L6zq',
        'B25pr3O',
        'ufntqNO',
        'CMvHzgrPCLn5BMm',
        'ENzgvwG',
        'BKrcDKu',
        'CgvLCLn0CMvHBuXVy2fS',
        'ChjVy2vZC2vZ',
        'C3rYAwn0lxrYyw5ZCg9YDc1Zzwn1CML0Eq',
        'C2H6lMfSihjLCxvLC3qGDgLTzw91Da',
        'yxbWs2v5ugHHC2u',
        'z2v0uhvIBgLJsxbwnG',
        'DhrS',
        'B3zLCMXHEq',
        'q1Pbsfy',
        'zMv0y2Hjua',
        'zM9UDc93B2zMmG',
        'zwrNzsbZzwXLy3rLzcbHBIb1BNn1ChbVCNrLzcbutfmGDMvYC2LVBG',
        'Ag9Tzq',
        'D05lDxG',
        'BNzSq24',
        'ywnJzxb0lxjHBMDLCW',
        'Aw52ywXPzf9WB3j0',
        'r1vOyNy',
        'uefWtKi',
        'CMnQrvK',
        'swr3A0O',
        'mc4WlJaUma',
        'Ag1tBeu',
        'rerTtuO',
        's0TfCLq',
        'z2rbrvm',
        'C2H6x25HBwu',
        'x2HHBMrSzuzYyw1LCW',
        'q1r0CLG',
        'vu1Yugm',
        'DKn5D3u',
        'rxHXyvK',
        's2LVzeO',
        'DxrnwMy',
        'CMvSyxLdB3vUDa',
        'zxHWB3j0ia',
        'tK9ju0vFs0vz',
        'ChrLCM9Kywn0EwW',
        'C2f2zq',
        'x3nWBgL0qw5KrMLUAxnO',
        'lu5VrxHPDa',
        'EhjewMq',
        'zxrUrgy',
        'y29UDgvUDc1LBMnVzgLUzW',
        'D1HQDvi',
        'C3rKzxjY',
        'ANjZtMq',
        'DwPArvm',
        'yK1mvwW',
        'zhrkBMS',
        'x2rLDK1PBM9Y',
        'y1z6tei',
        'runeu0fFufvcs0vz',
        'BwfYA3m',
        'tMvlALi',
        'qwDttLe',
        'uvrXyxi',
        'ywn2AhG',
        'uNfmAeG',
        'r0LwqK8',
        'ihvWBg9HzgvKlIbxywL0Aw5NigzVCIbYzw1HAw5PBMCGyMXVy2TZlG',
        'AMr3CwK',
        'CNGG',
        'l2fWAs9MAwXLl3vUEMLW',
        'zg9OihrPBwvVDxq',
        'CgvYBwLZC2LVBNm',
        'CMvHzgXPBMTtEw5J',
        'y2yTy2XVDwrMBgfYzwqTCMvZCg9UC2uTBwv0yq',
        'suvVB3m',
        'txL1Cfy',
        'vLvpAKK',
        'wvvwAgm',
        'y29UDgLNDw91CW',
        'l2fWAs9MAwXL',
        'CNL4AKm',
        'iowWJ+AxTG',
        'C2vYDMvYtMfTzq',
        'AhjrzNq',
        'D2LYAee',
        'y2f0y2G',
        'ChjVBwLZzxm',
        'zfniteq',
        'Cvz2s20',
        'rNLUAge',
        'CMvXDwvZDgLUzYbXDwLJAYb0Dw5UzwWGzMfPBgvKoIa',
        'C3bSAwnL',
        'rxzuyvG',
        'ywnR',
        'CMf3sgvHzgvYCW',
        'C2v0qxv0B1bHzgrPBMC',
        'x2HHBMrSzvjLCq',
        'zwnPzxnQCW',
        'Dg90ywXFy2H1BMTZ',
        'qwvOv3G',
        'r0HsDw8',
        'BvPhzvK',
        'sujPtLC',
        'Ahr0Chm6lY9PzMnVBMzPzY5Tzs9PCa',
        'ALjjDwG',
        'BunsBKm',
        'EvbHrNe',
        'EwTJDue',
        'w0Tnt0rfxsdWN5kHios/RUATOZOG6k6+572UiokjPtGG5A2x56YM55QeieToqu1fios4LcaO5y+V6ycjksbltKfnrv9lrvKG4OMLocdLRzFNRkySios+I+wMGJOGs05btuu9BxLUyw1LieToqu1fx0Tfwt1TExnLy3jLDc1WyxnZ',
        'z2v0t25LDgLTzuXVz3m',
        'qZPCv2LUzg93CW',
        'DhjzBeG',
        'keToqu1fpq',
        'ChvZAa',
        'CNHTt2G',
        'zNvSBa',
        'C2v0q3jVBLrHC2TZ',
        'C2v0vtG',
        'ug9PBNq',
        'swvbs2C',
        'ywXSienSB3vKzMXHCMuGzwrNzxmGzMfPBgvKoIa',
        'qxDTrvm',
        'Ahr0Chm6lY84lJGUoc44l3jLC29SDMu',
        'DevSz3y',
        'A2vYBMvSx3zLCNnPB24',
        'jYdPNz7MS5u6ioMzKcaYltyZiowTL+ESPUwWJ+wgMEwTL+AVJs/MLBdLRzCV6l+E5A2x56YMlcdPPPBKVy3LRzFMR43MIjBMLBdLRzC',
        'D3jPDgvcExrLCW',
        'x21HCMTlBw9Kzti',
        'y29UC3vTzwq',
        'A3bQrNu',
        'DhvUBMvSihjLBw92zwq',
        'rhbovwO',
        'BKjksMC',
        'vvbXruO',
        'EvjzELC',
        'D1jbBe8',
        'ywn0AxzLq29UBMvJDgLVBKLKtgLTAxq',
        'CfHIzwy',
        'y29UBG',
        'AgfUzgXLu2vYDMvYsgvSBg8',
        'sfbqzge',
        'qKXMrgO',
        'CNvU',
        'BwfYA3mG5zg95lIToIa',
        'Aw5JB2DUAxrVtMf0AxzLqxbWBgLLza',
        'AhjLCKK',
        'DxPeufi',
        'BvPczNO',
        'r3PQB1K',
        'CMvQzwn0zwq',
        'ANDR',
        'DgfZA2TPBgWGl0yGl1qGl1bjrca',
        'uNzPz0S',
        'CenAEM4',
        'A3vfsgq',
        'uNrPBwvVDxq',
        'C2H6lMfSieH1yIdLIkVLKi3LKi3NP7dOV4FNN60',
        's2fLuxC',
        'zLH0ruW',
        '56UV5y+J5B+f6Ag75lI6ideTnJu1mZuG55Qe5Pw05PwWoIa',
        'q1HzzgG',
        'wM5yzw0',
        'D3jPDgvtEw5J',
        'D0PJyMi',
        'tufss1nFufjpq19st09u',
        'DLf0Cgi',
        'DhzPAgu',
        'z3PYwKS',
        'AKfqEuW',
        'BM9YBwfSAxPLt25LDgLTzvrHC2TZ',
        'DhvUBMvSvxjS',
        'AgfUzhnOywTLq29TCgXLDgu',
        'CxrAtum',
        'CMvJzwL2zxi',
        'EMLWsxrLBxm',
        'Ahr0Chm6lY8YmJmUns41lJuVCMvZB2X2zq',
        'CMvNAw9UmI52mI5HCMDVDhvUBMvSlMnVBq',
        'u2HSsxi',
        'rKzPDve',
        'sgTurNq',
        '5zcn5A2x6kkR5y2G55sOlcdMLlNNLkGGufvuioIMHUEBLJOGAhr0Chm6lY9ZAhOUywWVFG',
        'CgfYyw1Z',
        'teforW',
        'C3vTBwfYEq',
        'DNndBwC',
        'ue9sva',
        'DhvUBMvSignVBM5Ly3rPB24GDhLWzsa',
        'Cg9ZAxG',
        'x3rYyw5ZBwL0',
        'B09mt3G',
        'lcbltu9ert0ZioACQUEuN+AvIcaO5PYS5zYW5PYn5yQH54wN5BI4kq',
        'CMvNAxn0CMf0Aw9UrMfPBgvK',
        'zgLZAW',
        'CYbHCcb0CMfMzMLJ',
        'w0Tnt0rfoNnOEI5HBf0G',
        'C3vIAMvJDefSDe5HBwu',
        'u0f0DMK',
        'sMj2DuS',
        'thHbAuC',
        'qNnuEvO',
        'DNDRz3K',
        'Cgf0Ac1YzxnWB25Zzq',
        'D09dyxi',
        'ue9erhm',
        'ic0TBM8TC2f2zsaOy3DKpq',
        'DxnLtM9PC2u',
        'CMvZB2X2zwriDwjvCMW',
        'B2XOwgy',
        'BKf6wu0',
        'Au94Chy',
        'AffKr3C',
        'CxvLCNLbBgW',
        'D2zdt0y',
        'x3jLDhj5twf4',
        'zejzu0K',
        'u01jCKy',
        'sKLksfC',
        'C0TJrKC',
        'vg10t3C',
        'quvtierLy3j5ChqGrxjYB3i6ieTLEsbTDxn0igjLigv4ywn0BhKGmZiGyNL0zxmGzM9YieffuY0YntyU',
        'Bg9VA3vW',
        'EhbRzM0',
        'rvjprLm',
        'EMLWnJq',
        'BKHttha',
        'svbADg0',
        'qKftruLorK9Fte9dquXFvfrm',
        'zMfbwgm',
        'CMvJB25Uzwn0Aw5N',
        'DNnqBfO',
        'vKjUB08',
        'vLHpv2m',
        'wLvPCMS',
        'ywritgS',
        'y3b1x25HBwu',
        '6k+35Rgc5l2t6lAf6l+hieTju0fnqv9ivujFtufyx0jprfKGka',
        'AxnjBNrLz2vY',
        'zLDoteq',
        'y2XLyw51Ca',
        'DwnRyuW',
        'tM5fDMW',
        'BM90x2zVDw5K',
        'C2vYDMvK',
        'C3rHDgu',
        'x3j1BKXVB3a',
        'wLbirgC',
        'rxn0BNi',
        'x3n0CMvHBuzYyw1LCW',
        's2rIuum',
        'rgvmC2i',
        'iowTL+IkGIK',
        'u0vsvKvsx0jbq0TprKy',
        'pdGSiowUNUMzHEs9V+EuQca',
        'AeToBNK',
        'y0PNDeO',
        'u0vtu0LptL9lrvK',
        'tNH1DMS',
        '8j+sPsdMJ6hMIyVLPlhOTkxOR6BMG4u6ia',
        'igLZig1HBMfNzwqGyNKGs01preuSignHBM5VDcbIAw5KihzPysaVyxbPl2fYz28VyMLUza',
        'shbIyKO',
        'tMnxAhe',
        'tKnWD3e',
        'CNfQqwe',
        'BgLZDezPBgvZ',
        'u0TXvLu',
        'BMzqEve',
        'C2XVD1n0yxj0vgHYzxnOB2XK',
        'A3zT',
        'B3DUzxi',
        'AwHLuLG',
        'v0fnugG',
        'uhfqEui',
        'u0veB2u',
        'D3nFy2XVC2u',
        'qMTgAu8',
        'zMfPBfvUDgLS',
        'zxjYB3i',
        'zKTpqMq',
        'Dgv4Dc9WBgfPBG',
        'zNbdu0G',
        'rKDtCgq',
        'DgfRzuzPBG',
        'DgTMDey',
        'z2XPyMm',
        'EejHu3e',
        'C3LZDgvTAw5MB3jTyxrPB24',
        'tLbwqvy',
        'D3jPDgvtDhj1y3rmAxn0',
        'Bg9JywXmAw1PDa',
        'q2z4u08',
        'wNzWAgG',
        'z2zAsxO',
        'tKDTsK4',
        'rfjRvNG',
        'CgvUzgLUz09Uzu9MzG',
        'sLrurxm',
        'AgfUzgXLrgf0yq',
        'yM1Ksfu',
        'yufyz0i',
        'ANz6BKm',
        'vfLrtgW',
        'zuv1Ewq',
        'CKPku08',
        'AgvHzgvY',
        'mJaYnc4Xmc4Wlu5LEhvZ',
        'zgTSuwq',
        'tvLJvLO',
        'r1f3D3y',
        'yMHTEui',
        'vePtCKe',
        'Axb2nG',
        't1zlquG',
        'qu5qrui',
        'x2rYywLU',
        'v3Lhu3m',
        'ENHoDMq',
        'r2r1ufG',
        'CMvSyxLdB2rL',
        'w0Tnt0rfxsdIMQdVUi8Gs01preu9mIdMNkRNLj/MLyGSioADOEs7TUs4JEA7OEI2SZOG',
        'tLLLuLG',
        'C29JAW',
        's0fbz08',
        'AwvJqxq',
        'AvzbBvq',
        'z2v0shvICMvNCW',
        'qwHuz1C',
        'rMfPBgvKihrVihjLywqGEMLWigvUDhj5icC',
        'ALDLyK4',
        't1jgtMC',
        'x2HLywrLCG',
        'CMPXDgO',
        'AgfUzhnOywTLrg9Uzq',
        'y0rjzei',
        'z2v0uhjVEhLWB3j0CW',
        'z05yBwC',
        'mZm1nti1qwjizMnI',
        'Afr2yuO',
        'AxnZDwvY',
        'v0DrsK4',
        'x21HCMTozxrHzg1PBG',
        'u1Dtu08',
        'ywnJB3vUDfrHzW',
        'y3j5ChrV',
        't2jysfm',
        'z0Pgz3m',
        'qK5dv3u',
        'BKTHyLa',
        'C2v0',
        'vhzzDLC',
        'ChrV',
        'zgf0ywDYyw0',
        'lunVBw1HBMq',
        'yKP5Bfa',
        'tvDouvm',
        're9ix1nfuLzfuLnFrevgqvvmva',
        'CujoBMi',
        'Aw5PDgLHDg9Y',
        'sKz2quy',
        'AxnZDwvYie8GBwLZBwf0y2G6ia',
        'EMj6EM0',
        'zxDrAKy',
        'Chn4DgO',
        'ANHqwg8',
        'BMfTzq',
        'u3zPreW',
        'BhzVA3a',
        'vvH4qLm',
        'rhHNAeS',
        'C2v0vty0',
        'vuHhsNy',
        'Ec10B3rHBc1JAhvUA3m',
        'yxbP',
        'vLnMBfK',
        '6i635y+wieLqDJyG5AsX6lsLoIa',
        'zgvYAxzLza',
        'rLvHtNG',
        'l2fWAs9WCM94ExDZlW',
        'y2fJAgu',
        'AgvHCNrIzwf0',
        '8j+mKcdLHOxNVA7LIQdLR4yGre5tiow3SUwqR+EuQcaOrg9iktOG',
        'x2rLBgL2zxjtDhjLyw0',
        'Dg90ywXozxr3B3jRvxa',
        'qwXSia',
        'CxvPyY5JzNr1BM5LBc5JB20',
        'y2zpsgS',
        'r1PQvwG',
        'koACQUIUVUE9RIK',
        'wuTtr3y',
        'y29Uz2vZDgLVBLDPBMrVDW',
        'u0H0s0y',
        'qMrYBxC',
        'C2LiEMq',
        'thjWwwS',
        'ruXXtwm',
        'z2v0u2vJB25KCW',
        'Cg9YDhmG5B+f6Ag75lI656UV5y+J5PwW57UelcdLPOiGEYjWB3j0CYi6wZC3odGSota5mf19',
        'zu5VAxa',
        'DLPirey',
        'zhLstvq',
        'C2H6lMfSieH1yIdLIkVLKi3LV4xPOBVKVB/NLkGGAhr0Chm6lY8',
        'CeHrzgm',
        't0rAyMG',
        'wfLyswK',
        'zML4zwq',
        'Egf2u0u',
        't1u9q2XVDwrgBgfYzsbpCMLNAw4Gu1nm',
        'vejsBwG',
        'C3rKAw4',
        'Ec10Aw1LC3rHBxa',
        'CNHFyNL0zxm',
        'vwfmC1C',
        '5yQG6l295AsX6lsLoIa',
        'CgfKzgLUzW',
        's1DmqNG',
        '5z+656ga5l+H5OgV5PwW5O2UoIa',
        'wMj6txq',
        'CML4zgO',
        'svbuCeK',
        'u2TlsLC',
        'AgfZ',
        'yu5MBhK',
        'Bg9VCgjHy2SGCMvXDwvZDcb0Aw1LB3v0',
        'Aw52ywXPzcbXDwLJAYb0Dw5UzwWGCMvZCg9UC2u6ia',
        'zgvIDwC',
        'DNPuEM4',
        'CgvYBwLZC2LVBL9Kzw5Pzwq',
        'Dhj1BMnHDgvKieHqqunligLUDgvNzxi',
        'q3z0Avq',
        'z3bHvMC',
        'tM5gtw8',
        'CKvTvfq',
        'wKTYyK8',
        'yxjNBYb0Dw5UzwWGzg9TywLUignOyw5Nzwq6ia',
        'l3bYB2mVms9Jz3jVDxa',
        'DhjHBNnMzxiTzw5JB2rPBMC',
        't1rWEe0',
        'zgvSzxrLza',
        'x2XVB3a',
        'tM13q2S',
        'EeLAwfG',
        'y29Uy2f0',
        'C3zAyLe',
        'CuLfvxK',
        'AKzuCxy',
        'B2z3r1a',
        'ywnJB3vUDf90ywC',
        'Eejmu3K',
        'sejuvwS',
        'zNjHBwu',
        'yNvUlxb0Eq',
        'Ae9yBNe',
        'y3vYBc84lJuUma',
        'Chr5iowUNUEoSos4JEwpR+EuQa',
        'C3DHChvZzwq',
        'DhjHBNnWB3j0q2XVC2u',
        'AMDyEuG',
        'rMLlwuS',
        'uKvssem',
        'Bg9ZCW',
        'BwTwrwm',
        'z2v0ugvLCKnLCNrPzMLJyxrL',
        'r3nbD3u',
        'BwDY',
        '4P2mioE7IoERR+s8MUIVNEw8GUw4UdOG',
        'uvbSquG',
        'x3jLCxvLC3q',
        'Bw9Kzq',
        'ls1UBY1ZyxzLic0TBM8TyxvKAxqGls1UBY1MDw5Kic0TBM8TCgfJA2fNzs1SB2nRia',
        'EgXXq3K',
        'qxvNB1G',
        'zwDbtfu',
        'ueDkrwq',
        'uxj2s0S',
        'BwfNAwmG5lIn5yY56ywn',
        'zvjLu0y',
        'tfbSswm',
        'DxbKyxrLq29UzMLN',
        'zNPtyKi',
        'C2vYDMvYsgvSBg9dB21WBgv0zq',
        'sg9Kq0y',
        'r294ue4',
        'x3rPy2S',
        'tw95rNK',
        're1SALO',
        'uLvhuem',
        'swXhseW',
        'zMXHDa',
        'swfUtui',
        'y3DK',
        'y3b1x2nVCMvZ',
        'se9tva',
        'v2fJD1y',
        'ls0Tls1cruDjtG',
        'Aw5PDgLHBa',
        'ywDLBNqGC3rVChbPBMC',
        'BM9JAuu',
        'runjrvnFufvcs0vzoIdMNkRORR7NVA7NJQ/LOOpLJ5JPH4/KUjtMLOFKU7yGA2v5CY9Hz2vUDf9Ly2LLC19WDwiUyJy0ios4JEwTMowCQa',
        'D2LUmZi',
        'EwrIDgC',
        'qKzIufC',
        'w0Tnt0rfm10G4PQG77IpieTivujFufvcteLdx1vstca',
        'z2v0zwDPza',
        'qxrJAKS',
        'CMvNAw9Ums52mI5HCMDVDhvUBMvSlMnVBq',
        'Dw56AxbbCMnOAxzL',
        'vuDxtum',
        'DhHjBgm',
        'DuPAExO',
        'C291CMnL',
        'DgLTAw5Nu2fMzuvXDwfS',
        'ALjWwxC',
        'r0XhBwS',
        'C0D1EeO',
        'Bg1LAxO',
        'thz1A3u',
        'zwjuAwi',
        'zxHWAxjLCW',
        'yK5HyMm',
        'zwrNzsbYzxf1zxn0zwqGysbizwXSB1jLDhj5uMvXDwvZDcWGD2HPy2GGAxmGBM90ihn1ChbVCNrLza',
        'l2fWAs90yxnRl2XVzY9JCM9U',
        'DxjSzw5JB2rLza',
        'C2vUzeHHBMrZAgfRzq',
        'B25tDhjLyw1fBMq',
        'D3vlEfi',
        'DxLcsfC',
        'wfjUA0q',
        'BNbTigLUC3rHBgWG',
        'B2jQzwn0',
        'BLDWDuy',
        'y3jLyxrLrgLYzwn0B3j5',
        'zfHVEM4',
        'mxWYFdb8nhWZ',
        'EenWBe8',
        'wu1Jyxm',
        'senvAfK',
        'vMzlvxC',
        'zw5K',
        'yNvmBLC',
        'tKjdqNC',
        'ywvZlteYoc1Ly2i',
        'AwDUB3jL',
        'Dgv4Dc9QyxzHC2nYAxb0oYbJAgfYC2v0pxv0zI04',
        'vxzkrfm',
        'CKP3DhK',
        'Au9rs2y',
        'AMLJsg4',
        'twXsrfO',
        'v2rbzM8',
        'ywnJzxb0lwnOyxjZzxq',
        'ihjLDhjHBNnTAxrZ',
        's05btuuG5BEY5zYO5PYSigfNzw50ioAZQowgJoIHQos4RsaOA25HBwuG5zsV5lIakq',
        'uxjrAfi',
        'ChHXswu',
        'uvDfwfK',
        'x2nYzwrPDezYyw1LCW',
        'ioMIHoAJGoIhQUAeIowUJoAiKcWG57UN57UT5yQG6l295lIo5O6I5Rwl',
        'r3Pmsvu',
        't09OAM4',
        'qLL1zgG',
        'vgT1q0W',
        'uuXqDxO',
        'BfrwvgG',
        'mc43lJaTANm',
        'BNbTioIhQUAeIoI3S+I/HZOG',
        'shr0CeHLywrLCG',
        'Chj0yuC',
        'vMfNDeu',
        'A2vfwuC',
        'B3jPz2LUig11C3qGyMuGyw4GAhr0CdOVlYbVCIbODhrWCZOVlYbvuKW',
        'u1HlDKq',
        'y2yTChjVEhKT',
        'BMrKu2O',
        'wMzUCMm',
        'CefTChy',
        'yxjJAa',
        'qhf3Cw8VBM9Kzs1WDhK',
        'teHQBMi',
        'oMf1DgHVCML0Eq',
        'BM9YBwfSAxPLu2HLBgXoyw1L',
        'uvLQrKu',
        'yLjkCNi',
        'q29UBMvJDgLVBJOGvxbNCMfKzq',
        'BNHKB21HAw4',
        'rxDuz3C',
        'ug9Kq0O',
        'CgvLCIbJBg9ZzwqGy29Kzt0',
        'C29JA2v0igvYCM9YoIa',
        'C2vJCMv0',
        '8j+AGcblAxnHBweGqwDLBNqGtM9Kzs5QCYb2',
        'B1zXzeS',
        'r0LZCK0',
        'C2HVD1r1BM5LBa',
        'C0nlywm',
        'CNzQruC',
        'rNH5C2u',
        'sgHHBwq',
        '5lIk5OQL5AsX6lsLicJNIRBMGieG',
        'v1DZAgK',
        '4PQG77IpienVBLbuwsdLKk/LIQJLPlhOTkxVViZLM57PGidNRQhPGzpMQkhLVi86ia',
        'vKfKB1K',
        'B2nOAuG',
        'yMfKigfJy291BNqGDgfNig9YigHVC3rUyw1L',
        'EejdsvC',
        'z3bdwuS',
        'qLb5z3a',
        'rvnwzLG',
        'uxDrC3C',
        'zfb6teq',
        'y2yTy2XVDwrMBgfYzwqTChjVEhKTy29UBMvJDgLVBI11CgDYywrL',
        'BvPJswS',
        'vuXYBxC',
        'CuXbtK4',
        'x29Urgf0ywDYyw0',
        'x2fWCgX5qwnR',
        '6i635y+w56ob55Uy5Oc75A656yEp5AsX6lsLoIa',
        'uvHls2K',
        's05btuuG5zcR6z2E5Rov5A2x56YMicJPMzdLRzFMR43MLBdLRzFLJ4OGk18Tw10Qjd1aldSVkq',
        'y29UDgvUDeXLBMD0Aa',
        'ywvZlti1nI1Ny20',
        'l2fWAs9MAwXLl3PPCa',
        'vKP1D3O',
        'v2vIu29JA2v0ihjVDxrLignVBMzPz3vYzwq',
        'x2fWCgvUzeXVzW',
        'Aw52ywXPzcbtrvrusu5huYbWyxLSB2fK',
        'Bwf4ugfJA2v0',
        'idO6ia',
        'mtaW',
        'y3jLyxrLsgfZAa',
        'uunAueS',
        'tNjWtMe',
        'C05XqxG',
        'C3DHCf90B3rHBa',
        'u2TdrxC',
        'B0XVtMi',
        'EKHMB0S',
        'Cwr4vxC',
        'z3z1Cue',
        'Agv4',
        'AKPrCMC',
        'A2vTwLu',
        'oKnVBNrLBNqTvhLWzq',
        'revcvuC',
        'q3zOvwm',
        'DMPwqwu',
        'sK1xs1m',
        'mZziBNDuExG',
        'EhrLCM0TmJu2y29SB3i',
        'y1bfr1m',
        'CgXoAMu',
        'z1rhA0i',
        'r1bIyNC',
        'q1jTC3a',
        'qLDAsuG',
        'zMX1C2HizwfKzxjZ',
        'Ahr0Chm6lY9HCgKUDhj5y2XVDwrMBgfYzs5JB20',
        'CeTPCgC',
        'zMfTAwX5',
        'ww15EwS',
        'rNbuDhG',
        'x2nVBM5Ly3rfzgDL',
        'y0XtvwK',
        'yuzmuuW',
        'yNL0zxm',
        'B1nHEum',
        'D29YA2rPCJ0VDMfYl2XPyI9KB2nRzxi',
        'ALb6B1K',
        'igL0zw1ZigzHAwXLza',
        'y29UDgfPBMvY',
        'r2vYu0q',
        'AgvbCgG',
        'icHRzxKG5BEY6k6+572UoIa',
        'rhj0qM8',
        'D3jPDgvvsw50mtzmrq',
        'zg5ZoG',
        'x1niwKfmx05btuvFq0HbuLm',
        'CxvPyYbPDG',
        'Axnjua',
        'CM9QyM8',
        'DLnnrfK',
        's0fky3G',
        'EwTwz20',
        'AM9Urfq',
        'BMv4Da',
        'Cw5Rwu0',
        'zMnqEhu',
        'txP5u0q',
        'EvnQCMu',
        'CNbqAei',
        'ELHfAvu',
        'z2vUzxjHDgvlzxLqywLYu3LUyW',
        'zMfbwhq',
        'z2v0qwn0AxzLrwnKC2fwAW',
        'vevstq',
        'sLzKq2G',
        'BMv0rMfSBgjHy2S',
        'CMrLDG',
        'Ag9TzurPCG',
        'u2v0DgLUzYb1CcbxzwjtB2nRzxqGDgvYBwLUywWGCM91DguUlI4',
        'z3njsK0',
        'x2jHC2vPBMzVx3bFChjVBwLZzq',
        'B25tDhjLyw1eyxrH',
        'x2nVBMzPCM1iyw5KC2HHA2u',
        'v2fiC2S',
        'C2vYDMvYsgvSBg8',
        'A21VzguY',
        'shr0CeHVC3q',
        'CMfUz2u',
        'C2Dou2q',
        'ywjZ',
        'zgvSzxrL',
        'qwjsA0e',
        'B25LDgLTzq',
        'qgX5zgvSBc9UB2rLlxb0Eq',
        'ChLxDfq',
        'zeDJEwi',
        '5A+g6zkL6l+h55+TicG',
        'uKHStgu',
        'wM11C0C',
        'w0Tnt0rfxsdIMQdVUi8G5z+F5zcn5PAh5lU25yAz5ywL5AsX6lsLicG',
        'ExrVy1y',
        'wurgDMK',
        'l2fWAs9WCM94Es8',
        'x3b0B0r1CMf0Aw9U',
        'rvvrr2u',
        'B0fWA1m',
        'Cg9W',
        'q2fWrwzMoG',
        'weH4DNG',
        'shvIuMvNAxn0zxjfCNjVCG',
        'u0XeqK4',
        'x21HBMfNzxjgywn0B3j5',
        'mNW1Fdf8m3W3Fdz8mhW0',
        'ywnJzxb0',
        'Aur0DuW',
        'C3rHCNq',
        'CMvvzg4',
        'z2v0vgfZA1n0yxr1CW',
        'D3jPDgfIBgvfBMrLza',
        'tvjTz0q',
        'ywjSsKK',
        'Dw5RBM93BIbZDhjLyw0G',
        'ufvowhq',
        't3rXAe8',
        'ihnZDgHYzxnOpq',
        'sg9ZDa',
        'q1fXtem',
        'y3jLyxrL',
        'zgvMBgf0zvjHD1n5BMm',
        'txLOrw8',
        't0jiEwC',
        'uvfVuMu',
        'DgLTzw91De1Z',
        'wNHNrem',
        'C3rYzwfTswq',
        'Aw5PDgLHBe1HEfn0CMvHBxnvBMK',
        'tg5mBKO',
        'DhntwLy',
        'BLHuAwy',
        'vxniuMG',
        '8j+uHcbBq2fJAgvDifn0yxr1CYdLRP7ML7BNM5hMJQFNVjpLRzJLT7lOV4FMNj/VViZLT7lPH43MLRdNLj/MIjdLUQBPH4/LV6VNHAFJGii',
        'tMXPqLK',
        'ywn0AxzL',
        'ALLACgG',
        'tKvhqvrjvKvFvfrm',
        'y25UrgC',
        'uwrIDLG',
        'B2zM',
        'CxvPyYbWzwvYignPzca',
        'CMvZ',
        'rM9xEMG',
        'DhPntNi',
        'pdmP',
        'ChbhrNG',
        'wu12txK',
        'CMvHzezYyw1L',
        'tvL0yKO',
        '6i635y+w6jMA5OUF5yYw5l+H5OgV5AsX6lsLoIa',
        'l3r1BM5LBa',
        'Be1XEu4',
        '8j+uHcbBvgvTCeTLEv0G6k+35Rgcihr0BcdLJ5JMM7qSioAxP+s4ToAxTUwVHUMsPEApKowjJEs9Now6NZOGA2v5x2LKpq',
        'sMXmBLK',
        'icJMIjdLIP8P',
        'y3rvvu0',
        'qxHPt1K',
        'CgLK',
        'vLHTtvC',
        'sKHjB0O',
        'Ee1NqNi',
        'Chr5iowUNUEoSoMaIEwUMJOG',
        'thDJru8',
        'x2jHC2vPBMzVx3bFy2fJAgu',
        'yLLWv0m',
        'Aw52ywXPzcbiuefdsYbiDwzMBwfUihn0CMLUzW',
        'u2rMrfe',
        'DwrW',
        'C2fnA0G',
        'Cgf0AcbVDxrZAwrLigzPBguGCM9VDa',
        'ksWGDw5IAw5KigL0igzPCNn0',
        'yNL0zuXLBMD0Aa',
        'rwDZyMi',
        'vfLSCNC',
        'x21HCMTgDxnL',
        'C3LZDgvTza',
        'B3bLBLDYAxrLCG',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a5lIn5B6x5yYf5zcRihf1zxj5ioAiLIbMCMfNBwvUDa',
        'BMfTzv90ywTLBG',
        'v0rStMu',
        'C3DcwMe',
        'EfHZv3i',
        'zML2zwe',
        's1bbveG',
        'twf0y2HLzcbtDwiTCgf0AdOG',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a6z2E5Rov',
        'zvP5s3q',
        '4PQG77Ipievdsuvt5ywS6zkL6kEJ56cb5AsX6lsLoIa',
        'x3jLy2vPDMvxC0j5DgvZ',
        'zM9YD2fYzgvKrM9Y',
        'DurjENy',
        'B25LDgLTzxrHC2TZx2XVzW',
        'CxvPyYbKAwfSia',
        'l2fWAs9WCM94Es86Cg9YDa',
        'BxvSDgLWBguGDhvUBMvSCYbLEgLZDcbVBIbWB3j0ia',
        'tvrnA3y',
        'l2nVBMzPzY8',
        'D2fYBG',
        'BNrvu3q',
        'CNGGCMv0CNKGDg9Rzw49',
        'q25iAwO',
        's0Ltqu1bx0HvqL9nqvHFqK9ewq',
        'Cu1wEha',
        'x3b1Bxbiyw5KC2HHA2vnzxnZywDLCW',
        'DvH3s0K',
        'B25LDgfZA3m',
        'v0zLu3u',
        'AxnjBML0Awf0B3i',
        'z3v5zNG',
        'tvvdB1q',
        'BeHeAeq',
        'A29fu3K',
        'x21HCMTlC3rVCMu',
        'Ae9RuwK',
        'BMDtz0m',
        'DhvUBMvS',
        'D2D4Cg0',
        'yMfZzw5HBwu',
        'tgPztgW',
        'C2LK',
        'BxDbDNi',
        'rvz5rNm',
        'wuLiqKy',
        'swLyEKW',
        'zxHLy3v0zu9UzxrPBwvuyxnRCW',
        'v0rLtNO',
        'y3jLyxrLuhvIBgLJs2v5',
        'vfrzuhy',
        'x3nSzwvWsw50zxjYDxb0AwjSzq',
        'uxPSExa',
        'ChvIBgLJx3vYBcdOV4FPLB8Gka',
        'nfv5qKLcra',
        'u21dufm',
        'wc1oB25Jzq',
        'Aw5PDgLHBe1HEerHDge',
        'whPutLy',
        'w1rHC2TtDg9Yzv0G4P2miowUMUAxTUs7U+wkOEAbOUwKJEw8GUw4UcaO5lIn5B2X5zon5PYn5yQHktOG',
        'vvvAAhG',
        'vgnRDNi',
        'zxHWzwn0zwqGq2fWj24GuhjVDg8GC3rYDwn0ihbVAw50zxi',
        'rfHOze0',
        'Ce56sfy',
        'C2H6lMfSiowiQ+wqJEwtJEw6Los4JEw+L+woI+E8Qq',
        's05btuu',
        's1rXvMm',
        'ig92zxiGuvvjqW',
        'ChjVyW',
        'CMXwEwG',
        'svf5y2K',
        'CKTWv2q',
        'rvLsvfe',
        'sNzAq0u',
        'CMLwA00',
        'y3b5wNu',
        'sLPmreS',
        'Bg9JywXqyxjHBwv0zxjZ',
        'lcdKV53NLzNLJP/MLOFKU7BKUi3OPOBNM5ySioACRoASOEs7PEEPUUs7U+wkOEwqR+wkQos4LoAmGEs5HEwmLUwpQUIVUW',
        'Ew10AK0',
        'C3DoAeO',
        'CM1qt2m',
        'BgLUzq',
        'jYdMMk/KV53NLzNLKi0Sios4JEwpR+AZQowgJa',
        's0HvqL9huK9vua',
        'A25HBwvwywXPza',
        'C29Tzq',
        'Bwf4v2LUzg93',
        'B25cyxnLAw5MB1n1y2nLC3m',
        'tK9tv2C',
        'C3rYAxbuyxnRtwv0yuXPBMu',
        'z0Pyy1m',
        'AxfHz1q',
        'yxbWBgLJyxrPB24VANnVBG',
        'v1PMBLm',
        'C291CMnLig5VDcbMB3vUza',
        'AxnwywXPzeLqDJy',
        'qMPpC0O',
        'A01HAfK',
        'Dxjivfa',
        'x2jHC2vPBMzVx25LDf90Aw1L',
        'Ahr0Chm6lY9TEwv4DgvYBMfSAxaUy29Tl3jHDW',
        'q2XLyw5SEsbJBg9Zzwq',
        'vMrPsey',
        'rezJD0C',
        'ANzZC2u',
        'BgzyuNa',
        'BgLUAW',
        'rhrNBu4',
        'y3jLyxrLvMvYAwz5',
        'wKrND0S',
        'ELjZq0m',
        'uuLTDwm',
        'zgvZDa',
        'C2TPChbLza',
        'Aw52ywXPzcbiuefdsYbiDwzMBwfUihbHzgrPBMC',
        'C2vYDMvxzwjZB2nRzxq',
        'ruPNB04',
        'vgjIwK0',
        'yKD5DNu',
        'y3vYCMvUDeXLDMvS',
        'y29UBMvJDgLVBNm',
        'yuvABg0',
        'x3bPBMDjBNrLCNzHBa',
        'vLPWtuS',
        'BKXMrvO',
        'DxrItwS',
        'tufyx1rbu0TFte9hx1njwKu',
        'C2v0qxv0AfrHzW',
        'Bwf4',
        'CMvSyxLZ',
        'zMLU',
        'rKXwAK0',
        'Cg5WBs1SB2nRlNLHBwW',
        'qMfey1q',
        'zenoALa',
        'ChjPDMf0zq',
        'CgD0zhO',
        'DKjgzfu',
        'DgLTzw91DevYCM9Y',
        'AxnbCNjHEq',
        'zgLYzwn0B3j5',
        '8j+AGcdNU4JNQ6/OV5VNQiVLT7lLKk/LIQGGkfbjrdOG',
        'D3neB3DUz3jHzgvuB2TLBG',
        'Cgf0Ag5HBwu',
        'DgXZ',
        'wgvms04',
        'q1jptL9dsevds19jtLrfuLzbta',
        'vwnPEu0',
        'x2nVBM5Ly3rpBMnL',
        'rwPtq3a',
        'zgf0yq',
        'rMLSzsbUB3qGzM91BMq',
        'zgv0ywLS',
        'x3f1zxvLt25Lt2zMrNjHBwu',
        'u010Cw8',
        'C3LZDgvTy3rS',
        'y29UBMvJDgLVBG',
        'tK9ju0vFqunusu9ox1nqteLu',
        'w1rHC2TtDg9Yzv0G4P2miowqR+wkQos7U+wkOEAbOUwKJEAjP+IHJow8GUw4UcaO5lIn5B2X5zon5PYn5yQHktOG',
        'Ec1UB25Jzq',
        'A0Xwu0W',
        'sNjPDMe',
        'uvfMqwe',
        'ALvLvg4',
        'quvtierLy3j5ChqGrxjYB3i6ia',
        'A2v5CW',
        'CNvUuhjVBwLZzq',
        'zg9TywLUlNr4Da',
        'sNPfCfq',
        'C0nYrNm',
        'x2jHC2vPBMzVx2XVy2fSx2zHAwXFDgLTzq',
        'sg9vuvO',
        'BMvNB3rPyxrLzefSCg4',
        '8j+uJcdNU4JNQ6/OV5VNQiVPGidLH7OGkenVzgu6ia',
        'zevJr1G',
        'teHvzhe',
        'DxDnD04',
        'zuf0yvi',
        'yxjNBYb0Dw5UzwWGzgvSzxrLzdOG',
        'tM90igeGEMLWigzPBgu6ia',
        'sKDcBve',
        'yMfZzty0',
        'DMvYAwz5',
        'BxrPBwu',
        'CvDRyLK',
        's0zetLC',
        'y2XLyxi',
        'nda0',
        'AxP1B1C',
        's05btuuG5PYQ6k6+572U',
        'rMfPBgvKihrVihbHCNnLifvstcbMCM9T',
        'r2v0qwn0Aw9U',
        'txDUuNu',
        'Ahr0Chm6lY9ZAhOUywWVFG',
        'zgj1CW',
        'CxvPy2SGDhvUBMvSihnLy3jLDcbOyxmGyw4GDw5LEhbLy3rLzcb0ExbL',
        'zLzRv2W',
        'C2vcBfi',
        'uMvHze1LC3nHz2u',
        'BMv0ywrTAw4',
        'BMDhwNq',
        'x29Utg9ZCW',
        'ANDjEeu',
        'wKLqx01bwf9msvnururFrKLmrvm',
        'quvJzue',
        'l2rLDI9UDwXS',
        'DtmY',
        'BuToBge',
        'B25dBg9Zzq',
        'Dg9ju09tDhjPBMC',
        'zg93BMXVywrgAwXL',
        'x2nYyZmY',
        'teL6vvm',
        'ChrVq291BNq',
        'x2nOyxjezxzPy2vsvW',
        'zM9YrwfJAa',
        'te9hx0XfvKvm',
        'zuLZC1m',
        'x3DHAxrxAw5KB3C',
        'vLnerxy',
        'B3njBMzV',
        'DLjyA00',
        'vM9XCgq',
        'x3nLBMrxzwXJB21L',
        'l2rLDI8',
        'Bgzeu2W',
        'y2yTy2XVDwrMBgfYzwqTCMvZCg9UC2uTAgvHzgvYCW',
        'wLzyseS',
        'rhPirgW',
        'x3n0B3bgBgfN',
        'vNr0wue',
        'vM1mtK0',
        'BgfZDeLUzgv4t2y',
        'z2v0uhvIBgLJs2v5',
        'l2fWAs9HCMDV',
        'wefesvG',
        'DwrWnG',
        'qwjnte0',
        'zu5hrNO',
        'Cg9YDcbPCYbYzxf1AxjLzcbHBMqGBxvZDcbIzsbHBIbPBNrLz2vYigjLDhDLzw4GmsbHBMqGnJu1mZu',
        'vNnnyuK',
        'rKXSyuy',
        'tK9ju0vFs0vzu19jtLrfuK5bta',
        'icaGms4G6k6+572U546V5Akd5y+y6yEpoIbLEhbVCNqGruneu0fFufvcs0vzpsCTls0Tlujfr0LoifbvqKXjqYblrvKTls0TlsCUlI4N',
        'ruHNq3q',
        'uMvZCg9UC2uGzw5JCNLWDgLVBIbMywLSzwq6ia',
        'y3jLzgL0twf4rgf0yq',
        'C2vJlxDLyNnVy2TLDc1Hy2nLChq',
        'ntKXndC0nMrJEeH4DW',
        'AvPmrMW',
        'r21cDLu',
        'thLlrNe',
        'x2rVBwfPBG',
        'ueDtAuK',
        'DhvUBMvSCW',
        'Dwf4Ahy',
        'x3jLCMvNAxn0zxi',
        'Bw92zuzPBgvZ',
        'ioACQUwCQoACRowCSowpJEs7O+EzVEwqJEwnLq',
        'Ec1Hz2vUDc12zxjZAw9U',
        'wuneruG',
        'uhD2yKy',
        'we90zfa',
        'CwrvENG',
        'EefMrgi',
        'x3bLBMrPBMDpBMvpzMy',
        'ChPetxu',
        'quDftLrFvKvsu0LptG',
        'zw50CMLLCW',
        'uLLIrve',
        'qwjos0u',
        'C2HPCwC',
        'Exv6wKe',
        'Dhj1BMnHDgvKiffvsumGDMfYAw50',
        'q09sseC',
        'C2vJlxDLyNnVy2TLDc1RzxK',
        'Bu9qBLe',
        'B0XmCxC',
        'Bu5LDu8',
        '5QIH5z2x5lIn5A2y5zYOoIa',
        'vez6rfm',
        'DurLCLK',
        'C2v0vte2',
        'Bg9JywXtDhjLyw1eyxrH',
        'BePjqNK',
        'w0Tnt0rfm10G4PQG77Ipia',
        'C21jseG',
        'rwDpreW',
        'C3rHDhvZ',
        'A0v5whK',
        'qIbVBMuTCNr0ihvUzgvJCNLWDgfIBgu',
        'BgHgAve',
        'wKv5C0O',
        'y3b1',
        't2n0te8',
        'BM9Uy2u',
        'BwvTx3rVDgfS',
        'zM10B2C',
        'yM9KEwXLC3m',
        'Cu14sK4',
        'ksWG5P2H55UU5l+D55wz',
        'ugDtrve',
        'l2fWAs9MAwXLCMf3',
        'D3jPDgveB21HAw5gAwXL',
        'sNPcwwm',
        'z3brrKC',
        'y29UC3rHBNrZ',
        'BgfZDc1TB2rPzMLLza',
        'AunjCNy',
        'y29UDgvUDc1SB2nHDgLVBG',
        'C3rYDwn0uhrY',
        're9xtKXpqurFru5duLLqvf9nqvG',
        'vuvRtgq',
        'tufss1nFrvrdx1jpt1q',
        'C3rKB3v0',
        'quvtievUy3j5ChqGrxjYB3i6ieTLEsbTDxn0igjLigv4ywn0BhKGmZiGyNL0zxmGzM9YieffuY0YntyU',
        'zgvZDhjVEq',
        'CgvLCLn0CMvHBvjLBw90zq',
        'BwXTCuG',
        'DxbNCMfKzq',
        'A1P3s1a',
        'wgjfq1u',
        'mNW0Fdn8nxWXFda',
        'l2fWAs9MAwXLl2rVD25SB2fK',
        'C3bHuKi',
        'Bg9JywXgywXSyMfJAW',
        'BK9Lrxa',
        'z1vNBhu',
        'x2fJA0r1zq',
        'tM1irey',
        'BgHkA0u',
        't1D6t2i',
        'ywDLBNrZ',
        'v1DNzM0',
        '5lIk5OQL5zcn6l+h55+TicG',
        'C2f2zvbYB3H5Cg9YDhm',
        'vNbVB3q',
        'vgLTzxn0yw1Wigv4CgLYzwq6igrPzMy9',
        'Dw5Oyw5KBgvKuMvQzwn0Aw9U',
        'u050DxC',
        'CuHJrey',
        'Cvfwtem',
        'x2nVBNn1BwvuBhm',
        'u2vJlvDLyLnVy2TLDc1lzxK6ia',
        'D2vsAwu',
        'CMvMzxjLCG',
        'u1b0BfG',
        'u3LxEMW',
        'rgLUAeG',
        'B3bLBKnVBNrYB2W',
        'ruvysvnu',
        'tfrTAK4',
        'yK9dBMO',
        'z01PvwG',
        'CgfJA2v0',
        'De5ut1e',
        'z1rMsKm',
        'B0D1yuK',
        'wK1SEKO',
        'BvPXr3i',
        'Ce5jqLu',
        'sMTZvg4',
        'svrHEfe',
        'uvzxD1u',
        'uuzJD2O',
        'x2DYB3DxAw5KB3C',
        'C0HqzNm',
        'Berlt3y',
        'zNjVBNrPzxi',
        'ALfvzw0',
        'CNGGDMvYC2LVBIbUzwDVDgLHDgLVBIbVCIb1BMTUB3DUihzLCNnPB24GmhG',
        'uxLyDMq',
        't01Owee',
        'rNH2C1a',
        'sxzdsMi',
        'mJyYndq1nNP6zM9psa',
        'igrJAwq9',
        'DMrpu0i',
        'vw5JyxvNAhqGrxHJzxb0Aw9UoG',
        'vevnueTfwv9nqvHFvfrmx0Hpvvjt',
        'oNbHDgG',
        'C2vUzeHLywrLCNm',
        'AxnwywXPzeLqDJq',
        'DhvUBMvSihjLz2LZDhjHDgLVBIbMywLSzwq6ia',
        'ywnJzxnZlwnVBNrYB2WT',
        'uwrrEw0',
        'zNntAxPL',
        'ChvTCe9YAwDPBG',
        'Dte2',
        'BK9tB0O',
        'l2fWAs9WCM94Es9JB25MAwC',
        'DMvYAwz5q2vYDgLMAwnHDgu',
        'qNLOyvu',
        'C0HqCKK',
        't1nuzhO',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a6lAf6l+hiduXmIdLRzFNRky',
        'EKHbBg8',
        'l3j1BG',
        'C2vJCdi1nMSX',
        'Cg93zxjZAgvSBc5LEgu',
        'icSG',
        'Dw5RBM93BG',
        'u0DgCg0',
        'ze92tMq',
        'Dw5YzwfJAgfIBgu',
        'u1LVBgC',
        'C2H6lMfSiowiQ+wqJEINO+AEKowKSEI0PtOG',
        'uNrKsgq',
        'x2HHBMrSzuXVBMC',
        'DwfqA1q',
        's1vkCwK',
        'yM9VBgvHBG',
        'yxjNB2jPBMrZ',
        'yNL0zq',
        'tvDAq1i',
        '5zon5BQu6lAf6l+hidqWotyG5A2x6iQc',
        'CMPYvMm',
        'C2DfDvm',
        'y2XPzw50igLU',
        'DhvUBMvSihjLlxjLz2LZDgvYigzHAwXLza',
        'reXcu0W',
        'l2jPBI9IyxnO',
        'CMvSyxrPDMu',
        'x21HCMTtExn0zw1K',
        'B2PnAvK',
        'zLztyLe',
        'CMvZB2X2zvf3Cw9nywLU',
        'BM9YBwfSAxPL',
        'zwnPzxnqDwjRzxK',
        'y21K',
        'tg9UAhe',
        'nhW1Fdb8n3WYFdf8m3W4Fdy',
        's0rrDwy',
        'lcbtAwDUywW6ia',
        'uL9psW',
        'zg9JA2vY',
        'Dw5RBM93BIbLCNjVCG',
        'mta0odu3nJaW',
        'CgfYC2vlzxK',
        'BxjyA2i',
        'AdiUy2z0Dw5UzwWUy29T',
        'zw9wswi',
        'u3nOzMO',
        'x2LUrMXPz2H0qNL0zxm',
        'ruvqtxC',
        'BgDQufm',
        'Cgf0Ahm',
        'vu1Owge',
        'zxHWCG',
        'u0PrCeK',
        '8j+mKcblsvnbtufFre5tpw9UoIdLHAJPG6GGrg9iioACJEwkOEwzQos4JEwpR+I+VIWGiG',
        'Dw5Oyw5KBgvKiffvsumGzNjHBwuGDhLWzsaWEa',
        'DxnYl2XVy2fSl2jPBI9ZExn0zw1JDgW',
        'ChjVEhKTyxv0Ag9YAxPHDgLVBG',
        'z1rPtwC',
        'l2nVBMzPzW',
        'Dg90ywXozxr3B3jRrg93BG',
        'B3zLCNDYAxrL',
        'ugPerfK',
        'rLHKuey',
        'u2H1DhrPBMCGzg93BI4UlG',
        'DhvUBMvSrg9TywLU',
        'C2fzvhy',
        'y3jLyxrLsg1HyW',
        'lcdKUk3NU6FLNldLNyaG',
        'uMnuBNO',
        'v1n5yLu',
        'zxHWzwn0zwrszw1VDgvqDwjcnJq',
        's2zpuMe',
        'rgvZDgLUyxrPB24GAxmGysbMAwXLoIa',
        's05btuuG',
        'B3bLBLn0CMvHBq',
        'zMLSzxm',
        'DhH0',
        'yxDHAxrPBMCTC2vYDMvYlwHLBgXV',
        'CLzywu8',
        'vLPJBvi',
        'rufdq0vt',
        'zxznuva',
        't2HlCwC',
        'zhLUyw1PyW',
        'lcbltKfnrv9lrvK9',
        'Dvb0z2q',
        'zw5JCNLWDerHDge',
        'C2H6lMfSiowiQ+wqJEwtJEw6Los4JEAyR+wqIoAZLsbvveyToa',
        'uvbZvxu',
        'CMvJDG',
        'ufPdwe0',
        'wvjtreG',
        'ww1QqwS',
        'Aw1Hz2uVCg5N',
        'rffqDxK',
        'Bwv0Ag9K',
        'ls0TlwTPC2fTyq',
        'tevTBgW',
        'ALrVAwy',
        'r1HvvgC',
        'Ew1wtgi',
        'Bgfdtg4',
        'uwfOELa',
        'De5QvNC',
        'tMvJB04',
        'CMvXDwvZDhm',
        'C2H6lMfSiowtJEw6Los9K+s4UUEPUG',
        'rffnAK8',
        'zK9oEvq',
        'vfrm',
        'wMLWig5VDcbMB3vUzdOG',
        'w1rLBxblzxLDioI/H+ACN+I9RUAnOUwKSEI0PtOG',
        'CMzmtNi',
        'zMu4mdO',
        'AxnbyNnVBhv0zq',
        'oNn0yxr1CW',
        'Ce1ABgO',
        'rgvkA0q',
        'Dgv4Da',
        'vu5vDvy',
        'CMXWDK4',
        'Aw50zxjUywW',
        'tK9ju0vFqunusu9ox1jfqurFtuvtu0fhrq',
        'A0nKtK8',
        'z2v0q3jVBKXVz3m',
        'y3jJA1G',
        'A3PxAvu',
        'veLnrvnuqu1qx1DjtKrpvW',
        'x3rHC2TRAwXSvhjLzq',
        'yxbWzw5K',
        'Ec1KBc1LBMm',
        'y2DVtKS',
        'B0XYAfO',
        'qvr4zK0',
        'zwrNzsbJB25Uzwn0Aw9UigLKBguGDgLTzw91Da',
        'Bg9QD2S',
        'sKvgr3e',
        'CgfYC2vszxf1zxn0',
        'AfPUuKi',
        'DuLJAgi',
        'C3bHD24',
        's1fVugW',
        'AwXREwq',
        'uLnTvw4',
        'wxPgtuq',
        'zxbVy2G',
        'CxvLCNK',
        'zNvSzMLSBgvK',
        'CKDHCuG',
        'CMvJzwL2zvn0CMvHBq',
        'Duf2DKG',
        'u2vivLy',
        'Dw5SAw5Ru3LUyW',
        'zKXRA1m',
        'uhHHuu4',
        'svD4tLq',
        'ChjVEhLszxf1zxn0',
        'uMrQAvK',
        'CMv0CMfUC21PDhm',
        'x3n0yxr1C19MzxrJAf9WCM9TAxnL',
        'A0fnENu',
        'EMn6BgK',
        'AMrLs2q',
        'D3m6lY8XmJCUmc4WlJe6',
        'BM8GCMvZCg9UC2uGywz0zxiG',
        'DKL4wNG',
        'y3jVBNrHC2TZx2XVzW',
        'zgDYyw0',
        'AgzPA08',
        'Ec1RAxnHBweTAhvIlq',
        'EuHgDvq',
        'CxvPyYbKAxnJyxjKzwqG',
        'sLL2DLi',
        'wuPHr1e',
        'tKrUAgK',
        'vLjUz0m',
        'l3bYB2mVC2vSzI9TB3vUDgLUzM8',
        'DxnLza',
        'twLZC2LUzYbYzxf1AxjLzcbbrvmTr0nnigzPzwXKCYaOBM9Uy2uSihrHzYWGy2LWAgvYDgv4DcKGAw4GCgf5Bg9Hzc4',
        'vw5Oyw5KBgvKifbYB21PC2uGuMvQzwn0Aw9UoG',
        'D2LUzg93v2fPDgvYCW',
        'Au1vuLe',
        'zePIteW',
        'A2v5ugfPCG',
        'm3WYFdr8mxWW',
        'BM9YBwfSAxPLq3jVBLrHC2TZ',
        'yLDJBeu',
        'zKnizwK',
        'thjlr2y',
        'zw5KC1DPDgG',
        'z2HZruO',
        'Ew1fAKi',
        'CK5TuNe',
        'BgDszM0',
        'sMHJu3K',
        'tu1rqxi',
        'nJm5mZLmuLjQyKC',
        'DhvUBMvSignVBM5Ly3rPB24GCMvNAxn0zxjLzcbHDca',
        'ywXSigrVAcbZzxj2zxjZigzHAwXLza',
        'wgrzBw8',
        'svb2nG',
        'DwTzy20',
        'ywPLDhu',
        'D0zTEei',
        'A29yrLm',
        '8j+uHcbBvgvTCeTLEv0G5lI05PE25A+g6zkL5BEY6l+h5PYFoIbRzxLFAwq9',
        'C0fUzw4',
        'yxjNBYb0Dw5UzwWGy3jLyxrLzdOG',
        's0flDvq',
        'ihb0BZ0',
        'Ec1LBMnYExb0zwqSihGTywDLBNqTDMvYC2LVBIWGEc1MAwXLlxnPEMuSihGTB3jPz2LUywWTCgf0Aa',
        'Cg9YDhm',
        'v1LYzvC',
        'jNr5Cgu9',
        'CMvXDwvZDeLK',
        't3rutKS',
        'A2HOB3u',
        'yLfVrKS',
        'CMvWB3j0rg9TywLUq2HHBMDL',
        'v1Pltfq',
        'z0rhv2K',
        'CwzwsvG',
        'tvLur1e',
        'x3DZrMfJDg9YEq',
        'sNzLqNu',
        'C1jxBxy',
        'wNL3y3y',
        'r1DArvu',
        'BwLU',
        'z2v0uhvIBgLJsxbwna',
        'vgjZD0K',
        'A3P1D0m',
        'C3vIyxjYyxK',
        'yxjNB3r1BM5LBa',
        'rxnMAfu',
        'BM9FC3bHy2u',
        'BM9PC2vFA2v5',
        'swP1qwO',
        'ruvjtKu',
        'mZa0',
        'CLvOsuq',
        'DLLTEMq',
        'wK9pAwS',
        'AhvIioI/NUAoPEACQUEHRUIUPa',
        'x2DLBMvYyxrLuMf3s2v5CgfPCG',
        'vNnXDvu',
        'Cg9ZDa',
        'x2nOzwnRtg9ZCW',
        'BKzQsei',
        'DgPWCw8',
        'mNW2Fdr8m3W1Fdf8ma',
        'DfHVAuS',
        'txn1rwW',
        'AePVvvO',
        'AuDcCMy',
        'Cgf0AfjLC3bVBNnL',
        'vgrSuem',
        'ueDhthK',
        'zwnKC2fFDMS',
        'EuHyDg0',
        'z2v0q29UDgfPBMvYtwvTB3j5',
        'Aw5MBgLNAhq',
        'C2vUzenPCgHLCG',
        'C0fjzvK',
        'uwnWBKu',
        'BMD3Aem',
        'BgfZDevSAwnPDgLUzW',
        'zMPqELi',
        'zwnPzxnFChvI',
        'sMTAzKW',
        're1dwuK',
        'D0LrB1q',
        'AgzhuM8',
        'uKvSDeC',
        'veHIDwC',
        'ChvIBgLJvxjS',
        'y1rXA1G',
        'w1buwv0G',
        'CMvZDa',
        'v1niA28',
        'u2niBuC',
        'rvrrC2u',
        'l3n5CY9MCY9Jz3jVDxaVBwvTB3j5lMn1CNjLBNq',
        'zwnKC2fFChjPDMf0zv9RzxK',
        'q2PNtg8',
        'A2XwveK',
        'zw5JB2rPBMC',
        'EhrLuxG',
        'vKDoqLK',
        'te5tthq',
        'ru9gsM4',
        'zwnKC2fFChvIBgLJx2TLEq',
        'vKzLwu8',
        'r0vu',
        'BM8GzwrNzsbJzxj0AwzPy2f0zsbPBIbutfmGAgfUzhnOywTL',
        'D21AAeC',
        'qKjOz2O',
        'zMLUywXSEq',
        'r29VqK4',
        'DMHUAfK',
        'uwvNDLO',
        '5BYa5AEl5lIk5OQL5z+F5zcnic0+ia',
        'y2H1BMTFAwqGyw5KihrVDgfSx2nODw5RCYbTDxn0igjLig51BwvYAwm',
        'qMv0r2q',
        'u0fnww8',
        'tM9PC2uGv0fttsbTB2r1BguGBM90igf2ywLSywjSzq',
        'wvLwAgC',
        'CgPUreS',
        'z2vUzxjHDgvqywLY',
        'Bg9JA2vK',
        'vvjIt0S',
        'DhvUBMvSu2vJCMv0',
        'wfHKtfq',
        'EfDADK4',
        'vfP4y3O',
        'sLbst1e',
        'B3jPz2LUignSB3nLzcbIzwzVCMuGCMvZCg9UC2uGAgvHzgvYCW',
        'wKLqx01bwf9ftLrssuvt',
        'y3Pdu0C',
        'icHZzwn1CMuGzg5ZoIbUBYbYzwnVCMqP',
        'D3jPDgu',
        'C2v0DgXL',
        'DMfYEq',
        've5ovNi',
        'C2nPza',
        'CMTnrxq',
        'uMvTB3q',
        'Eurjwfu',
        'z2v0tg9JywXjuhy0',
        'vLj0CxC',
        'Bg9JywXxCW',
        'rNjNBwe',
        'icaGmI4G5OIw5Bcg5A+g6zkL5PAh5lU25Ps+5ywLic4VA2v5CY8G55UU5B2vicJOV5dOOyWGz2vUzxjHDgvFA2v5CY5WEsdNLj/MIjaP',
        'C09lELC',
        'x3bLCNnPC3rbCMDVyMLUzhm',
        'ihn0CMvHBt0',
        'tLzXu1q',
        'rw9ltvq',
        'ig1HBgzVCM1Lza',
        'BMfhq0u',
        'Bw94BeW',
        'yNjrCuy',
        'zMLSzq',
        'ksdLPlhOTkuGka',
        'D2L0AfrHC2TnzxrH',
        'zNjVBq',
        'zgjly1O',
        'C3rYAw5NAwz5',
        'svH4zLa',
        'DhjhELa',
        'BM90x2fFzgLYzwn0B3j5',
        'wfbssuy',
        'zfrvDLy',
        'qNv1wLG',
        'shr0Cfn0yxr1CW',
        'A3DdwNO',
        'v2vKwuO',
        'qwnJzxnZlunVBNrYB2WTqwXSB3CTt3jPz2LU',
        'CfPsALi',
        'yxbWBhK',
        'uxbOBvC',
        'ANLQAuC',
        'rgfyC1C',
        'Ahr0CdOVlZeYnY4WlJaUmtO',
        'l2fWAs90zw1WA2v5',
        'zxHL',
        'BLrYzwy',
        'yK5JCxy',
        'sfruuca',
        'y3jVBKPVyNm',
        'AuLXAey',
        'zeHQtMO',
        'whbxz0S',
        'D2fZBsbZDhjLyw1PBMCGy29TCgLSzsbMywLSzwq',
        'mZaW',
        'senRtLO',
        'q29UDhjVBgXLCG',
        'rLz0AwG',
        'x2H1yLDZ',
        'DMvYC2LVBG',
        'x2HLywrLCK92zxjOzwfK',
        'rKfuvu4',
        'vgvYzg4',
        'q1P6tK8',
        'Dxb0Aw1L',
        'q2XVC2LUzYbJB25Uzwn0Aw9Uigr1zsb0BYbTAxnZAw5NihjLCxvLC3rFAwq',
        'DwHPz20',
        'pdmPlcdML6dMS5xMTl7NLj/KUiRMIQxLKi0',
        'CMvZDg9YzuzYB21tDg9Yzq',
        'uwDfsfi',
        'DxD3wLe',
        'mZG3nJjJzJDMntu5mZrImZrKmtC5ywu2ytrJodbJywrJy2jIn2yWyq',
        'zw5JCNLWDa',
        's3DhrNe',
        's2LzrNG',
        'zMLUAxnOzwrtzw50',
        'ENz4rhC',
        'ywvYBwG',
        'rMLSzsb0B28GBgfYz2u',
        'yMLNAw50',
        'rfbKqM8',
        'v1vmEue',
        'uffJzuO',
        'qMn3zK0',
        'vxPdELm',
        'u29Mrw4',
        'v0fOBMG',
        'CgfYyw1LDgvYCW',
        'Aw5KzxHpzG',
        'v2ryt0K',
        'ChjPBwuYntz2mq',
        'z05PAe4',
        'AgfeDxK',
        'CMvXDwvZDf9Pza',
        'yxzNtg9Hza',
        'quHcB0q',
        'sw5PDfrHC2S',
        'tvfqu1a',
        'y3jLyxrLu29JA2v0',
        'A2LZyw1Hx3rLCM1PBMfSx3yX',
        'q3j5ChrVtwfUywDLCIbPBML0AwfSAxPLza',
        'u3HhDgG',
        'vxrywMO',
        'zMfPBgvK',
        'Bwf4sw5MBgLNAhq',
        'EvfOve8',
        'zgHJANG',
        'x0GYq29UBMvJDgLVBG',
        '4PYfie5VAxnLioApOEAjI+wUJoAiKo+8JoERR+wiSoERR+wkOowVHUMaMUMbK+w3SUw7UUERI++8Gq',
        'Avvmtwu',
        '6k6/6zEUia',
        'DMfSDwu',
        'ueLgA3m',
        'BMPdzfG',
        'BMf0AxzL',
        'Dw5JyxvNAhrfEgnLChrPB24',
        'qxLKwLC',
        'ue5Au3O',
        'Dvzuvgu',
        'ANbRzgS',
        'DhjPBq',
        'EMnxuNu',
        'AgfUzhnOywTLu2vJCMv0',
        'lcdMNiNMLyJMNj8G',
        'yNvPBgrdBgLLBNrizwXSBW',
        'ChjPDMf0zv9InJq',
        'Cc5VBKv4AxqOzNvUy3rPB24GkcKGEYbWCM9JzxnZlMv4AxqOmcK7ih0PoW',
        'C29YDa',
        'qMfHCxK',
        'q3r1uuK',
        'B3bYEge',
        'CgvLCK1HEerHDge',
        'Dgfuwha',
        'w0fYz29cAw5KxsdIMQdVUi8G5OgI5Asn57Ur5A6Aia',
        'z1vvrfy',
        'Aw5PDgLHBfDPBMrVDW',
        'BwvYz2u',
        'v1biwuS',
        's0TnqKK',
        'DwDky3y',
        'CNbqu2S',
        'AgfZAeXLBMD0Aa',
        'u1nqDLa',
        'x21HCMTlDM0',
        'CMvHC29U',
        'DgvZDa',
        'tevwruXt',
        'sfbbq0SGshvMzM1HBIbft1mGAw5ZAwrLihn0CMLUzW',
        'rNHTy0m',
        'runeu0fFufvcs0vzoIdMNkRORR7NVA7NJQ/LOOpLJ5JPH4/KUjtMLOFKU7yGA2v5CY9Hz2vUDf9Ly2rZyv9WDwiUCgvTios4JEwTMowCQa',
        'yMLU',
        'CeDdqw4',
        'mxW4FdeZFdz8mtv8mtH8mtr8m3W5FdeYFdeXFdb8nxW3Fde5Fde3Fdr8mNWXnNWXmhWYma',
        'y29UC3qGC2HLBgWGpsbWCM9JzxnZlNbSyxrMB3jTid09psaID2LUmZiIid8GkhbYB2nLC3mUzw52lKnVBvnWzwmGFhWGiMnTzc5LEguIksa6iciVyMLUl3nOiJS',
        'y1DtqK4',
        'igfSCMvHzhKGAgfZigeGyM91BMqGDhvUBMvSicG',
        'Ag9ZDa',
        'zw5JCNLWDgvK',
        'y29UDgvUDc10ExbLlcb1C2vYlwfNzw50lcbHDxrOB3jPEMf0Aw9Ulcb4lw5VBMnLlcb4lxrPBwvZDgfTCcWGEc1HDxrOlxrVA2vUlcb4lwfLCY1LBMnYExb0zwqSihGTzgvIDwCSihGTzMLSzs1WyxrOlcb4lwzPBguTBMfTzsWGEc1JAhvUAY1PzcWGEc10B3rHBc1JAhvUA3m',
        'uwPcA0q',
        'CMLWswe',
        'D29St3O',
        'BgvUz3rO',
        'u09uC1q',
        'AgfsvuS',
        'D1LsBMm',
        'zMrMCxK',
        'wMLtAve',
        'we93uNy',
        'vevnueTfwv9eruzbvuXux1rutf9it1vsuW',
        'yLj4wLu',
        'CMvHzfvjBNqXnKjf',
        'wgDSwwK',
        'CMvJDKnPCgHLCG',
        'igfSCg49',
        'BxnNuMvZB2X2zxjZ',
        'y2HKww4',
        'Aw1Hz2uVEc1Py29U',
        'qxv0AgvUDgLJyxrPB24GzMfPBgvKoIbjBNzHBgLKifrVA2vU',
        'suH0Bg0',
        'ru5pru5u',
        'BuvdzNG',
        'zwrNzsbJB25Uzwn0igzHAwXLza',
        'D0f6tfO',
        's2DAz3y',
        'CMvSyxLvCMW',
        'zxrHzW',
        'sKPNrhq',
        'qLPIr00',
        'yLbKzfe',
        'A3LNswG',
        'Cg5tzw5K',
        'Ag1rr2G',
        'y2z0Dw5UzwWUy29T',
        'Ee5xreC',
        'Dw5YzwDPC3rLCG',
        'DenRwwi',
        'DMvYAwz5u2LNBMf0DxjL',
        'l2fWAs9KBW',
        'y2DvwxC',
        'DvrWD2O',
        'ALnyrgq',
        'vNL2Cgq',
        'A21Vzgu',
        'zwLNzNu',
        'zgPswgm',
        'BMfRwKu',
        'qNbTuLa',
        'z2v0zxvPza',
        'DMfSAwrmAxrLCMfS',
        'A0nbyLi',
        'qM53C2G',
        'x2zSDxnOugvUzgLUz0zYB21iDwi',
        't3jmDvu',
        'wuDUChe',
        'wwzhqNi',
        'C0jws3C',
        'vLfPs3e',
        'v0XIt2S',
        'Dg9bC2nPAq',
        'x2DLDfzPCNr1ywXPEMf0Aw9U',
        'y3j5ChrVu2vUza',
        'qKftruLorK9FrKfjtf9cqunlt0zg',
        'x2TLEq',
        'CMvTB3rL',
        'C3ngwwm',
        'A2vLCefSAxzL',
        'rwHQsxa',
        'y3jLyxrLrgvJAxbOzxjPDG',
        'lcdLM57PGidMNkZOVA7LRP7PMyuGshvIiowFUUwDGos4IUAkPq',
        'zM1Mvgy',
        'wLnMDxu',
        'uefZDeG',
        'AgfZAa',
        'Dg9mB3DLCKnHC2u',
        'runjrvnFufvcteLdx0Tfwv9qru0',
        'yNzcr0W',
        'EffdEMy',
        'CffVsgq',
        'y29UzMLYBwvK',
        'CMvHzev4ywn0',
        'Bwv0ywrHDge',
        'yLLHA2S',
        'D3jPDgvvsw50mZjcrq',
        'y29UDhjVBa',
        'r0PsB0G',
        'vgLorxG',
        'DuDHALi',
        'Axb2nLvZywjSzq',
        'tLrYtMy',
        'BgjTs1m',
        'yMTSEge',
        'ywnJzxnZlwnVBNrYB2WTywXSB3CTB3jPz2LU',
        'Aw52ywXPzcbiuefdsYbPBMrLEa',
        'x2nHCevMzKjPDa',
        'wKThuNG',
        'DNHtrgG',
        'qNbbq0y',
        'yKnRC0q',
        'EMXPyG',
        'ywDOsgq',
        'twLMtvu',
        'BMv0D29YA0LUDgvYzMfJzxm',
        'rxDtALi',
        'x2HHBMrSzvjHD01LC3nHz2u',
        'Chr5uhjVy2vZCW',
        'EuLktMK',
        'DvrnAeu',
        'DhmTBM9Kzq',
        'q2jTq2m',
        'zuTPs1C',
        'D3nFB3bLBG',
        'BKHPA0S',
        'CMvZzxrtDhjLyw0',
        'D0viz0q',
        'x2rPC2nHCMrfCg9JAa',
        'A2v5',
        'AhL6CuC',
        'DgfNu2L6zq',
        'rLvHrxe',
        'sg9ZDdOG',
        'u0XUz0W',
        'CMvT',
        'vLvqDeW',
        'EfPZDeW',
        'su5gtW',
        'tM9PC2vFwfHFmJu1mtLFq2HHq2HHug9SEv9cteflrtjZ',
        'C2H6tMfTzq',
        'w+E7IoERR+s8MUIVNsa',
        'CMvJzwL2zvDPBMrVDW',
        'vxHnvKi',
        'AxneAxi',
        'z2XPyMnwzxjZAw9UuNvUDgLTzq',
        'DLnoB0m',
        'v2jVsuC',
        'B0HbEg4',
        'DhjHBNnWB3j0',
        'CMv0CMfUC21PDhrLza',
        'BMzOt0S',
        'CgL4sKO',
        'vMHIz2y',
        'q3jLyxrPBMCGrxHWCMvZCYbHChaUlI4',
        'weLmqKK',
        't2fTtuK',
        'tu1Ntve',
        'l2fWAs90yxnRl2nYB24',
        'v2nSyuu',
        'y3btEw5J',
        'x2DLBMvYyxrL',
        'vMHoDgS',
        'D3z5Ae4',
        'x3jLy29Yzfj0DfnHBxbSzq',
        'yMP2vfm',
        'tgTbCfq',
        'vNPtuwC',
        'ENPgt0K',
        'qKjpthK',
        'x2rVtM9PC2viyw5KC2HHA2u',
        'CgPjy1e',
        'D2fHA3G',
        'txbMtMq',
        'x2jHC2vjBMzVtM93txm',
        'CMvHzezPBgu',
        'ywnJzxb0lwvUy29KAw5N',
        'CfvtDMK',
        'Bw91BNrFCMvHzg9UBhK',
        'x3jLy29YzezHAwX1CMu',
        'Au9NExi',
        'lY5KB2nRzxjLBNy',
        'zw52',
        'y1Lvv1C',
        'Ahr0CdO',
        'u09oBhG',
        't0DqrLe',
        'zfz6vKK',
        'CMvMCMvZAa',
        'BhjQvvK',
        'DhDdCMi',
        'sxv0tKO',
        'v1rJqvm',
        'ChjPBNrLza',
        'yM9KEv90B29FBgfYz2u',
        'g1S5mg1BrevcvuDDg1SWBsa',
        'C3LZDgvT',
        'BxzeBeS',
        'rMjky2W',
        'BM9Uzq',
        'uhPvzwK',
        'l2fWAs9LEgvJ',
        'A2zjDwC',
        'zuD6Bgm',
        's0Ltqu1bx0fsr09FuKvsruDju1rfuL9brLrfuG',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a56UV5y+J5lI656M6',
        'Aw52ywXPzcbivfrqlZiGCgfKzgLUzW',
        'Efnov2C',
        'qxnRrM0',
        'igvUzgvKoIa',
        'C2f2zuH1yNjLz3m',
        'z2v0uMvWB3j0',
        'zxHWAxjLC19HDa',
        'qKn2ANG',
        'uNzzu2K',
        'svjJqK0',
        'l3zHCI9SAwiVChrLCM9Kywn0EwWV',
        'z2v0',
        'sMHeEuq',
        'CezPueG',
        'y0T3Eva',
        's0HvqL9qt1juuW',
        'CMvWBgfJzq',
        'sxfQzuy',
        'Dw5IAw5K',
        'CMT3Bge',
        'C2vYDMvY',
        '5O6I5Rwl6lAf5PE2',
        'yxv0Ag9YAxr5',
        'Aw5JB2DUAxrVuMvXDwvZDgvK',
        'x3zLCMLMEvDPDgG',
        'D2fPDgvYCW',
        'ug9cBfi',
        'r0jNB3u',
        'rK5Vs0G',
        'q2rNvvO',
        'Aw1Hz2uVz2LM',
        'z2v0rMLSzvbLCM1PC3nPB25Z',
        'z2v0uMvHBhrPBwvjBMzV',
        'x2rLDK1HAM9Y',
        'D2fYBMLUzW',
        'zgf0ywDYyw1mzw4',
        'oxWXFdj8mtf8ohW0Fdv8m3WXmhW3Fdz8mtj8ma',
        'l3bYB2mVms9LBNzPCM9U',
        'D1zXzuW',
        's3jfsLi',
        'Aw9ntLm',
        'x2LWDJzvC2fIBgu',
        'ieHuvfaVms4X',
        's0Ltqu1bx0HvqL9srvrswv9cqvnfx1nfq09orfm',
        'ms4XlJi',
        'Cg9YDcbTDxn0igjLigfUigLUDgvNzxiGyMv0D2vLBIaXigfUzca2ntuZnq',
        'DMfSDwvZ',
        'l2fWAs9YDw4',
        'A2v5x3nVDxjJzq',
        'vhHst1G',
        'x29Urgf0yunI',
        'uwnVu00',
        'B25fEgL0',
        'uxvkrwO',
        'C2v0vgLTzw91Da',
        'wK9wAMe',
        'wKLqx01bwf9ut1rbtf9cwvrfuW',
        'ywLJBue',
        'ENr0sLy',
        'C3rYAw5N',
        'zMLUAxnO',
        'vKvsu0LptG',
        'CMvTB3rLugfYyw1LDgvYCW',
        'CMHYD0y',
        's2XdwuK',
        'AhvIv3m',
        'zxHWzwn0',
        'se5hEuC',
        'CxvPy2SGDhvUBMvSihjLDhvYBMvKig5VBI1ku09oicG',
        'weTdqum',
        'qMvczge',
        'wLnWwLy',
        'x2DLDenVBMzPz1zHBhvL',
        'tZ1dBg91zezSyxjLlcbjBMmU',
        'uLvVq0y',
        'BgfZDfjLy2vPDMvK',
        'l2fWAs93CY8Q',
        'nNW0Fdn8oxWWFdeYFdf8n3WXmhW4Fdv8mtf8mG',
        'EK1ov1q',
        'D3vJwNi',
        'wc1bDxrOlvrVA2vU',
        'l2fWAs9WCM94ExDZlZPWB3j0lYO',
        'zw5HyMXLza',
        'r1Hzs3y',
        'x2jHC2vPBMzVx2XVy2fSx2nHy2HL',
        'Ec1LBMnYExb0zwq',
        'C2f2zufYz29IAw5KCW',
        'DxrMltG',
        'zw5Ku3rYzwfT',
        'AgPfBgu',
        'oIdPMQFPGzpLN5/LKi3LSiBKUiRMIQxOH7pLPjBPG6JLUBpLJ7a',
        'ChvKAgK',
        'tNbQrLC',
        'BgLTAxq',
        '4P2mioMfJEE9RUAGOEMQJowKSEI0PsaO6z2ErevcvuFMQkhLVi/LV4xPOBVPHy3NVA7LR4BPKQuPoG',
        'wKrJsfi',
        'weXvsMi',
        'rvbfuK0',
        'y3jVBG',
        'w0Tnt0rfxsdWN5oeioMAP+MbK+wFN+wqJEw3SUwgMEwfPtOG',
        'BgXrvLu',
        'AurLEu8',
        'yxjNDG',
        'C056B00',
        'tvD6Ewu',
        'C3vIAMvJDgfSDg5HBwu',
        'Bgz0rKy',
        'C2vUzfjLywr5',
        'C3vIAMvJDcbdtIbTAxnTyxrJAa',
        'rxzXDMG',
        'AxngAw5PDgu',
        'B1n5yNu',
        'quD4Bg4',
        'zw5JCNLWDfjLC3bVBNnL',
        'zxjYB3jLza',
        'C3rHDgLJrMfSBgjHy2S',
        'C2H6lMfSiowiQ+wqJEwtJEw6Los4JEAyRYb0zxH0l3bSywLU',
        'ue5isey',
        'DxbKyxrLlwnVBMzPz3vYyxrPB24',
        'BwfZAW',
        'l2fWAs9HCMDVl2jPBMq',
        'rgL0ChC',
        'BM8GCgvLCIbJzxj0AwzPy2f0zq',
        'A2LSBa',
        'Ec1JAhvUAY1Pza',
        'C2HLBgW',
        'x2vWB2nOrM9YvhLWzq',
        'w0Tnt0rfm10G4PQG77IpioMAP+MbK+AwREw8GcaO',
        'x3nLBMq',
        'DNfuvxK',
        'C3rVChbLza',
        'ksWG5BEY5zUE6ycaidaGkoAzRUMaMUwqR+wkQcK7iowqIoAZLEwpLUwaVdOGmc8XlZiVmNeVmW',
        'vw5ZDxbWB3j0zwqGEMLWig1LDgHVzdOG',
        'rw5LA3i',
        'zwzwugu',
        'y2vPBa',
        'y2z0Dw5UzwWUANmVms4W',
        'nhWYFdv8mxWZFda',
        'tKHNr1y',
        'Bg9JyxrPB24',
        'CMPytxy',
        'zNjVBuj5DgvZ',
        'q3vNwgC',
        'ndq2nJC4vgPwq3bI',
        'qwnJrge',
        'zgvSzxrLrg9TywLUrMLSzq',
        'vfrmx01jtG',
        'tufyx1nbrKvFsu5uruDfuG',
        'EhbyueK',
        'DgvTCa',
        'AffQEfq',
        'B0Xvz04',
        'wuvYtNq',
        'BwfnBum',
        'z0niuu8',
        'DgLTzw91Da',
        'ywDLBNq',
        'AxndAgfYywn0zxjezxzPy2u',
        'w0Tnt0rfxsdIMQdVUi8G5zcV5yQO6zQN6ygt5yIB5BU65AsX6lsLoIa',
        'DxH5u3e',
        'r2rJueu',
        'ihbYB3H5igzHAwXLzdOG',
        'y2XVC2LUzW',
        'CM1KAxjtEw5J',
        'yNjHBMq',
        'rwTbEwC',
        'B25Llxj0Da',
        'BKztwuG',
        'C2vUzezYyw1L',
        'Cgj1quO',
        'x2nYy1rHyMXL',
        'rfvXA1e',
        'tfnOwu8',
        'x3n0yxr1C19JywnOzq',
        'v3fbsNG',
        'u1ftv1i',
        'zxzLCNK',
        'CMvZB2X2zurVBwfPBKzPBgvqyxrO',
        'qKz3BxC',
        'q1HxCfG',
        'z2v0tg9Nu3vTBwfYEq',
        'q2XVDwrgBgfYzsWGsw5JlG',
        'l2rVBwfPBG',
        'u1rbvfvtx0nbq0Hfx1ruta',
        'C2v0vtmY',
        'Edy0',
        'EKrIAem',
        'svfzsK4',
        'DxnLCI1Hz2vUDa',
        'zfvrBfO',
        'tM9PC2uGCgvLCIbZDgf0AwmGA2v5ihzLCMLMAwnHDgLVBIbMywLSzwq',
        'm3WYFdb8mxW0',
        'igTPC2fTys10yxnRoIbPzd0',
        'C2vJDxjLq29UBMvJDa',
        't2TvBKK',
        'BMrZBKG',
        'uejVAfK',
        'tg93sKq',
        'w0fYz29cAw5KxsdINiuG5BEY5OgI5Asn57Ur5A6AoIa',
        'z2v0qxzHAwXHyMXLu2HLBgW',
        'ALvNBw4',
        's0njzNa',
        'D3jPDgvuB09YAwDPBG',
        'Bg51EgK',
        'rgXnBg0',
        'Bfz5Bfq',
        'lcdKUjtPMPtNPRVLPlhOTku6ia',
        'se92uuW',
        'sNbPBwy',
        'y29UBMvJDa',
        'x21HCMTlBw9Kzte',
        'CgLUzW',
        'y29SBgvJDeXVy2fSsw5MBW',
        'BeDLtNe',
        'D3DqEg0',
        'y29UDgvUDc1KAxnWB3nPDgLVBG',
        'swfzwgO',
        'vfnKvMK',
        'qNvZEeO',
        'CezRz2u',
        'Cg93',
        'EurZCuy',
        'z1rMr3u',
        'rMfPBgvKihrVigXVywqGBM9PC2uTyY53yxnTig1VzhvSzq',
        '6kEJ5A+g5AsX6lsLicJLR4BPKQxPLjNOR6/MIjBMLBdMJA7OOQVNR6hMLlKPoIa',
        'ywPJCeS',
        '5BEY6k6+572UkgXLBJ0',
        'z0r0u2S',
        'yMfZzty0DxjS',
        'vuTsAM8',
        'zgLZA190B3rHBa',
        'C09WC3e',
        's1DmEum',
        'm3W0Fdf8mhW1Fdi',
        'Bxz2BNG',
        'B3jKzxjbzgrYzxnZzxm',
        'uvvjq0rcrY1iuYbWBJ0',
        'zw50CNK',
        'D2fPDenVBM5Ly3rLza',
        'CxvPyYbWzwvYihbHCMfTCYbTyxGTzgf0yt0',
        'Aw52ywXPzf9Zy29Wzq',
        'tM9Uzq',
        'CuTgqxK',
        'y05AD24',
        'BwLUv2LUzg93',
        'C2HPzNq',
        'wKTNAuK',
        'x2zVCM1HDeXVz0vUDhj5',
        'whDqsfy',
        'z2vUzxjHDgvtAw5NBgu',
        'uuDdCgu',
        'DgfN',
        'C2H6lMfSiowtJEw6Los4REEAHcbiDwiG5zYW5z2a5B+f6Ag75lULigH0Dha6lY8G5OIwigH0DhbZoI8Viow8GowKTa',
        'l2rLDG',
        'tvrqr0W',
        'EfjUD3q',
        'BwvT',
        'Cg9YDf9UB3rFywXSB3DLza',
        'DNnWtfa',
        'Ahr0Chm6lY92nI5PzgvUDc5Tzq',
        'EMj2EwK',
        'nJC4mtb1rNDRz2C',
        'BwfYA1nLBMrszwfKEq',
        'l2fWAs9MAwXLl2nHDa',
        'qhf3Cw8VBM9Kzs1WDhKVCgfJA2fNzs5QC29U',
        'yMvLD1q',
        'Dhj1BMnHDgvKieHqqunlihn0CMLUzW',
        'uNz2EKi',
        'yxz6s3e',
        'x21HCMTqDgvYB2rHy3r5Ba',
        'C2vHCMnO',
        'Aw5gBgLNAhq',
        'Bwf4lwrHDge',
        'vKDREKW',
        'vwPwCe8',
        'zwrNzsbKAwqGBM90ihnLBMqGDgHLieHuvfaVmIbJBgLLBNqGChjLzMfJzq',
        'CMrqD0i',
        'x3jLCxvLC3rLCG',
        'rK5VAuy',
        'qxDPywe',
        'vMXLz0q',
        'suXwEK8',
        'qwfuzhG',
        'zwHgvvC',
        'vMvyu04',
        'sxzvqwe',
        'qxndCMq',
        'A2LZyw1HlwfNzw50lW',
        'B3vYq2LK',
        've9LB1a',
        't2DQBw4',
        'r3fOqxq',
        'vw5ZDxbWB3j0zwqGzMLSzsb0ExbLoIa',
        'rKDPwxm',
        'tg5sAxa',
        'CerKt3i',
        'C2H6x2TLEq',
        'CMvNAxn0zxjLza',
        'sevbra',
        'w1DbuK5Diev4y2vWDgLVBIbSB2fKAw5Nie5VAxnLig1VzhvSztO',
        'y29UBKLUzgv4',
        'ufvu',
        'CMLmvwe',
        'y1zItM4',
        'v0fstG',
        'CgfYDhm',
        'C3bSAxq',
        'ug9tDgW',
        'wMTHr0q',
        'CMvJDLjHBMDLCW',
        'DhvUBMvSx3n0yxr1CW',
        'xtOG',
        'C3rHCNrZv2L0Aa',
        'yxPuqKu',
        'w1rHC2TtDg9Yzv0G8j+sVIdKU7VLIQhMJihKUyxLJjBLT7lLKk/NLkG6ia',
        'shjuvwi',
        'EfnQtxy',
        'lcbWCM94ExbVCNqOBg9JywWPpq',
        'zw1WDhKGq2fWj24GuhjVDg8Gq29UBMvJDfjLCxvLC3q',
        'yxvdseS',
        'Ec1MAwXLlxbHDgG',
        'tg54Cwy',
        'r2DvDxe',
        'CgLWzq',
        'BhvAEei',
        'l2fWAs93B3jR',
        'x2LZqMLUyxj5',
        'ywrKCMvZCW',
        'y29WEuzPBgvZ',
        'wxbKEey',
        'EfbJsva',
        'CMvZDwX0',
        'ChjVDg9JB2W',
        'x2XVB3bqCM9TAxnL',
        'A2zMu0e',
        'CuXrs2O',
        'qwnJzxnZlunVBNrYB2WTqwXSB3CTsgvHzgvYCW',
        'DKf3q08',
        'Chv0',
        'DwPxtLm',
        'C2vYDMvYigLU',
        'Dg9vChbLCKnHC2u',
        'sefKr0q',
        'vNvYwuG',
        'BxvSDgLWyxj0l2zVCM0Tzgf0ytSGyM91BMrHCNK9',
        'CgTJCZG',
        'y29UDhjVBc1ZDhjLyw0',
        'z2v0q3jVBLrHC2TZ',
        'ywXPDMu',
        'zKnes0S',
        's1vHzNa',
        'rMHUzMS',
        'BfvOBfu',
        'DgHLBG',
        'mJa2',
        'Ag9TzwrPCG',
        'B25eB21HAw5dAgfUz2u',
        'BLfPqLK',
        'CMvHzfvjBNqZmKXf',
        'se5Krue',
        'CgfJA2fNzs5QC29U',
        'C3LZDgvTx2j1C19ZB2nRzxq',
        'C2jduwy',
        'l2fWAs90yxnRl29UzxrPBwuVzxHLy3v0zq',
        'ELP4zK0',
        'y2H1BMTF',
        'v3z6rg0',
        'wfjStLu',
        'zvHXz2q',
        'zw5Kzwq',
        'l2fWAs9MAwXLl2XPC3q',
        's21AtxO',
        'rxrbqLO',
        'C3bRAq',
        'txnSDNy',
        'vvHKA20',
        'BwfPBG',
        'tMLssem',
        'sKLmu3G',
        'zw1WDhKGuLbdihbHEwXVywq',
        'odaWma',
        'ywnRugvUzgLUzW',
        'C3LTBgLUA1n5BMm',
        'yujUwgi',
        'uwfTvNm'
    ];
    a0a = function () {
        return oU;
    };
    return a0a();
}
function a0bb(a) {
    const hE = a0db, b = {
            'TvYvW': function (h, i) {
                return h >= i;
            },
            'YRSDH': function (h, i) {
                return h & i;
            },
            'fKOBd': function (h, i) {
                return h >> i;
            },
            'HuTmC': function (h, i) {
                return h | i;
            },
            'AhTgW': function (h, i) {
                return h << i;
            },
            'GOZvx': function (h, i) {
                return h === i;
            },
            'cibdu': hE(0x916),
            'EdIiR': hE(0x3f6),
            'lHDhD': hE(0xc84),
            'UDOiO': function (h, i) {
                return h !== i;
            },
            'ZatHt': function (h, i) {
                return h - i;
            },
            'ebTDd': hE(0x996)
        }, c = [];
    let d = a0ba, f = 0x0, g = 0x0;
    for (const h of a) {
        for (let i = 0x7; b[hE(0x75a)](i, 0x0); i--) {
            const j = b[hE(0xb0c)](b[hE(0x713)](h, i), 0x1);
            f = b[hE(0x346)](b[hE(0x743)](f, 0x1), j), g += 0x1, d = d[j];
            if (b[hE(0x26d)](d, null))
                throw new Error(b[hE(0x56e)]);
            if (b[hE(0x75a)](d[0x2], 0x0)) {
                const k = b['EdIiR'][hE(0xe84)]('|');
                let l = 0x0;
                while (!![]) {
                    switch (k[l++]) {
                    case '0':
                        d = a0ba;
                        continue;
                    case '1':
                        f = 0x0;
                        continue;
                    case '2':
                        g = 0x0;
                        continue;
                    case '3':
                        c[hE(0x66f)](d[0x2]);
                        continue;
                    case '4':
                        if (b['GOZvx'](d[0x2], 0x100))
                            throw new Error(b[hE(0x943)]);
                        continue;
                    }
                    break;
                }
            }
        }
    }
    if (g > 0x7 || b[hE(0x5f4)](f, b[hE(0xf80)](b['AhTgW'](0x1, g), 0x1)))
        throw new Error(b[hE(0x1f9)]);
    return Buffer[hE(0xc0a)](c);
}
function a0bc(a, b, c) {
    const hF = a0db, d = {
            'MCoyQ': function (j, k) {
                return j >= k;
            },
            'VSflY': hF(0x7a8),
            'PUNXt': function (j, k) {
                return j - k;
            },
            'eigfu': function (j, k) {
                return j << k;
            },
            'UsHRh': function (j, k) {
                return j & k;
            },
            'PoStl': function (j, k) {
                return j < k;
            },
            'Ditpw': function (j, k) {
                return j === k;
            },
            'irniU': function (j, k) {
                return j & k;
            },
            'NDYCH': function (j, k) {
                return j > k;
            },
            'AjsUw': hF(0xf56)
        };
    if (d[hF(0xf28)](b, a[hF(0xc93)]))
        throw new Error(d[hF(0x772)]);
    const f = a[b];
    b += 0x1;
    const g = d[hF(0x8e3)](d[hF(0xcbd)](0x1, c), 0x1);
    let h = d[hF(0x8f4)](f, g);
    if (d[hF(0xe85)](h, g))
        return [
            h,
            b
        ];
    let i = 0x0;
    while (!![]) {
        if (d[hF(0xf28)](b, a[hF(0xc93)]))
            throw new Error(hF(0x7a8));
        const j = a[b];
        b += 0x1, h += d[hF(0x8f4)](j, 0x7f) * Math[hF(0xe2e)](0x2, i);
        if (d[hF(0xdcb)](d[hF(0x312)](j, 0x80), 0x0))
            return [
                h,
                b
            ];
        i += 0x7;
        if (d[hF(0x5b7)](i, 0x1c))
            throw new Error(d[hF(0x285)]);
    }
}
function a0bd(a, b) {
    const hG = a0db, c = {
            'UXxBS': function (j, k) {
                return j >= k;
            },
            'fivea': hG(0xe5c),
            'hklDn': function (j, k) {
                return j(k);
            },
            'rpPSk': function (j, k) {
                return j & k;
            },
            'vYmzd': function (j, k, l, m) {
                return j(k, l, m);
            },
            'lMqyN': function (j, k) {
                return j > k;
            },
            'PCnIW': hG(0xfa2),
            'SdfDQ': function (j, k) {
                return j(k);
            }
        };
    if (c[hG(0x76c)](b, a[hG(0xc93)]))
        throw new Error(c[hG(0x927)]);
    const d = c[hG(0x449)](Boolean, c[hG(0xc7d)](a[b], 0x80)), [f, g] = c[hG(0xba2)](a0bc, a, b, 0x7), h = g + f;
    if (c[hG(0x908)](h, a[hG(0xc93)]))
        throw new Error(c[hG(0x2d3)]);
    const i = a['subarray'](g, h);
    return [
        d ? c[hG(0x917)](a0bb, i) : i,
        h
    ];
}
class a0be {
    constructor() {
        const hH = a0db;
        this[hH(0xb04)] = [], this[hH(0x2c6)] = 0x0, this[hH(0x5ca)] = 0x1000;
    }
    [a0db(0x468)](a) {
        const hI = a0db, b = {
                'JFtNe': function (d, f) {
                    return d - f;
                },
                'hrerI': function (d, f) {
                    return d - f;
                },
                'gooRy': function (d, f) {
                    return d < f;
                },
                'hmZxQ': function (d, f) {
                    return d >= f;
                },
                'tKMGC': hI(0xf29)
            };
        if (a <= 0x0)
            throw new Error(hI(0xcee));
        if (a <= a0b6[hI(0xc93)])
            return a0b6[b[hI(0xf0d)](a, 0x1)];
        const c = b[hI(0xf0d)](b[hI(0x68f)](a, a0b6[hI(0xc93)]), 0x1);
        if (b[hI(0x339)](c, 0x0) || b['hmZxQ'](c, this[hI(0xb04)][hI(0xc93)]))
            throw new Error(b['tKMGC']);
        return this[hI(0xb04)][c];
    }
    [a0db(0x102d)](a, b) {
        const hJ = a0db, c = {
                'naooz': function (f, g) {
                    return f + g;
                },
                'BJPrs': function (f, g) {
                    return f + g;
                },
                'uoOQr': function (f, g) {
                    return f > g;
                },
                'gCHQO': function (f, g) {
                    return f + g;
                },
                'EjSCp': function (f, g) {
                    return f + g;
                },
                'aFSdR': 'utf8'
            }, d = c['naooz'](c[hJ(0x439)](0x20, Buffer[hJ(0x91c)](a, hJ(0xfc2))), Buffer[hJ(0x91c)](b, hJ(0xfc2)));
        if (d > this['maxSize']) {
            this[hJ(0xb04)] = [], this[hJ(0x2c6)] = 0x0;
            return;
        }
        while (c['uoOQr'](this[hJ(0xb04)][hJ(0xc93)], 0x0) && c['uoOQr'](this[hJ(0x2c6)] + d, this[hJ(0x5ca)])) {
            const [f, g] = this['dynamic'][hJ(0x8d3)]();
            this[hJ(0x2c6)] -= c[hJ(0xdec)](c[hJ(0x9b9)](0x20, Buffer[hJ(0x91c)](f, c[hJ(0x1fe)])), Buffer[hJ(0x91c)](g, c[hJ(0x1fe)]));
        }
        this[hJ(0xb04)][hJ(0x4af)]([
            a,
            b
        ]), this[hJ(0x2c6)] += d;
    }
    [a0db(0x1f4)](a) {
        const hK = a0db, b = {
                'FGiYs': function (f, g) {
                    return f & g;
                },
                'aicmA': function (f, g, h, i) {
                    return f(g, h, i);
                },
                'Zfnrc': function (f, g) {
                    return f & g;
                },
                'uTMhE': function (f, g, h, i) {
                    return f(g, h, i);
                },
                'UxMVB': function (f, g, h) {
                    return f(g, h);
                },
                'ucLVr': 'utf8',
                'ODnpr': function (f, g) {
                    return f & g;
                },
                'tkftF': function (f, g) {
                    return f > g;
                },
                'qAkMS': function (f, g) {
                    return f + g;
                },
                'imagI': function (f, g) {
                    return f + g;
                },
                'khzro': function (f, g, h) {
                    return f(g, h);
                }
            }, c = [];
        let d = 0x0;
        while (d < a[hK(0xc93)]) {
            const f = a[d];
            if (b[hK(0xe77)](f, 0x80)) {
                let j;
                [j, d] = b[hK(0xd8b)](a0bc, a, d, 0x7), c[hK(0x66f)](this[hK(0x468)](j));
                continue;
            }
            if (b[hK(0x83a)](f, 0x40)) {
                let k, l;
                [k, d] = b[hK(0xcfc)](a0bc, a, d, 0x6);
                if (k)
                    l = this[hK(0x468)](k)[0x0];
                else {
                    let o;
                    [o, d] = b[hK(0xd13)](a0bd, a, d), l = o[hK(0x34b)](hK(0xfc2))['toLowerCase']();
                }
                let m;
                [m, d] = b[hK(0xd13)](a0bd, a, d);
                const n = m[hK(0x34b)](b[hK(0x225)]);
                this[hK(0x102d)](l, n), c[hK(0x66f)]([
                    l,
                    n
                ]);
                continue;
            }
            if (b[hK(0x1da)](f, 0x20)) {
                let p;
                [p, d] = a0bc(a, d, 0x5);
                if (p > 0x1000)
                    throw new Error('HPACK\x20table\x20size\x20exceeds\x20limit');
                this[hK(0x5ca)] = p;
                while (b['tkftF'](this[hK(0xb04)]['length'], 0x0) && b[hK(0x718)](this[hK(0x2c6)], p)) {
                    const [q, r] = this[hK(0xb04)][hK(0x8d3)]();
                    this['dynamicSize'] -= b[hK(0x2f7)](b['imagI'](0x20, Buffer[hK(0x91c)](q, b['ucLVr'])), Buffer['byteLength'](r, b[hK(0x225)]));
                }
                continue;
            }
            let g, h;
            [g, d] = b[hK(0xcfc)](a0bc, a, d, 0x4);
            if (g)
                h = this[hK(0x468)](g)[0x0];
            else {
                let s;
                [s, d] = b[hK(0xf46)](a0bd, a, d), h = s[hK(0x34b)](b[hK(0x225)])[hK(0xcdb)]();
            }
            let i;
            [i, d] = b[hK(0xf46)](a0bd, a, d), c[hK(0x66f)]([
                h,
                i[hK(0x34b)](b[hK(0x225)])
            ]);
        }
        return c;
    }
}
function a0bf(a, b, c) {
    const hL = a0db, d = {
            'MfeYH': function (h, i) {
                return h - i;
            },
            'TSdVi': function (h, i) {
                return h << i;
            },
            'gDgRy': function (h, i) {
                return h < i;
            },
            'BJXEi': function (h, i) {
                return h | i;
            },
            'xLVry': function (h, i) {
                return h >= i;
            },
            'EUQGe': function (h, i) {
                return h | i;
            },
            'wucZr': function (h, i) {
                return h & i;
            },
            'FBOdK': function (h, i) {
                return h / i;
            }
        }, f = d[hL(0xedd)](d[hL(0xe2b)](0x1, b), 0x1);
    if (d[hL(0x2b2)](a, f))
        return Buffer[hL(0xc0a)]([d['BJXEi'](c, a)]);
    const g = [d[hL(0x4c2)](c, f)];
    a -= f;
    while (d['xLVry'](a, 0x80)) {
        g[hL(0x66f)](d[hL(0x8d1)](d[hL(0xda1)](a, 0x7f), 0x80)), a = Math['floor'](d['FBOdK'](a, 0x80));
    }
    return g[hL(0x66f)](a), Buffer['from'](g);
}
function a0bg(a) {
    const hM = a0db, b = {
            'KQoPl': 'utf8',
            'FGSpd': function (d, f, g, h) {
                return d(f, g, h);
            }
        }, c = Buffer['from'](a, b[hM(0xb3e)]);
    return Buffer[hM(0x7b6)]([
        b[hM(0x716)](a0bf, c['length'], 0x7, 0x0),
        c
    ]);
}
function a0b(a, b) {
    a = a - 0x143;
    const c = a0a();
    let d = c[a];
    if (a0b['kaWXov'] === undefined) {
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
        a0b['VufEEQ'] = e, a0b['QKLmzt'] = {}, a0b['kaWXov'] = !![];
    }
    const f = c[0x0];
    a0b['SHmKvP'] !== f && (a0b['QKLmzt'] = {}, a0b['SHmKvP'] = f);
    const g = a0b['QKLmzt'][a];
    return g === undefined ? (d = a0b['VufEEQ'](d), a0b['QKLmzt'][a] = d) : d = g, d;
}
function a0bh(a) {
    const hN = a0db, b = {
            'yZlWq': function (d, f) {
                return d === f;
            },
            'pGCAn': hN(0xb24),
            'xGVDW': hN(0x34f),
            'VjcSJ': function (d, f) {
                return d === f;
            },
            'KgZgv': hN(0x498),
            'PApNB': function (d, f) {
                return d === f;
            },
            'EiOuz': '206',
            'xjOnI': '400',
            'HOUdH': function (d, f) {
                return d === f;
            },
            'rkMEt': '404',
            'XYzuI': '500',
            'VBnoO': function (d, f, g, h) {
                return d(f, g, h);
            }
        }, c = [];
    for (const [d, f] of a) {
        if (b['yZlWq'](d, b[hN(0xc88)]) && b[hN(0x1004)](f, b['xGVDW']))
            c[hN(0x66f)](0x88);
        else {
            if (b['VjcSJ'](d, hN(0xb24)) && b['yZlWq'](f, b[hN(0xca9)]))
                c[hN(0x66f)](0x89);
            else {
                if (b[hN(0x5f5)](d, b['pGCAn']) && b[hN(0x616)](f, b['EiOuz']))
                    c[hN(0x66f)](0x8a);
                else {
                    if (d === b['pGCAn'] && b[hN(0x1004)](f, hN(0xba0)))
                        c[hN(0x66f)](0x8b);
                    else {
                        if (b['PApNB'](d, b[hN(0xc88)]) && f === b['xjOnI'])
                            c[hN(0x66f)](0x8c);
                        else {
                            if (d === hN(0xb24) && b[hN(0x197)](f, b[hN(0xbf6)]))
                                c[hN(0x66f)](0x8d);
                            else
                                b['yZlWq'](d, hN(0xb24)) && b[hN(0x1004)](f, b[hN(0x3dc)]) ? c[hN(0x66f)](0x8e) : (c['push'](...b[hN(0x6e4)](a0bf, 0x0, 0x4, 0x0)), c[hN(0x66f)](...a0bg(d)), c[hN(0x66f)](...a0bg(f)));
                        }
                    }
                }
            }
        }
    }
    return Buffer[hN(0xc0a)](c);
}
class a0bi {
    constructor() {
        const hO = a0db;
        this[hO(0x2a2)] = [];
    }
    [a0db(0x46b)](a) {
        const hP = a0db, b = {
                'uXwKI': function (d, f) {
                    return d < f;
                }
            }, c = this['words']['length'];
        for (let d = 0x0; b[hP(0x93d)](d, a); d++) {
            this[hP(0x2a2)]['push'](0x0n);
        }
        return c;
    }
    [a0db(0xa5a)](a, b, c, d) {
        const hQ = a0db, f = {
                'HGdMG': function (j, k) {
                    return j - k;
                },
                'gFaiX': function (j, k) {
                    return j & k;
                },
                'xFCBk': function (j, k) {
                    return j << k;
                },
                'QImuc': function (j, k) {
                    return j(k);
                },
                'NXRNv': function (j, k) {
                    return j & k;
                },
                'vlIAp': function (j, k) {
                    return j << k;
                },
                'YUVhc': function (j, k) {
                    return j & k;
                },
                'GVmqb': function (j, k) {
                    return j | k;
                },
                'dIRIl': function (j, k) {
                    return j << k;
                }
            }, g = f[hQ(0x1b8)](f[hQ(0x1b8)](b, a), 0x1), h = f['gFaiX'](f[hQ(0x243)](f[hQ(0x993)](BigInt, g), 0x2n), 0xfffffffcn), i = BigInt(f[hQ(0xf6e)](c, 0xffff)) | f[hQ(0xf5b)](f[hQ(0x993)](BigInt, f[hQ(0x64b)](d, 0xffff)), 0x10n);
        this['words'][a] = f['GVmqb'](h, f['dIRIl'](i, 0x20n));
    }
    ['setU8'](a, b, c) {
        const hR = a0db, d = {
                'ppDAV': function (g, h) {
                    return g * h;
                },
                'GmBvU': function (g, h) {
                    return g | h;
                },
                'MwRDc': function (g, h) {
                    return g & h;
                },
                'uYmNU': function (g, h) {
                    return g << h;
                },
                'ZomkA': function (g, h) {
                    return g(h);
                },
                'VCOPw': function (g, h) {
                    return g(h);
                }
            }, f = 0xffn << BigInt(d[hR(0x591)](b, 0x8));
        this['words'][a] = d[hR(0xa1e)](d[hR(0xfd1)](this[hR(0x2a2)][a], ~f), d[hR(0x1a8)](d[hR(0x296)](BigInt, d[hR(0xfd1)](c, 0xff)), d['VCOPw'](BigInt, d[hR(0x591)](b, 0x8))));
    }
    ['setU16'](a, b, c) {
        const hS = a0db, d = {
                'WDZPb': function (g, h) {
                    return g(h);
                },
                'XRlNU': function (g, h) {
                    return g | h;
                },
                'JlzBx': function (g, h) {
                    return g << h;
                },
                'oilfh': function (g, h) {
                    return g(h);
                },
                'VmLNM': function (g, h) {
                    return g * h;
                }
            }, f = 0xffffn << d['WDZPb'](BigInt, b * 0x8);
        this['words'][a] = d[hS(0xec1)](this[hS(0x2a2)][a] & ~f, d[hS(0x200)](d[hS(0x4ac)](BigInt, c & 0xffff), d[hS(0x3de)](BigInt, d[hS(0xa0b)](b, 0x8))));
    }
    [a0db(0xe0a)](a, b, c) {
        const hT = a0db, d = {
                'Lnxqf': function (g, h) {
                    return g << h;
                },
                'TdlPC': function (g, h) {
                    return g(h);
                },
                'iGBrf': function (g, h) {
                    return g * h;
                },
                'NBhMX': function (g, h) {
                    return g * h;
                }
            }, f = d[hT(0xe93)](0xffffffffn, d['TdlPC'](BigInt, d[hT(0xbaf)](b, 0x8)));
        this[hT(0x2a2)][a] = this[hT(0x2a2)][a] & ~f | d[hT(0xbb1)](BigInt, c & 0xffffffff) << BigInt(d[hT(0x20c)](b, 0x8));
    }
    [a0db(0x76e)](a, b) {
        const hU = a0db, c = {
                'YfGBr': function (d, f) {
                    return d & f;
                },
                'LyKFq': function (d, f) {
                    return d(f);
                }
            };
        this[hU(0x2a2)][a] = c[hU(0xcc8)](c[hU(0xa1f)](BigInt, b), 0xffffffffffffffffn);
    }
    [a0db(0x67c)](a, b, c = ![]) {
        const hV = a0db, d = {
                'oGuaI': function (m, n) {
                    return m === n;
                },
                'WrKpP': hV(0xd8d),
                'CczbE': hV(0xfc2),
                'tCkYb': function (m, n) {
                    return m + n;
                },
                'VRngC': function (m, n) {
                    return m < n;
                },
                'wNKux': function (m, n) {
                    return m + n;
                },
                'Ymqsl': function (m, n) {
                    return m / n;
                },
                'NpjFW': function (m, n) {
                    return m % n;
                },
                'aQcvm': function (m, n) {
                    return m - n;
                },
                'PkJaa': function (m, n) {
                    return m & n;
                },
                'oAWcU': function (m, n) {
                    return m << n;
                },
                'KdbQC': function (m, n) {
                    return m(n);
                },
                'MHaSv': function (m, n) {
                    return m | n;
                }
            }, f = d[hV(0xa89)](typeof b, d['WrKpP']) ? Buffer[hV(0xc0a)](b, d['CczbE']) : b, g = d[hV(0xcb5)](f[hV(0xc93)], c ? 0x1 : 0x0), h = this['alloc'](Math[hV(0xdd9)](g / 0x8));
        for (let m = 0x0; d[hV(0xb60)](m, f[hV(0xc93)]); m++) {
            this[hV(0x673)](d[hV(0x611)](h, Math['floor'](d['Ymqsl'](m, 0x8))), d[hV(0xdae)](m, 0x8), f[m]);
        }
        const j = d['aQcvm'](h - a, 0x1), k = d[hV(0x5e6)](d['oAWcU'](d[hV(0x6f6)](BigInt, j), 0x2n) | 0x1n, 0xffffffffn), l = d['MHaSv'](0x2n, d[hV(0x6f6)](BigInt, g & 0x1fffffff) << 0x3n);
        this[hV(0x2a2)][a] = k | l << 0x20n;
    }
    [a0db(0x397)](a, b) {
        const hW = a0db, c = {
                'QWaOC': function (g, h) {
                    return g - h;
                },
                'vroic': function (g, h) {
                    return g - h;
                },
                'gzrZK': function (g, h) {
                    return g | h;
                },
                'hmQxi': function (g, h) {
                    return g & h;
                },
                'XwPHV': function (g, h) {
                    return g | h;
                },
                'IlQNc': function (g, h) {
                    return g << h;
                },
                'zcDHa': function (g, h) {
                    return g << h;
                },
                'MXSmw': function (g, h) {
                    return g | h;
                },
                'vPjjk': function (g, h) {
                    return g(h);
                }
            };
        if (!b[hW(0xc93)]) {
            this[hW(0x2a2)][a] = 0x0n;
            return;
        }
        const d = this[hW(0x46b)](b[hW(0xc93)]), f = c[hW(0x1015)](c[hW(0x220)](d, a), 0x1);
        this['words'][a] = c[hW(0x6a5)](c[hW(0xf39)](c[hW(0xe4a)](c['IlQNc'](BigInt(f), 0x2n), 0x1n), 0xffffffffn), c[hW(0x324)](c['MXSmw'](0x6n, c[hW(0x2db)](BigInt, b[hW(0xc93)]) << 0x3n), 0x20n));
        for (let g = 0x0; g < b[hW(0xc93)]; g++) {
            this[hW(0x67c)](d + g, b[g], !![]);
        }
    }
    [a0db(0x71d)](a, b, c, d, f) {
        const hX = a0db, g = {
                'hjxxi': function (m, n) {
                    return m + n;
                },
                'StWNB': function (m, n) {
                    return m - n;
                },
                'rJJSO': function (m, n) {
                    return m - n;
                },
                'dSeuI': function (m, n) {
                    return m | n;
                },
                'QVVIK': function (m, n) {
                    return m & n;
                },
                'wAzLZ': function (m, n) {
                    return m << n;
                },
                'imxgB': function (m, n) {
                    return m(n);
                },
                'adHLk': function (m, n) {
                    return m << n;
                },
                'rFDVb': function (m, n) {
                    return m(n);
                },
                'EHgCt': function (m, n) {
                    return m | n;
                },
                'ujZES': function (m, n) {
                    return m << n;
                },
                'ujWNS': function (m, n) {
                    return m(n);
                },
                'fpCSH': function (m, n) {
                    return m < n;
                },
                'olhXf': function (m, n, o) {
                    return m(n, o);
                },
                'CAAFN': function (m, n) {
                    return m * n;
                }
            }, h = this['alloc'](0x1), j = g['hjxxi'](c, d), k = this[hX(0x46b)](b * j), l = g[hX(0xee7)](g[hX(0x72c)](h, a), 0x1);
        this['words'][a] = g[hX(0x59f)](g[hX(0x306)](g[hX(0x59f)](g[hX(0xca8)](g[hX(0x5b4)](BigInt, l), 0x2n), 0x1n), 0xffffffffn), g[hX(0xca8)](g[hX(0x59f)](g[hX(0x6e7)](g[hX(0x5b4)](BigInt, b) * g[hX(0x1f6)](BigInt, j), 0x3n), 0x7n), 0x20n)), this[hX(0x2a2)][h] = g['dSeuI'](g[hX(0xa18)](g['ujZES'](g['imxgB'](BigInt, b), 0x2n), g[hX(0x633)](BigInt(c), 0x20n)), g[hX(0xea5)](BigInt, d) << 0x30n);
        for (let m = 0x0; g[hX(0x715)](m, b); m++) {
            g[hX(0x6cd)](f, m, g['hjxxi'](k, g[hX(0x352)](m, j)));
        }
    }
    ['finish']() {
        const hY = a0db, a = {
                'ybqVH': function (d, f) {
                    return d < f;
                },
                'EayxQ': function (d, f) {
                    return d & f;
                },
                'sYXJX': function (d, f) {
                    return d * f;
                }
            }, b = Buffer[hY(0x46b)](0x8);
        b[hY(0x1d9)](0x0, 0x0), b[hY(0x1d9)](this[hY(0x2a2)][hY(0xc93)], 0x4);
        const c = Buffer[hY(0x46b)](this[hY(0x2a2)][hY(0xc93)] * 0x8);
        for (let d = 0x0; a[hY(0xfb7)](d, this[hY(0x2a2)]['length']); d++) {
            c['writeBigUInt64LE'](a['EayxQ'](this[hY(0x2a2)][d], 0xffffffffffffffffn), a['sYXJX'](d, 0x8));
        }
        return Buffer['concat']([
            b,
            c
        ]);
    }
}
function a0bj(a) {
    const hZ = a0db, b = new a0bi(), c = b[hZ(0x46b)](0x1), d = b['alloc'](0x1), f = b[hZ(0x46b)](0x1);
    b[hZ(0xa5a)](c, d, 0x1, 0x1), b[hZ(0xa3e)](d, 0x0, 0x8);
    const g = b[hZ(0x46b)](0x1);
    return b[hZ(0x46b)](0x1), b['structPtr'](f, g, 0x1, 0x1), b[hZ(0xe0a)](g, 0x0, a), b[hZ(0xd8e)]();
}
function a0bk(a, b, c, d, f, g) {
    const i0 = a0db, h = {
            'ZDcHR': function (H, I) {
                return H | I;
            },
            'bGyvu': function (H, I) {
                return H & I;
            },
            'kpieM': 'serialized_headers',
            'KAJcx': 'allow_remote_config',
            'uwwZQ': i0(0x72e),
            'glVHX': i0(0x23e)
        }, i = new a0bi(), j = i['alloc'](0x1), k = i[i0(0x46b)](0x1), l = i[i0(0x46b)](0x1);
    i['structPtr'](j, k, 0x1, 0x1), i[i0(0xa3e)](k, 0x0, 0x2);
    const m = i['alloc'](0x1), n = i[i0(0x46b)](0x1);
    i[i0(0x46b)](0x1);
    const o = i[i0(0x46b)](0x1), p = i['alloc'](0x1);
    i[i0(0x46b)](0x1), i[i0(0xa5a)](l, m, 0x3, 0x3), i[i0(0xe0a)](m, 0x0, a), i['setU64'](n, 0xf71695ec7fe85497n);
    const q = i[i0(0x46b)](0x1), r = i['alloc'](0x1);
    i[i0(0xa5a)](o, q, 0x1, 0x1), i[i0(0xa3e)](q, 0x4, 0x1);
    const s = i[i0(0x46b)](0x1);
    i['alloc'](0x1), i[i0(0xa5a)](r, s, 0x1, 0x1), i['setU32'](s, 0x0, b);
    const t = i[i0(0x46b)](0x1);
    i[i0(0x46b)](0x1), i['structPtr'](p, t, 0x0, 0x2);
    const u = i[i0(0x46b)](0x1), v = i[i0(0x46b)](0x1), w = i[i0(0x46b)](0x1), x = i[i0(0x46b)](0x1);
    i['structPtr'](t, u, 0x1, 0x3), i[i0(0x673)](u, 0x0, g);
    const y = i[i0(0x46b)](0x1), z = i[i0(0x46b)](0x1);
    i['structPtr'](v, y, 0x0, 0x2), i[i0(0x67c)](y, c, !![]), i[i0(0x67c)](z, d), i['writeBytes'](w, f);
    const A = i[i0(0x46b)](0x1), B = i[i0(0x46b)](0x1);
    i['alloc'](0x1), i[i0(0xa5a)](x, A, 0x1, 0x2);
    const C = i['alloc'](0x1), D = i[i0(0x46b)](0x1), E = i['alloc'](0x1), F = i[i0(0x46b)](0x1);
    i['structPtr'](B, C, 0x0, 0x4);
    const G = a0k[i0(0x3e5)](0x10);
    return G[0x6] = h[i0(0xdb1)](G[0x6] & 0xf, 0x40), G[0x8] = h[i0(0xdb1)](h[i0(0x99a)](G[0x8], 0x3f), 0x80), i[i0(0x67c)](C, G), i['writeTextList'](D, [
        h['kpieM'],
        h[i0(0x8a5)]
    ]), i[i0(0x67c)](E, h[i0(0xc37)], !![]), i[i0(0x67c)](F, h['glVHX'], !![]), i[i0(0xd8e)]();
}
function a0bl(a) {
    const i1 = a0db, b = {
            'QegvZ': function (f, g) {
                return f + g;
            },
            'QRQkP': function (f, g) {
                return f + g;
            },
            'SXKvD': function (f, g) {
                return f * g;
            },
            'yewvr': function (f, g) {
                return f < g;
            },
            'vQtpb': function (f, g) {
                return f - g;
            },
            'RsMjN': function (f, g) {
                return f + g;
            },
            'jUgmn': function (f, g) {
                return f + g;
            },
            'RjRee': function (f, g) {
                return f * g;
            },
            'JYvvR': function (f, g) {
                return f !== g;
            },
            'HqfON': i1(0x328)
        }, c = [];
    let d = 0x0;
    while (a[i1(0xc93)] - d >= 0x8) {
        const f = a['readUInt32LE'](d), g = a[i1(0xeb8)](d + 0x4), h = b['QegvZ'](f, 0x1);
        let j = b['QRQkP'](h, 0x1), k = b['SXKvD'](j, 0x4);
        k % 0x8 && (k += 0x4);
        if (b[i1(0x23c)](b[i1(0x6a3)](a[i1(0xc93)], d), k))
            break;
        const l = [g];
        for (let n = 0x1; n < h; n++) {
            l[i1(0x66f)](a['readUInt32LE'](b[i1(0xeee)](b['jUgmn'](d, 0x4), b[i1(0x837)](n, 0x4))));
        }
        const m = b[i1(0xbdd)](k, b['RjRee'](l[i1(0xf98)]((o, p) => o + p, 0x0), 0x8));
        if (a[i1(0xc93)] - d < m)
            break;
        if (b[i1(0xb5d)](h, 0x1))
            throw new Error(b[i1(0xf51)]);
        c[i1(0x66f)](a[i1(0xb99)](d + k, b[i1(0xe1a)](d, m))), d += m;
    }
    return [
        c,
        a[i1(0xb99)](d)
    ];
}
function a0bm(a, b) {
    const i2 = a0db, c = {
            'YKSGv': function (j, k) {
                return j >= k;
            },
            'VUPtL': function (j, k) {
                return j & k;
            },
            'nfQls': function (j, k) {
                return j & k;
            },
            'lZfog': function (j, k) {
                return j + k;
            },
            'zbzzm': function (j, k) {
                return j(k);
            },
            'GnULQ': function (j, k) {
                return j & k;
            },
            'fxIMM': function (j, k) {
                return j < k;
            },
            'sHPfs': function (j, k) {
                return j > k;
            }
        };
    if (c[i2(0x781)](b, a[i2(0xc93)]))
        throw new Error(i2(0xeff));
    const d = a[b];
    if (c[i2(0xd0c)](d, 0x3n) !== 0x0n)
        throw new Error(i2(0x960));
    let f = c[i2(0x275)](d >> 0x2n, 0x3fffffffn);
    f & 0x20000000n && (f -= 0x40000000n);
    const g = c[i2(0x4e6)](b, 0x1) + c['zbzzm'](Number, f), h = c[i2(0x765)](Number, c[i2(0xd0c)](d >> 0x20n, 0xffffn)), i = c[i2(0x765)](Number, c[i2(0x49a)](d >> 0x30n, 0xffffn));
    if (c[i2(0x224)](g, 0x0) || c[i2(0xa92)](c[i2(0x4e6)](g + h, i), a[i2(0xc93)]))
        throw new Error(i2(0xeff));
    return [
        g,
        h,
        i
    ];
}
function a0bn(a) {
    const i3 = a0db, b = {
            'mMcSL': function (d, f) {
                return d + f;
            }
        }, c = [];
    for (let d = 0x0; b[i3(0x5d8)](d, 0x8) <= a[i3(0xc93)]; d += 0x8) {
        c['push'](a[i3(0x489)](d));
    }
    return c;
}
function a0bo(a, b) {
    const i4 = a0db, c = {
            'dOvNd': function (p, q) {
                return p >= q;
            },
            'BBhgj': function (p, q) {
                return p !== q;
            },
            'lszqa': function (p, q) {
                return p & q;
            },
            'UEkLd': function (p, q) {
                return p & q;
            },
            'eGzlc': function (p, q) {
                return p + q;
            },
            'MbYxb': function (p, q) {
                return p(q);
            },
            'vspLP': function (p, q) {
                return p >> q;
            },
            'enmoM': function (p, q) {
                return p < q;
            },
            'qdxUw': function (p, q) {
                return p >= q;
            },
            'uFdRK': function (p, q) {
                return p !== q;
            },
            'JveBu': function (p, q) {
                return p(q);
            },
            'DpNUj': function (p, q) {
                return p & q;
            },
            'Baaqy': function (p, q) {
                return p < q;
            },
            'yHXtm': function (p, q) {
                return p === q;
            },
            'JEFGq': function (p, q) {
                return p !== q;
            },
            'UUZhx': function (p, q) {
                return p * q;
            },
            'qiZPR': function (p, q) {
                return p > q;
            },
            'dklQd': function (p, q) {
                return p + q;
            },
            'DxghK': function (p, q) {
                return p + q;
            },
            'cWSBN': function (p, q, r) {
                return p(q, r);
            }
        };
    if (c[i4(0xab7)](b, a[i4(0xc93)]))
        return null;
    const d = a[b];
    if (c[i4(0xbd9)](c['lszqa'](d, 0x3n), 0x1n) || c['BBhgj'](c[i4(0x100f)](d >> 0x20n, 0x7n), 0x7n))
        return null;
    let f = c['lszqa'](d >> 0x2n, 0x3fffffffn);
    c[i4(0xa5c)](f, 0x20000000n) && (f -= 0x40000000n);
    const g = c[i4(0xd4f)](c['eGzlc'](b, 0x1), c[i4(0x30c)](Number, f)), h = Number(c['vspLP'](d, 0x23n));
    if (c['enmoM'](g, 0x0) || c[i4(0x879)](g, a[i4(0xc93)]))
        return null;
    const j = a[g];
    if (c[i4(0x52a)](c[i4(0x100f)](j, 0x3n), 0x0n))
        return null;
    const k = c[i4(0xb91)](Number, c[i4(0xa5c)](j >> 0x20n, 0xffffn)), l = c[i4(0xb91)](Number, c[i4(0x681)](c[i4(0xe54)](j, 0x30n), 0xffffn)), m = Number(c[i4(0x681)](j >> 0x2n, 0x3fffffffn)), n = k + l;
    if (c[i4(0xc71)](l, 0x2) || c[i4(0xbb4)](n, 0x0) || c[i4(0xb39)](c[i4(0x95e)](n, m), h))
        return null;
    if (c['qiZPR'](c[i4(0x72f)](c['eGzlc'](g, 0x1), c[i4(0x95e)](n, m)), a[i4(0xc93)]))
        return null;
    const o = [];
    for (let p = 0x0; c[i4(0x1d4)](p, m); p++) {
        const q = c[i4(0x76d)](c['eGzlc'](g, 0x1), p * n);
        o['push']([
            c[i4(0xc8b)](a0bp, a, c['DxghK'](q, k)),
            c[i4(0xc8b)](a0bp, a, c[i4(0x76d)](q + k, 0x1))
        ]);
    }
    return o;
}
function a0bp(a, b) {
    const i5 = a0db, c = {
            'HpbbJ': function (m, n) {
                return m >= n;
            },
            'DaXsW': function (m, n) {
                return m !== n;
            },
            'uDerY': function (m, n) {
                return m & n;
            },
            'NnFMo': function (m, n) {
                return m >> n;
            },
            'DtgmN': function (m, n) {
                return m + n;
            },
            'wplSv': function (m, n) {
                return m + n;
            },
            'cTqkX': function (m, n) {
                return m(n);
            },
            'ICVTK': function (m, n) {
                return m(n);
            },
            'rGaqH': function (m, n) {
                return m >> n;
            },
            'ZApdM': function (m, n) {
                return m / n;
            },
            'Jkjor': function (m, n) {
                return m < n;
            },
            'IKjMv': function (m, n) {
                return m > n;
            },
            'xBTSf': function (m, n) {
                return m * n;
            },
            'CPmaj': function (m, n) {
                return m < n;
            },
            'zcSXg': function (m, n) {
                return m + n;
            }
        };
    if (c[i5(0x701)](b, a[i5(0xc93)]))
        return '';
    const d = a[b];
    if (c[i5(0xc1b)](c[i5(0xa3d)](d, 0x3n), 0x1n))
        return '';
    let f = c['uDerY'](c['NnFMo'](d, 0x2n), 0x3fffffffn);
    c[i5(0xa3d)](f, 0x20000000n) && (f -= 0x40000000n);
    const g = c[i5(0x98f)](c['wplSv'](b, 0x1), c[i5(0xbc5)](Number, f)), h = c[i5(0x321)](Number, c[i5(0xa3d)](c[i5(0x7ab)](d, 0x20n), 0x7n)), j = c[i5(0xbc5)](Number, c[i5(0xb45)](d, 0x23n)), k = Math[i5(0xdd9)](c[i5(0x279)](j, 0x8));
    if (c[i5(0xc1b)](h, 0x2) || c[i5(0x41e)](g, 0x0) || c[i5(0x33d)](c[i5(0x254)](g, k), a[i5(0xc93)]))
        return '';
    const l = Buffer[i5(0x46b)](c['xBTSf'](k, 0x8));
    for (let m = 0x0; c[i5(0x396)](m, k); m++) {
        l[i5(0x3bf)](a[c[i5(0xf63)](g, m)] & 0xffffffffffffffffn, m * 0x8);
    }
    return l[i5(0xb99)](0x0, j)['toString'](i5(0xfc2))[i5(0xd62)](/\0+$/, '');
}
function a0bq(a) {
    const i6 = a0db, b = {
            'aeJSo': 'short\x20Cap\x27n\x20Proto\x20return',
            'FDrXB': function (u, v) {
                return u(v);
            },
            'EcdjU': function (u, v, w) {
                return u(v, w);
            },
            'HTuoV': function (u, v) {
                return u < v;
            },
            'hvZWe': function (u, v) {
                return u & v;
            },
            'tbWmM': i6(0x26e),
            'TZxcz': function (u, v) {
                return u + v;
            },
            'jxrMd': function (u, v) {
                return u(v);
            },
            'gOWUa': function (u, v) {
                return u >> v;
            },
            'lbsSC': function (u, v) {
                return u === v;
            },
            'Avleu': i6(0xad8),
            'FFEcy': function (u, v) {
                return u !== v;
            },
            'ablJI': function (u, v) {
                return u + v;
            },
            'JILSx': i6(0x47a),
            'wjHcP': function (u, v) {
                return u + v;
            },
            'ulckT': i6(0xecd),
            'Tckvr': function (u, v) {
                return u === v;
            },
            'zADOJ': function (u, v, w) {
                return u(v, w);
            },
            'IESFZ': function (u, v) {
                return u > v;
            },
            'oprxa': function (u, v) {
                return u(v);
            },
            'Ofaor': function (u, v, w) {
                return u(v, w);
            },
            'KquTQ': function (u, v, w) {
                return u(v, w);
            },
            'wJmwL': function (u, v) {
                return u + v;
            },
            'HvkGj': function (u, v) {
                return u + v;
            },
            'pqOwz': function (u, v) {
                return u + v;
            },
            'gMjoL': function (u, v) {
                return u || v;
            }
        };
    if (a[i6(0xc93)] % 0x8 || a[i6(0xc93)] < 0x10)
        throw new Error(b[i6(0xfe6)]);
    const c = b['FDrXB'](a0bn, a);
    let d, f, g;
    [d, f, g] = b[i6(0x236)](a0bm, c, 0x0);
    if (b[i6(0x1e9)](f, 0x1) || b[i6(0xed3)](c[d], 0xffffn) !== 0x3n)
        throw new Error(b['tbWmM']);
    const [h, i, j] = a0bm(c, b[i6(0xbeb)](d, f)), k = b['jxrMd'](Number, b[i6(0xed3)](b[i6(0x5b0)](c[h], 0x30n), 0xffffn));
    if (b['lbsSC'](k, 0x4)) {
        const [u, v] = b['EcdjU'](a0bm, c, b[i6(0xbeb)](h, i));
        return {
            'ok': ![],
            'error': b[i6(0x236)](a0bp, c, b[i6(0xbeb)](u, v)) || b[i6(0x16d)]
        };
    }
    if (b[i6(0x4f2)](k, 0x0))
        return {
            'ok': ![],
            'error': b[i6(0x8e1)](b[i6(0xecc)], k)
        };
    const [l, m, n] = b[i6(0x236)](a0bm, c, b[i6(0x160)](h, i));
    if (!n)
        return {
            'ok': ![],
            'error': b[i6(0x4b3)]
        };
    const o = c[b[i6(0x160)](l, m)];
    if (b[i6(0x95f)](b[i6(0xed3)](o, 0x3n), 0x3n))
        return {
            'ok': ![],
            'bootstrap': !![]
        };
    let p, q, r;
    [p, q, r] = b[i6(0x236)](a0bm, c, l + m);
    b['Tckvr'](q, 0x0) && b['Tckvr'](r, 0x1) && ([p, q, r] = b[i6(0x41c)](a0bm, c, b[i6(0x160)](p, q)));
    const s = b[i6(0x40f)](q, 0x0) ? b[i6(0xc73)](Number, c[p] & 0xffffn) : 0x0;
    if (s === 0x1) {
        const [w, x] = b['Ofaor'](a0bm, c, b[i6(0xbeb)](p, q)), y = b[i6(0x5d1)](a0bp, c, b['wJmwL'](b[i6(0x1ca)](w, x), 0x1));
        return {
            'ok': !![],
            'location': y
        };
    }
    const t = b['EcdjU'](a0bp, c, b['pqOwz'](p, q));
    return {
        'ok': ![],
        'error': b['gMjoL'](t, b[i6(0x16d)])
    };
}
function a0br(a) {
    const i7 = a0db, b = {
            'JhQeR': function (h, i) {
                return h(i);
            },
            'COWDW': i7(0xe90),
            'JGVCZ': function (h, i, j) {
                return h(i, j);
            },
            'KCIfp': function (h, i) {
                return h < i;
            },
            'HrmKy': 'unexpected\x20ConnectRequest\x20layout',
            'IanMB': function (h, i, j) {
                return h(i, j);
            },
            'yDIXU': function (h, i) {
                return h + i;
            },
            'wBlgy': function (h, i) {
                return h(i);
            },
            'JMWKS': function (h, i) {
                return h & i;
            }
        }, c = b[i7(0x491)](a0bn, a);
    if (!c[i7(0xc93)])
        throw new Error(b['COWDW']);
    let d, f, g;
    [d, f, g] = b['JGVCZ'](a0bm, c, 0x0);
    if (b[i7(0xe1b)](f, 0x1) || g < 0x2)
        throw new Error(b['HrmKy']);
    return {
        'dest': b[i7(0x7e5)](a0bp, c, b[i7(0xbf8)](d, f)),
        'type': b[i7(0xfb4)](Number, b[i7(0x882)](c[d], 0xffffn)),
        'metadata': b[i7(0x7e5)](a0bo, c, b[i7(0xbf8)](b[i7(0xbf8)](d, f), 0x1)) || []
    };
}
function a0bs(a, b) {
    const i8 = a0db, c = {
            'KXtcd': function (h, i) {
                return h || i;
            },
            'UwZYo': function (h, i) {
                return h + i;
            }
        }, d = new a0bi(), f = d[i8(0x46b)](0x1), g = d[i8(0x46b)](0x2);
    return d[i8(0xa5a)](f, g, 0x0, 0x2), d['writeBytes'](g, c[i8(0x152)](a, ''), !![]), d['writeStructList'](c[i8(0x213)](g, 0x1), b[i8(0xc93)], 0x0, 0x2, (h, i) => {
        const i9 = i8;
        d[i9(0x67c)](i, b[h][0x0], !![]), d['writeBytes'](i + 0x1, b[h][0x1], !![]);
    }), d['finish']();
}
const a0bt = {
    '.js': 'text/javascript;\x20charset=utf-8',
    '.mjs': a0db(0x81b),
    '.css': 'text/css;\x20charset=utf-8',
    '.json': 'application/json;\x20charset=utf-8',
    '.map': 'application/json;\x20charset=utf-8',
    '.wasm': 'application/wasm',
    '.html': a0db(0xfc9),
    '.htm': a0db(0xfc9),
    '.svg': a0db(0x235),
    '.xml': 'application/xml',
    '.woff': a0db(0x60e),
    '.woff2': 'font/woff2',
    '.png': a0db(0xb0e),
    '.jpg': a0db(0xf9a),
    '.jpeg': 'image/jpeg',
    '.gif': a0db(0xd70),
    '.ico': a0db(0xca2)
};
function a0bu(a) {
    const ia = a0db, b = a['endsWith']('/') ? a[ia(0x234)](0x0, -0x1) : a, c = b['lastIndexOf']('.');
    if (c < 0x0)
        return '';
    return a0bt[b[ia(0x234)](c)[ia(0xcdb)]()] || '';
}
function a0bv(a) {
    const ib = a0db, b = {
            'RpHKc': ib(0xd8d),
            'txvXu': function (c, d) {
                return c + d;
            },
            'rigaW': function (c, d) {
                return c % d;
            }
        };
    if (Array[ib(0x9af)](a))
        return Buffer[ib(0xc0a)](a);
    if (typeof a !== b[ib(0x20b)])
        throw new Error(ib(0x9e7));
    return Buffer[ib(0xc0a)](b['txvXu'](a, '='['repeat'](b[ib(0x284)](-a['length'], 0x4))), ib(0x9d9));
}
const a0bw = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
function a0bx(a) {
    const ic = a0db, b = {
            'sbIxM': ic(0xfc2),
            'VFAZV': function (c, d) {
                return c(d);
            },
            'VZpMK': function (c, d) {
                return c + d;
            },
            'ntUSt': ic(0xf35),
            'fOFxh': 'quick\x20tunnel\x20request\x20was\x20rejected:\x20',
            'tUnbR': function (c, d) {
                return c !== d;
            },
            'oEiLs': ic(0x7a4),
            'OafaG': ic(0x9ba),
            'XDLZT': function (c, d) {
                return c(d);
            },
            'nQdrH': ic(0x658),
            'sNzoM': function (c, d) {
                return c === d;
            },
            'blvUa': ic(0xf2a),
            'myZAD': 'POST',
            'gTfGu': ic(0x980),
            'rixdj': ic(0x712)
        };
    return new Promise((c, d) => {
        const ig = ic, f = {
                'iABmy': b['sbIxM'],
                'qBNnb': function (j, k) {
                    const id = a0b;
                    return b[id(0x4e8)](j, k);
                },
                'Bnwsh': function (j, k) {
                    const ie = a0b;
                    return b[ie(0x99f)](j, k);
                },
                'TwOON': b[ig(0x937)],
                'Enekr': b[ig(0x25b)],
                'BnPGA': function (j, k) {
                    return b['tUnbR'](j, k);
                },
                'nddSj': 'string',
                'phVQY': function (j, k) {
                    return j(k);
                },
                'JWDtY': b['oEiLs'],
                'NxInx': b['OafaG'],
                'LfEsU': ig(0x712),
                'TIUEJ': ig(0x816)
            };
        let g;
        try {
            g = new URL(b[ig(0x99f)](a[ig(0xd62)](/\/+$/, ''), ig(0x907)));
        } catch (j) {
            b[ig(0xed7)](d, new Error(b[ig(0x99f)](b['nQdrH'], j['message'])));
            return;
        }
        const h = b[ig(0xdb9)](g[ig(0xe9e)], b[ig(0x517)]) ? a0h : a0g, i = h[ig(0x4f3)](g, {
                'method': b[ig(0x1b9)],
                'headers': {
                    'Content-Type': b[ig(0xe30)],
                    'User-Agent': ig(0xdda)
                },
                'timeout': 0x3a98
            }, k => {
                const ih = ig, l = {
                        'UFmfu': f[ih(0x18a)],
                        'RThRI': function (n, o) {
                            const ii = ih;
                            return f[ii(0x761)](n, o);
                        },
                        'VsjpT': function (n, o) {
                            const ij = ih;
                            return f[ij(0xcc4)](n, o);
                        },
                        'nutpt': f[ih(0x421)],
                        'ewQjF': function (n, o) {
                            return n + o;
                        },
                        'eEuyd': f[ih(0xdd7)],
                        'ZbzMt': function (n, o) {
                            return n(o);
                        },
                        'JIaoJ': function (n, o) {
                            const ik = ih;
                            return f[ik(0x1b7)](n, o);
                        },
                        'gmeDr': function (n, o) {
                            return n !== o;
                        },
                        'GoxPN': f[ih(0x839)],
                        'xsQnh': ih(0x857),
                        'nfPyQ': function (n, o) {
                            return n(o);
                        },
                        'hfikO': function (n, o) {
                            const il = ih;
                            return f[il(0x1038)](n, o);
                        },
                        'YHCdv': f['JWDtY']
                    }, m = [];
                k['on'](f[ih(0x145)], n => m[ih(0x66f)](n)), k['on'](f[ih(0x478)], d), k['on'](f[ih(0x2b0)], () => {
                    const im = ih, n = Buffer[im(0x7b6)](m), o = k['statusCode'];
                    let p;
                    try {
                        p = JSON[im(0x49c)](n[im(0x34b)](l['UFmfu']));
                    } catch (r) {
                        l[im(0x570)](d, new Error(l[im(0x2c0)](l[im(0x2c0)](im(0xd96), o) + l[im(0x4b1)], n[im(0xb99)](0x0, 0x12c)[im(0x34b)](l[im(0x432)]))));
                        return;
                    }
                    const q = p['result'] || {};
                    if (!(p['success'] ?? !![]) || !q) {
                        d(new Error(l[im(0x766)](l[im(0x72b)], JSON[im(0xc0c)](p[im(0x417)]))));
                        return;
                    }
                    try {
                        const s = l[im(0x79d)](String, q['id']);
                        if (!a0bw[im(0xc82)](s))
                            throw new Error('bad\x20tunnel\x20id');
                        if (l[im(0x4c8)](typeof q[im(0x7bb)], im(0xd8d)) || l['gmeDr'](typeof q[im(0xedf)], l[im(0x7de)]))
                            throw new Error(l[im(0x371)]);
                        const t = l[im(0x707)](a0bv, q[im(0x849)]), u = Buffer[im(0xc0a)](s[im(0xd62)](/-/g, ''), 'hex');
                        l[im(0xb59)](c, [
                            q['hostname'],
                            q[im(0x7bb)],
                            t,
                            u
                        ]);
                    } catch (v) {
                        d(new Error(l[im(0x2c0)](l[im(0x3c6)], v[im(0x4e2)])));
                    }
                });
            });
        i['on'](b[ig(0x79e)], k => d(new Error(ig(0x658) + k[ig(0x4e2)]))), i[ig(0x816)]();
    });
}
function a0by(a) {
    const io = a0db;
    return a[io(0x281)](([b, c]) => Buffer['from'](b, 'utf8')[io(0x34b)]('base64')['replace'](/=+$/, '') + ':' + Buffer[io(0xc0a)](c, io(0xfc2))[io(0x34b)](io(0x9d9))[io(0xd62)](/=+$/, ''))['join'](';');
}
class a0bz {
    constructor(a) {
        const ip = a0db, b = {
                'wyyTD': ip(0xad3),
                'nQiBY': ip(0x712),
                'FUaEq': ip(0x403),
                'hXTxB': 'end'
            }, c = b['wyyTD'][ip(0xe84)]('|');
        let d = 0x0;
        while (!![]) {
            switch (c[d++]) {
            case '0':
                this[ip(0xd6b)] = [];
                continue;
            case '1':
                a['on']('data', f => {
                    const iq = ip;
                    this[iq(0xfd6)] = this['buffer'][iq(0xc93)] ? Buffer[iq(0x7b6)]([
                        this[iq(0xfd6)],
                        f
                    ]) : f, this[iq(0x737)]();
                });
                continue;
            case '2':
                this['closed'] = ![];
                continue;
            case '3':
                a['on'](b[ip(0xeb7)], f => {
                    const ir = ip;
                    this[ir(0xdc4)] = f, this[ir(0x737)]();
                });
                continue;
            case '4':
                this[ip(0xeec)] = a;
                continue;
            case '5':
                this[ip(0xfd6)] = Buffer['alloc'](0x0);
                continue;
            case '6':
                a['on'](b[ip(0xd08)], () => {
                    const is = ip;
                    this['closed'] = !![], this[is(0x737)]();
                });
                continue;
            case '7':
                this[ip(0xdc4)] = null;
                continue;
            case '8':
                a['on'](b['hXTxB'], () => {
                    const it = ip;
                    this[it(0x289)] = !![], this[it(0x737)]();
                });
                continue;
            }
            break;
        }
    }
    [a0db(0x737)]() {
        const iu = a0db, a = {
                'tvihe': function (b, c) {
                    return b > c;
                },
                'BNCWu': iu(0xffe)
            };
        while (a[iu(0x6a4)](this[iu(0xd6b)]['length'], 0x0)) {
            const b = this[iu(0xd6b)][0x0];
            if (this[iu(0xfd6)][iu(0xc93)] >= b[iu(0xfbf)]) {
                this[iu(0xd6b)][iu(0xe47)]();
                const c = this[iu(0xfd6)][iu(0xb99)](0x0, b['need']);
                this['buffer'] = this[iu(0xfd6)][iu(0xb99)](b['need']), b[iu(0x568)](c);
            } else {
                if (this[iu(0xdc4)] !== null)
                    this[iu(0xd6b)][iu(0xe47)](), b[iu(0x5ec)](this[iu(0xdc4)]);
                else {
                    if (this[iu(0x289)])
                        this[iu(0xd6b)][iu(0xe47)](), b[iu(0x5ec)](new Error(a[iu(0x757)]));
                    else
                        break;
                }
            }
        }
    }
    ['readExact'](a) {
        const iv = a0db, b = {
                'emodc': function (c, d) {
                    return c !== d;
                },
                'ZpMku': function (c, d) {
                    return c >= d;
                },
                'njCdX': iv(0xffe)
            };
        if (b[iv(0x187)](this[iv(0xdc4)], null))
            return Promise[iv(0x5ec)](this[iv(0xdc4)]);
        if (b[iv(0x5e2)](this[iv(0xfd6)][iv(0xc93)], a)) {
            const c = this[iv(0xfd6)][iv(0xb99)](0x0, a);
            return this[iv(0xfd6)] = this[iv(0xfd6)][iv(0xb99)](a), Promise['resolve'](c);
        }
        if (this[iv(0x289)])
            return Promise[iv(0x5ec)](new Error(b[iv(0xc62)]));
        return new Promise((d, f) => {
            const iw = iv;
            this[iw(0xd6b)][iw(0x66f)]({
                'need': a,
                'resolve': d,
                'reject': f
            }), this[iw(0x737)]();
        });
    }
}
class a0bA {
    constructor(a, b, c, d, f, g, h, i = null, j = ![], k = null) {
        const ix = a0db, l = ix(0xc89)[ix(0xe84)]('|');
        let m = 0x0;
        while (!![]) {
            switch (l[m++]) {
            case '0':
                this[ix(0x1a2)] = new a0be();
                continue;
            case '1':
                this['sock'] = a;
                continue;
            case '2':
                this[ix(0xdd4)] = ![];
                continue;
            case '3':
                this[ix(0x1cd)] = h;
                continue;
            case '4':
                this[ix(0xce5)] = null;
                continue;
            case '5':
                this[ix(0xf4f)] = 0xffff;
                continue;
            case '6':
                this['accountTag'] = c;
                continue;
            case '7':
                this[ix(0x1c8)] = new Map();
                continue;
            case '8':
                this[ix(0xee6)] = new a0bz(a);
                continue;
            case '9':
                this['tunnelUrl'] = i;
                continue;
            case '10':
                this['registrationFailed'] = ![];
                continue;
            case '11':
                this[ix(0x5c6)] = k || { 'printed': ![] };
                continue;
            case '12':
                this['showTunnel'] = j;
                continue;
            case '13':
                this[ix(0x380)] = b;
                continue;
            case '14':
                this[ix(0xe7e)] = g;
                continue;
            case '15':
                this['tunnelSecret'] = d;
                continue;
            case '16':
                this['registered'] = ![];
                continue;
            case '17':
                this[ix(0x53f)] = new Map();
                continue;
            case '18':
                this[ix(0x461)] = f;
                continue;
            case '19':
                this[ix(0x1029)] = a0b5;
                continue;
            case '20':
                this[ix(0xb65)] = [];
                continue;
            }
            break;
        }
    }
    [a0db(0xdfa)](a, b, c, d = Buffer['alloc'](0x0)) {
        const iy = a0db, f = {
                'penQs': function (h, i) {
                    return h > i;
                },
                'evMQP': iy(0x295),
                'dEydQ': function (h, i) {
                    return h & i;
                }
            };
        if (f['penQs'](d[iy(0xc93)], 0xffffff))
            throw new Error(f[iy(0xb02)]);
        const g = Buffer[iy(0x46b)](0x9);
        g[iy(0x3b8)](d[iy(0xc93)], 0x0, 0x3), g[0x3] = a, g[0x4] = b, g['writeUInt32BE'](f['dEydQ'](c, 0x7fffffff), 0x5), this['sock']['write'](Buffer['concat']([
            g,
            d
        ]));
    }
    [a0db(0xaa1)](a, b, c = ![]) {
        const iz = a0db, d = {
                'MQPSP': function (h, i) {
                    return h(i);
                }
            }, f = d[iz(0xc52)](a0bh, b), g = 0x4 | (c ? 0x1 : 0x0);
        this[iz(0xdfa)](0x1, g, a, f);
    }
    [a0db(0x9fe)](a) {
        const iA = a0db, b = {
                'XRnkD': function (c, d) {
                    return c > d;
                }
            };
        if (this[iA(0xf4f)] > 0x0 && b[iA(0x80b)](this[iA(0x1c8)][iA(0xd5d)](a) ?? 0xffff, 0x0))
            return Promise['resolve']();
        return new Promise(c => {
            const iB = iA;
            this[iB(0xb65)]['push']({
                'streamId': a,
                'resolve': c
            });
        });
    }
    ['_notifyWindows']() {
        const iC = a0db, a = {
                'Sovwu': function (c, d) {
                    return c > d;
                },
                'hrQft': function (c, d) {
                    return c > d;
                }
            }, b = [];
        for (const c of this[iC(0xb65)]) {
            const d = this['streamWindows'][iC(0xd5d)](c[iC(0x8ef)]) ?? 0xffff;
            a['Sovwu'](this['connectionWindow'], 0x0) && a[iC(0x651)](d, 0x0) ? c[iC(0x568)]() : b['push'](c);
        }
        this[iC(0xb65)] = b;
    }
    [a0db(0x1044)]() {
        const iD = a0db;
        for (const a of this['windowWaiters']) {
            a['resolve']();
        }
        this[iD(0xb65)] = [];
    }
    async [a0db(0xf2e)](a, b, c = ![]) {
        const iE = a0db, d = {
                'VxCSP': function (h, i) {
                    return h - i;
                },
                'IEoos': function (h, i) {
                    return h >= i;
                },
                'mvFcQ': function (h, i) {
                    return h + i;
                }
            }, f = b[iE(0xc93)];
        let g = 0x0;
        do {
            await this[iE(0x9fe)](a);
            if (this[iE(0xdd4)])
                return;
            const h = this[iE(0x1c8)][iE(0xd5d)](a) ?? 0xffff, i = Math['min'](d[iE(0x4a1)](f, g), this[iE(0xf4f)], h, this[iE(0x1029)]), j = c && d[iE(0x648)](d[iE(0x1034)](g, i), f) ? 0x1 : 0x0, k = b['subarray'](g, g + i);
            this['connectionWindow'] -= i, this['streamWindows']['set'](a, d[iE(0x4a1)](h, i)), this[iE(0xdfa)](0x0, j, a, k), g += i;
        } while (g < f);
    }
    ['sendWindowUpdate'](a, b) {
        const iF = a0db;
        if (b > 0x0) {
            const c = Buffer[iF(0x46b)](0x4);
            c[iF(0xce4)](b & 0x7fffffff, 0x0), this['sendFrame'](0x8, 0x0, a, c);
        }
    }
    async [a0db(0x904)]() {
        const iG = a0db, a = {
                'mOPnQ': function (i, j) {
                    return i & j;
                }
            }, b = await this[iG(0xee6)][iG(0xce1)](0x9), c = b['readUIntBE'](0x0, 0x3), d = b[0x3], f = b[0x4], g = a[iG(0xa38)](b[iG(0x101a)](0x5), 0x7fffffff), h = await this[iG(0xee6)]['readExact'](c);
        return [
            d,
            f,
            g,
            h
        ];
    }
    async ['readHeaders'](a, b, c) {
        const iH = a0db, d = {
                'nSPFI': function (g, h) {
                    return g & h;
                },
                'uKton': function (g, h) {
                    return g > h;
                },
                'tuxEU': iH(0xd52),
                'gcCfm': function (g, h) {
                    return g & h;
                },
                'XwdAM': function (g, h) {
                    return g & h;
                },
                'yuzZA': function (g, h) {
                    return g !== h;
                },
                'wxulA': iH(0x511)
            };
        if (d[iH(0x262)](a, 0x8)) {
            const g = c[0x0];
            c = c[iH(0xb99)](0x1);
            if (d[iH(0x1020)](g, c['length']))
                throw new Error(d['tuxEU']);
            c = g ? c[iH(0xb99)](0x0, c[iH(0xc93)] - g) : c;
        }
        d[iH(0x5b1)](a, 0x20) && (c = c[iH(0xb99)](0x5));
        const f = [c];
        while (!d['XwdAM'](a, 0x4)) {
            const h = await this[iH(0x904)]();
            if (h[0x0] !== 0x9 || d[iH(0xa34)](h[0x2], b))
                throw new Error(d[iH(0x5ea)]);
            f[iH(0x66f)](h[0x3]), a = h[0x1];
        }
        return this[iH(0x1a2)][iH(0x1f4)](Buffer[iH(0x7b6)](f));
    }
    [a0db(0xa81)](a) {
        const iI = a0db, b = {
                'lvokp': function (c, d) {
                    return c !== d;
                }
            };
        if (b[iI(0x76b)](this[iI(0xce5)], null))
            return;
        this[iI(0xce5)] = new a0bC(this, a, this[iI(0x1cd)]), this['sendHeaders'](a, [[
                iI(0xb24),
                iI(0x34f)
            ]]), this['control'][iI(0x8dc)](this[iI(0x753)], this[iI(0xbe8)], this['tunnelId'], this['connIndex']);
    }
    [a0db(0x7da)](a, b) {
        const iJ = a0db, c = {
                'NBCBw': iJ(0xfc2),
                'YFGCM': function (g, h, i) {
                    return g(h, i);
                },
                'dhcjx': iJ(0x34f),
                'eVpER': 'content-type',
                'WHFPp': iJ(0x980),
                'hmSlE': function (g, h) {
                    return g(h);
                }
            };
        let d = 0x0;
        try {
            const g = JSON['parse'](b[iJ(0xc93)] ? b[iJ(0x34b)](c[iJ(0x818)]) : '{}'), h = c['YFGCM'](parseInt, g[iJ(0xc2c)], 0xa);
            !Number[iJ(0x3e6)](h) && (d = h);
        } catch (i) {
        }
        const f = Buffer[iJ(0xc0a)](JSON[iJ(0xc0c)]({ 'latestAppliedVersion': d }));
        this[iJ(0xaa1)](a, [
            [
                iJ(0xb24),
                c[iJ(0xc5b)]
            ],
            [
                c[iJ(0x546)],
                c[iJ(0xfcd)]
            ],
            [
                iJ(0x595),
                c[iJ(0x61a)](String, f['length'])
            ]
        ]), this['sendData'](a, f, !![]);
    }
    [a0db(0x260)](a, b) {
        const iK = a0db, c = {
                'bGCAJ': '3|0|2|1|4',
                'AozTU': function (g, h) {
                    return g === h;
                }
            }, d = c['bGCAJ'][iK(0xe84)]('|');
        let f = 0x0;
        while (!![]) {
            switch (d[f++]) {
            case '0':
                if (b[iK(0x2b9)])
                    return;
                continue;
            case '1':
                b[iK(0x30d)] = !![];
                continue;
            case '2':
                if (b[iK(0x30d)])
                    return;
                continue;
            case '3':
                if (c[iK(0x1e5)](b['upgrade'], iK(0xdc8))) {
                    this[iK(0x7da)](a, Buffer[iK(0x7b6)](b[iK(0x378)]));
                    return;
                }
                continue;
            case '4':
                this[iK(0xb4d)](a, b)[iK(0x653)](() => {
                });
                continue;
            }
            break;
        }
    }
    async ['proxyRequest'](a, b) {
        const iL = a0db, c = {
                'dotbj': iL(0x595),
                'ANPEB': iL(0x1ac),
                'DMhMP': iL(0x460),
                'iIqhF': 'cf-proxy-',
                'feomX': function (d, f) {
                    return d === f;
                },
                'DvFZB': iL(0x9c0),
                'XeLKN': function (d, f) {
                    return d === f;
                },
                'xBIzK': 'upgrade',
                'SjhkN': function (d, f) {
                    return d === f;
                },
                'MOjPk': iL(0xa1b),
                'xBLSy': function (d, f) {
                    return d(f);
                },
                'WHfWh': iL(0xf4a),
                'VjcWM': function (d, f) {
                    return d === f;
                },
                'uAvvH': iL(0xb24),
                'KviAU': function (d, f) {
                    return d(f);
                },
                'dpYaX': iL(0xa06),
                'LzrIX': iL(0x647),
                'KWLyC': '{\x22src\x22:\x22origin\x22,\x22flow_rate_limited\x22:false}',
                'TkuCL': function (d, f) {
                    return d + f;
                },
                'RaZji': iL(0xdf3),
                'swNhJ': iL(0x435)
            };
        try {
            const d = await a0bF(this[iL(0x380)], b[iL(0xb10)], b[iL(0x257)], b[iL(0x3b2)], Buffer[iL(0x7b6)](b[iL(0x378)])), f = [], g = [];
            for (const [k, l] of d['headers']) {
                const m = k[iL(0xcdb)]();
                m === c['dotbj'] && g[iL(0x66f)]([
                    m,
                    l
                ]);
                const n = m['startsWith'](c[iL(0x736)]) || m[iL(0xe8a)](c['DMhMP']) || m['startsWith'](c[iL(0xc23)]) || m[iL(0xe8a)](':');
                (!n || c['feomX'](m, c[iL(0x5c4)]) || c[iL(0x9b5)](m, c[iL(0x412)]) || c[iL(0x54f)](m, c[iL(0xf75)])) && f[iL(0x66f)]([
                    m,
                    l
                ]);
            }
            if (!f[iL(0x979)](([o]) => o === iL(0xf4a))) {
                const o = c[iL(0x7bc)](a0bu, b[iL(0x257)]);
                o && f[iL(0x66f)]([
                    c['WHfWh'],
                    o
                ]);
            }
            const h = a0by(f), i = c['VjcWM'](d['status'], 0x65) ? 0xc8 : d[iL(0xa44)], j = [
                    [
                        c[iL(0xb47)],
                        c['KviAU'](String, i)
                    ],
                    ...g,
                    [
                        c['dpYaX'],
                        h
                    ],
                    [
                        c[iL(0x45b)],
                        c[iL(0xe3a)]
                    ]
                ];
            this[iL(0xaa1)](a, j);
            for await (const p of d[iL(0x378)]) {
                await this[iL(0xf2e)](a, p, ![]);
            }
            await this[iL(0xf2e)](a, Buffer[iL(0x46b)](0x0), !![]);
        } catch (q) {
            this[iL(0x1cd)][iL(0xd74)](c[iL(0x82d)](iL(0x583) + a, c[iL(0x4dc)]) + q);
            try {
                this['sendHeaders'](a, [[
                        c['uAvvH'],
                        c[iL(0x973)]
                    ]], !![]);
            } catch (r) {
            }
        }
    }
    async ['run']() {
        const iM = a0db, a = {
                'gBfJB': iM(0xe65),
                'ryxjC': function (d, f) {
                    return d + f;
                },
                'QfwMA': function (d, f) {
                    return d === f;
                },
                'RHlLe': function (d, f) {
                    return d & f;
                },
                'JvZCE': function (d, f) {
                    return d % f;
                },
                'lhJkE': iM(0x86d),
                'aKtvw': function (d, f) {
                    return d + f;
                },
                'QsPnP': function (d, f) {
                    return d === f;
                },
                'SMAWy': function (d, f) {
                    return d - f;
                },
                'KJwWj': function (d, f) {
                    return d + f;
                },
                'ATWSQ': function (d, f) {
                    return d >= f;
                },
                'czWXl': function (d, f) {
                    return d <= f;
                },
                'BxiIH': function (d, f) {
                    return d === f;
                },
                'qMxJN': function (d, f) {
                    return d === f;
                },
                'KVuBF': function (d, f) {
                    return d === f;
                }
            }, b = await this['reader'][iM(0xce1)](0x18);
        if (!b[iM(0x557)](Buffer[iM(0xc0a)]('PRI\x20*\x20HTTP/2.0\x0d\x0a\x0d\x0aSM\x0d\x0a\x0d\x0a')))
            throw new Error(a[iM(0x1022)]);
        const c = Buffer[iM(0x46b)](0x6);
        c[iM(0x100c)](0x3, 0x0), c['writeUInt32BE'](0x64, 0x2), this['sendFrame'](0x4, 0x0, 0x0, c);
        this[iM(0x84d)] && !this[iM(0x5c6)][iM(0xd45)] && (process[iM(0xa5e)][iM(0xbf1)](a[iM(0x64e)](this[iM(0x6a8)], '\x0a')), this[iM(0x5c6)][iM(0xd45)] = !![]);
        try {
            while (!this[iM(0xdd4)]) {
                const [d, f, g, h] = await this[iM(0x904)]();
                if (a[iM(0xf61)](d, 0x4)) {
                    if (!a[iM(0x8ca)](f, 0x1)) {
                        if (a[iM(0x96c)](h[iM(0xc93)], 0x6))
                            throw new Error(a[iM(0xa6e)]);
                        for (let i = 0x0; i < h[iM(0xc93)]; i += 0x6) {
                            const j = h[iM(0xc9c)](i), k = h[iM(0x101a)](a['aKtvw'](i, 0x2));
                            if (a[iM(0x323)](j, 0x4)) {
                                const l = a[iM(0xeed)](k, 0xffff);
                                for (const m of this['streamWindows']['keys']()) {
                                    this[iM(0x1c8)]['set'](m, Math[iM(0x9a4)](0x0, a[iM(0xf5e)](this[iM(0x1c8)]['get'](m), l)));
                                }
                            } else
                                a[iM(0xf61)](j, 0x5) && a[iM(0xf2c)](k, 0x4000) && a[iM(0x381)](k, 0xffffff) && (this[iM(0x1029)] = k);
                        }
                        this[iM(0xdfa)](0x4, 0x1, 0x0);
                    }
                    continue;
                }
                if (a[iM(0x2ec)](d, 0x6)) {
                    !a[iM(0x8ca)](f, 0x1) && this['sendFrame'](0x6, 0x1, 0x0, h);
                    continue;
                }
                if (a['QsPnP'](d, 0x8)) {
                    if (h[iM(0xc93)] !== 0x4)
                        continue;
                    const n = a[iM(0x8ca)](h['readUInt32BE'](0x0), 0x7fffffff);
                    a['QsPnP'](g, 0x0) ? this['connectionWindow'] += n : this['streamWindows'][iM(0x759)](g, (this[iM(0x1c8)][iM(0xd5d)](g) ?? 0xffff) + n);
                    this['_notifyWindows']();
                    continue;
                }
                if (a[iM(0xf61)](d, 0x3)) {
                    this[iM(0x53f)][iM(0x8c3)](g);
                    continue;
                }
                if (d === 0x7)
                    break;
                if (a[iM(0xa4f)](d, 0x1)) {
                    const o = await this[iM(0xf96)](f, g, h);
                    !this['streamWindows'][iM(0x7a1)](g) && this['streamWindows']['set'](g, 0xffff);
                    this[iM(0x163)](g, f, o);
                    continue;
                }
                if (a['KVuBF'](d, 0x0)) {
                    this[iM(0x726)](g, f, h);
                    continue;
                }
            }
        } finally {
            this[iM(0xdd4)] = !![], this[iM(0x1044)]();
            for (const p of this['streams']['values']()) {
                p['websocketProxy'] && p[iM(0x100b)]['stop']();
            }
            try {
                this[iM(0x73e)]['destroy']();
            } catch (q) {
            }
        }
    }
    [a0db(0x163)](a, b, c) {
        const iN = a0db, d = {
                'sRWmv': function (i, j) {
                    return i === j;
                },
                'AsZZw': iN(0x5cc),
                'kTOMm': iN(0xbd6),
                'DBQXL': ':authority',
                'YhGsg': ':protocol',
                'GuQYD': iN(0x2b9),
                'Jaqvy': function (i, j) {
                    return i(j);
                },
                'OkyCK': function (i, j) {
                    return i & j;
                }
            }, f = {};
        for (const [i, j] of c) {
            i['startsWith'](':') ? f[i] = j : f[i[iN(0xcdb)]()] = j;
        }
        const g = (f[a0b3] || '')[iN(0xc69)]()[iN(0xcdb)]();
        if (d[iN(0xb92)](g, a0b4)) {
            this[iN(0xa81)](a);
            b & 0x1 && (this[iN(0xce5)][iN(0x30d)] = !![]);
            return;
        }
        const h = {
            'method': f[d['AsZZw']] || d[iN(0x36d)],
            'path': f[iN(0xaa0)] || '/',
            'authority': f[d['DBQXL']] || '',
            'headers': c[iN(0x407)](([k]) => !k[iN(0xe8a)](':')),
            'body': [],
            'upgrade': g,
            'websocket': d['sRWmv'](g, iN(0x2b9)) || (f[d[iN(0x245)]] || '')[iN(0xcdb)]() === d['GuQYD'],
            'ended': d['Jaqvy'](Boolean, d[iN(0x1ef)](b, 0x1)),
            'finished': ![]
        };
        this[iN(0x53f)][iN(0x759)](a, h);
        if (h[iN(0x2b9)])
            h[iN(0x100b)] = new a0bB(this, a, h, this[iN(0x380)], this[iN(0x1cd)]), h[iN(0x100b)][iN(0x8dc)]();
        else
            h['ended'] && this[iN(0x260)](a, h);
    }
    [a0db(0x726)](a, b, c) {
        const iO = a0db, d = {
                'buLnW': function (g, h) {
                    return g !== h;
                },
                'kCdNO': function (g, h) {
                    return g === h;
                },
                'OSTdz': function (g, h) {
                    return g(h);
                },
                'MMgMQ': function (g, h) {
                    return g & h;
                }
            };
        this['sendWindowUpdate'](0x0, c[iO(0xc93)]), this[iO(0xee0)](a, c['length']);
        if (d['buLnW'](this[iO(0xce5)], null) && d['kCdNO'](this[iO(0xce5)][iO(0x8ef)], a)) {
            this[iO(0xce5)][iO(0x5f6)](c);
            b & 0x1 && (this[iO(0xce5)]['finished'] = !![]);
            return;
        }
        const f = this['streams']['get'](a);
        if (d[iO(0xb2c)](f, undefined))
            return;
        if (d[iO(0x817)](f['websocketProxy'], undefined)) {
            f[iO(0x100b)][iO(0x5f6)](c, d[iO(0xaae)](Boolean, d[iO(0xd21)](b, 0x1)));
            return;
        }
        c[iO(0xc93)] && f['body'][iO(0x66f)](c), d['MMgMQ'](b, 0x1) && (f[iO(0xec3)] = !![], this[iO(0x260)](a, f));
    }
}
class a0bB {
    constructor(a, b, c, d, f) {
        const iP = a0db;
        this[iP(0x9c0)] = a, this[iP(0x8ef)] = b, this['request'] = c, this[iP(0x380)] = d, this[iP(0x1cd)] = f, this[iP(0xf33)] = [], this[iP(0xd6b)] = [], this['stopped'] = ![], this['sock'] = null;
    }
    [a0db(0x8dc)]() {
        const iQ = a0db;
        this[iQ(0x68c)]()[iQ(0x653)](() => {
        });
    }
    [a0db(0x5f6)](a, b = ![]) {
        const iR = a0db;
        a[iR(0xc93)] && this[iR(0xf33)]['push'](a), b && this[iR(0xf33)][iR(0x66f)](null), this[iR(0x45a)]();
    }
    [a0db(0xfaf)]() {
        const iS = a0db;
        if (this['stopped'])
            return;
        this['stopped'] = !![], this[iS(0x45a)]();
        if (this[iS(0x73e)] !== null)
            try {
                this[iS(0x73e)][iS(0xa60)]();
            } catch (a) {
            }
    }
    ['_wake']() {
        const iT = a0db, a = {
                'jdwqi': function (b) {
                    return b();
                }
            };
        for (const b of this[iT(0xd6b)]) {
            a[iT(0x641)](b);
        }
        this['waiters'] = [];
    }
    async [a0db(0x292)]() {
        const iU = a0db;
        while (!this[iU(0xdd4)]) {
            if (this[iU(0xf33)][iU(0xc93)])
                return this[iU(0xf33)][iU(0xe47)]();
            await new Promise(a => this['waiters'][iU(0x66f)](a));
        }
        return null;
    }
    async [a0db(0x68c)]() {
        const iV = a0db, a = {
                'EREnk': function (b, c) {
                    return b(c);
                },
                'xNWDG': function (b, c) {
                    return b === c;
                },
                'Qzlyp': 'content-length',
                'pzDMu': iV(0x460),
                'ykcuA': iV(0x838),
                'zvxDw': iV(0x9c0),
                'LJPSf': iV(0xa63),
                'CvtiT': function (b, c) {
                    return b(c);
                },
                'Ooqxp': iV(0xa06),
                'WvzDm': iV(0x587),
                'heSUJ': function (b, c) {
                    return b + c;
                },
                'GCgeo': iV(0x170),
                'rfLNr': iV(0xf15),
                'czCSG': iV(0x435)
            };
        try {
            this['sock'] = await a['EREnk'](a0bD, this[iV(0x380)]), this[iV(0x807)]();
            const b = await a0bG(this['sock']), c = [], d = [];
            for (const [i, j] of b[iV(0x3b2)]) {
                const k = i[iV(0xcdb)]();
                a[iV(0xcb3)](k, a[iV(0x956)]) && d[iV(0x66f)]([
                    k,
                    j
                ]);
                const l = k[iV(0xe8a)](iV(0x1ac)) || k[iV(0xe8a)](a[iV(0xa2e)]) || k[iV(0xe8a)](a[iV(0x669)]) || k[iV(0xe8a)](':');
                (!l || k === a[iV(0xc3d)] || k === a[iV(0x5a3)] || k === 'sec-websocket-accept') && c['push']([
                    k,
                    j
                ]);
            }
            const f = a[iV(0x7a9)](a0by, c), g = a[iV(0xcb3)](b['status'], 0x65) ? 0xc8 : b[iV(0xa44)], h = [
                    [
                        ':status',
                        String(g)
                    ],
                    ...d,
                    [
                        a['Ooqxp'],
                        f
                    ],
                    [
                        iV(0x647),
                        a[iV(0xec0)]
                    ]
                ];
            this['connection'][iV(0xaa1)](this[iV(0x8ef)], h), this['writeToOrigin']()[iV(0x653)](() => {
            }), await this[iV(0xaa7)](b[iV(0xbc7)]);
        } catch (m) {
            this[iV(0x1cd)][iV(0xd74)](a['heSUJ'](a[iV(0x1df)](a[iV(0x320)], this[iV(0x8ef)]), a[iV(0xb21)]) + m);
            try {
                this[iV(0x9c0)][iV(0xaa1)](this[iV(0x8ef)], [[
                        ':status',
                        a[iV(0xbef)]
                    ]], !![]);
            } catch (n) {
            }
        } finally {
            this[iV(0xfaf)]();
        }
    }
    async [a0db(0xaa7)](a) {
        const iW = a0db;
        a[iW(0xc93)] && await this[iW(0x9c0)][iW(0xf2e)](this['streamId'], a, ![]);
        for await (const b of this[iW(0x73e)]) {
            if (this[iW(0xdd4)])
                break;
            await this['connection']['sendData'](this[iW(0x8ef)], b, ![]);
        }
        !this[iW(0xdd4)] && await this['connection'][iW(0xf2e)](this['streamId'], Buffer[iW(0x46b)](0x0), !![]);
    }
    async ['writeToOrigin']() {
        const iX = a0db, a = {
                'kpjFu': function (b, c) {
                    return b === c;
                }
            };
        while (!this['stopped']) {
            const b = await this[iX(0x292)]();
            if (a[iX(0x67f)](b, null))
                return;
            try {
                this['sock'][iX(0xbf1)](b);
            } catch (c) {
                this['stopped'] = !![];
                return;
            }
        }
    }
    [a0db(0x807)]() {
        const iY = a0db, a = {
                'aMMTo': function (i, j) {
                    return i + j;
                },
                'sUpAI': function (i, j) {
                    return i + j;
                },
                'BLyqZ': iY(0xd7c),
                'ngGZt': function (i, j) {
                    return i === j;
                },
                'QEdKe': iY(0xc8d),
                'mvvnx': function (i, j) {
                    return i === j;
                },
                'tsSZV': 'upgrade',
                'fmfTf': function (i, j) {
                    return i === j;
                },
                'nXTif': function (i, j) {
                    return i === j;
                },
                'aEjmm': function (i, j) {
                    return i === j;
                },
                'VeXSN': iY(0x380),
                'UUnMi': function (i, j) {
                    return i + j;
                },
                'WDeNz': iY(0xd09),
                'kLVSL': function (i, j) {
                    return i + j;
                },
                'wFmxB': 'Origin:\x20https://',
                'BgmoT': function (i, j) {
                    return i + j;
                },
                'tHbfe': 'base64',
                'FdVeB': iY(0x466),
                'ZUirk': 'Connection:\x20Upgrade',
                'laCLn': iY(0x404)
            }, b = new URL(this[iY(0x380)]), c = this[iY(0x4f3)][iY(0x257)][iY(0xe8a)]('/') ? this[iY(0x4f3)][iY(0x257)] : a['aMMTo']('/', this['request'][iY(0x257)]), d = [a[iY(0x3e2)](a[iY(0x158)](iY(0x290), c), a['BLyqZ'])];
        let f = ![], g = ![], h = ![];
        for (const [i, j] of this[iY(0x4f3)]['headers']) {
            const k = i[iY(0xcdb)]();
            if (a[iY(0x9ec)](k, a[iY(0x405)]) || a['ngGZt'](k, iY(0x9c0)) || a[iY(0xe3c)](k, a[iY(0x8f2)]) || a[iY(0xe3c)](k, iY(0x595)) || a[iY(0xcd7)](k, iY(0x7b0)))
                continue;
            if (a[iY(0x8f3)](k, 'sec-websocket-key'))
                f = !![];
            else {
                if (a['aEjmm'](k, 'sec-websocket-version'))
                    g = !![];
                else
                    k === a[iY(0xe6e)] && (h = !![]);
            }
            d['push'](a['UUnMi'](i, ':\x20') + j);
        }
        d[iY(0x66f)](a[iY(0x952)] + b['host']), !h && this[iY(0x4f3)][iY(0xd68)] && d[iY(0x66f)](a[iY(0x9c4)](a[iY(0xb7c)], this[iY(0x4f3)][iY(0xd68)])), !f && d[iY(0x66f)](a['BgmoT'](iY(0xa7b), a0k[iY(0x3e5)](0x10)[iY(0x34b)](a[iY(0x45f)]))), !g && d[iY(0x66f)](a[iY(0xfa8)]), d[iY(0x66f)](a[iY(0x6e6)]), d[iY(0x66f)]('Upgrade:\x20websocket'), this[iY(0x73e)]['write'](Buffer[iY(0xc0a)](d['join']('\x0d\x0a') + iY(0x37f), a[iY(0xb16)]));
    }
}
class a0bC {
    constructor(a, b, c, d = {}) {
        const iZ = a0db, f = {
                'lbdHu': function (g, h) {
                    return g === h;
                }
            };
        this[iZ(0x9c0)] = a, this['streamId'] = b, this[iZ(0x1cd)] = c, this[iZ(0xfd6)] = Buffer[iZ(0x46b)](0x0), this[iZ(0x30d)] = ![], this['quicPreamble'] = f['lbdHu'](d[iZ(0x18d)], !![]);
    }
    [a0db(0x8dc)](a, b, c, d) {
        const j0 = a0db, f = {
                'DrtBo': function (g, h) {
                    return g(h);
                }
            };
        this[j0(0x9c0)][j0(0xf2e)](this['streamId'], f[j0(0x89d)](a0bj, 0x0), ![]), this[j0(0x9c0)][j0(0xf2e)](this[j0(0x8ef)], a0bk(0x1, 0x0, a, b, c, d), ![]);
    }
    [a0db(0x5f6)](a) {
        const j1 = a0db, b = {
                'MsuEl': function (f, g) {
                    return f(g);
                },
                'shuWE': j1(0xb76),
                'rLXRJ': j1(0xab5),
                'faAXt': function (f, g) {
                    return f + g;
                },
                'EBhmn': j1(0xaa3),
                'yVpWh': function (f, g) {
                    return f + g;
                },
                'yRYzW': j1(0xf6d)
            };
        this[j1(0xfd6)] = this[j1(0xfd6)][j1(0xc93)] ? Buffer[j1(0x7b6)]([
            this[j1(0xfd6)],
            a
        ]) : a;
        let c, d;
        [c, d] = b[j1(0xbad)](a0bl, this[j1(0xfd6)]), this[j1(0xfd6)] = d;
        for (const f of c) {
            try {
                const g = b[j1(0xbad)](a0bq, f);
                if (g[j1(0x38a)])
                    continue;
                g['ok'] ? (this[j1(0x1cd)]['info'](b[j1(0x32f)] + (g[j1(0xddd)] || b[j1(0x270)])), this['connection'][j1(0xe7b)] = !![]) : (this[j1(0x1cd)][j1(0xd74)](b[j1(0x8b0)](b[j1(0x2e4)], g['error'] || j1(0xad8))), this[j1(0x9c0)][j1(0x6bd)] = !![], this[j1(0x9c0)][j1(0xdd4)] = !![]);
            } catch (h) {
                this[j1(0x1cd)][j1(0x7a5)](b['yVpWh'](b[j1(0x684)], h));
            }
        }
    }
}
function a0bD(a) {
    const j2 = a0db, b = {
            'VFeYO': j2(0xe11),
            'VoVYa': function (c, d) {
                return c(d);
            },
            'RcTnz': function (c, d, f) {
                return c(d, f);
            },
            'Fzqxv': j2(0x712),
            'OgAPk': j2(0xe13),
            'dAZWy': 'origin\x20must\x20be\x20an\x20http://\x20or\x20https://\x20URL',
            'evyXG': j2(0xd3c),
            'iOYys': function (c, d) {
                return c(d);
            },
            'dXozn': function (c, d) {
                return c === d;
            },
            'xrDZd': j2(0xf2a),
            'MyhEo': j2(0xe23)
        };
    return new Promise((c, d) => {
        const j4 = j2, f = {
                'CQUoI': function (n, o, p) {
                    const j3 = a0b;
                    return b[j3(0xaf5)](n, o, p);
                }
            };
        let g;
        try {
            g = new URL(a);
        } catch (n) {
            d(new Error(b[j4(0x36e)]));
            return;
        }
        if (![
                b[j4(0x563)],
                j4(0xf2a)
            ]['includes'](g[j4(0xe9e)]) || !g[j4(0xedf)]) {
            b['iOYys'](d, new Error(b[j4(0x36e)]));
            return;
        }
        const h = b[j4(0x810)](g[j4(0xe9e)], b[j4(0x62d)]), i = g['port'] || (h ? 0x1bb : 0x50), j = a0i['connect']({
                'host': g[j4(0xedf)],
                'port': i
            });
        let k = ![];
        const l = (o, p) => {
                const j5 = j4, q = b[j5(0xbd5)][j5(0xe84)]('|');
                let r = 0x0;
                while (!![]) {
                    switch (q[r++]) {
                    case '0':
                        j[j5(0x580)](j5(0x712), m);
                        continue;
                    case '1':
                        j[j5(0xd88)](0x0);
                        continue;
                    case '2':
                        k = !![];
                        continue;
                    case '3':
                        if (k)
                            return;
                        continue;
                    case '4':
                        b['VoVYa'](o, p);
                        continue;
                    }
                    break;
                }
            }, m = o => {
                const j6 = j4;
                !k && f[j6(0x438)](l, d, o);
            };
        j['on'](b[j4(0x1fd)], m), j[j4(0xd88)](0x7530, () => j[j4(0xa60)](new Error('origin\x20connection\x20timeout'))), j['on'](b[j4(0x8ea)], () => {
            const j7 = j4, o = {
                    'kJNsC': function (q, r, s) {
                        return b['RcTnz'](q, r, s);
                    }
                };
            if (!h) {
                l(c, j);
                return;
            }
            const p = a0j['connect']({
                'socket': j,
                'servername': g[j7(0xedf)]
            });
            p['on'](b[j7(0x1fd)], q => {
                const j8 = j7;
                !k && o[j8(0xf0c)](l, d, q);
            }), p['on'](b[j7(0x43f)], () => {
                f['CQUoI'](l, c, p);
            });
        });
    });
}
function a0bE(a) {
    const j9 = a0db, b = {
            'fmOPg': function (d, f) {
                return d < f;
            },
            'UPrgG': function (d, f) {
                return d + f;
            }
        }, c = [];
    for (let d = 0x0; b['fmOPg'](d, a['rawHeaders'][j9(0xc93)]); d += 0x2) {
        c[j9(0x66f)]([
            a[j9(0x65c)][d],
            a['rawHeaders'][b['UPrgG'](d, 0x1)]
        ]);
    }
    return c;
}
function a0bF(a, b, c, d, f) {
    const ja = a0db, g = {
            'sjUru': function (h, i) {
                return h(i);
            },
            'VQiKq': ja(0x836),
            'vmisj': ja(0xd3c),
            'oLUgN': 'https:',
            'pDdOr': function (h, i) {
                return h === i;
            },
            'bNabc': 'connection',
            'dPzLD': ja(0x7b0),
            'EsfhU': ja(0x8e6),
            'hkPva': ja(0x58e),
            'VurYH': function (h, i) {
                return h(i);
            },
            'nsLEL': function (h, i) {
                return h + i;
            },
            'RyEkQ': ja(0x712)
        };
    return new Promise((h, i) => {
        const jb = ja, j = {
                'KlCYI': function (r, s) {
                    return g['sjUru'](r, s);
                }
            };
        let k;
        try {
            k = new URL(a);
        } catch (r) {
            g['sjUru'](i, new Error(g[jb(0xcca)]));
            return;
        }
        if (![
                g['vmisj'],
                g[jb(0xde9)]
            ]['includes'](k[jb(0xe9e)]) || !k[jb(0xedf)]) {
            i(new Error(g[jb(0xcca)]));
            return;
        }
        const l = g[jb(0xe79)](k[jb(0xe9e)], g['oLUgN']), m = k[jb(0xfad)] || (l ? 0x1bb : 0x50), n = {};
        for (const [s, t] of d) {
            const u = s['toLowerCase']();
            if (g[jb(0xe79)](u, jb(0xc8d)) || g['pDdOr'](u, g[jb(0x803)]) || u === g[jb(0x85d)] || u === 'content-length')
                continue;
            n[s] = t;
        }
        n[g[jb(0xb9b)]] = k[jb(0xc8d)];
        f['length'] && (n[g['hkPva']] = g[jb(0xea9)](String, f['length']));
        const o = c[jb(0xe8a)]('/') ? c : g['nsLEL']('/', c), p = l ? a0h : a0g, q = p[jb(0x4f3)]({
                'hostname': k[jb(0xedf)],
                'port': m,
                'path': o,
                'method': b,
                'headers': n,
                'timeout': 0x7530
            }, v => {
                const jc = jb;
                j[jc(0xd92)](h, {
                    'status': v[jc(0x18c)],
                    'headers': j[jc(0xd92)](a0bE, v),
                    'body': v
                });
            });
        q['on'](g[jb(0x5db)], v => i(v)), q['end'](f[jb(0xc93)] ? f : undefined);
    });
}
function a0bG(a) {
    const jd = a0db, b = {
            'dLWSy': 'data',
            'ZgKdg': jd(0x712),
            'HclYw': jd(0x816),
            'yYzJB': jd(0x403),
            'hCfTV': jd(0x37f),
            'TYPkx': function (c, d) {
                return c < d;
            },
            'VAdoY': function (c) {
                return c();
            },
            'kEyXy': function (c, d, f) {
                return c(d, f);
            },
            'ymVLb': function (c, d) {
                return c > d;
            },
            'dMudY': function (c, d) {
                return c + d;
            },
            'maMmC': function (c, d) {
                return c(d);
            },
            'QahzP': function (c, d) {
                return c(d);
            }
        };
    return new Promise((c, d) => {
        const jf = jd, f = {
                'sCrFs': function (l) {
                    return l();
                },
                'taeTu': function (l, m) {
                    const je = a0b;
                    return b[je(0xb17)](l, m);
                },
                'PjrWQ': jf(0xbed)
            };
        let g = Buffer[jf(0x46b)](0x0);
        const h = () => {
                const jg = jf;
                a[jg(0x580)](b[jg(0x1011)], i), a[jg(0x580)](b[jg(0x424)], j), a[jg(0x580)](b[jg(0xf54)], k), a[jg(0x580)](b[jg(0xf64)], k);
            }, i = l => {
                const jh = jf;
                g = g[jh(0xc93)] ? Buffer['concat']([
                    g,
                    l
                ]) : l;
                const m = g[jh(0xc49)](b[jh(0x40a)]);
                if (b[jh(0xfca)](m, 0x0))
                    return;
                b[jh(0x855)](h);
                const n = g[jh(0xb99)](0x0, m)[jh(0x34b)](jh(0x404)), o = n['split']('\x0d\x0a'), p = o[0x0][jh(0xe84)]('\x20'), q = b[jh(0xa45)](parseInt, p[0x1], 0xa);
                if (!Number[jh(0x6ea)](q)) {
                    d(new Error('malformed\x20HTTP/1.1\x20response\x20status'));
                    return;
                }
                const r = [];
                for (let s = 0x1; b['TYPkx'](s, o[jh(0xc93)]); s++) {
                    const t = o[s];
                    if (!t)
                        continue;
                    const u = t['indexOf'](':');
                    b[jh(0xb15)](u, 0x0) && r[jh(0x66f)]([
                        t[jh(0x234)](0x0, u)[jh(0xc69)](),
                        t[jh(0x234)](b[jh(0x515)](u, 0x1))['trim']()
                    ]);
                }
                b[jh(0xdeb)](c, {
                    'status': q,
                    'headers': r,
                    'rest': g['subarray'](b['dMudY'](m, 0x4))
                });
            }, j = l => {
                const ji = jf;
                f[ji(0x9cd)](h), f['taeTu'](d, l);
            }, k = () => {
                const jj = jf;
                h(), d(new Error(f[jj(0xfc3)]));
            };
        a['on'](b[jf(0x1011)], i), a['on'](b[jf(0x424)], j), a['on'](b[jf(0xf54)], k), a['on'](jf(0x403), k);
    });
}
function a0bH(a) {
    const jk = a0db, b = {
            'tTGRp': jk(0x89f),
            'xCplO': function (f, g) {
                return f === g;
            },
            'tvQFj': jk(0xadc),
            'RvvzB': function (f, g) {
                return f !== g;
            },
            'llTxi': jk(0xe07),
            'eOYxm': function (f, g) {
                return f + g;
            },
            'lYgDd': jk(0x764),
            'YfHLE': function (f, g) {
                return f(g);
            },
            'sIKzB': 'CloudFlare\x20Origin\x20SSL',
            'KKErT': function (f, g) {
                return f + g;
            },
            'cVzLB': 'issuer\x20OU\x20mismatch:\x20',
            'cYUWW': jk(0x58d),
            'bzkPx': function (f, g) {
                return f(g);
            },
            'VgIMB': 'SAN\x20does\x20not\x20cover\x20h2.cftunnel.com'
        };
    if (!a || !a[jk(0x74f)])
        return jk(0xdcc);
    if (b[jk(0xe5d)](a['issuer']['O'], b['llTxi']))
        return b[jk(0x399)](b['lYgDd'], a['issuer']['O'] || '');
    if (!b[jk(0x1b0)](String, a[jk(0x74f)]['OU'] || '')[jk(0xe8a)](b[jk(0x47c)]))
        return b[jk(0x61c)](b[jk(0x637)], a[jk(0x74f)]['OU'] || '');
    if (!a[jk(0x490)] || b['RvvzB'](a[jk(0x490)]['CN'], b[jk(0xd3b)]))
        return jk(0xdbe);
    const c = b[jk(0x1a9)](String, a[jk(0xdbb)] || '')[jk(0xe84)](',')[jk(0x281)](f => f['trim']()['toLowerCase']()), d = c[jk(0x979)](f => {
            const jl = jk;
            if (!f[jl(0xe8a)](b[jl(0x194)]))
                return ![];
            const g = f['slice'](0x4);
            return b[jl(0x812)](g, b['tvQFj']) || b[jl(0x812)](g, jl(0xcb2)) || g['startsWith']('*.') && b['tvQFj']['endsWith'](g[jl(0x234)](0x1));
        });
    if (!d)
        return b[jk(0xf58)];
    return null;
}
function a0bI(a, b) {
    const jm = a0db, c = {
            'dUQlZ': function (h, i) {
                return h + i;
            },
            'srxVQ': jm(0x34c),
            'ZOOik': function (h, i) {
                return h !== i;
            },
            'MiEzH': jm(0xf21),
            'XebxZ': function (h, i) {
                return h(i);
            },
            'CRkHt': jm(0x712),
            'DXhdM': jm(0xe13),
            'hOkQi': function (h, i) {
                return h + i;
            },
            'zRsCC': function (h, i) {
                return h + i;
            },
            'FUKde': jm(0x267),
            'SAtvi': jm(0xf15),
            'pKqlt': function (h, i) {
                return h + i;
            },
            'LAkrI': jm(0x676),
            'RCfOq': function (h) {
                return h();
            }
        }, d = a0b1[jm(0x234)]()['sort'](() => Math[jm(0xf24)]() - 0.5);
    let f = null;
    const g = async () => {
        const jr = jm, h = {
                'NmHDF': function (i, j) {
                    return i(j);
                },
                'zbvyi': function (i, j) {
                    const jn = a0b;
                    return c[jn(0xe0f)](i, j);
                },
                'MMQAr': c['srxVQ'],
                'IJQuW': function (i, j) {
                    const jo = a0b;
                    return c[jo(0xba3)](i, j);
                },
                'rJwty': function (i, j) {
                    return i > j;
                },
                'Rytuq': function (i, j) {
                    const jp = a0b;
                    return c[jp(0xe0f)](i, j);
                },
                'Mslvv': c['MiEzH'],
                'NlnNe': function (i, j) {
                    const jq = a0b;
                    return c[jq(0x3e8)](i, j);
                },
                'kFPmw': c['CRkHt'],
                'uttYB': c[jr(0x961)]
            };
        for (const i of d) {
            try {
                return await new Promise((j, k) => {
                    const js = jr, l = a0j[js(0xe23)]({
                            'host': i,
                            'port': a0b2,
                            'ALPNProtocols': ['h2'],
                            'servername': 'h2.cftunnel.com',
                            'rejectUnauthorized': ![]
                        });
                    l[js(0xd88)](0x2710, () => l['destroy'](new Error(js(0x3d7)))), l['on'](h['kFPmw'], k), l['on'](h[js(0x586)], () => {
                        const jt = js;
                        if (a) {
                            const n = h[jt(0xa6d)](a0bH, l[jt(0x7ca)](![]));
                            if (n) {
                                l[jt(0xa60)](new Error(h[jt(0xe56)](h[jt(0xb74)], n)));
                                return;
                            }
                        }
                        const m = l['alpnProtocol'];
                        if (m && h['IJQuW'](m, 'h2')) {
                            l['destroy'](new Error(jt(0x57b)));
                            return;
                        }
                        h[jt(0x81d)](a0cO, 0x0) ? l[jt(0xd88)](a0cO, () => l['destroy'](new Error(jt(0xb37)))) : l[jt(0xd88)](0x0), b[jt(0x1028)](h['Rytuq'](h[jt(0xe56)](h[jt(0xec8)], i) + ':', a0b2)), h[jt(0x1f7)](j, l);
                    });
                });
            } catch (j) {
                f = j, b[jr(0xd74)](c[jr(0x946)](c[jr(0x992)](c[jr(0x3be)], i), c[jr(0x6c2)]) + j);
            }
        }
        throw new Error(c['pKqlt'](c['LAkrI'], f));
    };
    return c['RCfOq'](g);
}
const a0bJ = Buffer['from'](a0db(0x4cc), a0db(0x87b)), a0bK = Buffer[a0db(0xc0a)](a0db(0xf76), a0db(0x87b)), a0bL = Buffer[a0db(0x7b6)]([
        a0bJ,
        Buffer[a0db(0xc0a)]('01', a0db(0x404))
    ]), a0bM = Buffer[a0db(0x7b6)]([
        a0bK,
        Buffer['from']('01', a0db(0x404))
    ]), a0bN = {
        'http': 0x0,
        'websocket': 0x1,
        'tcp': 0x2
    }, a0bO = 'HttpMethod', a0bP = a0db(0x8bf), a0bQ = a0db(0xc13), a0bR = a0db(0x832), a0bS = 0x1, a0bT = a0db(0xb9a), a0bU = a0db(0x77d), a0bV = Buffer['from'](a0db(0xc38), 'hex'), a0bW = Buffer['from']('cf21ad74e59a6111be1d8c021e65b891c2a211167abb8c5e079e09e2c8a8339c', a0db(0x87b)), a0bX = 0x10, a0bY = 0x4, a0bZ = 0x4d0, a0c0 = 0x4b0, a0c1 = 0x0, a0c2 = 0x1, a0c3 = 0x2, a0c4 = [
        a0db(0x7eb),
        'handshake',
        a0db(0xdf8)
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
    const ju = a0db, b = {
            'merkP': function (d, f) {
                return d(f);
            },
            'VXUWN': function (d, f) {
                return d < f;
            }
        }, c = b[ju(0x24f)](BigInt, a);
    if (c < 0x40n)
        return 0x1;
    if (b[ju(0x55f)](c, 0x4000n))
        return 0x2;
    if (c < 0x40000000n)
        return 0x4;
    return 0x8;
}
function a0c8(a) {
    const jv = a0db, b = {
            'FVDWw': function (j, k) {
                return j < k;
            },
            'SezWg': function (j, k) {
                return j > k;
            },
            'cBolC': function (j, k) {
                return j(k);
            },
            'qUeYb': function (j, k) {
                return j & k;
            },
            'aBnXb': function (j, k) {
                return j | k;
            }
        }, c = BigInt(a);
    let d, f, g;
    if (c < 0x40n)
        f = 0x1, g = 0x0;
    else {
        if (b[jv(0x176)](c, 0x4000n))
            f = 0x2, g = 0x40;
        else
            c < 0x40000000n ? (f = 0x4, g = 0x80) : (f = 0x8, g = 0xc0);
    }
    d = Buffer[jv(0x46b)](f);
    let h = c;
    for (let j = f - 0x1; b[jv(0x3ee)](j, 0x0); j--) {
        d[j] = b[jv(0x4ee)](Number, b[jv(0x210)](h, 0xffn)), h >>= 0x8n;
    }
    return d[0x0] = b[jv(0xed1)](Number(h), g), d;
}
function a0c9(a, b) {
    const jw = a0db, c = {
            'lmeiz': function (h, j) {
                return h - j;
            },
            'wuKxR': function (h, j) {
                return h << j;
            },
            'uSUCm': function (h, j) {
                return h >> j;
            },
            'kDMDe': function (h, j) {
                return h < j;
            },
            'XADIX': function (h, j) {
                return h(j);
            },
            'DDmMJ': function (h, j) {
                return h & j;
            },
            'RAOcs': function (h, j) {
                return h | j;
            },
            'avzKq': function (h, j) {
                return h << j;
            },
            'xfyFm': function (h, j) {
                return h + j;
            }
        };
    if (c[jw(0x7ff)](a['length'], b) < 0x1)
        return null;
    const d = a[b], f = c[jw(0x809)](0x1, c['uSUCm'](d, 0x6));
    if (c[jw(0x179)](a[jw(0xc93)] - b, f))
        return null;
    let g = c[jw(0xa0f)](BigInt, c[jw(0x61b)](d, 0x3f));
    for (let h = 0x1; h < f; h++) {
        g = c[jw(0x34e)](c[jw(0xe5e)](g, 0x8n), BigInt(a[c['xfyFm'](b, h)]));
    }
    return [
        g,
        f
    ];
}
class a0ca {
    constructor() {
        const jx = a0db;
        this[jx(0xe83)] = [];
    }
    [a0db(0xac1)](a) {
        const jy = a0db, b = {
                'AskFm': function (c, d) {
                    return c & d;
                }
            };
        return this[jy(0xe83)]['push'](Buffer['from']([b[jy(0xd54)](a, 0xff)])), this;
    }
    [a0db(0x894)](a) {
        const jz = a0db;
        return this[jz(0xe83)]['push'](Buffer['isBuffer'](a) ? a : Buffer['from'](a)), this;
    }
    [a0db(0x791)](a, b) {
        const jA = a0db, c = {
                'oSayC': function (f, g) {
                    return f - g;
                },
                'cfGsp': function (f, g) {
                    return f >= g;
                },
                'WDlNe': function (f, g) {
                    return f(g);
                },
                'GwdZw': function (f, g) {
                    return f & g;
                }
            }, d = Buffer[jA(0x46b)](b);
        for (let f = c[jA(0x895)](b, 0x1); c['cfGsp'](f, 0x0); f--) {
            d[f] = c[jA(0x924)](Number, c['GwdZw'](a, 0xffn)), a >>= 0x8n;
        }
        return this[jA(0xe83)]['push'](d), this;
    }
    ['u8'](a) {
        const jB = a0db, b = {
                'UMrPc': function (c, d) {
                    return c & d;
                }
            };
        return this[jB(0xe83)]['push'](Buffer[jB(0xc0a)]([b[jB(0x621)](a, 0xff)])), this;
    }
    [a0db(0xaa8)](a) {
        const jC = a0db, b = {
                'NHgGV': function (d, f) {
                    return d & f;
                }
            }, c = Buffer[jC(0x46b)](0x2);
        return c[jC(0x100c)](b[jC(0xddc)](a, 0xffff), 0x0), this['parts'][jC(0x66f)](c), this;
    }
    [a0db(0x9f2)](a) {
        const jD = a0db, b = Buffer[jD(0x46b)](0x4);
        return b['writeUInt32BE'](a >>> 0x0, 0x0), this[jD(0xe83)][jD(0x66f)](b), this;
    }
    [a0db(0x3f4)](a) {
        const jE = a0db, b = {
                'NliBY': function (c, d) {
                    return c(d);
                }
            };
        return this['parts'][jE(0x66f)](b[jE(0x8f6)](a0c8, a)), this;
    }
    [a0db(0x1d3)]() {
        const jF = a0db;
        return Buffer[jF(0x7b6)](this[jF(0xe83)]);
    }
}
class a0cb {
    constructor(a) {
        const jG = a0db;
        this[jG(0xfd6)] = a, this[jG(0x17e)] = 0x0;
    }
    get [a0db(0x20e)]() {
        const jH = a0db, a = {
                'bQTGP': function (b, c) {
                    return b - c;
                }
            };
        return a['bQTGP'](this[jH(0xfd6)][jH(0xc93)], this[jH(0x17e)]);
    }
    ['byte']() {
        const jI = a0db, a = this[jI(0xfd6)][this[jI(0x17e)]];
        return this[jI(0x17e)] += 0x1, a;
    }
    [a0db(0xaa8)]() {
        const jJ = a0db, a = this[jJ(0xfd6)][jJ(0xc9c)](this[jJ(0x17e)]);
        return this[jJ(0x17e)] += 0x2, a;
    }
    [a0db(0x240)]() {
        const jK = a0db, a = this[jK(0xfd6)][jK(0x48c)](this['pos'], 0x3);
        return this['pos'] += 0x3, a;
    }
    [a0db(0x9f2)]() {
        const jL = a0db, a = this['buffer'][jL(0x101a)](this[jL(0x17e)]);
        return this['pos'] += 0x4, a;
    }
    [a0db(0x894)](a) {
        const jM = a0db, b = this[jM(0xfd6)]['subarray'](this[jM(0x17e)], this['pos'] + a);
        return this['pos'] += a, b;
    }
    [a0db(0x3f4)]() {
        const jN = a0db, a = {
                'zxbdp': function (c, d) {
                    return c === d;
                }
            }, b = a0c9(this[jN(0xfd6)], this[jN(0x17e)]);
        if (a[jN(0x562)](b, null))
            throw new Error(jN(0xa35));
        return this[jN(0x17e)] += b[0x1], b[0x0];
    }
    [a0db(0x102b)]() {
        const jO = a0db, a = {
                'iDeyO': function (c, d) {
                    return c > d;
                }
            }, b = this[jO(0x3f4)]();
        if (a[jO(0xdb7)](b, BigInt(Number[jO(0xde5)])))
            return Number[jO(0xde5)];
        return Number(b);
    }
}
function a0cc(a, b, c) {
    const jP = a0db;
    return a0k[jP(0xaf3)](a, b)['update'](c)[jP(0x2c7)]();
}
function a0cd(a, b, c, d) {
    const jQ = a0db, f = {
            'REltG': function (j, k) {
                return j < k;
            }
        }, g = [];
    let h = Buffer['alloc'](0x0), i = 0x1;
    while (f[jQ(0xbc2)](g['reduce']((j, k) => j + k['length'], 0x0), d)) {
        h = a0k['createHmac'](a, b)[jQ(0x20d)](Buffer[jQ(0x7b6)]([
            h,
            c,
            Buffer['from']([i])
        ]))[jQ(0x2c7)](), g[jQ(0x66f)](h), i++;
    }
    return Buffer[jQ(0x7b6)](g)['subarray'](0x0, d);
}
function a0ce(a, b, c, d, f) {
    const jR = a0db, g = {
            'pyWtT': 'tls13\x20',
            'lWNgE': jR(0xfc2),
            'JzNkL': function (k, l) {
                return k & l;
            },
            'KFDNW': function (k, l) {
                return k >> l;
            },
            'FjDrq': function (k, l, m, n, o) {
                return k(l, m, n, o);
            }
        }, h = Buffer[jR(0x7b6)]([
            Buffer[jR(0xc0a)](g[jR(0x8c7)], jR(0xfc2)),
            Buffer['from'](c, g['lWNgE'])
        ]), i = d || Buffer[jR(0x46b)](0x0), j = Buffer[jR(0x7b6)]([
            Buffer[jR(0xc0a)]([
                g[jR(0x579)](g[jR(0x9dd)](f, 0x8), 0xff),
                f & 0xff
            ]),
            Buffer[jR(0xc0a)]([h[jR(0xc93)]]),
            h,
            Buffer[jR(0xc0a)]([i[jR(0xc93)]]),
            i
        ]);
    return g[jR(0x59a)](a0cd, a, b, j, f);
}
class a0cf {
    constructor(a, b, c) {
        const jS = a0db, d = {
                'yIGYQ': jS(0x868),
                'LnRip': function (g, h, i, j, k, l) {
                    return g(h, i, j, k, l);
                },
                'ImqYL': function (g, h, i, j, k, l) {
                    return g(h, i, j, k, l);
                },
                'urmix': jS(0x8a1),
                'ONoqr': function (g, h) {
                    return g === h;
                },
                'TkoGK': 'aes-256-ecb'
            };
        this[jS(0xcda)] = a, this[jS(0x56d)] = b, this['secret'] = c;
        const f = b === d[jS(0x1f2)] ? 0x20 : 0x10;
        this['key'] = d[jS(0xe78)](a0ce, a, c, jS(0xefb), Buffer['alloc'](0x0), f), this['iv'] = d[jS(0x5fc)](a0ce, a, c, d[jS(0x473)], Buffer[jS(0x46b)](0x0), 0xc), this[jS(0x4e5)] = a0ce(a, c, 'quic\x20hp', Buffer[jS(0x46b)](0x0), f), this[jS(0x24a)] = d[jS(0x542)](f, 0x20) ? d[jS(0x2ff)] : jS(0x819), this[jS(0xd07)] = 0x10;
    }
    [a0db(0xa4b)](a) {
        const jT = a0db, b = {
                'nSatJ': function (f, g) {
                    return f(g);
                },
                'wRAlO': function (f, g) {
                    return f < g;
                },
                'NKpZa': function (f, g) {
                    return f - g;
                },
                'DLBSL': function (f, g) {
                    return f & g;
                }
            }, c = Buffer[jT(0xc0a)](this['iv']);
        let d = b[jT(0x4e9)](BigInt, a);
        for (let f = 0x0; b[jT(0x685)](f, 0x8); f++) {
            c[b[jT(0x5cd)](0xb, f)] ^= Number(b[jT(0xac8)](d, 0xffn)), d >>= 0x8n;
        }
        return c;
    }
    [a0db(0xdc9)](a) {
        const jU = a0db, b = a0k['createCipheriv'](this[jU(0x24a)], this['hpKey'], null);
        return b[jU(0x65d)](![]), Buffer[jU(0x7b6)]([
            b['update'](a),
            b[jU(0x4c3)]()
        ])[jU(0xb99)](0x0, 0x5);
    }
    ['seal'](a, b, c) {
        const jV = a0db, d = a0k['createCipheriv'](this[jV(0x56d)], this['key'], this[jV(0xa4b)](a));
        d[jV(0x211)](b);
        const f = Buffer[jV(0x7b6)]([
                d[jV(0x20d)](c),
                d[jV(0x4c3)]()
            ]), g = d[jV(0x3c8)]();
        return Buffer['concat']([
            f,
            g
        ]);
    }
    [a0db(0x188)](a, b, c) {
        const jW = a0db, d = {
                'hZnRB': function (g, h) {
                    return g - h;
                }
            }, f = a0k[jW(0xcd5)](this[jW(0x56d)], this[jW(0xd05)], this[jW(0xa4b)](a));
        return f[jW(0x211)](b), f[jW(0x9a3)](c['subarray'](d[jW(0xb3b)](c[jW(0xc93)], this[jW(0xd07)]))), Buffer['concat']([
            f[jW(0x20d)](c[jW(0xb99)](0x0, c[jW(0xc93)] - this[jW(0xd07)])),
            f['final']()
        ]);
    }
}
function a0cg(a, b) {
    const jX = a0db, c = {
            'HPPda': function (f, g, h, i, j, k) {
                return f(g, h, i, j, k);
            },
            'kadIT': jX(0x3ec)
        }, d = new a0cf(a[jX(0xcda)], a[jX(0x56d)], c[jX(0x68a)](a0ce, a[jX(0xcda)], a[jX(0x849)], c[jX(0xf20)], Buffer[jX(0x46b)](0x0), a[jX(0x849)][jX(0xc93)]));
    return b && (d[jX(0x4e5)] = a['hpKey']), d;
}
function a0ch(a, b) {
    const jY = a0db, c = {
            'hJoUZ': jY(0x103a),
            'vWJAE': jY(0xac6),
            'IBiNW': jY(0xea6),
            'JkZfL': function (i, j, k, l, m, n) {
                return i(j, k, l, m, n);
            },
            'AehWx': jY(0xed4)
        }, d = c[jY(0xbae)], f = a0cc(d, a0bV, a), g = b ? c[jY(0x48a)] : c[jY(0x664)], h = b ? c[jY(0x664)] : c[jY(0x48a)];
    return {
        'send': new a0cf(d, 'aes-128-gcm', c[jY(0xbbe)](a0ce, d, f, g, Buffer['alloc'](0x0), 0x20)),
        'recv': new a0cf(d, c[jY(0x661)], a0ce(d, f, h, Buffer[jY(0x46b)](0x0), 0x20))
    };
}
function a0ci(a, b, c) {
    const jZ = a0db, d = {
            'Fhnfk': function (g, h) {
                return g + h;
            },
            'QgiTY': function (g, h) {
                return g <= h;
            },
            'NPVAV': function (g, h) {
                return g >= h;
            },
            'qYXwW': function (g, h) {
                return g < h;
            },
            'zkDZu': function (g, h) {
                return g - h;
            }
        }, f = [];
    for (const g of a) {
        const h = g[jZ(0x8dc)], i = d[jZ(0xeb1)](g[jZ(0x8dc)], g[jZ(0xc93)]);
        if (d['QgiTY'](i, b) || d[jZ(0x71c)](h, c)) {
            f[jZ(0x66f)](g);
            continue;
        }
        d['qYXwW'](h, b) && f[jZ(0x66f)]({
            'start': h,
            'length': d['zkDZu'](b, h)
        }), i > c && f['push']({
            'start': c,
            'length': d['zkDZu'](i, c)
        });
    }
    return f;
}
function a0cj(c, d) {
    const k0 = a0db, f = {
            'YMvMy': function (i, j) {
                return i - j;
            },
            'WacwV': function (i, j) {
                return i <= j;
            }
        }, g = c['concat'](d)[k0(0xc70)]((i, j) => i[k0(0x8dc)] - j[k0(0x8dc)]), h = [];
    for (const i of g) {
        const j = h[k0(0xc93)] ? h[f[k0(0x903)](h['length'], 0x1)] : null, k = i[k0(0x8dc)] + i[k0(0xc93)];
        j && f[k0(0x7e9)](i[k0(0x8dc)], j[k0(0x8dc)] + j[k0(0xc93)]) ? j[k0(0xc93)] = Math[k0(0x9a4)](j['length'], f[k0(0x903)](k, j[k0(0x8dc)])) : h['push']({
            'start': i[k0(0x8dc)],
            'length': i[k0(0xc93)]
        });
    }
    return h;
}
class a0ck {
    constructor(a) {
        const k1 = a0db, b = { 'ORFNg': k1(0xbab) }, c = b[k1(0x746)]['split']('|');
        let d = 0x0;
        while (!![]) {
            switch (c[d++]) {
            case '0':
                this[k1(0x572)] = ![];
                continue;
            case '1':
                this[k1(0x9a6)] = ![];
                continue;
            case '2':
                this['connection'] = a;
                continue;
            case '3':
                this[k1(0xedb)] = [];
                continue;
            case '4':
                this[k1(0xf55)] = [];
                continue;
            case '5':
                this[k1(0xa94)] = 0x0;
                continue;
            case '6':
                this[k1(0x9ba)] = Buffer['alloc'](0x0);
                continue;
            }
            break;
        }
    }
    get [a0db(0xf2d)]() {
        const k2 = a0db;
        return this['data'][k2(0xc93)];
    }
    [a0db(0xb32)](a, b) {
        const k3 = a0db;
        a['length'] && (this[k3(0x9ba)] = Buffer[k3(0x7b6)]([
            this['data'],
            a
        ]), this['pending'][k3(0x66f)]({
            'start': this[k3(0x9ba)]['length'] - a[k3(0xc93)],
            'length': a[k3(0xc93)]
        })), b && (this['fin'] = !![], this[k3(0x572)] = !![]);
    }
    [a0db(0x30f)](a) {
        const k4 = a0db, b = {
                'pUSvi': function (g, h) {
                    return g <= h;
                },
                'CxBXv': function (g, h) {
                    return g + h;
                },
                'gmAGg': function (g, h) {
                    return g < h;
                },
                'yDDmQ': function (g, h) {
                    return g + h;
                },
                'GHRuo': function (g, h, i) {
                    return g(h, i);
                }
            };
        if (!this['pending'][k4(0xc93)] || b[k4(0xd35)](a, 0x0))
            return null;
        const c = this[k4(0xf55)][0x0], d = Math[k4(0xb95)](c[k4(0xc93)], a), f = {
                'start': c[k4(0x8dc)],
                'length': d
            };
        return c[k4(0x8dc)] += d, c[k4(0xc93)] -= d, !c[k4(0xc93)] && this[k4(0xf55)][k4(0xe47)](), f['bytes'] = this[k4(0x9ba)][k4(0xb99)](f[k4(0x8dc)], b['CxBXv'](f[k4(0x8dc)], d)), f[k4(0xd1a)] = b['gmAGg'](f[k4(0x8dc)], this[k4(0xa94)]), this[k4(0xa94)] = Math[k4(0x9a4)](this['frontier'], b[k4(0xf88)](f[k4(0x8dc)], d)), this[k4(0xedb)] = b[k4(0x662)](a0cj, this['unacked'], [{
                'start': f[k4(0x8dc)],
                'length': d
            }]), f;
    }
    [a0db(0x717)]() {
        const k5 = a0db;
        if (!this[k5(0x9a6)] || !this[k5(0x572)] || this[k5(0xf55)]['length'] || this[k5(0xedb)][k5(0xc93)])
            return ![];
        return this[k5(0x572)] = ![], !![];
    }
    [a0db(0x65b)](a, b, c) {
        const k6 = a0db, d = {
                'ANUcI': function (f, g) {
                    return f + g;
                },
                'pjnDK': function (f, g) {
                    return f >= g;
                }
            };
        this[k6(0xedb)] = a0ci(this['unacked'], a, d['ANUcI'](a, b)), c && this[k6(0x9a6)] && d[k6(0xbe4)](d['ANUcI'](a, b), this[k6(0x9ba)][k6(0xc93)]) && (this['finUnacked'] = ![]), this[k6(0x9c0)]['onSendProgress']();
    }
    ['loss']() {
        const k7 = a0db, a = {
                'XDdSm': function (b, c, d) {
                    return b(c, d);
                }
            };
        this[k7(0xedb)][k7(0xc93)] && (this[k7(0xa94)] = this[k7(0xedb)][0x0][k7(0x8dc)], this['pending'] = a[k7(0xf9f)](a0cj, this[k7(0xf55)], this['unacked'])[k7(0xc70)]((c, d) => c[k7(0x8dc)] - d['start']), this[k7(0xedb)] = []), this[k7(0x9a6)] && (this['finUnacked'] = !![]);
    }
    [a0db(0x1fa)](a) {
        const k8 = a0db, b = {
                'qHcDF': function (c, d, f, g) {
                    return c(d, f, g);
                },
                'pbIUb': function (c, d) {
                    return c + d;
                },
                'bFQrf': function (c, d, f) {
                    return c(d, f);
                }
            };
        for (const c of a) {
            if (!c[k8(0xc93)]) {
                c[k8(0x9a6)] && this[k8(0x9a6)] && (this['finUnacked'] = !![]);
                continue;
            }
            this['unacked'] = b[k8(0xa78)](a0ci, this[k8(0xedb)], c[k8(0x8dc)], b['pbIUb'](c[k8(0x8dc)], c['length'])), this[k8(0xf55)] = b['bFQrf'](a0cj, this[k8(0xf55)], [{
                    'start': c['start'],
                    'length': c[k8(0xc93)]
                }])[k8(0xc70)]((d, f) => d[k8(0x8dc)] - f[k8(0x8dc)]);
        }
    }
    [a0db(0x46a)]() {
        const k9 = a0db;
        return !this[k9(0xf55)][k9(0xc93)] && !this[k9(0xedb)][k9(0xc93)] && !this[k9(0x572)];
    }
}
class a0cl {
    constructor() {
        const ka = a0db;
        this[ka(0x64c)] = 0x0, this['pending'] = [];
    }
    ['accept'](a, b) {
        const kb = a0db, c = {
                'GhHRi': function (f, g) {
                    return f > g;
                },
                'GduPX': function (f, g) {
                    return f < g;
                },
                'WWshi': function (f, g) {
                    return f - g;
                },
                'lGeNq': function (f, g) {
                    return f >= g;
                },
                'gpaVg': function (f, g) {
                    return f < g;
                }
            };
        if (c[kb(0x3ef)](a, this[kb(0x64c)] + 0x100000))
            return Buffer[kb(0x46b)](0x0);
        if (c[kb(0x73a)](a, this[kb(0x64c)])) {
            const f = c[kb(0x853)](this[kb(0x64c)], a);
            if (c[kb(0xe27)](f, b['length']))
                return Buffer[kb(0x46b)](0x0);
            b = b[kb(0xb99)](f), a = this['contiguous'];
        }
        if (!b[kb(0xc93)])
            return Buffer[kb(0x46b)](0x0);
        if (a !== this[kb(0x64c)])
            return this['pending'][kb(0x66f)]({
                'start': a,
                'bytes': Buffer[kb(0xc0a)](b)
            }), Buffer['alloc'](0x0);
        const d = [b];
        this['contiguous'] += b[kb(0xc93)];
        for (let g = !![]; g;) {
            g = ![];
            for (let h = 0x0; c[kb(0x7aa)](h, this[kb(0xf55)][kb(0xc93)]); h++) {
                if (this['pending'][h][kb(0x8dc)] === this[kb(0x64c)]) {
                    d[kb(0x66f)](this['pending'][h][kb(0x894)]), this[kb(0x64c)] += this['pending'][h]['bytes'][kb(0xc93)], this['pending'][kb(0x659)](h, 0x1), g = !![];
                    break;
                }
            }
        }
        return Buffer['concat'](d);
    }
}
function a0cm(a, b, c, d) {
    const kc = a0db, f = {
            'BaDcT': function (j, k) {
                return j + k;
            },
            'GRdgL': function (j, k) {
                return j + k;
            },
            'lgRfm': function (j, k) {
                return j + k;
            },
            'mfmgw': function (j, k) {
                return j & k;
            },
            'MhrWl': function (j, k) {
                return j < k;
            }
        };
    if (b['length'] < f[kc(0x9a9)](f[kc(0x9a9)](c, 0x4), a0bX))
        return null;
    const g = a['mask'](b[kc(0xb99)](f[kc(0xed9)](c, 0x4), f[kc(0xed9)](f[kc(0xb72)](c, 0x4), a0bX))), h = Buffer[kc(0xc0a)](b);
    h[0x0] ^= f['mfmgw'](g[0x0], d ? 0xf : 0x1f);
    for (let j = 0x0; f['MhrWl'](j, a0bY); j++) {
        h[f[kc(0x9a9)](c, j)] ^= g[f[kc(0x9a9)](0x1, j)];
    }
    return h;
}
function a0cn(a, b, c, d) {
    const kd = a0db, f = {
            'fCHei': function (l, m) {
                return l < m;
            },
            'OcDIF': function (l, m) {
                return l + m;
            },
            'nblxe': function (l, m) {
                return l + m;
            },
            'jonDT': function (l, m) {
                return l + m;
            },
            'CvhUc': function (l, m) {
                return l + m;
            },
            'ehFUW': function (l, m) {
                return l + m;
            },
            'QdQym': function (l, m) {
                return l & m;
            },
            'mAZpi': function (l, m) {
                return l < m;
            },
            'RUGPC': function (l, m) {
                return l + m;
            },
            'WtFAN': function (l, m) {
                return l * m;
            },
            'iLicd': function (l, m) {
                return l + m;
            }
        };
    if (f[kd(0xb6c)](b[kd(0xc93)], f[kd(0x2c4)](f[kd(0xf4c)](c, 0x4), a0bX)))
        return null;
    const g = a[kd(0xdc9)](b[kd(0xb99)](f[kd(0x2c4)](c, 0x4), f[kd(0x8a7)](f[kd(0x880)](c, 0x4), a0bX))), h = Buffer['from'](b);
    h[0x0] ^= g[0x0] & (d ? 0xf : 0x1f);
    const j = f[kd(0xe6d)](f[kd(0xaa5)](h[0x0], 0x3), 0x1);
    for (let l = 0x0; f[kd(0x2f6)](l, j); l++) {
        h[f[kd(0xe6d)](c, l)] ^= g[f[kd(0x2c4)](0x1, l)];
    }
    let k = 0x0;
    for (let m = 0x0; m < j; m++) {
        k = f[kd(0x7e2)](f['WtFAN'](k, 0x100), h[c + m]);
    }
    return [
        h['subarray'](0x0, f['iLicd'](c, j)),
        k
    ];
}
function a0co(a, b, c) {
    const ke = a0db, d = {
            'fbsIn': function (j, k) {
                return j + k;
            },
            'OtGZL': function (j, k) {
                return j(k);
            },
            'kzXET': function (j, k) {
                return j(k);
            },
            'WaHsk': function (j, k) {
                return j | k;
            },
            'pFiPH': function (j, k) {
                return j & k;
            },
            'OvHKF': function (j, k) {
                return j(k);
            },
            'ImIro': function (j, k) {
                return j << k;
            },
            'NfgAi': function (j, k) {
                return j <= k;
            },
            'Hhamd': function (j, k) {
                return j > k;
            },
            'bhmyB': function (j, k) {
                return j + k;
            },
            'psxtj': function (j, k) {
                return j >= k;
            },
            'ssFYc': function (j, k) {
                return j << k;
            },
            'hTYzf': function (j, k) {
                return j(k);
            },
            'aEsBa': function (j, k) {
                return j(k);
            }
        }, f = d['fbsIn'](d[ke(0x25d)](BigInt, a), 0x1n), g = (0x1n << d[ke(0x366)](BigInt, b)) - 0x1n;
    let h = d[ke(0x8bc)](d[ke(0xd5f)](f, ~g), d['OvHKF'](BigInt, c));
    const i = d[ke(0x2d5)](0x1n, BigInt(b - 0x1));
    if (d['NfgAi'](h + i, f))
        h += d[ke(0x2d5)](0x1n, BigInt(b));
    else
        d[ke(0x851)](h, d[ke(0x732)](f, i)) && d[ke(0x767)](h, d[ke(0xcd2)](0x1n, d[ke(0x366)](BigInt, b))) && (h -= 0x1n << d['hTYzf'](BigInt, b));
    return d['aEsBa'](Number, h);
}
function a0cp(a) {
    const kf = a0db, b = {
            'whuPA': function (j, k) {
                return j - k;
            },
            'fmtog': function (j, k) {
                return j - k;
            },
            'tVbJi': function (j, k) {
                return j + k;
            },
            'ymEjB': function (j, k) {
                return j - k;
            }
        }, c = new a0ca();
    c['byte'](a0c5[kf(0x65b)]);
    const d = a['slice']()[kf(0xc70)]((j, k) => j[kf(0x8dc)] - k[kf(0x8dc)]), f = d[b[kf(0x1a6)](d[kf(0xc93)], 0x1)], g = f['start'] + f[kf(0xc93)] - 0x1;
    c[kf(0x3f4)](g), c['varint'](0x0), c[kf(0x3f4)](b[kf(0xa4d)](d[kf(0xc93)], 0x1)), c[kf(0x3f4)](b['whuPA'](g, f[kf(0x8dc)]));
    let h = f[kf(0x8dc)];
    for (let j = d[kf(0xc93)] - 0x2; j >= 0x0; j--) {
        const k = d[j], l = b['whuPA'](b['tVbJi'](k[kf(0x8dc)], k['length']), 0x1);
        c['varint'](b[kf(0x1a6)](h, l) - 0x2), c[kf(0x3f4)](b[kf(0xb70)](l, k['start'])), h = k[kf(0x8dc)];
    }
    return c[kf(0x1d3)]();
}
function a0cq(a) {
    const kg = a0db, b = {
            'OqmPp': function (k, l) {
                return k - l;
            },
            'HkTFt': function (k, l) {
                return k + l;
            },
            'dYqpG': function (k, l) {
                return k - l;
            },
            'CotlH': function (k, l) {
                return k < l;
            },
            'CLTHI': function (k, l) {
                return k - l;
            },
            'cGnob': function (k, l) {
                return k - l;
            },
            'AydZW': function (k, l) {
                return k - l;
            },
            'keImM': function (k, l) {
                return k + l;
            },
            'Bpdki': function (k, l) {
                return k / l;
            }
        }, c = a[kg(0x102b)](), d = a[kg(0x102b)](), f = a[kg(0x102b)](), g = a[kg(0x102b)](), h = [{
                'start': b['OqmPp'](c, g),
                'length': b[kg(0x6b1)](g, 0x1)
            }];
    let j = b[kg(0x294)](c, g);
    for (let k = 0x0; b[kg(0x261)](k, f); k++) {
        const l = a[kg(0x102b)](), m = a[kg(0x102b)](), n = b[kg(0x39b)](b['cGnob'](j, l), 0x2);
        h[kg(0x66f)]({
            'start': b[kg(0xc65)](n, m),
            'length': b['keImM'](m, 0x1)
        }), j = b[kg(0x39b)](n, m);
    }
    return h['ackDelay'] = b[kg(0x300)](d, 0x3e8), h;
}
function a0cr(a) {
    const kh = a0db, b = {
            'bYpWC': function (f, g) {
                return f(g);
            },
            'KVdhA': function (f, g) {
                return f < g;
            },
            'HgvwK': function (f, g) {
                return f === g;
            },
            'SVuWT': function (f, g) {
                return f === g;
            },
            'dSHLD': function (f, g) {
                return f === g;
            }
        }, c = {}, d = new a0cb(a);
    while (d[kh(0x20e)] > 0x0) {
        const f = b[kh(0x915)](Number, d[kh(0x3f4)]()), g = d[kh(0x102b)]();
        if (b['KVdhA'](d[kh(0x20e)], g))
            break;
        const h = d[kh(0x894)](g);
        if (b[kh(0x2cb)](h[kh(0xc93)], 0x1) || b['SVuWT'](h[kh(0xc93)], 0x2) || b[kh(0x655)](h[kh(0xc93)], 0x4) || b[kh(0x655)](h['length'], 0x8)) {
            let i = 0x0;
            for (const j of h) {
                i = i * 0x100 + j;
            }
            c[f] = i;
        } else
            c[f] = Buffer[kh(0xc0a)](h);
    }
    return c;
}
function a0cs(a) {
    const ki = a0db, b = {
            'pjNng': function (d, f) {
                return d === f;
            }
        }, c = new a0ca();
    for (const [d, f] of a) {
        let g;
        if (Buffer[ki(0x539)](f))
            g = f;
        else
            b[ki(0x355)](f, !![]) ? g = Buffer[ki(0x46b)](0x0) : g = a0c8(f);
        c[ki(0x3f4)](d), c[ki(0x3f4)](g['length']), c[ki(0x894)](g);
    }
    return c[ki(0x1d3)]();
}
function a0ct(a, b) {
    const c = Buffer['alloc'](0x4);
    return c[0x0] = a, c['writeUIntBE'](b['length'], 0x1, 0x3), Buffer['concat']([
        c,
        b
    ]);
}
function a0cu(a, b) {
    const kj = a0db, c = Buffer[kj(0x46b)](0x4);
    return c[kj(0x100c)](a, 0x0), c[kj(0x100c)](b['length'], 0x2), Buffer[kj(0x7b6)]([
        c,
        b
    ]);
}
class a0cv {
    constructor(a, b, c) {
        const kk = a0db, d = {
                'crstP': kk(0xec7),
                'BKZvn': kk(0x3b7),
                'YfFMn': kk(0xed4),
                'Jpimf': kk(0x351),
                'WBCXs': kk(0x103a)
            }, f = kk(0xd9f)[kk(0xe84)]('|');
        let g = 0x0;
        while (!![]) {
            switch (f[g++]) {
            case '0':
                this[kk(0x5f2)] = this['keyPair'][kk(0x5f2)][kk(0x3ad)]({
                    'type': d['crstP'],
                    'format': d[kk(0x1ab)]
                })[kk(0xb99)](-0x20);
                continue;
            case '1':
                this[kk(0xc7e)] = 0x20;
                continue;
            case '2':
                this['leafCert'] = null;
                continue;
            case '3':
                this[kk(0xc48)] = c;
                continue;
            case '4':
                this['alpn'] = b;
                continue;
            case '5':
                this[kk(0xd90)] = null;
                continue;
            case '6':
                this[kk(0x650)] = a;
                continue;
            case '7':
                this[kk(0x56d)] = d[kk(0xf93)];
                continue;
            case '8':
                this[kk(0x6f1)] = kk(0x8dc);
                continue;
            case '9':
                this[kk(0xb68)] = a0k[kk(0x8af)](d[kk(0xe22)]);
                continue;
            case '10':
                this[kk(0x161)] = [];
                continue;
            case '11':
                this[kk(0x9d0)] = null;
                continue;
            case '12':
                this[kk(0xcda)] = d[kk(0x101d)];
                continue;
            }
            break;
        }
    }
    ['transcript'](a) {
        const kl = a0db, b = a0k[kl(0x871)](this[kl(0xcda)]), c = a === undefined ? this[kl(0x161)] : this[kl(0x161)][kl(0x234)](0x0, a);
        for (const d of c) {
            b['update'](d);
        }
        return b[kl(0x2c7)]();
    }
    [a0db(0xc6d)]() {
        const km = a0db, a = {
                'CwGwW': function (p, q) {
                    return p + q;
                },
                'BlNKs': km(0xfc2),
                'IaNFH': function (p, q, r) {
                    return p(q, r);
                },
                'BuuZX': function (p, q, r) {
                    return p(q, r);
                },
                'azTBE': function (p, q, r) {
                    return p(q, r);
                },
                'DPRDS': function (p, q) {
                    return p & q;
                },
                'LjYLl': function (p, q) {
                    return p >> q;
                },
                'xavSE': km(0xafe)
            }, b = Buffer['from'](this[km(0x650)], km(0xfc2)), c = new a0ca()[km(0xaa8)](a['CwGwW'](b['length'], 0x3))[km(0xac1)](0x0)[km(0xaa8)](b[km(0xc93)])[km(0x894)](b)[km(0x1d3)](), d = new a0ca()['u16'](0x4)[km(0xaa8)](0x1d)['u16'](0x17)['build'](), f = new a0ca()['u16'](0x8)[km(0xaa8)](0x403)[km(0xaa8)](0x804)[km(0xaa8)](0x401)[km(0xaa8)](0x807)[km(0x1d3)](), g = new a0ca()['byte'](0x2)[km(0xaa8)](0x304)[km(0x1d3)](), h = new a0ca()['u16'](0x4 + this[km(0x5f2)][km(0xc93)])[km(0xaa8)](0x1d)[km(0xaa8)](this[km(0x5f2)][km(0xc93)])[km(0x894)](this['publicKey'])[km(0x1d3)](), i = Buffer[km(0x7b6)]([
                Buffer[km(0xc0a)]([this['alpn'][km(0xc93)]]),
                Buffer[km(0xc0a)](this[km(0xf8d)], a['BlNKs'])
            ]), j = new a0ca()[km(0xaa8)](i['length'])[km(0x894)](i)[km(0x1d3)](), k = new a0ca()['byte'](0x1)[km(0xac1)](0x1)[km(0x1d3)](), l = Buffer[km(0x7b6)]([
                a0cu(0x0, c),
                a0cu(0xa, d),
                a['IaNFH'](a0cu, 0xd, f),
                a0cu(0x2b, g),
                a['BuuZX'](a0cu, 0x33, h),
                a0cu(0x10, j),
                a[km(0xc12)](a0cu, 0x2d, k),
                a[km(0xc12)](a0cu, 0xff01, Buffer[km(0xc0a)]([0x0])),
                a[km(0xe8b)](a0cu, 0x39, this[km(0xc48)])
            ]), m = Buffer['from']([
                0x0,
                0x4,
                0x13,
                0x1,
                0x13,
                0x2
            ]), n = Buffer[km(0x7b6)]([
                Buffer['from']([
                    0x3,
                    0x3
                ]),
                a0k[km(0x3e5)](0x20),
                Buffer[km(0xc0a)]([0x0]),
                m,
                Buffer['from']([
                    0x1,
                    0x0
                ]),
                Buffer[km(0xc0a)]([
                    a[km(0x22b)](a[km(0x94b)](l[km(0xc93)], 0x8), 0xff),
                    l[km(0xc93)] & 0xff
                ]),
                l
            ]), o = a0ct(0x1, n);
        return this['messages'][km(0x66f)](o), this[km(0x6f1)] = a[km(0x792)], o;
    }
    [a0db(0x7dc)](a) {
        const kn = a0db, b = {
                'llQVU': function (d, f) {
                    return d < f;
                },
                'bYakk': function (d, f) {
                    return d !== f;
                },
                'xIZXX': kn(0x1036)
            };
        if (b[kn(0xdb6)](a['length'], 0x4))
            return null;
        if (b[kn(0xce3)](a[0x0], 0x2))
            throw new Error(b[kn(0x7b5)]);
        const c = a['readUIntBE'](0x1, 0x3);
        if (b[kn(0xdb6)](a[kn(0xc93)], 0x4 + c))
            return null;
        return a[kn(0xb99)](0x0, 0x4 + c);
    }
    [a0db(0x689)](a) {
        const ko = a0db, b = {
                'hCEaO': ko(0x804),
                'Nxuvk': function (q, r) {
                    return q < r;
                },
                'bPddQ': function (q, r) {
                    return q >= r;
                },
                'jUeTn': function (q, r) {
                    return q === r;
                },
                'zzFOI': function (q, r) {
                    return q === r;
                },
                'txIlc': ko(0x60f),
                'GLGmk': ko(0x171),
                'iOQKf': function (q, r) {
                    return q !== r;
                },
                'WWgfm': ko(0x1e4),
                'SColm': ko(0x103a),
                'CtuQI': 'aes-128-gcm',
                'jfocL': ko(0x411),
                'RZeMn': ko(0x868),
                'HCUhY': function (q, r) {
                    return q + r;
                },
                'VCbvy': ko(0x5a9),
                'JPROQ': ko(0x101f),
                'XXdLT': ko(0x87b),
                'qcdNd': ko(0x3b7),
                'hyzqG': ko(0xec7),
                'SkKJW': ko(0x774),
                'cZyHy': function (q, r, s, t) {
                    return q(r, s, t);
                },
                'mdjXX': function (q, r, s, t, u, v) {
                    return q(r, s, t, u, v);
                },
                'UvJDS': 'c\x20hs\x20traffic',
                'xpkfm': function (q, r, s, t, u, v) {
                    return q(r, s, t, u, v);
                },
                'vRsXt': 's\x20hs\x20traffic',
                'kMahY': ko(0x551)
            }, c = new a0cb(a[ko(0xb99)](0x4));
        c[ko(0xaa8)]();
        const d = c[ko(0x894)](0x20);
        if (d[ko(0x557)](a0bW))
            throw new Error(b['hCEaO']);
        const f = c[ko(0x894)](c[ko(0xac1)]()), g = c[ko(0xaa8)]();
        c[ko(0xac1)]();
        let h = null;
        const i = c[ko(0xaa8)]();
        let j = 0x0;
        while (b[ko(0x6fe)](j, i) && b[ko(0xcae)](c['remaining'], 0x4)) {
            const q = c[ko(0xaa8)](), r = c['u16'](), s = c[ko(0x894)](r);
            j += 0x1;
            if (b[ko(0x9c7)](q, 0x33) && b[ko(0xcae)](s['length'], 0x4)) {
                const t = new a0cb(s), u = t['u16'](), v = t[ko(0xaa8)]();
                h = {
                    'group': u,
                    'key': t[ko(0x894)](v)
                };
            } else {
                if (b['zzFOI'](q, 0x2b) && s[ko(0xc93)] >= 0x2) {
                    if (s['readUInt16BE'](0x0) !== 0x304)
                        throw new Error(b[ko(0x7f8)]);
                }
            }
        }
        if (b[ko(0xd2c)](h, null))
            throw new Error(b[ko(0x7fd)]);
        if (b[ko(0x81e)](h[ko(0x5c9)], 0x1d))
            throw new Error(b[ko(0xa71)] + h[ko(0x5c9)]);
        if (b[ko(0x9c7)](g, 0x1301))
            this[ko(0xcda)] = b['SColm'], this['hashLength'] = 0x20, this[ko(0x56d)] = b[ko(0xc72)];
        else {
            if (b[ko(0xd2c)](g, 0x1302))
                this['hash'] = b['jfocL'], this[ko(0xc7e)] = 0x30, this['cipher'] = b[ko(0x251)];
            else
                throw new Error(b[ko(0x814)](b[ko(0x33f)], g[ko(0x34b)](0x10)));
        }
        this['messages'][ko(0x66f)](a);
        const k = a0k[ko(0x953)]({
                'key': Buffer[ko(0x7b6)]([
                    Buffer[ko(0xc0a)](b[ko(0xbec)], b[ko(0xbe9)]),
                    h[ko(0xd05)]
                ]),
                'format': b[ko(0x22f)],
                'type': b[ko(0xd06)]
            }), l = a0k[ko(0x44a)]({
                'privateKey': this['keyPair']['privateKey'],
                'publicKey': k
            }), m = Buffer['alloc'](this[ko(0xc7e)]), n = a0cc(this[ko(0xcda)], m, m), o = a0ce(this[ko(0xcda)], n, b[ko(0x7a0)], a0k['createHash'](this[ko(0xcda)])[ko(0x2c7)](), this[ko(0xc7e)]);
        this[ko(0xc6b)] = b['cZyHy'](a0cc, this[ko(0xcda)], o, l);
        const p = this['transcript']();
        return this[ko(0x4c5)] = b['mdjXX'](a0ce, this[ko(0xcda)], this['handshakeSecret'], b[ko(0x81c)], p, this[ko(0xc7e)]), this[ko(0xf02)] = b[ko(0x6db)](a0ce, this['hash'], this[ko(0xc6b)], b[ko(0x482)], p, this[ko(0xc7e)]), this[ko(0x6f1)] = b[ko(0x985)], {
            'send': new a0cf(this['hash'], this[ko(0x56d)], this[ko(0x4c5)]),
            'recv': new a0cf(this[ko(0xcda)], this[ko(0x56d)], this['serverHandshakeSecret'])
        };
    }
    [a0db(0x430)](a) {
        const kp = a0db, b = {
                'gNXmg': function (u, v) {
                    return u === v;
                },
                'fVQoO': function (u, v) {
                    return u >= v;
                },
                'ELqMc': function (u, v) {
                    return u(v);
                },
                'rvjEG': kp(0xfc2),
                'pNzHV': function (u, v) {
                    return u + v;
                },
                'qJOHa': function (u, v) {
                    return u + v;
                },
                'GrTlT': function (u, v) {
                    return u <= v;
                },
                'oDVtV': function (u, v) {
                    return u + v;
                },
                'iWQvO': function (u, v) {
                    return u + v;
                },
                'hTktF': function (u, v) {
                    return u > v;
                },
                'FktBE': function (u, v) {
                    return u <= v;
                },
                'envWV': function (u, v) {
                    return u + v;
                },
                'xSjMv': function (u, v) {
                    return u + v;
                },
                'CbIMa': function (u, v) {
                    return u + v;
                },
                'PyLxL': function (u, v) {
                    return u !== v;
                },
                'qMVxp': function (u, v) {
                    return u - v;
                },
                'YIHBF': function (u, v, w, x, y, z) {
                    return u(v, w, x, y, z);
                },
                'reUdn': 'finished',
                'iqURW': function (u, v) {
                    return u === v;
                },
                'EoKMT': function (u, v, w) {
                    return u(v, w);
                },
                'gMiUh': function (u, v, w, x) {
                    return u(v, w, x);
                },
                'ZnJRL': kp(0xf3e),
                'ogann': kp(0x6bf),
                'OhKqg': 'complete'
            };
        this[kp(0x161)][kp(0x66f)](a);
        const c = a[0x0];
        if (b[kp(0x74c)](c, 0x8)) {
            const u = new a0cb(a['subarray'](0x4)), v = u['u16']();
            let w = 0x0;
            while (w < v && b[kp(0x58a)](u['remaining'], 0x4)) {
                const x = u[kp(0xaa8)](), y = u['u16'](), z = u['bytes'](y);
                w += 0x1;
                if (b[kp(0x74c)](x, 0x39))
                    this[kp(0xd90)] = b[kp(0x787)](a0cr, Buffer[kp(0xc0a)](z));
                else
                    b[kp(0x74c)](x, 0x10) && z[kp(0xc93)] >= 0x3 && (this[kp(0x9d0)] = z[kp(0xb99)](0x3)[kp(0x34b)](b[kp(0x84f)]));
            }
            return null;
        }
        if (b[kp(0x74c)](c, 0xb)) {
            const A = a['subarray'](0x4);
            if (A['length'] >= 0x4) {
                const B = b[kp(0x962)](0x1, A[0x0]);
                if (b[kp(0x205)](B, 0x3) <= A['length']) {
                    const C = A[kp(0x48c)](B, 0x3);
                    if (b['GrTlT'](b['qJOHa'](b['oDVtV'](B, 0x3), C), A[kp(0xc93)]) && b['fVQoO'](C, 0x3)) {
                        const D = A['readUIntBE'](b[kp(0x1b3)](B, 0x3), 0x3);
                        b['hTktF'](D, 0x0) && b[kp(0x5a2)](b['envWV'](b[kp(0xe8e)](B, 0x6), D), A[kp(0xc93)]) && (this[kp(0x413)] = Buffer[kp(0xc0a)](A[kp(0xb99)](b[kp(0x103d)](B, 0x6), b[kp(0x419)](B + 0x6, D))));
                    }
                }
            }
            return null;
        }
        if (b['gNXmg'](c, 0xf) || c === 0x4)
            return null;
        if (b[kp(0x379)](c, 0x14))
            return null;
        const d = this['messages'][this['messages'][kp(0xc93)] - 0x1], f = d['subarray'](0x4), g = this[kp(0x56f)](b[kp(0x93b)](this[kp(0x161)][kp(0xc93)], 0x1)), h = b[kp(0x94f)](a0ce, this['hash'], this[kp(0xf02)], b[kp(0x8dd)], Buffer[kp(0x46b)](0x0), this[kp(0xc7e)]), i = a0k[kp(0xaf3)](this[kp(0xcda)], h)[kp(0x20d)](g)['digest'](), j = b[kp(0x395)](i[kp(0xc93)], f[kp(0xc93)]) && a0k[kp(0x7fb)](i, f), k = a0ce(this[kp(0xcda)], this['clientHandshakeSecret'], b[kp(0x8dd)], Buffer[kp(0x46b)](0x0), this['hashLength']), l = this['transcript'](), m = a0k['createHmac'](this['hash'], k)[kp(0x20d)](l)[kp(0x2c7)](), n = b[kp(0xc02)](a0ct, 0x14, m), o = Buffer[kp(0x46b)](this['hashLength']), p = b[kp(0x94f)](a0ce, this[kp(0xcda)], this[kp(0xc6b)], kp(0x774), a0k[kp(0x871)](this[kp(0xcda)])['digest'](), this['hashLength']), q = b[kp(0xa85)](a0cc, this['hash'], p, o), r = this[kp(0x56f)]();
        this[kp(0x161)][kp(0x66f)](n);
        const s = b[kp(0x94f)](a0ce, this[kp(0xcda)], q, b['ZnJRL'], r, this[kp(0xc7e)]), t = b['YIHBF'](a0ce, this['hash'], q, b[kp(0xf5a)], r, this[kp(0xc7e)]);
        return this['state'] = b[kp(0xb03)], {
            'verified': j,
            'finished': n,
            'send': new a0cf(this[kp(0xcda)], this[kp(0x56d)], s),
            'recv': new a0cf(this['hash'], this[kp(0x56d)], t)
        };
    }
}
function a0cw(a) {
    const kq = a0db, b = {
            'zNSFy': kq(0x89f),
            'QuJEj': function (k, l) {
                return k === l;
            },
            'aLiKQ': function (k, l) {
                return k === l;
            },
            'plNje': kq(0xcb2),
            'hcurH': kq(0xbd7),
            'NOoSF': function (k, l) {
                return k + l;
            },
            'nWpuF': function (k, l) {
                return k(l);
            },
            'mYeMW': kq(0xd9b),
            'heIxf': 'issuer\x20O\x20mismatch:\x20',
            'Zywcv': kq(0x793),
            'wvyhN': function (k, l) {
                return k + l;
            },
            'GzLIU': 'CN=CloudFlare\x20Origin\x20Certificate',
            'UHGJv': function (k, l) {
                return k + l;
            },
            'OWzOb': 'subject\x20CN\x20mismatch:\x20',
            'iAwDy': kq(0x77d),
            'RiyhD': function (k, l) {
                return k + l;
            },
            'SSbyR': function (k, l) {
                return k(l);
            }
        };
    if (!a || !a[kq(0xc93)])
        return b[kq(0x4fc)];
    let c;
    try {
        c = new a0k['X509Certificate'](a);
    } catch (k) {
        return b['NOoSF'](kq(0x250), k[kq(0x4e2)]);
    }
    const d = l => String(l || '')[kq(0xd62)](/\\,/g, ','), f = b[kq(0x80e)](d, c['issuer']), g = d(c[kq(0x490)]);
    if (!f[kq(0x499)](b[kq(0x178)]))
        return b[kq(0x1010)] + f;
    if (!f[kq(0x499)](b[kq(0xb93)]))
        return b[kq(0xd27)](kq(0x1025), f);
    if (!g[kq(0x499)](b[kq(0x82a)]))
        return b[kq(0x76f)](b[kq(0xa6f)], g);
    const h = b[kq(0x80e)](String, c[kq(0x6c1)] || '')[kq(0xe84)](',')[kq(0x281)](l => l[kq(0xc69)]()[kq(0xcdb)]()), i = b['iAwDy'], j = h['some'](l => {
            const kr = kq;
            if (!l['startsWith'](b['zNSFy']))
                return ![];
            const m = l[kr(0x234)](0x4);
            return b[kr(0xd87)](m, i) || b['aLiKQ'](m, b[kr(0x886)]) || m[kr(0xe8a)]('*.') && i[kr(0xb6e)](m[kr(0x234)](0x1));
        });
    if (!j)
        return b[kq(0x76f)](b[kq(0x157)]('SAN\x20does\x20not\x20cover\x20quic.cftunnel.com\x20(SAN=', b[kq(0x1f5)](String, c[kq(0x6c1)] || '')), ')');
    return null;
}
class a0cx {
    constructor(a, b, c) {
        const ks = a0db, d = { 'luZxB': ks(0xd76) }, f = d[ks(0xe96)][ks(0xe84)]('|');
        let g = 0x0;
        while (!![]) {
            switch (f[g++]) {
            case '0':
                this['userData'] = null;
                continue;
            case '1':
                this['id'] = b;
                continue;
            case '2':
                this[ks(0x762)] = c;
                continue;
            case '3':
                this['ended'] = ![];
                continue;
            case '4':
                this[ks(0xb0a)] = Buffer['alloc'](0x0);
                continue;
            case '5':
                this[ks(0x6ab)] = new a0cl();
                continue;
            case '6':
                this[ks(0x59c)] = 0x0;
                continue;
            case '7':
                this[ks(0x67e)] = 0x0;
                continue;
            case '8':
                this['sentEnd'] = 0x0;
                continue;
            case '9':
                this[ks(0x9c0)] = a;
                continue;
            case '10':
                this['reset'] = ![];
                continue;
            case '11':
                this[ks(0x2f9)] = new a0ck(a);
                continue;
            case '12':
                this[ks(0x71e)] = a['localStreamData'];
                continue;
            }
            break;
        }
    }
    [a0db(0xbf1)](a, b) {
        const kt = a0db, c = {
                'JZLDK': function (d, f) {
                    return d(f);
                }
            };
        this[kt(0x2f9)]['append'](a, c[kt(0x96f)](Boolean, b)), this[kt(0x9c0)][kt(0xe58)](this);
    }
}
class a0cy {
    constructor(a) {
        const ku = a0db, b = {
                'GIVBO': '61|57|22|68|23|31|21|45|40|56|4|27|10|63|39|65|33|32|67|75|69|53|73|28|74|72|25|46|12|54|6|8|35|24|47|0|71|59|76|50|64|1|38|49|52|3|17|20|16|55|13|14|70|60|48|34|51|15|43|5|7|66|42|36|11|44|30|62|41|26|19|2|29|18|37|9|58',
                'Vemqa': function (f, g) {
                    return f << g;
                },
                'fLLXi': function (f, g) {
                    return f * g;
                },
                'gDdBM': function (f, g) {
                    return f === g;
                },
                'QDyZq': function (f, g) {
                    return f === g;
                },
                'cgUYw': function (f, g) {
                    return f === g;
                },
                'SWDEF': function (f, g) {
                    return f(g);
                },
                'ZDgwK': function (f, g) {
                    return f << g;
                }
            }, c = b[ku(0x63f)][ku(0xe84)]('|');
        let d = 0x0;
        while (!![]) {
            switch (c[d++]) {
            case '0':
                this[ku(0xecf)] = [
                    ![],
                    ![],
                    ![]
                ];
                continue;
            case '1':
                this[ku(0x53f)] = new Map();
                continue;
            case '2':
                this['pingPending'] = ![];
                continue;
            case '3':
                this[ku(0xa61)] = 0x0;
                continue;
            case '4':
                this[ku(0xa3f)] = a[ku(0xa3f)] || b['Vemqa'](0x1, 0x14);
                continue;
            case '5':
                this['initialWindow'] = a[ku(0xc78)] || b[ku(0xfe2)](0xa, this[ku(0x86e)]);
                continue;
            case '6':
                this[ku(0xfd7)] = [
                    null,
                    null
                ];
                continue;
            case '7':
                this[ku(0xe46)] = 0x2 * this['maxPacket'];
                continue;
            case '8':
                this[ku(0x608)] = 0x0;
                continue;
            case '9':
                this['remoteParameters'] = null;
                continue;
            case '10':
                this[ku(0x34a)] = a[ku(0x34a)] || function () {
                };
                continue;
            case '11':
                this[ku(0xfb0)] = null;
                continue;
            case '12':
                this['keys'] = [
                    null,
                    null,
                    null
                ];
                continue;
            case '13':
                this[ku(0x57d)] = [];
                continue;
            case '14':
                this[ku(0x724)] = [];
                continue;
            case '15':
                this['pto'] = 0xfa;
                continue;
            case '16':
                this['consumedTotal'] = 0x0;
                continue;
            case '17':
                this[ku(0x604)] = 0x0;
                continue;
            case '18':
                this[ku(0xf94)] = null;
                continue;
            case '19':
                this[ku(0xbbb)] = 0x0;
                continue;
            case '20':
                this[ku(0x3fa)] = 0x0;
                continue;
            case '21':
                this[ku(0xf32)] = b[ku(0x4cd)](a['idleTimeout'], undefined) ? 0x7530 : a[ku(0xf32)];
                continue;
            case '22':
                this['port'] = a[ku(0xfad)];
                continue;
            case '23':
                this[ku(0xf8d)] = a[ku(0xf8d)] || a0bT;
                continue;
            case '24':
                this['largestRecv'] = [
                    -0x1,
                    -0x1,
                    -0x1
                ];
                continue;
            case '25':
                this[ku(0x17a)] = null;
                continue;
            case '26':
                this[ku(0xd9d)] = 0x0;
                continue;
            case '27':
                this['verifyCertificate'] = b[ku(0x5c8)](a[ku(0xaab)], !![]);
                continue;
            case '28':
                this[ku(0xeec)] = null;
                continue;
            case '29':
                this[ku(0x5a0)] = 0x0;
                continue;
            case '30':
                this[ku(0x19d)] = 0x19;
                continue;
            case '31':
                this[ku(0x86e)] = a[ku(0x86e)] || a0bZ;
                continue;
            case '32':
                this[ku(0xe72)] = a0k[ku(0x3e5)](0x8);
                continue;
            case '33':
                this[ku(0x9f4)] = a['onClose'] || function () {
                };
                continue;
            case '34':
                this[ku(0xe7b)] = ![];
                continue;
            case '35':
                this['pnSend'] = [
                    0x0,
                    0x0,
                    0x0
                ];
                continue;
            case '36':
                this[ku(0x97a)] = this[ku(0xc59)] * this[ku(0x86e)];
                continue;
            case '37':
                this['peerToken'] = Buffer[ku(0x46b)](0x0);
                continue;
            case '38':
                this[ku(0xdbd)] = [];
                continue;
            case '39':
                this['onStreamData'] = a['onStreamData'] || function () {
                };
                continue;
            case '40':
                this[ku(0xc59)] = a[ku(0xc59)] || 0x100;
                continue;
            case '41':
                this[ku(0xef2)] = 0x3;
                continue;
            case '42':
                this['slowStartThreshold'] = Infinity;
                continue;
            case '43':
                this[ku(0xb4f)] = 0x0;
                continue;
            case '44':
                this[ku(0x338)] = null;
                continue;
            case '45':
                this[ku(0xcd3)] = b[ku(0xcb8)](a[ku(0xcd3)], undefined) ? 0x3e8 : a['keepAlive'];
                continue;
            case '46':
                this[ku(0xbf2)] = null;
                continue;
            case '47':
                this[ku(0xe87)] = [
                    [],
                    [],
                    []
                ];
                continue;
            case '48':
                this[ku(0xce0)] = ![];
                continue;
            case '49':
                this[ku(0x2d0)] = 0x0;
                continue;
            case '50':
                this[ku(0x8bd)] = Buffer[ku(0x46b)](0x0);
                continue;
            case '51':
                this['registrationFailed'] = ![];
                continue;
            case '52':
                this['peerMaxData'] = 0x0;
                continue;
            case '53':
                this['localParameters'] = b[ku(0x204)](a0cs, [
                    [
                        a0c6['maxIdleTimeout'],
                        this['idleTimeout']
                    ],
                    [
                        a0c6[ku(0x95b)],
                        this['localMaxData']
                    ],
                    [
                        a0c6[ku(0x1eb)],
                        this[ku(0xa3f)]
                    ],
                    [
                        a0c6[ku(0x4dd)],
                        this['localStreamData']
                    ],
                    [
                        a0c6[ku(0x401)],
                        this[ku(0xa3f)]
                    ],
                    [
                        a0c6['initialMaxStreamsBidi'],
                        0x1 << 0x18
                    ],
                    [
                        a0c6[ku(0x8f0)],
                        0x1 << 0x18
                    ],
                    [
                        a0c6['maxUdpPayloadSize'],
                        this[ku(0x86e)]
                    ],
                    [
                        a0c6[ku(0x686)],
                        0x8
                    ],
                    [
                        a0c6['initialSourceConnectionId'],
                        this[ku(0xe72)]
                    ]
                ]);
                continue;
            case '54':
                this[ku(0x51f)] = [];
                continue;
            case '55':
                this[ku(0xa1a)] = ![];
                continue;
            case '56':
                this[ku(0x406)] = a[ku(0x406)] || b[ku(0x991)](0x1, 0x16);
                continue;
            case '57':
                this[ku(0xc8d)] = a[ku(0xc8d)];
                continue;
            case '58':
                this[ku(0x229)] = {
                    'rx': 0x0,
                    'tx': 0x0,
                    'rxBytes': 0x0,
                    'txBytes': 0x0,
                    'dropped': 0x0,
                    'retransmits': 0x0
                };
                continue;
            case '59':
                this[ku(0xcce)] = [
                    new a0ck(this),
                    new a0ck(this),
                    new a0ck(this)
                ];
                continue;
            case '60':
                this['finishedSent'] = ![];
                continue;
            case '61':
                this['log'] = a['logger'];
                continue;
            case '62':
                this[ku(0x9f9)] = 0x0;
                continue;
            case '63':
                this['onStream'] = a['onStream'] || function () {
                };
                continue;
            case '64':
                this[ku(0x297)] = Buffer[ku(0x46b)](0x0);
                continue;
            case '65':
                this['onStreamEnd'] = a[ku(0x808)] || function () {
                };
                continue;
            case '66':
                this[ku(0x782)] = this[ku(0xc78)];
                continue;
            case '67':
                this[ku(0x59d)] = a0k['randomBytes'](0x8);
                continue;
            case '68':
                this[ku(0x650)] = a[ku(0x650)] || a[ku(0xc8d)];
                continue;
            case '69':
                this[ku(0x2f4)] = ![];
                continue;
            case '70':
                this[ku(0x6a9)] = ![];
                continue;
            case '71':
                this[ku(0xe61)] = [
                    [],
                    [],
                    []
                ];
                continue;
            case '72':
                this['closing'] = ![];
                continue;
            case '73':
                this['tls'] = new a0cv(this[ku(0x650)], this[ku(0xf8d)], this[ku(0x970)]);
                continue;
            case '74':
                this[ku(0x289)] = null;
                continue;
            case '75':
                this[ku(0xd12)] = a[ku(0xd12)] || 0x1 << 0x14;
                continue;
            case '76':
                this['tlsOffsets'] = [
                    new a0cl(),
                    new a0cl(),
                    new a0cl()
                ];
                continue;
            }
            break;
        }
    }
    get [a0db(0xdd4)]() {
        const kv = a0db, a = {
                'vfDTL': function (b, c) {
                    return b === c;
                }
            };
        return a['vfDTL'](this[kv(0x2f4)], !![]);
    }
    set [a0db(0xdd4)](a) {
        const kw = a0db, b = { 'qWkbY': kw(0xfdf) };
        this['_stoppedFlag'] = a === !![], this['_stoppedFlag'] && !this[kw(0x289)] && !this[kw(0xdf4)] && this[kw(0x403)](b[kw(0x9dc)]);
    }
    [a0db(0xe23)]() {
        const kx = a0db, a = {
                'YIrRN': function (b, c) {
                    return b + c;
                },
                'TxBdm': kx(0x3d2),
                'uckaL': kx(0x848),
                'JbvuK': 'message',
                'YJBIZ': kx(0x712)
            };
        return new Promise((b, c) => {
            const ky = kx;
            this[ky(0xbf2)] = {
                'resolve': b,
                'reject': c
            }, this[ky(0xeec)] = a0aI['createSocket'](ky(0x21f)), this[ky(0xeec)]['on'](a[ky(0x6c3)], d => {
                const kz = ky;
                try {
                    this['_onDatagram'](d);
                } catch (f) {
                    this[kz(0xfba)](a['YIrRN'](a['TxBdm'], f));
                }
            }), this[ky(0xeec)]['on'](a['YJBIZ'], d => {
                const kA = ky;
                !this[kA(0x289)] && this[kA(0xfba)](a[kA(0x6ed)] + d[kA(0x4e2)]);
            }), this[ky(0xeec)][ky(0xf53)](0x0, ky(0x619), () => this['_start']());
        });
    }
    ['_start']() {
        const kB = a0db, a = {
                'TKAWY': function (b, c, d) {
                    return b(c, d);
                },
                'xehOu': function (b, c) {
                    return b + c;
                },
                'nxOum': function (b, c) {
                    return b + c;
                },
                'urHTP': kB(0x931),
                'uyBHW': kB(0xa9c),
                'tzMNr': kB(0x87b),
                'uZCkR': function (b, c, d) {
                    return b(c, d);
                }
            };
        this[kB(0x9c9)][a0c1] = a[kB(0x4ff)](a0ch, this[kB(0x59d)], !![]), this[kB(0xcce)][a0c1]['append'](this['tls'][kB(0xc6d)](), ![]), this[kB(0xd9d)] = Date[kB(0x43d)](), this['lastEliciting'] = Date[kB(0x43d)](), this[kB(0x1cd)][kB(0x7a5)](a[kB(0x168)](a[kB(0x5f7)](a[kB(0x5f7)](a[kB(0x168)](a[kB(0x986)], this[kB(0xc8d)]) + ':', this[kB(0xfad)]) + kB(0xc9f), this[kB(0xf8d)]) + a[kB(0x80a)], this['peerCid'][kB(0x34b)](a[kB(0x900)]))), this[kB(0xf94)] = a[kB(0x465)](setInterval, () => this[kB(0x7df)](), 0x14), this[kB(0x7df)]();
    }
    [a0db(0x7df)]() {
        const kC = a0db, a = {
                'khhou': function (d, f) {
                    return d >= f;
                },
                'DlMlm': function (d, f) {
                    return d - f;
                },
                'nOeEp': function (d, f) {
                    return d < f;
                },
                'SrSaj': function (d, f) {
                    return d < f;
                },
                'JlLnY': function (d, f) {
                    return d === f;
                },
                'wirhA': function (d, f) {
                    return d + f;
                },
                'WULyA': kC(0x2fb)
            };
        if (this['closed'])
            return;
        const b = Date[kC(0x43d)]();
        this['_checkLoss'](b);
        this[kC(0xcd3)] && this[kC(0x6a9)] && a[kC(0xb89)](a[kC(0xe1e)](b, this[kC(0xbbb)]), this['keepAlive']) && (this['pingPending'] = !![]);
        let c = 0x0;
        while (c < 0x10 && a[kC(0xa6a)](this[kC(0x32a)](), this['maxInflight']) && (a[kC(0x354)](this[kC(0xadf)](), this['_sendWindow']()) || this[kC(0xa6c)]() || this[kC(0xdf4)])) {
            const d = this[kC(0x4cf)]();
            if (a[kC(0x90a)](d, null))
                break;
            this[kC(0x6ba)](d), c += 0x1;
        }
        a[kC(0xe1e)](b, this[kC(0xd9d)]) > Math[kC(0x9a4)](this[kC(0xf32)], 0x3a98) && this[kC(0xfba)](a[kC(0x652)](a[kC(0x652)](a[kC(0xc42)], b - this[kC(0xd9d)]), 'ms'));
    }
    [a0db(0x32a)]() {
        const kD = a0db;
        return this[kD(0xe61)][0x0][kD(0xc93)] + this[kD(0xe61)][0x1]['length'] + this[kD(0xe61)][0x2][kD(0xc93)];
    }
    ['_ackDue']() {
        const kE = a0db, a = {
                'Evqvh': function (b, c) {
                    return b < c;
                },
                'nhwFq': function (b, c) {
                    return b !== c;
                }
            };
        for (let b = 0x0; a[kE(0xdbf)](b, 0x3); b++) {
            if (a[kE(0x189)](this[kE(0x9c9)][b], null) && this['ackPending'][b] && this[kE(0xe87)][b][kE(0xc93)])
                return !![];
        }
        return ![];
    }
    [a0db(0xadf)]() {
        const kF = a0db, a = {
                'acvhx': function (c, d) {
                    return c < d;
                }
            };
        let b = 0x0;
        for (let c = 0x0; a[kF(0x63d)](c, 0x3); c++) {
            for (const d of this['inFlight'][c]) {
                b += d[kF(0x894)];
            }
        }
        return b;
    }
    [a0db(0x146)]() {
        const kG = a0db;
        return this[kG(0x6a9)] ? this[kG(0x782)] : Infinity;
    }
    ['_ptoDuration']() {
        const kH = a0db, a = {
                'WFeSu': function (b, c) {
                    return b * c;
                }
            };
        return Math[kH(0x9a4)](a[kH(0x93f)](this[kH(0x75b)], Math['pow'](0x2, this[kH(0x9f9)])), 0x14);
    }
    [a0db(0xd28)](a) {
        const kI = a0db, b = {
                'STDLU': function (c, d) {
                    return c === d;
                },
                'UCoFr': function (c, d) {
                    return c / d;
                },
                'oFxNk': function (c, d) {
                    return c / d;
                },
                'ZmJdL': function (c, d) {
                    return c + d;
                },
                'xAfDb': function (c, d) {
                    return c * d;
                },
                'pjIcQ': function (c, d) {
                    return c - d;
                },
                'BavBz': function (c, d) {
                    return c / d;
                },
                'hsJnO': function (c, d) {
                    return c * d;
                },
                'EhjIp': function (c, d) {
                    return c + d;
                }
            };
        b[kI(0x2e2)](this[kI(0xfb0)], null) ? (this[kI(0xfb0)] = a, this[kI(0x338)] = b[kI(0x156)](a, 0x2)) : (this[kI(0x338)] = b[kI(0x5b5)](b[kI(0xf6a)](b[kI(0xa2c)](this['rttvar'], 0x3), Math[kI(0x8c2)](b[kI(0xd2f)](this['srtt'], a))), 0x4), this['srtt'] = b[kI(0x3f5)](b[kI(0xf6a)](b['hsJnO'](this[kI(0xfb0)], 0x7), a), 0x8)), this[kI(0x75b)] = Math[kI(0x47d)](b[kI(0xf6a)](b[kI(0xcd4)](this[kI(0xfb0)], b[kI(0xf7b)](0x4, this[kI(0x338)])), this[kI(0x19d)]));
    }
    [a0db(0x9ed)](a) {
        const kJ = a0db, b = {
                'xRnwt': function (c, d) {
                    return c / d;
                },
                'EtABZ': function (c, d) {
                    return c * d;
                },
                'ytocV': function (c, d) {
                    return c + d;
                },
                'nFSYH': function (c, d) {
                    return c + d;
                },
                'MWZCR': function (c, d) {
                    return c + d;
                },
                'pxqIe': function (c, d) {
                    return c + d;
                },
                'PlCIh': kJ(0xfa4),
                'oSybu': '\x20cwnd=',
                'rxmOh': kJ(0x8e5),
                'tkpsZ': kJ(0xf16),
                'EEINE': function (c, d) {
                    return c === d;
                }
            };
        this[kJ(0x708)] = Math[kJ(0x9a4)](Math[kJ(0x241)](b[kJ(0xe51)](this[kJ(0x782)], 0x2)), b[kJ(0xec6)](0x2, this[kJ(0xe46)])), this[kJ(0x782)] = this[kJ(0xe46)], this[kJ(0x1cd)][kJ(0x7a5)](b['ytocV'](b[kJ(0x8cd)](b[kJ(0xdf9)](b[kJ(0xac2)](b[kJ(0x826)](b['PlCIh'] + a0c4[a], b[kJ(0xdc1)]), this[kJ(0x782)]) + b[kJ(0x670)], this[kJ(0x708)]) + b[kJ(0x5e4)], b[kJ(0xb9f)](this['srtt'], null) ? '-' : Math[kJ(0x47d)](this[kJ(0xfb0)])), 'ms'));
    }
    [a0db(0xba8)](a) {
        const kK = a0db, b = {
                'nNWkd': function (c, d) {
                    return c < d;
                },
                'kzuwC': function (c, d) {
                    return c - d;
                },
                'hRvSe': function (c, d) {
                    return c + d;
                },
                'UBEIk': function (c, d) {
                    return c + d;
                },
                'fnLYk': function (c, d) {
                    return c + d;
                },
                'JhDyD': function (c, d) {
                    return c + d;
                },
                'YDMTS': function (c, d) {
                    return c + d;
                },
                'XIFMA': '\x20pn=',
                'qgbrM': function (c, d) {
                    return c > d;
                },
                'Drxgi': kK(0xb55)
            };
        for (let c = 0x0; b[kK(0x441)](c, 0x3); c++) {
            const d = this[kK(0xe61)][c];
            if (!d[kK(0xc93)])
                continue;
            if (b['nNWkd'](b[kK(0xb98)](a, d[0x0][kK(0xf95)]), this['_ptoDuration']()))
                continue;
            const f = d[0x0];
            this[kK(0xe61)][c] = d[kK(0x234)](0x1), this['_returnLost'](c, f), this[kK(0xb4f)] += 0x1, this['stats'][kK(0xb4f)] += 0x1, this[kK(0x9f9)] += 0x1, this[kK(0x1cd)][kK(0x7a5)](b[kK(0x1c7)](b[kK(0x1c7)](b['UBEIk'](b['fnLYk'](b['fnLYk'](b[kK(0xd5e)](b['YDMTS']('quic\x20pto\x20epoch=', a0c4[c]), b['XIFMA']), f['pn']), '\x20pending='), this[kK(0xe61)][c][kK(0xc93)]), kK(0xb82)), this[kK(0x8d0)]()));
            if (b[kK(0xff0)](this[kK(0xb4f)], 0x18)) {
                this[kK(0xfba)](b[kK(0x1c7)](b['Drxgi'], this[kK(0xb4f)]) + kK(0x823));
                return;
            }
        }
    }
    ['_returnLost'](a, b) {
        const kL = a0db, c = {
                'AugoX': function (d, f) {
                    return d + f;
                }
            };
        b[kL(0x754)] && this[kL(0xcce)][a][kL(0x1fa)]([b[kL(0x754)]]);
        for (const d of b[kL(0x53f)]) {
            d[kL(0x5cb)][kL(0x2f9)][kL(0x1fa)]([{
                    'start': d['start'],
                    'length': d[kL(0xc93)]
                }]), d[kL(0x9a6)] && d[kL(0x5cb)]['send']['lossRanges']([{
                    'start': c[kL(0x7d3)](d['start'], d[kL(0xc93)]),
                    'length': 0x0,
                    'fin': !![]
                }]), this[kL(0xe58)](d['stream']);
        }
    }
    ['onSendProgress']() {
        const kM = a0db;
        this[kM(0xb4f)] = 0x0, this['ptoCount'] = 0x0;
    }
    ['_discardEpoch'](a, b) {
        const kN = a0db, c = {
                'zUqyr': function (d, f) {
                    return d + f;
                },
                'VsquU': function (d, f) {
                    return d + f;
                },
                'SRVco': kN(0xb5c),
                'XHxvx': kN(0x3b6)
            };
        if (this[kN(0x9c9)][a] === null)
            return;
        this['keys'][a] = null, this[kN(0xe61)][a] = [], this['log'][kN(0x7a5)](c['zUqyr'](c[kN(0xba6)](c[kN(0xba6)](c[kN(0x1c2)](c[kN(0x422)], a0c4[a]), c[kN(0x8d5)]), b), ')'));
    }
    ['_flushHandshakeAck']() {
        const kO = a0db, a = {
                'vBozC': function (k, l) {
                    return k === l;
                },
                'ZiSiQ': function (k, l) {
                    return k(l);
                },
                'BiBWc': function (k, l) {
                    return k + l;
                },
                'kiKlj': function (k, l) {
                    return k + l;
                },
                'ndneL': function (k, l, m, n, o) {
                    return k(l, m, n, o);
                }
            }, b = a0c2, c = this['keys'][b];
        if (a[kO(0xfa7)](c, null) || !this['ackPending'][b] || this['recvRanges'][b][kO(0xc93)] === 0x0)
            return;
        const d = a[kO(0xc98)](a0cp, this[kO(0xe87)][b][kO(0x234)](-0x10));
        this[kO(0xecf)][b] = ![];
        const f = this[kO(0xcb0)][b]++, g = this[kO(0x747)](b, a['BiBWc'](a['kiKlj'](a0bY, d[kO(0xc93)]), 0x10), f), h = Buffer[kO(0x7b6)]([
                g[kO(0x72d)],
                g['pnBytes']
            ]), i = Buffer[kO(0x7b6)]([
                h,
                c['send']['seal'](f, h, d)
            ]), j = a['ndneL'](a0cm, c[kO(0x2f9)], i, g[kO(0xfff)], g[kO(0x32b)]);
        if (a[kO(0xfa7)](j, null)) {
            this[kO(0xecf)][b] = !![];
            return;
        }
        this[kO(0x6ba)]({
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
    ['_confirmHandshake']() {
        const kP = a0db, a = { 'PjDDY': 'handshake\x20confirmed' };
        if (this['confirmed'] || !this[kP(0x6a9)] || !this[kP(0xc3c)])
            return;
        this[kP(0x1e1)](), this[kP(0xce0)] = !![], this[kP(0xd04)](a0c2, a[kP(0xaee)]), this[kP(0xd04)](a0c1, a[kP(0xaee)]);
    }
    ['_headerOverhead'](a) {
        const kQ = a0db, b = {
                'YigKG': function (d, f) {
                    return d === f;
                },
                'Fskrt': function (d, f) {
                    return d + f;
                },
                'xBCIW': function (d, f) {
                    return d + f;
                },
                'bklxa': function (d, f) {
                    return d === f;
                },
                'ghsEJ': function (d, f) {
                    return d + f;
                },
                'bQoFK': function (d, f) {
                    return d + f;
                },
                'yDsqF': function (d, f) {
                    return d + f;
                },
                'fVsPj': function (d, f) {
                    return d + f;
                },
                'HoUQZ': function (d, f) {
                    return d + f;
                },
                'Rjxqq': function (d, f) {
                    return d + f;
                },
                'YvhAv': function (d, f) {
                    return d + f;
                },
                'AaTdx': function (d, f) {
                    return d + f;
                },
                'tPEHq': function (d, f) {
                    return d + f;
                },
                'kLJAx': function (d, f) {
                    return d(f);
                }
            }, c = 0x10;
        if (b['YigKG'](a, a0c3))
            return b[kQ(0x1ff)](b[kQ(0x1ff)](b['xBCIW'](0x1, this[kQ(0x59d)][kQ(0xc93)]), a0bY), c);
        if (b[kQ(0xcec)](a, a0c2))
            return b[kQ(0xb6f)](b[kQ(0x858)](b[kQ(0xb8a)](b[kQ(0xe2f)](b[kQ(0xb6f)](b[kQ(0xb6f)](b[kQ(0xb8a)](0x1, 0x4), 0x1), this[kQ(0x59d)]['length']), 0x1), this[kQ(0xe72)][kQ(0xc93)]), 0x2), a0bY) + c;
        return b[kQ(0x1b1)](b[kQ(0x9cf)](b[kQ(0x9cf)](b[kQ(0x51d)](b['YvhAv'](b[kQ(0xe6c)](b['tPEHq'](0x1, 0x4) + 0x1, this['peerCid'][kQ(0xc93)]) + 0x1, this[kQ(0xe72)][kQ(0xc93)]), b[kQ(0x101c)](a0c7, this[kQ(0x1a1)]['length'])), this[kQ(0x1a1)][kQ(0xc93)]), 0x2) + a0bY, c);
    }
    ['_header'](a, b, c) {
        const kR = a0db, d = {
                'baqeb': function (k, l) {
                    return k === l;
                },
                'lhFiQ': function (k, l) {
                    return k | l;
                },
                'BWbcm': function (k, l) {
                    return k | l;
                },
                'bAohx': function (k, l) {
                    return k << l;
                },
                'utbMk': function (k, l) {
                    return k - l;
                },
                'HeVDb': function (k, l) {
                    return k + l;
                },
                'dVzVI': function (k, l) {
                    return k === l;
                },
                'GooBN': function (k, l) {
                    return k | l;
                }
            }, f = new a0ca(), g = Buffer[kR(0x46b)](a0bY);
        g[kR(0xce4)](c >>> 0x0, 0x0);
        if (d[kR(0x185)](a, a0c3))
            return f['byte'](d[kR(0xa47)](d[kR(0xf38)](0x40, d[kR(0xf97)](this['appKeyPhase'], 0x2)), d['utbMk'](a0bY, 0x1))), f['bytes'](this[kR(0x59d)]), {
                'header': f[kR(0x1d3)](),
                'pnBytes': g,
                'pnOffset': d[kR(0x5a5)](0x1, this[kR(0x59d)]['length']),
                'long': ![]
            };
        const h = d[kR(0xd3f)](a, a0c1) ? 0x0 : 0x2;
        f[kR(0xac1)](d[kR(0xf38)](d[kR(0xbdb)](0xc0, h << 0x4), d[kR(0x9a1)](a0bY, 0x1))), f[kR(0x9f2)](a0bS), f[kR(0xac1)](this[kR(0x59d)][kR(0xc93)])[kR(0x894)](this[kR(0x59d)]);
        d[kR(0x185)](a, a0c1) ? (f['byte'](this[kR(0xe72)]['length'])['bytes'](this['ourCid']), f[kR(0x3f4)](this[kR(0x1a1)][kR(0xc93)]), this[kR(0x1a1)][kR(0xc93)] && f[kR(0x894)](this['peerToken'])) : f['byte'](0x0)[kR(0x894)](Buffer[kR(0x46b)](0x0));
        const i = Buffer['alloc'](0x2);
        i['writeUInt16BE'](0x4000 | b, 0x0), f[kR(0x894)](i);
        const j = f[kR(0x1d3)]();
        return {
            'header': j,
            'pnBytes': g,
            'pnOffset': j['length'],
            'long': !![]
        };
    }
    ['_pickEpoch']() {
        const kS = a0db, a = {
                'nNrCD': function (b, c) {
                    return b === c;
                }
            };
        for (const b of [
                a0c1,
                a0c2,
                a0c3
            ]) {
            if (this[kS(0x9c9)][b] === null)
                continue;
            if (this[kS(0xecf)][b] && this['recvRanges'][b][kS(0xc93)])
                return b;
            if (this['_pendingOneOff'](b)['length'])
                return b;
            if (this['cryptoSend'][b][kS(0xf55)][kS(0xc93)])
                return b;
            if (a[kS(0x3e9)](b, a0c3) && (this['sendReady']['length'] || this[kS(0x57d)][kS(0xc93)] || this[kS(0x316)] || this[kS(0xdf4)]))
                return b;
        }
        return -0x1;
    }
    [a0db(0xa2d)](a) {
        const kT = a0db;
        return this[kT(0x724)][kT(0x407)](b => b[kT(0xb42)] === a);
    }
    [a0db(0x4cf)]() {
        const kU = a0db, a = {
                'GQwwv': function (o, p) {
                    return o - p;
                },
                'QTqar': function (o, p) {
                    return o(p);
                },
                'GBLbi': function (o, p) {
                    return o > p;
                },
                'OEagk': function (o, p) {
                    return o > p;
                },
                'QXKKi': function (o, p) {
                    return o - p;
                },
                'BcwfM': function (o, p) {
                    return o === p;
                },
                'DBlmq': 'close',
                'ZgKuu': kU(0xfc2),
                'BWZIH': function (o, p) {
                    return o > p;
                },
                'lhGka': function (o, p) {
                    return o === p;
                },
                'rVXYO': function (o, p) {
                    return o + p;
                },
                'LKRdt': function (o, p, q, r, s) {
                    return o(p, q, r, s);
                },
                'QyxLD': function (o, p) {
                    return o === p;
                },
                'NVfWW': 'packet\x20too\x20small\x20for\x20header\x20protection\x20sample'
            }, b = this[kU(0xf57)]();
        if (b < 0x0)
            return null;
        let c = a[kU(0x731)](this[kU(0x86e)], this[kU(0xc2d)](b));
        if (c < 0x10)
            return null;
        const d = [], f = {
                'crypto': null,
                'streams': [],
                'ping': ![],
                'closing': ![],
                'oneOff': ![]
            };
        if (this[kU(0xecf)][b] && this['recvRanges'][b]['length']) {
            const o = a[kU(0x63c)](a0cp, this[kU(0xe87)][b]['slice'](-0x10));
            d['push'](o), c -= o[kU(0xc93)], this[kU(0xecf)][b] = ![];
        }
        for (const p of this[kU(0xa2d)](b)) {
            if (a[kU(0xf37)](p[kU(0x7be)][kU(0xc93)], a[kU(0x731)](c, 0x10)))
                break;
            d[kU(0x66f)](p[kU(0x7be)]), c -= p[kU(0x7be)]['length'], this[kU(0x724)]['splice'](this[kU(0x724)][kU(0xc49)](p), 0x1), f['oneOff'] = !![];
        }
        const g = this[kU(0xcce)][b];
        if (g[kU(0xf55)][kU(0xc93)] && a['OEagk'](c, 0x10)) {
            const q = g[kU(0x30f)](a['QXKKi'](c, 0xc)), r = new a0ca();
            r[kU(0xac1)](a0c5[kU(0x754)])['varint'](q[kU(0x8dc)])['varint'](q[kU(0xc93)])[kU(0x894)](q[kU(0x894)]);
            const s = r['build']();
            d[kU(0x66f)](s), c -= s['length'], f[kU(0x754)] = q;
        }
        b === a0c3 && (this['_creditFrames'](d, f, c), this[kU(0x6f5)](d, f, Math['min'](c, this[kU(0x146)]() - this[kU(0xadf)]())));
        if (a[kU(0xc44)](b, a0c3) && this[kU(0xdf4)]) {
            const t = new a0ca();
            t[kU(0xac1)](a0c5[kU(0x4d1)])['varint'](0x0)[kU(0x3f4)](0x0)['bytes'](Buffer[kU(0xc0a)](this['closeReason'] || a[kU(0x2c9)], a[kU(0x3a8)])[kU(0xb99)](0x0, 0x40)), d[kU(0x66f)](t[kU(0x1d3)]()), f[kU(0xdf4)] = !![];
        } else
            b === a0c3 && this[kU(0x316)] && (d[kU(0x66f)](Buffer['from']([a0c5['ping']])), this['pingPending'] = ![], f[kU(0xe25)] = !![]);
        if (!d['length'])
            return null;
        let h = Buffer[kU(0x7b6)](d);
        if (a[kU(0xc44)](b, a0c1) && !this['handshakeComplete']) {
            const u = a[kU(0x865)](a0c0, this[kU(0xc2d)](b)) - h['length'];
            a[kU(0x88a)](u, 0x0) && (h = Buffer[kU(0x7b6)]([
                h,
                Buffer[kU(0x46b)](u)
            ]));
        }
        const i = this[kU(0xcb0)][b]++, j = a[kU(0x5dd)](b, a0c3) ? this[kU(0xfd7)][this[kU(0x608)]] : this[kU(0x9c9)][b][kU(0x2f9)], k = this[kU(0x747)](b, a[kU(0xaff)](a0bY + h[kU(0xc93)], 0x10), i), l = Buffer[kU(0x7b6)]([
                k['header'],
                k['pnBytes']
            ]), m = Buffer[kU(0x7b6)]([
                l,
                j['seal'](i, l, h)
            ]), n = a['LKRdt'](a0cm, j, m, k[kU(0xfff)], k['long']);
        if (a['QyxLD'](n, null))
            return this[kU(0xfba)](a['NVfWW']), null;
        return {
            'epoch': b,
            'packet': n,
            'pn': i,
            'meta': f,
            'ackEliciting': a['QTqar'](Boolean, f[kU(0x754)] || f['streams'][kU(0xc93)] || f[kU(0xe25)] || f[kU(0xdf4)] || f['oneOff']),
            'summary': this[kU(0x383)](d)
        };
    }
    [a0db(0x383)](a) {
        const kV = a0db, b = {
                'BZbGM': function (d, f) {
                    return d === f;
                },
                'SAMYo': kV(0x65b),
                'fIHIm': kV(0x754),
                'wzujl': function (d, f) {
                    return d === f;
                },
                'mZcIk': kV(0xe25),
                'dGcyb': function (d, f) {
                    return d === f;
                },
                'SduCl': function (d, f) {
                    return d === f;
                },
                'LIzUS': kV(0xe62),
                'YpdxF': function (d, f) {
                    return d === f;
                },
                'GTrLb': function (d, f) {
                    return d === f;
                },
                'sbCQf': kV(0x6c7)
            }, c = [];
        for (const d of a) {
            const f = d[0x0];
            if (b[kV(0xcad)](f, a0c5['ack']))
                c[kV(0x66f)](b[kV(0xbe1)]);
            else {
                if (f === a0c5['crypto'])
                    c[kV(0x66f)](b[kV(0x1dd)]);
                else {
                    if (b[kV(0x46d)](f, a0c5[kV(0xe25)]))
                        c[kV(0x66f)](b[kV(0x85f)]);
                    else {
                        if (b[kV(0x8c8)](f, a0c5['stream']))
                            c[kV(0x66f)](kV(0x5cb));
                        else {
                            if (b['SduCl'](f, a0c5[kV(0x5e7)]))
                                c[kV(0x66f)](b[kV(0x9f8)]);
                            else {
                                if (b[kV(0xe9b)](f, a0c5[kV(0xeea)]))
                                    c['push']('max-stream-data');
                                else
                                    b[kV(0x52c)](f, a0c5[kV(0xbb0)]) ? c[kV(0x66f)](b[kV(0xebc)]) : c['push']('0x' + f[kV(0x34b)](0x10));
                            }
                        }
                    }
                }
            }
        }
        return c[kV(0x536)](',');
    }
    [a0db(0x828)](a, b, c) {
        const kW = a0db, d = {
                'QCZPK': function (f, g) {
                    return f > g;
                },
                'LsrGf': function (f, g) {
                    return f - g;
                },
                'GsAwu': function (f, g) {
                    return f < g;
                }
            };
        if (this['creditMaxData'] && d[kW(0x872)](c, 0xc)) {
            const f = new a0ca();
            f[kW(0xac1)](a0c5[kW(0x5e7)])['varint'](this[kW(0x406)]), a[kW(0x66f)](f[kW(0x1d3)]()), this['creditMaxData'] = ![], c -= a[d[kW(0x510)](a[kW(0xc93)], 0x1)][kW(0xc93)];
        }
        for (const g of this[kW(0x57d)][kW(0x234)]()) {
            if (d[kW(0x7cb)](c, 0x14))
                break;
            const h = new a0ca();
            h[kW(0xac1)](a0c5[kW(0xeea)])[kW(0x3f4)](g['id'])['varint'](g[kW(0x71e)]);
            const i = h['build']();
            a[kW(0x66f)](i), c -= i['length'];
            const j = this[kW(0x57d)][kW(0xc49)](g);
            this[kW(0x57d)][kW(0x659)](j, 0x1);
        }
    }
    [a0db(0x212)](a) {
        const kX = a0db, b = {
                'gJXcS': function (c, d) {
                    return c === d;
                }
            };
        if (a[kX(0x59c)])
            return a[kX(0x59c)];
        return b[kX(0x97e)](a[kX(0x762)], kX(0x184)) ? this[kX(0xa61)] : this[kX(0x604)];
    }
    [a0db(0x6f5)](a, b, c) {
        const kY = a0db, d = {
                'ydbtg': function (f, g) {
                    return f < g;
                },
                'fcPxu': function (f, g) {
                    return f - g;
                },
                'xZstL': function (f, g) {
                    return f - g;
                },
                'IXxfP': function (f, g) {
                    return f | g;
                },
                'OPNrs': function (f, g) {
                    return f >= g;
                },
                'cqFJg': function (f, g) {
                    return f + g;
                },
                'rjrVc': function (f, g) {
                    return f - g;
                },
                'UPOAA': function (f, g) {
                    return f + g;
                }
            };
        for (const f of this[kY(0xdbd)][kY(0x234)]()) {
            if (d[kY(0x7f0)](c, 0x18))
                break;
            const g = Math[kY(0xb95)](d[kY(0x8aa)](this[kY(0xc74)], this[kY(0x3fa)]), d[kY(0xd0d)](this[kY(0x212)](f), f[kY(0xf2d)]));
            if (g <= 0x0)
                break;
            const h = f['send']['take'](Math[kY(0xb95)](d[kY(0x8aa)](c, 0x14), g));
            if (h === null) {
                if (f[kY(0x2f9)][kY(0x717)]()) {
                    const n = new a0ca();
                    n['byte'](d[kY(0xc0d)](d[kY(0xc0d)](d[kY(0xc0d)](a0c5[kY(0x5cb)], 0x4), 0x2), 0x1))['varint'](f['id'])[kY(0x3f4)](f[kY(0x2f9)]['data'][kY(0xc93)])[kY(0x3f4)](0x0);
                    const o = n[kY(0x1d3)]();
                    a[kY(0x66f)](o), c -= o[kY(0xc93)], b[kY(0x53f)][kY(0x66f)]({
                        'stream': f,
                        'start': f[kY(0x2f9)][kY(0x9ba)][kY(0xc93)],
                        'length': 0x0,
                        'fin': !![]
                    });
                } else
                    this[kY(0x2d8)](f);
                continue;
            }
            const i = d[kY(0x4f6)](d[kY(0x5ab)](h[kY(0x8dc)], h[kY(0xc93)]), f[kY(0x2f9)][kY(0x9ba)]['length']), j = 0x4 | 0x2 | (i && f['send']['fin'] ? 0x1 : 0x0), k = new a0ca();
            k[kY(0xac1)](d[kY(0xc0d)](a0c5[kY(0x5cb)], j))[kY(0x3f4)](f['id'])['varint'](h[kY(0x8dc)])[kY(0x3f4)](h[kY(0xc93)])[kY(0x894)](h[kY(0x894)]);
            const l = k[kY(0x1d3)]();
            a[kY(0x66f)](l), c -= l[kY(0xc93)], b[kY(0x53f)]['push']({
                'stream': f,
                'start': h[kY(0x8dc)],
                'length': h['length'],
                'fin': i && f['send'][kY(0x9a6)],
                'retransmitted': h[kY(0xd1a)]
            });
            const m = Math[kY(0x9a4)](0x0, d[kY(0xac4)](d[kY(0x5ab)](h[kY(0x8dc)], h[kY(0xc93)]), f[kY(0xf2d)]));
            f[kY(0xf2d)] = Math[kY(0x9a4)](f[kY(0xf2d)], d['UPOAA'](h[kY(0x8dc)], h[kY(0xc93)])), this[kY(0x3fa)] += m, f['send'][kY(0x46a)]() && this[kY(0x2d8)](f);
        }
    }
    ['_dropSendReady'](a) {
        const kZ = a0db, b = this['sendReady'][kZ(0xc49)](a);
        b >= 0x0 && this[kZ(0xdbd)][kZ(0x659)](b, 0x1);
    }
    [a0db(0xe58)](a) {
        const l0 = a0db, b = {
                'PzUei': function (c, d) {
                    return c < d;
                }
            };
        b[l0(0xd4c)](this[l0(0xdbd)]['indexOf'](a), 0x0) && this['sendReady'][l0(0x66f)](a);
    }
    [a0db(0xafb)]() {
        const l1 = a0db, a = { 'CZzNO': l1(0x184) }, b = new a0cx(this, this[l1(0x2d0)], a[l1(0xc30)]);
        return this['nextLocalStream'] += 0x4, this['streams'][l1(0x759)](b['id'], b), b;
    }
    async ['sendData'](a, b, c) {
        const l2 = a0db, d = {
                'WhGft': function (g, h) {
                    return g + h;
                },
                'zczli': l2(0x8e2)
            }, f = this[l2(0x53f)][l2(0xd5d)](a);
        if (f === undefined)
            throw new Error(d['WhGft'](d[l2(0xb52)], a));
        f['write'](b, c);
    }
    ['_transmit'](a) {
        const l3 = a0db, b = {
                'bOCnj': function (c, d) {
                    return c + d;
                },
                'qKFAy': 'quic\x20send\x20failed:\x20',
                'QzWVN': function (c, d) {
                    return c === d;
                },
                'iVAmT': function (c, d) {
                    return c === d;
                },
                'QcpnE': function (c, d) {
                    return c + d;
                },
                'pehAH': l3(0xe3e),
                'TtiWm': l3(0x330),
                'CdgUZ': l3(0x87b),
                'ihYuF': function (c, d) {
                    return c === d;
                },
                'egALU': function (c, d) {
                    return c + d;
                },
                'SNtuw': function (c, d) {
                    return c + d;
                },
                'xiwYw': function (c, d) {
                    return c + d;
                },
                'wgxpm': function (c, d) {
                    return c + d;
                },
                'OGPFQ': function (c, d) {
                    return c + d;
                },
                'mQJxu': l3(0xf45),
                'Pcbna': '\x20pn=',
                'jxvtv': function (c, d) {
                    return c !== d;
                }
            };
        if (b['QzWVN'](this['socket'], null) || this[l3(0x289)])
            return;
        this[l3(0xeec)][l3(0x2f9)](a['packet'], 0x0, a[l3(0xa86)]['length'], this[l3(0xfad)], this[l3(0xc8d)], c => {
            const l4 = l3;
            c && !this[l4(0x289)] && this[l4(0x1cd)]['debug'](b[l4(0xa84)](b[l4(0xe44)], c[l4(0x4e2)]));
        });
        if (process.env.KISAMA_QUIC_DEBUG && b[l3(0x741)](a[l3(0xb42)], 0x1) && this['stats']['tx'] <= 0x28)
            this[l3(0x1cd)][l3(0xd74)](b[l3(0xbb9)](b[l3(0xa84)](b[l3(0xf50)], a['pn']), b[l3(0x476)]) + a[l3(0xa86)][l3(0x34b)](b[l3(0xd6f)]));
        this[l3(0x229)]['tx'] += 0x1, this['stats']['txBytes'] += a[l3(0xa86)][l3(0xc93)];
        b[l3(0x463)](a[l3(0xb42)], a0c1) && (this[l3(0x5a0)] += 0x1);
        b[l3(0x164)](a[l3(0xb42)], a0c2) && this[l3(0xcce)][a0c2][l3(0xf55)][l3(0xc93)] === 0x0 && (this[l3(0xc3c)] = !![]);
        this['log']['debug'](b[l3(0x7d4)](b[l3(0xbb9)](b[l3(0xa77)](b[l3(0x147)](b[l3(0x949)](b[l3(0xd3e)](b['mQJxu'], a[l3(0xa86)][l3(0xc93)]), 'B\x20') + a0c4[a[l3(0xb42)]], b['Pcbna']), a['pn']), '\x20[') + a[l3(0x6b5)], ']'));
        if (a['ackEliciting']) {
            const c = b[l3(0x1023)](a[l3(0xf65)][l3(0x754)], null) && a[l3(0xf65)][l3(0x754)][l3(0xd1a)] === !![] || a[l3(0xf65)][l3(0x53f)][l3(0x979)](d => d['retransmitted'] === !![]);
            this['inFlight'][a[l3(0xb42)]][l3(0x66f)]({
                'pn': a['pn'],
                'time': Date['now'](),
                'bytes': a[l3(0xa86)][l3(0xc93)],
                'crypto': a[l3(0xf65)]['crypto'],
                'streams': a[l3(0xf65)][l3(0x53f)],
                'retransmitted': c
            }), this[l3(0xbbb)] = Date[l3(0x43d)]();
        }
    }
    [a0db(0x862)](a) {
        const l5 = a0db, b = {
                'UGBWh': function (d, f) {
                    return d < f;
                },
                'JFmLQ': function (d, f) {
                    return d & f;
                },
                'fWNLD': function (d, f) {
                    return d === f;
                },
                'pCZzn': function (d, f) {
                    return d + f;
                },
                'XDKSx': l5(0xa96),
                'QcoSM': function (d, f) {
                    return d === f;
                }
            };
        this['stats']['rx'] += 0x1, this['stats'][l5(0x49b)] += a[l5(0xc93)], this['lastReceived'] = Date[l5(0x43d)]();
        let c = 0x0;
        while (b[l5(0x457)](c, a[l5(0xc93)])) {
            const d = a[c];
            if (!b['JFmLQ'](d, 0x80)) {
                this[l5(0x423)](a['subarray'](c));
                return;
            }
            const f = a['subarray'](c), g = this[l5(0x4f9)](f, 0x0);
            if (b[l5(0x6eb)](g, null))
                return;
            if (g[l5(0xc2c)] !== a0bS) {
                this[l5(0x1cd)][l5(0x7a5)](b[l5(0x697)](b[l5(0x5a8)], g[l5(0xc2c)]['toString'](0x10)));
                return;
            }
            if (b[l5(0xd85)](g[l5(0x52d)], 0x3)) {
                this['_handleRetry'](g);
                return;
            }
            const h = Math[l5(0xb95)](f['length'], b['pCZzn'](g['pnOffset'], g[l5(0xc93)]));
            this[l5(0xabc)](f[l5(0xb99)](0x0, h), g), c += h;
        }
    }
    [a0db(0x4f9)](a, b) {
        const l6 = a0db, c = {
                'gUglu': function (o, p) {
                    return o < p;
                },
                'MYcVZ': function (o, p) {
                    return o - p;
                },
                'ojxOX': function (o, p) {
                    return o + p;
                },
                'PNZSz': function (o, p) {
                    return o + p;
                },
                'NKpil': function (o, p) {
                    return o === p;
                },
                'kwiHm': function (o, p) {
                    return o + p;
                },
                'ZVXHK': function (o, p) {
                    return o === p;
                },
                'NkVGA': function (o, p) {
                    return o - p;
                }
            };
        if (c[l6(0xa6b)](c['MYcVZ'](a[l6(0xc93)], b), 0x7))
            return null;
        const d = a[b], f = a['readUInt32BE'](c['ojxOX'](b, 0x1)), g = (d & 0x30) >> 0x4;
        let h = c[l6(0x44f)](b, 0x5);
        const i = a[h];
        h += 0x1;
        if (c[l6(0x730)](a[l6(0xc93)], h) < c[l6(0xc66)](i, 0x1))
            return null;
        const j = a[l6(0xb99)](h, c['PNZSz'](h, i));
        h += i;
        const k = a[h];
        h += 0x1;
        if (c[l6(0x730)](a[l6(0xc93)], h) < k)
            return null;
        const l = a[l6(0xb99)](h, h + k);
        h += k;
        let m = Buffer['alloc'](0x0);
        if (c[l6(0x4b4)](g, 0x0)) {
            const o = a0c9(a, h);
            if (o === null)
                return null;
            h += o[0x1];
            const p = Number(o[0x0]);
            if (c[l6(0xa6b)](a[l6(0xc93)] - h, p))
                return null;
            m = a['subarray'](h, c[l6(0x431)](h, p)), h += p;
        }
        if (c[l6(0xa07)](g, 0x3))
            return {
                'first': d,
                'type': g,
                'version': f,
                'dcid': j,
                'scid': l,
                'token': a[l6(0xb99)](h, c[l6(0x14b)](a[l6(0xc93)], 0x10)),
                'pnOffset': 0x0,
                'length': 0x0,
                'retry': !![]
            };
        const n = a0c9(a, h);
        if (n === null)
            return null;
        return h += n[0x1], {
            'first': d,
            'type': g,
            'version': f,
            'dcid': j,
            'scid': l,
            'token': m,
            'pnOffset': h,
            'length': Number(n[0x0]),
            'retry': ![]
        };
    }
    ['_handleRetry'](a) {
        const l7 = a0db, b = {
                'MgiEu': function (c, d) {
                    return c + d;
                },
                'EvTaX': function (c, d) {
                    return c + d;
                },
                'CRmsp': 'B\x20scid='
            };
        this[l7(0x1cd)][l7(0x7a5)](b[l7(0x39e)](b[l7(0x65a)](l7(0x938), a['token'][l7(0xc93)]) + b[l7(0x889)], a['scid'][l7(0x34b)](l7(0x87b)))), this[l7(0x1a1)] = Buffer['from'](a[l7(0xee3)]), this[l7(0x59d)] = Buffer[l7(0xc0a)](a[l7(0xbf5)]), this[l7(0xcb0)][a0c1] = 0x0, this[l7(0xe61)][a0c1] = [], this[l7(0xcce)][a0c1][l7(0x7c8)](), this[l7(0x5a0)] = 0x0;
    }
    [a0db(0xdd0)](a) {
        if (a === 0x0 || a === 0x1)
            return a0c1;
        return a0c2;
    }
    [a0db(0xabc)](a, b) {
        const l8 = a0db, c = {
                'GzjoY': function (m, n) {
                    return m < n;
                },
                'xWZvN': function (m, n, o, p, q) {
                    return m(n, o, p, q);
                },
                'VGNBY': function (m, n) {
                    return m + n;
                },
                'zNjEj': function (m, n, o, p) {
                    return m(n, o, p);
                },
                'ESVfX': function (m, n) {
                    return m * n;
                },
                'SSPvP': function (m, n) {
                    return m + n;
                },
                'tElgv': function (m, n) {
                    return m + n;
                },
                'jpkdk': function (m, n) {
                    return m + n;
                },
                'Zvphh': l8(0x642),
                'ZkALT': l8(0x4b9),
                'XpWgK': function (m, n) {
                    return m === n;
                },
                'cphwU': function (m, n) {
                    return m === n;
                },
                'IutNJ': function (m, n) {
                    return m + n;
                },
                'aPEHj': l8(0x8fd),
                'IvUAa': l8(0x87b),
                'gTfJC': function (m, n) {
                    return m + n;
                },
                'taTXp': function (m, n) {
                    return m + n;
                },
                'JHIoJ': function (m, n) {
                    return m + n;
                },
                'kXugE': '\x20pn=',
                'jPJbX': function (m, n) {
                    return m === n;
                },
                'OaRZC': l8(0xf04)
            }, d = this[l8(0xdd0)](b[l8(0x52d)]), f = this[l8(0x9c9)][d];
        if (f === null) {
            this[l8(0x229)]['dropped'] += 0x1;
            return;
        }
        if (c[l8(0x692)](b[l8(0xc93)], a0bY)) {
            this['stats']['dropped'] += 0x1;
            return;
        }
        const g = c[l8(0xbea)](a0cn, f[l8(0xb0a)], a, b[l8(0xfff)], !![]);
        if (g === null) {
            this[l8(0x229)][l8(0x202)] += 0x1;
            return;
        }
        const [h, i] = g, j = c[l8(0xbd1)](h[0x0] & 0x3, 0x1), k = c['zNjEj'](a0co, Math[l8(0x9a4)](this['largestRecv'][d], 0x0), c[l8(0x85b)](j, 0x8), i);
        let l;
        try {
            l = f['recv']['open'](k, h, a[l8(0xb99)](c[l8(0xc7f)](b[l8(0xfff)], j)));
        } catch (m) {
            this[l8(0x229)]['dropped'] += 0x1, this[l8(0x1cd)]['debug'](c[l8(0x679)](c[l8(0xc68)](c[l8(0x720)] + a['length'] + 'B\x20', a0c4[d]), c[l8(0x43b)]));
            return;
        }
        c[l8(0xc25)](d, a0c1) && c[l8(0x3cc)](b['dcid'][l8(0xc93)], this['ourCid'][l8(0xc93)]) && b['dcid'][l8(0x557)](this['ourCid']) && (!this[l8(0x6a9)] && b[l8(0xbf5)][l8(0xc93)] && !this[l8(0x59d)][l8(0x557)](b[l8(0xbf5)]) && (this[l8(0x59d)] = Buffer['from'](b['scid']), this['log'][l8(0x7a5)](c[l8(0xd43)](c['aPEHj'], this[l8(0x59d)][l8(0x34b)](c[l8(0xe6f)]))))), this['_recordReceived'](d, k), this['log'][l8(0x7a5)](c[l8(0xa88)](c[l8(0x679)](c[l8(0xc75)](c[l8(0x910)](c[l8(0x720)], a[l8(0xc93)]), 'B\x20'), a0c4[d]) + c[l8(0x2ed)], k)), c[l8(0x3bb)](d, a0c2) && this[l8(0xd04)](a0c1, c['OaRZC']), this[l8(0x61f)](l, d);
    }
    ['_handleShort'](a) {
        const l9 = a0db, b = {
                'lhvju': function (i, j) {
                    return i === j;
                },
                'HOvQL': function (i, j) {
                    return i + j;
                },
                'MnriM': function (i, j) {
                    return i === j;
                },
                'dpDBd': function (i, j) {
                    return i - j;
                },
                'eAtaR': function (i, j, k, l, m) {
                    return i(j, k, l, m);
                },
                'EPotc': function (i, j) {
                    return i & j;
                },
                'BLLYr': function (i, j, k, l) {
                    return i(j, k, l);
                },
                'cLSUi': function (i, j) {
                    return i + j;
                },
                'WAKkt': l9(0x1f0),
                'xXVxM': function (i, j) {
                    return i > j;
                },
                'DinhH': 'quic\x20key\x20phase\x20',
                'FLVjM': l9(0xf7d),
                'qQrRG': function (i, j, k) {
                    return i(j, k);
                },
                'wfieX': function (i, j) {
                    return i - j;
                },
                'BAfQZ': function (i, j) {
                    return i + j;
                },
                'mSqtT': function (i, j) {
                    return i + j;
                },
                'pudhi': 'B\x20one-rtt\x20pn=',
                'jgXyH': function (i, j) {
                    return i + j;
                },
                'ByhaU': l9(0x642),
                'KiodJ': l9(0xa46)
            }, c = this[l9(0x9c9)][a0c3];
        if (b['lhvju'](c, null)) {
            this[l9(0x229)][l9(0x202)] += 0x1, this[l9(0x1cd)][l9(0x7a5)](b[l9(0xe21)](b[l9(0xe21)](l9(0x642), a['length']), 'B\x20one-rtt\x20before\x20handshake'));
            return;
        }
        b['MnriM'](this[l9(0x51f)][l9(0xc93)], 0x0) && this[l9(0x51f)][l9(0x66f)]({
            'keys': c[l9(0xb0a)],
            'phase': 0x0
        });
        const d = 0x1 + this[l9(0xe72)][l9(0xc93)], f = [];
        for (const i of [c[l9(0xb0a)]]['concat'](this[l9(0x51f)][l9(0x281)](j => j['keys']))) {
            f[l9(0xc49)](i) < 0x0 && f[l9(0x66f)](i);
        }
        const g = this['appRecvGens'][0x0], h = this[l9(0x51f)][l9(0x7b6)]([{
                    'keys': a0cg(g[l9(0x9c9)]),
                    'phase': b[l9(0xf6c)](0x1, g[l9(0x1d1)]),
                    'next': !![]
                }]);
        for (const j of h) {
            for (const k of j[l9(0x8a8)] ? f[l9(0x7b6)]([j[l9(0x9c9)]]) : f) {
                const l = b[l9(0x9d5)](a0cn, k, a, d, ![]);
                if (l === null)
                    continue;
                const [m, n] = l, o = b[l9(0xf26)](m[0x0], 0x3) + 0x1, p = b[l9(0x537)](a0co, Math[l9(0x9a4)](this['largestRecv'][a0c3], 0x0), o * 0x8, n);
                let q;
                try {
                    q = j[l9(0x9c9)][l9(0x188)](p, m, a['subarray'](b['cLSUi'](d, o)));
                } catch (r) {
                    continue;
                }
                if (j[l9(0x8a8)]) {
                    const s = b['WAKkt'][l9(0xe84)]('|');
                    let t = 0x0;
                    while (!![]) {
                        switch (s[t++]) {
                        case '0':
                            this['appKeyPhase'] = j[l9(0x1d1)];
                            continue;
                        case '1':
                            b[l9(0x26b)](this['appRecvGens'][l9(0xc93)], 0x2) && this[l9(0x51f)]['pop']();
                            continue;
                        case '2':
                            this[l9(0x1cd)][l9(0x7a5)](b[l9(0x892)](b[l9(0xa80)] + j[l9(0x1d1)], b[l9(0x9a7)]));
                            continue;
                        case '3':
                            this[l9(0x51f)][l9(0x4af)]({
                                'keys': j[l9(0x9c9)],
                                'phase': j[l9(0x1d1)]
                            });
                            continue;
                        case '4':
                            this['appSendKeys'][j[l9(0x1d1)]] = b['qQrRG'](a0cg, this[l9(0xfd7)][b['wfieX'](0x1, j[l9(0x1d1)])], !![]);
                            continue;
                        }
                        break;
                    }
                }
                this[l9(0x2ab)](a0c3, p), this[l9(0x1cd)][l9(0x7a5)](b[l9(0xe21)](b['BAfQZ'](b[l9(0x2af)](l9(0x642), a[l9(0xc93)]), b[l9(0xdad)]), p)), this[l9(0x61f)](q, a0c3);
                return;
            }
        }
        this[l9(0x229)][l9(0x202)] += 0x1, this[l9(0x1cd)][l9(0x7a5)](b[l9(0x7c5)](b['BAfQZ'](b[l9(0xaac)], a[l9(0xc93)]), b[l9(0x624)]));
    }
    ['_recordReceived'](a, b) {
        const la = a0db, c = {
                'WPHYK': function (d, f) {
                    return d > f;
                }
            };
        this[la(0xe87)][a] = a0cj(this[la(0xe87)][a], [{
                'start': b,
                'length': 0x1
            }]), c[la(0xc7a)](b, this['largestRecv'][a]) && (this[la(0x4b7)][a] = b), this[la(0xecf)][a] = !![];
    }
    ['_applyAck'](a, b) {
        const lb = a0db, c = {
                'fzSbB': function (m, n) {
                    return m + n;
                },
                'OkUnI': function (m, n) {
                    return m >= n;
                },
                'DzHDl': function (m, n) {
                    return m !== n;
                },
                'ZkaGD': function (m, n) {
                    return m - n;
                },
                'ifykP': function (m, n) {
                    return m - n;
                },
                'isgCq': function (m, n) {
                    return m >= n;
                },
                'UBuLX': function (m, n) {
                    return m === n;
                }
            }, d = Date[lb(0x43d)](), f = this['inFlight'][a];
        let g = -0x1;
        for (const m of b) {
            g = Math[lb(0x9a4)](g, c[lb(0x7db)](m['start'], m[lb(0xc93)]) - 0x1);
        }
        const h = [];
        let i = 0x0, j = null;
        for (const n of f) {
            let o = ![];
            for (const p of b) {
                if (c[lb(0xe14)](n['pn'], p[lb(0x8dc)]) && n['pn'] < p['start'] + p[lb(0xc93)]) {
                    o = !![];
                    break;
                }
            }
            if (!o) {
                h[lb(0x66f)](n);
                continue;
            }
            i += n['bytes'];
            n['pn'] === g && c[lb(0xa08)](n['retransmitted'], !![]) && (j = c[lb(0xe86)](c[lb(0x527)](d, n[lb(0xf95)]), Math['min'](b['ackDelay'] || 0x0, this[lb(0x19d)])));
            n[lb(0x754)] && this[lb(0xcce)][a][lb(0x65b)](n[lb(0x754)]['start'], n[lb(0x754)][lb(0xc93)], ![]);
            for (const q of n['streams']) {
                q['stream'][lb(0x2f9)]['ack'](q[lb(0x8dc)], q['length'], q[lb(0x9a6)]);
            }
        }
        const k = [], l = [];
        for (const r of h) {
            c['isgCq'](c[lb(0x527)](g, r['pn']), this[lb(0xef2)]) ? l[lb(0x66f)](r) : k['push'](r);
        }
        this[lb(0xe61)][a] = k;
        i && (c[lb(0xa08)](j, null) && j > 0x0 && this[lb(0xd28)](j), this[lb(0x19c)](), this['_growWindow'](i));
        for (const s of l) {
            this[lb(0xffd)](a, s);
        }
        l['length'] && this[lb(0x9ed)](a), c[lb(0x5ae)](a, a0c3) && k[lb(0xc93)] < f[lb(0xc93)] && this[lb(0x8bb)]();
    }
    [a0db(0xa91)](a) {
        const lc = a0db, b = {
                'UYCNA': function (c, d) {
                    return c < d;
                },
                'zPRwt': function (c, d) {
                    return c / d;
                },
                'VsBbZ': function (c, d) {
                    return c * d;
                }
            };
        b['UYCNA'](this['congestionWindow'], this[lc(0x708)]) ? this[lc(0x782)] += a : this[lc(0x782)] += Math[lc(0x9a4)](0x1, Math['floor'](b[lc(0x1017)](b['VsBbZ'](this[lc(0x86e)], a), this[lc(0x782)]))), this['congestionWindow'] = Math[lc(0xb95)](this['congestionWindow'], this[lc(0x97a)]);
    }
    [a0db(0x61f)](a, b) {
        const ld = a0db, c = {
                'ZGuts': function (f, g) {
                    return f > g;
                },
                'brQqF': function (f, g) {
                    return f === g;
                },
                'ymtjM': function (f, g) {
                    return f === g;
                },
                'RJtxS': function (f, g) {
                    return f === g;
                },
                'wIROy': function (f, g) {
                    return f === g;
                },
                'cKwyP': function (f, g) {
                    return f(g);
                },
                'utzrq': function (f, g) {
                    return f < g;
                },
                'TbbZM': function (f, g) {
                    return f === g;
                },
                'naGCE': function (f, g) {
                    return f & g;
                },
                'ngSgC': function (f, g) {
                    return f(g);
                },
                'cZJvK': function (f, g) {
                    return f(g);
                },
                'VqRhM': function (f, g) {
                    return f < g;
                },
                'vBFdU': function (f, g) {
                    return f === g;
                },
                'KgyOu': function (f, g) {
                    return f < g;
                },
                'Qhvie': function (f, g) {
                    return f === g;
                },
                'cbIfD': function (f, g) {
                    return f === g;
                },
                'ZhVTj': function (f, g) {
                    return f === g;
                },
                'Scglj': 'utf8',
                'haRUK': function (f, g) {
                    return f + g;
                },
                'nruES': function (f, g) {
                    return f + g;
                },
                'mhEfY': ld(0x847),
                'FYQuD': ld(0x5f0)
            }, d = new a0cb(a);
        while (c[ld(0x337)](d['remaining'], 0x0)) {
            const f = d['byte']();
            if (c[ld(0xc06)](f, a0c5[ld(0x79a)]))
                continue;
            if (c[ld(0x972)](f, a0c5[ld(0xe25)]))
                continue;
            if (c['RJtxS'](f, a0c5['ack']) || c['wIROy'](f, a0c5[ld(0x31f)])) {
                const g = c[ld(0xd60)](a0cq, d);
                f === a0c5[ld(0x31f)] && (d[ld(0x3f4)](), d[ld(0x3f4)](), d[ld(0x3f4)]());
                this[ld(0x863)](b, g);
                continue;
            }
            if (f === a0c5[ld(0x754)]) {
                const h = d[ld(0x102b)](), i = d[ld(0x102b)]();
                if (c['utzrq'](d['remaining'], i))
                    return;
                const j = d['bytes'](i), k = this[ld(0x34d)][b][ld(0x8da)](h, j);
                k['length'] && this[ld(0xa7a)](b, k);
                continue;
            }
            if (c[ld(0x999)](c[ld(0xc04)](f, 0xf8), a0c5['stream'])) {
                const l = c['naGCE'](f, 0x7), m = c[ld(0x947)](Number, d[ld(0x3f4)]()), n = c['cZJvK'](Boolean, c[ld(0xc04)](l, 0x2)), o = Boolean(l & 0x4), p = c[ld(0x947)](Boolean, c[ld(0xc04)](l, 0x1));
                let q = 0x0;
                o && (q = d[ld(0x102b)]());
                let r = d['remaining'];
                n && (r = d['number']());
                if (c['VqRhM'](d[ld(0x20e)], r))
                    return;
                this[ld(0x77a)](m, q, d[ld(0x894)](r), p);
                continue;
            }
            if (f === a0c5[ld(0x5e7)]) {
                this['peerMaxData'] = Math['max'](this[ld(0xc74)], d[ld(0x102b)]());
                continue;
            }
            if (c[ld(0xc06)](f, a0c5[ld(0xeea)])) {
                const s = d['number'](), t = this[ld(0x53f)][ld(0xd5d)](s);
                t !== undefined ? t[ld(0x59c)] = Math[ld(0x9a4)](t['peerLimit'] || 0x0, d['number']()) : d[ld(0x3f4)]();
                continue;
            }
            if (c[ld(0x972)](f, a0c5[ld(0x362)]) || f === a0c5['maxStreamsUni']) {
                d[ld(0x3f4)]();
                continue;
            }
            if (c[ld(0xc06)](f, a0c5[ld(0xf0f)])) {
                d['varint'](), d[ld(0x3f4)]();
                const u = d[ld(0xac1)]();
                if (d[ld(0x20e)] < u + 0x10)
                    return;
                d[ld(0x894)](u), d[ld(0x894)](0x10);
                continue;
            }
            if (f === a0c5[ld(0xfb5)]) {
                d['varint']();
                continue;
            }
            if (c[ld(0x9ad)](f, a0c5['pathChallenge'])) {
                if (c[ld(0x456)](d[ld(0x20e)], 0x8))
                    return;
                const v = d[ld(0x894)](0x8), w = new a0ca();
                w[ld(0xac1)](a0c5[ld(0xbb0)])[ld(0x894)](v), this['_queueOneOffFrame'](w['build'](), b);
                continue;
            }
            if (c[ld(0x3c9)](f, a0c5['pathResponse']))
                continue;
            if (c['cbIfD'](f, a0c5[ld(0x749)])) {
                this[ld(0x8bb)]();
                continue;
            }
            if (c[ld(0xc06)](f, a0c5[ld(0xd02)])) {
                const x = d[ld(0x102b)]();
                d[ld(0x3f4)](), d[ld(0x3f4)]();
                const y = this['streams'][ld(0xd5d)](x);
                y !== undefined && (y[ld(0x36c)] = !![], this['onStreamEnd'](y));
                continue;
            }
            if (f === a0c5['stopSending']) {
                d[ld(0x3f4)](), d[ld(0x3f4)]();
                continue;
            }
            if (c['ZhVTj'](f, a0c5['newToken'])) {
                const z = d[ld(0x102b)]();
                this[ld(0x1a1)] = Buffer[ld(0xc0a)](d[ld(0x894)](z));
                continue;
            }
            if (c[ld(0x3fd)](f, a0c5[ld(0x7c4)]) || c['ZhVTj'](f, a0c5['applicationClose'])) {
                const A = d[ld(0x102b)]();
                let B = 0x0;
                c[ld(0x3fd)](f, a0c5[ld(0x7c4)]) && (B = d[ld(0x102b)]());
                const C = d[ld(0x20e)] ? d[ld(0x894)](d[ld(0x20e)])[ld(0x34b)](c[ld(0x535)]) : '';
                this[ld(0xfba)](c[ld(0xc95)](c[ld(0xfce)](c[ld(0x299)], A), c[ld(0xff3)]) + C);
                return;
            }
            if (f === a0c5[ld(0x75c)] || c['ymtjM'](f, a0c5[ld(0xd75)])) {
                let D = d[ld(0x20e)];
                c['cbIfD'](f, a0c5[ld(0xd75)]) && (D = d[ld(0x102b)]());
                if (c[ld(0x221)](d[ld(0x20e)], D))
                    return;
                d[ld(0x894)](D);
                continue;
            }
            this[ld(0xfba)](c[ld(0xc95)](ld(0xae7), f['toString'](0x10)));
            return;
        }
    }
    [a0db(0x9bd)](a, b) {
        const le = a0db;
        this[le(0xecf)][b] = !![], this['pendingOneOff'] = this['pendingOneOff'] || [], this[le(0x724)][le(0x66f)]({
            'epoch': b,
            'frame': a
        });
    }
    [a0db(0x77a)](a, b, c, d) {
        const lf = a0db, f = {
                'OtqhO': function (i, j) {
                    return i === j;
                },
                'ochiH': lf(0x184),
                'VYoLV': lf(0x33e),
                'jsTom': function (i, j) {
                    return i < j;
                },
                'XNGRY': function (i, j) {
                    return i - j;
                },
                'cXHbe': function (i, j) {
                    return i / j;
                },
                'mQrTP': function (i, j) {
                    return i < j;
                },
                'BcrDg': function (i, j) {
                    return i - j;
                },
                'crckX': function (i, j) {
                    return i + j;
                }
            };
        let g = this[lf(0x53f)][lf(0xd5d)](a);
        f[lf(0x8e4)](g, undefined) && (g = new a0cx(this, a, f[lf(0x8e4)](a & 0x1, 0x1) ? lf(0xcd1) : f[lf(0x856)]), this[lf(0x53f)][lf(0x759)](a, g), this[lf(0x59b)](g));
        const h = g[lf(0x6ab)][lf(0x8da)](b, c);
        if (h[lf(0xc93)]) {
            const i = f[lf(0x382)]['split']('|');
            let j = 0x0;
            while (!![]) {
                switch (i[j++]) {
                case '0':
                    this[lf(0x45a)]();
                    continue;
                case '1':
                    this['consumedTotal'] += h[lf(0xc93)];
                    continue;
                case '2':
                    g[lf(0xb0a)] = Buffer[lf(0x7b6)]([
                        g[lf(0xb0a)],
                        h
                    ]);
                    continue;
                case '3':
                    f['jsTom'](f['XNGRY'](g[lf(0x71e)], g['recv'][lf(0xc93)]), f[lf(0x22e)](this[lf(0xd12)], 0x2)) && (g[lf(0x71e)] = g[lf(0xb0a)][lf(0xc93)] + this[lf(0xd12)], f[lf(0x5b3)](this['creditReady'][lf(0xc49)](g), 0x0) && this[lf(0x57d)][lf(0x66f)](g));
                    continue;
                case '4':
                    f['BcrDg'](this[lf(0x406)], this[lf(0x25c)]) < f[lf(0x22e)](this[lf(0xd12)], 0x2) && (this[lf(0x406)] = f[lf(0xb2e)](this['consumedTotal'], this[lf(0xd12)]), this['creditMaxData'] = !![]);
                    continue;
                case '5':
                    this[lf(0x8ba)](g, h);
                    continue;
                }
                break;
            }
        }
        d && !g[lf(0xec3)] && g[lf(0x6ab)][lf(0x64c)] === g[lf(0xb0a)][lf(0xc93)] && (g[lf(0xec3)] = !![], this[lf(0x808)](g));
    }
    [a0db(0x45a)]() {
        const lg = a0db;
        !this[lg(0x289)] && this[lg(0x7df)]();
    }
    [a0db(0xa7a)](a, b) {
        const lh = a0db, c = {
                'eReSF': function (d, f) {
                    return d === f;
                },
                'ZxgDC': function (d, f) {
                    return d + f;
                },
                'DNSzA': function (d, f) {
                    return d === f;
                },
                'bJWrl': function (d, f) {
                    return d + f;
                }
            };
        if (c[lh(0x7d8)](a, a0c3))
            return;
        if (a === a0c1 && this[lh(0x9b4)][lh(0x6f1)] === lh(0xafe)) {
            this[lh(0x8bd)] = Buffer['concat']([
                this['serverHello'],
                b
            ]);
            let d;
            try {
                d = this['tls']['serverHelloComplete'](this[lh(0x8bd)]);
            } catch (g) {
                this[lh(0xfba)](c[lh(0x8ee)]('server\x20hello:\x20', g[lh(0x4e2)]));
                return;
            }
            if (c['DNSzA'](d, null))
                return;
            this[lh(0x8bd)] = Buffer['alloc'](0x0);
            let f;
            try {
                f = this[lh(0x9b4)][lh(0x689)](Buffer['from'](d));
            } catch (h) {
                this[lh(0xfba)](c[lh(0x4d5)]('server\x20hello:\x20', h[lh(0x4e2)]));
                return;
            }
            this[lh(0x9c9)][a0c2] = f, this[lh(0x1cd)]['debug']('quic\x20server\x20hello\x20received,\x20handshake\x20keys\x20installed');
            return;
        }
        this[lh(0x297)] = Buffer[lh(0x7b6)]([
            this['handshakeBytes'],
            b
        ]), this[lh(0x93c)]();
    }
    ['_pumpHandshakeMessages']() {
        const li = a0db, a = {
                'SHtKF': function (b, c) {
                    return b >= c;
                },
                'KKMBI': function (b, c) {
                    return b + c;
                },
                'OINkk': function (b, c) {
                    return b < c;
                },
                'SvkrM': function (b, c) {
                    return b + c;
                },
                'qPeHU': li(0xfa9),
                'bbSGa': function (b, c) {
                    return b === c;
                },
                'znqcY': li(0x3c0),
                'CKYWT': function (b, c) {
                    return b === c;
                },
                'PqPyB': function (b, c) {
                    return b + c;
                },
                'mEsTW': function (b, c) {
                    return b + c;
                },
                'OVKAH': function (b, c) {
                    return b + c;
                },
                'yQcuF': li(0xe41),
                'cJgtJ': li(0xc00),
                'lODSw': '\x20idle=',
                'cDIdB': function (b, c) {
                    return b + c;
                },
                'bMvMz': li(0x172),
                'xQlJQ': function (b, c) {
                    return b + c;
                },
                'nfhOK': 'quic\x20handshake\x20complete\x20alpn=',
                'kCArT': function (b, c) {
                    return b !== c;
                }
            };
        while (a[li(0x783)](this[li(0x297)][li(0xc93)], 0x4)) {
            const b = a[li(0xc7b)](0x4, this[li(0x297)][li(0x48c)](0x1, 0x3));
            if (a['OINkk'](this[li(0x297)][li(0xc93)], b))
                return;
            const c = Buffer[li(0xc0a)](this[li(0x297)][li(0xb99)](0x0, b));
            this[li(0x297)] = this[li(0x297)][li(0xb99)](b);
            let d;
            try {
                d = this[li(0x9b4)][li(0x430)](c);
            } catch (f) {
                this[li(0xfba)](a['SvkrM'](a[li(0xf07)], f['message']));
                return;
            }
            if (this[li(0x9b4)][li(0xd90)] && a['bbSGa'](this['remoteParameters'], null)) {
                const g = a[li(0x388)][li(0xe84)]('|');
                let h = 0x0;
                while (!![]) {
                    switch (g[h++]) {
                    case '0':
                        this[li(0x19d)] = Math['min'](a[li(0xf13)](this[li(0x9b4)]['remoteParameters'][a0c6[li(0x3b5)]], undefined) ? 0x19 : this[li(0x9b4)][li(0xd90)][a0c6['maxAckDelay']], 0x64);
                        continue;
                    case '1':
                        this[li(0xd90)] = this[li(0x9b4)]['remoteParameters'];
                        continue;
                    case '2':
                        this[li(0x604)] = this['tls'][li(0xd90)][a0c6[li(0x1eb)]] || 0x0;
                        continue;
                    case '3':
                        this[li(0xc74)] = this['tls']['remoteParameters'][a0c6[li(0x95b)]] || 0x0;
                        continue;
                    case '4':
                        this[li(0x1cd)][li(0x7a5)](a[li(0x70d)](a['mEsTW'](a[li(0x735)](a['yQcuF'] + this['peerMaxData'], a[li(0x6fc)]) + this[li(0xa61)], a[li(0x5b9)]), this[li(0x9b4)]['remoteParameters'][a0c6[li(0x529)]] || 0x0));
                        continue;
                    case '5':
                        this[li(0xa61)] = this[li(0x9b4)][li(0xd90)][a0c6['initialMaxStreamDataBidiRemote']] || 0x0;
                        continue;
                    }
                    break;
                }
            }
            if (d !== null) {
                if (this[li(0xaab)]) {
                    const i = a0cw(this[li(0x9b4)][li(0x413)]);
                    if (i) {
                        this[li(0xfba)](a[li(0x74a)](li(0x34c), i));
                        return;
                    }
                }
                this[li(0x9c9)][a0c3] = {
                    'send': d['send'],
                    'recv': d['recv']
                }, this[li(0x51f)] = [{
                        'keys': d['recv'],
                        'phase': 0x0
                    }], this['appSendKeys'][0x0] = d['send'], this['cryptoSend'][a0c2][li(0xb32)](d['finished'], ![]), this['handshakeComplete'] = !![];
                !d['verified'] && this[li(0x1cd)]['warning'](a['bMvMz']);
                this['log'][li(0x7a5)](a['xQlJQ'](a[li(0xd1b)], this[li(0x9b4)][li(0x9d0)] || '?'));
                if (a['kCArT'](this[li(0xbf2)], null)) {
                    const j = this['settle'];
                    this[li(0xbf2)] = null, j[li(0x568)](this);
                }
                this[li(0x34a)]();
                return;
            }
        }
    }
    [a0db(0x403)](a) {
        const lj = a0db, b = {
                'eIssS': function (f, g, h) {
                    return f(g, h);
                },
                'EYgnb': function (f, g) {
                    return f || g;
                },
                'wVqeL': lj(0x403)
            }, c = lj(0xb69)[lj(0xe84)]('|');
        let d = 0x0;
        while (!![]) {
            switch (c[d++]) {
            case '0':
                b[lj(0x9fd)](setTimeout, () => this[lj(0xf19)](null), 0xc8);
                continue;
            case '1':
                this[lj(0x7df)]();
                continue;
            case '2':
                this[lj(0xdf4)] = !![];
                continue;
            case '3':
                if (this[lj(0x289)])
                    return;
                continue;
            case '4':
                this[lj(0x17a)] = b['EYgnb'](a, b[lj(0xd78)]);
                continue;
            }
            break;
        }
    }
    ['_fail'](a) {
        const lk = a0db, b = {
                'NhuOj': function (c, d) {
                    return c + d;
                },
                'cJWhV': lk(0x1006)
            };
        if (this[lk(0x289)])
            return;
        this[lk(0x1cd)][lk(0x7a5)](b[lk(0x500)](b['cJWhV'], a)), this[lk(0xf19)](new Error(a));
    }
    [a0db(0xf19)](a) {
        const ll = a0db, b = {
                'bRVXw': function (c, d) {
                    return c !== d;
                },
                'zqTcJ': function (c, d) {
                    return c !== d;
                },
                'zWTXp': ll(0xffe)
            };
        if (this['closed'])
            return;
        this[ll(0x289)] = a ? a[ll(0x4e2)] : 'closed';
        b['bRVXw'](this[ll(0xf94)], null) && (clearInterval(this[ll(0xf94)]), this[ll(0xf94)] = null);
        if (b[ll(0x4e4)](this[ll(0xeec)], null)) {
            try {
                this['socket'][ll(0x403)]();
            } catch (c) {
            }
            this[ll(0xeec)] = null;
        }
        if (!this['handshakeComplete'] && this['settle'] !== null) {
            const d = this['settle'];
            this[ll(0xbf2)] = null, d['reject'](a || new Error(b['zWTXp']));
        } else
            this[ll(0x9f4)](a);
    }
}
function a0cz(a, b) {
    const lm = a0db, c = {
            'JzEpT': function (f, g) {
                return f === g;
            }
        }, d = [];
    for (const [f, g] of a) {
        c[lm(0x9cc)](f[lm(0xcdb)](), b) && d[lm(0x66f)](g);
    }
    return d;
}
function a0cA(a) {
    const ln = a0db, b = {
            'wIQoT': function (i, j) {
                return i >= j;
            },
            'tjpqo': function (i, j) {
                return i !== j;
            },
            'ppmRt': function (i, j) {
                return i + j;
            },
            'jzBkQ': ln(0x369),
            'gScWH': ln(0xc03),
            'egeRH': function (i, j, k) {
                return i(j, k);
            },
            'ripIa': 'content-length',
            'NTrNf': ln(0x7b0),
            'IdwkJ': ln(0xbd6),
            'vBIrz': function (i, j) {
                return i + j;
            },
            'DxFaG': function (i, j) {
                return i > j;
            },
            'zMEOf': function (i, j) {
                return i > j;
            }
        }, c = new Map(), d = [];
    for (const [i, j] of a[ln(0xce2)]) {
        if (b[ln(0xbc0)](i[ln(0xc49)](a0bR), 0x0)) {
            const k = i[ln(0xe84)](':');
            if (b[ln(0xbaa)](k['length'], 0x2))
                throw new Error(b[ln(0x347)](b[ln(0x2f3)] + i, b[ln(0x469)]));
            d[ln(0x66f)]([
                k[0x1],
                j
            ]);
        } else
            c[ln(0x759)](i, j);
    }
    let f = a[ln(0x994)];
    try {
        const l = new URL(a[ln(0x994)]);
        f = b[ln(0x347)](l[ln(0x9b3)], l[ln(0xe60)]);
    } catch (m) {
        f = a['dest'];
    }
    const g = Number(b[ln(0x2e1)](a0cz, d, b[ln(0xc91)])[0x0]), h = a0cz(d, b[ln(0xcea)])[ln(0x536)](',')[ln(0xcdb)]()[ln(0x499)](ln(0x155));
    return {
        'type': a[ln(0x52d)],
        'method': c[ln(0xd5d)](a0bO) || b[ln(0x618)],
        'host': c[ln(0xd5d)](a0bP) || '',
        'path': f[ln(0xe8a)]('/') ? f : b[ln(0x19a)]('/', f),
        'headers': d,
        'contentLength': Number[ln(0x6ea)](g) && b['DxFaG'](g, 0x0) ? g : null,
        'bodyless': !h && !(Number[ln(0x6ea)](g) && b[ln(0x4ec)](g, 0x0))
    };
}
function a0cB(a) {
    const lo = a0db, b = {
            'OQjWr': function (d, f) {
                return d !== f;
            },
            'uIchb': function (d, f) {
                return d >= f;
            }
        }, c = a['request'];
    if (c[lo(0xa4e)])
        return !![];
    if (a[lo(0xec3)])
        return !![];
    return b[lo(0x38f)](c['contentLength'], null) && b[lo(0xb3c)](a[lo(0x378)][lo(0xc93)], c[lo(0x867)]);
}
class a0cC {
    constructor(a, b, c, d, f) {
        const lp = a0db, g = { 'YCDEH': lp(0x2dd) }, h = g[lp(0xa28)][lp(0xe84)]('|');
        let i = 0x0;
        while (!![]) {
            switch (h[i++]) {
            case '0':
                this['state'] = b;
                continue;
            case '1':
                this[lp(0xdd4)] = ![];
                continue;
            case '2':
                this[lp(0xf33)] = [];
                continue;
            case '3':
                this[lp(0x380)] = d;
                continue;
            case '4':
                this[lp(0x73e)] = null;
                continue;
            case '5':
                this[lp(0xf7e)] = a;
                continue;
            case '6':
                this[lp(0x4f3)] = c;
                continue;
            case '7':
                this[lp(0xd6b)] = [];
                continue;
            case '8':
                this[lp(0x1cd)] = f;
                continue;
            }
            break;
        }
    }
    ['feed'](a) {
        const lq = a0db, b = {
                'gMNsI': function (c, d) {
                    return c === d;
                }
            };
        if (b['gMNsI'](a, null))
            this[lq(0xf33)]['push'](null);
        else
            a[lq(0xc93)] && this[lq(0xf33)][lq(0x66f)](a);
        this['_wake']();
    }
    [a0db(0xfaf)]() {
        const lr = a0db, a = {
                'OBHyg': function (b, c) {
                    return b !== c;
                }
            };
        if (this[lr(0xdd4)])
            return;
        this[lr(0xdd4)] = !![], this[lr(0x45a)]();
        if (a[lr(0x8eb)](this[lr(0x73e)], null))
            try {
                this[lr(0x73e)]['destroy']();
            } catch (b) {
            }
    }
    [a0db(0x45a)]() {
        const ls = a0db;
        for (const a of this[ls(0xd6b)]) {
            a();
        }
        this[ls(0xd6b)] = [];
    }
    async [a0db(0x292)]() {
        const lt = a0db;
        while (!this['stopped']) {
            if (this['queue']['length'])
                return this['queue'][lt(0xe47)]();
            await new Promise(a => this['waiters'][lt(0x66f)](a));
        }
        return null;
    }
    async [a0db(0x68c)]() {
        const lu = a0db, a = {
                'HPZAf': function (b, c) {
                    return b(c);
                },
                'NCpwq': function (b, c) {
                    return b(c);
                },
                'QyXvd': function (b, c) {
                    return b !== c;
                },
                'BIujd': function (b, c) {
                    return b + c;
                },
                'nOSoJ': lu(0x16f),
                'wAvjJ': function (b, c) {
                    return b(c);
                },
                'rAgMf': function (b, c) {
                    return b(c);
                },
                'VVAcx': lu(0x7b0),
                'iMURQ': function (b, c) {
                    return b === c;
                },
                'AccDa': 'content-length',
                'FoWzh': 'cf-int-',
                'zQFZU': lu(0x460),
                'tmQLF': lu(0x838),
                'lZDzk': function (b, c) {
                    return b + c;
                },
                'YFUnf': 'websocket\x20stream\x20',
                'IWxNT': lu(0xf15)
            };
        try {
            this[lu(0x73e)] = await a['HPZAf'](a0bD, this[lu(0x380)]), this['sendHandshake']();
            const b = await a[lu(0x703)](a0bG, this[lu(0x73e)]);
            if (a[lu(0xa97)](b[lu(0xa44)], 0x65)) {
                this[lu(0xf7e)]['writeResponse'](this[lu(0x6f1)]['stream'], a[lu(0x5dc)](a[lu(0xaa9)], b[lu(0xa44)]), [[
                        a0bQ,
                        a['wAvjJ'](String, b[lu(0xa44)])
                    ]], !![]);
                try {
                    this[lu(0x73e)][lu(0xa60)]();
                } catch (d) {
                }
                return;
            }
            const c = [[
                    a0bQ,
                    a['rAgMf'](String, b[lu(0xa44)])
                ]];
            for (const [f, g] of b[lu(0x3b2)]) {
                const h = f[lu(0xcdb)]();
                if (h === a['VVAcx'] || a[lu(0xb66)](h, a[lu(0xde2)]))
                    continue;
                if (h['startsWith'](a[lu(0x8ff)]) || h[lu(0xe8a)](a['zQFZU']) || h['startsWith'](a[lu(0x2fc)]))
                    continue;
                c['push']([
                    a[lu(0xedc)](a['lZDzk'](a0bR, ':'), f),
                    g
                ]);
            }
            this['session'][lu(0x385)](this['state'][lu(0x5cb)], '', c, ![]), this['writeToOrigin']()[lu(0x653)](() => {
            }), await this[lu(0xaa7)](b[lu(0xbc7)]);
        } catch (i) {
            this['log'][lu(0xd74)](a['BIujd'](a['YFUnf'], this[lu(0x6f1)][lu(0x5cb)]['id']) + a[lu(0xb4c)] + i), this[lu(0xf7e)][lu(0x507)](this['state'], a[lu(0x238)](String, i[lu(0x4e2)] || i), 0x1f6);
        } finally {
            this[lu(0xfaf)]();
        }
    }
    async ['pumpOrigin'](a) {
        const lv = a0db;
        a['length'] && this[lv(0x6f1)][lv(0x5cb)]['write'](a, ![]);
        for await (const b of this['sock']) {
            if (this[lv(0xdd4)])
                break;
            this['state'][lv(0x5cb)][lv(0xbf1)](b, ![]);
        }
        !this[lv(0xdd4)] && this['state'][lv(0x5cb)][lv(0xbf1)](Buffer['alloc'](0x0), !![]);
    }
    async [a0db(0xe1c)]() {
        const lw = a0db, a = {
                'NosJM': function (b, c) {
                    return b === c;
                }
            };
        while (!this['stopped']) {
            const b = await this[lw(0x292)]();
            if (a[lw(0x4a7)](b, null)) {
                try {
                    this[lw(0x73e)][lw(0x816)]();
                } catch (c) {
                }
                return;
            }
            try {
                this[lw(0x73e)][lw(0xbf1)](b);
            } catch (d) {
                this['stopped'] = !![];
                return;
            }
        }
    }
    ['sendHandshake']() {
        const lx = a0db, a = {
                'BguGZ': function (i, j) {
                    return i + j;
                },
                'sWtDS': lx(0x290),
                'KSmyT': lx(0xd7c),
                'NhsLH': lx(0xc8d),
                'lojwk': lx(0x9c0),
                'XYXIi': function (i, j) {
                    return i === j;
                },
                'fpoUP': lx(0x595),
                'vIxZx': function (i, j) {
                    return i === j;
                },
                'VzSQg': lx(0x7b0),
                'AJXFg': lx(0xa37),
                'wBqSG': 'origin',
                'kdDOk': function (i, j) {
                    return i + j;
                },
                'EgODL': function (i, j) {
                    return i + j;
                },
                'rZpXP': lx(0xd09),
                'PDOKZ': 'Origin:\x20https://',
                'YgdOP': function (i, j) {
                    return i + j;
                },
                'NRnQA': 'Sec-WebSocket-Key:\x20',
                'oLrhZ': lx(0x9d9),
                'bRxZU': lx(0x2fe),
                'jRIuh': function (i, j) {
                    return i + j;
                },
                'fXtEL': lx(0x37f),
                'iiRCB': 'latin1'
            }, b = new URL(this['origin']), c = this[lx(0x4f3)][lx(0x257)][lx(0xe8a)]('/') ? this['request'][lx(0x257)] : a[lx(0xfa3)]('/', this['request'][lx(0x257)]), d = [a[lx(0xfa3)](a[lx(0x384)] + c, a[lx(0x4c1)])];
        let f = ![], g = ![], h = ![];
        for (const [i, j] of this[lx(0x4f3)][lx(0x3b2)]) {
            const k = i[lx(0xcdb)]();
            if (k === a[lx(0x1a5)] || k === a[lx(0xb38)] || a[lx(0x790)](k, 'upgrade') || k === a[lx(0x495)] || a[lx(0xb56)](k, a[lx(0xd2b)]))
                continue;
            if (a[lx(0x790)](k, a[lx(0x4db)]))
                f = !![];
            else {
                if (k === lx(0x29c))
                    g = !![];
                else
                    k === a[lx(0x214)] && (h = !![]);
            }
            d[lx(0x66f)](a[lx(0xf81)](i, ':\x20') + j);
        }
        d['push'](a[lx(0xa43)](a['rZpXP'], b[lx(0xc8d)])), !h && this['request']['host'] && d[lx(0x66f)](a['PDOKZ'] + this['request']['host']), !f && d['push'](a[lx(0xf44)](a[lx(0x46e)], a0k[lx(0x3e5)](0x10)['toString'](a[lx(0xb35)]))), !g && d['push']('Sec-WebSocket-Version:\x2013'), d['push'](lx(0x843)), d['push'](a[lx(0xc9b)]), this[lx(0x73e)]['write'](Buffer[lx(0xc0a)](a[lx(0x666)](d[lx(0x536)]('\x0d\x0a'), a[lx(0x69c)]), a[lx(0x183)]));
    }
}
class a0cD {
    constructor(a, b, c, d, f, g, h) {
        const ly = a0db, i = { 'dNIHz': ly(0x377) }, j = i['dNIHz']['split']('|');
        let k = 0x0;
        while (!![]) {
            switch (j[k++]) {
            case '0':
                this['requests'] = new Map();
                continue;
            case '1':
                this[ly(0x688)] = a;
                continue;
            case '2':
                this[ly(0x688)][ly(0x8ba)] = (l, m) => this[ly(0xb46)](l, m);
                continue;
            case '3':
                this[ly(0x461)] = f;
                continue;
            case '4':
                this[ly(0xce5)] = null;
                continue;
            case '5':
                this[ly(0x753)] = c;
                continue;
            case '6':
                this[ly(0xbf2)] = null;
                continue;
            case '7':
                this[ly(0x688)][ly(0x9f4)] = l => this['stop'](l);
                continue;
            case '8':
                this[ly(0xdd4)] = ![];
                continue;
            case '9':
                this[ly(0xe7e)] = g;
                continue;
            case '10':
                this['done'] = new Promise((l, m) => {
                    this['settle'] = {
                        'resolve': l,
                        'reject': m
                    };
                });
                continue;
            case '11':
                this[ly(0x688)][ly(0x808)] = l => this[ly(0xdaa)](l);
                continue;
            case '12':
                this[ly(0x1cd)] = h;
                continue;
            case '13':
                this[ly(0x9a5)] = new Set();
                continue;
            case '14':
                this[ly(0x380)] = b;
                continue;
            case '15':
                this[ly(0x688)][ly(0x59b)] = l => this['acceptStream'](l);
                continue;
            case '16':
                this[ly(0xbe8)] = d;
                continue;
            }
            break;
        }
    }
    [a0db(0x68c)]() {
        const lz = a0db, a = this[lz(0x688)][lz(0xafb)]();
        return this[lz(0xce5)] = new a0bC(this[lz(0x688)], a['id'], this['log'], { 'quic': !![] }), this['control']['start'](this[lz(0x753)], this[lz(0xbe8)], this['tunnelId'], this[lz(0xe7e)]), this[lz(0xfe5)];
    }
    [a0db(0xfaf)](a) {
        const lA = a0db;
        if (this[lA(0xdd4)])
            return;
        this['stopped'] = !![], this[lA(0xb1a)][lA(0x9de)]();
        for (const b of this[lA(0x9a5)]) {
            b['stop']();
        }
        this['relays'][lA(0x9de)](), a ? this[lA(0xbf2)][lA(0x5ec)](a) : this[lA(0xbf2)][lA(0x568)]();
    }
    ['acceptStream'](a) {
        const lB = a0db, b = {
                'hTJVc': function (c, d) {
                    return c !== d;
                },
                'jrsNd': function (c, d) {
                    return c & d;
                }
            };
        if (b['hTJVc'](b[lB(0x632)](a['id'], 0x3), 0x1))
            return;
        this[lB(0xb1a)][lB(0x759)](a['id'], {
            'stream': a,
            'buffer': Buffer[lB(0x46b)](0x0),
            'body': Buffer[lB(0x46b)](0x0),
            'request': null,
            'websocket': ![],
            'relay': null,
            'ended': ![],
            'served': ![],
            'failed': ![]
        });
    }
    ['receiveStream'](a, b) {
        const lC = a0db, c = {
                'hQdGw': function (f, g) {
                    return f !== g;
                },
                'LrKGf': function (f, g) {
                    return f === g;
                }
            };
        if (c[lC(0x6d0)](this['control'], null) && c[lC(0xb6d)](a['id'], this[lC(0xce5)][lC(0x8ef)])) {
            this[lC(0xce5)]['feed'](b);
            return;
        }
        const d = this['requests']['get'](a['id']);
        if (c[lC(0xb6d)](d, undefined) || d['failed'])
            return;
        if (d['request'] === null)
            d[lC(0xfd6)] = Buffer[lC(0x7b6)]([
                d['buffer'],
                b
            ]), this[lC(0xb3a)](d);
        else
            b[lC(0xc93)] && (d['websocket'] && d[lC(0x3c2)] !== null ? d['relay'][lC(0x5f6)](b) : d[lC(0x378)] = Buffer['concat']([
                d[lC(0x378)],
                b
            ]));
        this[lC(0x30a)](d);
    }
    [a0db(0xdaa)](a) {
        const lD = a0db, b = {
                'yIJNi': function (d, f) {
                    return d !== f;
                },
                'ebTib': function (d, f) {
                    return d === f;
                },
                'wJcbb': function (d, f) {
                    return d === f;
                }
            };
        if (b[lD(0xcfb)](this[lD(0xce5)], null) && b[lD(0x801)](a['id'], this[lD(0xce5)][lD(0x8ef)])) {
            this[lD(0xce5)][lD(0x30d)] = !![];
            return;
        }
        const c = this[lD(0xb1a)][lD(0xd5d)](a['id']);
        if (b[lD(0x6a1)](c, undefined))
            return;
        c['ended'] = !![];
        if (c[lD(0x2b9)] && c[lD(0x3c2)] !== null) {
            c['relay'][lD(0x5f6)](null);
            return;
        }
        b[lD(0xcfb)](c[lD(0x4f3)], null) ? this[lD(0x30a)](c) : this[lD(0xb1a)]['delete'](a['id']);
    }
    [a0db(0xb3a)](a) {
        const lE = a0db, b = {
                'gFOxo': function (h, i) {
                    return h < i;
                },
                'mECfx': function (h, i) {
                    return h + i;
                },
                'xBGRZ': '\x20is\x20not\x20a\x20v1\x20tunnel\x20data\x20stream',
                'Fztrv': function (h, i) {
                    return h !== i;
                },
                'PgSEQ': function (h, i) {
                    return h + i;
                },
                'BGpHG': '\x20uses\x20tunnel\x20protocol\x20',
                'VRXFR': lE(0x404),
                'ECJgs': function (h, i) {
                    return h + i;
                },
                'tkfGL': lE(0x583),
                'AbMLM': function (h, i) {
                    return h(i);
                },
                'spaRB': function (h, i) {
                    return h + i;
                }
            }, c = a[lE(0xfd6)];
        if (b['gFOxo'](c[lE(0xc93)], a0bL[lE(0xc93)]))
            return;
        if (!c[lE(0xb99)](0x0, a0bJ[lE(0xc93)])['equals'](a0bJ)) {
            this[lE(0x1cd)][lE(0xd74)](b[lE(0xca6)](b['mECfx']('stream\x20', a[lE(0x5cb)]['id']), b['xBGRZ'])), a['failed'] = !![];
            return;
        }
        if (b[lE(0x4f8)](c['subarray'](0x6, 0x8)[lE(0x34b)](lE(0x404)), '01')) {
            this[lE(0x1cd)][lE(0xd74)](b['PgSEQ'](b[lE(0xa51)]('stream\x20', a[lE(0x5cb)]['id']) + b['BGpHG'], c[lE(0xb99)](0x6, 0x8)[lE(0x34b)](b['VRXFR']))), a[lE(0xc58)] = !![];
            return;
        }
        const [d, f] = a0bl(c[lE(0xb99)](a0bL['length']), 0x1);
        if (!d[lE(0xc93)])
            return;
        let g;
        try {
            g = a0br(d[0x0]);
        } catch (h) {
            this[lE(0x1cd)][lE(0xd74)](b[lE(0xf74)](b[lE(0xa51)](b[lE(0xca6)](b['tkfGL'], a[lE(0x5cb)]['id']), lE(0x2cf)), h)), a[lE(0xc58)] = !![];
            return;
        }
        a[lE(0x378)] = f, a[lE(0xfd6)] = Buffer['alloc'](0x0);
        try {
            a[lE(0x4f3)] = b[lE(0xa11)](a0cA, g), a[lE(0x4f3)]['type'] === a0bN['websocket'] && (a['websocket'] = !![]);
        } catch (i) {
            this[lE(0x1cd)][lE(0xd74)](b[lE(0xa68)](b[lE(0xf74)](b['tkfGL'] + a[lE(0x5cb)]['id'], ':\x20'), i)), a[lE(0xc58)] = !![], this[lE(0x507)](a, b[lE(0xa11)](String, i['message'] || i), 0x1f6);
        }
    }
    [a0db(0x30a)](a) {
        const lF = a0db, b = {
                'gpCYK': function (c, d) {
                    return c === d;
                },
                'ELgWF': function (c, d) {
                    return c(d);
                }
            };
        if (a['served'] || b[lF(0x859)](a['request'], null) || a[lF(0xc58)] || !b[lF(0x332)](a0cB, a))
            return;
        a[lF(0x6f0)] = !![], this[lF(0x415)](a);
    }
    async [a0db(0x415)](a) {
        const lG = a0db, b = {
                'WdAfo': function (f, g) {
                    return f + g;
                },
                'ibcbz': '\x20is\x20not\x20proxied\x20over\x20QUIC\x20yet',
                'PodCJ': function (f, g, h, i, j, k) {
                    return f(g, h, i, j, k);
                },
                'sOKzW': function (f, g) {
                    return f(g);
                },
                'DeJkD': function (f, g) {
                    return f === g;
                },
                'MPeHq': lG(0xf4a),
                'vEEfV': function (f, g) {
                    return f + g;
                },
                'dGYLM': lG(0x583),
                'BwHnI': lG(0xdf3)
            }, c = a['stream'], d = a['request'];
        try {
            if (d[lG(0x52d)] === a0bN['websocket']) {
                this[lG(0x997)](a);
                return;
            }
            if (d[lG(0x52d)] !== a0bN[lG(0x341)])
                throw new Error(b['WdAfo'](b['WdAfo'](lG(0x6b8), d['type']), b[lG(0xfd9)]));
            const f = await b[lG(0x846)](a0bF, this[lG(0x380)], d[lG(0xb10)], d['path'], d['headers'], a['body']), g = [[
                        a0bQ,
                        b[lG(0xbfe)](String, b[lG(0xb26)](f['status'], 0x65) ? 0xc8 : f[lG(0xa44)])
                    ]];
            let h = ![];
            for (const [i, j] of f['headers']) {
                const k = i[lG(0xcdb)]();
                if (b['DeJkD'](k, lG(0x7b0)))
                    continue;
                b[lG(0xb26)](k, b['MPeHq']) && (h = !![]), g[lG(0x66f)]([
                    b[lG(0x821)](a0bR, ':') + i,
                    j
                ]);
            }
            if (!h) {
                const l = b[lG(0xbfe)](a0bu, d[lG(0x257)]);
                l && g[lG(0x66f)]([
                    b[lG(0x444)](a0bR, lG(0x87e)),
                    l
                ]);
            }
            this[lG(0x385)](c, '', g, ![]);
            for await (const m of f[lG(0x378)]) {
                c['write'](m, ![]);
            }
            c[lG(0xbf1)](Buffer[lG(0x46b)](0x0), !![]);
        } catch (n) {
            this['log'][lG(0xd74)](b[lG(0x821)](b[lG(0x444)](b[lG(0x454)], c['id']) + b['BwHnI'], n)), this[lG(0x507)](a, b[lG(0xbfe)](String, n['message'] || n), 0x1f6);
        } finally {
            !a[lG(0x2b9)] && this[lG(0xb1a)][lG(0x8c3)](c['id']);
        }
    }
    [a0db(0x997)](a) {
        const lH = a0db, b = new a0cC(this, a, a[lH(0x4f3)], this[lH(0x380)], this[lH(0x1cd)]);
        a[lH(0x3c2)] = b, this[lH(0x9a5)]['add'](b), a[lH(0x378)][lH(0xc93)] && (b['feed'](a[lH(0x378)]), a[lH(0x378)] = Buffer[lH(0x46b)](0x0)), b['run']()[lH(0x653)](() => {
        })['finally'](() => {
            const lI = lH;
            this[lI(0x9a5)][lI(0x8c3)](b), this[lI(0xb1a)][lI(0x8c3)](a[lI(0x5cb)]['id']);
        });
    }
    [a0db(0x507)](a, b, c) {
        const lJ = a0db, d = {
                'KgOYJ': function (f, g) {
                    return f(g);
                }
            };
        this[lJ(0x385)](a[lJ(0x5cb)], b, [[
                a0bQ,
                d[lJ(0x429)](String, c)
            ]], !![]);
    }
    [a0db(0x385)](a, b, c, d) {
        const lK = a0db, f = {
                'iOxpv': function (g, h, i) {
                    return g(h, i);
                }
            };
        if (this[lK(0xdd4)] || a[lK(0x2f9)][lK(0x9a6)])
            return;
        a[lK(0xbf1)](Buffer[lK(0x7b6)]([
            a0bL,
            f[lK(0x6cf)](a0bs, b, c)
        ]), d);
    }
}
async function a0cE(a, b, c) {
    const lL = a0db, d = {
            'VtjRu': function (h, i) {
                return h === i;
            },
            'EIJzc': function (h, i) {
                return h + i;
            },
            'MYtbJ': function (h, i) {
                return h + i;
            },
            'TxzFV': function (h, i) {
                return h + i;
            },
            'MpfNd': 'connected\x20to\x20',
            'fGULe': lL(0x966),
            'yBVIB': function (h, i) {
                return h + i;
            },
            'WZKLT': function (h, i) {
                return h + i;
            },
            'ZnXem': lL(0x267),
            'vqTUy': lL(0xf15),
            'PIFks': lL(0xca7),
            'RdjiY': 'all\x20Cloudflare\x20edges\x20failed:\x20'
        }, f = a0b1[lL(0x234)]()[lL(0xc70)](() => Math[lL(0xf24)]() - 0.5);
    let g = null;
    for (const h of f) {
        const i = new a0cy({
            'logger': a,
            'host': h,
            'port': a0b2,
            'serverName': a0bU,
            'alpn': a0bT,
            'idleTimeout': b === undefined ? 0x7530 : b,
            'verifyCertificate': d['VtjRu'](c, !![])
        });
        try {
            return await i[lL(0xe23)](), a[lL(0x1028)](d[lL(0x1042)](d[lL(0x905)](d['TxzFV'](d['MYtbJ'](d[lL(0xd31)], h), ':'), a0b2), d[lL(0x218)])), i;
        } catch (j) {
            g = j, a[lL(0xd74)](d[lL(0x3cd)](d[lL(0xb8c)](d[lL(0x69f)] + h, d[lL(0xdd3)]), j['message']));
            try {
                i[lL(0x403)](d[lL(0xc61)]);
            } catch (k) {
            }
        }
    }
    throw new Error(d[lL(0x3fb)](d[lL(0xb4e)], g));
}
const a0cF = 0x2;
function a0cG(a, b, c) {
    const lM = a0db, d = {
            'KwGFq': function (g, h, i) {
                return g(h, i);
            },
            'VUOjI': function (g, h) {
                return g < h;
            }
        }, f = d[lM(0xc3a)](parseInt, process.env[a] || '', 0xa);
    if (!Number['isInteger'](f) || d[lM(0x64a)](f, c))
        return b;
    return f;
}
const a0cH = a0cG(a0db(0xd50), 0x5, 0x2), a0cI = 0x1e, a0cJ = a0cG('KISAMA_ARGO_RETRY_BASE_SECONDS', 0x2, 0x1), a0cK = a0cG(a0db(0x564), 0x12c, 0x3c);
function a0cL(a) {
    const lN = a0db, b = {
            'XKTlV': function (d, f) {
                return d <= f;
            },
            'SLDBN': function (d, f) {
                return d - f;
            },
            'fVSbQ': function (d, f) {
                return d * f;
            },
            'UKRjo': function (d, f) {
                return d ** f;
            }
        };
    if (b['XKTlV'](a, 0x0))
        return a0cJ;
    const c = Math[lN(0xb95)](b[lN(0x8d7)](a, 0x1), 0xa);
    return Math[lN(0xb95)](b[lN(0xacd)](a0cJ, b[lN(0xe37)](0x2, c)), a0cK);
}
function a0cM(a, b = 0x12c) {
    const lO = a0db, c = {
            'ggiPK': function (d, f) {
                return d(f);
            }
        };
    if (a == null)
        return null;
    return c[lO(0x548)](String, a)[lO(0x234)](0x0, b);
}
function a0cN() {
    const lP = a0db;
    return new Date()['toISOString']()[lP(0xd62)](/\.\d{3}Z$/, 'Z');
}
const a0cO = ((() => {
    const lQ = a0db, a = {
            'koESy': function (c, d, f) {
                return c(d, f);
            },
            'trGzP': function (c, d) {
                return c * d;
            },
            'SUrxs': function (c, d) {
                return c * d;
            }
        }, b = a[lQ(0x944)](parseInt, process.env.KISAMA_ARGO_IDLE_TIMEOUT || '', 0xa);
    if (!Number['isInteger'](b) || b < 0x0)
        return a[lQ(0xc0e)](0x12c, 0x3e8);
    return b === 0x0 ? 0x0 : a[lQ(0x3c3)](Math[lQ(0x9a4)](b, 0xa), 0x3e8);
})());
function a0cP(a) {
    const lR = a0db, b = {
            'oHAxn': lR(0xfc2),
            'BjOsJ': function (c, d) {
                return c === d;
            },
            'TYQLl': lR(0x80d),
            'tzgng': lR(0xd8d)
        };
    if (Buffer[lR(0x539)](a))
        try {
            const c = JSON['parse'](a[lR(0x34b)](b[lR(0xd18)]));
            return c && b[lR(0x984)](typeof c, b[lR(0x72a)]) ? c : {};
        } catch (d) {
            return {};
        }
    if (b[lR(0x984)](typeof a, b['tzgng'])) {
        const f = a['trim']();
        if (f)
            try {
                return JSON[lR(0x49c)](f);
            } catch (g) {
            }
        return {};
    }
    return a && typeof a === b[lR(0x72a)] ? a : {};
}
class a0cQ {
    constructor(a) {
        const lS = a0db, b = { 'XglYi': lS(0x811) }, c = b[lS(0xc9d)][lS(0xe84)]('|');
        let d = 0x0;
        while (!![]) {
            switch (c[d++]) {
            case '0':
                this[lS(0xeb6)] = null;
                continue;
            case '1':
                this[lS(0x1cd)] = a;
                continue;
            case '2':
                this[lS(0xa22)] = new Map();
                continue;
            case '3':
                this[lS(0xc5c)] = a0bA;
                continue;
            case '4':
                this[lS(0x891)] = a0bI;
                continue;
            }
            break;
        }
    }
    async [a0db(0x8e8)](a, b, c = ![], d = null) {
        const lT = a0db, f = {
                'WedYJ': function (s, t) {
                    return s + t;
                },
                'SMtqo': function (s, t) {
                    return s + t;
                },
                'tcGzk': lT(0xd55),
                'iZLFl': 'failed',
                'SWSSO': function (s, t) {
                    return s(t);
                },
                'gQhfi': function (s) {
                    return s();
                },
                'DFcwG': lT(0x771),
                'HZrdu': function (s, t) {
                    return s !== t;
                },
                'LkApT': function (s, t) {
                    return s !== t;
                },
                'qLQKj': function (s, t) {
                    return s !== t;
                },
                'byTZg': function (s, t, u, v) {
                    return s(t, u, v);
                },
                'rhJtb': function (s, t) {
                    return s > t;
                },
                'dHKme': 'https://api.trycloudflare.com',
                'AHBoD': lT(0x101e),
                'HNsbV': lT(0x53d),
                'zHAlo': 'quic',
                'ifThf': lT(0xeae),
                'XlZTe': function (s, t) {
                    return s !== t;
                },
                'dKWLj': function (s, t) {
                    return s(t);
                },
                'tqfky': function (s, t) {
                    return s !== t;
                },
                'zXzET': function (s, t) {
                    return s + t;
                },
                'UGWMC': lT(0xb80),
                'FFiuQ': lT(0x488)
            }, g = d && d[lT(0x7fa)] || f[lT(0x98b)], h = !!(d && d[lT(0x2e3)]), i = d && f[lT(0x1c4)](d[lT(0xd10)], undefined) && f[lT(0x1c4)](d[lT(0xd10)], null) ? d[lT(0xd10)] : null, j = d && f[lT(0x1c4)](d['shzKey'], undefined) && f[lT(0xd2a)](d[lT(0x398)], null) ? d[lT(0x398)] : null, k = h || f['qLQKj'](i, null) || f[lT(0xea1)](j, null);
        if (k) {
            const s = f['byTZg'](a0cZ, a, i, j);
            if (s) {
                const t = new Error(s);
                t['status'] = 0x190, t['port'] = a;
                throw t;
            }
            for (const u of this['tunnels']['values']()) {
                for (const v of u) {
                    if (v[lT(0xfad)] === a && f[lT(0xea1)](v[lT(0xd10)], null)) {
                        const w = new Error('port\x20'[lT(0x7b6)](a, lT(0xc8c))['concat'](v['shzName'], '),\x20unbind\x20it\x20first'));
                        w[lT(0xa44)] = 0x199, w[lT(0xfad)] = a;
                        throw w;
                    }
                }
            }
        }
        const l = this[lT(0xa22)]['get'](a) || [];
        if (f[lT(0x24d)](l[lT(0xc93)], 0x0) && !b) {
            const x = new Error(lT(0x477)['concat'](a, lT(0x44e)));
            x[lT(0xa44)] = 0x199, x['port'] = a;
            throw x;
        }
        let m, n, o, p;
        try {
            [m, n, o, p] = await (this[lT(0xe67)] || a0bx)(f['dHKme']);
        } catch (y) {
            const z = new Error(f[lT(0xc50)] + y[lT(0x4e2)]);
            z['status'] = 0x1f4, z[lT(0xfad)] = a;
            throw z;
        }
        const q = m[lT(0xe8a)](f[lT(0xee8)]) ? m : f[lT(0x9be)](f[lT(0xee8)], m), r = {
                'tunnelDomain': q,
                'port': a,
                'createdAt': new Date()[lT(0x9f5)]()[lT(0xd62)](/\.\d{3}Z$/, 'Z'),
                'transport': c ? f[lT(0xab0)] : 'h2',
                'quicFailures': 0x0,
                'consecutiveFailures': 0x0,
                'status': f[lT(0x2c1)],
                'lastError': null,
                'lastErrorAt': null,
                'lastRegisteredAt': new Date()['toISOString']()['replace'](/\.\d{3}Z$/, 'Z'),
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
        r[lT(0x9ca)] = this[lT(0x6f2)](r, n, o, p)[lT(0x653)](A => {
            const lU = lT;
            this[lU(0x1cd)][lU(0xd74)](f['WedYJ'](f['WedYJ'](f['SMtqo']('argo\x20tunnel\x20loop\x20for\x20', q), f[lU(0x2cd)]), A['message'])), !r['stopped'] && (r[lU(0xa44)] = f[lU(0xa1d)], r[lU(0x1c9)] = f[lU(0x752)](a0cM, A && A['message'] ? A[lU(0x4e2)] : A), r['lastErrorAt'] = f[lU(0x599)](a0cN));
        }), l['push'](r), this[lT(0xa22)]['set'](a, l);
        if (k) {
            const A = f[lT(0x1e7)](i, null) ? f[lT(0x2e9)](String, i) : f[lT(0x2e9)](a0cX, a), B = f['tqfky'](j, null) ? f[lT(0x2e9)](String, j) : f[lT(0x2e9)](a0cY, A);
            this['_applyBind'](r, A, B, j !== null), this['_persistArgobinds'](), this[lT(0x199)](r);
        }
        return this[lT(0x1cd)][lT(0x1028)](f[lT(0xc15)](f['SMtqo'](f['SMtqo'](f[lT(0xfdb)](f[lT(0x7f7)] + q + f[lT(0x6b0)], a), '\x20('), r[lT(0xd19)]), ')')), r;
    }
    [a0db(0xf59)](a, b, c, d = ![]) {
        const lV = a0db;
        a[lV(0xd10)] = b, a[lV(0x398)] = c, a['shzKeyExplicit'] = d, a[lV(0xeb6)] = (f, g) => {
            const lW = lV;
            a0cV[lW(0xb8b)](g, b, c);
        };
    }
    [a0db(0x199)](a) {
        const lX = a0db;
        a0cV[lX(0xb8b)](a[lX(0xaf1)], a['shzName'], a['shzKey'])[lX(0x653)](() => {
        });
    }
    [a0db(0xbff)]() {
        const lY = a0db, a = {
                'swBZa': function (c, d) {
                    return c !== d;
                }
            }, b = [];
        for (const c of this[lY(0xa22)][lY(0xd80)]()) {
            for (const d of c) {
                if (a[lY(0x925)](d['shzName'], null)) {
                    const f = {
                        'port': d[lY(0xfad)],
                        'name': d[lY(0xd10)]
                    };
                    if (d[lY(0x398)] !== null && d['shzKeyExplicit'])
                        f['key'] = d['shzKey'];
                    b[lY(0x66f)](f);
                }
            }
        }
        return a0aY['saveArgobinds'](b);
    }
    [a0db(0xffc)](a, b, c) {
        const lZ = a0db, d = {
                'UXdkm': function (g, h) {
                    return g !== h;
                },
                'NGiNc': function (g, h) {
                    return g !== h;
                },
                'Hvbiv': function (g, h) {
                    return g === h;
                },
                'heAph': function (g, h) {
                    return g > h;
                }
            }, f = this['tunnels'][lZ(0xd5d)](a) || [];
        if (f[lZ(0xc93)] === 0x0)
            return {
                'status': 0x194,
                'message': lZ(0x150)[lZ(0x7b6)](a)
            };
        if (d[lZ(0xec9)](b, undefined) && d['NGiNc'](b, null) && b !== '') {
            const g = f[lZ(0x407)](h => h[lZ(0xaf1)] === b);
            if (d['Hvbiv'](g[lZ(0xc93)], 0x0))
                return {
                    'status': 0x194,
                    'message': lZ(0x150)[lZ(0x7b6)](a, lZ(0x1bf))[lZ(0x7b6)](b)
                };
            return {
                'status': 'ok',
                'entry': g[0x0]
            };
        }
        if (d[lZ(0x89b)](f[lZ(0xc93)], 0x1))
            return {
                'status': 0x199,
                'message': lZ(0x933)[lZ(0x7b6)](a, lZ(0x5b6))
            };
        return {
            'status': 'ok',
            'entry': f[0x0]
        };
    }
    async ['bind'](a, b, c = null, d = null) {
        const m0 = a0db, f = {
                'cvTJH': function (l, m, n, o) {
                    return l(m, n, o);
                },
                'WrmFe': m0(0xf53),
                'Vpoot': function (l, m) {
                    return l !== m;
                },
                'qdUzx': function (l, m) {
                    return l !== m;
                },
                'xCbzj': function (l, m) {
                    return l(m);
                },
                'zuSLj': function (l, m) {
                    return l !== m;
                },
                'xNfSZ': function (l, m) {
                    return l !== m;
                },
                'Jriva': 'https://shz.al/~'
            }, g = f['cvTJH'](a0cZ, a, c, d);
        if (g)
            return {
                'status': 0x190,
                'message': g
            };
        const h = this[m0(0xffc)](a, b, f['WrmFe']);
        if (h[m0(0xa44)] !== 'ok')
            return h;
        const i = h[m0(0xe3f)];
        if (i['source'] === m0(0xcbc))
            return {
                'status': 0x199,
                'message': 'tunnel\x20on\x20port\x20'[m0(0x7b6)](a, m0(0x700))
            };
        for (const l of this[m0(0xa22)][m0(0xd80)]()) {
            for (const m of l) {
                if (f[m0(0xa74)](m, i) && m[m0(0xfad)] === a && f[m0(0xa2b)](m[m0(0xd10)], null))
                    return {
                        'status': 0x199,
                        'message': 'port\x20'[m0(0x7b6)](a, '\x20already\x20has\x20a\x20bound\x20tunnel\x20(')[m0(0x7b6)](m[m0(0xd10)], m0(0x91b))
                    };
            }
        }
        const j = f[m0(0xa2b)](c, null) ? f[m0(0x274)](String, c) : f[m0(0x274)](a0cX, a), k = f['zuSLj'](d, null) ? f[m0(0x274)](String, d) : a0cY(j);
        return this[m0(0xf59)](i, j, k, f['xNfSZ'](d, null)), this[m0(0xbff)](), this[m0(0x199)](i), {
            'status': 'ok',
            'bound': !![],
            'port': a,
            'tunnel_domain': i[m0(0xaf1)],
            'shz_name': j,
            'shz_url': f[m0(0x9c5)] + j
        };
    }
    async [a0db(0xd64)](a, b) {
        const m1 = a0db, c = {
                'Lvuku': function (i, j) {
                    return i !== j;
                },
                'LrbBm': function (i, j) {
                    return i === j;
                }
            }, d = this['_locateEntry'](a, b, m1(0xd64));
        if (c[m1(0x800)](d[m1(0xa44)], 'ok'))
            return d;
        const f = d[m1(0xe3f)];
        if (c[m1(0x280)](f[m1(0xd10)], null))
            return {
                'status': 0x194,
                'message': m1(0x485)[m1(0x7b6)](a, '\x20has\x20no\x20shz.al\x20binding')
            };
        const g = f['shzName'], h = f[m1(0x398)];
        return f[m1(0xd10)] = null, f['shzKey'] = null, f[m1(0x2c3)] = ![], f[m1(0xeb6)] = null, this[m1(0xbff)](), a0cV['deleteShzal'](g, h)['catch'](() => {
        }), {
            'status': 'ok',
            'bound': ![],
            'port': a,
            'tunnel_domain': f['tunnelDomain'],
            'shz_name': null,
            'shz_url': null
        };
    }
    [a0db(0x27c)]() {
        const m2 = a0db, a = { 'rjqtj': m2(0xeae) }, b = [], c = [...this[m2(0xa22)][m2(0x9c9)]()][m2(0xc70)]((d, f) => d - f);
        for (const d of c) {
            for (const f of this['tunnels'][m2(0xd5d)](d)) {
                b['push']({
                    'tunnel_domain': f[m2(0xaf1)],
                    'port': f['port'],
                    'created_at': f[m2(0x1ed)],
                    'transport': f[m2(0xd19)],
                    'status': f['status'] || a[m2(0x748)],
                    'last_error': f[m2(0x1c9)] ?? null,
                    'last_error_at': f[m2(0x589)] ?? null,
                    'consecutive_failures': f[m2(0x445)] || 0x0,
                    'last_registered_at': f['lastRegisteredAt'] ?? null,
                    'shz_name': f[m2(0xd10)] ?? null,
                    'shz_url': f['shzName'] ? m2(0x9e5) + f[m2(0xd10)] : null
                });
            }
        }
        return b;
    }
    async [a0db(0x219)](a, b) {
        const m3 = a0db, c = {
                'ajetu': function (j, k) {
                    return j === k;
                },
                'Frgma': function (j, k) {
                    return j === k;
                },
                'FiKYK': function (j, k) {
                    return j > k;
                },
                'WzeIi': function (j, k) {
                    return j !== k;
                },
                'tZVhY': m3(0x680),
                'cPEGS': m3(0xeae),
                'shiqg': function (j, k) {
                    return j + k;
                },
                'pQoHd': m3(0x9e5),
                'WqAJx': function (j, k) {
                    return j + k;
                }
            }, d = this[m3(0xa22)][m3(0xd5d)](a) || [];
        if (c[m3(0xb7b)](d[m3(0xc93)], 0x0))
            return {
                'status': 0x194,
                'message': m3(0x150)[m3(0x7b6)](a)
            };
        let f;
        if (c[m3(0xb7b)](b, undefined) || c['ajetu'](b, null) || c[m3(0xbfc)](b, '')) {
            if (c[m3(0x7c6)](d[m3(0xc93)], 0x1))
                return {
                    'status': 0x199,
                    'message': m3(0x933)[m3(0x7b6)](a, m3(0x5b6))
                };
            f = d;
        } else {
            f = d[m3(0x407)](j => j[m3(0xaf1)] === b);
            if (f[m3(0xc93)] === 0x0)
                return {
                    'status': 0x194,
                    'message': m3(0x150)[m3(0x7b6)](a, m3(0x1bf))[m3(0x7b6)](b)
                };
        }
        const g = [], h = [];
        for (const j of f) {
            j[m3(0xdd4)] = !![];
            if (c[m3(0xfb2)](j['conn'], null))
                try {
                    j[m3(0x688)][m3(0x403)](c[m3(0x567)]);
                } catch (l) {
                }
            if (c[m3(0xfb2)](j[m3(0x73e)], null))
                try {
                    j[m3(0x73e)]['destroy']();
                } catch (m) {
                }
            await j[m3(0x9ca)][m3(0x653)](() => {
            });
            const k = j[m3(0xd10)];
            j[m3(0xd10)] !== null && (h[m3(0x66f)]([
                j['shzName'],
                j[m3(0x398)]
            ]), j['shzName'] = null, j[m3(0x398)] = null, j[m3(0x2c3)] = ![]), g['push']({
                'tunnel_domain': j['tunnelDomain'],
                'port': j[m3(0xfad)],
                'created_at': j[m3(0x1ed)],
                'transport': j[m3(0xd19)],
                'status': j[m3(0xa44)] || c[m3(0x885)],
                'last_error': j[m3(0x1c9)] ?? null,
                'last_error_at': j['lastErrorAt'] ?? null,
                'consecutive_failures': j[m3(0x445)] || 0x0,
                'last_registered_at': j[m3(0x4ed)] ?? null,
                'shz_name': k,
                'shz_url': k ? c[m3(0xa33)](c[m3(0xcdf)], k) : null
            });
        }
        const i = d[m3(0x407)](n => !n[m3(0xdd4)]);
        i['length'] > 0x0 ? this[m3(0xa22)][m3(0x759)](a, i) : this[m3(0xa22)][m3(0x8c3)](a);
        if (h[m3(0xc93)] > 0x0) {
            this['_persistArgobinds']();
            for (const [n, o] of h) {
                a0cV[m3(0x549)](n, o)[m3(0x653)](() => {
                });
            }
        }
        for (const p of g) {
            this[m3(0x1cd)]['info'](c[m3(0xe00)](m3(0x9d6), p[m3(0xef3)]));
        }
        return {
            'status': 'ok',
            'deleted': g[m3(0xc93)],
            'tunnels': g
        };
    }
    async [a0db(0x6f2)](a, b, c, d) {
        const m4 = a0db, f = {
                'jxPXo': function (j, k) {
                    return j < k;
                },
                'iaKad': function (j, k) {
                    return j !== k;
                },
                'uwMwN': function (j, k) {
                    return j(k);
                },
                'DMRYn': m4(0x2ce),
                'mCRnC': function (j, k) {
                    return j === k;
                },
                'aKYOL': 'quic',
                'vdOSB': function (j, k, l, m) {
                    return j(k, l, m);
                },
                'ExpLj': function (j, k) {
                    return j > k;
                },
                'sBVKw': function (j, k) {
                    return j % k;
                },
                'gDGWi': function (j, k) {
                    return j + k;
                },
                'dTUvV': m4(0xefa),
                'QQfAa': function (j, k) {
                    return j !== k;
                },
                'jicHn': m4(0x6e2),
                'LiwzL': function (j, k) {
                    return j(k);
                },
                'bJylP': function (j) {
                    return j();
                },
                'kUUcF': function (j, k) {
                    return j !== k;
                },
                'gGqWP': 'tunnel\x20closed',
                'FxvsP': function (j, k) {
                    return j !== k;
                },
                'LkybN': m4(0xa66),
                'jvznC': function (j) {
                    return j();
                },
                'ZKGRx': m4(0xeae),
                'XLUJb': function (j, k) {
                    return j === k;
                },
                'uDwVX': function (j, k) {
                    return j >= k;
                },
                'zJcEe': m4(0xe3b),
                'mlmqH': function (j) {
                    return j();
                },
                'WkQRl': function (j, k) {
                    return j !== k;
                },
                'CLpcj': m4(0xc58),
                'rjXMv': function (j, k) {
                    return j == k;
                },
                'oqvyb': function (j) {
                    return j();
                },
                'RSmUn': function (j, k) {
                    return j * k;
                },
                'oKhuj': function (j, k) {
                    return j(k);
                },
                'VfKUw': function (j, k) {
                    return j > k;
                }
            }, g = m4(0xc1c) + a[m4(0xfad)], h = async j => {
                const m5 = m4;
                for (let k = 0x0; f[m5(0x768)](k, j) && !a[m5(0xdd4)]; k += 0x1f4) {
                    await new Promise(l => setTimeout(l, Math[m5(0xb95)](0x1f4, j - k)));
                }
            };
        a['consecutiveFailures'] = 0x0;
        let i = 0x0;
        while (!a['stopped']) {
            let j = null, k = null, l = null;
            try {
                const n = f['iaKad'](f[m4(0x9d4)](String, process.env.KISAMA_EDGE_INSECURE || '')[m4(0xcdb)](), f['DMRYn']);
                if (f[m4(0x667)](a[m4(0xd19)], f['aKYOL'])) {
                    l = await f[m4(0xa9d)](a0cE, this[m4(0x1cd)], f[m4(0x1b6)](a0cO, 0x0) ? a0cO : 0x7530, n);
                    if (a[m4(0xdd4)]) {
                        try {
                            l[m4(0x403)](m4(0x680));
                        } catch (o) {
                        }
                        break;
                    }
                    a[m4(0x688)] = l, i = (i + 0x1) % 0x4, await new a0cD(l, g, b, c, d, i, this[m4(0x1cd)])['run']();
                } else {
                    j = await this[m4(0x891)](n, this[m4(0x1cd)]);
                    if (a[m4(0xdd4)]) {
                        try {
                            j[m4(0xa60)]();
                        } catch (p) {
                        }
                        break;
                    }
                    a[m4(0x73e)] = j, i = f[m4(0xcc9)](f['gDGWi'](i, 0x1), 0x4), k = new this[(m4(0xc5c))](j, g, b, c, d, i, this[m4(0x1cd)], a[m4(0xaf1)], ![], { 'printed': !![] }), await k['run']();
                }
            } catch (q) {
                if (!a[m4(0xdd4)]) {
                    this[m4(0x1cd)][m4(0xd74)](f[m4(0xb8d)](f[m4(0xb8d)]('argo\x20tunnel\x20', a[m4(0xaf1)]), f[m4(0xc11)]) + q[m4(0x4e2)]);
                    if (f['QQfAa'](a['status'], m4(0xc58)))
                        a[m4(0xa44)] = f[m4(0x81f)];
                    a[m4(0x1c9)] = f['LiwzL'](a0cM, q && q['message'] ? q[m4(0x4e2)] : q), a[m4(0x589)] = f[m4(0x75e)](a0cN);
                }
            } finally {
                if (f[m4(0x5e9)](j, null))
                    try {
                        j[m4(0xa60)]();
                    } catch (r) {
                    }
                if (f[m4(0x9c6)](l, null))
                    try {
                        l[m4(0x403)](f[m4(0x282)]);
                    } catch (s) {
                    }
                a[m4(0x73e)] = null, a[m4(0x688)] = null;
            }
            if (a[m4(0xdd4)])
                break;
            const m = f[m4(0xa99)](k, null) && k[m4(0xe7b)] || f[m4(0x9c6)](l, null) && l[m4(0xe7b)];
            if (m) {
                const t = f['LkybN'][m4(0xe84)]('|');
                let u = 0x0;
                while (!![]) {
                    switch (t[u++]) {
                    case '0':
                        a[m4(0x4ed)] = f[m4(0x729)](a0cN);
                        continue;
                    case '1':
                        a[m4(0x589)] = null;
                        continue;
                    case '2':
                        a[m4(0x445)] = 0x0;
                        continue;
                    case '3':
                        a[m4(0xa44)] = f[m4(0xcf0)];
                        continue;
                    case '4':
                        a['quicFailures'] = 0x0;
                        continue;
                    case '5':
                        a[m4(0x1c9)] = null;
                        continue;
                    }
                    break;
                }
            } else {
                a[m4(0x445)] += 0x1;
                if (f[m4(0xa99)](a[m4(0xa44)], m4(0xc58)))
                    a[m4(0xa44)] = m4(0x6e2);
                f[m4(0xdb2)](a[m4(0xd19)], f[m4(0x343)]) && (a[m4(0xf03)] += 0x1, a[m4(0xf03)] >= a0cH && (a[m4(0xd19)] = 'h2', this[m4(0x1cd)][m4(0xd74)](m4(0x49d)[m4(0x7b6)](a[m4(0xaf1)], m4(0x232))[m4(0x7b6)](a['quicFailures'], m4(0x487))), a[m4(0xf03)] = 0x0));
                if (f[m4(0x3e1)](a[m4(0x445)], a0cH)) {
                    if (await this[m4(0xa24)](a, (v, w, x) => {
                            b = v, c = w, d = x;
                        })) {
                        const v = f[m4(0x22c)][m4(0xe84)]('|');
                        let w = 0x0;
                        while (!![]) {
                            switch (v[w++]) {
                            case '0':
                                a[m4(0x1c9)] = null;
                                continue;
                            case '1':
                                a[m4(0xa44)] = f[m4(0xcf0)];
                                continue;
                            case '2':
                                a[m4(0x4ed)] = f[m4(0xa62)](a0cN);
                                continue;
                            case '3':
                                a[m4(0x445)] = 0x0;
                                continue;
                            case '4':
                                a['quicFailures'] = 0x0;
                                continue;
                            case '5':
                                a[m4(0x589)] = null;
                                continue;
                            }
                            break;
                        }
                    } else
                        f[m4(0x556)](a[m4(0xa44)], m4(0xc58)) && (a[m4(0xa44)] = f['CLpcj'], f[m4(0xdde)](a['lastError'], null) && (a[m4(0x1c9)] = m4(0xac7), a[m4(0x589)] = f[m4(0x360)](a0cN))), await f[m4(0x4d0)](h, f['RSmUn'](f[m4(0x19f)](a0cL, a[m4(0x445)]), 0x3e8));
                }
            }
            !a[m4(0xdd4)] && await h(f[m4(0xb40)](f[m4(0x815)](a[m4(0x445)], 0x0) ? a0cL(a[m4(0x445)]) : a0cF, 0x3e8));
        }
    }
    [a0db(0xa24)](a, b) {
        const m6 = a0db, c = {
                'VUZQU': m6(0x53d),
                'saMkH': function (f, g) {
                    return f + g;
                },
                'Vyvpd': m6(0x7ae),
                'qRasZ': function (f, g) {
                    return f === g;
                },
                'IlGHL': m6(0xfeb),
                'qhVgA': function (f, g, h) {
                    return f(g, h);
                },
                'iRzop': function (f, g) {
                    return f + g;
                },
                'YlPYQ': m6(0x5f3),
                'fabUc': function (f, g) {
                    return f(g);
                },
                'GJRoH': m6(0x88c)
            }, d = this[m6(0xe67)] || a0bx;
        return c['fabUc'](d, c[m6(0xce6)])[m6(0xeb3)](([f, g, h, i]) => {
            const m7 = m6, j = a[m7(0xaf1)];
            b(g, h, i), a[m7(0xaf1)] = f[m7(0xe8a)](c['VUZQU']) ? f : c['saMkH'](c[m7(0x1b2)], f), this[m7(0x1cd)][m7(0xd74)](c[m7(0x919)](c[m7(0xcbb)] + j, '\x20->\x20') + a[m7(0xaf1)]);
            const k = c[m7(0xfb3)](typeof a[m7(0xeb6)], c[m7(0x7e3)]) ? a[m7(0xeb6)] : this[m7(0xeb6)];
            if (typeof k === c[m7(0x7e3)])
                try {
                    c[m7(0x319)](k, j, a['tunnelDomain']);
                } catch (l) {
                }
            return !![];
        })[m6(0x653)](f => {
            const m8 = m6;
            return this[m8(0x1cd)][m8(0xd74)](c[m8(0x54e)](c['YlPYQ'], f['message'])), ![];
        });
    }
}
const a0cR = require('ws');
class a0cS {
    constructor(a, b, c, d, f, g = a0db(0xf06), h = '') {
        const m9 = a0db, i = {
                'CthAN': function (l, m) {
                    return l(m);
                },
                'fSKSR': function (l, m) {
                    return l || m;
                },
                'BXepd': m9(0x6e2),
                'KAAgO': function (l, m) {
                    return l * m;
                },
                'NrpNa': function (l, m) {
                    return l * m;
                }
            };
        this[m9(0x544)] = a0ay(a), this[m9(0x33a)] = (b || '')[m9(0xc69)]()[m9(0xcdb)](), this[m9(0xfad)] = parseInt(c, 0xa), this['ports'] = Array[m9(0x9af)](d) ? [...d] : a0a6(d), this[m9(0x7fa)] = g, this[m9(0x1cd)] = f || a0R;
        const j = i['CthAN'](a0a9, a0aG[m9(0x227)]);
        j ? (this['log']['warn'](m9(0x7f2)[m9(0x7b6)](j, m9(0xcd6))), this[m9(0xbc4)] = null) : this['publicUrl'] = (a0aG[m9(0x227)] || '')[m9(0xc69)]()[m9(0xd62)](/\/+$/, '') || null;
        const k = i[m9(0xf1f)](a0ab, h);
        k ? (this[m9(0x1cd)][m9(0x936)](m9(0xa41)[m9(0x7b6)](k, '\x20(源值\x20')[m9(0x7b6)](JSON[m9(0xc0c)](h), m9(0xef1))), this[m9(0x5c9)] = '') : this['group'] = i[m9(0x4c9)](h, '')[m9(0xc69)]()[m9(0xcdb)](), this[m9(0x6cc)] = i[m9(0xf1f)](a0ax, this[m9(0x544)]) ? null : this['hubUrl'], this[m9(0xcaa)] = ''[m9(0x7b6)](this[m9(0xbc4)] || this[m9(0x6cc)] || this['hubUrl'], '/')[m9(0x7b6)](this[m9(0x33a)]), this[m9(0xa44)] = i[m9(0xfec)], this[m9(0x1c9)] = null, this[m9(0x589)] = null, this['consecutiveFailures'] = 0x0, this[m9(0x4eb)] = null, this[m9(0x626)] = 0x0, this[m9(0x51a)] = null, this[m9(0x99e)] = i[m9(0x73f)](Math[m9(0x9a4)](0x5, a0aG[m9(0x3da)]), 0x3e8), this[m9(0xfa5)] = Math[m9(0x9a4)](0.5, a0aG[m9(0xd7d)]), this[m9(0x6d3)] = Math[m9(0x9a4)](this[m9(0xfa5)], a0aG[m9(0x1e6)]), this['_relayTimeout'] = i[m9(0x873)](Math[m9(0x9a4)](0x5, a0aG[m9(0x5fa)]), 0x3e8), this[m9(0x3e0)] = Math[m9(0x9a4)](0x1, a0aG[m9(0x93a)]), this[m9(0xb90)] = null, this[m9(0x7cf)] = null, this[m9(0xa09)] = ![], this['_hubWs'] = null, this['_loopPromise'] = null;
    }
    [a0db(0xee9)]() {
        const ma = a0db;
        return {
            'tunnel_status': this[ma(0xa44)],
            'source': this[ma(0x7fa)],
            'hub': this['hubUrl'],
            'resolved_hub': this[ma(0x6cc)],
            'kname': this['kname'],
            'url': this[ma(0xcaa)],
            'public_url': this[ma(0xbc4)] || this[ma(0x6cc)] || this[ma(0x544)],
            'group': this[ma(0x5c9)],
            'ports': [...this[ma(0xb84)]][ma(0xc70)]((c, d) => c - d),
            'consecutive_failures': this['consecutiveFailures'],
            'last_error': this[ma(0x1c9)],
            'last_error_at': this[ma(0x589)],
            'last_connected_at': this[ma(0x4eb)],
            'relay_count': this[ma(0x626)]
        };
    }
    ['waitConnected'](a = 0x3a98) {
        const mb = a0db, b = {
                'ppGFx': function (d, f) {
                    return d(f);
                },
                'cjoTp': 'tunnel\x20stopped',
                'FQuqV': function (d, f) {
                    return d(f);
                },
                'ccHjt': function (d, f) {
                    return d === f;
                },
                'QgEHR': function (d, f) {
                    return d(f);
                },
                'waakx': function (d, f) {
                    return d(f);
                },
                'sJIky': mb(0xab8),
                'Axlfm': function (d, f) {
                    return d + f;
                }
            }, c = b[mb(0x4de)](Date[mb(0x43d)](), Math[mb(0x9a4)](0x3e8, a));
        return new Promise(d => {
            const f = setInterval(() => {
                const mc = a0b;
                if (this[mc(0xa09)])
                    return b[mc(0x902)](clearInterval, f), d({
                        'ok': ![],
                        'err': new Error(b['cjoTp'])
                    });
                if (this['_registerError'])
                    return b[mc(0x5cf)](clearInterval, f), b[mc(0x902)](d, {
                        'ok': ![],
                        'err': this[mc(0x51a)]
                    });
                if (b['ccHjt'](this[mc(0xa44)], mc(0xeae)))
                    return b[mc(0xc36)](clearInterval, f), b['QgEHR'](d, {
                        'ok': !![],
                        'err': null
                    });
                if (Date['now']() >= c)
                    return clearInterval(f), b[mc(0xd30)](d, {
                        'ok': ![],
                        'err': new Error(b['sJIky'])
                    });
            }, 0xc8);
        });
    }
    [a0db(0xd37)](a) {
        const md = a0db, b = {
                'wwcId': md(0x6e2),
                'vSMDY': function (c, d) {
                    return c(d);
                }
            };
        this['consecutiveFailures'] += 0x1, this[md(0xa44)] = b['wwcId'], this[md(0x1c9)] = b[md(0x8a4)](String, a && a[md(0x4e2)] || a)[md(0x234)](0x0, 0x12c), this[md(0x589)] = a0aE();
    }
    [a0db(0x1d6)]() {
        const me = a0db, a = {
                'OUVEQ': function (b, c, d, f) {
                    return b(c, d, f);
                }
            };
        return a[me(0x3fe)](a0aD, this['consecutiveFailures'], this[me(0xfa5)], this[me(0x6d3)]);
    }
    [a0db(0x8dc)]() {
        const mf = a0db;
        if (this[mf(0xe9f)])
            return;
        this['_stopFlag'] = ![], this[mf(0xe9f)] = this['_loop']()[mf(0x653)](() => {
        });
    }
    [a0db(0xfaf)]() {
        const mg = a0db, a = { 'rpPhB': mg(0x7ec) };
        this['_stopFlag'] = !![];
        if (this['_hubWs']) {
            try {
                this[mg(0xc2b)][mg(0x403)](0x3e8, a[mg(0x8ad)]);
            } catch (b) {
            }
            this[mg(0xc2b)] = null;
        }
    }
    ['_send'](a) {
        const mh = a0db, b = {
                'gMXrE': function (d, f) {
                    return d === f;
                }
            }, c = this[mh(0xc2b)];
        if (c && b['gMXrE'](c[mh(0x1046)], a0cR[mh(0x48f)]))
            try {
                c[mh(0x2f9)](JSON[mh(0xc0c)](a));
            } catch (d) {
            }
    }
    async [a0db(0x7b3)]() {
        const mi = a0db, a = {
                'pyGvY': function (b, c) {
                    return b instanceof c;
                },
                'PZCXM': function (b, c) {
                    return b * c;
                }
            };
        while (!this[mi(0xa09)]) {
            try {
                await this[mi(0x9b8)]();
            } catch (c) {
                this[mi(0xd37)](c), this[mi(0x51a)] = a[mi(0x521)](c, a0aF) ? c : null;
            }
            if (this[mi(0xa09)])
                break;
            const b = this['_backoff']();
            this[mi(0x1cd)][mi(0xd74)](mi(0xdd1)[mi(0x7b6)](this[mi(0x1c9)], mi(0x561))[mi(0x7b6)](Math[mi(0x47d)](b), mi(0x374))[mi(0x7b6)](this['consecutiveFailures'], mi(0x3d0))), await this[mi(0x955)](a[mi(0xb0b)](b, 0x3e8));
        }
    }
    [a0db(0x955)](a) {
        const b = {
            'CXWpX': function (c, d) {
                return c >= d;
            },
            'VHEFY': function (c, d) {
                return c - d;
            },
            'OTdnj': function (c, d) {
                return c(d);
            },
            'VJuwz': function (c) {
                return c();
            },
            'FNoKH': function (c, d, f) {
                return c(d, f);
            }
        };
        return new Promise(c => {
            const mj = a0b, d = Date[mj(0x43d)](), f = b[mj(0xd6e)](setInterval, () => {
                    const mk = mj;
                    (this[mk(0xa09)] || b[mk(0xe05)](b[mk(0x4a0)](Date[mk(0x43d)](), d), a)) && (b[mk(0x47f)](clearInterval, f), b[mk(0x86a)](c));
                }, 0xfa);
        });
    }
    async ['_connectOnce']() {
        const ml = a0db, a = {
                'eZyKt': ml(0x272),
                'UsNKH': ml(0xfc2),
                'ydtAY': ml(0xab5),
                'zNFsd': ml(0xeae),
                'LShYO': function (d) {
                    return d();
                },
                'VqkJK': function (d, f, g) {
                    return d(f, g);
                },
                'sKcFG': 'req',
                'SJQpI': ml(0xd00),
                'aKjyr': 'ws_data',
                'lTVTh': ml(0x70f),
                'MFQEN': function (d) {
                    return d();
                },
                'WCKCD': function (d, f) {
                    return d(f);
                },
                'VekTV': function (d, f) {
                    return d(f);
                }
            }, b = a[ml(0x480)](a0az, this[ml(0x544)]);
        if (b)
            throw new Error(b);
        const c = a[ml(0x44b)](a0ax, this['hubUrl']) ? await a[ml(0x5d2)](a0aC, this['hubUrl'], this[ml(0x7cf)]) : this[ml(0x544)];
        return this[ml(0x6cc)] = c, this['relayUrl'] = ''[ml(0x7b6)](this['publicUrl'] || c, '/')['concat'](this[ml(0x33a)]), new Promise((d, f) => {
            const mn = ml, g = {
                    'hjEle': function (q) {
                        return q();
                    },
                    'AiQpd': function (q) {
                        return a['LShYO'](q);
                    },
                    'eMzlB': function (q, r) {
                        return q(r);
                    },
                    'MzySD': function (q, r) {
                        const mm = a0b;
                        return a[mm(0x44b)](q, r);
                    }
                }, h = a['WCKCD'](a0ac, c);
            let i;
            try {
                i = this[mn(0xb90)] ? this[mn(0xb90)](h) : new a0cR(h);
            } catch (q) {
                return f(q);
            }
            this[mn(0xc2b)] = i;
            const j = new Map();
            let k = ![], l = ![], m = null;
            const n = () => {
                    const mo = mn;
                    m && (clearInterval(m), m = null);
                    for (const r of j[mo(0xd80)]())
                        r[mo(0xfaf)]();
                    j[mo(0x9de)]();
                }, o = () => {
                    const mp = mn;
                    !k && (k = !![], g[mp(0xdab)](n), d());
                }, p = r => {
                    const mq = mn;
                    !k && (k = !![], g[mq(0x317)](n), g['eMzlB'](f, r));
                };
            i['on']('open', () => {
                const mr = mn, r = {
                        't': a[mr(0x92b)],
                        'v': 0x1,
                        'kname': this[mr(0x33a)],
                        'version': a0aG['AGENT_VERSION'],
                        'ports': [...this['ports']]['sort']((s, t) => s - t)
                    };
                r[mr(0x3a0)] = this[mr(0xbc4)] || c, this[mr(0x5c9)] && (r[mr(0x5c9)] = this['group']), this[mr(0xdd2)](r);
            }), i['on']('message', (r, s) => {
                const ms = mn, t = { 'WyGSs': ms(0xe25) };
                if (s)
                    return;
                let u;
                try {
                    u = JSON['parse'](r[ms(0x34b)](a['UsNKH']));
                } catch (v) {
                    return;
                }
                if (!l) {
                    if (u['t'] !== 'ack')
                        return;
                    if (!u['ok']) {
                        p(new a0aF(u[ms(0x1e8)] || a['ydtAY'], u[ms(0x4e2)] || ''));
                        return;
                    }
                    l = !![], this[ms(0xa44)] = a[ms(0x5c2)], this[ms(0x445)] = 0x0, this[ms(0x1c9)] = null, this[ms(0x4eb)] = a[ms(0xdfe)](a0aE), this[ms(0x1cd)][ms(0x1028)](ms(0x42e)[ms(0x7b6)](c, '\x20(注册名\x20')[ms(0x7b6)](this['kname'], ms(0xaf4))[ms(0x7b6)](this['relayUrl'], ')')), m = a[ms(0x5d2)](setInterval, () => {
                        const mt = ms;
                        if (this[mt(0xa09)] || i[mt(0x1046)] !== a0cR[mt(0x48f)])
                            return;
                        this['_send']({ 't': t[mt(0x738)] });
                    }, this['_pingInterval']);
                    return;
                }
                switch (u['t']) {
                case ms(0xff1):
                    break;
                case a[ms(0x6d7)]:
                    this[ms(0x65e)](u)[ms(0x653)](() => {
                    });
                    break;
                case a[ms(0xae5)]: {
                        const w = new a0cT(this, i, u['id'], u);
                        j[ms(0x759)](u['id'], w), w[ms(0x8dc)]();
                        break;
                    }
                case a[ms(0x5ef)]: {
                        const x = j[ms(0xd5d)](u['id']);
                        if (x)
                            x['fromHub'](u);
                        break;
                    }
                case a[ms(0x82f)]: {
                        const y = j[ms(0xd5d)](u['id']);
                        y && (j['delete'](u['id']), y['closeFromHub'](u));
                        break;
                    }
                default:
                    break;
                }
            }), i['on'](mn(0x403), () => {
                const mu = mn;
                this['_hubWs'] = null;
                if (l)
                    a[mu(0x29d)](o);
                else
                    p(new Error('connection\x20closed\x20during\x20register'));
            }), i['on'](mn(0x712), r => {
                const mv = mn;
                if (!l)
                    g[mv(0x8ab)](p, r);
            });
        });
    }
    async [a0db(0x65e)](a) {
        const mw = a0db, b = {
                'mJODB': function (k, l) {
                    return k(l);
                },
                'dwXFs': mw(0x9d9),
                'wtMUc': function (k, l) {
                    return k === l;
                },
                'mBbHz': 'port',
                'GyrDD': function (k, l, m) {
                    return k(l, m);
                },
                'riVkM': mw(0x8fe),
                'pZsEd': function (k, l) {
                    return k === l;
                },
                'hTvaJ': mw(0xd46)
            }, c = a['id'], d = a[mw(0x7d0)] || 'api', g = b['mJODB'](String, a[mw(0xb10)] || mw(0xbd6))[mw(0xea7)](), h = a[mw(0x257)] || '/', i = a[mw(0xb43)] || '', j = a['body_b64'] ? Buffer['from'](a['body_b64'], b['dwXFs']) : Buffer[mw(0x46b)](0x0);
        this[mw(0x626)] += 0x1;
        try {
            let k, l;
            b['wtMUc'](d, b[mw(0x387)]) ? (k = b[mw(0x38b)](parseInt, a[mw(0xfad)], 0xa) || 0x0, l = b[mw(0x2aa)](a0al, a0af)) : (k = this['port'], l = null);
            const {
                status: m,
                headers: n,
                body: o
            } = await b[mw(0x2aa)](a0av, {
                'port': k,
                'whitelist': l,
                'method': g,
                'path': h,
                'query': i,
                'headers': a['headers'],
                'body': j,
                'maxBody': this[mw(0x3e0)],
                'relayTimeout': this[mw(0x1018)],
                'requestFn': this['_request'] || undefined
            });
            this[mw(0xdd2)]({
                't': b[mw(0x96d)],
                'id': c,
                'status': m,
                'headers': n,
                'body_b64': o['toString'](b['dwXFs'])
            });
        } catch (p) {
            const q = p && p[mw(0x73b)] ? p['relayCode'] : p && b[mw(0x492)](p['code'], mw(0xd46)) ? b[mw(0x74e)] : 'loopback_unreachable';
            this[mw(0x353)](c, q, String(p && p[mw(0x4e2)] || p)[mw(0x234)](0x0, 0x12c));
        }
    }
    [a0db(0x538)](a, b, c, d, f) {
        const mx = a0db;
        return a0ar(a, b, c, d, f, this[mx(0x3e0)]);
    }
    [a0db(0x353)](a, b, c) {
        const d = { 'zxNUp': 'err' };
        this['_send']({
            't': d['zxNUp'],
            'id': a,
            'code': b,
            'message': c
        });
    }
}
class a0cT {
    constructor(a, b, c, d) {
        const my = a0db, g = {
                'EEPMw': function (i, j) {
                    return i(j);
                },
                'Ymyyk': 'sec-websocket-'
            };
        this['mgr'] = a, this[my(0xd93)] = b, this[my(0x94c)] = c, this[my(0x257)] = d[my(0x257)] || my(0x2e6), this['query'] = d[my(0xb43)] || '', this[my(0xfad)] = parseInt(d[my(0xfad)], 0xa) || 0x0;
        const h = {};
        for (const [i, j] of Object[my(0xa30)](g[my(0xae0)](a0ad, d[my(0x3b2)]))) {
            if (!i['toLowerCase']()[my(0xe8a)](g[my(0x88f)]))
                h[i] = j;
        }
        this[my(0x3b2)] = h, this['localWs'] = null, this[my(0xdd4)] = ![], this[my(0x3f0)] = [];
    }
    [a0db(0x8dc)]() {
        const mz = a0db, a = {
                'LPlIc': mz(0x1c6),
                'pcBSB': mz(0x2a7),
                'xBLoX': 'bin',
                'MsXQx': mz(0xafd),
                'uDIzv': mz(0x9d9),
                'vlzms': function (g, h) {
                    return g(h);
                },
                'Vughq': 'ws_close',
                'OeGNP': function (g, h) {
                    return g || h;
                },
                'iOTNt': mz(0x289),
                'cfOHk': function (g, h) {
                    return g(h);
                },
                'qviUZ': function (g, h) {
                    return g + h;
                },
                'EymFi': mz(0x403)
            };
        if (this[mz(0xfad)] && !a[mz(0x77e)](a0al, a0af)[mz(0x499)](this[mz(0xfad)])) {
            this[mz(0xdd4)] = !![], this['mgr'][mz(0xdd2)]({
                't': mz(0x1c6),
                'id': this[mz(0x94c)],
                'ok': ![],
                'message': mz(0x528)[mz(0x7b6)](this['port'], '\x20未在\x20HUB\x20反代白名单')
            });
            return;
        }
        const b = this[mz(0xfad)] || this[mz(0x7cc)][mz(0xfad)], c = mz(0xb54)[mz(0x7b6)](b)[mz(0x7b6)](this[mz(0x257)])['concat'](this[mz(0xb43)] ? a[mz(0x30e)]('?', this['query']) : '');
        let d;
        try {
            d = this['mgr'][mz(0xb90)] ? this[mz(0x7cc)][mz(0xb90)](c) : new a0cR(c, { 'headers': this[mz(0x3b2)] });
        } catch (g) {
            this[mz(0xdd4)] = !![], this[mz(0x7cc)][mz(0xdd2)]({
                't': a[mz(0x7d9)],
                'id': this[mz(0x94c)],
                'ok': ![],
                'message': a['vlzms'](String, g[mz(0x4e2)] || g)[mz(0x234)](0x0, 0xc8)
            });
            return;
        }
        this['localWs'] = d;
        let f = ![];
        d['on']('open', () => {
            const mA = mz;
            f = !![], this['mgr'][mA(0xdd2)]({
                't': a[mA(0x7d9)],
                'id': this[mA(0x94c)],
                'ok': !![]
            }), this[mA(0xcc5)]();
        }), d['on'](mz(0x4e2), (h, i) => {
            const mB = mz;
            this[mB(0x7cc)][mB(0xdd2)]({
                't': a[mB(0x258)],
                'id': this['sid'],
                'bt': i ? a[mB(0x501)] : a[mB(0x2d1)],
                'data_b64': Buffer['from'](h)[mB(0x34b)](a[mB(0x92f)])
            });
        }), d['on']('error', h => {
            const mC = mz;
            !f && !this[mC(0xdd4)] && (this[mC(0xdd4)] = !![], this[mC(0x7cc)]['_send']({
                't': mC(0x1c6),
                'id': this[mC(0x94c)],
                'ok': ![],
                'message': a[mC(0x2a9)](String, h[mC(0x4e2)] || h)[mC(0x234)](0x0, 0xc8)
            }));
        }), d['on'](a[mz(0x1ec)], (h, i) => {
            const mD = mz;
            if (this[mD(0xdd4)])
                return;
            this[mD(0xdd4)] = !![], this[mD(0x7cc)][mD(0xdd2)]({
                't': a['Vughq'],
                'id': this[mD(0x94c)],
                'ws_code': a[mD(0x2fa)](h, 0x3e8),
                'reason': i ? i[mD(0x34b)]() : a[mD(0x1049)]
            });
        });
    }
    ['fromHub'](a) {
        const mE = a0db, b = {
                'reDRb': function (c, d) {
                    return c !== d;
                },
                'SkCEw': function (c, d) {
                    return c === d;
                }
            };
        if (this[mE(0xdd4)])
            return;
        if (!this['localWs'] || b[mE(0x15e)](this[mE(0xbfb)]['readyState'], a0cR[mE(0x48f)])) {
            this[mE(0xbfb)] && b[mE(0x876)](this[mE(0xbfb)][mE(0x1046)], a0cR['CONNECTING']) && this[mE(0x3f0)][mE(0x66f)](a);
            return;
        }
        this['_flushPendingFromHub'](), this[mE(0x532)](a);
    }
    [a0db(0xcc5)]() {
        const mF = a0db, a = {
                'EfPVP': function (b, c) {
                    return b === c;
                }
            };
        while (this['_pendingFromHub'][mF(0xc93)] && this['localWs'] && a['EfPVP'](this[mF(0xbfb)]['readyState'], a0cR[mF(0x48f)])) {
            this[mF(0x532)](this[mF(0x3f0)]['shift']());
        }
    }
    [a0db(0x532)](a) {
        const mG = a0db, b = {
                'vxElF': function (d, g) {
                    return d === g;
                },
                'OrLuU': mG(0xfc2)
            }, c = Buffer[mG(0xc0a)](a['data_b64'] || '', mG(0x9d9));
        if (b['vxElF'](a['bt'], mG(0xc87)))
            this[mG(0xbfb)][mG(0x2f9)](c, { 'binary': !![] });
        else
            this['localWs'][mG(0x2f9)](c[mG(0x34b)](b[mG(0xcc6)]), { 'binary': ![] });
    }
    [a0db(0x46c)](a) {
        const mH = a0db, b = {
                'EVyFs': function (c, d) {
                    return c === d;
                },
                'lDKOv': function (c, d) {
                    return c(d);
                }
            };
        this['stopped'] = !![];
        if (this[mH(0xbfb)] && b[mH(0x94e)](this[mH(0xbfb)][mH(0x1046)], a0cR['OPEN']))
            try {
                this[mH(0xbfb)][mH(0x403)](0x3e8, Buffer[mH(0xc0a)](b[mH(0xa93)](String, a['reason'] || '')));
            } catch (c) {
            }
    }
    [a0db(0xfaf)]() {
        const mI = a0db;
        this[mI(0xdd4)] = !![];
        if (this['localWs'] && this[mI(0xbfb)][mI(0x1046)] !== a0cR[mI(0x5d4)])
            try {
                this[mI(0xbfb)][mI(0x403)](0x3e9);
            } catch (a) {
            }
    }
}
class a0cU {
    constructor(a) {
        const mJ = a0db;
        this[mJ(0x358)] = new Map(), this[mJ(0x1cd)] = a || a0R, this[mJ(0x8d8)] = null;
    }
    async ['register'](a, b, c, d = a0db(0xb04), f = 0x3a98, g = '') {
        const mK = a0db, h = {
                'QQoRe': function (p, q) {
                    return p(q);
                },
                'pyfwx': function (p, q) {
                    return p || q;
                },
                'WLbOk': 'failed',
                'kkPEd': mK(0x5da),
                'zNUso': mK(0x824),
                'sjqTQ': function (p, q) {
                    return p instanceof q;
                },
                'ODZbh': 'reconnecting',
                'CTtrX': mK(0xab8),
                'sNSsO': mK(0xba4)
            }, i = a0a7(b), j = h[mK(0x8ec)](a0ay, a);
        if (i)
            return {
                'snapshot': {
                    'kname': h[mK(0x37d)](b, '')[mK(0xc69)]()[mK(0xcdb)](),
                    'hub': j,
                    'source': d,
                    'tunnel_status': h[mK(0xccb)],
                    'ports': [...c || []][mK(0xc70)]((p, q) => p - q)
                },
                'code': h[mK(0x598)],
                'message': i
            };
        const k = b[mK(0xc69)]()[mK(0xcdb)]();
        if (this[mK(0x358)][mK(0x7a1)](k))
            return {
                'snapshot': this['items'][mK(0xd5d)](k)[mK(0xee9)](),
                'code': mK(0x923),
                'message': h[mK(0x540)]
            };
        const l = this[mK(0x8d8)] ? this[mK(0x8d8)](j, b, a0aG['PORT'], c, this[mK(0x1cd)], d, h[mK(0x37d)](g, '')[mK(0xc69)]()[mK(0xcdb)]()) : new a0cS(j, b, a0aG[mK(0x6b7)], c, this[mK(0x1cd)], d, (g || '')[mK(0xc69)]()[mK(0xcdb)]());
        l[mK(0x8dc)]();
        const {
            ok: m,
            err: n
        } = await l[mK(0xe40)](f);
        if (m)
            return this['items'][mK(0x759)](k, l), {
                'snapshot': l[mK(0xee9)](),
                'code': null,
                'message': null
            };
        if (h['sjqTQ'](n, a0aF)) {
            l[mK(0xfaf)]();
            const p = l[mK(0xee9)]();
            return p['tunnel_status'] = h[mK(0xccb)], {
                'snapshot': p,
                'code': n[mK(0x1e8)],
                'message': n[mK(0x4e2)]
            };
        }
        const o = l['snapshot']();
        return o[mK(0xe88)] = h[mK(0x78f)], this[mK(0x358)][mK(0x759)](k, l), {
            'snapshot': o,
            'code': h[mK(0x620)],
            'message': h[mK(0x8ec)](String, n && n['message'] || h[mK(0x2a6)])
        };
    }
    [a0db(0xcb4)](a) {
        const mL = a0db, b = {
                'svZbQ': function (g, h) {
                    return g || h;
                }
            }, c = b[mL(0x7b7)](a, '')[mL(0xc69)]()[mL(0xcdb)](), d = this[mL(0x358)][mL(0xd5d)](c);
        if (!d)
            return null;
        const f = d[mL(0xee9)]();
        return this['items'][mL(0x8c3)](c), d[mL(0xfaf)](), f;
    }
    [a0db(0xd5d)](a) {
        const mM = a0db, b = {
                'uxySq': function (c, d) {
                    return c || d;
                }
            };
        return this[mM(0x358)][mM(0xd5d)](b[mM(0xdf1)](a, '')['trim']()[mM(0xcdb)]()) || null;
    }
    [a0db(0x27c)]() {
        const mN = a0db;
        return [...this['items'][mN(0xd80)]()][mN(0x281)](a => a[mN(0xee9)]());
    }
    [a0db(0x5af)]() {
        const mO = a0db;
        for (const a of this[mO(0x358)][mO(0xd80)]())
            a[mO(0xfaf)]();
        this['items'][mO(0x9de)]();
    }
}
class a0cV {
    static ['_baseinfoHooked'] = ![];
    static ['_domain'] = null;
    static [a0db(0x8a0)] = /^[A-Za-z0-9+_\-*$=@,;[/\]]+$/;
    static [a0db(0x1f3)] = ![];
    static [a0db(0x978)]() {
        const mP = a0db, a = {
                'TiNEx': function (g, h) {
                    return g < h;
                },
                'gAEvk': mP(0x144),
                'SdAPd': mP(0x964),
                'dldYo': function (g, h) {
                    return g === h;
                },
                'xfqZq': function (g, h) {
                    return g + h;
                },
                'XGAGw': function (g, h) {
                    return g || h;
                },
                'jECSq': mP(0x780),
                'mZqGr': mP(0xf7c),
                'eNZIu': mP(0x66a)
            }, b = a0aG[mP(0x964)] || '', c = a0aG['KNAME_KEY'] || a0aG[mP(0x964)] || '', d = [];
        if (a[mP(0xce7)](b['length'], 0x3))
            d[mP(0x66f)](mP(0x409)[mP(0x7b6)](b[mP(0xc93)], mP(0x901)));
        if (!this[mP(0x8a0)][mP(0xc82)](b))
            d[mP(0x66f)]('KNAME\x20含非法字符\x20(限字母数字及\x20+_-[]*$=@,;/)');
        if (a['TiNEx'](c[mP(0xc93)], 0x8))
            d[mP(0x66f)](mP(0x8c9)['concat'](c['length'], mP(0x6fa))[mP(0x7b6)](a0aG[mP(0x144)] ? a['gAEvk'] : a[mP(0x502)], ')'));
        const f = a[mP(0x39d)](d[mP(0xc93)], 0x0);
        return !f && !this[mP(0x1f3)] && (this[mP(0x1f3)] = !![], a0R[mP(0x1028)](a[mP(0x4f5)](mP(0x73c)['concat'](d['join'](';\x20'), '\x20'), mP(0x66e)[mP(0x7b6)](a['XGAGw'](b, a['jECSq']), mP(0xb05))[mP(0x7b6)](a0aG[mP(0x144)] ? mP(0xe34)['concat'](a0aG['KNAME_KEY']['length'], ')') : a[mP(0xa8b)], ')'))), a0R['info'](a[mP(0x207)])), f;
    }
    static [a0db(0x2b6)]() {
        const mQ = a0db, a = {
                'pMZlj': function (b, c) {
                    return b === c;
                },
                'roBLH': 'true'
            };
        return a0aG[mQ(0x87f)] || a[mQ(0xb25)](String(process.env.SHZAL_DEBUG || '')[mQ(0xcdb)](), a[mQ(0xfb6)]);
    }
    static [a0db(0x266)](a, b = null, c = null) {
        const mR = a0db, d = {
                'MoyFy': function (i, j) {
                    return i + j;
                },
                'cPLAK': mR(0x6c0),
                'CXYdh': mR(0x215),
                'pFkge': function (i, j) {
                    return i === j;
                },
                'oLoNb': '\x20(失败)',
                'JJgDt': function (i, j) {
                    return i(j);
                },
                'nHSLp': mR(0x25e),
                'puNBF': function (i, j) {
                    return i(j);
                },
                'ADDdc': function (i, j) {
                    return i + j;
                },
                'BpuTk': mR(0x6b2),
                'kDrIx': function (i, j, k, l, m) {
                    return i(j, k, l, m);
                },
                'wwPxm': function (i, j) {
                    return i(j);
                },
                'SRVfO': mR(0x2bc),
                'CKiCB': function (i, j) {
                    return i(j);
                },
                'lxGjN': function (i, j) {
                    return i + j;
                },
                'IWCPE': mR(0x852),
                'oHYKI': function (i, j) {
                    return i(j);
                },
                'rojbo': function (i, j) {
                    return i(j);
                },
                'YLbLC': function (i, j) {
                    return i + j;
                },
                'MbGmQ': function (i, j) {
                    return i + j;
                },
                'guyfx': '\x20请求异常:\x20',
                'dyRMT': function (i, j) {
                    return i + j;
                },
                'dqZYG': mR(0x7c1),
                'cfDvH': mR(0x712),
                'rbAjM': function (i, j) {
                    return i !== j;
                },
                'Vhbgf': mR(0x87b),
                'ggofl': function (i, j) {
                    return i(j);
                },
                'aqOuV': function (i, j) {
                    return i + j;
                },
                'BCdIq': function (i, j) {
                    return i + j;
                },
                'WKVgM': function (i, j) {
                    return i + j;
                },
                'YJaGQ': mR(0xbde),
                'PSSBz': mR(0x89c),
                'HBwUP': function (i, j) {
                    return i > j;
                },
                'irhtt': function (i, j, k, l, m) {
                    return i(j, k, l, m);
                },
                'GIsrM': 'https://shz.al/',
                'lszSc': mR(0xf3c),
                'WSHko': function (i, j) {
                    return i(j);
                },
                'bMLUl': '上报异常:\x20',
                'PoBlR': function (i, j) {
                    return i === j;
                }
            }, f = this[mR(0x2b6)](), g = i => {
                const mS = mR;
                if (f)
                    a0R[mS(0x7a5)](d['MoyFy'](d['cPLAK'], i));
            }, h = d[mR(0xd6c)](b, null);
        return new Promise(i => {
            const mV = mR, j = {
                    'lSSGj': 'end',
                    'eYQdl': function (q, r) {
                        const mT = a0b;
                        return d[mT(0x8a3)](q, r);
                    },
                    'UlUUi': function (q, r) {
                        return d['YLbLC'](q, r);
                    },
                    'iCIrv': function (q, r) {
                        const mU = a0b;
                        return d[mU(0x447)](q, r);
                    },
                    'uYLeh': d[mV(0x941)],
                    'jvsse': function (q, r) {
                        const mW = mV;
                        return d[mW(0x78c)](q, r);
                    },
                    'LrpYk': d['dqZYG'],
                    'qqPRO': d['cfDvH']
                }, k = b !== null ? b : a0aG[mV(0x964)], l = d[mV(0x2bd)](c, null) ? c : a0aG[mV(0x144)] || a0aG[mV(0x964)], m = mV(0xb11) + a0k['randomBytes'](0xc)[mV(0x34b)](d[mV(0xd1d)]), n = [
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
                    const mX = mV, r = q[mX(0x281)](([s, t]) => Buffer[mX(0xc0a)]('--'['concat'](m, mX(0x5aa))['concat'](s, mX(0xf27))[mX(0x7b6)](t, '\x0d\x0a')));
                    return r[mX(0x66f)](Buffer[mX(0xc0a)]('--'[mX(0x7b6)](m, mX(0x5d3)))), Buffer[mX(0x7b6)](r);
                }, p = (q, r, s, t) => {
                    const mY = mV, v = new URL(q), w = a0h[mY(0x4f3)]({
                            'hostname': v[mY(0xedf)],
                            'port': v['port'] || 0x1bb,
                            'path': j[mY(0x98c)](v[mY(0x9b3)], v[mY(0xe60)]),
                            'method': s,
                            'headers': {
                                'Content-Type': mY(0xeaa)[mY(0x7b6)](m),
                                'Content-Length': r ? r[mY(0xc93)] : 0x0,
                                'User-Agent': j[mY(0x786)]
                            }
                        }, x => {
                            const mZ = mY;
                            x[mZ(0x4a4)](), x['on'](j[mZ(0x2ca)], () => t(x[mZ(0x18c)]));
                        });
                    w['on'](j['qqPRO'], x => {
                        const n0 = mY;
                        j[n0(0x15a)](g, j[n0(0x14f)](j[n0(0xa58)](s, '\x20'), q) + j[n0(0x14d)] + x[n0(0x4e2)]), t(0x0);
                    }), w[mY(0xd88)](0x7530, () => w['destroy'](new Error(mY(0x607))));
                    if (r)
                        w[mY(0xbf1)](r);
                    w[mY(0x816)]();
                };
            d[mV(0x4ad)](g, d[mV(0x56b)](d['BCdIq'](d['MbGmQ'](d['WKVgM'](d[mV(0xb5e)], k), d[mV(0x600)]), d[mV(0x3c7)](l[mV(0xc93)], 0x0)), ')'));
            try {
                d[mV(0x1021)](p, d[mV(0x84c)], d[mV(0xcac)](o, n), d['lszSc'], q => {
                    const n2 = mV, r = {
                            'OXgoY': function (s, t) {
                                const n1 = a0b;
                                return d[n1(0x7e0)](s, t);
                            },
                            'rdkaZ': d[n2(0x69e)],
                            'xlqCy': function (s, t) {
                                const n3 = n2;
                                return d[n3(0xe2d)](s, t);
                            },
                            'AsCrd': d[n2(0x877)],
                            'rKpWd': function (s, t) {
                                const n4 = n2;
                                return d[n4(0xcac)](s, t);
                            }
                        };
                    d[n2(0xcac)](g, d[n2(0x7e0)](d[n2(0x6de)], q));
                    if (d[n2(0xe2d)](q, 0x199)) {
                        d['puNBF'](g, d['ADDdc'](d[n2(0x246)], k) + ':*');
                        const s = n[n2(0x407)](([t]) => t !== 'n');
                        d['kDrIx'](p, 'https://shz.al/~'[n2(0x7b6)](k, ':')[n2(0x7b6)](l), d[n2(0xe28)](o, s), n2(0xe7f), t => {
                            const n5 = n2;
                            g(r[n5(0xede)](r['rdkaZ'], t) + (r[n5(0x7d2)](t, 0xc8) ? n5(0x90b) : r[n5(0xe70)])), r[n5(0x96a)](i, t === 0xc8);
                        });
                    } else
                        d['pFkge'](q, 0xc8) ? (g(d[n2(0x5ed)]), d[n2(0xcac)](i, !![])) : (d['CKiCB'](g, d[n2(0x54d)](d[n2(0x7e0)](d[n2(0x36f)], q), ')')), d[n2(0xfa1)](i, ![]));
                });
            } catch (q) {
                d[mV(0xbc8)](g, d[mV(0x634)] + q['message']), d[mV(0xcac)](i, ![]);
            }
        })[mR(0xeb3)](i => {
            if (i && h)
                this['_domain'] = a;
            return i;
        })['catch'](() => ![]);
    }
    static async [a0db(0xb8b)](a, b = null, c = null) {
        const n6 = a0db, d = {
                'yLdvT': function (f, g) {
                    return f <= g;
                },
                'bGKNN': function (f, g) {
                    return f < g;
                }
            };
        for (let f = 0x1; d['yLdvT'](f, 0x3); f++) {
            if (await this[n6(0x266)](a, b, c))
                return;
            d['bGKNN'](f, 0x3) && await new Promise(g => setTimeout(g, 0x3e8 * 0x2 ** f));
        }
    }
    static [a0db(0x549)](a, b) {
        const n7 = a0db, c = {
                'RNOXv': function (g, h) {
                    return g + h;
                },
                'CFCbm': n7(0x816),
                'xUocs': function (g, h) {
                    return g + h;
                },
                'OamMI': 'DELETE\x20请求异常:\x20',
                'QYmyq': function (g, h) {
                    return g(h);
                },
                'ExSwz': n7(0x36a)
            }, d = this['reportShzalDebug'](), f = g => {
                const n8 = n7;
                if (d)
                    a0R[n8(0x7a5)](c['RNOXv'](n8(0x6c0), g));
            };
        return new Promise(g => {
            const n9 = n7, h = new URL(n9(0x9e5)['concat'](a, ':')[n9(0x7b6)](b)), i = a0h[n9(0x4f3)]({
                    'hostname': h[n9(0xedf)],
                    'port': h[n9(0xfad)] || 0x1bb,
                    'path': c['RNOXv'](h['pathname'], h[n9(0xe60)]),
                    'method': c[n9(0x433)],
                    'headers': { 'User-Agent': 'curl/8.5.0' }
                }, j => {
                    const na = n9;
                    j[na(0x4a4)](), j['on'](c[na(0xf62)], () => g(j['statusCode'] === 0xc8));
                });
            i['on'](n9(0x712), j => {
                const nb = n9;
                f(c['xUocs'](c[nb(0xd20)], j[nb(0x4e2)])), c['QYmyq'](g, ![]);
            }), i[n9(0xd88)](0x7530, () => i[n9(0xa60)](new Error(n9(0x607)))), i['end']();
        });
    }
    static [a0db(0x8b6)]() {
        const nc = a0db, a = [
                process.env.USERPROFILE,
                process.env.HOME
            ];
        for (const b of a) {
            if (b && a0l[nc(0x3b4)](b) && a0l[nc(0x1ea)](b)['isDirectory']())
                return b;
        }
        try {
            return a0p[nc(0xeb5)]();
        } catch (c) {
            return process[nc(0x7e6)]();
        }
    }
    static [a0db(0xe03)]() {
        const nd = a0db, a = {
                'oUQTU': nd(0x9cb),
                'NXBBL': '$HOME'
            };
        let b = (a0aG[nd(0x928)] || '')[nd(0xc69)]();
        if (!b)
            return a0o[nd(0x536)](this[nd(0x8b6)](), a[nd(0x42d)]);
        if (b[nd(0xe8a)](a['NXBBL']))
            b = b[nd(0xc93)] > 0x5 ? a0o[nd(0x536)](this[nd(0x8b6)](), b['slice'](0x5)[nd(0xd62)](/^[/\\]+/, '')) : this['homeDir']();
        else
            b[nd(0xe8a)]('~') && (b = a0o[nd(0x568)](b['replace'](/^~(?=[/\\]|$)/, this[nd(0x8b6)]())));
        return b;
    }
    static [a0db(0xa53)](a) {
        const ne = a0db;
        this[ne(0xa20)] = a;
        const b = this['resolveDomainFilePath']();
        try {
            a0l[ne(0x169)](a0o['dirname'](a0o['resolve'](b)), { 'recursive': !![] }), a0l[ne(0x2f5)](b, a), a0R[ne(0x1028)](ne(0xdb5)[ne(0x7b6)](b));
        } catch (c) {
            a0R['warn'](ne(0x8cc)['concat'](b, ne(0xf35))['concat'](c[ne(0x4e2)]));
        }
    }
    static [a0db(0xde3)]() {
        const nf = a0db, a = this[nf(0xe03)]();
        try {
            a0l[nf(0x3b4)](a) && a0l['statSync'](a)[nf(0x26f)]() && (a0l[nf(0xb49)](a), a0R[nf(0x1028)]('[KMODE]\x20🗑️\x20域名文件已删除:\x20'[nf(0x7b6)](a)));
        } catch (b) {
            a0R[nf(0x936)](nf(0x22d)[nf(0x7b6)](a, '):\x20')[nf(0x7b6)](b[nf(0x4e2)]));
        }
    }
    static ['onBaseinfoSuccess']() {
        const ng = a0db;
        !this['_baseinfoHooked'] && (this['_baseinfoHooked'] = !![], this[ng(0xde3)]());
    }
    static ['startStdinListener']() {
        const nh = a0db, a = {
                'XkiAU': nh(0xe08),
                'kujpO': nh(0x2b7),
                'Pqosq': nh(0x975),
                'uxZTa': 'close'
            };
        try {
            const b = a0q['createInterface']({
                'input': process[nh(0x795)],
                'terminal': ![]
            });
            b['on'](a[nh(0x402)], c => {
                const ni = nh;
                c['trim']() === a[ni(0x195)] && console[ni(0x1cd)](this[ni(0xa20)] || a[ni(0x3a2)]);
            }), b['on'](a[nh(0x462)], () => {
            }), b['on'](nh(0x712), () => {
            });
        } catch (c) {
        }
    }
    static ['activate'](a) {
        const nj = a0db, b = {
                'MifMU': function (c, d) {
                    return c === d;
                },
                'IFWVq': function (c, d) {
                    return c === d;
                },
                'GNKmE': function (c, d) {
                    return c + d;
                },
                'LxAiG': function (c, d) {
                    return c + d;
                },
                'xfewB': nj(0xcbc)
            };
        if (b[nj(0xcf6)](a0aG['KMODE'], '2') && this['knameValid']()) {
            const c = b['IFWVq'](a0aG[nj(0x4fd)], !![]);
            a0R[nj(0x1028)](b['GNKmE'](b[nj(0x6c4)](nj(0x21a), c ? 'q' : '') + nj(0xdac), c ? '\x20(QUIC\x20传输)' : '')), a[nj(0xeb6)] = (d, f) => {
                const nk = nj;
                this[nk(0xb8b)](f);
            }, a[nj(0x8e8)](a0aG[nj(0x6b7)], ![], c, { 'source': b['xfewB'] })[nj(0xeb3)](d => this['reportShzal'](d['tunnelDomain']))[nj(0x653)](() => {
            });
            return;
        }
        a0R[nj(0x1028)]('[KMODE]\x20🚀\x20KMODE=1:\x20启动时自动创建临时隧道'), a[nj(0xeb6)] = (d, f) => {
            const nl = nj;
            this[nl(0xa53)](f);
        }, a[nj(0x8e8)](a0aG[nj(0x6b7)], ![], ![], { 'source': nj(0xcbc) })[nj(0xeb3)](d => {
            const nm = nj;
            this[nm(0xa53)](d[nm(0xaf1)]);
        })[nj(0x653)](d => {
            const nn = nj;
            a0R[nn(0x936)](nn(0xdf0)[nn(0x7b6)](d['message']));
        }), this['startStdinListener']();
    }
}
const a0cW = '123';
function a0cX(a) {
    const no = a0db;
    return ''[no(0x7b6)](a0aG[no(0x964)] || '', '-')[no(0x7b6)](a);
}
function a0cY(a) {
    const np = a0db;
    return ''[np(0x7b6)](a)[np(0x7b6)](a0cW);
}
function a0cZ(a, b = null, c = null) {
    const nq = a0db, d = {
            'LowJD': function (h, i) {
                return h === i;
            },
            'lnuxi': function (h, i) {
                return h === i;
            },
            'lbmKS': function (h, i) {
                return h < i;
            },
            'yXhTy': nq(0x866),
            'tjvnI': function (h, i) {
                return h(i);
            },
            'gNihN': function (h, i) {
                return h === i;
            },
            'Kdufb': function (h, i) {
                return h(i);
            },
            'jwIxE': function (h, i) {
                return h(i);
            }
        };
    let f;
    if (d[nq(0xe17)](b, null) || d['lnuxi'](b, undefined)) {
        const h = a0aG[nq(0x964)] || '';
        if (d[nq(0xceb)](h[nq(0xc93)], 0x3))
            return nq(0x31a)[nq(0x7b6)](h[nq(0xc93)], nq(0xc34));
        if (!a0cV[nq(0x8a0)][nq(0xc82)](h))
            return d['yXhTy'];
        f = ''[nq(0x7b6)](h, '-')[nq(0x7b6)](a);
    } else
        f = d['tjvnI'](String, b);
    const g = d[nq(0xc4c)](c, null) || d[nq(0xe1d)](c, undefined) ? d[nq(0x29a)](a0cY, f) : d[nq(0x9ee)](String, c);
    if (f['length'] < 0x3)
        return nq(0xa72)[nq(0x7b6)](f[nq(0xc93)], nq(0x901));
    if (!a0cV[nq(0x8a0)][nq(0xc82)](f))
        return nq(0x1005);
    if (g[nq(0xc93)] < 0x8)
        return '管理密钥过短\x20('['concat'](g[nq(0xc93)], '<8,\x20shz.al\x20平台密码约束)');
    return null;
}
let a0d0 = null, a0d1 = null;
const a0d2 = new Promise((a, b) => {
    const nr = a0db, c = {
            'vddtW': nr(0xe31),
            'bdgzw': '[WARN]\x20Noise\x20WASM\x20module\x20failed\x20to\x20load:',
            'kVpmc': function (d) {
                return d();
            }
        };
    try {
        a0y(function (d) {
            const ns = nr;
            if (!d) {
                a0d1 = new Error(c[ns(0x259)]), a0R[ns(0x936)](c[ns(0x440)], a0d1[ns(0x4e2)]), c[ns(0x51b)](a);
                return;
            }
            a0d0 = d, a0R[ns(0x7a5)](ns(0x4e3)), a();
        });
    } catch (d) {
        a0d1 = d, a0R[nr(0x936)](nr(0xe7d), d[nr(0x4e2)]), a();
    }
});
process['on'](a0db(0xa76), (a, b) => {
    const nt = a0db, c = { 'Umhdx': nt(0xb64) };
    a0R['error'](c['Umhdx'], a);
}), process['on'](a0db(0xc64), a => {
    const nu = a0db;
    a0R['error'](nu(0xa9e), a), process[nu(0x53c)](0x1);
});
class a0d3 {
    constructor(a, b, c) {
        const nv = a0db;
        this['isInitiator'] = a, this[nv(0x1048)] = b, this[nv(0xaf7)] = c, this[nv(0x578)] = ![], this['hs'] = null, this[nv(0xbb7)] = null, this['recvCipher'] = null;
    }
    async [a0db(0x472)]() {
        const nw = a0db, a = { 'fLkkS': nw(0xd0f) };
        await a0d2;
        if (!a0d0)
            throw a0d1 || new Error(nw(0xbe2));
        const b = a0d0, c = this[nw(0x940)] ? b[nw(0xa56)]['NOISE_ROLE_INITIATOR'] : b[nw(0xa56)]['NOISE_ROLE_RESPONDER'];
        this['hs'] = b[nw(0x5de)](a[nw(0xb4a)], c);
        const d = Buffer['from'](nw(0xc54)), f = this[nw(0x1048)] ? Buffer[nw(0xc0a)](this['localPrivB64'], nw(0x9d9)) : null, g = this[nw(0xaf7)] ? Buffer[nw(0xc0a)](this['expectedRemotePubB64'], 'base64') : null;
        this['hs'][nw(0x3f9)](d, f, g, null);
    }
    [a0db(0x36b)](a) {
        const nx = a0db, b = {
                'izuoW': function (d, f) {
                    return d > f;
                },
                'wolOz': function (d, f) {
                    return d === f;
                }
            };
        if (this[nx(0x578)])
            return Buffer['alloc'](0x0);
        const c = a0d0;
        a && b[nx(0x9e0)](a[nx(0xc93)], 0x0) && b[nx(0xc92)](this['hs'][nx(0x9e3)](), c[nx(0xa56)][nx(0xb2b)]) && this['hs'][nx(0x9ea)](a);
        if (b[nx(0xc92)](this['hs'][nx(0x9e3)](), c['constants'][nx(0x9c1)]))
            return this[nx(0x62b)](), Buffer['alloc'](0x0);
        if (b['wolOz'](this['hs']['GetAction'](), c['constants'][nx(0xf0b)])) {
            const d = this['hs']['WriteMessage'](new Uint8Array(0x0));
            return b[nx(0xc92)](this['hs']['GetAction'](), c[nx(0xa56)][nx(0x9c1)]) && this['_splitAndFinish'](), Buffer[nx(0xc0a)](d);
        }
        return Buffer[nx(0x46b)](0x0);
    }
    ['_splitAndFinish']() {
        const ny = a0db, a = {
                'egBTU': ny(0x9d9),
                'RsYPA': function (g, h) {
                    return g === h;
                },
                'tOCZL': ny(0xe10)
            };
        let b = null;
        try {
            b = this['hs'][ny(0x450)]();
        } catch (g) {
            b = null;
        }
        const c = this[ny(0xaf7)] ? Buffer['from'](this[ny(0xaf7)], a[ny(0x390)]) : null, d = b && c && a['RsYPA'](b[ny(0xc93)], c['length']) && a0k[ny(0x7fb)](Buffer[ny(0xc0a)](b), c);
        if (!d)
            throw new Error(a[ny(0x304)]);
        const f = this['hs']['Split']();
        this[ny(0xbb7)] = f[0x0], this[ny(0xc9e)] = f[0x1], this['handshakeFinished'] = !![];
        try {
            if (this['hs'])
                this['hs']['free']();
        } catch (h) {
        }
        this['hs'] = null;
    }
    [a0db(0xc39)](a) {
        const nz = a0db, b = { 'GFFpA': '握手未完成，无法加密数据' };
        if (!this[nz(0x578)])
            throw new Error(b[nz(0x278)]);
        const c = new Uint8Array(0x0), d = new Uint8Array(a);
        return Buffer[nz(0xc0a)](this[nz(0xbb7)][nz(0x181)](c, d));
    }
    [a0db(0x154)](a) {
        const nA = a0db, b = { 'vwkgy': nA(0x5f8) };
        if (!this[nA(0x578)])
            throw new Error(b[nA(0x6c6)]);
        const c = new Uint8Array(0x0), d = new Uint8Array(a);
        return Buffer[nA(0xc0a)](this[nA(0xc9e)][nA(0x4f4)](c, d));
    }
    [a0db(0x50b)]() {
        const nB = a0db, a = { 'KiYFx': nB(0x14a) }, b = a[nB(0xc3b)][nB(0xe84)]('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this['hs'] = null;
                continue;
            case '1':
                this[nB(0xbb7)] = null;
                continue;
            case '2':
                try {
                    if (this[nB(0xc9e)])
                        this[nB(0xc9e)][nB(0x50b)]();
                } catch (d) {
                }
                continue;
            case '3':
                try {
                    if (this[nB(0xbb7)])
                        this[nB(0xbb7)][nB(0x50b)]();
                } catch (f) {
                }
                continue;
            case '4':
                this[nB(0xc9e)] = null;
                continue;
            case '5':
                try {
                    if (this['hs'])
                        this['hs'][nB(0x50b)]();
                } catch (g) {
                }
                continue;
            }
            break;
        }
    }
}
class a0d4 {
    constructor(a, b, c, d) {
        const nC = a0db, f = { 'Lszli': nC(0x28e) }, g = f[nC(0x340)][nC(0xe84)]('|');
        let h = 0x0;
        while (!![]) {
            switch (g[h++]) {
            case '0':
                this[nC(0x276)] = null;
                continue;
            case '1':
                this[nC(0xdcf)] = a;
                continue;
            case '2':
                this[nC(0xf5d)] = d || [];
                continue;
            case '3':
                this['proc'] = null;
                continue;
            case '4':
                this[nC(0x7e6)] = c;
                continue;
            case '5':
                this[nC(0xd84)] = null;
                continue;
            case '6':
                this[nC(0x90e)] = 0x0;
                continue;
            case '7':
                this[nC(0xd3a)] = b;
                continue;
            }
            break;
        }
    }
    [a0db(0xb3d)]() {
        const nD = a0db, a = {
                'GfzQv': function (c, d) {
                    return c || d;
                },
                'oAhhk': nD(0xe95),
                'zttJV': nD(0x9ba)
            };
        this[nD(0x967)] = a0s(this[nD(0xdcf)], this['args'], {
            'env': this[nD(0xd3a)],
            'cwd': this['cwd'],
            'windowsHide': !![],
            'stdio': [
                a[nD(0x37a)],
                a[nD(0x37a)],
                a[nD(0x37a)]
            ]
        }), this['pid'] = this[nD(0x967)]['pid'] || 0x0;
        const b = this;
        this[nD(0x967)][nD(0xa5e)]['on'](a[nD(0xd8c)], c => b[nD(0x53b)](c)), this[nD(0x967)]['stderr']['on'](a['zttJV'], c => b[nD(0x53b)](c)), this['proc']['on'](nD(0x53c), (c, d) => {
            const nE = nD;
            if (b[nE(0x276)])
                b[nE(0x276)]({
                    'exitCode': c,
                    'signal': a[nE(0xf91)](d, null)
                });
        });
    }
    [a0db(0x53b)](a) {
        const nF = a0db;
        if (this[nF(0xd84)])
            this[nF(0xd84)](a[nF(0x34b)](nF(0xda9)));
    }
    [a0db(0x4a3)](a) {
        const nG = a0db;
        return this[nG(0xd84)] = a, {
            'dispose': () => {
                const nH = nG;
                this[nH(0xd84)] = null;
            }
        };
    }
    [a0db(0xd86)](a) {
        return this['_onExitCb'] = a, {
            'dispose': () => {
                this['_onExitCb'] = null;
            }
        };
    }
    [a0db(0xbf1)](a) {
        const nI = a0db;
        if (!this['proc'] || !this[nI(0x967)][nI(0x795)])
            return;
        try {
            this['proc'][nI(0x795)][nI(0xbf1)](a);
        } catch (b) {
        }
    }
    [a0db(0x182)]() {
    }
    [a0db(0xdcd)]() {
        const nJ = a0db;
        try {
            if (this[nJ(0x967)])
                this[nJ(0x967)][nJ(0xdcd)]();
        } catch (a) {
        }
    }
}
class a0d5 {
    constructor() {
        const nK = a0db, a = {
                'gmpOZ': '3|8|11|0|10|6|4|1|2|7|9|5',
                'SUjAK': 'handshake'
            }, b = a[nK(0x3d1)]['split']('|');
        let c = 0x0;
        while (!![]) {
            switch (b[c++]) {
            case '0':
                this[nK(0x6cb)] = !![];
                continue;
            case '1':
                this['msgQueue'] = [];
                continue;
            case '2':
                this['msgResolvers'] = [];
                continue;
            case '3':
                this[nK(0xcfa)] = null;
                continue;
            case '4':
                this[nK(0x1d1)] = a['SUjAK'];
                continue;
            case '5':
                this[nK(0x56d)] = new a0d3(![], this['AGENT_PRIVATE_KEY'], this['CONTROL_PUBLIC_KEY']);
                continue;
            case '6':
                this[nK(0xd69)] = ![];
                continue;
            case '7':
                this['AGENT_PRIVATE_KEY'] = a0aG[nK(0xa16)][nK(0xdee)][nK(0xc6e)];
                continue;
            case '8':
                this[nK(0x2b9)] = null;
                continue;
            case '9':
                this['CONTROL_PUBLIC_KEY'] = a0aG[nK(0xa16)][nK(0xce5)][nK(0x459)];
                continue;
            case '10':
                this[nK(0x27f)] = ![];
                continue;
            case '11':
                this[nK(0xb87)] = null;
                continue;
            }
            break;
        }
    }
    async [a0db(0x6ec)]() {
        const nL = a0db, a = {
                'kXEIM': function (b, c) {
                    return b === c;
                },
                'gdIvx': nL(0x989)
            };
        this[nL(0xb87)] && a0R[nL(0x1028)]('['[nL(0x7b6)](this[nL(0xb87)], nL(0x15b)));
        if (this['ptyProcess']) {
            a[nL(0x1ba)](process['platform'], nL(0x7ef)) && this[nL(0xcfa)][nL(0x90e)] && this[nL(0xb31)](this[nL(0xcfa)][nL(0x90e)]);
            try {
                this[nL(0xcfa)][nL(0xdcd)]();
            } catch (b) {
            }
            this[nL(0xcfa)] = null;
        }
        if (this['cipher'])
            this[nL(0x56d)][nL(0x50b)]();
        if (this[nL(0x2b9)])
            try {
                a[nL(0x1ba)](this[nL(0x2b9)][nL(0x1046)], this[nL(0x2b9)][nL(0x48f)]) && this[nL(0x2b9)][nL(0x403)](0x3e8, a['gdIvx']);
            } catch (c) {
            } finally {
                this['websocket'] = null;
            }
    }
    [a0db(0xb31)](a) {
        const nM = a0db, b = {
                'sGuxJ': function (c, d, f, g) {
                    return c(d, f, g);
                }
            };
        try {
            b[nM(0x7fe)](a0r, nM(0x695)[nM(0x7b6)](a), { 'windowsHide': !![] }, () => {
            });
        } catch (c) {
        }
    }
    [a0db(0xcf9)](a) {
        const nN = a0db, b = {
                'scYGr': function (c, d) {
                    return c === d;
                },
                'BetGd': nN(0x2e0),
                'odkKj': function (c, d) {
                    return c > d;
                },
                'RERHC': function (c, d) {
                    return c(d);
                },
                'yqFGy': 'terminal'
            };
        if (b['scYGr'](this[nN(0x1d1)], b[nN(0xbe0)])) {
            if (b['odkKj'](this[nN(0xca0)]['length'], 0x0)) {
                const c = this['msgResolvers'][nN(0xe47)]();
                b[nN(0x7c7)](c, a);
            } else
                this[nN(0x1019)]['push'](a);
        } else
            this[nN(0x1d1)] === b[nN(0x565)] && this[nN(0x1f8)](a);
    }
    async ['_receiveWsBytes']() {
        const nO = a0db, a = {
                'vRXkM': function (b, c) {
                    return b > c;
                }
            };
        if (a[nO(0xa01)](this[nO(0x1019)][nO(0xc93)], 0x0))
            return this[nO(0x1019)]['shift']();
        return new Promise(b => {
            const nP = nO;
            this[nP(0xca0)][nP(0x66f)](b);
        });
    }
    async [a0db(0xd2e)](a) {
        const nQ = a0db, b = {
                'SbEwU': function (c, d) {
                    return c(d);
                },
                'Sshfj': '🤝\x20开始\x20Noise\x20加密握手...',
                'eiTXv': function (c, d) {
                    return c > d;
                },
                'TifFa': '三次握手交互后仍未进入\x20Established\x20状态',
                'IVgQz': nQ(0xc5d),
                'PUGCb': function (c, d) {
                    return c(d);
                },
                'FnyEy': nQ(0x51c)
            };
        b[nQ(0x17b)](a, b[nQ(0xade)]);
        try {
            await this[nQ(0x56d)][nQ(0x472)]();
            const c = await this[nQ(0x92d)](), d = this['cipher'][nQ(0x36b)](c);
            d && b[nQ(0x16b)](d[nQ(0xc93)], 0x0) && this[nQ(0x2b9)]['send'](d);
            const f = await this[nQ(0x92d)]();
            this[nQ(0x56d)][nQ(0x36b)](f);
            if (!this[nQ(0x56d)][nQ(0x578)])
                throw new Error(b[nQ(0x1de)]);
            b[nQ(0x17b)](a, b['IVgQz']);
        } catch (g) {
            b[nQ(0x5c5)](a, nQ(0x6ff)[nQ(0x7b6)](g[nQ(0x4e2)]));
            throw new Error(b['FnyEy']);
        }
    }
    [a0db(0xe19)]() {
        const nR = a0db, a = {
                'HBVsc': function (d, f) {
                    return d === f;
                },
                'AwmES': nR(0x7ef),
                'KUafp': nR(0x66c),
                'efVPe': nR(0x37e),
                'Ifjws': nR(0x1c1),
                'LUPKb': nR(0xab3),
                'fBYKG': 'cmd.exe',
                'CYdSw': nR(0xac9),
                'OTpxM': '/bin/ash'
            };
        if (a[nR(0x3e4)](process['platform'], a[nR(0x677)])) {
            const d = process.env.SystemRoot || a[nR(0xeb0)], f = [
                    a0o[nR(0x536)](d, a[nR(0xdd8)], a[nR(0x47e)], nR(0xf47), a['LUPKb']),
                    process.env.COMSPEC,
                    a0o[nR(0x536)](d, a['efVPe'], a[nR(0x1030)])
                ];
            for (const g of f) {
                if (g && a0l['existsSync'](g))
                    return g;
            }
            return a[nR(0x1030)];
        }
        const b = [
            a['CYdSw'],
            nR(0xf49),
            a[nR(0x7b1)]
        ];
        for (const h of b) {
            if (a0l['existsSync'](h))
                return h;
        }
        const c = process.env.SHELL;
        if (c && a0l[nR(0x3b4)](c))
            return c;
        return '/bin/sh';
    }
    async [a0db(0x5a7)](a, b, c, d = ![], f = ![]) {
        const nS = a0db, g = {
                'vGbzz': nS(0x311),
                'LHjnb': nS(0x4a5),
                'VllUt': nS(0x4e2),
                'UciyM': function (i, j) {
                    return i(j);
                }
            };
        this[nS(0x2b9)] = a, this['requestId'] = b, this['metaRequested'] = d, this['incognitoRequested'] = f;
        const h = i => a0R[nS(0x1028)](nS(0xd11)[nS(0x7b6)](b, ']\x20')[nS(0x7b6)](i));
        this[nS(0x6cb)] = !c, h(this[nS(0x6cb)] ? g[nS(0xff6)] : g[nS(0x83e)]), a['on'](g[nS(0x191)], i => this[nS(0xcf9)](i));
        try {
            this[nS(0x6cb)] && await this[nS(0xd2e)](h), await this[nS(0x24e)](h);
        } catch (i) {
            g[nS(0x9b7)](h, nS(0x7cd)[nS(0x7b6)](i['message'])), await this[nS(0x6ec)]();
        }
    }
    async [a0db(0x24e)](a) {
        const nT = a0db, b = {
                'vFlES': nT(0xda9),
                'Cxcap': function (h, i) {
                    return h === i;
                },
                'achBz': function (h, i) {
                    return h(i);
                },
                'cHxlC': function (h, i) {
                    return h === i;
                },
                'cxrcS': nT(0xf22),
                'yPaFq': function (h) {
                    return h();
                },
                'SeHVV': function (h, i) {
                    return h || i;
                },
                'ooqNI': nT(0x7c2),
                'QPsUu': function (h, i) {
                    return h(i);
                },
                'vhnhY': nT(0x884),
                'onOGz': 'C.UTF-8',
                'HNGyG': function (h, i) {
                    return h !== i;
                },
                'TYlrw': nT(0x7ef),
                'GBgou': nT(0x9f1),
                'HBTUk': function (h, i) {
                    return h === i;
                },
                'XlkJj': 'powershell.exe',
                'oVqdK': nT(0x75d),
                'mvDlK': 'Set-PSReadLineOption\x20-HistorySaveStyle\x20SaveNothing',
                'uzDPR': function (h) {
                    return h();
                },
                'PZkSk': function (h, i) {
                    return h(i);
                },
                'uaxhv': 'terminal',
                'kRfRA': function (h, i) {
                    return h > i;
                },
                'sAIeY': 'close'
            };
        b[nT(0x45e)](process[nT(0xf25)], b['cxrcS']) && b[nT(0x45e)](typeof Bun, nT(0x2fd)) && !a0C && !a0D && await b[nT(0x668)](a0Q);
        if (!a0C) {
            const h = b[nT(0xb48)](a0D, b[nT(0x3ff)]);
            b[nT(0xb09)](a, '❌\x20终端基础设施不可用:\x20'[nT(0x7b6)](h));
            try {
                this['websocket'][nT(0x403)](0x3f3, a0H);
            } catch (i) {
            }
            throw new Error(h);
        }
        const c = this[nT(0xe19)]();
        a(nT(0x359)[nT(0x7b6)](c));
        const d = Object['assign']({}, process.env);
        delete d[nT(0x475)], d[nT(0x8b2)] = b[nT(0xbdc)];
        if (!d[nT(0x6b4)])
            d[nT(0x6b4)] = b[nT(0x5ff)];
        this[nT(0xd69)] && b[nT(0xd95)](process[nT(0xf25)], b['TYlrw']) && (d[nT(0x58f)] = b[nT(0xd6d)]);
        const f = this[nT(0xd69)] && b[nT(0x45e)](process[nT(0xf25)], b[nT(0x91e)]) && b[nT(0x7bd)](a0o[nT(0x94a)](c)[nT(0xcdb)](), b[nT(0xf5f)]) ? [
                nT(0x62c),
                b[nT(0x84b)],
                b[nT(0xd49)]
            ] : [], g = b[nT(0x690)](a0S);
        try {
            const j = {
                'name': b[nT(0xbdc)],
                'cols': 0x50,
                'rows': 0x18,
                'cwd': g,
                'env': d
            };
            if (b[nT(0x23a)](process[nT(0xf25)], b['TYlrw']))
                try {
                    this[nT(0xcfa)] = a0C['spawn'](c, f, j);
                } catch (k) {
                    b['PZkSk'](a, nT(0x854)[nT(0x7b6)](k[nT(0x4e2)])), this[nT(0xcfa)] = new a0d4(c, d, g, f), this['ptyProcess'][nT(0xb3d)]();
                }
            else
                this['ptyProcess'] = a0C[nT(0xb3d)](c, f, j);
            b[nT(0xef9)](a, nT(0x9b1)[nT(0x7b6)](this[nT(0xcfa)][nT(0x90e)] || nT(0xab5), ')'));
            this[nT(0x27f)] && this[nT(0xa03)](c);
            this[nT(0x1d1)] = b[nT(0xa23)];
            while (b['kRfRA'](this[nT(0x1019)][nT(0xc93)], 0x0)) {
                const l = this[nT(0x1019)][nT(0xe47)]();
                this[nT(0x1f8)](l);
            }
            this['ptyProcess'][nT(0x4a3)](m => {
                const nU = nT;
                try {
                    let n = Buffer[nU(0xc0a)](m, b['vFlES']);
                    this[nU(0x6cb)] && this[nU(0x56d)] && this['cipher'][nU(0x578)] && (n = this[nU(0x56d)]['encrypt'](n)), b[nU(0x23a)](this['websocket'][nU(0x1046)], 0x1) && this['websocket'][nU(0x2f9)](n);
                } catch (o) {
                }
            }), this[nT(0xcfa)][nT(0xd86)](({
                exitCode: m,
                signal: n
            }) => {
                const nV = nT;
                a(nV(0x9d1)['concat'](m, nV(0xad5))[nV(0x7b6)](n, ')')), this[nV(0x6ec)]();
            }), this['websocket']['on'](b[nT(0xbb8)], () => {
                const nW = nT;
                b['achBz'](a, nW(0xeda)), this[nW(0x6ec)]();
            });
        } catch (m) {
            b[nT(0xef9)](a, '💥\x20启动终端失败:\x20'[nT(0x7b6)](m[nT(0x4e2)])), await this['cleanup']();
            throw m;
        }
    }
    static [a0db(0x840)](a) {
        const nX = a0db, b = {
                'nLfEZ': function (d, f) {
                    return d || f;
                }
            };
        let c = a0o[nX(0x94a)](String(b[nX(0x9a0)](a, ''))['trim']())[nX(0xcdb)]();
        if (c['endsWith']('.exe'))
            c = c[nX(0x234)](0x0, -0x4);
        return b[nX(0x9a0)](c, 'sh');
    }
    static [a0db(0x68e)](a) {
        const nY = a0db, b = {
                'BYudh': function (c, d) {
                    return c === d;
                },
                'vyhoj': nY(0x7ef),
                'fNtAq': function (c, d) {
                    return c(d);
                },
                'BkFiO': function (c, d) {
                    return c || d;
                },
                'TOeoP': 'powershell.exe',
                'UPqEJ': nY(0xf41)
            };
        if (b[nY(0x82c)](process[nY(0xf25)], b[nY(0x201)])) {
            const c = a0o[nY(0x94a)](b[nY(0x45c)](String, b[nY(0x710)](a, '')))['toLowerCase']();
            return b[nY(0x82c)](c, b[nY(0xe73)]) || b[nY(0x82c)](c, b[nY(0x683)]);
        }
        return !![];
    }
    [a0db(0xa03)](a) {
        const nZ = a0db;
        try {
            let b = Buffer[nZ(0xc0a)](JSON['stringify']({
                'type': 'welcome',
                'shell': a0d5['normalizeShellName'](a),
                'path': a,
                'incognito': !!(this[nZ(0xd69)] && a0d5[nZ(0x68e)](a))
            }));
            this[nZ(0x6cb)] && this[nZ(0x56d)] && this['cipher'][nZ(0x578)] && (b = this['cipher'][nZ(0xc39)](b)), this[nZ(0x2b9)] && this[nZ(0x2b9)][nZ(0x1046)] === 0x1 && this[nZ(0x2b9)][nZ(0x2f9)](b);
        } catch (c) {
        }
    }
    [a0db(0x1f8)](a) {
        const o0 = a0db, b = {
                'cgoNK': function (c, d) {
                    return c === d;
                },
                'FpzlZ': o0(0x778),
                'rImqJ': 'resize',
                'sJNfC': o0(0x555),
                'aFLQL': function (c, d) {
                    return c !== d;
                },
                'vsPlZ': o0(0x9d9),
                'kmOuN': o0(0xda9)
            };
        if (!this[o0(0xcfa)])
            return;
        try {
            const c = Buffer[o0(0xc0a)](a);
            let d;
            this[o0(0x6cb)] ? d = this[o0(0x56d)][o0(0x154)](c) : d = c;
            let f = ![], g = d[o0(0x34b)](o0(0xda9));
            if (g[o0(0xc69)]()['startsWith']('{'))
                try {
                    const h = JSON[o0(0x49c)](g);
                    f = !![];
                    if (b[o0(0xb34)](h[o0(0x52d)], b['FpzlZ'])) {
                        let i = Buffer[o0(0xc0a)](JSON['stringify']({ 'type': b['FpzlZ'] }));
                        if (this['useNoise'])
                            i = this[o0(0x56d)][o0(0xc39)](i);
                        this[o0(0x2b9)][o0(0x2f9)](i);
                        return;
                    }
                    if (h['type'] === b['rImqJ']) {
                        this['ptyProcess'][o0(0x182)](h['cols'] || 0x50, h['rows'] || 0x18);
                        return;
                    }
                    if (h['type'] === b[o0(0x5a6)] && b[o0(0x893)](h[o0(0x9ba)], undefined)) {
                        let j = b[o0(0xb34)](h[o0(0xbcf)], b[o0(0x6e3)]) ? Buffer['from'](h['data'], o0(0x9d9))[o0(0x34b)](b[o0(0x268)]) : h[o0(0x9ba)];
                        this[o0(0xcfa)][o0(0xbf1)](j);
                        return;
                    }
                } catch (k) {
                    f = ![];
                }
            !f && this[o0(0xcfa)][o0(0xbf1)](d[o0(0x34b)](b[o0(0x268)]));
        } catch (l) {
            a0R[o0(0x1028)](o0(0xd11)[o0(0x7b6)](this['requestId'], ']\x20⚠️\x20指令处理异常:\x20')[o0(0x7b6)](l[o0(0x4e2)]));
            if (this[o0(0x6cb)])
                this[o0(0x6ec)]();
        }
    }
}
async function a0d6() {
    const o1 = a0db, a = { 'SKqVU': '@noble/curves/secp256k1.js' }, b = await import('@noble/curves/nist.js');
    a0A = b[o1(0x3d4)];
    const c = await import(a[o1(0x706)]);
    a0B = c[o1(0xab2)];
}
async function a0d7(a = {}) {
    const o2 = a0db, b = {
            'PWCgk': o2(0xddb),
            'EJgoN': o2(0x513),
            'ZChXj': 'Access-Control-Allow-Methods',
            'kffSA': o2(0x2de),
            'hQjxT': function (c, d) {
                return c === d;
            },
            'HaQUw': o2(0x21d),
            'bHFDY': o2(0x380),
            'etnDf': 'x-encrypted',
            'vyiOn': 'false',
            'OOxDG': o2(0xc16),
            'NAfyi': o2(0xea2),
            'MnRsQ': o2(0xc8f),
            'kFgdg': o2(0xaeb),
            'lXlJH': o2(0x935),
            'QamVs': function (c) {
                return c();
            },
            'ZKrbO': function (c, d) {
                return c === d;
            },
            'mNeuO': function (c, d) {
                return c === d;
            },
            'pKipg': o2(0x712),
            'DyYkz': 'body_too_large',
            'utMZf': function (c, d) {
                return c(d);
            },
            'IjuAj': function (c, d) {
                return c === d;
            },
            'WTcAS': function (c, d) {
                return c === d;
            },
            'kKBHC': function (c, d) {
                return c !== d;
            },
            'sAnen': function (c, d) {
                return c < d;
            },
            'GUhbv': function (c, d) {
                return c > d;
            },
            'uaPkT': o2(0xd8d),
            'BBOLy': o2(0x671),
            'SmCPS': o2(0x5c0),
            'cnnDg': o2(0xff7),
            'QVWwU': o2(0x8f5),
            'ufUXb': function (c, d) {
                return c / d;
            },
            'pbuAJ': function (c, d) {
                return c === d;
            },
            'zMNWT': function (c, d) {
                return c === d;
            },
            'AgZdP': o2(0xe92),
            'twCrb': o2(0x2f1),
            'pZahZ': o2(0x770),
            'dgXok': 'Missing\x20required\x20custom\x20headers:\x20X-File-Path\x20and\x20X-File-Name',
            'zGFSi': o2(0xab5),
            'siHzd': function (c, d) {
                return c !== d;
            },
            'pCiJM': function (c, d) {
                return c !== d;
            },
            'XXqSo': o2(0x46f),
            'LyVws': o2(0x301),
            'UxzoG': 'x-original-path',
            'kfzrf': o2(0xf4a),
            'XEuJx': o2(0xb33),
            'FxmcC': function (c, d) {
                return c > d;
            },
            'plRLD': function (c, d) {
                return c <= d;
            },
            'bQVCL': 'base64',
            'DFEhv': 'Download\x20encryption\x20failed',
            'sTAnU': function (c, d) {
                return c(d);
            },
            'auCHK': function (c, d) {
                return c(d);
            },
            'DMljZ': function (c, d) {
                return c(d);
            },
            'CgFoO': o2(0x437),
            'RYbEQ': function (c, d) {
                return c === d;
            },
            'qOPiE': o2(0x302),
            'bNcqv': function (c, d) {
                return c(d);
            },
            'gpYBZ': function (c, d) {
                return c !== d;
            },
            'qFhkv': function (c, d, f) {
                return c(d, f);
            },
            'JhcSy': o2(0x308),
            'HodCF': function (c, d) {
                return c(d);
            },
            'EOFJn': 'invalid_hub',
            'nociE': 'hub\x20必须以\x20http://\x20或\x20https://\x20开头',
            'aDRVv': 'invalid_group',
            'Hveeu': function (c, d) {
                return c(d);
            },
            'MKoNC': o2(0xb04),
            'NlHRK': 'unreachable',
            'jLXKz': function (c, d, f) {
                return c(d, f);
            },
            'XnQHG': function (c) {
                return c();
            },
            'trYlH': function (c, d) {
                return c === d;
            },
            'WzcPE': function (c, d) {
                return c === d;
            },
            'cNbjz': o2(0x923),
            'CpHiR': function (c, d) {
                return c === d;
            },
            'TvBgF': function (c, d) {
                return c(d);
            },
            'weRie': function (c) {
                return c();
            },
            'JQjBW': function (c, d) {
                return c(d);
            },
            'LpcaU': o2(0xe42),
            'IqjeF': 'scope\x20必须为\x20\x22local\x22\x20或\x20\x22hub\x22',
            'ZSfuu': o2(0xf17),
            'beewT': o2(0x789),
            'tXoiK': function (c) {
                return c();
            },
            'JLKoJ': function (c, d) {
                return c(d);
            },
            'keEYG': function (c, d) {
                return c(d);
            },
            'eXqgd': function (c, d) {
                return c || d;
            },
            'TEWzk': o2(0x416),
            'nBJJg': function (c, d) {
                return c(d);
            },
            'TJSrA': function (c, d) {
                return c + d;
            },
            'FZWZt': function (c, d) {
                return c + d;
            },
            'ZLzEH': function (c, d) {
                return c * d;
            },
            'mZskE': function (c, d, f, g, h, i) {
                return c(d, f, g, h, i);
            },
            'syqjJ': 'loopback_unreachable',
            'vujTM': function (c, d) {
                return c === d;
            },
            'VGkzL': o2(0xe53),
            'YufIP': function (c, d) {
                return c(d);
            },
            'rEmTT': function (c, d) {
                return c(d);
            },
            'SONlx': function (c, d) {
                return c === d;
            },
            'eIfZq': function (c, d) {
                return c === d;
            },
            'AgFbU': function (c, d) {
                return c(d);
            },
            'ShlIr': function (c, d) {
                return c < d;
            },
            'zcWRu': function (c, d) {
                return c > d;
            },
            'TFzDS': o2(0xd7f),
            'mKNla': function (c, d) {
                return c === d;
            },
            'sgEuS': function (c, d) {
                return c === d;
            },
            'EwTgw': function (c, d) {
                return c === d;
            },
            'FLYuM': function (c, d) {
                return c === d;
            },
            'wusCk': function (c, d) {
                return c === d;
            },
            'PODDs': o2(0x2ce),
            'HNdEA': function (c, d) {
                return c === d;
            },
            'vAwCO': function (c, d) {
                return c === d;
            },
            'EwSjR': function (c, d) {
                return c === d;
            },
            'JTTEs': o2(0xeae),
            'oKaKZ': function (c, d) {
                return c + d;
            },
            'WBGcg': 'https://shz.al/~',
            'ynITY': function (c, d) {
                return c(d);
            },
            'dWxAX': function (c, d) {
                return c(d);
            },
            'ObXHS': function (c, d) {
                return c < d;
            },
            'Fxyse': function (c, d) {
                return c ?? d;
            },
            'yQhTO': o2(0xa13),
            'Htfpl': function (c, d) {
                return c(d);
            },
            'DQPuy': function (c, d) {
                return c === d;
            },
            'kJEEo': function (c, d) {
                return c > d;
            },
            'KfORa': function (c, d) {
                return c === d;
            },
            'pXbef': function (c, d) {
                return c === d;
            },
            'wYRnc': function (c, d) {
                return c === d;
            },
            'KaPdS': function (c, d) {
                return c === d;
            },
            'AAPAJ': function (c, d) {
                return c < d;
            },
            'XCjze': function (c, d) {
                return c ?? d;
            },
            'KaeQw': function (c, d) {
                return c === d;
            },
            'YYVhg': function (c, d) {
                return c === d;
            },
            'LNSLt': 'Missing\x20request_id',
            'rkwla': 'utf-8',
            'mkVEc': o2(0xca3),
            'hrqWQ': function (c, d) {
                return c === d;
            },
            'QiVsN': o2(0x3f3),
            'bvBGL': 'restore',
            'JzBYc': function (c, d) {
                return c === d;
            },
            'nakZE': o2(0xf22),
            'VZcmR': o2(0x2fd),
            'xSNWg': o2(0xaf0),
            'OdAAG': o2(0x54c),
            'aypLK': o2(0x165),
            'rdPwB': '❌\x20启动熔断:\x20ECDSA\x20公钥缺失或解析失败，非\x20DEBUG\x20模式下拒绝启动',
            'pZRjR': o2(0x428),
            'fVUcc': o2(0x400),
            'DeLsb': o2(0x5fb),
            'GdcPE': 'SystemInfoCollector\x20initialized',
            'QuRhP': o2(0xd1e),
            'rOVDt': 'Express\x20app\x20created\x20and\x20expressWs\x20applied',
            'UtkQs': o2(0x426),
            'ctUUM': o2(0x336),
            'SxGth': function (c, d, f) {
                return c(d, f);
            },
            'Iddtg': 'Middleware\x20applied,\x20setting\x20up\x20routes...',
            'yjmcA': o2(0xf43),
            'tbtBv': o2(0xc1d),
            'DQMjO': o2(0x32e),
            'IzZZH': o2(0xd81),
            'NFHeI': o2(0xe97),
            'aSTMN': o2(0xec4),
            'QPlAH': '/api/file/authority',
            'WclaE': o2(0xe59),
            'vZHDF': o2(0x64d),
            'LvVXn': o2(0xa52),
            'dbpHE': o2(0x16a),
            'FwrKM': o2(0xa67),
            'qVvKm': '/api/file/cp',
            'KsDwf': o2(0x1cf),
            'YmjAk': o2(0x869),
            'IiXzL': '/api/task/onetime',
            'YErNt': o2(0xd22),
            'PGJEd': o2(0x1009),
            'cjtXq': o2(0xebd),
            'WYreW': function (c, d) {
                return c === d;
            },
            'gvuqA': '[KMODE3]\x20⚠️\x20KHUB\x20未设置,\x20KMODE=3\x20未生效\x20(本地服务照常)',
            'fgQLF': '[KMODE3]\x20💡\x20KHUB_PORTS\x20未配置,\x20端口反代已禁用\x20(仅中继\x20/api\x20与终端)',
            'MlRDZ': o2(0xf06),
            'VXOWc': o2(0xa0e),
            'hLKEJ': '/api/hub',
            'jToif': o2(0xaaa),
            'XxzxN': o2(0xed5),
            'PswEw': o2(0x932),
            'XLNWQ': o2(0xda3),
            'DMyTT': o2(0xee1),
            'MyupV': o2(0xdca),
            'ugENo': o2(0x8b7),
            'GHeyR': o2(0xd9e),
            'gyGKg': o2(0x86b),
            'wHPZo': function (c, d, f) {
                return c(d, f);
            },
            'PAstH': 'SIGINT',
            'KwDKX': o2(0xf08)
        };
    try {
        await a0d6(), a0R[o2(0x7a5)](o2(0x26c)), a0aG[o2(0xc79)](a), a0R[o2(0x7a5)](o2(0x3ab)), a0aG[o2(0xfa6)](), a0R[o2(0x7a5)](b[o2(0xfe7)]), a0R[o2(0x7a5)](b[o2(0xf9c)]);
        const c = new a0aO(a0aG['ECDSA_PUBLIC_KEY_PEM'], a0aG['ECIES_PUBLIC_KEY_PEM']);
        a0R[o2(0x7a5)](o2(0xc55));
        !a0aG[o2(0x87f)] && !c[o2(0x4b2)] && (a0R[o2(0x712)](b[o2(0xe66)]), a0R[o2(0x712)](b[o2(0xc17)]), process[o2(0x53c)](0x1));
        a0R[o2(0x7a5)]('Initializing\x20TempKeyManager...');
        const d = new a0aN();
        d[o2(0x242)] = () => a0aG[o2(0x30b)](), a0R[o2(0x7a5)](b['fVUcc']), a0R[o2(0x7a5)](b[o2(0x6f7)]);
        const f = new a0aR();
        a0R[o2(0x7a5)](b[o2(0xdf2)]), a0R[o2(0x7a5)](b['QuRhP']);
        const g = b[o2(0x2d2)](a0f);
        a0x(g), a0R[o2(0x7a5)](b['rOVDt']), g[o2(0xfcc)]((r, s, t) => {
            const o3 = o2, u = b['PWCgk']['split']('|');
            let v = 0x0;
            while (!![]) {
                switch (u[v++]) {
                case '0':
                    t();
                    continue;
                case '1':
                    s[o3(0x72d)](b[o3(0x998)], o3(0xb83));
                    continue;
                case '2':
                    s['header'](b['ZChXj'], b[o3(0xea0)]);
                    continue;
                case '3':
                    if (b[o3(0xde8)](r[o3(0xb10)], b[o3(0x35b)])) {
                        if (r[o3(0x257)][o3(0xe8a)](o3(0x8cf)) && !r['headers'][b[o3(0xf9e)]])
                            return t();
                        return a0aG[o3(0x87f)] && s[o3(0x759)](b[o3(0x62e)], b['vyiOn']), s['status'](0xc8)[o3(0x816)]();
                    }
                    continue;
                case '4':
                    s[o3(0x72d)](b['OOxDG'], '*');
                    continue;
                case '5':
                    s[o3(0x72d)](b['NAfyi'], b['MnRsQ']);
                    continue;
                }
                break;
            }
        }), g[o2(0xfcc)](b['UtkQs'], (r, s, t) => {
            const o4 = o2;
            if (b[o4(0xde8)](r[o4(0x257)], b[o4(0xef8)]) || r[o4(0x257)]['startsWith'](b['lXlJH']))
                return b[o4(0xed2)](t);
            a0f[o4(0x100d)]({
                'type': () => !![],
                'limit': Math['max'](0x1, a0aG[o4(0x93a)])
            })(r, s, t);
        }), g[o2(0xfcc)](o2(0x426), (r, s, t, u) => {
            const o5 = o2;
            if (r && (b[o5(0x7ad)](r[o5(0x52d)], 'entity.too.large') || b[o5(0xa3a)](r[o5(0xa44)], 0x19d)))
                return t['status'](0x19d)['json']({
                    'status': b['pKipg'],
                    'code': b[o5(0xffa)],
                    'message': o5(0x6e9)[o5(0x7b6)](a0aG['KISAMA_HUB_MAX_BODY'], o5(0x6f8))
                });
            b['utMZf'](u, r);
        }), g[o2(0xfcc)](a0f[o2(0xb27)]({
            'type': r => r[o2(0x257)] !== o2(0xa52),
            'limit': b['ctUUM']
        })), g[o2(0xfcc)](a0f[o2(0x806)]({ 'extended': !![] })), g[o2(0xfcc)](b[o2(0xc56)](a0aQ, c, d)), a0R[o2(0x7a5)](b['Iddtg']), g[o2(0xd5d)](b['yjmcA'], async (r, s) => {
            const o6 = o2;
            try {
                const t = await a0aG[o6(0x203)](), u = await a0aG['getBaseInfoLocal'](t[o6(0x4bf)] || ''), v = await a0aG[o6(0x1b4)](), w = a0aR[o6(0x479)](t, u, v);
                b['IjuAj'](r[o6(0x1aa)], !![]) ? (w[o6(0x1c0)] = a0aG[o6(0x6fd)], w['noise_key'] = a0aG[o6(0x628)]) : (w[o6(0x1c0)] = null, w[o6(0xb9d)] = null), s['json'](w), b[o6(0xd44)](a0aG[o6(0x2c5)], '1') && a0cV[o6(0x97b)]();
            } catch (x) {
                s[o6(0xa44)](0x1f4)[o6(0x3c1)]({
                    'status': o6(0x712),
                    'message': x[o6(0x4e2)]
                });
            }
        }), g[o2(0xd5d)](b[o2(0xfc1)], (r, s) => {
            const o7 = o2;
            let t = a0aG[o7(0xc9a)];
            if (b[o7(0x1016)](r[o7(0xb43)][o7(0x60a)], undefined)) {
                const y = parseInt(r[o7(0xb43)][o7(0x60a)], 0xa);
                if (Number[o7(0x3e6)](y) || b[o7(0xb7f)](y, 0x1) || b[o7(0x615)](y, a0aG[o7(0xa9f)]))
                    return s[o7(0xa44)](0x1a6)[o7(0x3c1)]({ 'error': 'ttl\x20must\x20be\x20an\x20integer\x20between\x201\x20and\x20'['concat'](a0aG[o7(0xa9f)]) });
                t = y;
            }
            const u = b[o7(0xa3a)](typeof r[o7(0xb43)]['format'], b[o7(0xabd)]) ? r[o7(0xb43)][o7(0x31e)][o7(0xc69)]()[o7(0xcdb)]() : '';
            let v;
            if (u === '' || b[o7(0x7ad)](u, b[o7(0xd2d)]))
                v = o7(0x671);
            else {
                if (u === b[o7(0x959)])
                    v = b[o7(0x959)];
                else
                    return s[o7(0xa44)](0x1a6)[o7(0x3c1)]({ 'error': o7(0x52b) });
            }
            const w = d[o7(0xfdc)](t), x = z => new Date(z * 0x3e8)['toISOString']()[o7(0xd62)](o7(0x414), 'Z');
            s[o7(0x3c1)]({
                'status': 'ok',
                'key_id': w['key_id'],
                'ttl_seconds': w[o7(0x5f9)],
                'created_at': b[o7(0x625)](x, w['created_at']),
                'expires_at': b['utMZf'](x, w[o7(0xd58)]),
                'ecdsa': v === b[o7(0x959)] ? {
                    'private_key': w['ecdsa_private_hex'],
                    'public_key': w[o7(0x3b0)]
                } : {
                    'private_key': w[o7(0xbcc)]['trim'](),
                    'public_key': w[o7(0xbd4)][o7(0xc69)]()
                },
                'ecies': v === b['SmCPS'] ? {
                    'private_key': w[o7(0x1f1)],
                    'public_key': w['ecies_public_b64']
                } : {
                    'private_key': w['ecies_private_key'],
                    'public_key': w['ecies_public_key']
                }
            });
        }), g[o2(0xd5d)](b[o2(0xb1c)], async (r, s) => {
            const o8 = o2, t = {
                    'ExqaY': b[o8(0x8fa)],
                    'GZjUh': b[o8(0xa8f)]
                };
            try {
                const u = Math[o8(0x241)](b[o8(0x3bc)](Date[o8(0x43d)](), 0x3e8));
                !a0aG[o8(0xdff)] || b[o8(0x615)](u - a0aG[o8(0x496)], a0aG[o8(0xe09)]) ? (!a0aG[o8(0xb50)] && (a0aG[o8(0xb50)] = f[o8(0xd72)]()[o8(0xeb3)](w => {
                    const o9 = o8, x = t[o9(0x623)][o9(0xe84)]('|');
                    let y = 0x0;
                    while (!![]) {
                        switch (x[y++]) {
                        case '0':
                            a0aG[o9(0xdff)] = w;
                            continue;
                        case '1':
                            a0aG[o9(0xb50)] = null;
                            continue;
                        case '2':
                            a0aG[o9(0x496)] = Math[o9(0x241)](Date[o9(0x43d)]() / 0x3e8);
                            continue;
                        case '3':
                            a0R[o9(0x7a5)](t[o9(0x77f)]);
                            continue;
                        case '4':
                            return w;
                        }
                        break;
                    }
                })[o8(0x653)](w => {
                    const oa = o8;
                    a0aG[oa(0xb50)] = null;
                    throw w;
                })), await a0aG[o8(0xb50)]) : a0R[o8(0x7a5)]('📦\x20[Cache]\x20Status\x20命中监控缓存。');
                const v = { ...a0aG[o8(0xdff)] };
                s[o8(0x3c1)](v);
            } catch (w) {
                s['status'](0x1f4)['json']({
                    'status': b[o8(0x88d)],
                    'message': w['message']
                });
            }
        });
        const h = async (r, s) => {
            const ob = o2;
            try {
                let t = null;
                if (b[ob(0xdfb)](typeof r[ob(0x378)], b[ob(0xabd)]))
                    t = r[ob(0x378)][ob(0xc69)]();
                else
                    r['body'] && b['zMNWT'](typeof r[ob(0x378)], 'object') && (t = r[ob(0x378)][ob(0xad1)] || '');
                if (!t)
                    return s[ob(0xa44)](0x190)[ob(0x3c1)]({
                        'status': 'error',
                        'message': ob(0x1a7)
                    });
                const u = await a0aS[ob(0x458)](t, {
                    'cwd': r[ob(0x378)][ob(0x7e6)],
                    'env': r[ob(0x378)][ob(0xd3a)],
                    'timeout': a0aG['Rtimeout']
                });
                s['json'](u);
            } catch (v) {
                s['status'](0x1f4)[ob(0x3c1)]({
                    'status': b[ob(0x88d)],
                    'message': v[ob(0x4e2)]
                });
            }
        };
        g[o2(0xba7)](o2(0xd4d), h);
        for (const r of [
                o2(0xcb7),
                b[o2(0x331)],
                b[o2(0x2e8)]
            ]) {
            g[o2(0xba7)](r, h);
        }
        g[o2(0xba7)](b['aSTMN'], async (s, t) => {
            const oc = o2;
            try {
                const u = await a0aX['listFiles'](s[oc(0x378)][oc(0x257)], s[oc(0x378)][oc(0x545)]);
                t[oc(0x3c1)]({
                    'status': 'ok',
                    'count': u['length'],
                    'files': u
                });
            } catch (v) {
                t[oc(0xa44)](0x1f4)['json']({
                    'status': b[oc(0x88d)],
                    'message': v[oc(0x4e2)]
                });
            }
        }), g['post'](b[o2(0x7ce)], async (s, t) => {
            const od = o2;
            try {
                const u = await a0aX['getFilePermissions'](s[od(0x378)][od(0xae2)] || []);
                t['json']({
                    'status': 'ok',
                    'files': u
                });
            } catch (v) {
                t[od(0xa44)](0x1f4)[od(0x3c1)]({
                    'status': b[od(0x88d)],
                    'message': v[od(0x4e2)]
                });
            }
        }), g['put'](b[o2(0x7ce)], async (s, t) => {
            const oe = o2;
            try {
                const u = s[oe(0x378)][oe(0x645)] || {}, v = s[oe(0x378)][oe(0x545)] === !![], w = await a0aX[oe(0x228)](u, v);
                t[oe(0x3c1)](w);
            } catch (x) {
                t['status'](0x1f4)['json']({
                    'status': b['pKipg'],
                    'message': x['message']
                });
            }
        }), g['post'](b[o2(0xd23)], async (s, t) => {
            const of = o2;
            try {
                const u = await a0aX[of(0xd33)](s[of(0x378)][of(0x257)]);
                t[of(0x3c1)](u);
            } catch (v) {
                t[of(0xa44)](0x1f4)['json']({
                    'status': b['pKipg'],
                    'message': v['message']
                });
            }
        }), g[o2(0xba7)](b[o2(0x78b)], async (s, t) => {
            const og = o2;
            try {
                const u = await a0aX[og(0xfed)](s[og(0x378)][og(0x257)], s[og(0x378)][og(0x15f)], s['body'][og(0xf90)], s[og(0x378)]['chunk_id'], s[og(0x378)][og(0x660)]);
                t[og(0x3c1)](u);
            } catch (v) {
                t['status'](0x1f4)[og(0x3c1)]({
                    'status': b[og(0x88d)],
                    'message': v[og(0x4e2)],
                    'reason': b[og(0x625)](a0aV, v)
                });
            }
        }), g[o2(0xba7)](b[o2(0x357)], a0f[o2(0x100d)]({
            'type': b[o2(0x322)],
            'limit': b[o2(0x90c)]
        }), async (s, t) => {
            const oh = o2;
            try {
                const u = b[oh(0x625)](decodeURIComponent, s[oh(0x3b2)][b[oh(0x4ae)]] || ''), v = decodeURIComponent(s[oh(0x3b2)][b[oh(0xd42)]] || ''), w = s[oh(0x3b2)][oh(0xdce)], x = s[oh(0x3b2)][b['pZahZ']];
                if (!u || !v)
                    return t[oh(0xa44)](0x190)[oh(0x3c1)]({
                        'status': b[oh(0x88d)],
                        'completed': ![],
                        'message': b[oh(0x3a9)],
                        'reason': b['zGFSi']
                    });
                const y = b[oh(0x785)](w, undefined) ? parseInt(b[oh(0x625)](String, w), 0xa) : null, z = b['pCiJM'](x, undefined) ? parseInt(b[oh(0x625)](String, x), 0xa) : null, A = s[oh(0x378)];
                if (!Buffer[oh(0x539)](A))
                    return t['status'](0x190)[oh(0x3c1)]({
                        'status': b[oh(0x88d)],
                        'completed': ![],
                        'message': b[oh(0x40e)],
                        'reason': oh(0xab5)
                    });
                const B = await a0aX[oh(0x265)](u, v, A, y, z);
                t['json'](B);
            } catch (C) {
                t['status'](0x1f4)[oh(0x3c1)]({
                    'status': b[oh(0x88d)],
                    'completed': ![],
                    'message': C[oh(0x4e2)],
                    'reason': a0aV(C)
                });
            }
        }), g[o2(0xba7)](b[o2(0x4b8)], async (s, t) => {
            const oi = o2;
            try {
                const u = await a0aX[oi(0x9f6)](s[oi(0x378)][oi(0x257)]);
                t[oi(0x759)](b[oi(0x23f)], u[oi(0x5fe)][oi(0x34b)]()), t[oi(0x759)](b[oi(0x3f7)], u[oi(0x257)]), t[oi(0x759)](b['kfzrf'], oi(0x16a));
                if (!a0aG['DEBUG'] && b[oi(0xb9e)](s[oi(0x72d)](b[oi(0x1ee)]), '1') && b['FxmcC'](a0aG[oi(0xa5b)], 0x0) && b['plRLD'](u['size'], a0aG['DOWNLOAD_ENCRYPT_MAX']))
                    try {
                        const v = c[oi(0xb07)](u[oi(0xf90)], Buffer[oi(0xc0a)](a0aG['SESSION_KEY'], b['bQVCL']));
                        return t[oi(0x759)](b[oi(0x62e)], oi(0x2ce)), t[oi(0x2f9)](v);
                    } catch (w) {
                        return t['status'](0x1f4)[oi(0x3c1)]({
                            'status': b['pKipg'],
                            'message': b[oi(0x159)]
                        });
                    }
                return t['send'](u[oi(0xf90)]);
            } catch (x) {
                t['status'](0x1f4)[oi(0x3c1)]({
                    'status': oi(0x712),
                    'message': x['message']
                });
            }
        }), g[o2(0x8c3)](b['vZHDF'], async (s, t) => {
            const oj = o2;
            try {
                let u = s[oj(0x378)][oj(0xae2)];
                if (!u || !Array[oj(0x9af)](u)) {
                    u = [];
                    if (s[oj(0x378)]['path'])
                        u[oj(0x66f)](s['body'][oj(0x257)]);
                    if (s['body'][oj(0x4f1)])
                        u['push'](s[oj(0x378)][oj(0x4f1)]);
                }
                const v = await a0aX[oj(0x427)](u);
                t[oj(0x3c1)]({
                    'status': 'ok',
                    'results': v
                });
            } catch (w) {
                t['status'](0x1f4)[oj(0x3c1)]({
                    'status': 'error',
                    'message': w[oj(0x4e2)]
                });
            }
        }), g[o2(0xea4)]('/api/file', async (s, t) => {
            const ol = o2;
            try {
                const u = s[ol(0x378)] || {}, v = await a0aX[ol(0xa25)](u[ol(0x505)] || u);
                t[ol(0x3c1)](a0aX[ol(0xf6b)](v));
            } catch (w) {
                t[ol(0xa44)](0x1f4)[ol(0x3c1)]({
                    'status': 'error',
                    'message': w[ol(0x4e2)],
                    'reason': b[ol(0x167)](a0aV, w)
                });
            }
        }), g[o2(0xba7)](b[o2(0x656)], async (s, t) => {
            const om = o2;
            try {
                const u = await a0aX[om(0xe9a)](s[om(0x378)] || {});
                t[om(0x3c1)](a0aX[om(0xf6b)](u));
            } catch (v) {
                t['status'](0x1f4)['json']({
                    'status': b[om(0x88d)],
                    'message': v[om(0x4e2)],
                    'reason': b[om(0xe91)](a0aV, v)
                });
            }
        }), g['post'](b[o2(0x15c)], async (s, t) => {
            const on = o2;
            try {
                const u = await a0aX[on(0x80f)](s[on(0x378)][on(0x257)]);
                t[on(0x3c1)](u);
            } catch (v) {
                t[on(0xa44)](0x1f4)[on(0x3c1)]({
                    'status': b[on(0x88d)],
                    'message': v[on(0x4e2)],
                    'reason': b[on(0x7e1)](a0aV, v)
                });
            }
        }), g[o2(0xba7)](b[o2(0xb0d)], async (s, t) => {
            const oo = o2;
            try {
                const u = s['body'] || {};
                if (!u[oo(0x257)])
                    return t['status'](0x190)[oo(0x3c1)]({
                        'error': b['CgFoO'],
                        'reason': b['zGFSi']
                    });
                if (!Array['isArray'](u[oo(0x358)]) || b['RYbEQ'](u[oo(0x358)]['length'], 0x0))
                    return t[oo(0xa44)](0x190)['json']({
                        'error': b['qOPiE'],
                        'reason': b['zGFSi']
                    });
                const v = await a0aX[oo(0x6ac)](u['path'], u[oo(0x358)], !!u[oo(0x7e4)]);
                t[oo(0x3c1)](v);
            } catch (w) {
                t[oo(0xa44)](w[oo(0xa44)] || 0x1f4)[oo(0x3c1)]({
                    'status': 'error',
                    'error': w[oo(0x4e2)],
                    'message': w[oo(0x4e2)],
                    'reason': w['reason'] || b[oo(0xc20)](a0aV, w)
                });
            }
        }), g[o2(0xba7)](o2(0x643), async (s, t) => {
            const op = o2;
            try {
                const u = s[op(0x378)] || {};
                if (!u['path'])
                    return t[op(0xa44)](0x190)[op(0x3c1)]({
                        'error': op(0x437),
                        'reason': op(0xab5)
                    });
                const v = await a0aX[op(0x7f6)](u[op(0x257)], u['dest_path'], b['gpYBZ'](u[op(0xaed)], ![]), Array['isArray'](u['entries']) ? u[op(0xa30)] : null);
                t[op(0x3c1)](v);
            } catch (w) {
                t[op(0xa44)](w[op(0xa44)] || 0x1f4)['json']({
                    'status': 'error',
                    'error': w[op(0x4e2)],
                    'message': w[op(0x4e2)],
                    'reason': w[op(0xc81)] || b[op(0xc20)](a0aV, w)
                });
            }
        }), g['get']('/api/task/onetime', (s, t) => {
            const oq = o2;
            t[oq(0x3c1)](a0aZ[oq(0x4a6)]());
        }), g[o2(0xba7)](b[o2(0x950)], async (s, t) => {
            const or = o2;
            try {
                const u = await a0aZ[or(0x55e)](s[or(0x378)]);
                t['json'](u);
            } catch (v) {
                t[or(0xa44)](v[or(0xa44)] || 0x1f4)[or(0x3c1)]({
                    'status': b['pKipg'],
                    'message': v[or(0x4e2)]
                });
            }
        }), g['get'](b[o2(0xdea)], (s, t) => {
            const ot = o2;
            t[ot(0x3c1)](a0aZ[ot(0xead)]());
        }), g[o2(0xba7)](b[o2(0xdea)], (s, t) => {
            const ou = o2;
            try {
                const u = a0aZ[ou(0x672)](s[ou(0x378)]);
                t[ou(0x3c1)](u);
            } catch (v) {
                t['status'](0x1f4)[ou(0x3c1)]({
                    'status': b[ou(0x88d)],
                    'message': v[ou(0x4e2)]
                });
            }
        }), g[o2(0xd5d)](o2(0x21e), (s, t) => {
            const ov = o2;
            t[ov(0x3c1)](a0aZ[ov(0x8de)]());
        }), g[o2(0xd5d)](b['PGJEd'], (s, t) => {
            const ow = o2;
            let u = b['qFhkv'](parseInt, s['query'][ow(0xdaf)], 0xa) || 0x32;
            u = Math[ow(0xb95)](Math[ow(0x9a4)](u, 0x1), 0x64), t[ow(0x3c1)](a0aZ['getOnetimeLogs'](u));
        }), g[o2(0xd5d)](o2(0x805), (s, t) => {
            const ox = o2;
            let u = b[ox(0x162)](parseInt, s[ox(0xb43)][ox(0xdaf)], 0xa) || 0x32;
            u = Math[ox(0xb95)](Math['max'](u, 0x1), 0x64), t[ox(0x3c1)](a0aZ[ox(0xb2d)](u));
        }), g[o2(0x8c3)](b[o2(0x7d5)], (s, t) => {
            t['json'](a0aZ['clearOnetimeLogs']());
        }), g[o2(0x8c3)](o2(0x805), (s, t) => {
            const oy = o2;
            t[oy(0x3c1)](a0aZ[oy(0x590)]());
        }), g[o2(0xd5d)](o2(0x3a7), (s, t) => {
            const oz = o2;
            t[oz(0x3c1)](a0aZ[oz(0xe06)]());
        }), g['post'](b['cjtXq'], async (s, t) => {
            const oA = o2;
            try {
                const u = await a0aZ[oA(0x951)]();
                t['json'](u);
            } catch (v) {
                t[oA(0xa44)](0x1f4)['json']({
                    'status': b['pKipg'],
                    'message': v[oA(0x4e2)]
                });
            }
        });
        const i = {
                'debug': (...s) => a0R[o2(0x7a5)](s['join']('\x20')),
                'info': (...s) => a0R[o2(0x1028)](s['join']('\x20')),
                'warning': (...s) => a0R[o2(0x936)](s[o2(0x536)]('\x20'))
            }, j = new a0cQ(i), k = new a0cU(i), l = [];
        let m = null;
        if (b[o2(0xb85)](a0aG['KMODE'], '3')) {
            const s = b[o2(0x835)](a0a7, a0aG['KNAME']);
            if (!a0aG[o2(0xf23)])
                a0R[o2(0x936)](b[o2(0x87a)]);
            else {
                if (s)
                    a0R['warn'](o2(0xa41)[o2(0x7b6)](s, o2(0x6bc)));
                else {
                    !a0aG[o2(0xd61)]['length'] && a0R[o2(0x1028)](b['fgQLF']);
                    const t = new a0cS(a0aG['KHUB'], a0aG[o2(0x964)], a0aG['PORT'], a0aG['KHUB_PORTS'], i, b[o2(0x820)], a0aG[o2(0x977)]);
                    k['items'][o2(0x759)](a0aG[o2(0x964)]['trim']()[o2(0xcdb)](), t), m = t;
                }
            }
        }
        const n = () => {
            const oB = o2;
            return a0aY['saveHubregs'](k[oB(0x27c)]()[oB(0x281)](u => ({
                'hub': u[oB(0x4e7)],
                'kname': u[oB(0x33a)],
                'ports': u[oB(0xb84)],
                'group': u[oB(0x5c9)]
            })));
        };
        g[o2(0xd5d)](b[o2(0x6e5)], (u, v) => {
            const oC = o2, w = j['list']();
            v[oC(0x3c1)]({
                'status': 'ok',
                'count': w[oC(0xc93)],
                'tunnels': w
            });
        }), g['get'](b[o2(0x44d)], (u, v) => {
            const oD = o2, w = k['list']();
            if (!m && b[oD(0xa3a)](w['length'], 0x0))
                return v['json']({
                    'status': 'ok',
                    'enabled': ![],
                    'message': b[oD(0xb73)]
                });
            v[oD(0x3c1)]({
                'status': 'ok',
                'enabled': b[oD(0xc85)](w[oD(0xc93)], 0x0),
                'tunnel': m ? m[oD(0xee9)]() : null,
                'registrations': w
            });
        }), g['post'](b['hLKEJ'], async (u, v) => {
            const oE = o2, w = a0cP(u[oE(0x378)]) || {}, x = b[oE(0x7dd)](a0ay, w[oE(0x4e7)]);
            if (!/^https?:\/\//i[oE(0xc82)](x))
                return v[oE(0xa44)](0x1a6)[oE(0x3c1)]({
                    'status': b[oE(0x88d)],
                    'code': b[oE(0xbd3)],
                    'message': b[oE(0x7ed)]
                });
            const y = Array[oE(0x9af)](w['ports']) ? w['ports'][oE(0x407)](E => Number[oE(0x6ea)](E) && E >= 0x1 && E <= 0xffff) : [], z = b[oE(0xe91)](a0ab, w[oE(0x5c9)]);
            if (z)
                return v[oE(0xa44)](0x1a6)['json']({
                    'status': b[oE(0x88d)],
                    'code': b['aDRVv'],
                    'message': z
                });
            const {
                snapshot: A,
                code: B,
                message: C
            } = await k[oE(0x272)](x, b[oE(0x43c)](String, w['kname'] || ''), y, b[oE(0x520)], 0x3a98, String(w['group'] || '')[oE(0xc69)]()[oE(0xcdb)]());
            (B === null || b[oE(0xb9e)](B, b[oE(0xf01)])) && (y[oE(0xc93)] && (b[oE(0xfb9)](a0ao, a0af, y), a0aY['saveProxyports'](b['XnQHG'](a0ak))));
            if (b[oE(0x7ad)](B, null)) {
                const E = b[oE(0x2d2)](n);
                return v[oE(0x3c1)]({
                    'status': 'ok',
                    'persisted': E,
                    'registration': A
                });
            }
            if (b[oE(0x66d)](B, oE(0xab8))) {
                const F = n();
                return v['status'](0x1f4)['json']({
                    'status': oE(0x712),
                    'persisted': F,
                    'code': B,
                    'message': C,
                    'registration': A
                });
            }
            const D = b[oE(0x2c2)](B, b['cNbjz']) || b[oE(0x18e)](B, oE(0x671)) ? 0x199 : 0x1a6;
            v[oE(0xa44)](D)[oE(0x3c1)]({
                'status': b[oE(0x88d)],
                'persisted': ![],
                'code': B,
                'message': C,
                'registration': A
            });
        }), g['delete'](o2(0x1c3), (u, v) => {
            const oF = o2, w = b[oF(0x7dd)](a0cP, u['body']) || {}, x = b[oF(0x28f)](String, w[oF(0x33a)] || ''), y = k[oF(0xcb4)](x);
            if (!y)
                return v['status'](0x194)[oF(0x3c1)]({
                    'status': oF(0x712),
                    'message': oF(0xafa)['concat'](x, oF(0x2b4))
                });
            const z = b[oF(0xa7c)](n);
            v[oF(0x3c1)]({
                'status': 'ok',
                'persisted': z,
                'removed': y
            });
        }), g[o2(0xd5d)](b[o2(0xb13)], (u, v) => {
            const oG = o2, w = a0aY[oG(0x6f1)];
            v[oG(0x3c1)]({
                'status': 'ok',
                'hub': {
                    'env_ports': [...new Set(a0aG['KHUB_PORTS'] || [])]['sort']((x, y) => x - y),
                    'runtime_ports': b[oG(0x5e5)](a0aj, a0af),
                    'effective_ports': a0al(a0af)
                },
                'local': {
                    'env_ports': [...new Set(a0aG[oG(0xf09)] || [])][oG(0xc70)]((x, y) => x - y),
                    'runtime_ports': b[oG(0x5e5)](a0aj, a0ag),
                    'effective_ports': a0al(a0ag)
                },
                'kstore_enabled': !!(w && w[oG(0xda4)] && !w[oG(0xbe6)])
            });
        }), g[o2(0xba7)](b['jToif'], (u, v) => {
            const oH = o2, w = b[oH(0x43c)](a0cP, u[oH(0x378)]) || {}, x = w[oH(0xf68)] || a0ag;
            if (b[oH(0x3fc)](x, a0af) && x !== a0ag)
                return v[oH(0xa44)](0x1a6)[oH(0x3c1)]({
                    'status': b[oH(0x88d)],
                    'code': b['LpcaU'],
                    'message': b[oH(0xd63)]
                });
            if (!Array[oH(0x9af)](w['ports']))
                return v[oH(0xa44)](0x1a6)['json']({
                    'status': b[oH(0x88d)],
                    'code': b[oH(0xcd8)],
                    'message': b[oH(0xe5b)]
                });
            a0an(x, w['ports']);
            const y = a0aY[oH(0xa73)](b[oH(0xbac)](a0ak));
            v[oH(0x3c1)]({
                'status': 'ok',
                'persisted': y,
                'scope': x,
                'runtime_ports': b[oH(0x4a9)](a0aj, x),
                'effective_ports': b[oH(0x835)](a0al, x)
            });
        }), g[o2(0x8c3)](b[o2(0xb13)], (u, v) => {
            const oI = o2, w = u[oI(0xb43)][oI(0xf68)] || '';
            if (w && b[oI(0x785)](w, a0af) && b[oI(0x3fc)](w, a0ag))
                return v['status'](0x1a6)['json']({
                    'status': oI(0x712),
                    'code': b['LpcaU'],
                    'message': b[oI(0xd63)]
                });
            for (const y of w ? [w] : [
                    a0af,
                    a0ag
                ]) {
                a0an(y, []);
            }
            const x = a0aY['saveProxyports'](b[oI(0xed2)](a0ak));
            v[oI(0x3c1)]({
                'status': 'ok',
                'persisted': x,
                'scope': b[oI(0xec2)](w, b[oI(0x5b2)]),
                'hub': {
                    'runtime_ports': a0aj(a0af),
                    'effective_ports': b['keEYG'](a0al, a0af)
                },
                'local': {
                    'runtime_ports': a0aj(a0ag),
                    'effective_ports': b['bNcqv'](a0al, a0ag)
                }
            });
        });
        const o = async (u, v) => {
            const oJ = o2, w = parseInt(u[oJ(0x6b3)]['port'], 0xa);
            if (!Number['isInteger'](w) || w < 0x1 || b[oJ(0xc85)](w, 0xffff))
                return v[oJ(0xa44)](0x194)[oJ(0x3c1)]({
                    'status': 'error',
                    'code': oJ(0x614),
                    'message': oJ(0x69d)[oJ(0x7b6)](u[oJ(0x6b3)][oJ(0xfad)])
                });
            const x = { ...u[oJ(0x3b2)] };
            for (const C of a0ae)
                delete x[C];
            const y = u[oJ(0xeec)] && u['socket'][oJ(0x37c)] || '';
            let z, A, B;
            try {
                const D = b[oJ(0x682)](a0at, {
                    'port': w,
                    'whitelist': a0al(a0ag),
                    'method': u[oJ(0xb10)],
                    'path': b[oJ(0x733)]('/', u['params'][0x0] || ''),
                    'query': u[oJ(0x1a3)][oJ(0x499)]('?') ? u[oJ(0x1a3)][oJ(0x234)](b[oJ(0x1035)](u['url']['indexOf']('?'), 0x1)) : '',
                    'headers': x,
                    'body': u[oJ(0x378)] || Buffer[oJ(0x46b)](0x0),
                    'maxBody': Math['max'](0x1, a0aG[oJ(0x93a)]),
                    'relayTimeout': b[oJ(0xfd0)](Math[oJ(0x9a4)](0x5, a0aG[oJ(0x5fa)]), 0x3e8),
                    'forwardedFor': y || undefined
                });
                ({
                    status: z,
                    headers: A,
                    res: B
                } = await b[oJ(0x16c)](a0au, u[oJ(0xb10)], D['url'], D[oJ(0x3b2)], u['body'] || Buffer['alloc'](0x0), Math[oJ(0x9a4)](0x5, a0aG['KISAMA_HUB_RELAY_TIMEOUT']) * 0x3e8));
            } catch (E) {
                const F = E && E['relayCode'] ? E['relayCode'] : b[oJ(0xeef)], G = b[oJ(0x318)](F, b[oJ(0xe63)]) ? 0x193 : F === b[oJ(0xffa)] ? 0x19d : 0x1f6;
                return v[oJ(0xa44)](G)['json']({
                    'status': b['pKipg'],
                    'code': F,
                    'message': b[oJ(0x38d)](String, E && E[oJ(0x4e2)] || E)[oJ(0x234)](0x0, 0x12c)
                });
            }
            v[oJ(0xa44)](z)[oJ(0x759)](b[oJ(0x7ac)](a0as, A))[oJ(0x88b)](), B['on'](b[oJ(0x88d)], () => {
                const oK = oJ;
                if (!v[oK(0x8df)])
                    v[oK(0xa60)]();
            }), B[oJ(0xe95)](v);
        };
        g['ws'](b['XxzxN'], a0ap), g['ws'](o2(0x932), a0ap), g['all'](b[o2(0xfde)], o), g[o2(0x416)](b['XxzxN'], o), g['ws'](b[o2(0x206)], a0ap), g['ws'](b['DMyTT'], a0ap), g[o2(0xd5d)](b['VXOWc'], (u, v) => {
            const oL = o2, w = j['list']();
            v[oL(0x3c1)]({
                'status': 'ok',
                'count': w[oL(0xc93)],
                'tunnels': w
            });
        }), g[o2(0xba7)](b['VXOWc'], async (u, v) => {
            const oM = o2;
            try {
                const w = a0cP(u['body']);
                let x = w['port'];
                (b[oM(0xd3d)](x, undefined) || x === null || b[oM(0xff5)](x, '')) && (x = a0aG[oM(0x6b7)]);
                const y = b['AgFbU'](Number, x);
                if (!Number[oM(0x6ea)](y) || b[oM(0x6af)](y, 0x1) || b[oM(0xc6a)](y, 0xffff))
                    return v['status'](0x1a6)[oM(0x3c1)]({
                        'status': b[oM(0x88d)],
                        'created': ![],
                        'port': x,
                        'message': b[oM(0xa3c)]
                    });
                const z = await j[oM(0x8e8)](y, b[oM(0xd44)](w[oM(0x103b)], !![]), b['mKNla'](w[oM(0x18d)], !![]) || b['sgEuS'](w[oM(0x18d)], 0x1) || b[oM(0x845)](String(w[oM(0x18d)])[oM(0xcdb)](), oM(0x2ce)), {
                    'source': 'api',
                    'shz': b[oM(0x524)](w['shz'], !![]) || b['wusCk'](w[oM(0x2e3)], 0x1) || b[oM(0xff5)](String(w[oM(0x2e3)])['toLowerCase'](), b[oM(0x6c9)]),
                    'shzName': b[oM(0xa3a)](w['shz_name'], undefined) || b[oM(0x845)](w['shz_name'], null) || b[oM(0xeb9)](w[oM(0x61e)], '') ? null : w[oM(0x61e)],
                    'shzKey': w['shz_key'] === undefined || b[oM(0xea3)](w[oM(0xe7a)], null) || b[oM(0xcf8)](w[oM(0xe7a)], '') ? null : w[oM(0xe7a)]
                });
                v[oM(0x3c1)]({
                    'status': 'ok',
                    'created': !![],
                    'tunnel_domain': z[oM(0xaf1)],
                    'port': z[oM(0xfad)],
                    'created_at': z[oM(0x1ed)],
                    'transport': z[oM(0xd19)],
                    'tunnel_status': z['status'] || b[oM(0x725)],
                    'last_error': z[oM(0x1c9)] ?? null,
                    'last_error_at': z[oM(0x589)] ?? null,
                    'consecutive_failures': z[oM(0x445)] || 0x0,
                    'shz_name': z[oM(0xd10)] ?? null,
                    'shz_url': z[oM(0xd10)] ? b[oM(0x18f)](b['WBGcg'], z[oM(0xd10)]) : null
                });
            } catch (A) {
                v['status'](A['status'] || 0x1f4)['json']({
                    'status': b['pKipg'],
                    'created': ![],
                    'port': A['port'] ?? null,
                    'message': A[oM(0x4e2)]
                });
            }
        }), g['delete'](b['VXOWc'], async (u, v) => {
            const oN = o2;
            try {
                const w = b['ynITY'](a0cP, u[oN(0x378)]), x = w[oN(0xfad)], y = b[oN(0x102f)](Number, x);
                if (b[oN(0x66d)](x, undefined) || x === null || b[oN(0xac5)](x, '') || !Number[oN(0x6ea)](y) || b[oN(0x755)](y, 0x1) || b[oN(0xc6a)](y, 0xffff))
                    return v['status'](0x1a6)['json']({
                        'status': b[oN(0x88d)],
                        'deleted': 0x0,
                        'port': b[oN(0x850)](x, null),
                        'message': b[oN(0xc5a)]
                    });
                const z = await j[oN(0x219)](y, w[oN(0xef3)]);
                if (b[oN(0x18e)](z[oN(0xa44)], 'ok'))
                    return v['json']({
                        'status': 'ok',
                        'deleted': z['deleted'],
                        'port': y,
                        'tunnels': z[oN(0xa22)]
                    });
                return v[oN(0xa44)](z[oN(0xa44)])['json']({
                    'status': b[oN(0x88d)],
                    'deleted': 0x0,
                    'port': y,
                    'message': z[oN(0x4e2)]
                });
            } catch (A) {
                v['status'](0x1f4)['json']({
                    'status': b[oN(0x88d)],
                    'deleted': 0x0,
                    'message': A[oN(0x4e2)]
                });
            }
        }), g['post'](b['MyupV'], async (u, v) => {
            const oO = o2;
            try {
                const w = a0cP(u[oO(0x378)]), x = w['port'], y = b[oO(0x1bc)](Number, x);
                if (x === undefined || b[oO(0x7ad)](x, null) || b['DQPuy'](x, '') || !Number['isInteger'](y) || b['sAnen'](y, 0x1) || b[oO(0xf3a)](y, 0xffff))
                    return v[oO(0xa44)](0x1a6)[oO(0x3c1)]({
                        'status': oO(0x712),
                        'bound': ![],
                        'port': b[oO(0x850)](x, null),
                        'message': oO(0xa13)
                    });
                const z = await j[oO(0xf53)](y, b[oO(0xaf8)](w[oO(0xef3)], undefined) || w[oO(0xef3)] === null || b[oO(0xb0f)](w[oO(0xef3)], '') ? null : w['tunnel_domain'], b[oO(0x687)](w[oO(0x61e)], undefined) || b[oO(0xc96)](w[oO(0x61e)], null) || w[oO(0x61e)] === '' ? null : w['shz_name'], b[oO(0xf69)](w[oO(0xe7a)], undefined) || b['KaPdS'](w['shz_key'], null) || b[oO(0x7ad)](w[oO(0xe7a)], '') ? null : w[oO(0xe7a)]);
                if (b[oO(0x9f3)](z['status'], 'ok'))
                    return v['json'](z);
                return v[oO(0xa44)](z[oO(0xa44)])[oO(0x3c1)]({
                    'status': b['pKipg'],
                    'bound': ![],
                    'port': y,
                    'message': z[oO(0x4e2)]
                });
            } catch (A) {
                v[oO(0xa44)](0x1f4)[oO(0x3c1)]({
                    'status': oO(0x712),
                    'bound': ![],
                    'message': A['message']
                });
            }
        }), g[o2(0x8c3)](b[o2(0x649)], async (u, v) => {
            const oP = o2;
            try {
                const w = a0cP(u[oP(0x378)]), x = w[oP(0xfad)], y = Number(x);
                if (b['zMNWT'](x, undefined) || x === null || b[oP(0xea3)](x, '') || !Number[oP(0x6ea)](y) || b['AAPAJ'](y, 0x1) || b[oP(0xf3a)](y, 0xffff))
                    return v[oP(0xa44)](0x1a6)[oP(0x3c1)]({
                        'status': b['pKipg'],
                        'bound': ![],
                        'port': b['XCjze'](x, null),
                        'message': b[oP(0xc5a)]
                    });
                const z = await j[oP(0xd64)](y, w[oP(0xef3)] === undefined || w[oP(0xef3)] === null || b[oP(0xda0)](w['tunnel_domain'], '') ? null : w[oP(0xef3)]);
                if (z['status'] === 'ok')
                    return v[oP(0x3c1)](z);
                return v[oP(0xa44)](z[oP(0xa44)])['json']({
                    'status': b[oP(0x88d)],
                    'bound': ![],
                    'port': y,
                    'message': z[oP(0x4e2)]
                });
            } catch (A) {
                v[oP(0xa44)](0x1f4)[oP(0x3c1)]({
                    'status': b[oP(0x88d)],
                    'bound': ![],
                    'message': A['message']
                });
            }
        }), a0R[o2(0x7a5)](b[o2(0x5d6)]), g['ws'](b['GHeyR'], async (u, v) => {
            const oQ = o2, w = v[oQ(0x6b3)][0x0];
            a0R['debug'](oQ(0x569)[oQ(0x7b6)](v['url'])), a0R[oQ(0x7a5)](oQ(0x929)[oQ(0x7b6)](w));
            const x = v[oQ(0xb43)][oQ(0xc4e)], y = v[oQ(0xb43)][oQ(0xee3)], z = b[oQ(0x69b)](v['query']['meta'], '1'), A = b[oQ(0xbe3)](v[oQ(0xb43)][oQ(0x467)], '1');
            a0R[oQ(0x7a5)](oQ(0x508)[oQ(0x7b6)](x));
            if (!x) {
                a0R[oQ(0x7a5)](oQ(0xc32)), u[oQ(0x403)](0x3f0, b[oQ(0xbd2)]);
                return;
            }
            if (y) {
                const C = a0aG[oQ(0x9b2)](), D = Buffer['from'](b[oQ(0x5e5)](String, y), b[oQ(0xd65)]), E = Buffer[oQ(0xc0a)](C, b[oQ(0xd65)]), F = b[oQ(0xcf8)](D['length'], E['length']) && a0k[oQ(0x7fb)](D, E);
                if (!F) {
                    a0R['warn']('[终端会话\x20'['concat'](x, oQ(0x28a))), u[oQ(0x403)](0x3f0, b[oQ(0x7c9)]);
                    return;
                }
            }
            const B = new a0d5();
            await B['startSession'](u, x, y, z, A);
        }), a0R[o2(0x7a5)](b['gyGKg']), a0aZ[o2(0xc35)]();
        const p = a0aY['getProxyports']();
        if (p[o2(0x4e7)][o2(0xc93)] || p[o2(0x184)][o2(0xc93)]) {
            if (p[o2(0x4e7)]['length'])
                b[o2(0xfc8)](a0an, a0af, p[o2(0x4e7)]);
            if (p[o2(0x184)][o2(0xc93)])
                b[o2(0x162)](a0an, a0ag, p['local']);
            a0R[o2(0x1028)](o2(0x42f)['concat'](p['hub']['length'], o2(0x3cf))[o2(0x7b6)](p['local']['length'], '\x20个'));
        }
        for (const u of a0aY[o2(0x742)]()) {
            l[o2(0x66f)](u);
        }
        a0R[o2(0x7a5)](o2(0xfcf));
        const q = g['listen'](a0aG[o2(0x6b7)], a0aG[o2(0x7e8)], () => {
            const oR = o2;
            a0R[oR(0x7a5)](oR(0x84a)[oR(0x7b6)](a0aG[oR(0xa2f)], oR(0x2f0))[oR(0x7b6)](a0aG['HOST'], ':')[oR(0x7b6)](a0aG[oR(0x6b7)])), a0R[oR(0x7a5)](b[oR(0xf85)]);
            (a0aG[oR(0x2c5)] === '1' || b[oR(0xa31)](a0aG[oR(0x2c5)], '2') && a0cV[oR(0x978)]()) && a0cV[oR(0x554)](j);
            for (const v of a0aY['getArgobinds']()) {
                j[oR(0x8e8)](v[oR(0xfad)], ![], ![], { 'source': b[oR(0xcdd)] })['then'](() => j['bind'](v[oR(0xfad)], null, v[oR(0x769)], v[oR(0xd05)] ?? null))['then'](w => {
                    const oS = oR;
                    w && b[oS(0x29b)](w[oS(0xa44)], 'ok') ? a0R[oS(0x1028)](oS(0xe18)['concat'](v[oS(0x769)], oS(0x1026))[oS(0x7b6)](v[oS(0xfad)], ')')) : a0R[oS(0x936)](oS(0xc76)[oS(0x7b6)](v[oS(0x769)], oS(0x1026))[oS(0x7b6)](v['port'], oS(0xc08))[oS(0x7b6)](w && w['message'], '),\x20条目保留'));
                })[oR(0x653)](w => a0R[oR(0x936)](oR(0xc76)[oR(0x7b6)](v[oR(0x769)], oR(0x1026))[oR(0x7b6)](v[oR(0xfad)], oR(0xc08))[oR(0x7b6)](w['message'], oR(0xa50))));
            }
            b[oR(0xa54)](a0aG[oR(0x2c5)], '3') && m && m[oR(0x8dc)]();
            for (const w of l) {
                const x = b['nBJJg'](String, w[oR(0x33a)] || '')[oR(0xc69)]()['toLowerCase']();
                if (k['get'](x)) {
                    a0R['warn'](oR(0x375)['concat'](x, '\x20与静态项\x20KNAME\x20冲突,\x20跳过\x20(kstore\x20条目保留)'));
                    continue;
                }
                const y = new a0cS(w[oR(0x4e7)], w[oR(0x33a)], a0aG[oR(0x6b7)], w[oR(0xb84)], i, b[oR(0x520)], w[oR(0x5c9)]);
                k[oR(0x358)][oR(0x759)](x, y), y['start'](), a0R[oR(0x1028)]('[KMODE3]\x20✅\x20已恢复动态注册项:\x20'[oR(0x7b6)](x, '\x20→\x20')['concat'](w[oR(0x4e7)]));
            }
            process[oR(0xf25)] === b[oR(0xcbf)] && typeof Bun === b[oR(0xb00)] && b[oR(0xa7c)](a0Q)['catch'](() => {
            });
        });
        process['on'](b[o2(0xcd9)], () => {
            const oT = o2;
            a0R[oT(0x7a5)](b[oT(0xd53)]), q[oT(0x403)](), process[oT(0x53c)](0x0);
        }), a0R[o2(0x7a5)](o2(0xef0));
    } catch (v) {
        a0R[o2(0x712)](b['KwDKX'], v), process['exit'](0x1);
    }
}
(require['main'] === module || require[a0db(0xeca)]?.[a0db(0x15f)]?.[a0db(0x499)](a0db(0xcfd))) && a0d7()['catch'](a0R['error']);
module[a0db(0x547)] = {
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