class NumericalMethod {
  constructor() {
    if (this.constructor === NumericalMethod) {
      throw new Error("Abstract classes can't be instantiated.");
    }
  }
  solve() {
    throw new Error("Method 'solve()' must be implemented.");
  }
}

class EquationParser {
  parse(equationString) {
    return (x) => {
      try {
        return new Function('x', 'return ' + equationString.replace(/\^/g, '**'))(x);
      } catch (e) {
        throw new Error("Invalid equation");
      }
    };
  }
}

class BisectionMethod extends NumericalMethod {
  _equationString;
  _a;
  _b;
  _tolerance;
  _func;
  _parser; 

  constructor(equationString, a, b, tolerance = 0.0001) {
    super(); 
    this._equationString = equationString;
    this._a = Number(a);
    this._b = Number(b);
    this._tolerance = Number(tolerance);
    
    this._parser = new EquationParser();
    this._func = this._parser.parse(this._equationString);

    if (this._func(this._a) * this._func(this._b) >= 0) {
      throw new Error("Function must have different signs at a and b.");
    }
  }

  solve() {
    let a = this._a;
    let b = this._b;
    let c = a; 
    let iterations = 0;
    const MAX_ITERATIONS = 1000;

    while ((b - a) >= this._tolerance && iterations < MAX_ITERATIONS) {
      c = (a + b) / 2;

      if (this._func(c) === 0.0) {
        break;
      }

      if (this._func(c) * this._func(a) < 0) {
        b = c;
      } else {
        a = c;
      }
      iterations++;
    }
    
    return {
      root: c.toFixed(6),
      iterations: iterations,
      equation: this._equationString
    };
  }
}

module.exports = {
  BisectionMethod,
  EquationParser,
  NumericalMethod
};