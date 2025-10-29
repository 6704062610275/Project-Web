import './App.css';
import NavBar from './NavBar';
import BisectionCalculator from './BisectionCalculator';

function App() {
  return (
    <>
      <NavBar />
      <div className="container">
        <BisectionCalculator />
      </div>
    </>
  );
}

export default App;