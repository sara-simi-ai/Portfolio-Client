import './App.css';
import ProjectsPage from './components/ProjectsPage/ProjectsPage';
import React from "react";
import SummarySquares from './components/SummarySqueres/SummarySquares';
import PageTitle from './components/TopBar/PageTitle/PageTitle';
import MainTabs from './components/MainTabs/MainTabs';

function App() {

  return (
    <div className="App" dir="rtl">
      <PageTitle />
      <MainTabs />
      <SummarySquares/>
      
      <ProjectsPage />
    </div>
  );
}

export default App;