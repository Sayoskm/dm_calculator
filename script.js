// P(n, r) = n × (n-1) × ... × (n-r+1)
function perm(n, r) {
  if (r < 0n || r > n) return 0n;
  let result = 1n;
  for (let i = 0n; i < r; i++) {
    result *= (n - i);
  }
  return result;
}

// C(n, r)
function comb(n, r) {
  if (r < 0n || r > n) return 0n;
  if (r > n - r) r = n - r;          // C(n, r) = C(n, n-r)
  let result = 1n;
  for (let i = 0n; i < r; i++) {
    result = result * (n - i) / (i + 1n); // C(n, i+1) = C(n, i) × (n-i) / (i+1)
  }
  return result;
}

// 讀取一個輸入框，只檢查是不是整數，回傳 BigInt（範圍交給 setupSection 檢查）
function readInt(id, name) {
  const text = document.getElementById(id).value.trim();
  if (!/^-?\d+$/.test(text)) {
    throw new Error(name + " must be an integer.");
  }
  return BigInt(text);
}

// 讀取用逗號隔開的整數列表，例如 "1024, 320, 80"，回傳 BigInt 陣列
function readIntList(id, name) {
  const parts = document.getElementById(id).value.split(",").map(s => s.trim());
  if (!parts.every(s => /^-?\d+$/.test(s))) {
    throw new Error(name + " must be integers separated by commas.");
  }
  return parts.map(s => BigInt(s));
}

function show(id, value) {
  document.getElementById(id).textContent = value.toString();
}

// ======共用的輸入檢查======

// 每一區通過檢查的輸入存在這裡，例如 valid.section1 = { n, r }；不合法時是 null
const valid = {};

// 設定一個區塊的輸入檢查
// sectionId：區塊的 id，例如 "section1"
// inputs：輸入框的設定，例如 [{ id: "n", name: "n", min: 0, max: 5000 }, ...]
//         整數列表加上 list: true，例如 { id: "pieS", name: "S", list: true, min: 0 }（max 可省略）
//         輸入框會隨下拉選單改變時（Section 6），可以傳一個「回傳目前輸入框設定」的函式
// extraCheck：這一區特有的檢查（例如 r ≤ n），不合法就 throw；沒有的話可以省略
function setupSection(sectionId, inputs, extraCheck) {
  const section = document.getElementById(sectionId);
  const getInputs = (typeof inputs === "function") ? inputs : () => inputs;

  // 檢查一個數字是否在範圍內；沒有設定 max 就只檢查下限
  function checkRange(value, input) {
    const label = input.list ? "each value of " + input.name : input.name;
    if (input.max === undefined) {
      if (value < BigInt(input.min)) throw new Error(label + " must be ≥ " + input.min + ".");
    } else if (value < BigInt(input.min) || value > BigInt(input.max)) {
      throw new Error(label + " must satisfy " + input.min + " ≤ " + input.name + " ≤ " + input.max + ".");
    }
  }

  function validate() {
    const current = getInputs();

    // 把範圍寫進數字輸入框，上下箭頭就不會超出範圍（列表是文字框，沒有上下箭頭）
    for (const input of current) {
      if (input.list) continue;
      const box = document.getElementById(input.id);
      box.min = input.min;
      box.max = input.max;
    }

    try {
      // 讀取每個輸入框並檢查範圍，結果存成 { n: 7n, r: 3n } 這種形式（列表則是 BigInt 陣列）
      const values = {};
      for (const input of current) {
        if (input.list) {
          const list = readIntList(input.id, input.name);
          for (const value of list) checkRange(value, input);
          values[input.name] = list;
        } else {
          const value = readInt(input.id, input.name);
          checkRange(value, input);
          values[input.name] = value;
        }
      }
      if (extraCheck) extraCheck(values);
      valid[sectionId] = values;
      section.querySelector(".error").textContent = "";
    } catch (e) {
      valid[sectionId] = null;
      section.querySelector(".error").textContent = e.message;
    }

    // 不合法時停用這一區的按鈕
    for (const button of section.querySelectorAll("button")) {
      button.disabled = (valid[sectionId] === null);
    }

    // 輸入改變後，舊的結果已經不對了，清掉
    for (const result of section.querySelectorAll(".result")) {
      result.textContent = "";
    }
  }

  // 這一區的任何輸入框或下拉選單改變，就重新檢查；網頁打開時也先檢查一次
  for (const box of section.querySelectorAll("input, select")) {
    box.addEventListener("input", validate);
  }
  validate();
}

