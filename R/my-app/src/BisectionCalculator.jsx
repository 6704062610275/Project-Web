import React, { Component } from 'react';

class BisectionCalculator extends Component {
  
  constructor(props) {
    super(props);
    this.state = {
      equation: 'x**3 - x - 2',
      a: '1',
      b: '2',
      tolerance: '0.0001',
      result: null,
      error: null,
      history: [], 
    };

    this.handleChange = this.handleChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
    this.fetchHistory = this.fetchHistory.bind(this);
    this.handleSave = this.handleSave.bind(this);
    this.handleDelete = this.handleDelete.bind(this);
  }

  componentDidMount() {
    this.fetchHistory();
  }

  fetchHistory() {
    fetch('http://localhost:3001/api/history')
      .then(res => res.json())
      .then(data => this.setState({ history: data }))
      .catch(err => console.error("Error fetching history:", err));
  }

  handleChange(event) {
    this.setState({ [event.target.name]: event.target.value });
  }

  handleSubmit(event) {
    event.preventDefault();
    const { equation, a, b, tolerance } = this.state;

    fetch('http://localhost:3001/api/calculate/bisection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ equation, a, b, tolerance }),
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        this.setState({ error: data.error, result: null });
      } else {
        this.setState({ result: data, error: null });
      }
    })
    .catch(err => this.setState({ error: 'Failed to connect to API', result: null }));
  }

  handleSave() {
    const { result } = this.state;
    if (!result) return;

    fetch('http://localhost:3001/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result), 
    })
    .then(res => res.json())
    .then(newHistoryItem => {
      this.setState(prevState => ({
        history: [...prevState.history, newHistoryItem]
      }));
    });
  }

  handleDelete(id) {
    fetch(`http://localhost:3001/api/history/${id}`, {
      method: 'DELETE',
    })
    .then(() => {
      this.setState(prevState => ({
        history: prevState.history.filter(item => item.id !== id)
      }));
    });
  }

  render() {
    const { equation, a, b, tolerance, result, error, history } = this.state;

    return (
      <div className="bisection-container">
        
        <div className="calculator-panel">
          <form onSubmit={this.handleSubmit} className="calculator-form">
            <h3>Calculate Root</h3>
            <div className="form-group">
              <label>Equation (e.g., x**3 - x - 2)</label>
              <input type="text" name="equation" value={equation} onChange={this.handleChange} />
            </div>
            <div className="form-group">
              <label>a</label>
              <input type="text" name="a" value={a} onChange={this.handleChange} />
            </div>
            <div className="form-group">
              <label>b</label>
              <input type="text" name="b" value={b} onChange={this.handleChange} />
            </div>
            <div className="form-group">
              <label>Tolerance</label>
              <input type="text" name="tolerance" value={tolerance} onChange={this.handleChange} />
            </div>
            <button type="submit" className="btn btn-calculate">Calculate</button>
          </form>

          <div className="results-display">
            <h3>Result</h3>
            {error && <div className="error-message">{error}</div>}
            {result && !error && (
              <div className="result-item">
                <p>Equation: {result.equation}</p>
                <p>Root: <strong>{result.root}</strong></p>
                <p>Iterations: {result.iterations}</p>
                <button onClick={this.handleSave} className="btn btn-save">Save Result</button>
              </div>
            )}
          </div>
        </div>

        <div className="history-section">
          <h3>Calculation History</h3>
          <ul>
            {history.length === 0 && <p>No history yet.</p>}
            {history.map(item => (
              <li key={item.id}>
                <span>{item.equation} = <strong>{item.root}</strong></span>
                <button onClick={() => this.handleDelete(item.id)} className="btn btn-delete">Delete</button>
              </li>
            ))}
          </ul>
        </div>
        
      </div>
    );
  }
}

export default BisectionCalculator;