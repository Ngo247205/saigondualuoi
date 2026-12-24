import type { CriterionResult, EvaluationSummary } from "@/lib/academy/types";

/**
 * Safe, zero-eval, step-limited JavaScript subset interpreter for JS1-01.
 * NEVER uses eval(), new Function(), or Node vm.
 *
 * Supported JS1 subset:
 * - function declarations: function name(a, b) { ... }
 * - const / let / var variable declarations & simple assignments (=, +=, -=)
 * - if / else if / else, return, block statements
 * - expressions: ternary ?:, ||, &&, ===, !==, ==, !=, <, <=, >, >=, +, -, *, /, %, unary !, -, +, typeof
 * - literals: number, string, boolean, null, undefined, NaN, Infinity
 * - safe built-ins: Number.isSafeInteger, Number.isInteger, Number.isFinite, Number.isNaN,
 *   Math.max, Math.min, Math.floor, Math.ceil, Math.trunc, Math.abs, console.log (captured)
 */

const MAX_CODE_BYTES = 32 * 1024;
const MAX_EXEC_STEPS = 4000;
const MAX_CALL_DEPTH = 16;

type TokenType = "number" | "string" | "ident" | "op" | "punct" | "eof";

interface Token {
  type: TokenType;
  value: string;
}

class SubsetError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SubsetError";
  }
}

const MULTI_OPS = new Set(["===", "!==", "==", "!=", "<=", ">=", "&&", "||", "+=", "-="]);
const SINGLE_OPS = new Set(["=", "<", ">", "+", "-", "*", "/", "%", "!", "?", ":"]);
const PUNCTS = new Set(["(", ")", "{", "}", ",", ";", "."]);

function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const n = code.length;

  while (i < n) {
    const ch = code[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    // Line comment
    if (ch === "/" && code[i + 1] === "/") {
      i += 2;
      while (i < n && code[i] !== "\n") i += 1;
      continue;
    }
    // Block comment
    if (ch === "/" && code[i + 1] === "*") {
      i += 2;
      while (i < n && !(code[i] === "*" && code[i + 1] === "/")) i += 1;
      i += 2;
      continue;
    }
    // String literal
    if (ch === '"' || ch === "'" || ch === "`") {
      if (ch === "`") {
        throw new SubsetError(
          "Trình chạy JS1-01 hỗ trợ chuỗi nháy đơn ('...') và nháy kép (\"...\"). Chưa hỗ trợ template string (`...`).",
        );
      }
      const quote = ch;
      i += 1;
      let str = "";
      while (i < n && code[i] !== quote) {
        if (code[i] === "\\") {
          i += 1;
          if (i >= n) throw new SubsetError("Chuỗi chưa được đóng đúng dấu nháy.");
          const esc = code[i];
          str += esc === "n" ? "\n" : esc === "t" ? "\t" : esc;
          i += 1;
        } else {
          str += code[i];
          i += 1;
        }
      }
      if (i >= n) throw new SubsetError("Chuỗi chưa được đóng đúng dấu nháy.");
      i += 1;
      tokens.push({ type: "string", value: str });
      continue;
    }
    // Number literal
    if (/[0-9]/.test(ch)) {
      let num = "";
      let dots = 0;
      while (i < n && /[0-9._]/.test(code[i])) {
        if (code[i] === ".") {
          dots += 1;
          if (dots > 1) break;
        }
        if (code[i] !== "_") num += code[i];
        i += 1;
      }
      tokens.push({ type: "number", value: num });
      continue;
    }
    // Identifier / keyword
    if (/[a-zA-Z_$]/.test(ch)) {
      let id = "";
      while (i < n && /[a-zA-Z0-9_$]/.test(code[i])) {
        id += code[i];
        i += 1;
      }
      tokens.push({ type: "ident", value: id });
      continue;
    }
    // 3-char & 2-char operators
    const three = code.slice(i, i + 3);
    if (MULTI_OPS.has(three)) {
      tokens.push({ type: "op", value: three });
      i += 3;
      continue;
    }
    const two = code.slice(i, i + 2);
    if (MULTI_OPS.has(two)) {
      tokens.push({ type: "op", value: two });
      i += 2;
      continue;
    }
    if (SINGLE_OPS.has(ch)) {
      tokens.push({ type: "op", value: ch });
      i += 1;
      continue;
    }
    if (PUNCTS.has(ch)) {
      tokens.push({ type: "punct", value: ch });
      i += 1;
      continue;
    }
    throw new SubsetError(
      `Ký tự "${ch}" nằm ngoài bộ con JavaScript được hỗ trợ trong JS1-01.`,
    );
  }

  tokens.push({ type: "eof", value: "" });
  return tokens;
}