// ======section 1======

// ===input check===
setupSection("section1",
  [ { id: "n", name: "n", min: 0, max: 5000 },
    { id: "r", name: "r", min: 0, max: 5000 } ],
  ({ n, r }) => {
    if (r > n) throw new Error("r must satisfy 0 ≤ r ≤ n.");
    document.getElementById("r").max = n.toString();
  });

// ===button===
function clickPerm() {
  const { n, r } = valid.section1;
  show("resPerm", perm(n, r));
}

function clickComb() {
  const { n, r } = valid.section1;
  show("resComb", comb(n, r));
}

function clickArra() {
  const { n, r } = valid.section1;
  show("resArra", n ** r);
}

function clickSele() {
  const { n, r } = valid.section1;
  const value = (n === 0n) ? (r === 0n ? 1n : 0n) : comb(r + n - 1n, r);
  show("resSele", value);
}

function computeAll() {
  clickPerm();
  clickComb();
  clickArra();
  clickSele();
}

// ======section 2======

function gcd(a, b) {
  while (b !== 0n) {
    [a, b] = [b, a % b];
  }
  return a;
}

// Catalan：C_0 ~ C_(n-1)，C_k = C(2k, k) / (k+1)
function catalanList(n) {
  const list = [];
  for (let k = 0n; k < n; k++) {
    list.push(comb(2n * k, k) / (k + 1n));
  }
  return list;
}

// T_1 ~ T_n，T_k = k(k+1) / 2
function triangularList(n) {
  const list = [];
  for (let k = 1n; k <= n; k++) {
    list.push(k * (k + 1n) / 2n);
  }
  return list;
}

// H_k = H_(k-1) + 1/k = num/den + 1/k = (num × k + den) / (den × k)
function harmonicList(n) {
  const list = [];
  let num = 0n, den = 1n;
  for (let k = 1n; k <= n; k++) {
    num = num * k + den;
    den = den * k;
    const g = gcd(num, den);
    num /= g;
    den /= g;
    list.push({ num, den });
  }
  return list;
}

// Fibonacci: (0, 1), Lucas: (2, 1)
function addPrevTwoList(first, second, n) {
  const list = [];
  let a = first, b = second;
  for (let k = 0n; k < n; k++) {
    list.push(a);
    [a, b] = [b, a + b];
  }
  return list;
}

function formatFraction({ num, den }) {
  if (den === 1n) return num.toString();
  const decimal = (Number(num) / Number(den)).toFixed(4);
  return num + "/" + den + " ≈ " + decimal;
}

// ===input check===
setupSection("section2",
  [ { id: "seqN", name: "n", min: 1, max: 100 } ]);

// ===button===
function clickCatalan() {
  show("resCatalan", catalanList(valid.section2.n).join(", "));
}

function clickTriangular() {
  show("resTriangular", triangularList(valid.section2.n).join(", "));
}

function clickHarmonic() {
  show("resHarmonic", harmonicList(valid.section2.n).map(formatFraction).join(", "));
}

function clickFibonacci() {
  show("resFibonacci", addPrevTwoList(0n, 1n, valid.section2.n).join(", "));
}

function clickLucas() {
  show("resLucas", addPrevTwoList(2n, 1n, valid.section2.n).join(", "));
}

function computeAllSeq() {
  clickCatalan();
  clickTriangular();
  clickHarmonic();
  clickFibonacci();
  clickLucas();
}

// ======section 3======

// A(m, k) = Σ_{j=0}^{k} (-1)^j × C(m+1, j) × (k+1-j)^m
function eulerian(m, k) {
  let sum = 0n;
  for (let j = 0n; j <= k; j++) {
    const term = comb(m + 1n, j) * (k + 1n - j) ** m;
    sum += (j % 2n === 0n) ? term : -term;
  }
  return sum;
}

// A(m, 0) ~ A(m, m-1)
function eulerianRow(m) {
  const list = [];
  for (let k = 0n; k < m; k++) {
    list.push(eulerian(m, k));
  }
  return list;
}

