// Minimal DOMMatrix polyfill sufficient for pdf.js usage in Node/Turbopack.
// It only implements what pdf.js typically touches for transform math.
export class DOMMatrix {
    a: number; b: number; c: number; d: number; e: number; f: number;
  
    constructor(init?: number[] | DOMMatrix) {
      if (Array.isArray(init)) {
        const [a, b, c, d, e, f] = init;
        this.a = a ?? 1; this.b = b ?? 0; this.c = c ?? 0;
        this.d = d ?? 1; this.e = e ?? 0; this.f = f ?? 0;
      } else if (init && typeof init === "object") {
        this.a = init.a; this.b = init.b; this.c = init.c;
        this.d = init.d; this.e = init.e; this.f = init.f;
      } else {
        this.a = 1; this.b = 0; this.c = 0; this.d = 1; this.e = 0; this.f = 0;
      }
    }
  
    static fromMatrix(m: DOMMatrix) {
      return new DOMMatrix([m.a, m.b, m.c, m.d, m.e, m.f]);
    }
  
    multiply(other: DOMMatrix) {
      const a = this.a * other.a + this.c * other.b;
      const b = this.b * other.a + this.d * other.b;
      const c = this.a * other.c + this.c * other.d;
      const d = this.b * other.c + this.d * other.d;
      const e = this.a * other.e + this.c * other.f + this.e;
      const f = this.b * other.e + this.d * other.f + this.f;
      return new DOMMatrix([a, b, c, d, e, f]);
    }
  }
  