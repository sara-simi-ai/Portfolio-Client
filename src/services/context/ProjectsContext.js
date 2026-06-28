import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { getProjectByYear, insertProject, updateProject } from "../api/generalApi";
import { calculateProjectFinance } from "../../utils/calculateProjectFinance";

const ProjectsContext = createContext();

export function ProjectsProvider({ children }) {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedYear, setSelectedYear] = useState(2025);
  const [activeTab, setActiveTab] = useState("projects");
  const [viewMode, setViewMode] = useState("cards"); // "cards" | "list"
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  const [filters, setFilters] = useState({
    search: "",
    agaff: "",
    yechidaMevatzat: "",
    maslol: "",        // "" | "KIYUM" | "HITAZMUT"
    logHemsheci: "",   // "" | "yes" | "no"
  });

  const projectFinanceMap = useMemo(() => {
  const map = {};
  projects.forEach((p) => {
    map[p.id] = calculateProjectFinance(p);
  });
  return map;
}, [projects]);

  useEffect(() => {
    async function fetchProjects() {
      setIsLoading(true);
      try {
        const data = await getProjectByYear(selectedYear);
        setProjects(data || []);
        setSelectedProjectId(null);
      } catch (err) {
        console.error("שגיאה בטעינת פרויקטים לשנה הנבחרת:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchProjects();
  }, [selectedYear]);

  const updateFilter = (filterName, value) => {
    setFilters((prev) => ({ ...prev, [filterName]: value }));
  };

  const clearFilters = () => {
    setFilters({ search: "", agaff: "", yechidaMevatzat: "", maslol: "", logHemsheci: "" });
  };

  // אופציות לתפריטי הסינון, נגזרות מהפרויקטים שהגיעו מהשרת
  const filterOptions = useMemo(() => {
    const uniq = (key) =>
      Array.from(new Set(projects.map((p) => p[key]).filter(Boolean))).sort();

    return {
      agaff: uniq("agaff"),
      yechidaMevatzat: uniq("yechidaMevatzat"),
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        !filters.search ||
        project.projectName?.toLowerCase().includes(filters.search.toLowerCase()) ||
        project.teur?.toLowerCase().includes(filters.search.toLowerCase());

      const matchesAgaff = !filters.agaff || project.agaff === filters.agaff;
      const matchesYechida = !filters.yechidaMevatzat || project.yechidaMevatzat === filters.yechidaMevatzat;
      const matchesMaslol = !filters.maslol || project.maslol === filters.maslol;

      let matchesHemsheci = true;
      if (filters.logHemsheci === "yes") matchesHemsheci = project.logHemsheci === true;
      if (filters.logHemsheci === "no") matchesHemsheci = project.logHemsheci === false;

      return matchesSearch && matchesAgaff && matchesYechida && matchesMaslol && matchesHemsheci;
    });
  }, [projects, filters]);

  // פירוט פר-פרויקט — שימוש ישיר בערכים שכבר חושבו ב-calculateProjectFinance
  // (pearim/achuzPearim/statusPearim), בלי לחשב את הפער מחדש.
  const gapDetails = useMemo(() => {
    return filteredProjects.map((p) => {
      const financeData = projectFinanceMap[p.id] || {};
      return {
        id: p.id,
        name: p.projectName || p.teur || "—",
        financeData,
      };
    });
  }, [filteredProjects, projectFinanceMap]);

  const summaryData = useMemo(() => {
    let totalHR = 0;
    let totalProc = 0;
    let totalGap = 0;
    let totalActive = 0;

    filteredProjects.forEach((p) => {
      const financeData = projectFinanceMap[p.id];
      totalHR += financeData?.totalTakzivCoachAdam || 0;
      totalProc += financeData?.totalTakzivRechesh || 0;
      totalGap += financeData?.pearim || 0;
      if (p.active) totalActive += 1;
    });

    return {
      totalCount: filteredProjects.length,
      totalActive,
      totalHR,
      totalProc,
      totalBudget: totalHR + totalProc,
      totalGap,
    };
  }, [filteredProjects, projectFinanceMap]);

  const addNewProject = async (projectData) => {
    const fullData = { ...projectData, year: selectedYear };
    const savedProject = await insertProject(fullData);
    setProjects((prev) => [...prev, savedProject]);
    return savedProject;
  };

  const updateProjectData = async (projectData) => {
    const updated = await updateProject(projectData);
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    return updated;
  };

  const selectedProject = useMemo(() => {
    return projects.find((p) => p.id === selectedProjectId) || null;
  }, [projects, selectedProjectId]);

  const value = {
    projects,
    filteredProjects,
    projectFinanceMap,
    summaryData,
    gapDetails,
    isLoading,
    selectedYear,
    setSelectedYear,
    activeTab,
    setActiveTab,
    viewMode,
    setViewMode,
    selectedProjectId,
    setSelectedProjectId,
    selectedProject,
    filters,
    filterOptions,
    updateFilter,
    clearFilters,
    addNewProject,
    updateProjectData,
  };

  return <ProjectsContext.Provider value={value}>{children}</ProjectsContext.Provider>;
}

export function useProjects() {
  const context = useContext(ProjectsContext);
  if (!context) {
    throw new Error("useProjects must be used within a ProjectsProvider");
  }
  return context;
}