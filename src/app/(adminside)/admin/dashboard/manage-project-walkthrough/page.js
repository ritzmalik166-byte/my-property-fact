import axios from "axios";
import ManageProjectWalkthrough from "./manageProjectWalkthrough";
import { filterHiddenProjects } from "@/app/_global_components/hiddenBuilderUtils";

export const dynamic = "force-dynamic";

const stripHtml = (html = "") =>
  html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

const toPreview = (html = "") => {
  const plainText = stripHtml(html);
  if (!plainText) return "";
  return plainText.length > 120 ? `${plainText.slice(0, 120)}...` : plainText;
};

// Admin must not use the public 60s project cache, or newly added projects
// (which have no walkthrough yet) are missing from the list and the dropdown.
const fetchProjectsFresh = async () => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}projects`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Failed to fetch projects");
  const data = await response.json();
  return filterHiddenProjects(Array.isArray(data) ? data : []).map(
    ({ id, projectName }) => ({ id, projectName }),
  );
};

const fetchProjects = async () => {
  try {
    const projectResponse = await fetchProjectsFresh();
    const walkthroughResponse = await axios.get(
      `${process.env.NEXT_PUBLIC_API_URL}project-walkthrough/get`,
    );
    const walkthroughData = Array.isArray(walkthroughResponse.data)
      ? walkthroughResponse.data
      : [];
    const list = walkthroughData.map((item, index) => ({
      id: item.id,
      projectId: item.projectId,
      projectName: item.projectName,
      walkthroughDesc: toPreview(item.walkthroughDesc),
      index: index + 1,
    }));
    return [list, projectResponse];
  } catch (error) {
    console.error("Failed to load project walkthrough page data:", error);
    return [[], []];
  }
};

export default async function ManageProjectWalkthroughPage() {
  const [list, projectsList] = await fetchProjects();
  return (
    <ManageProjectWalkthrough
      list={list}
      projectList={projectsList}
    />
  );
}
