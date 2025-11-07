/*
  * Canvas Section
  */

const canvasContainer = document.getElementById("canvas")
const canvas = document.createElement("canvas")

const canvaswidth = 400;
const canvasheight = 400;
canvas.width = canvaswidth
canvas.height = canvasheight

const ctx = canvas.getContext("2d")

if (canvasContainer !== undefined) {
  canvasContainer.appendChild(canvas)
}

const blackBtn = document.getElementById("black")
const whiteBtn = document.getElementById("white")
let black = false
blackBtn.addEventListener("click", () => {
  black = true
  blackBtn.disabled = black
  whiteBtn.disabled = !black
})
whiteBtn.addEventListener("click", () => {
  black = false
  blackBtn.disabled = black
  whiteBtn.disabled = !black
})

let block = Array.from({ length: 8 }, () => Array(8).fill(127));

const resetBtn = document.getElementById("reset")
resetBtn.addEventListener('click', () => {
  block = Array.from({ length: 8 }, () => Array(8).fill(127));
})

function draw() {
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const y = block[i][j]
      ctx.fillStyle = `rgb(${y},${y},${y})`
      ctx.fillRect(i * 50, j * 50, 50, 50)
    }
  }


  requestAnimationFrame(draw)
}
requestAnimationFrame(draw)

canvas.addEventListener('mousedown', (e) => {
  function move(e) {
    const { offsetX: x, offsetY: y
    } = e

    x_ = Math.floor(x / 50)
    y_ = Math.floor(y / 50)

    block[x_][y_] = Math.min(block[x_][y_] + (black ? -10 : 10), 255)
  }
  canvas.addEventListener('mousemove', move)

  window.addEventListener('mouseup', (e) => {
    canvas.removeEventListener('mousemove', move)
  }, { once: true })
})

window.addEventListener('contextmenu', (e) => {
  e.preventDefault();
});

/*
  * Load Image
  */

const file = document.getElementById("file")
const loadBtn = document.getElementById("load")
const msg = document.getElementById("msg")

file.addEventListener('change', (e) => {
  const reader = new FileReader()
  const img = new Image();
  const file = e.currentTarget.files[0]

  reader.onload = (e) => {
    img.src = e.target.result;

    img.onload = () => {
      if (img.width === 8 && img.height === 8) {
        const c = document.createElement("canvas")
        const ct = c.getContext("2d")
        ct.drawImage(img, 0, 0)
        const data = ct.getImageData(0, 0, 8, 8)

        for (let i = 0; i < 8; i++) {
          for (let j = 0; j < 8; j++) {
            block[i][j] = data.data[(j * 8 + i) * 4]
          }
        }

        msg.style = "color: green;"
        msg.innerText = "load successful"
      } else {
        msg.style = "color: red;"
        msg.innerText = "invalid image size"
      }
    }
    img.onerror = (error) => {
      msg.style = "color: red;"
      msg.innerText = error
    };
  }
  reader.onerror = (error) => {
    msg.style = "color: red;"
    msg.innerText = error
  };

  reader.readAsDataURL(file);

})

loadBtn.addEventListener("click", () => {
  file.click()
})

/*
  * JPEG Compression
  */
const Q =
  [
    [16, 11, 10, 16, 24, 40, 51, 61],
    [12, 12, 14, 19, 26, 58, 60, 55],
    [14, 13, 16, 24, 40, 57, 69, 56],
    [14, 17, 22, 29, 51, 87, 80, 62],
    [18, 22, 37, 56, 68, 109, 103, 77],
    [24, 35, 55, 64, 81, 104, 113, 92],
    [49, 64, 78, 87, 103, 121, 120, 101],
    [72, 92, 95, 98, 112, 100, 103, 99]
  ]

const zigzag = [
  [0, 0], [0, 1], [1, 0], [2, 0], [1, 1], [0, 2], [0, 3], [1, 2],
  [2, 1], [3, 0], [4, 0], [3, 1], [2, 2], [1, 3], [0, 4], [0, 5],
  [1, 4], [2, 3], [3, 2], [4, 1], [5, 0], [6, 0], [5, 1], [4, 2],
  [3, 3], [2, 4], [1, 5], [0, 6], [0, 7], [1, 6], [2, 5], [3, 4],
  [4, 3], [5, 2], [6, 1], [7, 0], [7, 1], [6, 2], [5, 3], [4, 4],
  [3, 5], [2, 6], [1, 7], [2, 7], [3, 6], [4, 5], [5, 4], [6, 3],
  [7, 2], [7, 3], [6, 4], [5, 5], [4, 6], [3, 7], [4, 7], [5, 6],
  [6, 5], [7, 4], [7, 5], [6, 6], [5, 7], [6, 7], [7, 6], [7, 7]
]