type Stmt =
  | { type: "fn"; name: string; params: string[]; body: Stmt[] }
  | { type: "var"; name: string; init: Expr | null }
  | { type: "if"; test: Expr; consequent: Stmt[]; alternate: Stmt[] | null }
  | { type: "return"; value: Expr | null }
  | { type: "expr"; expr: Expr };

type Expr =
  | { type: "literal"; value: unknown }
  | { type: "ident"; name: string }
  | { type: "member"; object: string; property: string }
  | { type: "unary"; op: string; arg: Expr }
  | { type: "binary"; op: string; left: Expr; right: Expr }
  | { type: "ternary"; test: Expr; consequent: Expr; alternate: Expr }
  | { type: "assign"; name: string; op: string; value: Expr }
  | { type: "call"; callee: Expr; args: Expr[] };

const FORBIDDEN_IDENTIFIERS = new Set([
  "eval",
  "Function",
  "window",
  "globalThis",
  "process",
  "fetch",
  "document",
  "localStorage",
  "sessionStorage",
  "XMLHttpRequest",
  "import",
  "require",
]);

const UNSUPPORTED_KEYWORDS = new Set([
  "while",
  "for",
  "do",
  "class",
  "async",
  "await",
  "try",
  "catch",
  "throw",
  "new",
  "switch",
]);

class Parser {
  private pos = 0;
  constructor(private readonly tokens: Token[]) {}

  private peek(offset = 0): Token {
    return this.tokens[this.pos + offset] ?? { type: "eof", value: "" };
  }

  private consume(): Token {
    const t = this.peek();
    this.pos += 1;
    return t;
  }

  private expect(type: TokenType, value?: string): Token {
    const t = this.peek();
    if (t.type !== type || (value !== undefined && t.value !== value)) {
      throw new SubsetError(
        `Lỗi cú pháp: cần "${value ?? type}" nhưng gặp "${t.value || "cuối tệp"}".`,
      );
    }
    return this.consume();
  }

  parseProgram(): Stmt[] {
    const stmts: Stmt[] = [];
    while (this.peek().type !== "eof") {
      if (this.peek().type === "punct" && this.peek().value === ";") {
        this.consume();
        continue;
      }
      stmts.push(this.parseStmt());
    }
    return stmts;
  }

  private parseBlockOrSingle(): Stmt[] {
    if (this.peek().type === "punct" && this.peek().value === "{") {
      this.consume();
      const body: Stmt[] = [];
      while (!(this.peek().type === "punct" && this.peek().value === "}")) {
        if (this.peek().type === "eof") throw new SubsetError("Thiếu dấu đóng khối '}'.");
        if (this.peek().type === "punct" && this.peek().value === ";") {
          this.consume();
          continue;
        }
        body.push(this.parseStmt());
      }
      this.consume();
      return body;
    }
    return [this.parseStmt()];
  }

  private parseStmt(): Stmt {
    const t = this.peek();
    if (t.type === "ident" && UNSUPPORTED_KEYWORDS.has(t.value)) {
      throw new SubsetError(
        `Từ khóa "${t.value}" nằm ngoài bộ con JavaScript cho bài JS1-01. Bài này chỉ cần function, const/let, if/else, return, Number.isSafeInteger và toán tử số học/so sánh.`,
      );
    }
    if (t.type === "ident" && t.value === "function") {
      this.consume();
      const name = this.expect("ident").value;
      this.expect("punct", "(");
      const params: string[] = [];
      while (!(this.peek().type === "punct" && this.peek().value === ")")) {
        params.push(this.expect("ident").value);
        if (this.peek().type === "punct" && this.peek().value === ",") this.consume();
      }
      this.expect("punct", ")");
      const body = this.parseBlockOrSingle();
      return { type: "fn", name, params, body };
    }
    if (t.type === "ident" && (t.value === "const" || t.value === "let" || t.value === "var")) {
      this.consume();
      const name = this.expect("ident").value;
      let init: Expr | null = null;
      if (this.peek().type === "op" && this.peek().value === "=") {
        this.consume();
        init = this.parseExpr();
      }
      if (this.peek().type === "punct" && this.peek().value === ";") this.consume();
      return { type: "var", name, init };
    }
    if (t.type === "ident" && t.value === "if") {
      this.consume();
      this.expect("punct", "(");
      const test = this.parseExpr();
      this.expect("punct", ")");
      const consequent = this.parseBlockOrSingle();
      let alternate: Stmt[] | null = null;
      if (this.peek().type === "ident" && this.peek().value === "else") {
        this.consume();
        alternate = this.parseBlockOrSingle();
      }
      return { type: "if", test, consequent, alternate };
    }
    if (t.type === "ident" && t.value === "return") {
      this.consume();
      let value: Expr | null = null;
      const next = this.peek();
      if (
        next.type !== "eof" &&
        !(next.type === "punct" && (next.value === ";" || next.value === "}"))
      ) {
        value = this.parseExpr();
      }
      if (this.peek().type === "punct" && this.peek().value === ";") this.consume();
      return { type: "return", value };
    }
    const expr = this.parseExpr();
    if (this.peek().type === "punct" && this.peek().value === ";") this.consume();
    return { type: "expr", expr };
  }

