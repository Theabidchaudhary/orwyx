/* ==========================================================================
   HERO BROWSER MOCK-UP
   The tilted "your-channel.com" browser window on the right of the hero.
   It plays a looping story of four little website scenes, one per colour
   palette (orange, purple, green, blue):

     enter  (2.4 s)  scene builds in, progress bar runs along the top
     show   (1.6 s)
     cursor (0.9 s)  a cursor glides to the scene's call-to-action
     click  (0.5 s)  cursor presses (ring pulse)
     exit   (0.55 s) scene elements slide away, next scene + palette follow

   It also tilts in 3D following the mouse (spring physics) while the pointer
   is over the hero.
   ========================================================================== */
(function () {
  'use strict';

  var lib = window.OrwyxLib, h = lib.h, ease = lib.ease;
  var screen = document.querySelector('[data-js~="hero-screen"]');
  var tiltTarget = document.querySelector('[data-js~="hero-tilt"]');
  var glowLayer = document.querySelector('[data-js~="hero-glow"]');
  var heroSection = document.getElementById('start');
  if (!screen || !tiltTarget) return;

  /* ------------------------------------------------------------------------
     1. PALETTES — one per scene
     ------------------------------------------------------------------------ */
  var PALETTES = [
    { primary: ['#f97316', '#ef4444'], bgGradient: 'linear-gradient(160deg, rgba(249,115,22,0.30) 0%, #0d0f1e 50%, rgba(239,68,68,0.18) 100%)', ambientGlow: 'radial-gradient(ellipse at 30% 25%, rgba(249,115,22,0.45), transparent 60%)', outerGlow: 'radial-gradient(ellipse at 40% 40%, rgba(249,115,22,0.40), rgba(239,68,68,0.22) 45%, transparent 70%)' },
    { primary: ['#a855f7', '#ec4899'], bgGradient: 'linear-gradient(160deg, rgba(168,85,247,0.30) 0%, #0d0f1e 50%, rgba(236,72,153,0.18) 100%)', ambientGlow: 'radial-gradient(ellipse at 30% 25%, rgba(168,85,247,0.45), transparent 60%)', outerGlow: 'radial-gradient(ellipse at 40% 40%, rgba(168,85,247,0.40), rgba(236,72,153,0.22) 45%, transparent 70%)' },
    { primary: ['#10b981', '#14b8a6'], bgGradient: 'linear-gradient(160deg, rgba(16,185,129,0.30) 0%, #0d0f1e 50%, rgba(20,184,166,0.20) 100%)', ambientGlow: 'radial-gradient(ellipse at 30% 25%, rgba(16,185,129,0.45), transparent 60%)', outerGlow: 'radial-gradient(ellipse at 40% 40%, rgba(16,185,129,0.40), rgba(20,184,166,0.22) 45%, transparent 70%)' },
    { primary: ['#3b82f6', '#06b6d4'], bgGradient: 'linear-gradient(160deg, rgba(59,130,246,0.32) 0%, #0d0f1e 50%, rgba(6,182,212,0.20) 100%)', ambientGlow: 'radial-gradient(ellipse at 30% 25%, rgba(59,130,246,0.45), transparent 60%)', outerGlow: 'radial-gradient(ellipse at 40% 40%, rgba(59,130,246,0.40), rgba(6,182,212,0.22) 45%, transparent 70%)' }
  ];
  var CURSOR_TARGETS = [[50, 55], [35, 50], [55, 40], [40, 35]];   // % of screen, per scene
  var PHASE_MS = { enter: 2400, show: 1600, cursor: 900, click: 500, exit: 550 };
  var NEXT_PHASE = { enter: 'show', show: 'cursor', cursor: 'click', click: 'exit', exit: 'enter' };

  /* ------------------------------------------------------------------------
     2. SCENE BUILDING BLOCKS
     ------------------------------------------------------------------------ */
  var current = { reveals: [] };          // reveal wrappers of the scene being built

  // A wrapper that slides/fades its content in (and out again on exit)
  function Reveal(e) {
    var el = h('div', {
      className: e.className || '',
      style: { opacity: '0', transform: 'translateY(12px)' },
      children: e.children
    });
    el.animate(
      [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0px)' }],
      { duration: 450, delay: e.d * 1000, easing: 'ease-out', fill: 'both' }
    );
    current.reveals.push(el);
    return el;
  }

  // Plain div whose "animate" target is simply applied (colours, heights …)
  function motion(props) {
    var style = {};
    for (var k in (props.animate || {})) style[k] = props.animate[k];
    return h('div', { className: props.className, style: style, children: props.children });
  }

  // Entering scenes stagger their parts by 80 ms
  function delayFor(entering) {
    return function (i) { return entering ? 0.1 + 0.08 * i : 0; };
  }

  function MiniCard(e) {
    let { palette: t, grad: a } = e;
    return h('div', {
      className: "hero-mock__mini-card-part",
      children: [
        motion({
          className: "hero-mock__mini-card-part-2",
          animate: {
            background: `linear-gradient(135deg, ${t.primary[0]}55, ${t.primary[1]}55)`,
          },
          transition: { duration: 0.6 },
        }),
        h('div', {
          className: "hero-mock__mini-card-part-3",
        }),
        h('div', {
          className: "hero-mock__mini-card-part-4",
        }),
      ],
    });
  }
  function ListRow(e) {
    let { palette: t, grad: a } = e;
    return motion({
      className: "hero-mock__list-row-part",
      animate: {
        background: `linear-gradient(135deg, ${t.primary[0]}0a, transparent)`,
      },
      transition: { duration: 0.6 },
      children: [
        motion({
          className: "hero-mock__list-row-part-2",
          animate: { background: a() },
          transition: { duration: 0.6 },
        }),
        h('div', {
          className: "hero-mock__list-row-part-3",
          children: [
            h('div', {
              className: "hero-mock__list-row-part-4",
            }),
            h('div', {
              className: "hero-mock__list-row-part-5",
            }),
          ],
        }),
      ],
    });
  }


  var SCENES = [
      function (e) {
        let { palette: t, grad: a, entering: r, exiting: s } = e,
          l = delayFor(r);
        return h('div', {
          className: "hero-mock__list-row-part-6",
          children: [
            Reveal( {
              d: l(0),
              e: s,
              className: "hero-mock__list-row-part-7",
              children: [
                motion({
                  className: "hero-mock__list-row-part-8",
                  animate: { background: a() },
                  transition: { duration: 0.6 },
                }),
                h('div', {
                  className: "hero-mock__list-row-part-9",
                  children: [
                    h('div', {
                      className: "hero-mock__list-row-part-10",
                    }),
                    h('div', {
                      className: "hero-mock__list-row-part-10",
                    }),
                    h('div', {
                      className: "hero-mock__list-row-part-11",
                    }),
                  ],
                }),
              ],
            }),
            h('div', {
              className: "hero-mock__list-row-part-12",
              children: [
                h('div', {
                  className: "hero-mock__list-row-part-13",
                  children: [
                    Reveal( {
                      d: l(1),
                      e: s,
                      className: "hero-mock__list-row-part-14",
                    }),
                    Reveal( {
                      d: l(2),
                      e: s,
                      children: motion({
                        className: "hero-mock__list-row-part-15",
                        animate: { background: a(0.8) },
                        transition: { duration: 0.6 },
                      }),
                    }),
                    Reveal( {
                      d: l(3),
                      e: s,
                      className: "hero-mock__list-row-part-16",
                      children: [
                        h('div', {
                          className: "hero-mock__list-row-part-17",
                        }),
                        h('div', {
                          className: "hero-mock__list-row-part-18",
                        }),
                        h('div', {
                          className: "hero-mock__list-row-part-19",
                        }),
                      ],
                    }),
                    Reveal( {
                      d: l(4),
                      e: s,
                      children: motion({
                        className: "hero-mock__list-row-part-20",
                        animate: { background: a() },
                        transition: { duration: 0.6 },
                      }),
                    }),
                  ],
                }),
                Reveal( {
                  d: l(3),
                  e: s,
                  className: "hero-mock__list-row-part-21",
                  children: motion({
                    className: "hero-mock__list-row-part-22",
                    animate: {
                      background: `linear-gradient(135deg, ${t.primary[0]}20, ${t.primary[1]}12)`,
                    },
                    transition: { duration: 0.8 },
                  }),
                }),
              ],
            }),
            h('div', {
              className: "hero-mock__list-row-part-23",
              children: [0, 1, 2].map((e) =>
                Reveal(
                  {
                    d: l(5 + e),
                    e: s,
                    children: MiniCard( { palette: t, grad: a }),
                  },
                  e,
                ),
              ),
            }),
            h('div', {
              className: "hero-mock__list-row-part-24",
              children: [0, 1, 2].map((e) =>
                Reveal(
                  {
                    d: l(8 + e),
                    e: s,
                    className: "hero-mock__list-row-part-25",
                    children: ListRow( { palette: t, grad: a }),
                  },
                  e,
                ),
              ),
            }),
          ],
        });
      },
      function (e) {
        let { palette: t, grad: a, entering: r, exiting: s } = e,
          l = delayFor(r);
        return h('div', {
          className: "hero-mock__list-row-part-6",
          children: [
            Reveal( {
              d: l(0),
              e: s,
              className: "hero-mock__list-row-part-7",
              children: [
                motion({
                  className: "hero-mock__list-row-part-8",
                  animate: { background: a() },
                  transition: { duration: 0.6 },
                }),
                h('div', {
                  className: "hero-mock__list-row-part-9",
                  children: [
                    h('div', {
                      className: "hero-mock__list-row-part-10",
                    }),
                    h('div', {
                      className: "hero-mock__list-row-part-10",
                    }),
                  ],
                }),
              ],
            }),
            h('div', {
              className: "hero-mock__list-row-part-26",
              children: [
                Reveal( {
                  d: l(1),
                  e: s,
                  className: "hero-mock__list-row-part-27",
                }),
                Reveal( {
                  d: l(2),
                  e: s,
                  className: "hero-mock__list-row-part-28",
                }),
              ],
            }),
            h('div', {
              className: "hero-mock__list-row-part-29",
              children: [
                Reveal( {
                  d: l(3),
                  e: s,
                  className: "hero-mock__list-row-part-30",
                  children: motion({
                    className: "hero-mock__list-row-part-31",
                    animate: {
                      background: `linear-gradient(135deg, ${t.primary[0]}18, ${t.primary[1]}12)`,
                    },
                    transition: { duration: 0.8 },
                  }),
                }),
                h('div', {
                  className: "hero-mock__list-row-part-32",
                  children: [
                    Reveal( {
                      d: l(4),
                      e: s,
                      className: "hero-mock__list-row-part-25",
                      children: motion({
                        className: "hero-mock__list-row-part-33",
                        animate: {
                          background: `linear-gradient(135deg, ${t.primary[1]}15, ${t.primary[0]}10)`,
                        },
                        transition: { duration: 0.8 },
                      }),
                    }),
                    Reveal( {
                      d: l(5),
                      e: s,
                      className: "hero-mock__list-row-part-25",
                      children: motion({
                        className: "hero-mock__list-row-part-33",
                        animate: {
                          background: `linear-gradient(225deg, ${t.primary[0]}18, ${t.primary[1]}10)`,
                        },
                        transition: { duration: 0.8 },
                      }),
                    }),
                  ],
                }),
              ],
            }),
            h('div', {
              className: "hero-mock__list-row-part-34",
              children: [
                Reveal( {
                  d: l(6),
                  e: s,
                  children: motion({
                    className: "hero-mock__list-row-part-35",
                    animate: { background: a() },
                    transition: { duration: 0.6 },
                  }),
                }),
                Reveal( {
                  d: l(7),
                  e: s,
                  className: "hero-mock__list-row-part-36",
                  children: [
                    [0, 1, 2].map((e) =>
                      motion(
                        {
                          className: "hero-mock__list-row-part-37",
                          animate: {
                            background: `linear-gradient(135deg, ${t.primary[e % 2]}35, ${t.primary[(e + 1) % 2]}25)`,
                          },
                          transition: { duration: 0.6 },
                        },
                        e,
                      ),
                    ),
                    h('div', {
                      className: "hero-mock__list-row-part-38",
                    }),
                  ],
                }),
              ],
            }),
            h('div', {
              className: "hero-mock__list-row-part-39",
              children: [0, 1, 2, 3].map((e) =>
                Reveal(
                  {
                    d: l(8 + e),
                    e: s,
                    children: motion({
                      className: "hero-mock__list-row-part-40",
                      animate: {
                        background: `linear-gradient(${135 + 30 * e}deg, ${t.primary[e % 2]}14, ${t.primary[(e + 1) % 2]}08)`,
                      },
                      transition: { duration: 0.6 },
                    }),
                  },
                  e,
                ),
              ),
            }),
          ],
        });
      },
      function (e) {
        let { palette: t, grad: a, entering: r, exiting: s } = e,
          l = delayFor(r);
        return h('div', {
          className: "hero-mock__list-row-part-41",
          children: [
            Reveal( {
              d: l(0),
              e: s,
              className: "hero-mock__list-row-part-42",
              children: [
                motion({
                  className: "hero-mock__list-row-part-43",
                  animate: { background: a() },
                  transition: { duration: 0.6 },
                }),
                [0, 1, 2, 3, 4, 5, 6].map((e) =>
                  h('div',
                    {
                      className: "hero-mock__list-row-part-44" + (1 === e ? "hero-mock__bar-hi" : "hero-mock__bar-lo"),
                    },
                    e,
                  ),
                ),
                h('div', {
                  className: "hero-mock__list-row-part-45",
                  children: [
                    h('div', {
                      className: "hero-mock__list-row-part-46",
                    }),
                    h('div', {
                      className: "hero-mock__list-row-part-47",
                    }),
                  ],
                }),
              ],
            }),
            h('div', {
              className: "hero-mock__list-row-part-48",
              children: [
                Reveal( {
                  d: l(1),
                  e: s,
                  className: "hero-mock__list-row-part-49",
                }),
                h('div', {
                  className: "hero-mock__list-row-part-50",
                  children: [0, 1, 2].map((e) =>
                    Reveal(
                      {
                        d: l(2 + e),
                        e: s,
                        children: motion({
                          className: "hero-mock__list-row-part-51",
                          animate: {
                            background: `linear-gradient(135deg, ${t.primary[e % 2]}12, transparent)`,
                          },
                          transition: { duration: 0.6 },
                          children: [
                            motion({
                              className: "hero-mock__list-row-part-52",
                              animate: { background: a() },
                              transition: { duration: 0.6 },
                            }),
                            h('div', {
                              className: "hero-mock__list-row-part-53",
                            }),
                          ],
                        }),
                      },
                      e,
                    ),
                  ),
                }),
                h('div', {
                  className: "hero-mock__list-row-part-54",
                  children: [
                    Reveal( {
                      d: l(5),
                      e: s,
                      className: "hero-mock__list-row-part-55",
                      children: motion({
                        className: "hero-mock__list-row-part-56",
                        animate: {
                          background: `linear-gradient(180deg, ${t.primary[0]}12, transparent)`,
                        },
                        transition: { duration: 0.8 },
                        children: h('div', {
                          className: "hero-mock__list-row-part-57",
                          children: [
                            40, 65, 50, 80, 35, 70, 55, 45, 75,
                          ].map((e, t) =>
                            motion(
                              {
                                className: "hero-mock__list-row-part-58",
                                animate: {
                                  height: `${e}%`,
                                  background: a(),
                                },
                                transition: {
                                  duration: 0.6,
                                  delay: 0.05 * t,
                                },
                              },
                              t,
                            ),
                          ),
                        }),
                      }),
                    }),
                    Reveal( {
                      d: l(6),
                      e: s,
                      className: "hero-mock__list-row-part-59",
                      children: [0, 1, 2, 3].map((e) =>
                        h('div',
                          {
                            className: "hero-mock__list-row-part-60",
                            children: [
                              motion({
                                className: "hero-mock__list-row-part-61",
                                animate: {
                                  background: `${t.primary[e % 2]}55`,
                                },
                                transition: { duration: 0.6 },
                              }),
                              h('div', {
                                className: "hero-mock__list-row-part-3",
                                children: [
                                  h('div', {
                                    className: "hero-mock__list-row-part-62",
                                  }),
                                  h('div', {
                                    className: "hero-mock__list-row-part-63",
                                  }),
                                ],
                              }),
                            ],
                          },
                          e,
                        ),
                      ),
                    }),
                  ],
                }),
                h('div', {
                  className: "hero-mock__list-row-part-64",
                  children: [0, 1, 2].map((e) =>
                    Reveal(
                      {
                        d: l(7 + e),
                        e: s,
                        className: "hero-mock__list-row-part-25",
                        children: ListRow( { palette: t, grad: a }),
                      },
                      e,
                    ),
                  ),
                }),
              ],
            }),
          ],
        });
      },
      function (e) {
        let { palette: t, grad: a, entering: r, exiting: s } = e,
          l = delayFor(r);
        return h('div', {
          className: "hero-mock__list-row-part-6",
          children: [
            Reveal( {
              d: l(0),
              e: s,
              className: "hero-mock__list-row-part-7",
              children: [
                motion({
                  className: "hero-mock__list-row-part-8",
                  animate: { background: a() },
                  transition: { duration: 0.6 },
                }),
                h('div', {
                  className: "hero-mock__list-row-part-9",
                  children: [
                    h('div', {
                      className: "hero-mock__list-row-part-10",
                    }),
                    h('div', {
                      className: "hero-mock__list-row-part-10",
                    }),
                    h('div', {
                      className: "hero-mock__list-row-part-11",
                    }),
                  ],
                }),
              ],
            }),
            h('div', {
              className: "hero-mock__list-row-part-65",
              children: [
                Reveal( {
                  d: l(1),
                  e: s,
                  className: "hero-mock__list-row-part-30",
                  children: motion({
                    className: "hero-mock__list-row-part-66",
                    animate: {
                      background: `linear-gradient(135deg, ${t.primary[0]}18, ${t.primary[1]}10)`,
                    },
                    transition: { duration: 0.8 },
                    children: [
                      motion({
                        className: "hero-mock__list-row-part-67",
                        animate: {
                          background: `linear-gradient(135deg, ${t.primary[0]}35, ${t.primary[1]}25)`,
                        },
                        transition: { duration: 0.6 },
                      }),
                      motion({
                        className: "hero-mock__list-row-part-68",
                        animate: {
                          background: `linear-gradient(135deg, ${t.primary[1]}20, ${t.primary[0]}15)`,
                        },
                        transition: { duration: 0.6 },
                      }),
                    ],
                  }),
                }),
                h('div', {
                  className: "hero-mock__list-row-part-69",
                  children: [
                    Reveal( {
                      d: l(2),
                      e: s,
                      className: "hero-mock__list-row-part-70",
                    }),
                    Reveal( {
                      d: l(3),
                      e: s,
                      className: "hero-mock__list-row-part-71",
                    }),
                    Reveal( {
                      d: l(4),
                      e: s,
                      children: motion({
                        className: "hero-mock__list-row-part-72",
                        animate: { background: a() },
                        transition: { duration: 0.6 },
                      }),
                    }),
                    Reveal( {
                      d: l(5),
                      e: s,
                      className: "hero-mock__list-row-part-73",
                      children: [
                        h('div', {
                          className: "hero-mock__list-row-part-74",
                        }),
                        h('div', {
                          className: "hero-mock__list-row-part-75",
                        }),
                      ],
                    }),
                    Reveal( {
                      d: l(6),
                      e: s,
                      children: motion({
                        className: "hero-mock__list-row-part-76",
                        animate: { background: a() },
                        transition: { duration: 0.6 },
                      }),
                    }),
                    Reveal( {
                      d: l(7),
                      e: s,
                      className: "hero-mock__list-row-part-77",
                      children: [
                        [0, 1, 2].map((e) =>
                          motion(
                            {
                              className: "hero-mock__list-row-part-78",
                              animate: {
                                background: `linear-gradient(135deg, ${t.primary[e % 2]}35, ${t.primary[(e + 1) % 2]}25)`,
                              },
                              transition: { duration: 0.6 },
                            },
                            e,
                          ),
                        ),
                        h('div', {
                          className: "hero-mock__list-row-part-79",
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            h('div', {
              className: "hero-mock__list-row-part-80",
              children: [0, 1, 2, 3].map((e) =>
                Reveal(
                  {
                    d: l(8 + e),
                    e: s,
                    children: motion({
                      className: "hero-mock__list-row-part-81",
                      animate: {
                        background: `linear-gradient(${135 + 30 * e}deg, ${t.primary[e % 2]}15, ${t.primary[(e + 1) % 2]}08)`,
                      },
                      transition: { duration: 0.6 },
                    }),
                  },
                  e,
                ),
              ),
            }),
            h('div', {
              className: "hero-mock__list-row-part-82",
              children: Reveal( {
                d: l(12),
                e: s,
                className: "hero-mock__list-row-part-83",
                children: [
                  h('div', {
                    className: "hero-mock__list-row-part-84",
                    children: [
                      h('div', {
                        className: "hero-mock__list-row-part-85",
                      }),
                      h('div', {
                        className: "hero-mock__list-row-part-85",
                      }),
                      h('div', {
                        className: "hero-mock__list-row-part-86",
                      }),
                    ],
                  }),
                  motion({
                    className: "hero-mock__list-row-part-87",
                    animate: { background: `${t.primary[0]}30` },
                    transition: { duration: 0.6 },
                  }),
                ],
              }),
            }),
          ],
        });
      },
    ];

  /* ------------------------------------------------------------------------
     3. CONTROLLER — phases, cursor, progress bar, palette transitions
     ------------------------------------------------------------------------ */
  screen.innerHTML = '';
  var root = h('div', { className: 'hero-mock__list-row-root' });
  screen.appendChild(root);

  var idx = 0, phase = 'enter';
  var bgLayer = h('div', { className: 'hero-mock__list-row-bg-layer', style: { background: PALETTES[0].bgGradient } });
  var ambient = h('div', { className: 'hero-mock__list-row-ambient', style: { background: PALETTES[0].ambientGlow } });
  var sceneHost = h('div', { className: 'hero-mock__list-row-bg-layer', style: { display: 'contents' } });
  root.appendChild(bgLayer);
  root.appendChild(ambient);
  root.appendChild(sceneHost);
  if (glowLayer) glowLayer.style.background = PALETTES[0].outerGlow;

  function gradFor(p) {
    return function (alpha) {
      alpha = alpha === undefined ? 1 : alpha;
      var a = alpha === 1 ? '' : Math.round(255 * alpha).toString(16).padStart(2, '0');
      return 'linear-gradient(to right, ' + p.primary[0] + a + ', ' + p.primary[1] + a + ')';
    };
  }

  /* ---- scene mount / unmount ------------------------------------------- */
  var sceneEl = null, sceneFirst = true;

  function mountScene(i, first) {
    var wrap = h('div', { className: 'hero-mock__list-row-bg-layer', style: { opacity: '0', transform: 'translateY(6px) scale(0.96)' } });
    current = { reveals: [] };
    var p = PALETTES[i];
    wrap.appendChild(SCENES[i]({ palette: p, grad: gradFor(p), entering: true, exiting: false }));
    wrap.__reveals = current.reveals;
    var delay = first ? 200 : 1000;
    wrap.animate([{ transform: 'translateY(6px) scale(0.96)' }, { transform: 'translateY(0px) scale(1)' }],
      { duration: 850, delay: delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' });
    wrap.animate([{ opacity: 0 }, { opacity: 1 }],
      { duration: 700, delay: delay, easing: 'ease-out', fill: 'both' });
    sceneHost.parentNode.insertBefore(wrap, sceneHost);
    sceneEl = wrap;
    sceneFirst = first;
  }

  function swapScene(nextIdx) {
    var old = sceneEl, oldDelay = sceneFirst ? 200 : 1000;
    var done = oldDelay + 850;                           // longest exit animation
    old.animate([{ transform: 'translateY(0px) scale(1)' }, { transform: 'scale(1.015)' }],
      { duration: 850, delay: oldDelay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    old.animate([{ opacity: 1 }, { opacity: 0 }],
      { duration: 700, delay: oldDelay, easing: 'ease-out', fill: 'forwards' });
    setTimeout(function () {                             // wait for exit, then mount next
      old.remove();
      mountScene(nextIdx, false);
    }, done);
  }

  /* ---- progress bar (only while phase = enter) ------------------------- */
  var bar = null;
  function showBar(p) {
    bar = h('div', {
      className: 'hero-mock__show-bar-part',
      style: { background: 'linear-gradient(to right, ' + p.primary[0] + ', ' + p.primary[1] + ')', width: '0%', opacity: '1' }
    });
    ambient.parentNode.insertBefore(bar, ambient);
    bar.animate([{ width: '0%' }, { width: '80%' }], { duration: 2000, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
  }
  function hideBar() {
    if (!bar) return;
    var b = bar; bar = null;
    var a = b.animate([{ width: '80%', opacity: 1 }, { width: '100%', opacity: 0 }],
      { duration: 2000, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    a.onfinish = function () { b.remove(); };
  }

  /* ---- cursor ---------------------------------------------------------- */
  var cursor = null;
  var CURSOR_EASE = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';
  function showCursor() {
    var t = CURSOR_TARGETS[idx];
    cursor = h('div', {
      className: 'hero-mock__show-cursor-part',
      style: { opacity: '0', left: '85%', top: '88%' },
      children: h('svg', {
        width: '20', height: '20', viewBox: '0 0 24 24', fill: 'none',
        className: 'hero-mock__show-cursor-part-2'
      })
    });
    cursor.firstChild.innerHTML = '<path d="M5 3L19 12L12 13L9 20L5 3Z" fill="white" stroke="rgba(255,255,255,0.8)" stroke-width="1" stroke-linejoin="round"/>';
    root.appendChild(cursor);
    cursor.animate([{ opacity: 0, left: '85%', top: '88%' }, { opacity: 1, left: t[0] + '%', top: t[1] + '%' }],
      { duration: 700, easing: CURSOR_EASE, fill: 'forwards' });
  }
  function pressCursor() {
    if (!cursor) return;
    var t = CURSOR_TARGETS[idx];
    cursor.getAnimations().forEach(function (a) { a.commitStyles(); a.cancel(); });
    cursor.style.opacity = '1'; cursor.style.left = t[0] + '%'; cursor.style.top = t[1] + '%';
    cursor.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.85)' }], { duration: 150, easing: 'ease-out', fill: 'forwards' });
    var ring = h('div', { className: 'hero-mock__press-cursor-ring' });
    cursor.appendChild(ring);
    ring.animate([{ transform: 'scale(0.3)', opacity: 0.7 }, { transform: 'scale(1.6)', opacity: 0 }],
      { duration: 400, easing: 'ease-out', fill: 'forwards' });
  }
  function hideCursor() {
    if (!cursor) return;
    var c = cursor; cursor = null;
    var a = c.animate([{ opacity: 1, transform: 'scale(0.85)' }, { opacity: 0, transform: 'scale(0.7)' }],
      { duration: 150, easing: 'ease-out', fill: 'forwards' });
    a.onfinish = function () { c.remove(); };
  }

  /* ---- shimmer sweep (starts from the second scene on) ------------------ */
  var shimmer = null;
  function sweep() {
    if (shimmer) shimmer.remove();
    shimmer = h('div', {
      className: 'hero-mock__sweep-part',
      style: { background: 'linear-gradient(105deg, transparent 25%, rgba(255,255,255,0.10) 40%, rgba(255,255,255,0.24) 50%, rgba(255,255,255,0.10) 60%, transparent 75%)', transform: 'translateX(120%)' }
    });
    root.appendChild(shimmer);
    shimmer.animate([{ transform: 'translateX(120%)' }, { transform: 'translateX(-120%)' }],
      { duration: 2000, delay: 100, easing: 'ease-in-out', fill: 'both' });
  }

  /* ---- phase machine ---------------------------------------------------- */
  function setPhase(next) {
    var prev = phase;
    phase = next;
    if (prev === 'enter') hideBar();
    if (next === 'enter') showBar(PALETTES[idx]);
    if (next === 'cursor') showCursor();
    if (next === 'click') pressCursor();
    if (next === 'exit') {
      hideCursor();
      ((sceneEl && sceneEl.__reveals) || []).forEach(function (el) {
        el.animate([{ opacity: 1, transform: 'translateY(0px)' }, { opacity: 0, transform: 'translateY(-8px)' }],
          { duration: 300, easing: 'ease-out', fill: 'forwards' });
      });
    }
    setTimeout(finishPhase, PHASE_MS[next]);
  }

  function finishPhase() {
    if (phase === 'exit') {                          // scene finished → next palette + scene
      idx = (idx + 1) % PALETTES.length;
      var p = PALETTES[idx];
      lib.tween(bgLayer, 'background', p.bgGradient, 1200);
      lib.tween(ambient, 'background', p.ambientGlow, 1000);
      if (glowLayer) lib.tween(glowLayer, 'background', p.outerGlow, 1500);
      swapScene(idx);
      sweep();
    }
    setPhase(NEXT_PHASE[phase]);
  }

  /* ---- start: first scene right away, phases begin 0.4 s later ---------- */
  mountScene(0, true);
  setTimeout(function () {
    showBar(PALETTES[0]);
    setTimeout(finishPhase, PHASE_MS.enter);
  }, 400);

  /* ------------------------------------------------------------------------
     4. MOUSE TILT — spring-driven 3D rotation of the browser window
     ------------------------------------------------------------------------ */
  (function tilt() {
    var rx = 4, ry = -8;
    var springOpts = { stiffness: 120, damping: 20, mass: 0.8 };
    function apply() {
      tiltTarget.style.transform = 'perspective(1200px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
    }
    var sx = lib.Spring(4, springOpts, function (v) { rx = v; apply(); });
    var sy = lib.Spring(-8, springOpts, function (v) { ry = v; apply(); });
    var box = tiltTarget.parentElement;
    var sectionBottom = null, raf = 0;

    function measure() {
      if (heroSection) sectionBottom = heroSection.getBoundingClientRect().bottom + window.scrollY;
    }
    function onMove(e) {
      if (sectionBottom !== null && e.clientY + window.scrollY > sectionBottom) { sx.set(4); sy.set(-8); return; }
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        var r = box.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var nx = (e.clientX - cx) / (r.width / 2), ny = (e.clientY - cy) / (r.height / 2);
        sx.set(-(10 * ny));
        sy.set(12 * nx);
      });
    }
    lib.idle(function () {
      measure();
      window.addEventListener('mousemove', onMove, { passive: true });
      window.addEventListener('scroll', measure, { passive: true });
      window.addEventListener('resize', measure);
    }, 250);
  })();
})();
