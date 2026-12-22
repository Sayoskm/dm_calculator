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

function show(id, value) {
  document.getElementById(id).textContent = value.toString();
}

// ======共用的輸入檢查======

// 每一區通過檢查的輸入存在這裡，例如 valid.section1 = { n, r }；不合法時是 null
const valid = {};

// 設定一個區塊的輸入檢查
// sectionId：區塊的 id，例如 "section1"
// inputs：輸入框的設定，例如 [{ id: "n", name: "n", min: 0, max: 5000 }, ...]
// extraCheck：這一區特有的檢查（例如 r ≤ n），不合法就 throw；沒有的話可以省略
function setupSection(sectionId, inputs, extraCheck) {
  const section = document.getElementById(sectionId);

  // 把範圍寫進輸入框，上下箭頭就不會超出範圍
  for (const input of inputs) {
    const box = document.getElementById(input.id);
    box.min = input.min;
    box.max = input.max;
  }

  function validate() {
    try {
      // 讀取每個輸入框並檢查範圍，結果存成 { n: 7n, r: 3n } 這種形式
      const values = {};
      for (const input of inputs) {
        const value = readInt(input.id, input.name);
        if (value < BigInt(input.min) || value > BigInt(input.max)) {
          throw new Error(input.name + " must satisfy " + input.min + " ≤ " + input.name + " ≤ " + input.max + ".");
        }
        values[input.name] = value;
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

  // 每次修改輸入框就重新檢查，網頁打開時也先檢查一次
  for (const input of inputs) {
    document.getElementById(input.id).addEventListener("input", validate);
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

// S(m,1) ~ S(m,n)：整列是 [S(m,0), ..., S(m,m)]，取 index 1 到 n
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