  private parseExpr(): Expr {
    return this.parseAssign();
  }

  private parseAssign(): Expr {
    if (
      this.peek().type === "ident" &&
      this.peek(1).type === "op" &&
      ["=", "+=", "-="].includes(this.peek(1).value)
    ) {
      const name = this.consume().value;
      const op = this.consume().value;
      const value = this.parseAssign();
      return { type: "assign", name, op, value };
    }
    return this.parseTernary();
  }

  private parseTernary(): Expr {
    const cond = this.parseOr();
    if (this.peek().type === "op" && this.peek().value === "?") {
      this.consume();
      const consequent = this.parseExpr();
      this.expect("op", ":");
      const alternate = this.parseExpr();
      return { type: "ternary", test: cond, consequent, alternate };
    }
    return cond;
  }

  private parseOr(): Expr {
    let left = this.parseAnd();
    while (this.peek().type === "op" && this.peek().value === "||") {
      const op = this.consume().value;
      left = { type: "binary", op, left, right: this.parseAnd() };
    }
    return left;
  }

  private parseAnd(): Expr {
    let left = this.parseEquality();
    while (this.peek().type === "op" && this.peek().value === "&&") {
      const op = this.consume().value;
      left = { type: "binary", op, left, right: this.parseEquality() };
    }
    return left;
  }

  private parseEquality(): Expr {
    let left = this.parseRelational();
    while (this.peek().type === "op" && ["===", "!==", "==", "!="].includes(this.peek().value)) {
      const op = this.consume().value;
      left = { type: "binary", op, left, right: this.parseRelational() };
    }
    return left;
  }

  private parseRelational(): Expr {
    let left = this.parseAdditive();
    while (this.peek().type === "op" && ["<", "<=", ">", ">="].includes(this.peek().value)) {
      const op = this.consume().value;
      left = { type: "binary", op, left, right: this.parseAdditive() };
    }
    return left;
  }

  private parseAdditive(): Expr {
    let left = this.parseMultiplicative();
    while (this.peek().type === "op" && ["+", "-"].includes(this.peek().value)) {
      const op = this.consume().value;
      left = { type: "binary", op, left, right: this.parseMultiplicative() };
    }
    return left;
  }

  private parseMultiplicative(): Expr {
    let left = this.parseUnary();
    while (this.peek().type === "op" && ["*", "/", "%"].includes(this.peek().value)) {
      const op = this.consume().value;
      left = { type: "binary", op, left, right: this.parseUnary() };
    }
    return left;
  }

  private parseUnary(): Expr {
    const t = this.peek();
    if (
      (t.type === "op" && ["!", "-", "+"].includes(t.value)) ||
      (t.type === "ident" && t.value === "typeof")
    ) {
      const op = this.consume().value;
      return { type: "unary", op, arg: this.parseUnary() };
    }
    return this.parsePostfix();
  }

  private parsePostfix(): Expr {
    let expr = this.parsePrimary();
    while (true) {
      if (this.peek().type === "punct" && this.peek().value === ".") {
        this.consume();
        const prop = this.expect("ident").value;
        if (expr.type !== "ident") {
          throw new SubsetError("Chỉ hỗ trợ gọi thuộc tính trực tiếp như Number.isSafeInteger hoặc Math.max.");
        }
        expr = { type: "member", object: expr.name, property: prop };
      } else if (this.peek().type === "punct" && this.peek().value === "(") {
        this.consume();
        const args: Expr[] = [];
        while (!(this.peek().type === "punct" && this.peek().value === ")")) {
          args.push(this.parseExpr());
          if (this.peek().type === "punct" && this.peek().value === ",") this.consume();
        }
        this.expect("punct", ")");
        expr = { type: "call", callee: expr, args };
      } else {
        break;
      }
    }
    return expr;
  }