// ===input check===
setupSection("section3",
  [ { id: "eulerM", name: "m", min: 1, max: 100 },
    { id: "eulerK", name: "k", min: 0, max: 99 } ],
  ({ m, k }) => {
    if (k > m - 1n) throw new Error("k must satisfy 0 ≤ k ≤ m − 1.");
    document.getElementById("eulerK").max = (m - 1n).toString();
  });

// ===button===
function clickEuler() {
  const { m, k } = valid.section3;
  show("resEuler", eulerian(m, k));
}

function clickEulerRow() {
  show("resEulerRow", eulerianRow(valid.section3.m).join(", "));
}

function clickEulerSum() {
  const { m } = valid.section3;
  const sum = eulerianRow(m).reduce((a, b) => a + b, 0n);
  const factorial = perm(m, m);
  const text = (sum === factorial)
    ? sum + " = " + m + "! ✓"
    : sum + " ≠ " + m + "! = " + factorial + " ✗";
  show("resEulerSum", text);
}

function computeAllEuler() {
  clickEuler();
  clickEulerRow();
  clickEulerSum();
}

// ======section 4======

// [S(m,0), S(m,1), ..., S(m,m)]
// S(i, j) = S(i-1, j-1) + j × S(i-1, j)
function stirlingRow(m) {
  const size = Number(m);
  let row = [1n];                          // [S(0,0)]
  for (let i = 1; i <= size; i++) {
    const next = [0n];                     // S(i, 0) = 0
    for (let j = 1; j <= i; j++) {
      const left = row[j - 1];             // S(i-1, j-1)
      const up = (j < row.length) ? row[j] : 0n;   // S(i-1, j)
      next.push(left + BigInt(j) * up);
    }
    row = next;
  }
  return row;
}

// S(m, n)
function stirling(m, n) {
  if (n > m) return 0n;
  return stirlingRow(m)[Number(n)];
}

// ===input check===
setupSection("section4",
  [ { id: "stirM", name: "m", min: 1, max: 100 },
    { id: "stirN", name: "n", min: 1, max: 100 } ],
  ({ m, n }) => {
    if (n > m) throw new Error("n must satisfy 1 ≤ n ≤ m.");
    document.getElementById("stirN").max = m.toString();
  });

// ===button===
function clickStirling() {
  const { m, n } = valid.section4;
  show("resStirling", stirling(m, n));
}

// S(m,1) ~ S(m,n)
function clickStirlingList() {
  const { m, n } = valid.section4;
  show("resStirlingList", stirlingRow(m).slice(1, Number(n) + 1).join(", "));
}

function computeAllStirling() {
  clickStirling();
  clickStirlingList();
}

// ======section 5======

// p(i, j) = p(i-1, j-1) + p(i-j, j)
function partitionRow(m) {
  const size = Number(m);
  const table = [];
  for (let i = 0; i <= size; i++) {
    table.push(new Array(size + 1).fill(0n));
  }
  table[0][0] = 1n;                        // p(0, 0) = 1
  for (let i = 1; i <= size; i++) {
    for (let j = 1; j <= i; j++) {
      table[i][j] = table[i - 1][j - 1] + table[i - j][j];
    }
  }
  return table[size];
}

// p(m, n)
function partition(m, n) {
  if (n > m) return 0n;
  return partitionRow(m)[Number(n)];
}


function sumUpTo(row, n) {
  const last = Math.min(Number(n), row.length - 1);
  let sum = 0n;
  for (let j = 1; j <= last; j++) {
    sum += row[j];
  }
  return sum;
}

function distribution(caseNo, m, n) {
  switch (caseNo) {
    case 1: return n ** m;                              // n^m
    case 2: return perm(n, n) * stirling(m, n);         // n! S(m, n)
    case 3: return sumUpTo(stirlingRow(m), n);          // S(m,1) + ... + S(m,n)
    case 4: return stirling(m, n);                      // S(m, n)
    case 5: return comb(m + n - 1n, m);                 // C(m+n-1, m)
    case 6: return comb(m - 1n, m - n);                 // C(m-1, m-n)
    case 7: return sumUpTo(partitionRow(m), n);         // p(m)
    case 8: return partition(m, n);                     // p(m, n)
  }
}

