import React from "react";
import { formatMoney } from "../../../../utils/formatMoney";
import "./ProjectElements.css";

export const StatusPill = ({ maslol }) => {
  const isKiyum = maslol === "KIYUM";
  return (
    <span className={`badge ${isKiyum ? "b-kioom" : "b-hit"}`}>
      {isKiyum ? "קיום" : "התעצמות"}
    </span>
  );
};

/**
 * תצוגה משותפת לכל סכום פער (חיובי/שלילי) עם חץ מתאים.
 * משמש גם בשורת/כרטיס פרויקט בודד וגם בריבועי הסיכום.
 */
export const GapIndicator = ({ value, statusPearim, achuzPearim, className = "" }) => {
  const isNegative = value < 0;
  const fallbackStatus = isNegative ? "geraon" : "odef";
  const status = statusPearim || fallbackStatus;

  return (
    <span className={`pc-gap pc-gap--${status} ${className}`}>
      {isNegative ? "▼ " : "▲ +"}
      {formatMoney(value)}
      {achuzPearim !== undefined && ` (${achuzPearim}%)`}
    </span>
  );
};

export const BudgetGap = ({ financeData }) => {
  const { pearim, achuzPearim, statusPearim } = financeData;

  return (
    <GapIndicator value={pearim} achuzPearim={achuzPearim} statusPearim={statusPearim} />
  );
};