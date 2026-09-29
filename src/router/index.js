import { createRouter, createWebHashHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import AnalysisView from "../views/AnalysisView.vue";
import HistoryView from "../views/HistoryView.vue";
import ReferenceView from "../views/ReferenceVIew.vue";
import ComparisonView from "../views/ComparisonView.vue";
import CbcComparisonView from "../views/CbcComparisonView.vue";

const routes = [
  {
    path: "/",
    name: "home",
    component: HomeView,
  },
  {
    path: "/analysis",
    name: "analysis",
    component: AnalysisView,
  },
  {
    path: "/history",
    name: "history",
    component: HistoryView,
  },
  {
    path: "/reference",
    name: "reference",
    component: ReferenceView,
  },
  {
    path: "/comparison",
    name: "comparison",
    component: ComparisonView,
  },
  {
    path: "/cbc-comparison",
    name: "cbcComparison",
    component: CbcComparisonView,
  },
];

const router = createRouter({
  history: createWebHashHistory(), // Для офлайн работы используем hash mode
  routes,
});

export default router;