// ===input check===
setupSection("section5",
  [ { id: "distM", name: "m", min: 1, max: 100 },
    { id: "distN", name: "n", min: 1, max: 100 } ]);

// ===button===
function clickDist(caseNo) {
  const { m, n } = valid.section5;
  show("resDist" + caseNo, distribution(caseNo, m, n));
}

function computeAllDist() {
  for (let i = 1; i <= 8; i++) {
    clickDist(i);
  }
}

// ======section 6======

function sub(n) {
  return String(n).replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[d]);
}

function pieSum(S, m, coef) {
  const t = S.length - 1;
  let value = 0n;
  let text = "";
  for (let k = 0; k <= t - m; k++) {
    const c = coef(BigInt(k));
    const s = S[m + k];
    value += (k % 2 === 0) ? c * s : -c * s;
    const term = (c === 1n) ? s.toString() : c + "(" + s + ")";
    text += (k === 0) ? term : ((k % 2 === 0) ? " + " : " − ") + term;
  }
  return { value, text: text + " = " + value };
}

// Theorem 8.2：coeff(E_m) = C(m+k, k)
function exactly(S, m) {
  return pieSum(S, m, k => comb(BigInt(m) + k, k));
}

// Corollary 8.2
function atLeast(S, m) {
  if (m === 0) return { value: S[0], text: S[0] + " = " + S[0] };
  return pieSum(S, m, k => comb(BigInt(m) + k - 1n, BigInt(m) - 1n));
}

function allValues(S, fn) {
  const list = [];
  for (let k = 0; k < S.length; k++) {
    list.push(fn(S, k).value);
  }
  return list;
}

const PIE_PROBLEMS = {
  roads: {
    params: [{ id: "pieN", name: "n", min: 1, max: 20 }],
    t: ({ n }) => n,
    N: ({ n }, k) => 2n ** comb(n - k, 2n),
    nText: ({ n }, k) => "2^C(" + (n - k) + ",2)",
    describe: "S: all road systems on n villages (each of the C(n,2) possible roads is built or not). "
      + "cᵢ: village i is isolated. Eₘ = road systems with exactly m isolated villages."
  },

  fixed: {
    params: [{ id: "pieN", name: "n", min: 1, max: 50 }],
    t: ({ n }) => n,
    N: ({ n }, k) => perm(n - k, n - k),
    nText: ({ n }, k) => (n - k) + "!",
    describe: "S: all permutations of 1, …, n. cᵢ: i is in position i (a fixed point). "
      + "Eₘ = permutations with exactly m fixed points; E₀ = derangements."
  },

  functions: {
    params: [{ id: "pieN", name: "n", min: 1, max: 50 },
             { id: "pieA", name: "a", min: 1, max: 50 }],
    t: ({ n }) => n,
    N: ({ n, a }, k) => (n - k) ** a,
    nText: ({ n, a }, k) => (n - k) + "^" + a,
    describe: "S: all functions from an a-element set to an n-element set. "
      + "cᵢ: the i-th element of the codomain is not in the range. Eₘ = functions missing exactly m elements; E₀ = onto functions."
  }
};

function updatePieView() {
  const mode = document.getElementById("pieMode").value;
  const problem = document.getElementById("pieProblem").value;
  document.getElementById("pieGroupPreset").hidden = (mode !== "preset");
  document.getElementById("pieGroupSymmetric").hidden = (mode !== "symmetric");
  document.getElementById("pieGroupDirect").hidden = (mode !== "direct");
  document.getElementById("pieAGroup").hidden = (problem !== "functions");

  const descriptions = {
    preset: PIE_PROBLEMS[problem].describe,
    symmetric: "Enter Nₖ = the number of elements satisfying any k particular conditions (k = 0, …, t). t = (number of values) − 1.",
    direct: "Enter S₀, …, Sₜ directly. t = (number of values) − 1."
  };
  show("pieDescription", descriptions[mode]);
}

document.getElementById("pieMode").addEventListener("input", updatePieView);
document.getElementById("pieProblem").addEventListener("input", updatePieView);
updatePieView();

