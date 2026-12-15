import { buildSocialMetadata } from "@/lib/seoSocialMetadata";

const dashboardTitle = "User Dashboard | My Property Fact";
const dashboardDescription =
  "Manage your account activity and saved properties on My Property Fact.";

export const metadata = {
  title: dashboardTitle,
  description: dashboardDescription,
  alternates: {
    canonical: "/dashboard",
  },
  ...buildSocialMetadata({
    title: dashboardTitle,
    description: dashboardDescription,
    path: "/dashboard",
  }),
};

export default function DashboardPage() {
  return (
    <>
      <div style={{height: 500}}>
        <h1>Welcome to User Dashboard</h1>
      </div>
    </>
  );
}
