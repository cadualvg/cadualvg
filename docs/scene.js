export const FLOOR = 158;

const robot = [
  ".......AA.........",
  "........A.........",
  "....MMMMAMMMM.....",
  "...MMMMMMMMMMMM...",
  "...MLLLLLLLLLKM...",
  "...MLLYYWYYYYKM...",
  "...MLLYYWYYYYKM...",
  "...MLLLLLLLLLKM...",
  "...MMMMMMMMMMMM...",
  ".....DDDDDDDD.....",
  "..DDMMMMMMMMDD....",
  "..DMMUUUUUUMMD....",
  "..DMMUUMMUUMMD....",
  "..DMMUUUUUUMMD....",
  "....MMMMMMMMM.....",
  ".....DDDDDDD......",
];

const colors = {
  A: "#ffc875", D: "#6d5e95", M: "#b0a3cc", L: "#28223d",
  Y: "#eaa454", W: "#fff1ae", K: "#6d4c4a", U: "#41466a",
};

export function createScene(ctx) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  function rect(color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
  }

  function backdrop(distance) {
    rect("#211e34", 0, 0, width, height);
    rect("#2a243e", 0, 24, width, 134);
    rect("#322a48", 0, 82, width, 76);
    for (let i = 0; i < 39; i += 1) {
      const x = (i * 71 + width - Math.floor(distance * 0.04) % width) % width;
      const y = 29 + (i * 39) % 110;
      rect(i % 8 === 0 ? "#b38b93" : "#514361", x, y, 1 + i % 2, 1);
    }

    const rackOffset = Math.floor(distance * 0.16) % 112;
    for (let x = -rackOffset - 112; x < width; x += 112) {
      rect("#403653", x + 4, 74, 42, 84);
      rect("#493c5e", x + 8, 70, 34, 4);
      rect("#29243c", x + 9, 79, 32, 65);
      rect("#423853", x + 43, 106, 22, 52);
      rect("#4a3d5f", x + 69, 93, 36, 65);
      rect("#30283f", x + 73, 96, 28, 59);
      for (let y = 85; y < 139; y += 12) {
        rect("#4b4667", x + 12, y, 26, 7);
        rect("#7da39f", x + 15, y + 2, 3, 2);
        rect("#776287", x + 21, y + 2, 12, 2);
      }
      for (let y = 104; y < 145; y += 11) {
        rect("#48405c", x + 77, y, 20, 6);
        rect("#ad767d", x + 92, y + 2, 2, 2);
      }
    }

    const beamOffset = Math.floor(distance * 0.33) % 192;
    rect("#493d5e", 0, 37, width, 3);
    rect("#302841", 0, 40, width, 5);
    for (let x = -beamOffset; x < width + 192; x += 192) {
      rect("#563f57", x + 8, 32, 32, 4);
      rect("#a47775", x + 12, 35, 24, 2);
      rect("#352d48", x + 142, 46, 6, 101);
      rect("#534362", x + 148, 46, 3, 101);
    }
    rect("#575172", 0, 146, width, 2);
    rect("#38324c", 0, 148, width, 10);
    rect("#9684aa", 0, FLOOR, width, 2);
    rect("#51496b", 0, FLOOR + 2, width, 4);
    rect("#302c48", 0, FLOOR + 6, width, height - FLOOR - 6);

    for (let x = -(Math.floor(distance) % 36); x < width; x += 36) {
      rect("#211e34", x, FLOOR + 6, 2, 18);
      rect("#5a5272", x + 3, FLOOR + 7, 29, 2);
      rect("#3a3652", x + 4, FLOOR + 13, 28, 4);
      rect("#836477", x + 28, FLOOR + 21, 3, 2);
    }
    rect("#1c192e", 0, height - 6, width, 6);
  }

  function drawRobot(x, y, distance, airborne) {
    const top = y - 19;
    rect("#a49aba", x + 1, FLOOR - 1, 14, 1);
    robot.forEach((row, dy) => {
      for (let dx = 0; dx < row.length; dx += 1) {
        const color = colors[row[dx]];
        if (color) rect(color, x + dx, top + dy, 1, 1);
      }
    });
    const stride = distance % 18 < 9;
    rect("#aa9bc7", x + (airborne || stride ? 4 : 5), y - 4, 4, 3);
    rect("#aa9bc7", x + (airborne || stride ? 11 : 10), y - 4, 4, 3);
    rect("#7a699b", x + (stride ? 3 : 5), y - (airborne ? 2 : 1), 5, 2);
    rect("#7a699b", x + (stride ? 11 : 12), y - (airborne ? 1 : 2), 5, 2);
  }

  function crate({ x, width, height }) {
    const top = FLOOR - height;
    rect("#1e1b2f", x - 1, top - 1, width + 2, height + 1);
    rect("#8e5e75", x, top, width, height);
    rect("#bf8090", x + 1, top + 1, width - 2, 2);
    rect("#67465f", x + width - 3, top + 3, 3, height - 3);
    rect("#a67083", x + 4, top + 5, width - 9, height - 9);
    rect("#613f57", x + 6, top + 6, width - 13, 4);
    rect("#ffc875", x + 7, top + 7, 2, 2);
  }

  function signal({ x, y }) {
    rect("#437772", x - 6, y - 4, 12, 8);
    rect("#6fb8aa", x - 4, y - 6, 8, 12);
    rect("#b2efcb", x - 4, y - 4, 8, 8);
    rect("#fff4c2", x - 2, y - 3, 3, 6);
  }

  return function draw({ distance, y, obstacles, pickups, playerX }) {
    backdrop(distance);
    obstacles.forEach(crate);
    pickups.forEach(signal);
    drawRobot(playerX, y, distance, y < FLOOR);
  };
}
