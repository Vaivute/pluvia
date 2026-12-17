// Print press for Pluvia. All compositions are specified in a 1000-unit square.
// The score supplies precipitation, wind, paper tooth and a repeatable register.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { days, at } from './dist/days.mjs';
import { random } from './score.mjs';
const { createCanvas, Path2D, loadImage } = createRequire(import.meta.url)('@napi-rs/canvas');
const W = 1320,
  PI = Math.PI,
  tau = PI * 2;
const K = '#11131b',
  P = '#fff3d9',
  R = '#fe391f',
  B = '#193cd3',
  G = '#00835c',
  Y = '#ffbf15',
  L = '#dcfc35',
  V = '#ba9aff',
  M = '#ff76b2',
  N = '#171339',
  A = '#78e7dd';
const land = days.filter((d) => d.style !== 'Skies');
const only = process.argv.slice(2);
for (const d of land) {
  if (only.length && !only.includes(d.id)) continue;
  const board = createCanvas(W, W),
    c = board.getContext('2d'),
    rand = random(d.seed);
  c.scale(W / 1000, W / 1000);
  const drop = (x) => at(d, x);
  const rect = (a, x = 0, y = 0, w = 1000, h = 1000) => {
    c.fillStyle = a;
    c.fillRect(x, y, w, h);
  };
  const oval = (a, x, y, rx, ry = rx, r = 0) => {
    c.fillStyle = a;
    c.beginPath();
    c.ellipse(x, y, rx, ry, r, 0, tau);
    c.fill();
  };
  const shape = (a, path) => {
    c.fillStyle = a;
    c.fill(new Path2D(path));
  };
  const line = (a, z, path) => {
    c.lineWidth = z;
    c.strokeStyle = a;
    c.stroke(new Path2D(path));
  };
  function stroke(a, width, points) {
    c.beginPath();
    for (const [k, [x, y]] of points.entries()) {
      if (k) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.lineWidth = width;
    c.strokeStyle = a;
    c.stroke();
  }
  function spin(x, y, t, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(t);
    fn();
    c.restore();
  }
  function mask(path, fn) {
    c.save();
    c.clip(new Path2D(path));
    fn();
    c.restore();
  }
  const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${r * -2} 0`;
  const points = (count, f) => Array.from({ length: count }, (_, i) => f(i));
  const row = (n, f) => {
    for (let i = 0; i < n; i++) f(i);
  };
  const petal = (a, x, y, len, width, angle) =>
    spin(x, y, angle, () =>
      shape(a, `M0 0 Q${width * -1.27} ${-len * 0.46} 0 ${-len} Q${width * 1.15} ${-len * 0.4} 0 0Z`),
    );
  function flower(a, x, y, arms, r, rise, angle = 0) {
    const p = new Path2D();
    for (let i = 0; i <= 720; i++) {
      const t = (tau * i) / 720,
        rr =
          r * (1 + rise * Math.cos(t * arms + angle) + 0.038 * Math.sin(3 * t + 0.55) + 0.02 * Math.sin(9 * t));
      const u = x + rr * Math.cos(t),
        v = y + rr * Math.sin(t);
      if (i === 0) p.moveTo(u, v);
      else p.lineTo(u, v);
    }
    c.fillStyle = a;
    c.fill(p);
  }
  switch (d.id) {
    case 'break': {
      rect(P);
      oval(R, 642, 354, 281);
      shape(K, 'M0 0H244V135H390V270H530V405H671V540H810V675H1000V1010H0Z');
      shape(B, 'M0 1000V254A746 746 0 0 0 746 1000Z');
      row(9, (i) => {
        let y = 580 + i * 48;
        line(P, 16, `M -15 ${y}H259 Q318 ${y} 358 ${y - 29}L${905 + i * 26} ${-20 + i * 17}`);
      });
      break;
    }
    case 'bloom': {
      rect('#f45134');
      oval('#ffb7ce', 897, 780, 465);
      shape(N, 'M0 0H489Q245 217 332 390Q463 667 0 720Z');
      flower('#ffb8cc', 494, 488, 9, 307, 0.31, 0.8);
      flower('#ffb8cc', 204, 792, 6, 147, 0.28, 0.7);
      flower(B, 500, 487, 8, 219, 0.35, 0.4);
      oval('#ffdd31', 497, 483, 85, 92, -0.4);
      row(5, (i) => oval(N, 460 + i * 23, 464 + 12 * Math.sin(i * 1.6), 7, 15, 0.5));
      shape(
        G,
        'M822 1060Q577 861 675 745Q765 642 788 808Q841 651 1020 622Q988 749 894 814Q1022 809 1040 881Q830 888 822 1060Z',
      );
      break;
    }
    case 'echo': {
      rect('#ff6839');
      const hatch = (a, b, t) =>
        spin(500, 500, t, () => {
          rect(a, -900, -900, 1800, 1800);
          row(61, (i) => rect(b, -910 + i * 30, -850, 14, 1700));
        });
      hatch(K, P, -0.54);
      mask(circle(525, 504, 401), () => {
        rect(B);
        row(30, (i) => {
          c.beginPath();
          c.arc(525, 504, 12 + 15 * i, 0, tau);
          c.lineWidth = 7;
          c.strokeStyle = '#a0e6ff';
          c.stroke();
        });
      });
      mask(circle(404, 394, 221), () => hatch(R, '#ffac7b', 0.52));
      oval(K, 625, 620, 108);
      oval('#ffc51d', 625, 620, 50);
      break;
    }
    case 'tubes': {
      rect('#ffb817');
      spin(475, 510, -0.48, () => {
        row(5, (i) => {
          const x = 245 * (i - 2);
          const y = [70, -150, -320, -35, 230][i];
          const color = [P, K, '#ed4028', B, K][i];
          rect(color, x - 106, y, 212, 1140);
          oval(color, x, y, 106);
          oval(color, x, y - 280, 106);
          oval('#ffb817', x, y, 37);
        });
      });
      break;
    }
    case 'wings': {
      rect('#9bc6fc');
      oval(P, 479, 433, 359);
      function bird(x, y, r, s, a) {
        spin(x, y, r, () => {
          c.scale(s, s);
          shape(
            a,
            'M-348 -58 Q-98 -82 0 41 Q87 -113 326 -151 Q250 -31 103 45 Q45 83 44 173 L-24 112 Q-215 92 -348 -58Z',
          );
        });
      }
      bird(312, 207, -0.42, 0.87, B);
      bird(559, 442, 0.27, 1.21, K);
      bird(391, 683, -0.22, 0.92, R);
      bird(780, 833, -0.51, 0.63, B);
      break;
    }
    case 'wake': {
      rect('#161334');
      oval('#ff7534', 532, 370, 302);
      for (let i = 0; i < 22; i++) {
        const y = 394 + i * 32,
          am = 17 + i * 1.8;
        const path = points(141, (k) => {
          let x = k * 8 - 40;
          return [
            x,
            y + am * Math.sin(x / 100 + 1.2 + i * 0.31) + 34 * Math.sin(x / 279 + i * 0.19) + 8 * drop(k / 140),
          ];
        });
        stroke(N, 44, path);
        stroke(i % 4 === 0 ? '#ffbb74' : '#8eabff', 13 + 9 * Math.cos(i * 0.45), path);
      }
      break;
    }
    case 'arch': {
      rect('#f8adbc');
      rect('#f55829', 0, 532, 1000, 468);
      const arch = (a, x, y, r) => {
        oval(a, x, y, r);
        rect(a, x - r, y, 2 * r, 1100);
      };
      arch('#fcda42', 295, 359, 281);
      arch('#971d32', 335, 376, 192);
      arch(K, 385, 454, 142);
      rect('#ef772d', 0, 753, 650, 300);
      shape('#55215a', 'M0 753H528L110 1000H0Z');
      arch('#2328b7', 870, 526, 279);
      arch(P, 933, 551, 208);
      arch('#f598aa', 971, 592, 156);
      oval(R, 780, 137, 91);
      break;
    }
    case 'tangle': {
      rect('#f4dd96');
      function leaf(x, y, len, angle, a, b) {
        spin(x, y, angle, () => {
          c.scale(len / 500, len / 500);
          shape(
            a,
            'M0 0 C-27 -42 -119 -62 -118 -156 Q-104 -183 -38 -146 Q-198 -294 -128 -302 Q-66 -285 -33 -238 Q-139 -445 0 -505 Q107 -427 45 -298 Q109 -366 132 -326 Q154 -282 32 -175 Q156 -252 104 -114 Q67 -33 0 0',
          );
          line(b, 7, 'M0 66 Q-28 -167 4 -457');
        });
      }
      leaf(79, 509, 587, 0.31, G, P);
      leaf(315, 284, 404, 0.512, '#124a42', P);
      leaf(670, 412, 529, 0.65, '#154544', P);
      leaf(437, 726, 501, 0.25, B, P);
      leaf(895, 839, 491, -0.22, G, P);
      leaf(307, 1060, 528, -0.62, K, P);
      leaf(579, 1103, 407, 0.21, '#0f8555', P);
      [
        [182, 493],
        [738, 63],
        [727, 765],
      ].forEach(([x, y]) => {
        flower(R, x, y, 5, 96, 0.2);
        oval(Y, x, y, 29);
      });
      break;
    }
    case 'pulse': {
      rect(K);
      const colors = ['#ff7cac', '#ff7cac', K, '#f34331', '#ff581b'];
      const band = (y, offset) =>
        points(141, (j) => {
          const x = j * 8 - 40,
            dx = (x - 500) / 368,
            dy = (y - 500) / 497;
          const distortion = 225 * Math.exp(-dx * dx - dy * dy) * Math.sin(dy * 4 + dx * 1.68);
          return [x, y + offset + distortion * 0.66];
        });
      for (let i = -2; i < 30; i++) {
        stroke(colors[(i + 5) % 5], 22, band(i * 42, 0));
        stroke('#f1d2fd', 4, band(i * 42, 4));
      }
      break;
    }
    case 'mobile': {
      rect(P);
      line(
        K,
        9,
        'M480 -20 L480 341 M135 181 L936 417 M224 206 L224 666 M674 337 L674 617 M425 704 L893 538 M462 698 L462 901 M874 541 L874 854',
      );
      oval(R, 244, 454, 223, 104, -0.47);
      oval(B, 783, 272, 101, 178, -0.7);
      oval(K, 160, 732, 109, 98, 0.5);
      oval(Y, 661, 675, 121, 74, 0.45);
      oval('#297758', 482, 887, 167, 53, 0.4);
      oval(R, 875, 851, 62);
      break;
    }
    case 'stone': {
      rect('#173adc');
      shape(P, 'M15 921Q12 765 85 613T294 481Q454 510 458 702Q432 940 203 973Q19 1011 15 921Z');
      shape('#11131a', 'M65 311Q3 61 230 39T522 135Q602 337 341 405T65 311Z');
      shape('#ff5426', 'M611 565Q522 531 548 339T807 26Q984 -2 931 212T611 565Z');
      shape(Y, 'M567 667Q733 512 922 527Q980 536 966 742Q960 956 690 952Q460 997 567 667');
      oval('#efa8c6', 373, 515, 136, 80, 0.4);
      oval(G, 868, 365, 108, 64, -0.83);
      oval('#141721', 515, 879, 62, 114, 0.62);
      break;
    }
    case 'flare': {
      rect('#ffb3cf');
      const x = 394,
        y = 627;
      row(44, (i) =>
        spin(x, y, (i * tau) / 44, () => {
          const size = 0.021 + (0.084 * (1 + Math.sin((i * tau) / 44))) / 2;
          shape(i % 2 ? '#fa4e26' : '#bd2034', `M0 0L1400 0L1400 ${1400 * size}Z`);
        }),
      );
      oval('#ffed45', x, y, 202);
      shape('#f8532e', `M${x - 202} ${y}a202 202 0 0 0 404 0Z`);
      row(5, (i) => rect('#ffed45', x - 191 + i * 20, y + 27 + i * 32, 372 - 40 * i, 7));
      break;
    }

    case 'slant': {
      rect('#093bcc');
      oval('#f75425', 401, 373, 338);
      spin(500, 500, 0.49, () => {
        row(18, (i) => {
          const x = i * 83 - 685;
          rect(i < 7 ? P : K, x, -824, 24, 953 + 360 * Math.sin(i * 0.75));
          rect(P, x, 540 - 14 * i, 30, 450);
        });
      });
      shape(K, 'M0 930L1000 320V1000H0Z');
      shape(P, 'M0 1000L490 703L356 1000Z');
      break;
    }
    case 'harp': {
      rect('#f05725');
      shape('#f5cfda', 'M0 905Q327 610 164 335T356 -48L1040 0L1030 466Q775 287 636 657T0 905Z');
      shape(K, 'M-12 457Q239 520 380 366Q743 -25 841 108Q638 296 699 573Q750 900 344 1035L-15 987Z');
      row(10, (i) =>
        line(P, 7 + i, `M${i * 56 - 45} 1110 Q${741 + i * 12} ${680 - i * 8} ${210 + i * 41} -40`),
      );
      oval(B, 695, 755, 194, 99, -0.8);
      break;
    }
    case 'lens': {
      rect('#171134');
      row(32, (i) => rect('#ba97ff', i * 32, 0, 15, 1000));
      mask(circle(500, 500, 414), () => {
        rect('#80efbd');
        row(39, (i) => {
          let a = (i - 19) / 19;
          const x = 500 + a * 414;
          line(
            '#171134',
            9 + 7 * Math.cos((PI * a) / 2),
            `M${x} 70 C${x + 380 * a} 345 ${x + 375 * a} 677 ${x} 930`,
          );
        });
      });
      oval('#222039', 504, 500, 119, 273);
      oval('#ff8abd', 504, 500, 50, 114);
      break;
    }
    case 'tiles': {
      const inks = [K, '#fb562b', '#ffc927', '#087f55', P];
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          const ix = j * 4 + i;
          spin(
            i * 250 + 125,
            j * 250 + 125,
            ([1, 3, 2, 0, 2, 0, 2, 1, 3, 1, 3, 0, 0, 3, 1, 1][ix] * PI) / 2,
            () => {
              const q = [0, 3, 4, 2, 3, 4, 0, 2, 1, 2, 0, 4, 2, 1, 4, 3][ix];
              rect(inks[q], -126, -126, 252, 252);
              shape(inks[(q + 2) % 5], 'M-125 -125H125A250 250 0 0 1 -125 125Z');
              if (ix % 3 !== 1) shape(inks[(q + 3) % 5], 'M-125 -125H0A125 125 0 0 1 -125 0Z');
            },
          );
        }
      break;
    }
    case 'sails': {
      rect('#2831be');
      oval('#ff632b', 204, 250, 131);
      shape('#feebd2', 'M559 16Q495 473 115 720L546 657L583 54Z');
      shape('#ffcd32', 'M633 136L633 633L927 556Q732 353 633 136');
      shape(K, 'M31 769 Q481 738 970 595 L788 833L233 894Z');
      shape('#86c8f5', 'M0 850Q100 771 314 845Q531 932 730 835Q925 739 1100 810L1100 1000H0Z');
      shape('#2734ae', 'M-10 993Q118 857 288 932Q441 1003 686 926Q822 875 961 890Q749 925 723 1020H0Z');
      break;
    }
    case 'vortex': {
      rect('#ee3263');
      for (let j = 0; j < 24; j++) {
        const s = 1340 * 0.89 ** j;
        spin(513 - 2 * j, 462 + 2 * j, j * 0.13, () =>
          rect([K, '#ffadcb', '#ff304b'][j % 3], -s / 2, -s / 2, s, s),
        );
      }
      oval('#fcde52', 468, 510, 48);
      break;
    }
    case 'steps': {
      rect('#efb5dd');
      row(7, (i) => {
        const x = i * 167 - 83,
          y = 52 + i * 126;
        shape(K, `M${x} ${y}h168v990h-168Z`);
        shape('#6d3fa5', `M${x} ${y}l238 -165h167l-238 165Z`);
        line(P, 5, `M${x} ${y}h166`);
      });
      oval('#ff5821', 715, 217, 155);
      shape('#ed5d27', 'M196 1000L196 904H301V784H406V664H511V544H616V1000Z');
      row(6, (i) => rect(P, 617 + i * 52, 544 + i * 50, 18, 500));
      break;
    }
    case 'pools': {
      rect('#8ce8d9');
      shape(B, 'M-15 744Q252 783 382 562T663 208Q915 28 1044 172V1020H-15Z');
      shape(P, 'M-15 861Q223 684 417 801T837 776Q890 731 1050 732V1120H-15Z');
      const fish = (x, y, s, t, color) =>
        spin(x, y, t, () => {
          c.scale(s, s);
          shape(color, 'M-245 0 Q-114 -142 136 0L226 -103Q183 -14 226 83L136 0Q-67 156 -245 0Z');
          oval(color === K ? P : K, -151, -6, 11);
        });
      fish(666, 416, 1.23, -0.55, '#fea0c9');
      fish(310, 299, 1, 0.96, '#fd4924');
      fish(477, 789, 0.8, -2.86, K);
      row(8, (i) => oval(i % 2 ? Y : P, 70 + rand() * 238, 541 + rand() * 180, 6 + rand() * 14));
      break;
    }
    case 'woven': {
      rect('#171327');
      const colors = ['#9eb6fd', '#b994fd', P, '#6edbd2'];
      for (let j = -2; j < 13; j++)
        for (let i = -2; i < 13; i++) {
          const x = i * 91 + 27,
            y = j * 91 + 15;
          spin(x, y, (((i + j) % 2 ? 1 : -1) * PI) / 4, () => {
            const color = colors[(i + 3 * j + 28) % 4];
            rect(color, -90, -27, 180, 54);
            rect('#171327', -90, -10, 180, 20);
            if ((i + 2 * j) % 3 === 0) rect('#ff6442', -10, -27, 20, 54);
          });
        }
      break;
    }
    case 'signal': {
      rect('#e4e844');
      rect('#222021', 80, 101, 343, 792);
      oval('#ff5622', 623, 449, 302);
      rect('#1250cf', 405, 604, 544, 302);
      row(6, (i) => rect(P, 136, 210 + i * 100, 180 + 47 * drop(i / 6), 17));
      shape(K, 'M589 751L920 334V751Z');
      oval(P, 621, 446, 109);
      break;
    }
    case 'swell': {
      rect('#ff7d37');
      oval('#ffbdcc', 220, 338, 345);
      function frond(x, y, s, r, a) {
        spin(x, y, r, () => {
          c.scale(s, s);
          line(a, 20, 'M0 0Q-43 -545 80 -877');
          row(11, (i) => {
            const u = i / 11,
              y = -43 - i * 72,
              x = 114 * u * u - 52 * u;
            const len = (246 + 144 * Math.sin(u * PI)) * (1 - 0.46 * u);
            petal(a, x, y, len, 100 - 35 * u, -1.41 + u * 0.83);
            petal(a, x, y - 28, len * 0.93, 100 - 35 * u, 1.43 - u * 0.84);
          });
        });
      }
      frond(194, 1100, 1.15, 0.13, '#21201d');
      frond(642, 1010, 1.21, 0.14, '#026143');
      frond(970, 622, 0.71, 0.4, '#e9ec55');
      break;
    }
    case 'rings': {
      rect('#1524a5');
      const pattern = (x, y, a, b = 0) => {
        row(23, (i) => {
          const r = 18 + 31 * i;
          c.beginPath();
          c.arc(x, y, r, 0, tau);
          c.lineWidth = 13 + 7 * Math.sin(b + i * 0.46);
          c.strokeStyle = a;
          c.stroke();
        });
      };
      pattern(60, 60, '#ff87c4');
      pattern(948, 956, '#ff87c4', 2);
      mask(circle(500, 500, 330), () => {
        rect(P);
        pattern(458, 524, '#ef3727', 0.2);
      });
      oval('#151938', 458, 524, 61);
      break;
    }
    case 'noon': {
      rect('#ffce2e');
      shape(R, 'M0 0H412V457L0 794Z');
      shape('#a1245c', 'M0 794L412 457H1010L0 1063Z');
      shape(P, 'M629 0H1000V1000H818V470L629 313Z');
      shape('#1e24ac', 'M630 0V318L822 486V0Z');
      oval(P, 510, 231, 155);
      shape('#15151a', 'M100 1000L819 619V1000Z');
      break;
    }
    case 'night': {
      rect('#20123a');
      oval('#fdeeaf', 545, 460, 365);
      oval('#20123a', 679, 356, 310);
      shape('#fc7046', 'M-15 648Q126 493 225 584T423 700Q371 803 253 778T-15 851Z');
      shape('#3e47d8', 'M1000 505Q817 489 674 672T412 837T-12 765V1100H1100Z');
      shape('#bc99ef', 'M1060 750Q929 645 728 818Q616 922 381 889Q587 1034 1060 971Z');
      [
        [109, 148, 66],
        [308, 84, 23],
        [682, 329, 76],
        [933, 166, 31],
        [774, 106, 14],
        [551, 433, 26],
        [158, 374, 22],
      ].forEach(([x, y, r]) =>
        spin(x, y, 0.34, () => {
          c.scale(r, r);
          shape(P, 'M0 -1Q.08 -.05 .76 0Q.08 .07 0 1Q-.05 .08 -.75 0Q-.11 -.03 0 -1');
        }),
      );
      break;
    }
    case 'radio': {
      rect('#fc5923');
      spin(500, 500, -0.22, () => {
        row(43, (i) => {
          const x = (i - 21) * 31,
            y = 445 * Math.sin((i - 3) * 0.14) * Math.exp(-(x * x) / 350000);
          rect('#15151c', x - 12, -970, 22, 970 + y);
          rect('#fceec8', x - 12, y + 16, 22, 1020 - y);
        });
      });
      mask(circle(515, 510, 262), () => {
        rect('#1d119a');
        row(23, (i) => rect('#a7c5ff', 202, 236 + i * 26, 636, 14 + 8 * Math.sin(i * 0.33)));
      });
      break;
    }
    default:
      throw Error('No composition for ' + d.id);
  }
  // Small changes in ink density and short fibres follow the rain and wind.
  const texture = c.getImageData(0, 0, W, W),
    px = texture.data;
  const columns = points(W, (x) => 0.7 * drop(x / W) + rand() * 1.3);
  for (let y = 0; y < W; y++) {
    const stripe = (rand() - 0.5) * 2;
    for (let x = 0; x < W; x++) {
      let i = (y * W + x) * 4;
      const dry = rand() > 0.996 ? 42 : 0;
      const k = (rand() + rand() + rand() - 1.5) * (15 + columns[x]) + stripe + dry;
      px[i] += k;
      px[i + 1] += k;
      px[i + 2] += k;
    }
  }
  c.save();
  c.resetTransform();
  c.putImageData(texture, 0, 0);
  c.restore();
  row(2800, (i) => {
    const x = rand() * 1000,
      y = rand() * 1000;
    c.globalAlpha = 0.05 + rand() * 0.075;
    const len = 2 + rand() * (4 + drop(x / 1000) * 2);
    stroke(i % 2 ? K : P, 0.75, [
      [x, y],
      [x - (len * d.wind) / 45, y + len],
    ]);
  });
  writeFileSync('dist/prints/' + d.id + '.jpg', board.toBuffer('image/jpeg', 87));
}
mkdirSync('dist/thumbs', { recursive: true });
for (const day of days) {
  if (only.length && !only.includes(day.id)) continue;
  const thumb = createCanvas(512, 512),
    ctx = thumb.getContext('2d');
  const full = await loadImage('dist/prints/' + day.id + '.jpg');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(full, 0, 0, 512, 512);
  writeFileSync('dist/thumbs/' + day.id + '.webp', thumb.toBuffer('image/webp', 87));
}