let g = Array.from({ length: 8 }, () => Array(8).fill(0));
function DCT(B) {
  const a = (x) => x === 0 ? Math.SQRT1_2 : 1

  let Bs = Array.from({ length: 8 }, (_, i) => Array.from({ length: 8 }, (_, j) => B[i][j] - 128))

  let G = Array.from({ length: 8 }, () => Array(8).fill(0));
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      let v = 0

      for (let x = 0; x < 8; x++) {
        for (let y = 0; y < 8; y++) {
          v += Bs[x][y] * Math.cos((2 * x + 1) * i * Math.PI / 16) * Math.cos((2 * y + 1) * j * Math.PI / 16)
        }
      }

      G[i][j] = 1 / 4 * a(i) * a(j) * v
    }
  }

  return G
}

/*
  * JSXGraph
  */

const jxgbox = document.getElementById("jxg");

const jxgwidth = 400;
const jxgheight = 400;
jxgbox.style.width = `${jxgwidth}px`;
jxgbox.style.height = `${jxgheight}px`;
jxgbox.style.border = `none`;

let board = JXG.JSXGraph.initBoard(
  'jxg',
  {
    boundingbox: [-10, 10, 10, -10],
    axis: false,
    showCopyright: false,
  });

let box = [0, 8];
let view = board.create('view3d', [[-5, -4], [10, 10], [box, box, [-8, 8]]], {
  xPlaneRear: { visible: false },
  xAxis: { visible: false },
  zAxis: { visible: false },
  yAxis: { visible: false },
  xPlaneRear: { visible: false },
  zPlaneRear: { visible: false },
  yPlaneRear: { visible: false },
});

const f = (x, y) => {
  const a = (x) => x === 0 ? Math.SQRT1_2 : 1

  let k = 0
  for (let u = 0; u < 8; u++) {
    for (let v = 0; v < 8; v++) {
      k += g[u][v] * a(u) * a(v) * Math.cos((2 * x + 1) * u * Math.PI / 16) * Math.cos((2 * y + 1) * v * Math.PI / 16)
    }
  }

  return k / 128
}

let graph = view.create('functiongraph3d', [f, box, box], {
  stepsU: 16, stepsV: 16, strokeWidth: 0.8
});


/*
  * Process
  */
const dctmatrix = document.getElementById("q")
const qedmatrix = document.getElementById("b")
const qedlist = document.getElementById("bl")

dctmatrix.innerText = `
    $$
    G=\\left[\\begin{array}{rrrrrrrr}
    ${g.map(r => r.map((n) => `${Math.round(n * 100) / 100}`).join("&")).join("\\\\\n")}
    \\end{array}\\right]
    $$
  `

const dctProcessBtn = document.getElementById("dctprocess")
dctProcessBtn.addEventListener('click', () => {
  g = DCT(block)

  dctmatrix.innerText = `
    $$
    G=\\left[\\begin{array}{rrrrrrrr}
    ${g.map(r => r.map((n) => `${Math.round(n * 100) / 100}`).join("&")).join("\\\\\n")}
    \\end{array}\\right]
    $$
  `

  const b = Array.from({ length: 8 }, (_, i) => Array.from({ length: 8 }, (_, j) => Math.round(g[i][j] / Q[i][j])))

  qedmatrix.innerText = `
    $$
    B=\\left[\\begin{array}{rrrrrrrr}
    ${b.map(r => r.map((n) => `${n}`).join("&")).join("\\\\\n")}
    \\end{array}\\right]
    $$
  `

  qedlist.innerText = `[${zigzag.map(([i, j]) => `${b[i][j]}`).join(", ")}]`

  MathJax.typesetPromise();

  console.log(g)
  board.removeObject(graph)
  graph = view.create('functiongraph3d', [f, box, box], {
    stepsU: 20, stepsV: 20, strokeWidth: 0.8
  });
  board.update()
})