// ===input check===
function pieInputs() {
  const mode = document.getElementById("pieMode").value;
  const mInput = { id: "pieM", name: "m", min: 0, max: 100 };
  if (mode === "preset") {
    return [...PIE_PROBLEMS[document.getElementById("pieProblem").value].params, mInput];
  }
  if (mode === "symmetric") return [{ id: "pieNk", name: "N", list: true, min: 0 }, mInput];
  return [{ id: "pieS", name: "S", list: true, min: 0 }, mInput];
}

setupSection("section6", pieInputs, (values) => {
  const mode = document.getElementById("pieMode").value;
  const problem = document.getElementById("pieProblem").value;
  let t, N = null;

  if (mode === "preset") {
    const p = PIE_PROBLEMS[problem];
    t = p.t(values);
    N = [];
    for (let k = 0n; k <= t; k++) N.push(p.N(values, k));
  } else if (mode === "symmetric") {
    N = values.N;
    t = BigInt(N.length - 1);
  } else {
    t = BigInt(values.S.length - 1);
  }

  if (t < 1n) throw new Error("Enter at least two values (t ≥ 1).");
  if (values.m > t) throw new Error("m must satisfy 0 ≤ m ≤ t (here t = " + t + ").");

  values.mode = mode;
  values.problem = problem;
  values.t = t;
  values.N = N;
  values.S = N ? N.map((x, k) => comb(t, BigInt(k)) * x) : values.S;   // S_k = C(t, k) × N_k
  document.getElementById("pieM").max = t.toString();
});

// ===button===
function clickPieS() {
  const { mode, problem, t, N, S } = valid.section6;
  if (mode === "direct") {
    show("resPieS", "Entered directly: " + S.join(", "));
    return;
  }
  const lines = [];
  for (let k = 0; k <= Number(t); k++) {
    const nPart = (mode === "preset")
      ? "N" + sub(k) + " = " + PIE_PROBLEMS[problem].nText(valid.section6, BigInt(k)) + " = " + N[k] + ",  "
      : "";
    lines.push(nPart + "S" + sub(k) + " = C(" + t + "," + k + ")·" + N[k] + " = " + S[k]);
  }
  show("resPieS", lines.join("\n"));
}

function clickExactly() {
  const { m, S } = valid.section6;
  show("resExactly", "E" + sub(m) + " = " + exactly(S, Number(m)).text);
}

function clickAtLeast() {
  const { m, S } = valid.section6;
  show("resAtLeast", "L" + sub(m) + " = " + atLeast(S, Number(m)).text);
}

function clickAllExactly() {
  show("resAllExactly", allValues(valid.section6.S, exactly).join(", "));
}

function clickAllAtLeast() {
  show("resAllAtLeast", allValues(valid.section6.S, atLeast).join(", "));
}

function clickPieCheck() {
  const { t, m, S } = valid.section6;
  const mm = Number(m);
  const E = allValues(S, exactly);
  const L = allValues(S, atLeast);
  const lines = [];

  const sumE = E.reduce((a, b) => a + b, 0n);
  lines.push("E₀ + … + E" + sub(t) + " = " + sumE + (sumE === S[0] ? " = S₀ ✓" : " ≠ S₀ = " + S[0] + " ✗"));

  const nextL = (mm < Number(t)) ? L[mm + 1] : 0n;            // L_(t+1) = 0
  const ok = (L[mm] === E[mm] + nextL);
  lines.push("L" + sub(mm) + " = E" + sub(mm) + " + L" + sub(mm + 1) + " = " + E[mm] + " + " + nextL + " = " + (E[mm] + nextL) + (ok ? " ✓" : " ✗ (L" + sub(mm) + " = " + L[mm] + ")"));

  const { mode, problem, n, a } = valid.section6;
  if (mode === "preset" && problem === "functions") {
    const onto = perm(n, n) * stirling(a, n);
    lines.push("E₀ = onto functions = n!·S(a,n) = " + onto + (E[0] === onto ? " ✓" : " ✗"));
  }

  const negative = E.map((e, k) => (e < 0n ? "E" + sub(k) : null)).filter(x => x);
  if (negative.length > 0) {
    lines.push("Warning: " + negative.join(", ") + " < 0 — these S values cannot come from a real counting problem.");
  }
  show("resPieCheck", lines.join("\n"));
}

function computeAllPie() {
  clickPieS();
  clickExactly();
  clickAtLeast();
  clickAllExactly();
  clickAllAtLeast();
  clickPieCheck();
}