  private parsePrimary(): Expr {
    const t = this.peek();
    if (t.type === "number") {
      this.consume();
      return { type: "literal", value: Number(t.value) };
    }
    if (t.type === "string") {
      this.consume();
      return { type: "literal", value: t.value };
    }
    if (t.type === "ident") {
      if (FORBIDDEN_IDENTIFIERS.has(t.value)) {
        throw new SubsetError(
          `Định danh "${t.value}" bị chặn vì lý do an toàn. Hãy chỉ dùng hàm thuần và Number/Math.`,
        );
      }
      this.consume();
      if (t.value === "true") return { type: "literal", value: true };
      if (t.value === "false") return { type: "literal", value: false };
      if (t.value === "null") return { type: "literal", value: null };
      if (t.value === "undefined") return { type: "literal", value: undefined };
      if (t.value === "NaN") return { type: "literal", value: NaN };
      if (t.value === "Infinity") return { type: "literal", value: Infinity };
      return { type: "ident", name: t.value };
    }
    if (t.type === "punct" && t.value === "(") {
      this.consume();
      const inner = this.parseExpr();
      this.expect("punct", ")");
      return inner;
    }
    throw new SubsetError(`Biểu thức không hợp lệ gần "${t.value || "cuối tệp"}".`);
  }
}

interface ExecState {
  steps: number;
  depth: number;
  logs: string[];
  functions: Map<string, { params: string[]; body: Stmt[] }>;
}

class ReturnSignal {
  constructor(public readonly value: unknown) {}
}

function tick(state: ExecState) {
  state.steps += 1;
  if (state.steps > MAX_EXEC_STEPS) {
    throw new SubsetError("Vượt quá giới hạn số bước thực thi cho phép (tránh vòng lặp/đệ quy vô hạn).");
  }
}

function evalExpr(expr: Expr, env: Map<string, unknown>, state: ExecState): unknown {
  tick(state);
  switch (expr.type) {
    case "literal":
      return expr.value;
    case "ident":
      return env.get(expr.name);
    case "member": {
      if (expr.object === "Number") {
        if (expr.property === "isSafeInteger") return Number.isSafeInteger;
        if (expr.property === "isInteger") return Number.isInteger;
        if (expr.property === "isFinite") return Number.isFinite;
        if (expr.property === "isNaN") return Number.isNaN;
        if (expr.property === "MAX_SAFE_INTEGER") return Number.MAX_SAFE_INTEGER;
      }
      if (expr.object === "Math") {
        if (expr.property === "max") return Math.max;
        if (expr.property === "min") return Math.min;
        if (expr.property === "floor") return Math.floor;
        if (expr.property === "ceil") return Math.ceil;
        if (expr.property === "trunc") return Math.trunc;
        if (expr.property === "abs") return Math.abs;
      }
      if (expr.object === "console" && expr.property === "log") {
        return (...args: unknown[]) => {
          state.logs.push(args.map((a) => String(a)).join(" "));
          return undefined;
        };
      }
      throw new SubsetError(`Thuộc tính ${expr.object}.${expr.property} không nằm trong danh sách cho phép.`);
    }
    case "unary": {
      const v = evalExpr(expr.arg, env, state);
      if (expr.op === "!") return !v;
      if (expr.op === "-") return -(v as number);
      if (expr.op === "+") return +(v as number);
      if (expr.op === "typeof") return typeof v;
      throw new SubsetError(`Toán tử một ngôi "${expr.op}" không được hỗ trợ.`);
    }
    case "binary": {
      if (expr.op === "&&") {
        const l = evalExpr(expr.left, env, state);
        return l ? evalExpr(expr.right, env, state) : l;
      }
      if (expr.op === "||") {
        const l = evalExpr(expr.left, env, state);
        return l ? l : evalExpr(expr.right, env, state);
      }
      const l = evalExpr(expr.left, env, state);
      const r = evalExpr(expr.right, env, state);
      switch (expr.op) {
        case "===":
          return l === r;
        case "!==":
          return l !== r;
        case "==":
          return l == r;
        case "!=":
          return l != r;
        case "<":
          return (l as number) < (r as number);
        case "<=":
          return (l as number) <= (r as number);
        case ">":
          return (l as number) > (r as number);
        case ">=":
          return (l as number) >= (r as number);
        case "+":
          return (l as any) + (r as any);
        case "-":
          return (l as number) - (r as number);
        case "*":
          return (l as number) * (r as number);
        case "/":
          return (l as number) / (r as number);
        case "%":
          return (l as number) % (r as number);
        default:
          throw new SubsetError(`Toán tử "${expr.op}" không được hỗ trợ.`);
      }
    }
    case "ternary":
      return evalExpr(expr.test, env, state)
        ? evalExpr(expr.consequent, env, state)
        : evalExpr(expr.alternate, env, state);
    case "assign": {
      const val = evalExpr(expr.value, env, state);
      if (expr.op === "=") {
        env.set(expr.name, val);
        return val;
      }
      const prev = env.get(expr.name) as number;
      const next = expr.op === "+=" ? prev + (val as number) : prev - (val as number);
      env.set(expr.name, next);
      return next;
    }
    case "call": {
      const args = expr.args.map((a) => evalExpr(a, env, state));
      if (expr.callee.type === "ident") {
        const fn = state.functions.get(expr.callee.name);
        if (!fn) {
          if (expr.callee.name === "isNaN") return Number.isNaN(args[0]);
          if (expr.callee.name === "isFinite") return Number.isFinite(args[0]);
          throw new SubsetError(`Hàm "${expr.callee.name}" chưa được khai báo hoặc không được phép gọi.`);
        }
        return invokeFn(fn, args, state);
      }
      const target = evalExpr(expr.callee, env, state);
      if (typeof target !== "function") {
        throw new SubsetError("Biểu thức không phải hàm có thể gọi.");
      }
      return (target as (...a: unknown[]) => unknown)(...args);
    }
  }
}

