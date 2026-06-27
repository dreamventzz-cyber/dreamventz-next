import { useEffect, useState } from "react";
import axios from "axios";
import AnalyticsCard from "./AnalyticsCard";
import AnalyticsTable from "./AnalyticsTable";
import { SimpleBarChart, SimplePieChart, EventPieChart ,EngagementLineChart} from "./ChartModel";
import { mapPagePathToName, isPublicPage } from "@/utils/pageMapper";
import FunnelView from "./FunnelChart";


// import FunnelChart from "./FunnelChart";

export default function AnalyticsWebDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const topPagesChartData = (analytics?.topPages || []).map((p) => ({
  page: mapPagePathToName(p.page || p.pagePath),
  views: p.views ?? p.screenPageViews ?? 0,
}));

// const engagementChartData =
//   analytics?.engagementByDate?.map(d => ({
//     date: d.date,
//     value: +(d.avgEngagementSeconds / 60).toFixed(1),
//   })) || [];



  // const topPagesRows = (analytics?.topPages || [])
  //   .filter((p) => isPublicPage(p.page))
  //   .map((p) => [mapPagePathToName(p.page), p.views]);

  // const deviceChartData = (analytics?.devices || []).map((d) => ({
  //   device: d.device,
  //   users: d.users,
  // }));

  const eventPieData = (() => {
    if (!analytics?.count || !Array.isArray(analytics.count)) {
      return [];
    }

    const major = [];
    let othersCount = 0;

    analytics.count.forEach((ev) => {
      // 🛑 Skip invalid rows
      if (!ev || ev.count == null) return;

      // Normalize count (number | {count} | {value})
      const count =
        typeof ev.count === "object"
          ? Number(ev.count.count || ev.count.value || 0)
          : Number(ev.count);

      if (Number.isNaN(count) || count <= 0) return;

      if (count < 5) {
        othersCount += count;
      } else {
        major.push({
          name: ev.eventName || "Unknown",
          value: count,
        });
      }
    });

    if (othersCount > 0) {
      major.push({
        name: "Others (<5)",
        value: othersCount,
      });
    }

    return major;
  })();

const FUNNEL_STEPS = [
  { key: "view_listing", label: "View Listings" },
  { key: "view_details", label: "View Details" },
  { key: "book_now", label: "Book Now Clicked" },
  { key: "booking_start", label: "Booking Started" },
  { key: "booking_success", label: "Booking Completed" },
];

const eventCountMap = {};
(analytics?.count || []).forEach(ev => {
  if (!ev || !ev.eventName) return;
  eventCountMap[ev.eventName] = Number(ev.count) || 0;
});

const funnelData = FUNNEL_STEPS.map(step => ({
  step: step.label,
  value: eventCountMap[step.key] || 0,
}));


const EventCountsTable = ({ analytics }) => {
  const [expanded, setExpanded] = useState(false);

  const events = analytics?.count || [];
  const visibleCount = expanded ? events.length : 8;

  return (
    <div className="bg-white rounded-xl shadow-sm">
      <AnalyticsTable
        title="Event Counts"
        columns={["Event", "Count"]}
        rows={events
          .slice(0, visibleCount)
          .map(ev => [ev.eventName, ev.count])}
      />

      {events.length > 8 && (
        <div className="border-t px-6 py-3 text-center">
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            {expanded ? "Show less" : `Show all (${events.length})`}
          </button>
        </div>
      )}
    </div>
  );
};


  const fetchAnalytics = async () => {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/dashboard/analytics`,
        { withCredentials: true }
      );
      setAnalytics(res.data);
      console.log(res.data);
    } catch (err) {
      console.error("Analytics fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p className="p-6">Loading analytics...</p>;
  if (!analytics) return <p className="p-6 text-red-500">No analytics data</p>;

return (
  <div className="p-6 space-y-12 max-w-7xl mx-auto">
    
    {/* 🔹 OVERVIEW CARDS */}
    <section>
      <h2 className="text-xl font-semibold text-gray-800 mb-6">
        Overview
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <AnalyticsCard
          title="Active Users"
          value={analytics?.overview?.activeUsers}
        />
        <AnalyticsCard
          title="Total Users"
          value={analytics?.overview?.totalUsers}
        />
        <AnalyticsCard
          title="Page Views"
          value={analytics?.overview?.pageViews}
        />
        <AnalyticsCard
          title="Avg Engagement Time"
          value={analytics?.time?.formatted}
        />
      </div>
    </section>

    {/* 🔹 DEVICES + EVENTS */}
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <AnalyticsTable
        title="Devices"
        columns={["Device", "Users"]}
        rows={analytics?.devices?.map((d) => [d.device, d.users]) || []}
      />

      <EventPieChart data={eventPieData} />
    </section>

    {/* 🔹 TOP PAGES */}
    <section>
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Top Pages (Views)
      </h2>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <SimpleBarChart
          data={topPagesChartData}
          xKey="page"
          yKey="views"
        />
      </div>
    </section>

    {/* 🔹 EVENTS TABLE */}
    <section>
  <EventCountsTable analytics={analytics} />

    </section>

    {/* <div className="bg-white rounded-xl shadow-sm p-6 min-h-[320px]">
  <h3 className="text-lg font-semibold text-gray-800 mb-4">
    Avg Engagement Time per Active User
  </h3>

<EngagementLineChart data={engagementChartData} /> */}

{/* </div> */}
{/* <FunnelView data={funnelData} /> */}


  </div>
);

}
