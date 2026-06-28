import React from "react";
import { useProjects } from "../../services/context/ProjectsContext";
import { GapIndicator } from "../ProjectsList/Project/ProjectElements/ProjectElements";
import { formatMoney } from "../../utils/formatMoney";
import "./SummarySquares.css";

export default function SummarySquares() {
  const { summaryData, isLoading } = useProjects();
  const { totalCount, totalActive, totalHR, totalProc, totalBudget, totalGap } = summaryData;

  const summaryCards = [
    { label: "פרויקטים", value: totalCount, subText: `פעילים: ${totalActive}` },
    { label: `תקציב כ"א`, value: formatMoney(totalHR) },
    { label: "תקציב רכש", value: formatMoney(totalProc) },
    { label: "סה''כ תקציב", value: formatMoney(totalBudget) },
    { label: "פערים", value: <GapIndicator value={totalGap} /> },
  ];

  if (isLoading) return <div className="ss-wrapper">טוען סיכומים...</div>;

  return (
    <div className="ss-wrapper">
      <div className="ss-grid">
        {summaryCards.map(({ label, value, subText }) => (
          <div key={label} className="ss-card">
            <div className="ss-title">{label}</div>
            <div className="ss-value">{value}</div>
            {subText && <div className="ss-sub">{subText}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}