function execBlock(stmts: Stmt[], env: Map<string, unknown>, state: ExecState): void {
  for (const stmt of stmts) {
    tick(state);
    if (stmt.type === "fn") {
      state.functions.set(stmt.name, { params: stmt.params, body: stmt.body });
    } else if (stmt.type === "var") {
      env.set(stmt.name, stmt.init ? evalExpr(stmt.init, env, state) : undefined);
    } else if (stmt.type === "if") {
      if (evalExpr(stmt.test, env, state)) {
        execBlock(stmt.consequent, env, state);
      } else if (stmt.alternate) {
        execBlock(stmt.alternate, env, state);
      }
    } else if (stmt.type === "return") {
      throw new ReturnSignal(stmt.value ? evalExpr(stmt.value, env, state) : undefined);
    } else if (stmt.type === "expr") {
      evalExpr(stmt.expr, env, state);
    }
  }
}

function invokeFn(
  fn: { params: string[]; body: Stmt[] },
  args: unknown[],
  state: ExecState,
): unknown {
  if (state.depth >= MAX_CALL_DEPTH) {
    throw new SubsetError("Độ sâu gọi hàm vượt giới hạn cho phép.");
  }
  state.depth += 1;
  const localEnv = new Map<string, unknown>();
  fn.params.forEach((p, idx) => localEnv.set(p, args[idx]));
  try {
    execBlock(fn.body, localEnv, state);
    return undefined;
  } catch (signal) {
    if (signal instanceof ReturnSignal) return signal.value;
    throw signal;
  } finally {
    state.depth -= 1;
  }
}

export interface JsTestCaseResult {
  label: string;
  args: [unknown, unknown];
  expected: number | null;
  actual: unknown;
  passed: boolean;
  hintOnFail: string;
  hidden?: boolean;
}

export const JS1_01_VISIBLE_CASES: readonly {
  label: string;
  args: [unknown, unknown];
  expected: number | null;
  group: "normal" | "boundary" | "invalid";
  hintOnFail: string;
}[] = [
  {
    label: "remaining(45, 18)",
    args: [45, 18],
    expected: 27,
    group: "normal",
    hintOnFail: "So lại thứ tự kế hoạch (total) và thời gian đã học (done).",
  },
  {
    label: "remaining(25, 25)",
    args: [25, 25],
    expected: 0,
    group: "boundary",
    hintOnFail: "Vừa đủ cũng là hoàn thành (kết quả phải bằng 0).",
  },
  {
    label: "remaining(15, 19)",
    args: [15, 19],
    expected: 0,
    group: "boundary",
    hintOnFail: "Kết quả không được âm khi học vượt kế hoạch.",
  },
  {
    label: "remaining(0, 0)",
    args: [0, 0],
    expected: 0,
    group: "boundary",
    hintOnFail: "Phân biệt số 0 hợp lệ với giá trị bị thiếu.",
  },
  {
    label: 'remaining("30", 3)',
    args: ["30", 3],
    expected: null,
    group: "invalid",
    hintOnFail: "Hợp đồng đòi hỏi kiểu số, không dựa vào phép ép kiểu ngầm.",
  },
  {
    label: "remaining(10, -1)",
    args: [10, -1],
    expected: null,
    group: "invalid",
    hintOnFail: "Kiểm tra số âm cho cả hai tham số total và done.",
  },
];

// Additional non-hardcoded boundary & type cases to prevent constant-lookup solutions
const EXTRA_CHECK_CASES: readonly {
  label: string;
  args: [unknown, unknown];
  expected: number | null;
  group: "normal" | "boundary" | "invalid";
  hintOnFail: string;
}[] = [
  {
    label: "Ca bổ sung: remaining(60, 12)",
    args: [60, 12],
    expected: 48,
    group: "normal",
    hintOnFail: "Hàm phải tính tổng quát cho mọi cặp số hợp lệ, không gán cứng hằng số ví dụ.",
  },
  {
    label: "Ca bổ sung: remaining(0, 5)",
    args: [0, 5],
    expected: 0,
    group: "boundary",
    hintOnFail: "Khi kế hoạch 0 phút và đã học 5 phút, kết quả vẫn là 0.",
  },
  {
    label: "Ca bổ sung: remaining(10.5, 2)",
    args: [10.5, 2],
    expected: null,
    group: "invalid",
    hintOnFail: "Số thập phân không phải số nguyên an toàn — cần trả về null.",
  },
  {
    label: "Ca bổ sung: remaining(-5, 0)",
    args: [-5, 0],
    expected: null,
    group: "invalid",
    hintOnFail: "Kiểm tra tham số total âm phải trả về null.",
  },
  {
    label: "Ca bổ sung: remaining(10, NaN)",
    args: [10, NaN],
    expected: null,
    group: "invalid",
    hintOnFail: "NaN không phải số nguyên hợp lệ — hãy dùng Number.isSafeInteger.",
  },
  {
    label: "Ca bổ sung: remaining(10, undefined)",
    args: [10, undefined],
    expected: null,
    group: "invalid",
    hintOnFail: "Thiếu tham số (undefined) phải trả về null.",
  },
  {
    label: "Ca bổ sung: remaining(9007199254740992, 1)",
    args: [9007199254740992, 1],
    expected: null,
    group: "invalid",
    hintOnFail: "Số vượt quá Number.MAX_SAFE_INTEGER không còn chính xác — dùng Number.isSafeInteger.",
  },
];

function parseUserLiteral(raw: string): { ok: true; value: unknown } | { ok: false } {
  const s = raw.trim();
  if (!s) return { ok: false };
  if (s === "null") return { ok: true, value: null };
  if (s === "undefined") return { ok: true, value: undefined };
  if (s === "NaN") return { ok: true, value: NaN };
  if (s === "true") return { ok: true, value: true };
  if (s === "false") return { ok: true, value: false };
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return { ok: true, value: s.slice(1, -1) };
  }
  if (/^-?\d+(\.\d+)?$/.test(s)) return { ok: true, value: Number(s) };
  return { ok: false };
}

function oracleRemaining(total: unknown, done: unknown): number | null {
  if (
    !Number.isSafeInteger(total) ||
    !Number.isSafeInteger(done) ||
    (total as number) < 0 ||
    (done as number) < 0
  ) {
    return null;
  }
  return Math.max(0, (total as number) - (done as number));
}

export interface JsEvaluationOutput {
  evaluation: EvaluationSummary;
  caseResults: JsTestCaseResult[];
  consoleLogs: string[];
  syntaxError: string | null;
}

export function evaluateJs101(input: {
  code: string;
  customTotal?: string;
  customDone?: string;
  customExpected?: string;
  explanation?: string;
}): JsEvaluationOutput {
  const warnings: string[] = [];
  if (input.code.length > MAX_CODE_BYTES) {
    return {
      syntaxError: `Mã nguồn vượt giới hạn ${MAX_CODE_BYTES} ký tự.`,
      caseResults: [],
      consoleLogs: [],
      evaluation: {
        roomId: "JS1-01",
        passed: false,
        score: 0,
        maxScore: 100,
        mandatoryPassed: false,
        criteria: [],
        warnings: [`Giới hạn kích thước mã JS1-01 là ${MAX_CODE_BYTES} ký tự.`],
        summary: "Mã vượt quá kích thước cho phép.",
        evaluatedAt: new Date().toISOString(),
        mode: "local_practice",
      },
    };
  }

  let stmts: Stmt[];
  try {
    const tokens = tokenize(input.code);
    stmts = new Parser(tokens).parseProgram();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Lỗi cú pháp JavaScript.";
    return {
      syntaxError: msg,
      caseResults: [],
      consoleLogs: [],
      evaluation: {
        roomId: "JS1-01",
        passed: false,
        score: 0,
        maxScore: 100,
        mandatoryPassed: false,
        criteria: [
          {
            id: "syntax",
            label: "Cú pháp & bộ con JavaScript hợp lệ",
            passed: false,
            mandatory: true,
            points: 0,
            maxPoints: 100,
            feedback: msg,
          },
        ],
        warnings: [],
        summary: msg,
        evaluatedAt: new Date().toISOString(),
        mode: "local_practice",
      },
    };
  }

  const baseState: ExecState = { steps: 0, depth: 0, logs: [], functions: new Map() };
  try {
    execBlock(stmts, new Map(), baseState);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Lỗi khi khởi tạo hàm.";
    return {
      syntaxError: msg,
      caseResults: [],
      consoleLogs: baseState.logs,
      evaluation: {
        roomId: "JS1-01",
        passed: false,
        score: 0,
        maxScore: 100,
        mandatoryPassed: false,
        criteria: [],
        warnings: [],
        summary: msg,
        evaluatedAt: new Date().toISOString(),
        mode: "local_practice",
      },
    };
  }

  const remainingFn = baseState.functions.get("remaining");
  if (!remainingFn) {
    const msg = "Chưa tìm thấy hàm `function remaining(total, done) { ... }`.";
    return {
      syntaxError: msg,
      caseResults: [],
      consoleLogs: baseState.logs,
      evaluation: {
        roomId: "JS1-01",
        passed: false,
        score: 0,
        maxScore: 100,
        mandatoryPassed: false,
        criteria: [],
        warnings: [],
        summary: msg,
        evaluatedAt: new Date().toISOString(),
        mode: "local_practice",
      },
    };
  }

  const allCases = [
    ...JS1_01_VISIBLE_CASES.map((c) => ({ ...c, hidden: false })),
    ...EXTRA_CHECK_CASES.map((c) => ({ ...c, hidden: true })),
  ];

  const caseResults: JsTestCaseResult[] = [];
  const allLogs: string[] = [...baseState.logs];
  let printedWithoutReturn = false;

  for (const tc of allCases) {
    const runState: ExecState = {
      steps: 0,
      depth: 0,
      logs: [],
      functions: baseState.functions,
    };
    let actual: unknown;
    let runtimeError: string | null = null;
    try {
      actual = invokeFn(remainingFn, tc.args, runState);
    } catch (err) {
      runtimeError = err instanceof Error ? err.message : "Lỗi thực thi.";
      actual = `LỖI: ${runtimeError}`;
    }
    if (runState.logs.length > 0) {
      allLogs.push(...runState.logs.slice(0, 4));
      if (actual === undefined) printedWithoutReturn = true;
    }
    const passed = runtimeError === null && Object.is(actual, tc.expected);
    caseResults.push({
      label: tc.label,
      args: tc.args,
      expected: tc.expected,
      actual,
      passed,
      hintOnFail: runtimeError ?? tc.hintOnFail,
      hidden: tc.hidden,
    });
  }

  if (printedWithoutReturn) {
    warnings.push(
      "Bạn đang dùng console.log nhưng hàm trả về undefined. Hãy dùng từ khóa return để trả giá trị.",
    );
  }

  const byGroup = (group: "normal" | "boundary" | "invalid") =>
    allCases
      .map((c, idx) => ({ c, r: caseResults[idx] }))
      .filter((x) => x.c.group === group);

  const normalGroup = byGroup("normal");
  const boundaryGroup = byGroup("boundary");
  const invalidGroup = byGroup("invalid");

  const normalPassed = normalGroup.every((x) => x.r.passed);
  const boundaryPassed = boundaryGroup.every((x) => x.r.passed);
  const invalidPassed = invalidGroup.every((x) => x.r.passed);

  // Step 4: Learner's custom test case (10 pts)
  let customPassed = false;
  let customFeedback =
    "Nhập một cặp (total, done) mới khác 6 ca mẫu cùng kết quả kỳ vọng để kiểm chứng hợp đồng.";
  const parsedT = parseUserLiteral(input.customTotal ?? "");
  const parsedD = parseUserLiteral(input.customDone ?? "");
  const parsedE = parseUserLiteral(input.customExpected ?? "");
  if (parsedT.ok && parsedD.ok && parsedE.ok) {
    const isDuplicate = JS1_01_VISIBLE_CASES.some(
      (c) => Object.is(c.args[0], parsedT.value) && Object.is(c.args[1], parsedD.value),
    );
    const oracle = oracleRemaining(parsedT.value, parsedD.value);
    if (isDuplicate) {
      customFeedback = "Ca tự viết trùng với ca mẫu sẵn có. Hãy chọn cặp giá trị khác.";
    } else if (!Object.is(oracle, parsedE.value)) {
      customFeedback = `Theo hợp đồng, remaining(${input.customTotal}, ${input.customDone}) phải trả về ${String(oracle)}, chưa khớp kỳ vọng ${String(parsedE.value)}.`;
    } else {
      const customState: ExecState = { steps: 0, depth: 0, logs: [], functions: baseState.functions };
      try {
        const out = invokeFn(remainingFn, [parsedT.value, parsedD.value], customState);
        if (Object.is(out, oracle)) {
          customPassed = true;
          customFeedback = `Đạt: Ca tự viết remaining(${input.customTotal}, ${input.customDone}) === ${String(oracle)} khớp hợp đồng và vượt qua kiểm thử.`;
        } else {
          customFeedback = `Hàm hiện tại trả về ${String(out)} thay vì ${String(oracle)} ở ca tự viết của bạn.`;
        }
      } catch (err) {
        customFeedback = err instanceof Error ? err.message : "Lỗi chạy ca tự viết.";
      }
    }
  }

  // Step 5: Explanation (10 pts)
  const exp = (input.explanation ?? "").trim();
  const expPassed = exp.length >= 20;

  const criteria: CriterionResult[] = [
    {
      id: "normal-cases",
      label: "1. Kết quả thông thường (remaining(45, 18) & ca tổng quát)",
      passed: normalPassed,
      mandatory: true,
      points: normalPassed ? 25 : 0,
      maxPoints: 25,
      feedback: normalPassed
        ? "Đạt: Hàm tính chính xác số phút còn lại cho các trường hợp thông thường."
        : normalGroup.find((x) => !x.r.passed)?.r.hintOnFail ?? "Chưa đúng với ca thông thường.",
    },
    {
      id: "boundary-cases",
      label: "2. Ca biên (bằng nhau, học vượt kế hoạch, 0 phút)",
      passed: boundaryPassed,
      mandatory: true,
      points: boundaryPassed ? 25 : 0,
      maxPoints: 25,
      feedback: boundaryPassed
        ? "Đạt: Không bao giờ trả số âm và giữ đúng giá trị 0 hợp lệ."
        : boundaryGroup.find((x) => !x.r.passed)?.r.hintOnFail ?? "Chưa đúng ở ca biên.",
    },
    {
      id: "invalid-inputs",
      label: "3. Từ chối đầu vào sai kiểu, số âm, số lẻ, NaN, thiếu tham số",
      passed: invalidPassed,
      mandatory: true,
      points: invalidPassed ? 30 : 0,
      maxPoints: 30,
      feedback: invalidPassed
        ? "Đạt: Trả về null chặt chẽ theo hợp đồng số nguyên an toàn không âm."
        : invalidGroup.find((x) => !x.r.passed)?.r.hintOnFail ?? "Chưa lọc hết dữ liệu không hợp lệ.",
    },
    {
      id: "custom-case",
      label: "4. Một ca kiểm thử tự viết hợp lệ",
      passed: customPassed,
      mandatory: false,
      points: customPassed ? 10 : 0,
      maxPoints: 10,
      feedback: customFeedback,
    },
    {
      id: "explain-contract",
      label: "5. Giải thích ngắn gọn vì sao phải kiểm tra kiểu & chặn số âm",
      passed: expPassed,
      mandatory: false,
      points: expPassed ? 10 : 0,
      maxPoints: 10,
      pendingManualReview: true,
      feedback: expPassed
        ? "Đã ghi nhận phần giải thích của bạn (chấm luyện tập cục bộ M1)."
        : "Viết ít nhất 1 câu (≥ 20 ký tự) giải thích quy tắc kiểm tra dữ liệu của hàm.",
    },
  ];

  const score = criteria.reduce((s, c) => s + c.points, 0);
  const mandatoryPassed = criteria.filter((c) => c.mandatory).every((c) => c.passed);
  const passed = mandatoryPassed && score >= 80;

  return {
    syntaxError: null,
    caseResults,
    consoleLogs: allLogs.slice(0, 12),
    evaluation: {
      roomId: "JS1-01",
      passed,
      score,
      maxScore: 100,
      mandatoryPassed,
      criteria,
      warnings,
      summary: passed
        ? `Đạt mức luyện tập (${score}/100)! Toàn bộ ca bắt buộc và ca mở rộng đều vượt qua.`
        : `Chưa đạt (${score}/100). Xem bảng ca kiểm thử bên dưới để biết trường hợp nào còn sai.`,
      evaluatedAt: new Date().toISOString(),
      mode: "local_practice",
    },
  };
}
